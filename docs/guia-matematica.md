# Calculadora de Álgebra Lineal: Vectores, Matrices y Ecuaciones Matriciales

Universidad Americana (UAM), Facultad de Ingeniería y Arquitectura (FIA).
Álgebra Lineal (MTM0120), Primer Corte Evaluativo (30 Puntos).

- Docente: Carlos Iván Argüello.
- Grupo: Grupo 10.
- Modalidad: Grupal con defensa/exposición individual.
- Proyecto: PROGRAMA VECTORES: Operaciones Algebraicas en $`ℝ^n`$,
  Combinación Lineal y Ecuaciones Matriciales.
- Integrantes: William Antonio García García, Caleb Jordan Tardencilla Alvarado,
  Rafael Hernández Sánchez y Andrés Sebastián González Maradiaga.

---

## 1. Descripción de la Actividad y Objetivos

El proyecto permite resolver y analizar los siguientes problemas:

1. **Operaciones vectoriales en $`ℝ^n`$** de dimensión arbitraria desconocida a priori.
2. **Evaluación de combinación lineal** para determinar rigurosamente si un vector $`b`$ pertenece al subespacio generado por un conjunto de vectores $`\{v_1, v_2, \dots, v_k\}`$.
3. **Operaciones matriciales fundamentales**: adición, sustracción, producto por escalar, multiplicación de matrices $`A_{m \times n} \cdot B_{n \times p}`$ y transpuesta $`A^T`$ con análisis de simetría y propiedades.
4. **Cálculo de la inversa de una matriz $`A^{-1}`$**: siguiendo el procedimiento analítico formal (matriz aumentada $`[A \mid I_n]`$, fórmula $`2 \times 2`$, métodos de Gauss y Gauss-Jordan, detección de matrices singulares y doble verificación $`A \cdot A^{-1} = I_n`$ y $`A^{-1} \cdot A = I_n`$).
5. **Resolución computacional de ecuaciones matriciales** de la forma $`Ax = b`$ con clasificación completa según el Teorema de Rouché-Capelli e integración directa con el programa de eliminación de renglones desarrollado en la **Semana #3**.
6. **Cálculo del determinante de matrices cuadradas $`|A|`$ en la interfaz interactiva**: implementación 100% Python estándar (sin librerías externas) integrada en el servidor web, que permite seleccionar entre **Expansión por Cofactores (Laplace)** y **Descomposición LU ($`PA = LU`$)**, evaluando e indicando dinámicamente la eficiencia computacional ($`O(n!)`$ vs $`O(n^3)`$) antes de la selección.
7. **Búsqueda numérica de raíces por bisección**: sección independiente con función editable, intervalo inicial, criterios de parada, tabla de iteraciones, verificación del residuo y gráfica interactiva con zoom in, zoom out, enfoque en la raíz, restablecimiento y desplazamiento.
8. **Regla falsa**: gráfica, continuidad, selección y validación del intervalo e iteraciones.
9. **Newton-Raphson**: derivada simbólica, gráfica, punto inicial elegido por el usuario, sustitución de la fórmula y tabla con errores y residuo.
10. **Secante**: dos puntos manuales, rectas secantes, errores y residuo.
11. **Jacobi y Gauss-Seidel**: métodos iterativos para $`Ax = b`$ con análisis de convergencia, tabla, residuo y comparación.

---

## 2. Cumplimiento Estricto del Contrato Didáctico

> [!IMPORTANT]
> **Normas Técnicas y Restricciones:**
> - **Prohibición de librerías externas**: Queda estrictamente prohibido el uso de NumPy, SciPy o rutinas avanzadas de álgebra de `math`.
> - **100% Python Estándar**: Implementado utilizando únicamente listas, bucles `for` / `while`, condicionales `if` / `else` y funciones modulares.
> - **Aritmética Exacta en $`\mathbb{Q}`$**: Para prevenir imprecisiones por redondeo binario de coma flotante (IEEE-754) en el cálculo de rangos e independencia lineal, se utiliza la librería estándar `fractions.Fraction`.
> - **Comentarios en el Código**: Cada función cuenta con documentación teórica exhaustiva que explica el procedimiento algebraico equivalente.

Estas restricciones didácticas corresponden a los módulos originales de álgebra lineal (1 a 6). Los métodos numéricos (7 a 10) utilizan `ast` y `math` de Python y SVG en el navegador, sin dependencias de ejecución adicionales. Sus cálculos usan punto flotante y no alteran la aritmética fraccionaria de los otros módulos. Jacobi y Gauss-Seidel (módulo 11) combinan iteración numérica con análisis y verificación exactos.

---

## 3. Fundamentos Algebraicos por Módulo

**Entradas por rejilla.** En los módulos 1–6 y 11, las casillas vacías se toman como cero y el resultado
indica sus nombres, por ejemplo `A[2,3]` o `b[1]`. El aviso se limpia al recalcular, limpiar o cargar un ejemplo.
Los ceros escritos explícitamente no generan ese aviso.

**Uso táctil.** Los botones y controles ajustados tienen áreas de al menos 44 píxeles en dispositivos táctiles;
las celdas de las rejillas alcanzan esa altura mínima. En los métodos numéricos, los campos se muestran en una
columna cuando el ancho de la pantalla es de 480 píxeles o menos. Los módulos 07–11 unifican la iconografía
de los controles de zoom y de los botones de limpieza.

**Gráficas en el plano.** Vectores, Combinación lineal y Ecuaciones muestran apoyo gráfico en
$`ℝ^2`$ solo cuando la dimensión es 2. Las gráficas son orientativas, tienen escala automática y
son visibles al imprimir. Las fracciones se aproximan solo para dibujar: el procedimiento, la verificación
exacta y las exportaciones LaTeX y CSV se conservan.

### Módulo 1: Operaciones Vectoriales en $`ℝ^n`$

Un vector $`v \in ℝ^n`$ es una $`n`$-tupla ordenada de escalares: $`v = (v_1, v_2, \dots, v_n)`$. La calculadora admite $`1 \le n \le 20`$:

- **Suma Vectorial**: $`u + v = (u_1 + v_1, u_2 + v_2, \dots, u_n + v_n)`$, requiriendo $`\dim(u) = \dim(v) = n`$.
- **Resta Vectorial**: $`u - v = u + (-1)v = (u_1 - v_1, \dots, u_n - v_n)`$.
- **Multiplicación por Escalar**: $`c \cdot v = (c \cdot v_1, c \cdot v_2, \dots, c \cdot v_n)`$, para $`c \in ℝ`$.
- **Producto Escalar Euclídeo (Producto Punto)**: $`\langle u, v \rangle = \sum_{i=1}^n u_i \cdot v_i`$.
- **Norma al Cuadrado**: $`\|v\|^2 = \langle v, v \rangle = \sum_{i=1}^n v_i^2`$.

Con $`n=2`$, al calcular suma, resta o producto por escalar se representan $`u`$, $`v`$ y el resultado
con flechas desde el origen. La suma incluye el paralelogramo. En el producto punto se muestra el ángulo
entre $`u`$ y $`v`$; si alguno es nulo, se indica que el ángulo no está definido.

### Módulo 2: Evaluación de Combinación Lineal

Se admiten $`1 \le n \le 15`$ componentes y $`1 \le k \le 10`$ vectores. Con objetivo cero, el resultado indica independencia, rango y, si hay dependencia, una relación no trivial y un vector despejado.

Con $`b=0`$, la pertenencia por sí sola no demuestra dependencia: elija este objetivo para estudiar el sistema
homogéneo. Si $`\mathrm{rg}(V)=k`$, solo existe la solución trivial y los vectores son independientes. Si
$`\mathrm{rg}(V)\lt k`$, se muestra una relación $`\sum_{i=1}^k c_i v_i=0`$ con coeficientes no todos nulos.
El procedimiento sustituye esos coeficientes componente a componente, obtiene el vector cero y comprueba el
vector despejado con fracciones exactas. Así se verifica algebraicamente la conclusión de los ejercicios 60–64.

Con $`n=2`$, la gráfica representa los generadores y $`b`$. Si es combinación, la cadena punta-cola
de los vectores escalados llega hasta $`b`$; en una familia de soluciones se dibuja una descomposición
fijando los parámetros libres a cero. Con $`b=0`$ y dependencia, la relación no trivial se representa
como una cadena que regresa al origen. La conclusión se comprueba en el procedimiento exacto.

Dado un conjunto de vectores $`S = \{v_1, v_2, \dots, v_k\} \subset ℝ^n`$ y un vector objetivo $`b \in ℝ^n`$, $`b`$ es combinación lineal de $`S`$ si existen escalares $`c_1, c_2, \dots, c_k \in ℝ`$ tales que:

