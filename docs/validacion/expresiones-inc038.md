# Validación de expresiones con matrices (INC-038)

Rama `wigar03/orca/expresiones-matrices`, base `main` `b15106c`, 2026-11-30.
Implementación y comprobaciones locales; pendiente de revisión independiente del integrador.

## Alcance
- Ruta nueva `POST /api/matrices/expresion`, sin modificar las respuestas de `/api/matrices/operar`.
- Gramática cerrada de términos de A, B y C con enteros, decimales o fracciones, signo menos Unicode y espacios.
  Admite multiplicación escalar implícita o con asterisco; rechaza productos matriciales y sintaxis ajena.
- Operaciones exactas con `Fraction`; límites centrales de dimensiones, dígitos, longitud y términos.
- Pasos: productos por escalar primero; después sumas/restas por cada elemento, de izquierda a derecha.
  Conserva términos repetidos y verifica la suma con sus signos. Incluye matrices intermedias y tabla resultado.
- Vista 03: C, expresión, errores accesibles, aviso C-27 y reutilización exacta del resultado como A.
  La huella histórica normaliza únicamente los bloques aprobados, identificados con comentarios INC-038.

## Referencias independientes por HTTP
`tests/test_expresiones_matrices.py` compara con `tests/validacion/referencias_final.json` (SymPy),
sin regenerar ni editar las referencias.

| Ejercicio | Expresiones | Resultado |
|---|---|---|
| VI-55 | A+B, A-B | 2/2 exactos |
| VI-56 | A+B, A-C, A+B+C | 3/3 exactos |
| VI-57 | 2A+B, A-3B | 2/2 exactos |
| VI-58 | A+B, 2A-B | 2/2 exactos |
| VI-59 | A+B, B-C, A+B+C | 3/3 exactos |

También cubre fracciones, decimales, negación, orden de pasos, dimensiones, C no definida, sintaxis con posición,
productos prohibidos, entradas hostiles, límites centrales y resultados de más de 64 dígitos con exportación.
Antes del motor, las pruebas nuevas fallaron por ruta 404; la prueba de la vista falla al cargar `app.js` de la
base `b15106c` (faltan los controles de C). Con la implementación, las pruebas pasan.

## Exportación y navegador real
- Prueba Node de la vista con A, B, C y A+B+C de VI-56: resultado independiente, pasos, LaTeX estricto, CSV y
  «Usar resultado como A»; prueba adicional de C-27 con fracciones y error accesible de C completamente vacía.
- Corpus común ampliado en doce procedimientos: 58 consultas y 49 procedimientos reales, más el adversario.
  Corpus de importadores CSV: 46 procedimientos; recuentos externos actualizados.
- Navegador Chromium de Orca en `http://127.0.0.1:8093/`: matrices 2×2 con A=[1,2;3,4], B=2A, C=3A,
  resultado [6,12;18,24], dos sumas detalladas y verificación. Escritorio 1440×1000 y móvil 390×844,
  ambos en claro y oscuro; sin errores KaTeX ni desbordamiento horizontal (390/390 px en móvil).
- CSV descargado desde el menú real: BOM UTF-8 y filas [6,12], [18,24], comprobadas con `csv` de Python.
  LaTeX del procedimiento generado y validado con KaTeX por las pruebas; no se lee el portapapeles del usuario.
- PDF del navegador: tres páginas, resultado, pasos y verificación completos. Se renderizaron e inspeccionaron
  las tres páginas con PyMuPDF, sin recortes ni solapamientos. Consola del navegador sin errores registrados.
- Evidencia local: `%TEMP%/inc038-matrices.pdf`, `%TEMP%/inc038-pagina-{1,2,3}.png` y capturas en
  `%TEMP%/orca-browser-screenshots/` (ec436b8c…, 2c5958f6…, e8930325…, b8e29b20…). No se publican artefactos.

## Batería de entrega
- `python -m unittest discover tests -v`: 570 pruebas en 59,598 s, sin fallos y con cuatro omisiones externas.
- Todos los `tests/*.cjs` mediante `node --test`: 151 pruebas en 25 archivos, sin fallos.
- `python scripts/verificar_markdown.py`: 18 documentos públicos y 44 internos, cero problemas.
- Golden (43 respuestas) intacto; `tests/validacion/golden/` y referencias independientes sin cambios.
- Herramientas externas ausentes: pdflatex, LibreOffice (`soffice`) y Gnumeric (`ssconvert`); cuatro omisiones
  locales esperadas. La compilación LaTeX y la importación en esos programas quedan para la CI `externos`.
- Sin integración en `main`, publicación ni release. Falta revisión independiente del integrador.

## Commits
Desde `28e146c` (pruebas de referencia) hasta `1ce4e98` (resultados grandes exportables), más documentación
de entrega. Todos Conventional Commits de hasta 100 líneas, con identidad Git existente y ganchos activos.
