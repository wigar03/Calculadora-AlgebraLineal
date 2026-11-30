# Notas de v1.5.0

A sugerencia de un estudiante, Bisección permite observar la gráfica antes de elegir el intervalo de resolución,
y los cuatro métodos de raíces justifican sus datos iniciales. Conserva los once módulos, los resultados
matemáticos y las capacidades de [v1.4.0](notas-v1.4.0.md).

## Bisección por pasos

Bisección sigue un flujo de cuatro pasos, como Regla falsa:

1. **Función y gráfica.** Escriba la función y el rango que desea explorar, y pulse **Graficar función**.
   Se muestran la curva y los intervalos candidatos con cambio de signo antes de pedir el intervalo de resolución
   y los parámetros del cálculo.
2. **Intervalo.** Pulse un candidato para rellenar los extremos $`a`$ y $`b`$, o escríbalos a mano.
3. **Parámetros.** Elija criterio de parada, tolerancia, máximo de iteraciones y condición de la raíz.
   **Recomendar método** ofrece orientación con los datos elegidos, sin garantizar convergencia.
4. **Resolver.** Obtenga la tabla, el diagnóstico de convergencia observada y la gráfica de las iteraciones.

**Regla falsa, Newton-Raphson y Secante ya graficaban antes de pedir los valores iniciales.**
Esta versión incorpora ese orden de trabajo a Bisección. Los candidatos proceden de un análisis numérico:
la gráfica y el muestreo no demuestran continuidad ni unicidad de la raíz.

## Justificación de los datos iniciales

Los cuatro métodos empiezan su procedimiento, la exportación LaTeX y la impresión con el paso
**Justificación de los datos iniciales**, usando las evaluaciones del cálculo:

- **Bisección y Regla falsa:** muestran $`f(a)`$ y $`f(b)`$ y sus signos. Si la función es continua en
  $`[a,b]`$ y los signos son opuestos, existe al menos una raíz en ese intervalo; no se garantiza que sea única.
- **Newton-Raphson:** muestra $`f(x_0)`$ y $`f'(x_0)`$. Una derivada inicial definida y distinta de cero permite
  calcular la primera tangente; no garantiza convergencia.
- **Secante:** muestra $`f(x_0)`$ y $`f(x_1)`$. Con puntos distintos y evaluaciones distintas puede trazarse
  la primera secante; no garantiza convergencia ni requiere signos opuestos.

El paso también explica si un dato inicial ya es una raíz o si una derivada o denominador nulos impiden iterar.
Esta explicación conserva las aproximaciones, los criterios de parada y los resultados existentes.

## Instalación y límites conocidos

Consulte el [README](../README.md#instalar-en-windows) para instalar en Windows 10/11 x64 con WebView2,
usar el ZIP portable o ejecutar desde el código. Las descargas y sus sumas SHA-256 se ofrecen en las
[publicaciones oficiales](https://github.com/wigar03/Calculadora-AlgebraLineal/releases/latest).

Se mantienen los límites de [v1.4.0](notas-v1.4.0.md). Los ejercicios 46 y 49 siguen sin igualdad completa
en el enunciado original (IV-2 e IV-5); no se les asigna una solución inventada. Los ejecutables siguen
**sin firma digital**: Windows puede advertir o impedir su ejecución según las políticas de seguridad del equipo.
Excel de escritorio y Excel para la Web **no están verificados directamente**; las comprobaciones previas
con LibreOffice Calc y Gnumeric no sustituyen esa prueba.

Las gráficas, la recomendación y el orden observado son orientativos; los métodos pueden no converger.
La certificación por cambio de signo puede no demostrar una raíz múltiple o una raíz en un extremo.

Los fundamentos y las instrucciones de cada módulo se conservan en la [guía matemática](guia-matematica.md).