```math
c_1 v_1 + c_2 v_2 + \dots + c_k v_k = b
```

Para resolverlo computacionalmente, se construye la matriz aumentada $`[V \mid b]`$ donde cada vector $`v_j`$ forma una columna de coeficientes:

```math
\left(\begin{array}{cccc|c}v_{11} & v_{12} & \cdots & v_{1k} & b_1 \\ v_{21} & v_{22} & \cdots & v_{2k} & b_2 \\ \vdots & \vdots & \ddots & \vdots & \vdots \\ v_{n1} & v_{n2} & \cdots & v_{nk} & b_n\end{array}\right)
```

El sistema se resuelve y clasifica rigurosamente mediante el **Teorema de Rouché-Capelli**:

#### 1. Sistema Compatible Determinado (SCD)
Existe una **combinación lineal única** si y solo si el rango de la matriz de coeficientes coincide con el de la matriz aumentada y es igual al número de vectores:

```math
\mathrm{rg}(V) = \mathrm{rg}(V \mid b) = k \implies b \in \mathrm{gen}(S)
```

#### 2. Sistema Compatible Indeterminado (SCI)
Existen **infinitas combinaciones lineales** si el rango coincide pero es estrictamente menor al número de vectores:

```math
\mathrm{rg}(V) = \mathrm{rg}(V \mid b) < k \implies b \in \mathrm{gen}(S)
```

#### 3. Sistema Incompatible (SI)
El vector $`b`$ **no es combinación lineal** de los vectores de $`S`$ si el rango de la matriz aumentada es estrictamente mayor al de la matriz de coeficientes:

```math
\mathrm{rg}(V) < \mathrm{rg}(V \mid b) \implies b \notin \mathrm{gen}(S)
```

### Módulo 3: Operaciones Matriciales Básicas

Cada matriz de entrada admite hasta 8 filas y 8 columnas, con al menos una de cada una.

**Expresiones con A, B y C.** A sugerencia de un alumno, [v1.6.0](notas-v1.6.0.md) añade la matriz C y el campo
**Expresión** para calcular una combinación completa con escalares en una sola respuesta:

1. Ajuste los tamaños e introduzca los elementos de las matrices que utilizará. Para sumar o restar,
   las matrices usadas deben tener las mismas dimensiones.
2. Escriba una expresión como `A+B+C`, `2A+B`, `A−3B` o `1/2A−C`. Se admiten escalares enteros,
   decimales con punto y fracciones, espacios y el signo menos Unicode; puede escribir `2A` o `2*A`.
3. Pulse **Calcular expresión**. Primero se muestran los productos por escalar con sus elementos y después
   las sumas o restas elemento a elemento, en el orden de la expresión, junto al resultado exacto.

Así, cada expresión de los ejercicios **55–59 del banco final** se resuelve en un solo cálculo.
El procedimiento y el resultado pueden copiarse en **LaTeX**, la tabla del resultado puede exportarse en
**CSV** y la respuesta puede imprimirse o guardarse como **PDF**.

Los mensajes identifican matrices usadas vacías, dimensiones incompatibles y errores de sintaxis.
En **Expresión**, una matriz usada completamente vacía se considera no definida; las casillas sueltas vacías
se toman como cero y se avisa de sus posiciones, también para C. Las matrices que no se usan pueden dejarse vacías.
El campo no admite productos matriciales como `A*B` o `AB`: utilice el botón **Multiplicar** para obtenerlos.

Se conservan los botones de suma, resta, producto por escalar, multiplicación de matrices y transpuesta,
y **Usar resultado como A** permite seguir encadenando operaciones con fracciones exactas, conservando
los valores de B, C y del escalar.

Para matrices $`A, B \in \mathcal{M}_{m \times n}(ℝ)`$ y un escalar $`k \in ℝ`$:

#### Adición y Sustracción
Válida únicamente si ambas matrices tienen la misma dimensión:

```math
\dim(A) = \dim(B) = m \times n
```

La suma y resta se calculan componente a componente:

```math
(A \pm B)_{ij} = a_{ij} \pm b_{ij}
```

#### Multiplicación por Escalar
Para cualquier escalar real $`k \in ℝ`$:

```math
(k \cdot A)_{ij} = k \cdot a_{ij}
```

#### Multiplicación de Matrices
Dadas una matriz $`A`$ de dimensión $`m \times n`$ y una matriz $`B`$ de dimensión $`n \times p`$, el producto está definido si y solo si el número de columnas de $`A`$ coincide con el número de filas de $`B`$:

```math
\mathrm{cols}(A) = \mathrm{filas}(B) = n
```

La matriz resultante $`C = A \cdot B`$ tiene dimensión $`m \times p`$:

```math
C_{m \times p} = A_{m \times n} \cdot B_{n \times p}
```

Donde cada entrada de la matriz resultante se obtiene mediante la suma de productos de fila por columna:

```math
c_{ij} = \sum_{k=1}^n a_{ik} \cdot b_{kj}
```

#### Transpuesta de una Matriz $`A^T`$
Dada una matriz $`A \in \mathcal{M}_{m \times n}(ℝ)`$, su transpuesta $`A^T \in \mathcal{M}_{n \times m}(ℝ)`$ intercambia ordenadamente sus filas por columnas:

```math
(A^T)_{ji} = a_{ij}, \quad \forall \, 1 \le i \le m, \; 1 \le j \le n
```

El programa analiza exhaustivamente sus propiedades teóricas:
- **Involución**: $`(A^T)^T = A`$.
- **Distributividad respecto a la suma**: $`(A + B)^T = A^T + B^T`$.
- **Homogeneidad con escalar**: $`(k \cdot A)^T = k \cdot A^T`$.
- **Propiedad multiplicativa (orden invertido)**: $`(A \cdot B)^T = B^T \cdot A^T`$.
- **Simetría y antisimetría**: si $`A`$ es cuadrada ($`m = n`$), se evalúa si es simétrica ($`A^T = A`$) o antisimétrica ($`A^T = -A`$).
- **Invarianza de la traza para matrices cuadradas**: $`\mathrm{tr}(A^T) = \mathrm{tr}(A) = \sum_{i=1}^n a_{ii}`$.
- **Invertibilidad de la transpuesta (Teorema Unidad 2.2 c)**: $`(A^T)^{-1} = (A^{-1})^T`$.

### Módulo 4: Inversa de una Matriz $`A^{-1}`$

Este módulo implementa el cálculo y análisis formal de la inversa de una matriz:

La interfaz y la API admiten matrices de orden 1 a 6. Para una matriz de un solo elemento no nulo,
la inversa contiene su recíproco; si el elemento es cero, la matriz es singular.

Desde v1.4.0, a sugerencia de un alumno, el resultado comienza con el determinante exacto para cualquier
orden admitido y la justificación de la existencia de la inversa, antes de mostrar la matriz inversa:

- $`\det(A) = -146 \neq 0`$, por tanto A es invertible.
- $`\det(A) = 0`$, por tanto A no tiene inversa; la matriz es singular.

El procedimiento y la exportación LaTeX incluyen el paso **Determinante y existencia de la inversa** antes
de la reducción por filas. Así, los ejercicios 20–29 del banco final se resuelven completos en este módulo:
determinante, inversa, justificación y comprobación de $`A\cdot A^{-1}=I_n`$. Se conservan los controles y
los resultados matemáticos existentes.

#### 1. Definición Formal
Sea $`A`$ una matriz cuadrada de orden $`n \times n`$. Se dice que $`A`$ es **invertible** (o no singular) si existe una matriz $`C`$ de orden $`n \times n`$ tal que:

```math
C \cdot A = I_n \quad \text{y} \quad A \cdot C = I_n
```

Donde $`I_n`$ es la matriz identidad de orden $`n \times n`$. Dicha matriz $`C`$ es única y se denota como $`C = A^{-1}`$. Una matriz que no posee inversa se denomina **matriz singular** ($`\det(A) = 0`$).

#### 2. Teorema de Inversión para Matrices $`2 \times 2`$
Sea $`A = \begin{bmatrix} a & b \\ c & d \end{bmatrix}`$. Si $`ad - bc \neq 0`$, entonces $`A`$ es invertible y:

```math
A^{-1} = \frac{1}{ad - bc} \begin{bmatrix} d & -b \\ -c & a \end{bmatrix}
```

Si $`ad - bc = 0`$, entonces la matriz $`A`$ no es invertible.

#### 3. Algoritmo de Reducción por Renglones $`[A \mid I_n] \sim [I_n \mid A^{-1}]`$
Una matriz $`A`$ de $`n \times n`$ es invertible si y solo si es equivalente por filas a la matriz identidad $`I_n`$. Cualquier secuencia de operaciones elementales de renglón que transforme $`A`$ en $`I_n`$ transforma simultáneamente $`I_n`$ en $`A^{-1}`$:

