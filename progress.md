# Bitácora de desarrollo

**SUPER MARIO: 3-SAT CHALLENGE · Grupo 1 · Análisis y Complejidad de Algoritmos**

## 2026-12-12 · Preparación técnica

| Trabajo o comprobación | Resultado y evidencia |
| --- | --- |
| Inventario de entorno | Se identificaron Windows 11 x64, Node `26.13.1`, npm `11.20.0`, Git `2.56.0.windows.4` y Python `3.14.6`. |
| Skills oficiales | Se consultó Game Studio en `openai/plugins` y sus seis Skills. `playwright-interactive` se localizó en `openai/skills`. Su flujo histórico requiere desactivar el sandbox, por lo que se consultaron sus pautas de cobertura y la Skill local `playwright`. |
| Skills del proyecto | Se redactaron las cuatro Skills y se enlazaron desde `AGENTS.md`. La política del workspace rechazó la escritura en `.agents/`, así que se guardaron en `skills/`. |
| Validación de documentos | Se comprobó el YAML de las cuatro Skills con un analizador disponible localmente. Se verificaron nombres, descripciones, 14 enlaces internos y los 10 casos de la matriz. El validador Python de `skill-creator` requiere PyYAML, que falta en este entorno. |
| Prueba matemática independiente | Una ejecución con `python -` e `itertools.product` enumeró las ocho asignaciones. SAT obtuvo 6/8, el testigo propuesto fue válido, UNSAT obtuvo 0/8 y cada una de las ocho variantes tuvo un testigo único. Los casos están en el [informe](preparacion.md#casos-de-referencia). |
| Resolución de dependencias | `npm.cmd view vite@8 engines --json --cache <caché-temporal> --fetch-retries=0 --fetch-timeout=4000` devolvió `EACCES`. Se revisaron requisitos y manifiestos oficiales. La instalación del stack queda pendiente. |
| Prueba de arranque del navegador | Node cargó la biblioteca Playwright `1.65.1` de la Skill local. Chromium estaba en caché. El arranque con `chromiumSandbox: true` agotó 20 segundos sin completar la prueba de Canvas. Queda pendiente verificar el runner y su navegador desde el proyecto. |
| Control de versiones | `git init -b main` inicializó el repositorio. `git add` falló con `Permission denied` al crear `.git/index.lock`. El primer commit de la preparación está pendiente. |
| Pruebas del juego | Las pruebas unitarias, de integración, funcionales y manuales quedaron definidas en la [matriz](preparacion.md#pruebas-obligatorias). Son pendientes de implementación y ejecución. |

**Decisiones.** Se propone TypeScript puro para el dominio, Phaser con Arcade Physics para las escenas y HTML para el HUD. Las versiones candidatas y el reparto entre los tres integrantes se documentan en el [informe](preparacion.md). La regla lógica de victoria pertenece al controlador de partida y se comprueba ante cada intento de meta válido.

**Pendientes.** Verificar qué lenguaje exige el docente, resolver el acceso autorizado a las dependencias y al índice de Git, validar el stack instalado y ejecutar la prueba de arranque. La implementación del juego se inicia en la etapa siguiente.

## 2026-12-12 · Estabilización e implementación inicial

Se implementaron el evaluador ternario 3-SAT, fuerza bruta, Backtracking y DPLL con enumeración de testigos y métricas. El escenario usa una sesión independiente como fuente de verdad. Phaser adapta los controles, las colisiones y la cámara. El panel HTML presenta la asignación y el estado de cada cláusula. El manifiesto registra `0.1.0` como versión de trabajo sin validación gráfica ni etiqueta Git.

| Trabajo o comando | Resultado observado |
| --- | --- |
| `node --version`, `npm.cmd --version`, `git --version` | Node `26.13.1`, npm `11.20.0` y Git `2.56.0.windows.4`. PowerShell bloquea `npm.ps1`; `npm.cmd` ejecuta los comandos sin modificar la política. |
| Red y caché de npm | Se habilitó `.npm-cache/` bajo el proyecto y npm escribió sus registros. El DNS resolvió el registro y una conexión de Node a su puerto 443 falló con `EACCES`. Una escucha local en `127.0.0.1` funcionó. El fallo de instalación persistió al usar la caché del proyecto, así que el acceso al registro sigue bloqueado. |
| `npm.cmd install` con `.npm-cache` y reintento `--offline` | La instalación en línea devolvió `EACCES`. La ejecución sin red devolvió `ENOTCACHED` para `@playwright/test`. Aún no se generó `package-lock.json`. |
| Prueba independiente de Chromium con Playwright local | La biblioteca 1.65.1 cargó y el navegador inició un proceso. Chromium registró fallos de GPU con código `-1073741790` y problemas de acceso al perfil. El intento con renderizado por software y sandbox activo alcanzó el navegador, pero `newPage()` devolvió `Target crashed`. Edge agotó 15 segundos en la misma comprobación. |
| `git add` | Antes del intento se comprobaron cero procesos Git y la ausencia de `.git/index.lock`. La política del workspace concede lectura a `.git/` y Git recibió `Permission denied` al crear el índice temporal. No se eliminó ningún archivo de bloqueo. |
| `npm.cmd run test:native` | **16 aprobadas** con Node, 11 unitarias y 5 de integración. Se mantuvieron los casos de referencia de preparación. Los tres algoritmos coincidieron con el oráculo exhaustivo en 96 fórmulas, con semillas 7, 42 y 603. |
| Comprobación estática independiente | Node procesó la sintaxis de 19 archivos TypeScript con `stripTypeScriptTypes` y se comprobaron sus importaciones locales. Se validaron la integridad del PNG original y los identificadores del HUD. |
| `npm.cmd run typecheck` | Bloqueado. `tsc` no está instalado. |
| `npm.cmd run test:unit` y `npm.cmd run test:integration` | Bloqueados en Vitest. La ejecución por Node de los mismos casos sí se completó. |
| `npm.cmd run build` y `npm.cmd run test:e2e` | Bloqueados por falta de Vite. Los casos de Playwright quedaron configurados. Falta ejecutar el juego, revisar su consola y obtener las capturas y trazas. |

**Estado.** El motor, sus métricas y la regla de partida están verificados mediante Node. La validación del prototipo y el primer commit quedan pendientes. Los comandos, la estructura y el control de recursos se documentan en [docs/ejecucion.md](docs/ejecucion.md).

| Algoritmo | SAT · asignaciones completas verificadas | UNSAT · asignaciones completas verificadas |
| --- | ---: | ---: |
| Fuerza bruta | 8 | 8 |
| Backtracking | 8 | 8 |
| DPLL | 6 | 0 |

En los casos de referencia los tres algoritmos devolvieron seis soluciones SAT y cero UNSAT. DPLL pudo descartar las ramas del caso UNSAT por contradicción durante la propagación.

## Registro por cambio

En cada entrada añade fecha, versión o commit relacionado, cambio, decisiones, comandos de verificación, resultado, ubicación de la evidencia y pendientes. Para un error, incluye severidad, semilla o nivel cuando aplique, pasos de reproducción y estado. Vincula el cierre a una prueba de regresión.

## 2026-12-12 · Reconstrucción 1.0.0-rc.1

Se revisaron AGENTS.md, preparación, bitácora, documentación anterior y las cuatro Skills del proyecto. La investigación, los ejemplos de código revisados, las pautas de Game Studio y la procedencia de recursos se registran en [fuentes](docs/fuentes-recursos.md). Se mantuvo Phaser 3.90.0 y el motor 3-SAT independiente. El equipo del proyecto dispone ahora de las dependencias resueltas en package-lock.json. La disponibilidad local permitió trabajar sin repetir la instalación remota que devolvía EACCES.

- Se sustituyó la escena inicial por Adventure con un zorro original, dos mapas de 192 y 236 columnas, física fija, entradas, campaña, audio y laboratorio. La implementación anterior se conserva como antecedente. La campaña usa tres puertas en 1-1 por idempotencia de la primera cláusula y cinco variables con semilla 831 en 1-2.
- En 1-2, la búsqueda de rutas detectó que la tortuga de la columna 30 limitaba la salida de la decisión baja. Se despejó ese tramo y se buscó un recorrido desde el origen para cada una de las 40 asignaciones. Cada entrada de tests/paths.json se reprodujo con un World nuevo. La regresión está en tests/integration/paths.test.ts. Dieciocho recorridos alcanzaron la bandera y veintidós toparon con la puerta falsa correspondiente.
- Se corrigieron la superposición de señales y personaje, la visibilidad de la flecha de entrada, la distinción entre puertas y cláusulas del HUD y el recorte de la animación al atravesar tuberías. Se retiraron tres archivos .gitkeep vacíos que Vite copiaba al directorio de entrega. La prueba de distribución verifica los 19 archivos restantes.
- npm.cmd run typecheck, npm.cmd test, npm.cmd run test:native, npm.cmd run build y npm.cmd run test:dist pasaron. La misma batería de 78 pruebas pasó en Vitest y Node. Se inspeccionaron doce PNG y se validaron los 602 fotogramas de docs/recorrido.png. Son dibujos del motor sobre una superficie de software.
- La versión sigue como candidata. El entorno bloqueó la validación visual y sonora en navegador. La creación del índice en .git está denegada, sin bloqueo residual que retirar. La bitácora conserva las etapas anteriores como historial.

Véanse [resultados, errores y pendientes](docs/pruebas.md), [manual](docs/manual.md) y [exposición](docs/exposicion.md).

## 2026-12-12 · Entrega local de la candidata

Se preparó 3SAT-Challenge-1.0.0-rc.1.zip con código, herramientas, dependencias declaradas, compilación, manual, guía y evidencias. Se excluyeron .git, node_modules, cachés y trazas temporales. La partida desde dist necesita Node y un navegador. Las pruebas de desarrollo usan las dependencias del lockfile.

## Publicación en GitHub Pages

Se preparó la compilación con base /Mario-3SAT/ en dist-pages. Phaser toma la misma base de Vite al cargar imágenes, tipografía y partitura. El lanzador local sigue usando dist. El flujo de GitHub Actions vuelve a ejecutar el tipado, las 78 pruebas y la comprobación HTTP antes de desplegar. Después prueba el sitio público con Playwright.

Pasaron tipado, Vitest 78/78, Node 78/78, ambas compilaciones y las comprobaciones HTTP de los 19 archivos de cada artefacto. Playwright detectó cuatro pruebas y el navegador falló al crear la primera página con Target crashed. Se mantiene el sandbox de Chromium.

El conector autenticado confirmó la cuenta yhefersonzt-alt. La consulta del repositorio devolvió 404. El conector no ofrece creación de repositorio ni configuración de Pages. No se encontró GitHub CLI en la terminal y la conexión HTTPS directa a GitHub falló. El índice local sigue protegido. La publicación y la prueba sobre la URL pública quedan pendientes de acceso a GitHub.
