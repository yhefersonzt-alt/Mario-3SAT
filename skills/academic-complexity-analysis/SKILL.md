---
name: academic-complexity-analysis
description: "Documenta y mide la complejidad del evaluador, solucionador y generador del proyecto 3-SAT. Úsala para cotas, justificaciones formales, métricas y experimentos reproducibles."
---

# Análisis de complejidad

- Declara `n` variables, `m` cláusulas y el modelo de acceso a los valores. Con tres literales por cláusula e indexación de costo constante, verificar una asignación completa ya disponible cuesta `O(m)`. Comprobar también su completitud cuesta `O(n + m)`.
- Deriva la cota de enumerar `2^n` asignaciones y volver a evaluar la fórmula en cada paso. Incluye el costo de materializar asignaciones si se copian y distingue espacio auxiliar de memoria para almacenar entradas o resultados. Justifica las cotas de una optimización a partir de su implementación.
- Explica la diferencia entre verificar un testigo y decidir 3-SAT. Si se reclama una reducción al videojuego, especifica la traducción, demuestra ambas direcciones y acota la construcción. Vincula la afirmación al modelo formal de niveles evaluado.
- Mide el dominio por separado del renderizado. Registra semilla, clasificación, `n`, `m`, asignaciones o nodos visitados, entorno y tiempos de varias repeticiones. Informa mediana y dispersión. Los tiempos empíricos describen las instancias medidas.
