# Exposición universitaria · Guion para tres integrantes

**Antes de presentar.** Prueba el archivo INICIAR-JUEGO.bat en el equipo de aula, sin internet y con el proyector conectado. Comprueba el sonido tras pulsar Enter, el ajuste de pantalla con F y la vuelta desde el laboratorio. El informe de pruebas identifica las comprobaciones de navegador pendientes. Como apoyo visual, abre [la reproducción animada](recorrido.png) en un visor con APNG. Es una reconstrucción silenciosa de entradas reproducidas por el motor.

## Integrante 1 · De la fórmula al nivel

Abre 1-1 y presenta la pregunta «¿Existe una asignación que abra todas las puertas?». Muestra una bifurcación y pulsa Tab. Explica que cada variable se fija al cruzar y que cada puerta es una disyunción. Termina con V, V, F. El mundo usa tres puertas y dos cláusulas distintas. Repetir C1 conserva el caso original de seis soluciones.

## Integrante 2 · Una decisión incorrecta y un caso imposible

Pulsa P en la partida o elige Modo exposición. La demostración trabaja con una copia. Prueba V, F, F en 1-1. En C2, ¬X1, X2 y X3 son falsos. Cambia X2 a V y observa las tres filas. Una propuesta incorrecta solo descarta esa propuesta. Abre Caso UNSAT y comprueba que las ocho filas excluyen las ocho asignaciones.

Selecciona 1-2, limpia valores y examina los enlaces entre variables y literales. Carga o introduce V, F, V, F, V. Hay 12 testigos entre 32 posibilidades. Iniciar mapa borra los ensayos para jugar desde el origen. En partida, Volver regresa al menú de pausa y permite continuar.

## Integrante 3 · Costes y alcance de la investigación

Desde Laboratorio 3-SAT elige Personalizar y escribe una cláusula por línea. Por ejemplo, usa esta fórmula.

```text
1 2 -3
-1 2 3
```

Compara asignaciones completas, operaciones y tiempos. Exporta el JSON. Fuerza bruta visita todos los vectores, Backtracking poda contradicciones y DPLL propaga valores obligados. En el control UNSAT, DPLL puede demostrar contradicción sin verificar un vector completo. Contrasta verificar una asignación en O(n + m) con explorar hasta 2ⁿ asignaciones. Las mediciones de instancias pequeñas ilustran costes de implementación.

Explica que la sección 7 de [Thirteen Doors](https://arxiv.org/pdf/2404.10380) usa dispositivos para construir reducciones. Aquí las conexiones se resuelven por índices en memoria, las rutas confluyen y las puertas se verifican secuencialmente. Los mundos fijos son ejemplos educativos. Clasificar una familia de juegos requeriría una reducción polinómica y demostrar la equivalencia entre fórmulas y niveles.

Consulta [algoritmos y mediciones](algoritmos.md) y [fuentes y licencias](fuentes-recursos.md).
