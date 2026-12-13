# Informe de verificación · 1.0.0-rc.1

**12 de diciembre de 2026 · Windows x64 · Node 26.13.1 · npm 11.20.0 · Git 2.56.0.windows.4**

La candidatura sigue abierta. Las comprobaciones del motor y de los archivos de distribución pasaron. La validación de la aplicación interactiva en un navegador real quedó bloqueada antes de poder inspeccionar la página.

## Resultados reproducibles

| Comprobación | Evidencia |
| --- | --- |
| `npm.cmd run typecheck` | TypeScript sin diagnósticos |
| `npm.cmd test` | Vitest 4.1.12, seis archivos, 78 aprobadas |
| `npm.cmd run test:native` | Las mismas 78 pruebas, cero fallos, cero omitidas. [Salida de Node](resultados-node.txt) |
| `npm.cmd run build` | Vite 8.4.2, 25 módulos, JS de 1 237,90 kB y 335,95 kB comprimido. Advertencia de tamaño superior a 500 kB |
| `npm.cmd run test:dist` | Servidor local en bucle local. Respuestas 200 con tipos de contenido y bytes idénticos para 19 archivos. El acceso a package.json devuelve 404 |
| `npm.cmd run frames -- --replay` | 12 PNG de inspección y [APNG de controles reproducidos](recorrido.png). Se validaron CRC, secuencia y descompresión de 602 fotogramas. Sin audio |
| Playwright 1.65.1 | Cuatro pruebas detectadas. La primera agotó 15 s durante la creación de la página. Las otras tres se omitieron por el límite de un fallo. [Extracto de diagnóstico](navegador.txt) |

### Motor matemático

Se conservaron las 16 pruebas de la etapa inicial, incluidas 96 fórmulas con semillas fijas, casos de aridad y asignaciones inválidas, variables desconocidas, negativos, ocho variantes con testigo único y límites de búsqueda. Se añadieron cuatro del laboratorio, quince de los mundos, tres de campaña y cuarenta de recorridos físicos.

| Caso | Variables | Filas | Testigos | Rechazos | Ejemplo de testigo |
| --- | ---: | ---: | ---: | ---: | --- |
| Referencia SAT | 3 | 2 | 6 | 2 | V V F |
| Reino Booleano | 3 | 3 | 6 | 2 | V V F |
| Cavernas de Negación | 5 | 8 | 12 | 20 | V F V F V |
| Control UNSAT | 3 | 8 | 0 | 8 | Ninguno |

Fuerza bruta, Backtracking y DPLL coinciden en los conjuntos de soluciones. El laboratorio limita la entrada a 12 variables y 32 filas y ejecuta la búsqueda en el hilo de interfaz. El límite acota el trabajo a 4 096 asignaciones. Consulta [metodología y tiempos medidos](algoritmos.md).

### Juego y transiciones

- Los recorridos de [la campaña](../tests/routes.ts) comienzan en la aparición normal, con enemigos y colisiones activos. Reino Booleano llegó a la bandera tras 1 345 pasos con 4 850 puntos y 21 monedas. Cavernas llegó tras 1 659 pasos con ambos totales acumulados en 11 250 puntos y 45 monedas.
- Se comprobaron también los [40 recorridos desde el origen](../tests/integration/paths.test.ts). Los 18 testigos llegaron a la bandera. En los 22 restantes el personaje alcanzó la primera puerta falsa y siguió bloqueado ante un salto. La prueba separada de sensores coloca al jugador de forma controlada para aislar las decisiones, el rechazo de asignaciones incompletas y la meta. Estos resultados cubren las secuencias ensayadas.
- La simulación incluye salto variable, colisiones, caída, daño, caparazones, planta, bloques, hongo, monedas, desvío, ascensor y tubería final. Se comprobaron la pausa del reloj, reintento limpio, pérdida de vidas, Game Over, transición y fin de campaña en [Campaign](../src/game/campaign.ts).
- La simulación utiliza 60 pasos fijos por segundo. La tasa de imágenes realmente mostrada sigue sin medirse.

### Revisión gráfica

