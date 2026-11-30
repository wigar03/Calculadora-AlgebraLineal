# Registro de cambios (orquestación Orca)

Registro cronológico de modificaciones, motivo, archivos y commits. Las versiones publicadas están en
`CHANGELOG.md` y `docs/RELEASES.md`.

## 2026-11-30 — INC-038 (rama pendiente de revisión)
`28e146c`…`1ce4e98`: analizador cerrado de combinaciones lineales, productos y sumas/restas con `Fraction`,
API nueva, C y expresión en la vista 03 con procedimiento y exportación comunes. Doce referencias independientes
por HTTP, errores y límites, vista con datos reales y doce procedimientos añadidos a los corpus exportables.
Golden intacto; escritorio/390 px claro/oscuro y PDF real. [Evidencia de INC-038](validacion/expresiones-inc038.md).
Entrega: 570 pruebas Python sin fallos (cuatro omisiones externas), 151 Node en 25 archivos y Markdown sin problemas.

## 2026-11-30 — INC-037 (rama pendiente de revisión)
`6d8a1ea`…`f77b5c0`: Bisección con gráfica previa y candidatos, cuatro pasos con estilos existentes, cancelación
de solicitudes obsoletas y justificación inicial de Bisección/Regla falsa/Newton/Secante en procedimiento y LaTeX/PDF.
565 pruebas Python OK (4 omisiones externas), 148 Node en 24 archivos OK; golden y validación existentes intactos.
Evidencia, límites de la prueba y commits: [validación de INC-037](validacion/biseccion-inc037.md).

## 2026-11-23
| Commit | Motivo | Archivos |
|---|---|---|
| 5af9c78 | Instrucciones permanentes para los agentes | `AGENTS.md` |
| 3dd10f1 | Banco de datos exacto de las Partes I y II | `tests/validacion/banco_lineales.py`, `banco_matrices.py` |
| e100363 | Ecuaciones de las Partes III y IV e incompletos IV-2/IV-5 | `tests/validacion/banco_raices.py` |
| 7a241ad | Referencias independientes (SymPy/mpmath) | `tests/validacion/generar_referencias.py`, `referencias.json` |

Configuración local (no versionada): ganchos `.git/hooks/pre-commit` (≤ 100 líneas por commit) y
`.git/hooks/commit-msg` (rechaza `Co-authored-by` y direcciones de asistentes), compartidos por todos los worktrees.

## 2026-11-23 — integración de ramas (cherry-pick, autoría conservada)
| Rango en `main` | Origen | Motivo | Archivos principales |
|---|---|---|---|
| …→a9d2a2b (14) | `orca/lineal` (Codex 1) | Gauss con sustitución regresiva exacta, SCI paramétrico verificado, procedimiento visible | `src/solver`, `src/ecuaciones`, `app.js`, `tests/test_banco_lineal.py` |
| …→910c90a (13) | `orca/numerico` (Codex 2) | dominio y polos, continuidad, parada honesta, raíz no nula | `src/regla_falsa/dominio.py`, métodos, `tests/test_banco_raices.py` |
| …→e26bb99 (11) | `orca/expresiones` (Antigravity) | igualdades, alias, diagnósticos de sintaxis y dominio, KaTeX | `src/biseccion/{normalizador,diagnosticos,dominio}.py` |
| 1060aa4 | integrador | intervalo de IV-3 sin el polo π/2 | `tests/validacion/funciones_independientes.py` |
| 7196bbd, 9a5fb83 | integrador | INC-005 (la prueba entró en el commit anterior a la corrección) | `src/ui/web_server.py`, `tests/test_servidor_local.py` |
| 580bcb5 | integrador | INC-007, salida de Python en UTF-8 en pruebas Node | `tests/test_raices_errores_ui.cjs`, `test_katex_render.cjs` |
| f9a79b4, c6fdf36 | integrador | aceptación con la notación del documento | `tests/test_validacion_ejercicios.py` |

## 2026-11-23 — etapa 2: módulo 11 (Jacobi y Gauss-Seidel)
| Origen | Motivo | Archivos principales |
|---|---|---|
| integrador | contrato, firmas, casos y referencias exactas; AGENTS.md | `docs/contratos/iterativos.md`, `tests/validacion/*iterativos*` |
| `orca/jacobi` (Codex 1) | entrada exacta, dominancia, reordenamiento, rango, residuo, Jacobi; R1-R3 | `src/iterativos/{entrada,matriz,jacobi}.py` |
| `orca/gauss-seidel` (Codex 2) | Gauss-Seidel, espectro exacto (Schur-Cohn), parada, resolvedor, API; INC-015/017/018 | `src/iterativos/{gauss_seidel,convergencia,resolver}.py`, `web_server.py` |
| `orca/iterativos-ui` (Antigravity) | lector de texto, vista, gráficas, KaTeX, 10 cifras, motivos, robustez | `src/iterativos/sistema_texto.py`, `src/ui/web/iterativos.{js,css}`, `index.html` |
| integrador | ruta `/texto`, exportaciones, `?v=` por contenido, regresión por huella, aceptación HTTP | `web_server.py`, `index.html`, `tests/test_validacion_iterativos.py` |
| integrador | auditoría y roadmap; README y guía matemática; release rc.3 | `docs/auditoria/*`, `README.md`, `docs/guia-matematica.md` |