```math
[A \mid I_n] \sim \dots \sim [I_n \mid A^{-1}]
```

El programa ofrece dos métodos de cálculo:
- **Método Gauss-Jordan**: eliminación de renglones simultánea (hacia adelante y hacia atrás en cada columna pivote), normalizando cada renglón pivote $`R_i \leftarrow \frac{1}{p} R_i`$ y anulando todos los elementos restantes de la columna ($`R_k \leftarrow R_k - c R_i`$).
- **Método de Gauss**: eliminación gaussiana hacia adelante hasta obtener la matriz triangular superior $`[U \mid B]`$. Se comprueba que ningún pivote diagonal sea nulo ($`\mathrm{rg}(A) = n`$), y posteriormente se ejecuta la fase regresiva de normalización unitaria y anulación sobre la diagonal.

#### 4. Verificación Rigurosa Dual
Conforme a la exigencia didáctica del curso (*"No basta con obtener una matriz"*), el sistema comprueba automáticamente ambas identidades conmutativas en aritmética fraccionaria exacta:

```math
A \cdot A^{-1} = I_n \quad \text{y} \quad A^{-1} \cdot A = I_n
```

Verificando además que el residuo matricial sea nulo:

```math
R = A \cdot A^{-1} - I_n = 0_{n \times n}
```

#### 5. Propiedades Teóricas y Teorema de la Matriz Invertible
- $`(A^{-1})^{-1} = A`$
- $`(A \cdot B)^{-1} = B^{-1} \cdot A^{-1}`$
- $`(A^T)^{-1} = (A^{-1})^T`$
- Si $`A`$ es invertible, la ecuación matricial $`Ax = b`$ posee solución única $`x = A^{-1}b`$.
- Caracterizaciones equivalentes: $`\mathrm{rg}(A) = n`$, $`n`$ posiciones pivote, columnas linealmente independientes y núcleo trivial ($`Ax = 0 \implies x = 0`$).

### Módulo 5: Ecuaciones Matriciales $`Ax = b`$ y Enlace al Programa Anterior

Se admiten hasta 10 ecuaciones y 10 incógnitas, incluidas matrices rectangulares, con al menos una fila y una columna.

Con dos incógnitas, cada ecuación se dibuja como una recta etiquetada, incluidas verticales y horizontales.
La gráfica señala la intersección común si hay solución única; con infinitas soluciones muestra rectas
coincidentes, una sola recta o todo el plano, según las restricciones. Un sistema incompatible puede mostrar
paralelas o rectas sin punto común. Las ecuaciones de coeficientes nulos se identifican como todo el plano
o sin puntos, según su término independiente. El número de ecuaciones puede ser distinto de dos.

Dada una matriz de coeficientes $`A \in \mathcal{M}_{m \times n}(ℝ)`$ y un vector de términos independientes $`b \in ℝ^m`$, el sistema lineal se expresa en forma matricial compacta:

```math
A \cdot x = b
```

El proceso de análisis y resolución comprende:

1. **Forma matricial explícita**: Se muestra $`A\cdot X=B`$ con la matriz de coeficientes, $`X=(x_1,\ldots,x_n)^T`$ y $`B=(b_1,\ldots,b_m)^T`$, también en la exportación LaTeX; no requiere que $`m=n`$ (ejercicios 50–54).
2. **Matriz Aumentada**: Se construye $`[A \mid b] \in \mathcal{M}_{m \times (n+1)}(ℝ)`$.
3. **Llamada Directa al Motor de la Semana #3**: Se invoca directamente el módulo de eliminación por renglones desarrollado en el proyecto anterior, obteniendo la matriz escalonada y reducida junto con el registro detallado de las operaciones elementales de fila (intercambio de filas, multiplicación por escalar y adición de múltiplos de otra fila).
4. **Clasificación y Solución**: Aplicación rigurosa del Teorema de Rouché-Capelli para determinar si el sistema es Compatible Determinado (solución única), Compatible Indeterminado (infinitas soluciones con parámetros libres) o Incompatible (sin solución).
5. **Comprobación Computacional del Residuo**: En sistemas consistentes con solución $`x_{\mathrm{sol}}`$, el programa comprueba computacionalmente que el vector residual sea exactamente cero:

```math
r = A \cdot x_{\mathrm{sol}} - b = 0
```

### Módulo 6: Determinante de Matrices Cuadradas $`|A|`$ (Cofactores vs Descomposición LU)

El orden admitido es de 1 a 8 para LU y de 1 a 6 para cofactores.
Al elegir un orden mayor que 6, la interfaz desactiva **Cofactores**, selecciona **LU** y explica el límite
junto al control. Cofactores se reactiva al volver a orden 6 o inferior.

Este módulo implementa el cálculo exacto del determinante $`|A|`$ o $`\det(A)`$ para cualquier matriz cuadrada $`A \in \mathcal{M}_{n \times n}(ℝ)`$ mediante una pestaña interactiva dedicada dentro del servidor web de la aplicación, desarrollada 100% en Python estándar (sin librerías prohibidas como NumPy, SciPy o rutinas de `math`):

#### 1. Definición Formal y Significado Geométrico
El determinante es un escalar único asociado a una matriz cuadrada que cuantifica el factor de dilatación o contracción del hipervolumen $`n`$-dimensional generado por los vectores fila o columna.
- Para $`n = 1`$: $`\det([a]) = a`$.
- Para $`n = 2`$: el valor absoluto $`|\det(A)|`$ representa el área del paralelogramo en $`ℝ^2`$; el signo de $`\det(A)`$ indica la orientación.
- Para $`n = 3`$: $`|\det(A)|`$ representa el volumen del paralelepípedo en $`ℝ^3`$; el signo indica la orientación.
- Invertibilidad: $`\det(A) \neq 0 \iff`$ la matriz $`A`$ es no singular (invertible, rango completo $`\mathrm{rg}(A) = n`$). Si $`\det(A) = 0`$, la matriz es singular (filas linealmente dependientes, sin matriz inversa).

#### 2. Método de Expansión por Cofactores (Teorema de Laplace)
Para cualquier fila fija $`i \in \{1, \dots, n\}`$:

```math
\det(A) = \sum_{j=1}^n a_{ij} C_{ij} = \sum_{j=1}^n (-1)^{i+j} a_{ij} \det(M_{ij})
```

Donde $`C_{ij} = (-1)^{i+j} \det(M_{ij})`$ es el cofactor del elemento $`a_{ij}`$, y $`M_{ij}`$ es la submatriz menor de orden $`(n-1) \times (n-1)`$ obtenida suprimiendo la fila $`i`$ y la columna $`j`$.

- **Estrategia Óptima**: El algoritmo inspecciona sistemáticamente filas y columnas para seleccionar aquella con mayor cantidad de ceros, anulando términos y reduciendo la recursión.
- **Complejidad computacional**: $`\mathcal{O}(n!)`$ en el caso general. Al expandir una fila de una matriz de orden $`n`$ aparecen $`n`$ menores inmediatos de orden $`n-1`$, que se resuelven recursivamente. No debe confundirse ese número con los $`n!`$ términos de la fórmula de Leibniz.
- **Límite de la calculadora**: cofactores hasta orden 6, sujeto al presupuesto de salida; para órdenes mayores se utiliza LU.

#### 3. Método de Descomposición LU con Pivoteo Parcial ($`PA = LU`$)
Mediante eliminación gaussiana por renglones con pivoteo parcial y aritmética fraccionaria exacta:

```math
P \cdot A = L \cdot U
```

Donde:
- $`P`$ es la matriz de permutación con $`s`$ intercambios de filas ($`\det(P) = (-1)^s`$).
- $`L`$ es triangular inferior unitaria con unos en la diagonal ($`\det(L) = 1`$) y multiplicadores $`m_{ik} = \frac{u_{ik}}{u_{kk}}`$ debajo de la diagonal.
- $`U`$ es la matriz triangular superior con los pivotes resultantes en su diagonal principal.

Aplicando las propiedades del determinante:

```math
\det(P \cdot A) = \det(L \cdot U) \implies (-1)^s \det(A) = 1 \cdot \left(\prod_{i=1}^n u_{ii}\right)
```

```math
\det(A) = (-1)^s \prod_{i=1}^n u_{ii}
```

Si en alguna columna no existe ningún pivote no nulo disponible, la matriz tiene rango deficiente ($`\mathrm{rg}(A) < n`$) y se concluye inmediatamente que $`\det(A) = 0`$.