Se inspeccionaron imágenes de 400 × 224 dibujadas por las funciones de la campaña sobre una superficie de software de Node. Se revisaron el encuadre lateral, la separación de fondos, el contraste de las cuevas, el tamaño del protagonista, las baldosas de 16 px, el HUD y los rótulos de decisión. La referencia retro orientó la composición. El zorro, los paisajes y la distribución son originales. Estas vistas excluyen la composición HTML, el escalado del navegador y las pantallas del laboratorio.

| Recorrido | Imágenes |
| --- | --- |
| Apertura | [Menú](fotogramas/menu.png) · [Inicio 1-1](fotogramas/inicio-1.png) |
| Exterior | [Variables](fotogramas/variables.png) · [Centro](fotogramas/centro-1.png) · [Cláusula](fotogramas/clausulas.png) · [Castillo](fotogramas/castillo.png) |
| Caverna | [Inicio 1-2](fotogramas/inicio-2.png) · [Plataforma](fotogramas/plataformas.png) · [Subsuelo](fotogramas/subsuelo.png) · [Panel](fotogramas/panel.png) · [Salida](fotogramas/salida.png) · [Meta](fotogramas/final-2.png) |

### Errores corregidos

- Se despejó la salida del túnel bajo X1 en las cavernas. La regresión cubre todas las rutas con X1 falsa, con la geometría definitiva y sin invulnerabilidad añadida.
- Se situó la señal de F en la plataforma divisoria y la flecha del tubo dentro de su boca para evitar solapamientos. Se recortó el personaje al entrar. El HUD distingue cláusulas satisfechas de puertas cruzadas.
- La verificación de producción detectó tres archivos auxiliares .gitkeep copiados a dist que devolvían 404. Se retiraron únicamente esos marcadores de carpetas ya pobladas y se repitieron compilación y verificación.
- Se separó la campaña de la escena para comprobar las transiciones y los reintentos sin Phaser. El puerto habitual del lanzador conserva el origen para las preferencias locales.

### Bloqueos y pendientes

1. **Aceptación de navegador pendiente.** Chromium falló durante la preparación de la página. Otro intento con el canal completo agotó 33 s. Edge informó de un cierre del proceso gráfico con código -1073741790 y de GPU no utilizable. La automatización de Chrome tampoco obtuvo una sesión utilizable. Se mantuvieron activas las protecciones y se cerraron los servidores de prueba. Falta ejecutar las cuatro pruebas de Playwright en un navegador operativo, revisar consola, capturas de la interfaz, exportación JSON, ratón, foco, pantalla completa, sonido, memoria y fluidez a 1366 × 768 y 1920 × 1080. Se debe comprobar además la apertura automática desde el lanzador en el equipo de exposición.
2. **Índice Git de solo lectura.** La ruta .git tiene permisos restringidos en este entorno. No había index.lock residual. Al repetir `git add -- AGENTS.md` Git devolvió Permission denied al crear el bloqueo. No se borraron bloqueos, alteraron permisos ni crearon commits o etiquetas.
3. **Alcance académico.** El lenguaje sigue sujeto al docente. Las conexiones usan estado lógico compartido y puertas secuenciales. El sistema ilustra dos instancias fijas. Las diferencias respecto de los dispositivos del artículo están en [fuentes](fuentes-recursos.md).

## Ubicación del código

| Carpeta | Responsabilidad |
| --- | --- |
| src/algorithms, analytics, utils | CNF, resolución, métricas y notación |
| src/world | Fórmulas, planos, paso físico, personajes, colisiones, objetos, puertas y meta |
| src/game/campaign.ts | Vidas, reloj y transición de mundos |
| src/scenes/adventure.ts, src/core, src/ui | Phaser, entradas, cámara, audio, pixel art y menús |
| src/lab | Editor, exposición, experimentos y exportación |
| public/assets, tools | Recursos locales, generadores, servidor y verificación |
| tests/unit, integration, e2e | Regresiones matemáticas, de campaña y navegador |

Los archivos del escenario inicial y su sesión se conservan como antecedentes. La entrada de producción es src/main.ts.
