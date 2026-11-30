# Notas de v1.4.0

A sugerencia de un alumno, esta versión completa el resultado del módulo **Inversa** con el determinante
exacto y la justificación de la existencia de la inversa. Conserva los once módulos y las capacidades de
[v1.3.0](notas-v1.3.0.md), incluidos sus resultados matemáticos y controles.

## Determinante y existencia de la inversa

Al calcular por **Gauss** o **Gauss-Jordan**, Inversa muestra el determinante exacto para cualquier orden
admitido, antes de la matriz inversa. Se mantiene el límite de matrices de orden 1 a 6.
La justificación aparece también cuando la matriz es singular:

- $`\det(A) = -146 \neq 0`$, por tanto A es invertible.
- $`\det(A) = 0`$, por tanto A no tiene inversa.

El procedimiento y la exportación LaTeX incorporan el paso **Determinante y existencia de la inversa**
antes de la reducción por filas. Se conserva la comprobación exacta de $`A\cdot A^{-1}=I`$ y
$`A^{-1}\cdot A=I`$ cuando existe la inversa.

Así, los ejercicios **20–29 del banco final** se resuelven completos en un solo módulo: calcular el
determinante y la inversa, justificar su existencia mediante el determinante y comprobar el producto.

## Instalación y límites conocidos

Consulte el [README](../README.md#instalar-en-windows) para instalar en Windows 10/11 x64 con WebView2,
usar el ZIP portable o ejecutar desde el código. Las descargas y sus sumas SHA-256 se ofrecen en las
[publicaciones oficiales](https://github.com/wigar03/Calculadora-AlgebraLineal/releases/latest).

Se mantienen los límites de [v1.3.0](notas-v1.3.0.md). Los ejercicios 46 y 49 siguen sin igualdad completa
en el enunciado original (IV-2 e IV-5); no se les asigna una solución inventada. Los ejecutables siguen
**sin firma digital**: Windows puede advertir o impedir su ejecución según las políticas de seguridad del equipo.
Excel de escritorio y Excel para la Web **no están verificados directamente**; las comprobaciones previas
con LibreOffice Calc y Gnumeric no sustituyen esa prueba.

Las gráficas, la recomendación y el orden observado son orientativos; los métodos pueden no converger.
La certificación por cambio de signo puede no demostrar una raíz múltiple o una raíz en un extremo.

Los fundamentos y las instrucciones de cada módulo se conservan en la [guía matemática](guia-matematica.md).