- **Complejidad computacional**: $`\mathcal{O}(n^3)`$ operaciones aritméticas; el término dominante del conteo habitual es $`\frac{2}{3}n^3`$. El coste de cada operación con fracciones depende también del tamaño de sus enteros.
- **Límite de la calculadora**: determinantes hasta orden 8; comprobación independiente mediante Bareiss.

#### 4. Análisis Comparativo de Eficiencia Previo a la Selección
Cumpliendo la especificación requerida, la aplicación evalúa e informa **antes de que el usuario elija el método** cuál es el más eficiente según la dimensión $`n`$ actual:
- **Para $`n \le 2`$**: ambos métodos tienen un coste mínimo. Cofactores ofrece la fórmula directa ($`ad - bc`$ para orden 2).
- **Para $`n = 3`$**: Ambos métodos son rápidos y exactos. Cofactores es didáctico (desarrollo por Sarrus / Laplace) mientras que LU presenta una leve ventaja en operaciones elementales.
- **Para $`n \ge 4`$**: se recomienda LU. Su coste cúbico crece más lentamente que el coste factorial de la expansión general por cofactores. La cantidad real de ceros puede reducir el trabajo de esa expansión; las estimaciones no son mediciones de tiempo.

---

### Uso común de los cuatro métodos de raíces

**Vista previa de la función.** Bisección, Regla Falsa, Newton-Raphson y Secante muestran la representación
matemática mientras escribe, sin cambiar la entrada. La vista ayuda a revisar la notación, pero no evalúa
el dominio ni certifica continuidad.

**Justificación de los datos iniciales.** Desde v1.5.0, los cuatro métodos empiezan el procedimiento,
la exportación LaTeX y la impresión con un paso de ese nombre, usando las evaluaciones del cálculo:

- **Bisección y Regla falsa:** muestran $`f(a)`$ y $`f(b)`$ con sus signos. Si la función es continua en
  $`[a,b]`$ y los signos son opuestos, existe al menos una raíz en ese intervalo; no se garantiza unicidad.
- **Newton-Raphson:** muestra $`f(x_0)`$ y $`f'(x_0)`$. Una derivada inicial definida y distinta de cero permite
  calcular la primera tangente, sin garantizar convergencia.
- **Secante:** muestra $`f(x_0)`$ y $`f(x_1)`$. Con puntos distintos y evaluaciones distintas se puede trazar
  la primera secante, sin garantizar convergencia ni exigir cambio de signo.

El paso identifica también un dato inicial que ya es raíz o una derivada o denominador nulos que impiden
iterar. La gráfica y el muestreo no demuestran continuidad ni sustituyen el análisis del dominio.
Regla falsa, Newton-Raphson y Secante ya mostraban la gráfica antes de pedir los valores iniciales;
desde v1.5.0 Bisección permite seguir ese mismo orden de exploración y elección.

**Condición de la raíz.** El selector ofrece cualquier raíz real, positiva o positiva no nula. Las dos opciones
positivas exigen $`x\gt0`$ y excluyen cero; no basta con acercarse a la raíz cero cuando el enunciado la excluye.
Seleccione la condición antes de resolver y revise su comprobación en el resultado y el procedimiento exportado.

**Recomendar método.** Después de escribir función e intervalo o puntos iniciales, este botón presenta una
orientación razonada para Bisección, Regla Falsa, Newton-Raphson y Secante. Examina dominio, cambio de signo,
derivada y primeros pasos evaluables según los datos disponibles. Si faltan datos útiles, indica qué revisar.
El usuario conserva la elección del método y los puntos iniciales; la recomendación previa no garantiza
convergencia ni una raíz admisible. Una gráfica tampoco sustituye el análisis de dominio.

**Convergencia observada.** Los cuatro resultados y sus exportaciones informan una clasificación y, si hay
historial útil suficiente, estimaciones del orden $`p`$ y la constante asintótica $`C`$. Se usan diferencias
absolutas sucesivas, sin suponer conocida la raíz verdadera:

```math
e_k=|x_k-x_{k-1}|,\qquad
p_k\approx\frac{\ln(e_{k+1}/e_k)}{\ln(e_k/e_{k-1})},\qquad
C_k\approx\frac{e_{k+1}}{e_k^p}.
```

Se distinguen **lineal**, **superlineal**, **cuadrática** y **no concluyente**. La razón entre cambios solo
coincide con $`C`$ para orden uno. Se descartan cambios dominados por redondeo y se exige estabilidad de los
órdenes locales; pocas iteraciones o cambios irregulares dejan el diagnóstico no concluyente. En bisección
describe la contracción de los cambios, no el orden del error verdadero. Este diagnóstico empírico no demuestra
convergencia ni existencia de raíz y no sustituye el residuo, el criterio de parada ni la certificación.

**API compartida.** Las cuatro rutas de resolución admiten `condicion`: `real` (predeterminada), `positiva`
o `positiva_no_nula`. Devuelven el diagnóstico en `convergencia_observada`, con `clasificacion`, `orden`,
`constante_asintotica` y su explicación; los valores no estimables son `null`.
`POST /api/raices/recomendar` recibe `funcion` y, según lo disponible, `a`, `b`, `x0`, `x1` y `condicion`;
devuelve `recomendado`, `metodos` con motivos y `justificacion`. Puede no recomendar ningún método.

### Módulo 7: Método de Bisección

Abra la pestaña **Método de Bisección**. Desde v1.5.0, a sugerencia de un estudiante, sigue cuatro pasos,
como Regla falsa, para explorar la gráfica antes de elegir los datos del cálculo:

1. **Función y gráfica.** Ingrese la función y el rango de exploración, y pulse **Graficar función**.
   Se muestran la curva y los candidatos con cambio de signo antes de pedir el intervalo de resolución
   y sus parámetros.
2. **Intervalo.** Pulse un candidato para rellenar $`a`$ y $`b`$, o escriba los extremos a mano.
3. **Parámetros.** Seleccione criterio de parada, tolerancia, máximo de iteraciones y condición de la raíz.
   Puede consultar **Recomendar método** con esos datos.
4. **Resolver.** Obtenga la justificación de los datos iniciales, la tabla, la convergencia observada
   y la gráfica de las iteraciones.

Elija una función continua en todo el intervalo $`[a,b]`$, con $`a < b`$ y valores $`f(a)`$ y $`f(b)`$ de signos opuestos. Si un extremo se evalúa como cero, se informa directamente sin iteraciones. El cambio de signo garantiza existencia de una raíz únicamente bajo la hipótesis de continuidad; no garantiza unicidad. La aplicación no demuestra automáticamente esa hipótesis.

Los módulos se seleccionan desde una **barra lateral izquierda**. En pantallas de hasta 900 px, el botón **Módulos** abre ese menú; puede cerrarlo seleccionando un módulo, haciendo clic fuera o pulsando Escape.

Al escribir la función, la **vista matemática** debajo del campo se actualiza con KaTeX tras una pausa breve de 200 ms. Potencias, fracciones, raíces y funciones se representan a partir del mismo árbol de expresión utilizado para calcular, sin cambiar el texto ni mover el cursor. Una expresión incompleta muestra un aviso mientras continúa escribiendo. La vista no evalúa el dominio ni certifica continuidad. Si KaTeX no carga, se muestra la representación LaTeX y el cálculo sigue disponible.

KaTeX también presenta la función del resultado, la sustitución de la raíz, el intervalo final, las condiciones del método, los criterios de parada y las etiquetas matemáticas de la tabla y sus detalles. Las cifras que requieren notación científica se muestran con potencias de diez. Las expresiones matemáticas de etiquetas, títulos y paneles de los demás módulos utilizan el mismo renderizador; los campos de entrada mantienen la sintaxis editable y los selectores nativos usan nombres descriptivos.

En cada iteración se evalúa el punto medio $`c=(a+b)/2`$ y se conserva la mitad del intervalo con signos opuestos. La tabla muestra $`a`$, $`b`$, $`c`$, sus evaluaciones, el signo de $`f(a)f(c)`$, ancho, cota de error, diferencia absoluta entre aproximaciones, error relativo porcentual y actualización elegida.

La tabla principal mantiene visibles la iteración, $`a`$, $`b`$, $`c`$, $`f(c)`$ y el error relativo. **Ver detalle** despliega las evaluaciones, medidas de error, decisión y valores completos de esa iteración. En pantallas de hasta 1100 px, las filas se presentan como tarjetas con etiquetas; la información se distribuye verticalmente sin necesitar desplazamiento horizontal. El contenedor conserva desplazamiento vertical para tablas largas.

Seleccione uno de los siguientes criterios; el proceso también termina si $`f(c)`$ se evalúa como cero:

