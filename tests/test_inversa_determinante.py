"""Inversa y determinante juntos por HTTP, con referencias independientes."""
import json
from fractions import Fraction
from pathlib import Path
import subprocess
import unittest

from src.procedimientos.base import validar
from src.ui.web_server import servidor_local
from tests.test_golden_api import consultar
from tests.validacion.banco_matrices import MATRICES

RAIZ = Path(__file__).resolve().parents[1]
REF = json.loads((RAIZ / "tests/validacion/referencias.json").read_text("utf-8"))["matrices"]


class TestInversaDeterminante(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.servidor = servidor_local()
        cls.url = cls.servidor.__enter__()

    @classmethod
    def tearDownClass(cls):
        cls.servidor.__exit__(None, None, None)

    def comprobar(self, matriz, det, metodo):
        estado, r = consultar(self.url, "/api/matrices/inversa", {"A": matriz, "metodo": metodo})
        self.assertEqual(estado, 200, r)
        self.assertEqual(r["determinante"], det)
        invertible = Fraction(det) != 0
        self.assertEqual(r["es_invertible"], invertible)
        esperado = (f"det(A) = {det.replace('-', '−')} ≠ 0, por tanto A es invertible"
                    if invertible else "det(A) = 0, por tanto A no tiene inversa")
        self.assertEqual(r["justificacion_determinante"], esperado)
        if len(matriz) == 2:
            self.assertEqual(r["determinante_2x2"], det)
        else:
            self.assertIsNone(r["determinante_2x2"])
        p = validar(r["procedimiento"])
        self.assertEqual(p["pasos"][0]["titulo"], "Determinante y existencia de la inversa")
        self.assertEqual(p["pasos"][0]["texto"], esperado)
        self.assertIn(r"\det(A) = ", p["pasos"][0]["latex"][0])
        self.assertEqual(p["pasos"][1]["titulo"], r["pasos"][0]["title"])
        if invertible:
            inv = [[Fraction(v) for v in fila] for fila in r["matriz_inversa"]]
            producto = [[sum(Fraction(str(x)) * y for x, y in zip(fila, col))
                         for col in zip(*inv)] for fila in matriz]
            self.assertEqual(producto, [[int(i == j) for j in range(len(matriz))]
                                        for i in range(len(matriz))])
        else:
            self.assertIsNone(r["matriz_inversa"])
        return p

    def test_II_1_a_II_10_ambos_metodos(self):
        for clave, matriz in MATRICES.items():
            for metodo in ("gauss", "gauss_jordan"):
                with self.subTest(ejercicio=clave, metodo=metodo):
                    self.comprobar(matriz, REF[clave]["det"], metodo)

    def test_singular_1x1_2x2_y_fracciones(self):
        casos = [([[2, 3, 4]] * 3, "0"), ([["2/3"]], "2/3"), ([[0]], "0"),
                 ([[0, "1/2"], ["1/3", 0]], "-1/6"), ([[1, 2], [2, 4]], "0")]
        procedimientos = []
        for matriz, det in casos:
            for metodo in ("gauss", "gauss_jordan"):
                with self.subTest(matriz=matriz, metodo=metodo):
                    procedimientos.append(self.comprobar(matriz, det, metodo))
        puente = "const e=require('./src/ui/web/exportar.js');let s='';" \
            "process.stdin.on('data',x=>s+=x);process.stdin.on('end',()=>" \
            "process.stdout.write(JSON.stringify(JSON.parse(s).map(p=>e.procedimientoALatex(p)))));"
        proceso = subprocess.run(["node", "-e", puente], input=json.dumps(procedimientos),
                                 capture_output=True, encoding="utf-8", cwd=RAIZ)
        self.assertEqual(proceso.returncode, 0, proceso.stderr)
        for latex in json.loads(proceso.stdout):
            self.assertLess(latex.index("Determinante y existencia"), latex.index("Construcción"))
            self.assertIn(r"\det(A) = ", latex)
        render = subprocess.run(["node", "tests/procedimientos_lineal_katex.cjs", "--stdin"],
                                input=json.dumps(procedimientos), capture_output=True,
                                encoding="utf-8", cwd=RAIZ)
        self.assertEqual(render.returncode, 0, render.stderr)
