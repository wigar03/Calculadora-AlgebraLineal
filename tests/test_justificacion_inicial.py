"""INC-037: las evaluaciones iniciales llegan intactas al procedimiento exportado."""
import unittest

from src.ui.web_server import servidor_local
from tests.test_golden_api import consultar
from tests.test_exportacion_modulos import ejecutar_node


class TestJustificacionInicial(unittest.TestCase):
    def test_justificacion_no_inventa_hipotesis_ni_multiplica_signos(self):
        from src.procedimientos.numerico import _justificacion
        for fa, fb, esperado in [(1.0, 2.0, "No hay cambio"), (None, None, "no conserva"),
                                 (-1e-300, 1e-300, "existe al menos"),
                                 (-1e300, 1e300, "existe al menos")]:
            res = {"intervalo_inicial": [0, 1], "datos_iniciales": {"fa": fa, "fb": fb, "continua": True}}
            p = _justificacion(res, "biseccion")[0]
            self.assertIn(esperado, p["texto"])
            self.assertEqual(any(r"\exists" in t for t in p["latex"]), fa is not None and fa < 0)
        for fa, fb, esperado in [(-1e308, 1e308, "desborda"), (1.0, 1.00000000000001, "casi nulo")]:
            res = {"iniciales": [0, 1], "datos_iniciales": {"fa": fa, "fb": fb}}
            self.assertIn(esperado, _justificacion(res, "secante")[0]["texto"])

    def test_cuatro_metodos_y_exportacion(self):
        casos = [
            ("biseccion", {"a": 2, "b": 3}, [-9.0, 6.0]),
            ("regla-falsa", {"xl": 2, "xu": 3}, [-9.0, 6.0]),
            ("newton-raphson", {"x0": 3}, [6.0, 23.0]),
            ("secante", {"x0": 2, "x1": 3}, [-9.0, 6.0]),
        ]
        procedimientos = []
        with servidor_local() as url:
            for metodo, iniciales, valores in casos:
                with self.subTest(metodo):
                    codigo, res = consultar(url, f"/api/{metodo}/resolver",
                                            {"funcion": "x^3-4*x-9", **iniciales})
                    self.assertEqual(codigo, 200, res)
                    proc = res["procedimiento"]
                    paso = proc["pasos"][0]
                    self.assertEqual(paso["titulo"], "Justificación de los datos iniciales")
                    for valor in valores:
                        self.assertIn(str(valor), " ".join(paso["latex"]))
                    if metodo in ("biseccion", "regla-falsa"):
                        self.assertIn("continua", paso["texto"])
                        self.assertIn(r"\exists", " ".join(paso["latex"]))
                    procedimientos.append(proc)
        for salida in ejecutar_node(procedimientos):
            self.assertIn("Justificación de los datos iniciales", salida["latex"])
            self.assertEqual(salida["validacion"]["fallos"], 0)

    def test_sin_iteraciones_y_derivada_no_utilizable(self):
        casos = [
            ("biseccion", "x-1", {"a": 1, "b": 2}, "extremo"),
            ("regla-falsa", "x-1", {"xl": 1, "xu": 2}, "extremo"),
            ("secante", "x^2+1", {"x0": -1, "x1": 1}, "iguales"),
            ("secante", "x-1", {"x0": 1, "x1": 2}, "raíz"),
            ("newton-raphson", "x^2+1", {"x0": 0}, "nula"),
            ("newton-raphson", "x^3+1", {"x0": "1e-4"}, "casi nula"),
        ]
        with servidor_local() as url:
            for metodo, funcion, datos, aviso in casos:
                with self.subTest(metodo=metodo, funcion=funcion):
                    codigo, res = consultar(url, f"/api/{metodo}/resolver",
                                            {"funcion": funcion, **datos, "max_iteraciones": 1})
                    self.assertEqual(codigo, 200, res)
                    paso = res["procedimiento"]["pasos"][0]
                    self.assertEqual(paso["titulo"], "Justificación de los datos iniciales")
                    self.assertIn(aviso, paso["texto"])
