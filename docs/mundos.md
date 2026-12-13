# Mundos, rutas y validación

Los dos mapas originales se editan en [levels.ts](../src/world/levels.ts). Cada entero de posición corresponde a un mosaico de 16 px. El motor ejecuta 60 pasos fijos por segundo. Cada intento crea un mundo nuevo con su propio arreglo de decisiones, obstáculos, objetos y enemigos.

| Mundo | Longitud | Columnas de variables | Columnas de puertas | Bandera |
| --- | ---: | --- | --- | ---: |
| Reino Booleano | 192 | 32, 56, 82 | 105, 130, 154 | 181 |
| Cavernas de Negación | 236 | 26, 45, 66, 88, 109 | 123, 135, 147, 159, 171, 183, 195, 207 | 225 |

## Recorrido

El camino superior exige saltar antes del inicio de la plataforma divisoria. El inferior se recorre a pie. El primer paso por el centro fija la variable para todo el intento. Retroceder y pasar por el otro camino conserva la primera elección. Las tuberías con entrada funcionan al pulsar abajo sobre la boca. La primera ruta incluye un desvío con recompensa, entre las columnas 17 y 22. La salida de la caverna exige entrar por la tubería 212 y emerger en la 220.

Cada puerta representa una cláusula. El control verifica una asignación completa, la cláusula y el paso por las puertas anteriores. Cada barrera cerrada cubre desde el techo hasta suelo firme. El jugador debe cruzar el borde derecho de cada puerta en orden. La bandera vuelve a evaluar la fórmula y exige todos los cruces. Pasar por una tubería, recoger un objeto de crecimiento o rebotar en un enemigo conserva estos requisitos.

## Decisiones y testigos

Los enteros positivos representan variables y los negativos sus negaciones. Cada fila lógica es una disyunción y todas se requieren simultáneamente.

- El primer mundo conserva el caso con seis soluciones de las ocho posibles. Para incorporar tres obstáculos usando la fórmula previa, se repite la primera cláusula. La conjunción sigue teniendo exactamente los mismos testigos por idempotencia. Las tres filas son `(1,2,-3) (-1,2,3) (1,2,-3)`. Una ruta válida recorre arriba, arriba, abajo.
- El segundo mundo usa el generador de [formulas.ts](../src/world/formulas.ts), versión 1, semilla 831, cinco variables y ocho cláusulas. El primer literal de cada fila conserva un testigo prefijado. Los dos restantes se eligen sin repetir índices dentro de la fila y con signos seudoaleatorios. El resultado es `(1,-4,5) (-2,-1,-4) (3,2,-5) (-4,-2,-5) (5,-4,-2) (1,5,-3) (-2,4,1) (3,2,-4)`. Una ruta recorre arriba, abajo, arriba, abajo, arriba.

## Evidencia reproducible

Los [recorridos](../tests/routes.ts) especifican entradas de carrera, salto y descenso por tick. Las [pruebas de integración](../tests/integration/world.test.ts) reproducen ambas rutas desde el origen, sin escribir coordenadas. Con Node se obtuvieron dos victorias, a los 1345 y 1659 ticks, con 21 y 24 monedas, respectivamente. El segundo recorrido usó la tubería de salida en el tick 1591. Cada recorrido corresponde a un testigo.

La prueba de sensores aísla cada decisión y cada puerta mediante colocación controlada, compara todos los estados con una tabla de verdad independiente y comprueba la regla de meta. La reproducibilidad física se determina por los recorridos de controles. Estos dos tipos de prueba miden propiedades distintas.

## Recorridos físicos exhaustivos

Las [40 secuencias](../tests/paths.json) se obtuvieron con [una búsqueda de entradas](../tools/find-paths.mjs) que mantiene varias trayectorias candidatas. Cada clave representa valores de X1 a Xn, con 1 para V y 0 para F. Cada tramo contiene un código y una duración en ticks. El punto significa correr hacia la derecha, j añade salto y d añade descenso por tubería. La búsqueda es heurística. Fallar al buscar una secuencia no prueba imposibilidad.

La [prueba independiente](../tests/integration/paths.test.ts) reproduce cada secuencia en un mundo nuevo por medio de su única entrada de controles. Para una asignación incorrecta, comprueba el contacto con la primera puerta falsa y ejecuta otros 70 ticks con un intento de salto. Se verificaron 6 victorias y 2 bloqueos en 1-1, 12 victorias y 20 bloqueos en 1-2. El resultado prueba que hay un recorrido para cada testigo de estas dos instancias. La prueba de sensores mantiene cobertura adicional del rechazo de atajos.