"""Regla falsa (regula falsi) con historial didáctico y aritmética de punto flotante.

Método cerrado: parte de un intervalo [x_l, x_u] con f(x_l)·f(x_u) < 0 y sustituye
el punto medio de la bisección por el corte con el eje X de la recta que une
(x_l, f(x_l)) y (x_u, f(x_u)). Reutiliza el evaluador seguro del módulo de bisección.
"""

import math
from ..core.limites import RAICES_ITER_MAX

from ..biseccion.expresiones import numero_real
from ..core.config import MARGEN_TOLERANCIA
from .dominio import (
    ExpresionNumerica as Expresion, validar_continuidad, validar_condicion,
    raiz_admisible, verificar_raiz,
)
from .continuidad import analizar_continuidad
from .certificacion import certificar_raiz
from ..secante.convergencia import estimar_convergencia

# Iteraciones consecutivas con el mismo extremo fijo a partir de las cuales se avisa.
UMBRAL_ESTANCAMIENTO = 10


def falsa_posicion(xl, xu, f_xl, f_xu):
    """x_r = x_u − f(x_u)·(x_l − x_u) / (f(x_l) − f(x_u)), por triángulos semejantes."""
    escala = max(abs(f_xl), abs(f_xu))
    l, u = f_xl / escala, f_xu / escala
    t = -l / (u - l)
    return xl * (1 - t) + xu * t


def _signo_producto(u, v):
    """Signo de u·v comparando signos, sin multiplicar: evita desbordes y subdesbordes."""
    if u == 0 or v == 0:
        return 0
    return -1 if (u < 0) != (v < 0) else 1


def _leer_intervalo(xl, xu):
    xl, xu = numero_real(xl, "x_l"), numero_real(xu, "x_u")
    if xl >= xu or not math.isfinite(xu - xl):
        raise ValueError("El intervalo debe cumplir x_l < x_u y tener ancho finito.")
    return xl, xu


def validar_intervalo(funcion, xl, xu):
    """Comprueba la condición previa obligatoria f(x_l)·f(x_u) < 0.

    Con f continua en [x_l, x_u], el Teorema del Valor Intermedio garantiza al menos
    una raíz en el intervalo. La continuidad se analiza aparte (véase continuidad.py).
    Un intervalo sin cambio de signo no es un error de entrada: se devuelve con
    cumple=False para que la interfaz pueda mostrar las evaluaciones.
    """
    f = funcion if isinstance(funcion, Expresion) else Expresion(funcion)
    xl, xu = _leer_intervalo(xl, xu)
    f_xl, f_xu = f(xl), f(xu)
    signo = _signo_producto(f_xl, f_xu)
    producto = f_xl * f_xu
    raiz_en_extremo = "xl" if f_xl == 0 else ("xu" if f_xu == 0 else None)
    if raiz_en_extremo:
        estado = "raiz_en_extremo"
    elif signo < 0:
        estado = "valido"
    else:
        estado = "sin_cambio_de_signo"
    return {
        "funcion": f.texto, "xl": xl, "xu": xu, "f_xl": f_xl, "f_xu": f_xu,
        # El producto solo se informa; la decisión usa los signos.
        "producto": producto if math.isfinite(producto) else None,
        "signo_producto": {-1: "negativo", 0: "cero", 1: "positivo"}[signo],
        "cumple": signo < 0, "raiz_en_extremo": raiz_en_extremo, "estado": estado,
    }


def preparar_intervalo(funcion, xl, xu):
    """Validación completa del intervalo que se envía a la calculadora.

    Une la condición de signos con la continuidad detectada en [x_l, x_u]: sin
    continuidad el cambio de signo no garantiza una raíz y la falsa posición puede
    acercarse a una asíntota. "valido" indica si el método puede ejecutarse.
    """
    res = validar_intervalo(funcion, xl, xu)
    res["continuidad"] = analizar_continuidad(res["funcion"], res["xl"], res["xu"])
    if res["estado"] != "sin_cambio_de_signo" and not res["continuidad"]["continua"]:
        res["estado"] = "discontinua"
    res["valido"] = res["estado"] in ("valido", "raiz_en_extremo")
    return res