| Criterio | Condición de parada | Interpretación de la tolerancia |
| --- | --- | --- |
| Ancho del intervalo | $`b-a \leq \varepsilon`$ | Unidades de $`x`$; la cota de error del punto medio es $`(b-a)/2`$ en aritmética exacta. |
| Error relativo aproximado | $`\left\lvert(c_i-c_{i-1})/c_i\right\rvert\cdot100 \leq \varepsilon`$ | Porcentaje: `1` significa 1 %. No se define en la primera iteración ni con $`c_i=0`$. |
| Residuo | $`\lvert f(c)\rvert \leq \varepsilon`$ | Unidades de $`f(x)`$; un residuo pequeño no garantiza por sí solo un error pequeño en $`x`$. |

La diferencia absoluta de la tabla mide el cambio entre dos aproximaciones, no el error verdadero respecto de una raíz desconocida. El resultado incluye la sustitución en la función original, el intervalo final y la cota obtenida a partir de sus extremos. La gráfica interactiva permite realizar zoom in, zoom out, enfocar la raíz aproximada, restablecer la vista completa al 100% y desplazarse (pan) mediante controles en pantalla, rueda del ratón o arrastre táctil; toma muestras orientativas para el intervalo visualizado y no demuestra continuidad ni permite descartar singularidades entre muestras.

Al mover el cursor sobre la gráfica se muestran las coordenadas de su posición.

**Entradas admitidas:** use `x` como variable, multiplicación explícita (`2*x`), operadores `+`, `-`, `*`, `/`, potencias con `^` o `**`, paréntesis, constantes `pi` y `e`, y funciones `sin` (también `sen`), `cos`, `tan`, `asin`, `acos`, `atan`, `exp`, `ln` (natural), `log` (base 10), `sqrt` y `abs`. También se admiten igualdades como `ln(x) + sen(x) = 1.2`. Los ángulos están en radianes. Los extremos y la tolerancia aceptan decimales con punto, fracciones como `1/2` y notación científica como `1e-4`.

El lenguaje compartido de los cuatro métodos acepta superíndices Unicode completos (`x¹⁰`, `x⁵`, `10⁻⁶`) y el signo menos Unicode `−`. Este signo también se admite en entradas numéricas; la tolerancia admite fracciones en los métodos de raíces y en Iterativos.

En las entradas de raíces, la coma decimal se diagnostica y se pide usar punto: escriba `0.5`, no `0,5`.
Esto no cambia el CSV exportado para hojas de cálculo en español, que utiliza coma decimal.
La certificación distingue tolerancias porcentuales de fracciones y muestra avisos si no puede demostrar una
raíz admisible cercana, incluso cuando se alcanza el criterio de parada. En Bisección y Regla Falsa el error
relativo de parada es porcentual; en Newton-Raphson y Secante es una fracción sin porcentaje.

**Límites y diagnósticos:** tolerancia finita mayor que cero, máximo entero de 1 a 1000 iteraciones, función de hasta 500 caracteres y 120 nodos de expresión, y exponentes de magnitud máxima 1000. Se rechazan sintaxis no permitida, entradas no finitas, intervalos sin cambio de signo y errores de dominio detectados durante la evaluación. Alcanzar el máximo de iteraciones o agotar la precisión se informa sin declarar que se alcanzó la tolerancia. Las evaluaciones usan punto flotante: un cero calculado puede deberse al redondeo o al subdesbordamiento, y la cota del intervalo no incluye los errores de evaluación de la función. Solo se redondea la presentación; el cursor sobre las cifras permite consultar el valor completo.

**Ejemplo de referencia:** el botón correspondiente carga `x^4 - 5*x^3 + 0.5*x^2 - 11*x + 10`, intervalo `[0.6, 1]`, criterio **Residuo** y tolerancia `0.0001`. Produce 15 iteraciones, $`c \approx 0.76392822265625`$ y $`|f(c)| \approx 0.00006538248`$. También hay ejemplos de `cos(x)-x` y `x^10-1`.

Se consultaron los materiales locales de `Docs`, especialmente la hoja `Bisección.xlsx`, la presentación `MÉTODOS NUMERICOS.pptx` y `guia-busqueda-raices.pdf`, para el algoritmo, las columnas y las medidas de error. Las evaluaciones se recalculan desde la función ingresada, pues algunas tablas de los materiales contienen discrepancias numéricas. La carpeta de referencias queda excluida mediante `.gitignore`, tanto si se llama `Docs` como `docs`; los materiales no son necesarios para ejecutar la calculadora.

#### API de bisección

`POST /api/biseccion/resolver` con `Content-Type: application/json`:

```json
{
  "funcion": "cos(x)-x",
  "a": "0",
  "b": "1",
  "criterio": "intervalo",
  "tolerancia": "0.0001",
  "max_iteraciones": 100
}
```

`funcion`, `a` y `b` son obligatorios. Los valores predeterminados restantes son los mostrados. `criterio` admite `intervalo`, `relativo` o `residuo`. La respuesta contiene `funcion_latex`, `raiz`, `f_raiz`, `residuo`, `cota_error`, `intervalo_inicial`, `intervalo_final`, `convergio`, `motivo`, `iteraciones`, `pasos` y `grafica`. Los errores de entrada devuelven HTTP 400 con `error`; una ejecución que llega al límite sin converger devuelve HTTP 200 con `convergio: false` y sus aproximaciones disponibles. Un error relativo indefinido se representa como `null`.

`POST /api/biseccion/preview` recibe `{"funcion": "sqrt(x)+1/x"}` y devuelve `{"latex": "\\sqrt{x} + \\frac{1}{x}"}`. Valida la sintaxis y convierte la expresión a LaTeX sin evaluarla. Una entrada incompleta o no permitida devuelve HTTP 400 con `error`.

`POST /api/biseccion/muestrear` recibe `{"funcion": "cos(x)-x", "a": -1, "b": 2, "cantidad": 201}` y devuelve `{"grafica": [{"x": ..., "y": ...}]}` con 201 puntos equiespaciados por defecto (entre 2 y 2000 si se indica `cantidad`). Al cambiar la vista se vuelve a muestrear el intervalo visible; las muestras no garantizan continuidad entre puntos.

---

### Módulo 8: Método de la Regla Falsa (Regula Falsi)

Abra la pestaña **Método de Regla Falsa**. El módulo guía un flujo de cuatro pasos y cada uno se habilita al completar el anterior:

1. **Función y gráfica.** Se escribe $`f(x)`$ y una región de interés $`[a,b]`$; la calculadora dibuja la función en el plano cartesiano (zoom, desplazamiento y lectura de coordenadas).
2. **Continuidad e intervalos.** El sistema muestrea la región y clasifica cada indicio: tramos fuera del dominio, puntos indefinidos, saltos y asíntotas verticales. Con ese análisis propone intervalos candidatos $`[x_l, x_u]`$ con cambio de signo y sin discontinuidades detectadas; el muestreo no demuestra unicidad de la raíz. El intervalo también puede escribirse a mano o marcarse arrastrando sobre la gráfica.
3. **Validación.** La calculadora comprueba $`f(x_l)\cdot f(x_u) < 0`$ y busca discontinuidades dentro del intervalo. El Teorema del Valor Intermedio requiere continuidad, que el muestreo no demuestra. Un cambio de signo causado por una asíntota detectada se rechaza.
4. **Regla falsa.** Con el intervalo validado se itera

```math
x_r = x_u - \frac{f(x_u)\,(x_l - x_u)}{f(x_l) - f(x_u)}
```

Si $`f(x_l)\cdot f(x_r) < 0`$, $`x_u \leftarrow x_r`$; si es $`> 0`$, $`x_l \leftarrow x_r`$; si es $`0`$, $`x_r`$ es la raíz. En cada iteración se calcula $`\varepsilon_a = \left|\frac{x_r^{nuevo}-x_r^{anterior}}{x_r^{nuevo}}\right|\cdot 100\%`$ hasta alcanzar la tolerancia (en %) o el máximo de iteraciones. La raíz, las primeras rectas secantes y los $`x_r`$ se muestran sobre la gráfica final, junto con la tabla de iteraciones.

El análisis de continuidad es numérico (401 muestras con refinamiento) y orientativo: no demuestra continuidad y puede pasar por alto discontinuidades más estrechas que la separación entre muestras. Cuando un extremo queda fijo durante 10 o más iteraciones seguidas se informa el estancamiento, como ocurre con $`x^{10}-1`$ en $`[0, 1.3]`$. Los valores de los ejemplos se recalculan desde la función ingresada; con $`x^4 - 5x^3 + 0.5x^2 - 11x + 10`$ en $`[4.95, 5.5]`$ y tolerancia $`0.01\%`$ se obtienen 5 iteraciones y $`x_r \approx 5.2360550811`$.

