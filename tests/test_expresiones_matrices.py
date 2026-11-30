"""INC-038: combinaciones completas por HTTP contra las referencias SymPy del banco final."""
import json
import unittest
from pathlib import Path

from src.ui.web_server import servidor_local
from tests.test_golden_api import consultar
from tests.validacion.banco_final import MATRICES

RUTA = "/api/matrices/expresion"


class TestExpresionesMatrices(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.servidor = servidor_local()
        cls.url = cls.servidor.__enter__()
        cls.addClassCleanup(cls.servidor.__exit__, None, None, None)

    def test_doce_resultados_independientes_55_a_59(self):
        referencia = json.loads((Path(__file__).parent / "validacion/referencias_final.json").read_text("utf-8"))
        cantidad = 0
        for ejercicio, resultados in referencia["matrices"].items():
            for expresion, esperado in resultados.items():
                with self.subTest(ejercicio=ejercicio, expresion=expresion):
                    estado, datos = consultar(self.url, RUTA, {**MATRICES[ejercicio], "expresion": expresion})
                    self.assertEqual(estado, 200, datos)
                    self.assertEqual(datos["matriz_resultado"], esperado)
                    self.assertEqual(datos["procedimiento"]["pasos"], datos["pasos"])
                    self.assertTrue(datos["procedimiento"]["verificacion"])
                    self.assertTrue(datos["expresion_latex"])
                cantidad += 1
        self.assertEqual(cantidad, 12)

    def test_fracciones_decimales_signos_y_orden_de_pasos(self):
        for expresion, esperado in [("1/2A − C", "-2/3"), ("-A", "-2/3"),
                                    ("2 * A - C", "1/3"), ("0.5A + .25C", "7/12")]:
            with self.subTest(expresion=expresion):
                estado, d = consultar(self.url, RUTA, {"A": [["2/3"]], "C": [[1]], "expresion": expresion})
                self.assertEqual(estado, 200, d)
                self.assertEqual(d["matriz_resultado"], [[esperado]])
        _, d = consultar(self.url, RUTA, {"A": [[1]], "B": [[2]], "C": [[3]], "expresion": "2A-3B+C"})
        self.assertEqual([p["titulo"] for p in d["pasos"]],
                         ["Producto 2 · A", "Producto 3 · B", "Resta 2A - 3B", "Suma 2A - 3B + C"])
        self.assertIn("1,1", d["pasos"][0]["latex"][0])

    def test_errores_especificos_y_limites(self):
        casos = [({"expresion": "A+C"}, "C, pero C está vacía"),
                 ({"expresion": "A+C", "C": [[1], [2]]}, "A es 1×1 y C es 2×1"),
                 *[({"expresion": e}, "producto de matrices") for e in ("A*B", "AB", "A B")],
                 *[({"expresion": e}, "posición") for e in ("A+", "A++B", "(A+B)", "A;B", "2")],
                 ({"expresion": "1/0A"}, "denominador"),
                 ({"expresion": "9" * 65 + "A"}, "dígitos"),
                 ({"expresion": "A" * 501}, "caracteres"),
                 ({"expresion": "+".join(["A"] * 121)}, "términos"),
                 *[({"expresion": e}, "posición") for e in
                   ("__import__('os')", "A[0]", "2 3A", "A/2", "D", "", "A^2")],
                 ({"expresion": "C", "C": [[1]] * 9}, "entre 1 y 8")]
        for cuerpo, mensaje in casos:
            with self.subTest(cuerpo=cuerpo):
                estado, d = consultar(self.url, RUTA, {"A": [[1]], "B": [[2]], **cuerpo})
                self.assertEqual(estado, 400, d)
                self.assertIn(mensaje, d["error"])

    def test_solo_valida_dimensiones_de_matrices_usadas_y_conserva_terminos(self):
        estado, d = consultar(self.url, RUTA, {"A": [["1/3", "0.1"]], "B": [[1]], "expresion": "A-A+A"})
        self.assertEqual(estado, 200, d)
        self.assertEqual(d["matriz_resultado"], [["1/3", "1/10"]])
        self.assertEqual(len(d["pasos"]), 2)
        self.assertEqual(set(d["matrices_entrada"]), {"A"})

    def test_resultados_grandes_conservan_el_procedimiento_exportable(self):
        numero = "9" * 64
        estado, d = consultar(self.url, RUTA, {"A": [[numero]], "expresion": numero + "A"})
        esperado = str(int(numero) ** 2)
        self.assertEqual(estado, 200, d)
        self.assertEqual(d["matriz_resultado"], [[esperado]])
        self.assertIn(esperado, d["procedimiento"]["resultado"][0]["latex"])
