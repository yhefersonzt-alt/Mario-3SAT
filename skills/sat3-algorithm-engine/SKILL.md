---
name: sat3-algorithm-engine
description: "Diseña, valida y prueba el evaluador y solucionador 3-SAT del proyecto. Úsala para fórmulas, asignaciones, testigos y resultados SAT, UNSAT o indeterminados."
---

# Motor 3-SAT

- Mantén el dominio independiente de Phaser, DOM, almacenamiento e I/O. Usa índices densos para las variables y separa el signo del literal de su identificador.
- Valida rangos, aridad y variables distintas dentro de cada cláusula en el límite de entrada. Una asignación parcial permite distinguir cláusulas satisfechas, falsas y pendientes. Una cláusula es verdadera con uno o más literales verdaderos.
- Verifica que una asignación esté completa y que satisfaga la fórmula antes de habilitar una victoria. La conjunción vacía es verdadera como caso matemático y queda fuera de los niveles jugables.
- Conserva la enumeración de las `2^n` asignaciones como referencia para instancias pequeñas. Si agregas poda, contrasta su resultado con un oráculo independiente. Reevalúa cada testigo SAT. Emite UNSAT tras una búsqueda completa con poda justificada o una prueba formal. Un límite agotado devuelve un resultado indeterminado.
- Cubre negación, índices inválidos, asignaciones parciales, testigos múltiples, resultados indeterminados y los casos SAT y UNSAT de [preparación](../../preparacion.md#casos-de-referencia).