def resolver_regla_falsa(funcion, xl, xu, tolerancia=0.0001, max_iteraciones=100,
                         condicion="real"):
    """Itera la falsa posición hasta que ε_a ≤ tolerancia o se agota el límite.

    ε_a = |x_r − x_r_anterior| / |x_r| · 100 %; la tolerancia se expresa en %.
    Reemplazo: si f(x_l)·f(x_r) < 0, x_u ← x_r; si es > 0, x_l ← x_r; si es 0, x_r es raíz.
    No se redondean los valores usados en las iteraciones.

    Estancamiento: en curvas muy convexas o cóncavas un extremo queda fijo y la
    convergencia se vuelve unilateral y lenta. Se informa el extremo retenido durante
    la racha más larga cuando alcanza UMBRAL_ESTANCAMIENTO iteraciones seguidas.
    """
    f = Expresion(funcion)
    validar_condicion(condicion)
    tolerancia = numero_real(tolerancia, "La tolerancia")
    limite = numero_real(max_iteraciones, "El máximo de iteraciones")
    if tolerancia <= 0:
        raise ValueError("La tolerancia debe ser mayor que cero.")
    if not limite.is_integer() or not 1 <= limite <= RAICES_ITER_MAX:
        raise ValueError(f"El máximo de iteraciones debe ser un entero entre 1 y {RAICES_ITER_MAX}.")
    previa = validar_intervalo(f, xl, xu)
    xl, xu, f_xl, f_xu = previa["xl"], previa["xu"], previa["f_xl"], previa["f_xu"]
    validar_continuidad(f, xl, xu)
    datos_iniciales = {"fa": f_xl, "fb": f_xu, "continua": True}
    inicial = [xl, xu]
    escala_residuo = max(1., min(abs(f_xl), abs(f_xu)))
    pasos = []
    racha = {"extremo": None, "actual": 0, "mayor": 0, "extremo_mayor": None}

    def resultado(xr, f_xr, motivo, convergio, error):
        cert = None
        advertencias = []
        if convergio and not raiz_admisible(xr, condicion):
            motivo, convergio = "raiz_no_admisible", False
        elif convergio:
            radio_base = (tolerancia / 100.0) * max(1.0, abs(xr))
            radio, lam_est, err_est = radio_base, None, None
            if len(pasos) >= 2:
                dx_k, dx_prev = pasos[-1]["error_absoluto"], pasos[-2]["error_absoluto"]
                if dx_k is not None and dx_prev and 0.5 < (lam := dx_k / dx_prev) < 1.0:
                    err_est = (lam / (1.0 - lam)) * dx_k
                    radio = max(radio_base, (1.0 + MARGEN_TOLERANCIA) * err_est)
                    lam_est = lam
            cota_int = min(xr - inicial[0], inicial[1] - xr)
            if cota_int > 0 and radio > cota_int:
                radio = cota_int
            while cota_int > 0 and radio > 0 and (xr - radio < inicial[0] or xr + radio > inicial[1]):
                radio = math.nextafter(radio, 0.0)
            cert = certificar_raiz(f, xr, tolerancia, "relativo_porcentual", condicion, radio=radio)
            if not cert["certificada"]:
                motivo, convergio = "no_certificada", False
            elif radio > radio_base and lam_est is not None and err_est is not None:
                ea_txt = f"{error:.3g} %" if error is not None else "no definido"
                er_txt = f"{err_est / abs(xr) * 100:.3g} %" if xr != 0 else "no definido"
                advertencias.append(
                    f"Estancamiento de un extremo ($\\lambda \\approx {lam_est:.4g}$): "
                    f"error absoluto estimado ≈ {err_est:.3g} (error relativo estimado ≈ {er_txt}), "
                    f"frente a $\\varepsilon_a$ = {ea_txt}; "
                    f"la raíz está certificada en ±{radio:.3g} (radio absoluto)."
                )
        estancamiento = None
        if racha["mayor"] >= UMBRAL_ESTANCAMIENTO:
            estancamiento = {"extremo": racha["extremo_mayor"], "iteraciones": racha["mayor"]}
        return {
            "funcion": f.texto, "intervalo_inicial": inicial,
            "datos_iniciales": datos_iniciales,
            "intervalo_final": [xl, xu], "raiz": xr, "f_raiz": f_xr,
            "residuo": abs(f_xr), "error_relativo": error,
            "error_absoluto": pasos[-1]["error_absoluto"] if pasos else None,
            "criterio": "relativo_porcentual", "condicion": condicion,
            "verificacion": verificar_raiz(f, xr, tolerancia),
            "certificacion": cert, "advertencias": advertencias,
            "escala_residuo": escala_residuo, "residuo_escalado": abs(f_xr)/escala_residuo,
            "tolerancia": tolerancia, "convergio": convergio, "motivo": motivo,
            "estancamiento": estancamiento,
            "iteraciones": len(pasos), "pasos": pasos,
            "convergencia_observada": estimar_convergencia(p["xr"] for p in pasos),
        }

    if previa["raiz_en_extremo"]:
        xr, f_xr = (xl, f_xl) if previa["raiz_en_extremo"] == "xl" else (xu, f_xu)
        return resultado(xr, f_xr, "raiz_en_extremo", True, None)
    if not previa["cumple"]:
        raise ValueError("Los extremos deben tener signos opuestos: f(x_l)·f(x_u) < 0. Pruebe otro intervalo.")

    anterior = None
    for numero in range(1, int(limite) + 1):
        xr = falsa_posicion(xl, xu, f_xl, f_xu)
        # El redondeo puede sacar a x_r del intervalo abierto; ya no hay progreso posible.
        agotado = not math.isfinite(xr) or not xl < xr < xu
        if agotado:
            xr = min(max(xr, xl), xu) if math.isfinite(xr) else xu
        f_xr = f(xr)
        error_abs = None if anterior is None else abs(xr - anterior)
        error_rel = None
        if error_abs is not None and xr != 0:
            porcentaje = error_abs / abs(xr) * 100
            if math.isfinite(porcentaje):
                error_rel = porcentaje
        signo = _signo_producto(f_xl, f_xr)
        if f_xr == 0:
            motivo, convergio = "raiz_evaluada", True
        elif agotado:
            motivo, convergio = "precision_agotada", False
        elif anterior == xr:
            motivo, convergio = "sin_progreso", False
        elif (error_rel is not None and error_rel <= tolerancia
              and abs(f_xr)/escala_residuo <= tolerancia):
            motivo, convergio = "tolerancia", True
        elif numero == int(limite):
            motivo, convergio = "max_iteraciones", False
        else:
            motivo, convergio = None, False
        reemplazo = None if signo == 0 else ("xu" if signo < 0 else "xl")
        pasos.append({
            "numero": numero, "xl": xl, "xu": xu, "f_xl": f_xl, "f_xu": f_xu,
            "xr": xr, "f_xr": f_xr,
            "error_absoluto": error_abs, "error_relativo": error_rel,
            "signo_producto": {-1: "−", 0: "0", 1: "+"}[signo],
            "decision": "Finalizar" if motivo else ("x_u ← x_r" if signo < 0 else "x_l ← x_r"),
        })
        # El intervalo final incorpora el último reemplazo: es el encierro más estrecho conocido.
        if reemplazo == "xu":
            xu, f_xu = xr, f_xr
        elif reemplazo == "xl":
            xl, f_xl = xr, f_xr
        if reemplazo:
            fijo = "xl" if reemplazo == "xu" else "xu"
            racha["actual"] = racha["actual"] + 1 if fijo == racha["extremo"] else 1
            racha["extremo"] = fijo
            if racha["actual"] > racha["mayor"]:
                racha["mayor"], racha["extremo_mayor"] = racha["actual"], fijo
        if motivo:
            return resultado(xr, f_xr, motivo, convergio, error_rel)
        anterior = xr
