# Guía de partida · Grupo 1

**3-SAT Challenge · 1.0.0-rc.1** es un plataformas universitario con una campaña de dos mundos. Un zorro de pañuelo turquesa debe elegir el valor de cada variable, abrir las puertas en orden y alcanzar la bandera. La campaña tiene arte, niveles y música originales.

## Abrir en Windows

1. Si utilizas la entrega comprimida, extrae el ZIP completo. Conserva juntos el lanzador, la carpeta `tools` y la carpeta `dist`.
2. Comprueba que el equipo tenga Node.js. El equipo de desarrollo usa Node 26.13.1. Abre **INICIAR-JUEGO.bat** y conserva la consola abierta. Si Windows no abre el navegador, pega la dirección que aparece en la consola.
3. Usa las flechas y Enter, o el ratón, para empezar. Para cerrar el servidor, pulsa Ctrl+C en la consola. La compilación incluida usa archivos locales y un servidor limitado a 127.0.0.1.

El servidor del lanzador utiliza el puerto 43107. Si está ocupado busca uno libre. El récord, volumen y silencio se guardan por origen del navegador. Al cambiar de puerto, perfil o navegador puedes ver preferencias distintas. Una partida nueva comienza con tres vidas y sin decisiones previas.

## Controles

| Acción | Teclas |
| --- | --- |
| Moverse | ← → o A D |
| Saltar | Espacio, Z o ↑. Suelta antes para un salto corto. |
| Correr | Mantén Shift o X al desplazarte. |
| Agacharse o entrar en un tubo marcado | ↓ o S sobre la boca |
| Pausar o continuar | Escape. Al perder el foco se pausa la acción. |
| Reiniciar intento | R durante la partida o en pausa |
| Mostrar u ocultar la fórmula | Tab durante la partida. El tiempo sigue corriendo. |
| Exposición con partida en pausa | P. Volver mantiene la pausa. |
| Silencio y pantalla completa | M y F. El menú Configuración permite ajustar el volumen. |

## Cómo avanzar

- Las monedas suman puntos. Golpea los bloques de interrogación desde abajo. Recoge un hongo para crecer, romper ladrillos y resistir un golpe. Pisa caminantes y tortugas. Al tocar lateralmente un caparazón inmóvil lo lanzas. Evita las plantas.
- Para elegir V, salta **antes** de llegar al borde izquierdo de la plataforma que separa los caminos. Para F, atraviesa el túnel. El indicador X conserva la primera elección. Un guion significa pendiente. C cuenta cláusulas verdaderas y P puertas cruzadas.
- Lee cada puerta. Un literal verde ya la satisface. Un literal rojo es falso. El signo ¬ invierte la variable. Una puerta con tres literales falsos obliga a reintentar con R. Puedes perder una vida por caída, daño o tiempo agotado. Cada intento dispone de 300 segundos de simulación.
- En **Reino Booleano** prueba arriba, arriba, abajo. La primera tubería con flecha permite un desvío con recompensa. Cruza tres puertas y alcanza la bandera del castillo.
- En **Cavernas de Negación** prueba arriba, abajo, arriba, abajo, arriba. Observa los ascensores antes de cruzar. Tras las ocho puertas, baja por el tubo señalado frente al muro. Salta hasta la bandera. La campaña completa termina tras este segundo mundo.

## Desarrollo y reproducción

La carpeta `dist` contiene el programa preparado. Si modificas el código, regenera la compilación antes de usar el lanzador. Con las dependencias instaladas ejecuta desde la raíz en PowerShell lo siguiente.

```powershell
npm.cmd run dev
npm.cmd run typecheck
npm.cmd test
npm.cmd run test:native
npm.cmd run build
npm.cmd run test:dist
npm.cmd run test:e2e
```

El primer comando abre el servidor de desarrollo. Detén ese proceso con Ctrl+C antes de continuar en la misma terminal. Para una instalación de desarrollo limpia con red permitida usa `npm.cmd ci` y `npm.cmd run test:browsers:install`. No se requieren descargas para jugar con la compilación incluida.

- `npm.cmd run benchmark` reproduce la comparación experimental. `node tools/art.mjs` regenera los atlas.
- `npm.cmd run frames -- --replay` dibuja vistas del motor y la animación sin audio con Node 26. El lector de PNG usa una utilidad del paquete Playwright fijado por el lockfile.
- `INICIAR-JUEGO.bat prueba` arranca un servidor de diagnóstico separado. En la dirección indicada usa el botón de QA si la secuencia no empieza automáticamente. Este modo transmite controles a la partida local y guarda los PNG del lienzo en `docs/capturas/`. Conserva la pestaña en primer plano. El arranque normal del juego carece de ese servidor de capturas.

Consulta la [guía de exposición](exposicion.md), las [pruebas y limitaciones](pruebas.md) y los [planos de los mundos](mundos.md).
