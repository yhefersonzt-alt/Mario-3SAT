---
name: sat3-level-generator
description: "Genera y valida fórmulas reproducibles y su conversión en niveles 3-SAT. Úsala para semillas, testigos, distribución de controles y recorridos jugables."
---

# Generador de niveles 3-SAT

1. Registra semilla, versión del generador, parámetros, fórmula y nivel. Con las mismas entradas, reproduce la fórmula y el recorrido. Valida aridad e índices antes de convertir los datos en geometría.
2. Para niveles de campaña, genera al menos un testigo y compruébalo con un verificador independiente. La generación con testigo garantiza al menos una solución si todas las cláusulas lo respetan. Si el diseño promete solución única, cuenta soluciones para una instancia dentro del presupuesto de verificación.
3. Vincula cada variable a controles accesibles y cada cláusula a una representación que conserve los signos. Verifica un recorrido que aplica un testigo y alcanza la meta con la física real. Incluye el cambio de decisiones cuando el nivel lo permita.
4. Reserva las fórmulas UNSAT para pruebas o actividades que incluyan una forma explícita de concluir el ejercicio. Valida su clasificación con búsqueda completa o una contradicción demostrable, como el [caso de referencia](../../preparacion.md#casos-de-referencia).
5. Al agotar el presupuesto de búsqueda o de generación, informa el límite y registra los parámetros para reproducirlo.