Por diseño, además del error porcentual se exige que el residuo escalado $`|f(x_r)|/s`$, con $`s=\max(1,\min(|f(x_l^{(0)})|,|f(x_u^{(0)})|))`$, sea menor o igual que la tolerancia digitada. Esta guarda evita declarar convergencia por un cambio pequeño con residuo elevado; también se reconoce un cero evaluado de la función.

La presentación de Regla Falsa usa hasta 10 cifras significativas; los cálculos conservan la precisión interna.
Después de obtener una aproximación, **Enfocar raíz** centra la gráfica en ella.

#### API de regla falsa

Todas las rutas son `POST` con `Content-Type: application/json`; los errores de entrada devuelven HTTP 400 con `error`.

| Ruta | Entrada | Respuesta |
|---|---|---|
| `/api/regla-falsa/graficar` | `funcion`, `a`, `b`, `cantidad` (opcional) | `funcion_latex`, `intervalo`, `grafica` |
| `/api/regla-falsa/analizar` | `funcion`, `a`, `b` | `continuidad` (`continua`, `discontinuidades`, `tramos`), `intervalos`, `raices_exactas` |
| `/api/regla-falsa/validar` | `funcion`, `xl`, `xu` | `f_xl`, `f_xu`, `producto`, `cumple`, `continuidad`, `estado`, `valido` |
| `/api/regla-falsa/resolver` | `funcion`, `xl`, `xu`, `tolerancia`, `max_iteraciones` | `raiz`, `error_relativo`, `convergio`, `motivo`, `estancamiento`, `pasos`, `grafica` |

---

### Módulo 9: Método de Newton-Raphson

Abra **Método de Newton-Raphson** desde el índice o la barra lateral. El flujo sigue el ejemplo de la presentación de métodos abiertos:

1. **Función y derivada.** Ingrese la función y la región de interés. «Derivar y graficar» presenta su derivada simbólica y la gráfica. Admite las mismas funciones y constantes que bisección, con reglas de suma, producto, cociente, potencia y cadena.
2. **Valor inicial.** El campo comienza vacío. Observe la gráfica y escriba su propio $`x_0`$, o active «Marcar» y pulse la gráfica. Los ejemplos cargan la función y la región; nunca seleccionan el punto inicial. Se admiten decimales, fracciones y notación científica.
3. **Primera iteración.** Se evalúan la función y la derivada en el punto elegido, y se muestra la sustitución numérica de la fórmula:

```math
x_{n+1}=x_n-\frac{f(x_n)}{f'(x_n)}
```

4. **Iteraciones y raíz.** Elija tolerancia, máximo de iteraciones y criterio de parada. La tabla incluye $`n`$, $`x_n`$, $`f(x_n)`$, $`f'(x_n)`$ y ambos errores, con detalles desplegables de las sustituciones. La gráfica muestra las primeras ocho tangentes y la aproximación final; permite ampliar, desplazar, restablecer y enfocar la raíz.

La gráfica muestra el porcentaje de zoom. **Enfocar raíz** centra la vista en la aproximación obtenida y
reescala también el eje vertical para observar la curva cerca de ella, como en Bisección y Regla Falsa.
Estos controles conservan el resultado y las iteraciones.

El error absoluto aproximado es $`E_a=|x_n-x_{n-1}|`$ y el relativo es $`\varepsilon_r=E_a/|x_n|`$, expresado como **fracción, sin porcentaje**. El relativo no está definido cuando $`x_n=0`$. Para cambios distintos de cero, es menor que el absoluto cuando $`|x_n|>1`$, mayor cuando $`|x_n|<1`$ e igual cuando $`|x_n|=1`$. Estos cambios no son cotas del error respecto a la raíz verdadera.

Para el criterio elegido ($`E_a`$, $`\varepsilon_r`$ o $`|f(x_n)|`$), se distingue un valor menor que $`\varepsilon`$ de uno cercano: se acepta un margen del 10 %, hasta $`1.10\varepsilon`$ inclusive, informando cuál se usó. El resultado comprueba los tres criterios, el residuo y las iteraciones; un cambio pequeño no garantiza un residuo pequeño. También reconoce una raíz evaluada como cero. Detecta derivada nula o no definida, salida del dominio, aproximaciones no finitas, ciclos, falta de progreso en punto flotante y agotamiento de iteraciones. Una derivada muy pequeña o pasos crecientes generan avisos. La convergencia es local y depende del punto inicial.

La derivación opera sobre el árbol de expresiones validado, sin ejecutar código del usuario ni utilizar dependencias externas. Las fórmulas se evalúan en su dominio real, sin extenderlas por límites en puntos singulares; por ejemplo, la derivada de `abs(x)` no se evalúa en cero. La gráfica es orientativa y puede omitir singularidades estrechas. Las entradas conservan sintaxis editable; fórmulas, resultados, tabla y etiquetas matemáticas de la gráfica se presentan con KaTeX.

**Ejemplo de la presentación:** para `x^3-x-2`, $`x_0=1.5`$ introducido manualmente, tolerancia $`10^{-6}`$ y criterio absoluto, se obtiene $`f(1.5)=-0.125`$, $`f'(1.5)=5.75`$ y $`x_1\approx1.5217391304347827`$. En tres iteraciones se llega a $`x_n\approx1.5213797068045751`$, con residuo de aproximadamente $`4.53\times10^{-14}`$. El ejemplo `x^3-2*x+2` con $`x_0=0`$ detecta el ciclo $`0,1,0`$.

#### API de Newton-Raphson

Rutas `POST` con JSON; entradas inválidas devuelven HTTP 400 con `error`. Las paradas numéricas devuelven HTTP 200 con `convergio=false`, su `motivo` y el historial válido.

| Ruta | Entrada | Respuesta principal |
|---|---|---|
| `/api/newton-raphson/preparar` | `funcion`, `a`, `b`, `cantidad` opcional (2–2000) | `funcion_latex`, `derivada`, `derivada_latex`, `intervalo`, `grafica` |
| `/api/newton-raphson/derivar` | `funcion` | Función y derivada en sintaxis editable y LaTeX |
| `/api/newton-raphson/graficar` | `funcion`, `a`, `b`, `cantidad` opcional | Función, derivada y nuevo muestreo de la vista |
| `/api/newton-raphson/evaluar` | `funcion`, `x0` | `f_x0`, `df_x0`, `x1`, `estado`, `valido`, `derivada_pequena` |
| `/api/newton-raphson/resolver` | `funcion`, `x0`, `tolerancia` (por defecto `1e-6`), `max_iteraciones` (50), `criterio` (`absoluto`, `relativo` o `residuo`) | `raiz`, `residuo`, `error_absoluto`, `error_relativo`, `cumple`, `convergio`, `motivo`, `advertencias`, `pasos` |

---

### Motor reutilizable de derivadas

`src/derivadas/motor.py` contiene la derivación simbólica independiente de Newton. `derivada_simbolica(funcion)` devuelve una expresión evaluable; `analizar_derivada(funcion)` devuelve función y derivada en sintaxis editable y LaTeX. Newton consume este motor. La ruta `POST /api/derivadas/derivar` acepta `{"funcion":"asin(x)"}` y deja preparado el contrato para un futuro módulo de derivadas.

El motor cubre las operaciones del lenguaje admitido y sus composiciones: suma, resta, producto, cociente, potencias, reglas de cadena y funciones elementales. No pretende resolver expresiones fuera de ese lenguaje ni extender fórmulas por límites en singularidades. Las funciones inversas `asin`, `acos` y `atan` aparecen como arcoseno, arcocoseno y arcotangente en KaTeX y en el teclado compartido. Sus valores se expresan en radianes; `asin` y `acos` requieren argumentos en $`[-1,1]`$ y sus derivadas son singulares en los extremos.

### Módulo 10: Método de la secante

Desde **Método de la secante**, grafique la función, elija manualmente dos valores distintos y revise la primera sustitución. Los ejemplos dejan ambos campos vacíos. Después seleccione tolerancia, máximo de iteraciones y criterio absoluto, relativo (fracción) o residuo. En cada iteración se actualizan los dos valores:

```math
x_{n+1}=x_n-\frac{f(x_n)(x_n-x_{n-1})}{f(x_n)-f(x_{n-1})}
```