Todos los commits de agentes se integraron con `cherry-pick` (autoría del propietario conservada) y ≤ 100 líneas.

## 2026-11-23 — etapa 5: consolidación con herramientas reales
| Origen | Motivo | Archivos principales |
|---|---|---|
| integrador | job `externos` (TeX Live, Calc, Gnumeric); auditoría visual GitHub; fórmula de Gauss-Seidel; firma | `.github/workflows/windows-release.yml`, `docs/guia-matematica.md`, `docs/firma-opciones.md` |
| `orca/consolidacion-latex-rendimiento` (Codex 2) | compilación pdflatex real; oráculo CSV revisado; mediciones 16 MiB | `tests/test_externo_latex.py`, `tests/test_exportacion_modulos.py`, `scripts/medir_*.py` |
| `orca/consolidacion-csv` (Codex 1) | abrir/guardar/reabrir con Calc y Gnumeric; regla `<`/`>` en Markdown | `tests/test_externo_csv.py`, `scripts/verificar_markdown.py` |
| `orca/consolidacion-chrome` (Antigravity) | diagnóstico Chrome; INC-024 a INC-027 en la exportación | `tests/test_p2_browser.cjs`, `src/ui/web/exportar.js`, `index.html` |
| integrador | rutas personales sustituidas por `%TEMP%`; incidencias, estado y release | `docs/validacion/*`, `docs/INCIDENCIAS.md`, `docs/ORCA-ESTADO.md` |

## 2026-11-24 — etapa final: v1.0.0
| Origen | Motivo | Archivos principales |
|---|---|---|
| integrador | INC-031: tiempos del diagnóstico, espera 120 s, flujo de estabilidad en 5 máquinas limpias | `desktop.py`, `src/ui/diagnostico.py`, `scripts/*windows*.ps1`, `.github/workflows/windows-estabilidad.yml` |
| `orca/consolidacion-csv` (Codex 1) | README, distribución, CHANGELOG y notas de v1.0.0 | `README.md`, `docs/distribucion.md`, `CHANGELOG.md`, `docs/notas-v1.0.0.md` |
| integrador | versión 1.0.0; Excel para la Web; releases | `src/core/version.py`, `docs/validacion/excel-web.md`, `docs/RELEASES.md` |

## 2026-11-27 — Dev-Carbon y mejoras para el banco final
| Origen | Motivo | Archivos principales |
|---|---|---|
| Carbon, Codex 1, Codex 2 (`Dev-Carbon`) | auditoría de coherencia C-01…C-21, banco final 50-64, independencia lineal, «Usar resultado como A» (INC-032) | `docs/auditoria/carbon-coherencia.md`, `src/**`, `tests/validacion/banco_final.py` |
| `orca/final-lineal` (Codex 1) | forma A·X = B y verificación algebraica de dependencia | `src/ecuaciones`, `src/vectores`, `src/procedimientos/lineal.py`, `app.js` |
| `orca/final-numerico` (Codex 2) | orden de convergencia observado; selector de condición y recomendación de método (INC-033) | `src/raices/`, métodos de raíces, `web_server.py`, vistas 07-10 |

## 2026-11-27 — propuestas de UX C-22…C-28 (INC-034)
| Origen | Motivo | Archivos principales |
|---|---|---|
| `orca/ux-movil` (Antigravity) | C-25: áreas táctiles de 44 px y una columna bajo 480 px | `styles.css`, CSS de 07-11 |
| `orca/ux-lineal` (Codex 1) | C-27 en 01-06 (aviso de casillas vacías) y C-26 (Inversa 1×1, Cofactores ≤ 6) | `app.js`, `index.html` |
| `orca/ux-numerico` (Codex 2) | C-22, C-24, C-27 en el módulo 11, C-28a y C-23 parcial | vistas 07-11, `src/procedimientos/numerico.py`, `web_server.py` |

## 2026-11-30 — determinante en el resultado de Inversa (pendiente de integración)
| Commit | Motivo | Archivos principales |
|---|---|---|
| b6e8343 | determinante exacto para cualquier orden admitido, justificación y paso exportable; referencias II-1…II-10 | `src/matrices/inversa.py`, `web_server.py`, `src/procedimientos/lineal.py`, `tests/test_inversa_determinante.py` |
| 91c1eb5 | determinante con KaTeX antes de la inversa, también singular; prueba de vista | `app.js`, `index.html`, `tests/test_lineal_ui.cjs` |

Solo cambia `app.js?v=c97ffdf83443` en `index.html`: SHA-256 sobre contenido LF para invalidar la caché.
La huella normalizada del marcado permanece intacta; no se cambia el valor esperado de su prueba de regresión.

