# INC-037: Bisección por pasos y justificación inicial

Fecha: 2026-11-30. Base: `main` `abe31db`. Rama: `wigar03/orca/biseccion-pasos`.
Implementación terminada en la rama; pendiente de revisión e integración independiente.

## Cambio autorizado

Se aplica únicamente la reorganización de Bisección y el complemento de los cuatro métodos aprobados en
[INC-037](../INCIDENCIAS.md). Se conservan los identificadores existentes y la petición de resolver.

- Bisección reutiliza las tarjetas, progreso, estilos e iconos de Regla falsa: función y gráfica, intervalo,
  parámetros y resolver. La gráfica aparece antes del cálculo; los candidatos rellenan los extremos sin redondeo.
- Muestreo: `/api/biseccion/muestrear`; candidatos: `/api/regla-falsa/analizar`. Se valida la continuidad del
  intervalo al resolver. Editar función/rango o limpiar invalida las solicitudes y candidatos anteriores.
- El primer paso del procedimiento justifica los datos iniciales con sus evaluaciones originales. Bisección,
  Regla falsa y Secante añaden únicamente la clave superior `datos_iniciales`; Newton usa su fila inicial.
- Se distinguen signos opuestos, raíz inicial, datos ausentes, derivada nula/casi nula y denominador de Secante
  nulo, pequeño o desbordado. No se afirma existencia sin continuidad validada ni se garantiza convergencia abierta.
- Copiar LaTeX incluye el paso. La impresión/PDF recibe ese mismo paso en un bloque exclusivo de impresión,
  porque imprimir utiliza la vista del módulo. No se añade contenido visible a los otros tres métodos.
- Los recursos modificados llevan SHA-256 de 12 caracteres, calculado con finales LF. La huella histórica del
  marcado normaliza solamente el módulo 07 autorizado, contra `tests/fixtures/biseccion_pre_inc037.json`.

## Evidencia obtenida

Pruebas nuevas ejecutadas primero en rojo y luego en verde: `tests/test_justificacion_inicial.py`,
`tests/test_biseccion_pasos.cjs` y la comprobación de justificación en impresión de `tests/test_p2_browser.cjs`.

| Comprobación | Resultado real |
|---|---|
| `python -m unittest discover tests -v` | 565 pruebas, OK; 4 omisiones por herramientas externas |
| Cada `tests/*.cjs` con `node --test` | 148 pruebas en 24 archivos, todas OK |
| `python scripts/verificar_markdown.py` | 17 documentos públicos y 42 internos; 0 problemas |
| Golden API | 43 respuestas conservadas; archivos y pruebas de validación intactos |
| Exportación de cuatro métodos | LaTeX con KaTeX estricto; justificación oculta en pantalla y visible al imprimir |
| PDF desde Chrome | Cuatro PDF reales generados con `Page.printToPDF`, cabecera PDF y contenido no vacío |
| Corpus exportable | Sin procedimientos nuevos; se conservan los recuentos de `test_externo_*` |

Las cuatro omisiones corresponden a motor LaTeX, `pdflatex`, `ssconvert` y `soffice` ausentes en este equipo.
La compilación del LaTeX con `pdflatex` y la reapertura de CSV en Gnumeric/LibreOffice quedan para la CI `externos`.

## Recorrido en navegador real

Ejercicio III-1 del banco: `x^3-4*x-9`, rango `[2,3]`, candidato `[2,3]`, criterio de ancho del intervalo,
tolerancia `1e-6`. Referencia independiente: `2.70652795449793495272020686559`.

Resultado observado: `2.7065281867980957`, 21 iteraciones, residuo `0.00000417580041700516` y
error frente a la referencia de aproximadamente `2.323e-7`, menor que `1e-6`.

Se recorrió graficar → elegir candidato → resolver en Chrome automatizado a 1440 y 390 px, con tema claro y oscuro.
Se comprobaron tabla, exportación, enfoque de raíz, zoom y ausencia de desbordamiento horizontal; en móvil, la
gráfica queda entre función e intervalo. También se inspeccionaron capturas del navegador integrado de Orca.
Se conservaron ejemplos, limpieza, vista KaTeX, teclado matemático, criterios, recomendaciones, avisos y detalles.

## Commits de implementación y pruebas

`6d8a1ea`, `bc06028`, `7a9472d`, `63a4f27`, `60f0ef2`, `d6546fc`, `89a3563`, `14327a9`,
`51dbb03`, `dbfea89`, `7dad4c6`, `fe4187c`, `0c177a1`, `0ca9f86`, `8ce076a`, `e1d5856`, `f77b5c0`.
Todos son Conventional Commits de hasta 100 líneas modificadas, con identidad Git existente y ganchos activos.

No se modificaron `tests/validacion/golden/` ni `tests/test_validacion_*.py`. No se publica una release desde esta rama.