La gráfica muestra las primeras ocho rectas secantes y la aproximación final. Comparte el controlador de navegación con Newton-Raphson: zoom con botones y rueda centrado en el cursor, arrastre horizontal y vertical, flechas, teclas + y - e Inicio, doble clic para restablecer, porcentaje de ampliación y enfoque en la raíz. El zoom conserva los resultados y la escala vertical; el remuestreo cancela respuestas anteriores. Los botones Marcar permiten elegir manualmente ambos puntos en la gráfica. La tabla presenta las dos entradas, la nueva aproximación, el residuo y ambos errores, con la sustitución desplegable. No se exige cambio de signo ni se utiliza la derivada. Se detectan denominadores nulos, pasos no finitos, salidas del dominio, ciclos, falta de progreso y máximo de iteraciones; las diferencias muy pequeñas entre evaluaciones generan avisos.

El ejemplo de la presentación usa `x^3-x-2`, puntos `1` y `2`, y produce primero $`1.333333333`$, luego $`1.462686567`$ y finalmente una raíz cercana a $`1.521379707`$.

Secante comparte con Newton el margen del 10 % sobre la tolerancia digitada y el informe que distingue tolerancia digitada de cercana.

| Ruta POST | Entrada | Respuesta |
|---|---|---|
| `/api/secante/graficar` | `funcion`, `a`, `b`, `cantidad` opcional | Función en LaTeX y muestras de la gráfica |
| `/api/secante/evaluar` | `funcion`, `x0`, `x1` | Primera sustitución en `pasos` o motivo de parada |
| `/api/secante/resolver` | Los anteriores, `tolerancia`, `max_iteraciones`, `criterio` | Aproximación, residuo, errores, historial, advertencias y motivo |

### Módulo 11: Métodos iterativos de Jacobi y Gauss-Seidel

Con $`A = D + L + U`$ (diagonal, estrictamente inferior y estrictamente superior):

**Jacobi.** Todas las componentes usan $`x^{(k)}`$:

```math
x_i^{(k+1)} = \frac{1}{a_{ii}}\left(b_i - \sum_{j \ne i} a_{ij} x_j^{(k)}\right),
\qquad T_J = -D^{-1}(L+U).
```

**Gauss-Seidel.** Usa de inmediato los valores nuevos:

```math
x_i^{(k+1)} = \frac{1}{a_{ii}}\left(b_i - \sum_{j \lt i} a_{ij} x_j^{(k+1)} - \sum_{j \gt i} a_{ij} x_j^{(k)}\right),
\qquad T_{GS} = -(D+L)^{-1}U.
```

**Convergencia.** El método converge para todo $`x^{(0)}`$ si y solo si $`\rho(T) < 1`$. La calculadora obtiene el polinomio característico exacto de $`T`$ (Faddeev-LeVerrier con fracciones) y decide $`\rho(T) < 1`$ con la prueba de Schur-Cohn en aritmética racional, sin redondeo. Son condiciones suficientes la dominancia diagonal estricta por filas (ambos métodos) y, solo para Gauss-Seidel, que $`A`$ sea simétrica definida positiva. La dominancia **no es necesaria** y Gauss-Seidel **no siempre** es más rápido: en

```math
A = \begin{pmatrix}1&2&-2\\1&1&1\\2&2&1\end{pmatrix},
\qquad \rho(T_J) = 0,\qquad \rho(T_{GS}) = 2.
```

Jacobi converge y Gauss-Seidel diverge en este ejemplo.

**Parada.** Se calculan el cambio $`\|x^{(k+1)} - x^{(k)}\|_\infty`$ y el residuo $`\|b - Ax^{(k+1)}\|_\infty`$; los criterios comparan sus versiones relativas con la tolerancia. Solo se declara convergencia si además la verificación exacta final del residuo cumple la tolerancia. La convergencia se clasifica como **demostrada** (garantía previa), **observada** (convergió sin garantía) o **no asegurada**.

El residuo relativo se exige en cada parada por tolerancia, incluso con el criterio `cambio`; con `ambos` se exigen cambio y residuo relativos. Es la decisión de diseño del [contrato de Iterativos](contratos/iterativos.md), que evita aceptar estancamiento con residuo alto. El residuo relativo es $`\|b-Ax\|_\infty/(\|b\|_\infty+\|A\|_\infty\|x\|_\infty)`$; si el denominador es cero, se usa el absoluto.

La interfaz admite sistemas de orden 2 a 10 y la API hasta 20. El análisis espectral exacto general llega a orden 12;
los casos triangulares o nilpotentes pueden demostrarse hasta orden 20.

**Solo analizar matriz** permite revisar la convergencia antes de iterar. Tras obtener el análisis, **Exportar**
ofrece copiar LaTeX, descargar CSV o imprimir y guardar como PDF, sin tener que resolver el sistema.

**Nota sobre la presentación de clase.** Las tablas de las diapositivas 16 y 22 son correctas; los desarrollos de las diapositivas 15, 20 y 21 contienen errores aritméticos (ver [INCIDENCIAS.md](INCIDENCIAS.md), INC-012).

#### API de Jacobi y Gauss-Seidel

Todas las rutas reciben JSON mediante `POST`.

| Ruta | Entrada | Respuesta principal |
|---|---|---|
| `/api/iterativos/resolver` | `A`, `b`, `x0` opcional, `metodo`, `tolerancia`, `max_iteraciones`, `criterio`, `reordenar` | Solución, iteraciones, análisis, motivo y verificación |
| `/api/iterativos/comparar` | Mismos datos, sin `metodo` | `jacobi`, `gauss_seidel`, `resumen` |
| `/api/iterativos/analizar` | `A`, `b`, `reordenar` opcional | Análisis de la matriz |
| `/api/iterativos/texto` | `texto` | `A`, `b`, `nombres` |

---

## 4. Estructura del código

```text
Programa Vectores/
├── main.py                # Servidor e interfaz en el navegador
├── desktop.py             # Ventana de escritorio para Windows
├── README.md              # Presentación, descarga e inicio
├── docs/                  # Guías, contratos y evidencia
├── src/
│   ├── core/              # Aritmética, límites y ejecución aislada
│   ├── vectores/          # Operaciones y combinación lineal
│   ├── matrices/          # Operaciones, inversa y determinantes
│   ├── solver/            # Eliminación de Gauss y Gauss-Jordan
│   ├── ecuaciones/        # Sistemas lineales y residuo
│   ├── biseccion/         # Expresiones seguras y bisección
│   ├── regla_falsa/       # Falsa posición y continuidad
│   ├── newton_raphson/    # Método con derivada simbólica
│   ├── derivadas/         # Motor de derivación compartido
│   ├── secante/           # Método con dos puntos iniciales
│   ├── iterativos/        # Jacobi, Gauss-Seidel y convergencia
│   ├── procedimientos/   # Formato común de las respuestas
│   └── ui/               # API JSON y recursos web locales
├── scripts/               # Distribución, mediciones y verificación Markdown
└── tests/                 # Pruebas Python, Node y referencias independientes
```

## 5. Instrucciones de Instalación y Uso

### Prerrequisitos
- Python 3.12, la versión utilizada en la batería de pruebas del proyecto (comandos `python` o `py`).
- **Sin necesidad de instalar paquetes externos vía `pip`**: el programa funciona 100% con la biblioteca estándar (`fractions`, `http.server`, etc.).

### 1. Ejecutar la Aplicación Web Interactiva
Inicia la aplicación web con los 11 módulos descritos en esta guía, incluidos Jacobi y Gauss-Seidel:
```bash
python main.py
```
*Se iniciará un servidor local seguro y se abrirá automáticamente el navegador en `http://127.0.0.1:8080`.*

Opciones adicionales:
```bash
python main.py --port 9000      # Cambiar el puerto
python main.py --no-browser     # Iniciar servidor sin abrir navegador automáticamente
```

### 2. Ejecutar las Pruebas Unitarias Automatizadas
Las pruebas de Python validan algoritmos, conversiones a LaTeX, respuestas HTTP y documentación pública:
```bash
python -m unittest discover tests -v
```

Las pruebas de JavaScript usan el ejecutor estándar de Node.js, sin instalar paquetes. La CI utiliza Node.js 22; no se necesita Node.js para usar la calculadora. Para ejecutar todas las pruebas de interfaz desde Bash:

```bash
for f in tests/*.cjs; do node --test "$f"; done
```

Para una revisión manual, seleccione **Método de Bisección** en la barra lateral, cargue el ejemplo de referencia y compruebe las 15 iteraciones. Pruebe después una función sin cambio de signo (`x^2+1`), un máximo de una iteración con `cos(x)-x`, una raíz en un extremo (`x` en `[0,1]`) y el botón **Limpiar**. Escriba `sqrt(x)+1/(x-1)` para revisar la vista matemática y abra **Ver detalle** en una iteración. Reduzca el ancho de la ventana para comprobar el menú desplegable y las tarjetas. La sección hereda el tema claro u oscuro de la calculadora.

