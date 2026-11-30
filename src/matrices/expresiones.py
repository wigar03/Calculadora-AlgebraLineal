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
    return r"\begin{pmatrix}" + r" \\ ".join(
        " & ".join(format_latex_number(x) for x in fila) for fila in matriz) + r"\end{pmatrix}"
