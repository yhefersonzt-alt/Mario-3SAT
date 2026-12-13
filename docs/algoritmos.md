# 3-SAT en el laboratorio y en los mapas

## Qué se comprueba

Cada fila de la fórmula es una disyunción de tres literales distintos por variable. Basta un literal verdadero para satisfacer la fila. Se exige la conjunción de todas las filas. El signo ¬ niega un valor. La marca ? identifica una variable aún libre. El evaluador distingue una cláusula pendiente de una falsa y conserva la exigencia de asignar todas las variables antes de aceptar el testigo.

El mundo 1-1 añade una segunda aparición de la primera cláusula del caso de referencia. Repetirla conserva exactamente sus seis testigos y permite representar tres puertas. El mundo 1-2 usa la semilla 831 para construir ocho cláusulas con cinco variables y un testigo previsto. El control UNSAT contiene todas las combinaciones de signos sobre tres variables. Cada fila descarta una asignación diferente y las ocho agotan la tabla.

| Instancia | n | m | Soluciones | Testigo en orden de X1 a Xn |
| --- | ---: | ---: | ---: | --- |
| Reino booleano | 3 | 3 | 6 de 8 | V, V, F |
| Cavernas de negación | 5 | 8 | 12 de 32 | V, F, V, F, V |
| Control UNSAT | 3 | 8 | 0 de 8 | Ninguno |

La interfaz permite ensayar valores con los selectores, cargar cualquier testigo, ver los literales activos y exportar la comparación como JSON. Los ensayos utilizan una copia de la asignación. El botón de ejecución resuelve la fórmula completa incluso cuando se ha seleccionado una asignación incorrecta. Para comprobarlo en 1-1, elige V, F, F y observa que C2 queda falsa mientras la fórmula continúa siendo SAT. Al cambiar X2 a V, las tres cláusulas quedan satisfechas.

Para una fórmula propia, pulsa **Personalizar** y escribe una fila de tres enteros por cláusula. Por ejemplo, `1 2 -3` codifica X1 ∨ X2 ∨ ¬X3. El mayor índice fija n y las variables intermedias ausentes se consideran libres. Para acotar el trabajo en el navegador se admiten hasta 12 variables, 32 filas y 8 191 nodos por búsqueda. El último límite cubre el árbol binario completo para 12 variables. El motor permite presupuestos inferiores y devuelve `indeterminate` al agotarlos.

## Costos del motor

Se consideran n variables, m cláusulas de tres literales, s soluciones almacenadas y acceso por índice de costo constante. Evaluar m cláusulas con una asignación válida disponible cuesta O(m). Validar también las entradas y comprobar que el testigo es completo cuesta O(n + m). La enumeración de todas las soluciones que realiza el laboratorio puede necesitar mucho más trabajo que encontrar la primera.

| Método | Exploración | Cota superior de tiempo | Espacio auxiliar |
| --- | --- | --- | --- |
| Fuerza bruta | Incrementa un vector binario en orden y verifica cada candidato | O(2ⁿ · (n + m + 1)) | O(n + 1) |
| Backtracking | Descarta un prefijo cuando falsifica una cláusula | O(2ⁿ · (n + m + 1)) | O(n² + 1) |
| DPLL | Propaga literales forzados antes de bifurcarse | O(2ⁿ · (n + 1) · (m + 1)) | O(n² + 1) |

La pila de búsqueda mantiene hasta O(n) asignaciones parciales de O(n) valores. En DPLL cada pasada que fuerza un literal reduce el número de variables libres, con hasta n pasadas con cambios y una final por nodo. Las cotas de espacio excluyen entradas y las O(s · (n + 1)) posiciones necesarias para devolver los testigos. Las ramas libres se exploran incluso cuando las cláusulas ya son verdaderas, para conservar todos los modelos.

## Comparación experimental

Desde la raíz, ejecutar `node src/lab/benchmark.ts` con Node 26. Esta medición se hizo sobre Windows x64, Node v26.13.1, sin renderizado. Para cada par de fórmula y método se descartaron cinco lotes de calentamiento y se midieron 21 lotes de 1 000 búsquedas. Se reporta la mediana de los tiempos medios por búsqueda en microsegundos y los cuartiles Q1 y Q3. El navegador muestra milisegundos de una sola ejecución y su reloj puede redondear a cero intervalos muy breves.

| Caso | Algoritmo | Nodos | Asignaciones completas examinadas | Operaciones | Mediana µs | Q1–Q3 µs |
| --- | --- | ---: | ---: | ---: | ---: | ---: |
| 1-1 | Fuerza bruta | 8 | 8 | 80 | 2.010 | 1.855–2.200 |
| 1-1 | Backtracking | 15 | 8 | 150 | 3.308 | 3.207–3.441 |
| 1-1 | DPLL | 11 | 6 | 152 | 3.365 | 3.017–3.536 |
| 1-2 | Fuerza bruta | 32 | 32 | 551 | 9.411 | 9.213–9.708 |
| 1-2 | Backtracking | 51 | 20 | 1132 | 20.367 | 18.774–20.853 |
| 1-2 | DPLL | 25 | 12 | 762 | 13.402 | 12.675–13.800 |
| UNSAT | Fuerza bruta | 8 | 8 | 126 | 2.248 | 2.123–2.354 |
| UNSAT | Backtracking | 15 | 8 | 301 | 5.359 | 5.164–5.478 |
| UNSAT | DPLL | 7 | 0 | 157 | 3.015 | 2.892–3.107 |

Operaciones suma nodos visitados, revisiones de cláusulas y literales y escrituras explícitas de valores. La búsqueda incluye el registro de testigos. La validación de entrada y la revisión posterior de los resultados quedan fuera de ese reloj. La cantidad de operaciones sirve para interpretar el recorrido de este motor. En 1-2, DPLL verificó 12 candidatos completos y fuerza bruta verificó 32. El costo de inspeccionar estados parciales hizo que fuerza bruta consumiera menos tiempo en estas instancias pequeñas. En el control UNSAT, las contradicciones durante la propagación permitieron a DPLL cortar cada rama antes de invocar el verificador de vectores completos.

## Alcance teórico

P contiene los problemas de decisión resolubles en tiempo polinómico. NP admite verificación polinómica de certificados para casos afirmativos. Un problema es NP-hard si cualquier problema de NP se reduce a él en tiempo polinómico. Si también pertenece a NP, es NP-completo. 3-SAT cumple ambas condiciones. [Notas de teoría de la computación de Stanford](https://theory.stanford.edu/~trevisan/cs154-12/cook.pdf)

La sección 7 de *Thirteen Doors* estudia reducciones desde SAT mediante dispositivos de juego. Aquí las conexiones lógicas se mantienen en memoria y se muestran por literal y por puerta. Los dos niveles ilustran el principio. Para extender la clasificación de complejidad a una familia de niveles habría que definir el modelo, traducir instancias de tamaño arbitrario en tiempo polinómico y demostrar equivalencia en ambos sentidos entre testigos y recorridos. [Artículo de FUN 2024](https://drops.dagstuhl.de/entities/document/10.4230/LIPIcs.FUN.2024.21)
