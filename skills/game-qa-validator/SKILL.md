---
name: game-qa-validator
description: "Valida el juego desde sus controles reales y aplica los criterios de salida. Úsala para pruebas unitarias, de integración y funcionales, colisiones, HUD y regresiones de victoria."
---

# Control de calidad del juego

- Usa la [matriz de pruebas](../../preparacion.md#pruebas-obligatorias) y registra la versión, semilla, navegador y recorrido para reproducir fallos. Captura trazas o imágenes en fallos funcionales o visuales cuando el navegador esté disponible.
- Prueba el recorrido SAT desde el arranque hasta la victoria con controles de usuario. Repite con asignación parcial, completa falsa y un cambio que invalida una solución antes de llegar. Comprueba el rechazo aunque un salto o borde permita alcanzar el sensor de meta.
- Comprueba colisiones desde arriba, costados y esquinas, velocidad alta y reentrada tras perder el foco. Verifica que reiniciar, morir o cambiar de nivel limpia la asignación y que contactos duplicados producen una sola victoria válida.
- Verifica que el HUD coincide con la asignación activa, muestra los signos y se puede leer y operar en los tamaños e inputs declarados. Comprueba carga de recursos y errores en consola.
- Bloquea la versión ante errores críticos o pruebas obligatorias pendientes. Reproduce el fallo antes de cerrar el incidente y conserva el resultado de la regresión en `progress.md`.
