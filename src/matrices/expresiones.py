"""Combinaciones lineales de A, B y C: gramática cerrada, sin ejecución de código."""
import re
from fractions import Fraction

from src.core.arithmetic import (parse_number, validar_matriz_numerica, format_number,
                                 format_latex_number, formatear_matriz)
from src.core import limites
from src.procedimientos.base import paso

NUMERO = re.compile(r"(?:[0-9]+\s*/\s*[0-9]+|[0-9]+(?:\.[0-9]*)?|\.[0-9]+)")


def analizar_expresion(texto):
    """expresión := [signo] término (signo término)*; término := [número [*]] matriz."""
    if not isinstance(texto, str):
        raise ValueError("La expresión debe ser texto, por ejemplo A+B+C.")
    if len(texto) > limites.FUNCION_MAX_CARACTERES:
        raise limites.LimiteExcedido(f"La expresión admite {limites.FUNCION_MAX_CARACTERES} caracteres como máximo.")
    texto = texto.replace("−", "-")
    posicion, terminos = 0, []

    def saltar():
        nonlocal posicion
        while posicion < len(texto) and texto[posicion].isspace():
            posicion += 1

    def error(mensaje):
        raise ValueError(f"Sintaxis en posición {posicion + 1}: {mensaje}")

    while True:
        saltar()
        signo = 1
        if posicion < len(texto) and texto[posicion] in "+-":
            signo = -1 if texto[posicion] == "-" else 1
            posicion += 1
            saltar()
        elif terminos:
            error("falta + o - entre los términos. Escribe A+B.")
        numero = NUMERO.match(texto, posicion)
        escalar = Fraction(1)
        if numero:
            literal = re.sub(r"\s+", "", numero[0])
            escalar = parse_number(literal)
            posicion = numero.end()
            saltar()
            if posicion < len(texto) and texto[posicion] == "*":
                posicion += 1
                saltar()
        if posicion >= len(texto) or texto[posicion] not in "ABC":
            error("se esperaba A, B o C, precedida opcionalmente de un escalar. Escribe 2*A-B.")
        nombre = texto[posicion]
        posicion += 1
        terminos.append((signo, escalar, nombre, bool(numero)))
        if len(terminos) > limites.FUNCION_MAX_NODOS:
            raise limites.LimiteExcedido(f"La expresión admite como máximo {limites.FUNCION_MAX_NODOS} términos.")
        saltar()
        if posicion == len(texto):
            return terminos
        if texto[posicion] in "*ABC":
            error("el producto de matrices no está admitido en expresiones. Usa el botón Multiplicar para A·B.")


def _serializar(matriz):
    return [[format_number(x) for x in fila] for fila in matriz]


def matriz_latex(matriz):
    # Las celdas serializadas ya fueron calculadas: pueden superar el límite de entrada.
    return r"\begin{pmatrix}" + r" \\ ".join(
        " & ".join(format_latex_number(Fraction(x)) for x in fila) for fila in matriz) + r"\end{pmatrix}"


def evaluar_expresion(expresion, **entradas):
    terminos = analizar_expresion(expresion)
    matrices, pasos, productos, etiquetas, formulas = {}, [], [], [], []
    for _, _, nombre, _ in terminos:
        if nombre in matrices:
            continue
        if entradas.get(nombre) is None or entradas[nombre] == []:
            raise ValueError(f"La expresión usa {nombre}, pero {nombre} está vacía.")
        matriz = validar_matriz_numerica(entradas[nombre], max_filas=limites.MATRIZ_OPERAR_MAX,
                                        max_columnas=limites.MATRIZ_OPERAR_MAX)
        if matrices:
            primera, anterior = next(iter(matrices.items()))
            if (len(matriz), len(matriz[0])) != (len(anterior), len(anterior[0])):
                raise ValueError(f"{primera} es {len(anterior)}×{len(anterior[0])} y "
                                 f"{nombre} es {len(matriz)}×{len(matriz[0])}: no se pueden sumar ni restar.")
        matrices[nombre] = matriz
    for indice, (signo, escalar, nombre, explicito) in enumerate(terminos):
        k = signo * escalar if indice == 0 else escalar
        producto = [[k * x for x in fila] for fila in matrices[nombre]]
        etiqueta = ("-" if k == -1 else format_number(k) if k != 1 else "") + nombre
        formula = ("-" if k == -1 else format_latex_number(k) if k != 1 else "") + nombre
        productos.append(producto)
        etiquetas.append(etiqueta)
        formulas.append(formula)
        if explicito or k != 1:
            detalle = [rf"p_{{{i+1},{j+1}}} = ({format_latex_number(k)})\cdot "
                       rf"({format_latex_number(x)}) = {format_latex_number(producto[i][j])}"
                       for i, fila in enumerate(matrices[nombre]) for j, x in enumerate(fila)]
            pasos.append(paso(f"Producto {format_number(k)} · {nombre}",
                              "Multiplicamos cada elemento por el escalar.",
                              latex=detalle, matriz=_serializar(producto)))
    resultado, etiqueta, formula = productos[0], etiquetas[0], formulas[0]
    for indice in range(1, len(terminos)):
        signo = terminos[indice][0]
        operador = "+" if signo == 1 else "-"
        siguiente = productos[indice]
        nueva = [[x + signo * siguiente[i][j] for j, x in enumerate(fila)]
                 for i, fila in enumerate(resultado)]
        etiqueta += f" {operador} {etiquetas[indice]}"
        formula += f" {operador} {formulas[indice]}"
        detalle = [rf"r_{{{i+1},{j+1}}} = ({format_latex_number(x)}) {operador} "
                   rf"({format_latex_number(siguiente[i][j])}) = {format_latex_number(nueva[i][j])}"
                   for i, fila in enumerate(resultado) for j, x in enumerate(fila)]
        pasos.append(paso(("Suma " if signo == 1 else "Resta ") + etiqueta,
                          "Operamos elemento a elemento, de izquierda a derecha.",
                          latex=detalle, matriz=_serializar(nueva)))
        resultado = nueva
    verificado = all(x == sum(s * k * matrices[n][i][j] for s, k, n, _ in terminos)
                     for i, fila in enumerate(resultado) for j, x in enumerate(fila))
    return {"titulo_operacion": "Expresión matricial", "expresion_latex": formula,
            "matriz_resultado": _serializar(resultado), "matriz_formateada": formatear_matriz(resultado),
            "pasos": pasos, "matrices_entrada": {k: _serializar(v) for k, v in matrices.items()},
            "verificacion": ["Verificación exacta: la suma de los términos con sus signos coincide "
                             "con cada elemento del resultado." if verificado else "Verificación fallida."]}