Para revisar la regla falsa, seleccione **Método de Regla Falsa** y cargue el **Ejemplo de referencia**: la gráfica muestra dos intervalos sugeridos y el campo queda en `[4.95, 5.5]`. Envíe el intervalo, compruebe la validación y calcule la raíz. Pruebe después `tan(x)` (el intervalo `[1, 2]` se rechaza por la asíntota), `x^10 - 1` (aviso de estancamiento) y el botón **Marcar intervalo** arrastrando sobre la gráfica.

---

Para revisar Newton-Raphson, abra el módulo 9, derive y grafique el ejemplo de la presentación y compruebe que el campo inicial sigue vacío. Introduzca `1.5`, revise la primera sustitución y calcule la raíz; deben aparecer tres iteraciones con la configuración predeterminada. Pruebe también la selección mediante la gráfica, el ejemplo con ciclo usando `0`, `x^2-4` con punto inicial `0` (derivada nula), los detalles de la tabla y la vista móvil en ambos temas.

## 6. Registro de Commits del Desarrollo

Este registro conserva el desarrollo inicial mediante *Conventional Commits*. Las versiones publicadas se describen en el [historial de versiones](../CHANGELOG.md):

1. `46b076b` - `first commit`: Inicialización del repositorio Git.
2. `caea445` - `chore: inicializar estructura del proyecto y configuración base`: Estructuración de directorios modulares `src/`, `tests/` y archivos de configuración base.
3. `428ed00` - `feat(core): implementar módulo aritmético exacto y validación de dimensiones`: Manejo exacto en $`\mathbb{Q}`$ mediante `fractions.Fraction` y validación dimensional.
4. `f70d01a` - `feat(vectores): implementar operaciones básicas en R^n (suma, resta y producto escalar)`: Algoritmos de suma, resta, producto escalar euclídeo y norma al cuadrado.
5. `d92feee` - `feat(matrices): implementar operaciones matriciales básicas (suma, resta, escalar y producto A*B)`: Operaciones matriciales con verificación dimensional estricta.
6. `25ecffb` - `feat(solver): integrar motor Gauss-Jordan del programa anterior y mecanismo de llamada`: Conexión directa y resolución paso a paso basada en el algoritmo de eliminación de la Semana #3.
7. `9c06188` - `feat(vectores): implementar evaluación rigurosa de combinación lineal en R^n`: Construcción de matriz aumentada y clasificación SCD, SCI y SI con Teorema de Rouché-Capelli.
8. `d0def47` - `feat(ecuaciones): implementar resolución computacional de ecuaciones matriciales Ax = b`: Solución computacional completa y comprobación del vector residual.
9. `3ab8aa2` - `test: agregar suite completa de pruebas unitarias automatizadas`: Batería inicial de 29 pruebas unitarias automatizadas.
10. `88fb5ed` - `feat(ui): implementar interfaz gráfica moderna e interactiva para vectores y matrices`: Creación de la interfaz web SPA interactiva con servidor HTTP nativo de Python.
11. `8801309` - `docs: actualizar README del proyecto con instrucciones de uso y teoría algebraica`: Documentación formal institucional y fundamentos matemáticos.
12. `f0b4b0b` - `refactor(ui): implementar modo claro por defecto, boton limpiar, remover tkinter y enlace previo`: Rediseño UI con modo claro por defecto, botón de limpieza, selectores simétricos y eliminación de dependencias GUI heredadas.
13. `1d94f3a` - `feat(ui): agregar renderizado formal de ecuaciones en LaTeX y optimizacion responsiva para dimension 20`: Integración de KaTeX para notación matemática formal y optimización de rejillas para dimensiones hasta $`n = 20`$.
14. `e67e1a8` - `feat(ui): implementar formato multilineal y notacion transpuesta para evitar scroll horizontal`: Notación transpuesta $`v^T`$ y saltos de renglón adaptativos en visualización de vectores.
15. `fe6ff2a` - `feat(ui): fijar formato columna en vectores, transpuesta en combinacion lineal y remover menciones de LaTeX`: Presentación en columnas simétricas y limpieza de textos de interfaz.
16. `9487ebe` - `fix(math): renderizar con KaTeX explicaciones teoricas, desgloses y comprobaciones paso a paso`: Desglose formal matemático en todas las tarjetas de procedimiento y comprobación de residuales.
17. `7996e98` - `feat(ui): sustituir emojis por iconografia minimalista Lucide y refinar paleta visual`: Incorporación de iconos SVG minimalistas Lucide offline y armonización cromática.
18. `aafdbc4` - `docs: corregir compatibilidad de formulas matematicas con MathJax en GitHub`: Sustitución de macros no permitidas (`\operatorname` $`\to`$ `\mathrm`) para el motor de GitHub.
19. `0f83efc` - `docs(readme): separar bloques matematicos en lineas dedicadas para renderizado MathJax en GitHub`: Ajuste inicial de saltos de línea para visualización de ecuaciones.
20. `cdc1dbd` - `docs(readme): estructurar bloques matematicos de nivel superior y sincronizar historial completo de commits`: Desacoplamiento de bloques matemáticos fuera de listas para renderizado nativo en GitHub y actualización del árbol de archivos.
21. `506703e` - `docs(readme): registrar commit 20 en la relacion de cambios del desarrollo`: Sincronización del commit 20 en el registro histórico de desarrollo.
22. `ed97434` - `docs(readme): eliminar colisiones de cursiva y parentesis en formulas inline de modulos 2 y 3`: Corrección tipográfica en fórmulas inline.
23. `19c726a` - `feat(matrices): implementar calculo de matriz inversa por metodos Gauss-Jordan y Gauss`: Algoritmo formal de matriz inversa con reducción por renglones $`[A \mid I_n]`$, fórmula $`2 \times 2`$ y doble verificación $`A \cdot A^{-1} = I_n`$ y $`A^{-1} \cdot A = I_n`$.
24. `2e816d8` - `feat(matrices): enriquecer calculo y analisis de transpuesta con propiedades algebraicas`: Mapeo explícito fila a columna, simetría, antisimetría, traza y teorema $`(A^T)^{-1} = (A^{-1})^T`$.
25. `924dda2` - `feat(server): agregar endpoints de API para matriz inversa y transpuesta detallada`: Endpoints `/api/matrices/inversa` y `/api/matrices/operar` enriquecidos con serialización JSON exacta.
26. `c9bfd0c` - `feat(ui): integrar interfaz interactiva para matriz inversa, transpuesta y verificacion KaTeX`: Nueva pestaña SPA para cálculo de inversa $`A^{-1}`$, selección de métodos (Gauss / Gauss-Jordan), presets interactivos y renderizado matemático formal.
27. `f85d734` - `test: añadir suite exhaustiva de pruebas unitarias para inversa y transpuesta`: Suite de 49 pruebas unitarias herméticas incluyendo servidor de pruebas en proceso.
28. `b9e7ea7` - `docs(readme): documentar teoria de matriz inversa, transpuesta y actualizar historial`: Documentación detallada de matriz inversa, transpuesta, actualización de árbol de archivos y registro histórico de 28 commits.
29. `8698bc4` - `fix(latex): corregir delimitadores KaTeX en verificacion y propiedades, y suprimir referencias externas`: Delimitación estricta de expresiones matemáticas en KaTeX `$ ... $` para comprobación dual $`A \cdot A^{-1} = I_n`$, propiedades de transpuesta y supresión total de menciones a documentos de referencia.
30. `de7619f` - `feat(determinantes): integrar modulo web interactivo de determinantes por cofactores y LU`: Motor de determinantes 100% Python estándar en $`\mathbb{Q}`$ (sin librerías prohibidas), panel interactivo de evaluación previa de eficiencia ($`O(n!)`$ vs $`O(n^3)`$), nueva pestaña SPA en servidor web con renderizado KaTeX y 11 nuevas pruebas unitarias (60 tests totales).
31. `f80f4ef` - `fix(latex): corregir delimitadores KaTeX y renderizado de dictamen teorico en determinantes`: Delimitación formal de expresiones matemáticas `$ ... $` en pasos de cofactores y triangulación LU, renderizado dinámico con KaTeX del dictamen de invertibilidad e integración de pruebas unitarias automatizadas (62 tests totales).
32. `docs(code): estructurar y delimitar con comentarios los apartados del programa y transpuesta`: Inclusión de comentarios de bloque uniformes y prominentes que delimitan con claridad el inicio de cada apartado (Vectores, Combinación Lineal, Matrices Básicas, Sub-apartado de Transpuesta, Inversa, Ecuaciones Matriciales y Determinantes) en backend, frontend y módulos de cálculo.

---
