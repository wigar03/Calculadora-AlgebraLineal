# Notas de v1.6.0

A sugerencia de un alumno, **Operaciones con matrices** añade la matriz C y el campo **Expresión** para
obtener el procedimiento completo y el resultado exacto de una combinación con escalares de A, B y C
en una sola respuesta. Conserva los once módulos y las capacidades de [v1.5.0](notas-v1.5.0.md).

## Expresiones con matrices

En el módulo 3:

1. Introduzca las matrices que utiliza la expresión, con sus tamaños y elementos. Cada matriz admite
   de 1 a 8 filas y de 1 a 8 columnas; para sumarlas o restarlas deben tener las mismas dimensiones.
2. Escriba la combinación en **Expresión**, por ejemplo `A+B+C`, `2A+B`, `A−3B` o `1/2A−C`.
   Puede usar escalares enteros, decimales con punto o fracciones, espacios y el signo menos Unicode.
   La multiplicación por escalar admite tanto `2A` como `2*A`.
3. Pulse **Calcular expresión** para obtener el procedimiento y el resultado exacto en un solo cálculo.

El procedimiento desarrolla primero cada producto por escalar con sus elementos y después cada suma o resta
elemento a elemento, en el orden de la expresión. Las fracciones se conservan exactas; puede exportar
el procedimiento y el resultado en **LaTeX**, exportar la tabla del resultado en **CSV** e imprimir
o guardar como **PDF**. Así, cada expresión de los **ejercicios 55–59 del banco final** se resuelve en un paso,
sin encadenar cálculos separados.

Los errores indican si una matriz usada está vacía, si las dimensiones no permiten sumar o restar, o si la
sintaxis es incorrecta. Las expresiones **no admiten productos de matrices** como `A*B` o `AB`:
para calcular ese producto, utilice el botón **Multiplicar**.

Se conservan **Usar resultado como A** y los botones existentes de suma, resta, producto por escalar,
multiplicación de matrices y transpuesta. Puede seguir encadenando operaciones con fracciones exactas.

## Instalación y límites conocidos

Consulte el [README](../README.md#instalar-en-windows) para instalar en Windows 10/11 x64 con WebView2,
usar el ZIP portable o ejecutar desde el código. Las descargas y sus sumas SHA-256 se ofrecen en las
[publicaciones oficiales](https://github.com/wigar03/Calculadora-AlgebraLineal/releases/latest).

Se mantienen los límites de [v1.5.0](notas-v1.5.0.md). Los ejercicios 46 y 49 siguen sin igualdad completa
en el enunciado original (IV-2 e IV-5); no se les asigna una solución inventada. Los ejecutables siguen
**sin firma digital**: Windows puede advertir o impedir su ejecución según las políticas de seguridad del equipo.
Excel de escritorio y Excel para la Web **no están verificados directamente**; las comprobaciones previas
con LibreOffice Calc y Gnumeric no sustituyen esa prueba.

Las gráficas, la recomendación y el orden observado son orientativos; los métodos pueden no converger.
La certificación por cambio de signo puede no demostrar una raíz múltiple o una raíz en un extremo.

Los fundamentos y las instrucciones de cada módulo se conservan en la [guía matemática](guia-matematica.md).
