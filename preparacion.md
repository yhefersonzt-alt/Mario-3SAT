# Informe de preparación técnica

**SUPER MARIO: 3-SAT CHALLENGE · Grupo 1 · 3 integrantes**

Análisis y Complejidad de Algoritmos · 12 de diciembre de 2026

Este informe cubre el entorno, la arquitectura propuesta y la aceptación de las futuras versiones del juego. La implementación queda para la siguiente etapa. El nombre identifica el trabajo del curso y la identidad visual del juego se desarrollará con personajes, niveles y recursos propios o con licencias compatibles.

## Skills disponibles

Se inspeccionaron el catálogo activo de Codex, los directorios locales de Skills y la caché de plugins. Se consultó el [repositorio `openai/plugins`](https://github.com/openai/plugins) y su [catálogo oficial](https://github.com/openai/plugins/blob/main/.agents/plugins/marketplace.json). Las seis Skills de Game Studio están disponibles como documentación pública. Se aplicaron a esta preparación sin instalarlas en el entorno.

| Skill solicitada | Disponibilidad y aplicación |
| --- | --- |
| `game-studio` | Consultada en el plugin oficial. Orientó el alcance 2D y el orden de trabajo. [Skill oficial](https://github.com/openai/plugins/blob/main/plugins/game-studio/skills/game-studio/SKILL.md) |
| `phaser-2d-game` | Consultada en el plugin oficial. Orientó la división entre escenas, estado e interfaz. [Skill oficial](https://github.com/openai/plugins/blob/main/plugins/game-studio/skills/phaser-2d-game/SKILL.md) |
| `web-game-foundations` | Consultada en el plugin oficial. Orientó el modelo de entradas, contenidos y dependencias. [Skill oficial](https://github.com/openai/plugins/blob/main/plugins/game-studio/skills/web-game-foundations/SKILL.md) |
| `game-playtest` | Consultada en el plugin oficial. Orientó las pruebas de arranque, controles, estados y recuperación. [Skill oficial](https://github.com/openai/plugins/blob/main/plugins/game-studio/skills/game-playtest/SKILL.md) |
| `game-ui-frontend` | Consultada en el plugin oficial. Orientó el HUD HTML de variables y cláusulas. [Skill oficial](https://github.com/openai/plugins/blob/main/plugins/game-studio/skills/game-ui-frontend/SKILL.md) |
| `sprite-pipeline` | Consultada en el plugin oficial. Orientó la revisión de siluetas, anclajes y animaciones. [Skill oficial](https://github.com/openai/plugins/blob/main/plugins/game-studio/skills/sprite-pipeline/SKILL.md) |
| `playwright-interactive` | Localizada en el catálogo histórico `openai/skills`. Su flujo de ejecución pide desactivar el sandbox y se mantuvieron las protecciones. Se aprovechó su lista de cobertura y se consultó la Skill local `playwright` como alternativa para QA. [Skill histórica](https://github.com/openai/skills/blob/main/skills/.curated/playwright-interactive/SKILL.md) · [Estado del catálogo](https://github.com/openai/skills#readme) |

La Skill de sistema `skill-creator` guio la preparación de las cuatro Skills personalizadas. La escritura en `.agents/` fue rechazada por la política del workspace. Se guardaron en `skills/` para versionarlas y consultarlas por ruta desde [AGENTS.md](AGENTS.md). El descubrimiento automático de Codex para estos archivos queda sin verificar.

## Herramientas y compatibilidad

| Componente | Resultado |
| --- | --- |
| Entorno local | Windows 11 26H2 x64, compilación `26300.10075`. Node.js `26.13.1`, npm `11.20.0`, Git `2.56.0.windows.4` y Python `3.14.6` respondieron. Node 26 pertenece a una rama LTS. [Versiones de Windows 11](https://learn.microsoft.com/en-us/windows/release-health/windows11-release-information) · [Versiones de Node.js](https://nodejs.org/en/about/previous-releases) |
| TypeScript 6.0.x | Candidato para código y contratos tipados, con `tsc --noEmit` como comprobación explícita. Instalación y comprobación de tipos pendientes. [Notas de TypeScript 6.0](https://www.typescriptlang.org/docs/handbook/release-notes/typescript-6-0.html) |
| Phaser 3.90.0 | Candidato para el prototipo con Arcade Physics y escenas 2D. Se propone esta rama para mantener una API concreta durante el curso. Carga del motor pendiente. [Phaser 3.90.0](https://phaser.io/download/release/v3.90.0) |
| Vite 8.x y Vitest 4.1.x | Los manifiestos de referencia admiten Node 26 y el rango de Vite de Vitest 4.1 incluye Vite 8. Instalación, compilación y suites pendientes. [Manifiesto de Vite](https://github.com/vitejs/vite/blob/v8.0.0/packages/vite/package.json) · [Manifiesto de Vitest](https://github.com/vitest-dev/vitest/blob/v4.1.0/packages/vitest/package.json) |
| Playwright | La Skill local contiene la biblioteca Playwright `1.65.1` y Chromium `159.0.8154.6` está en caché. La API se cargó, pero la comprobación de arranque con el sandbox activo agotó 20 segundos. Queda por verificar `@playwright/test` con su revisión de Chromium. [Requisitos de Playwright](https://playwright.dev/docs/intro#system-requirements) |

La consulta a `registry.npmjs.org` desde npm devolvió `EACCES`, incluso usando una caché temporal con permisos de escritura. Los requisitos publicados respaldan la selección de versiones candidatas. Para comprobar la compatibilidad en ejecución falta instalar las dependencias, arrancar Phaser, compilar y ejecutar Vitest y Playwright con el navegador de la versión instalada. Se conservaron las protecciones del entorno.

Si el docente autoriza TypeScript, fijar versiones concretas en `package.json` y `package-lock.json`. Validar una instalación limpia con `npm ci`, comprobar el tipado y la compilación, y ejecutar una prueba mínima desde el navegador. Si exige otro lenguaje, adaptar los límites de módulos y los casos de aceptación que se describen abajo a las herramientas de ese lenguaje.

Git inicializó el repositorio local en `main`. El primer commit quedó pendiente porque `git add` recibió `Permission denied` al intentar crear `.git/index.lock`. Los documentos están guardados en el workspace.

## Arquitectura propuesta

| Módulo | Responsabilidad |
| --- | --- |
| `src/domain/sat3/` | Tipos de fórmula y asignación, validación, evaluación parcial, verificación completa y enumeración de referencia. TypeScript puro. |
| `src/content/levels/` | Datos de niveles y, cuando se incorpore, generación por semilla y validación de fórmulas. Produce datos de geometría y controles junto con los metadatos de la instancia. Depende del dominio matemático. |
| `src/game/` | Reglas de partida, nivel activo, asignación, reinicio y transición de victoria. Expone un estado de solo lectura para la presentación y recibe acciones semánticas. Depende del dominio matemático. |
| `src/phaser/` | Escenas, física, colisiones, animación, cámara y traducción de entradas a acciones de juego. Informa al módulo de partida cuando se alcanza la meta. |
| `src/ui/` | HUD y menús HTML. Muestra valores, signos y estado de cláusulas. Envía acciones al controlador mediante su interfaz pública. |
| `assets/` y `tests/` | El manifiesto de recursos mantiene claves, origen, autoría, licencia y atribución. Las pruebas se organizan por unidad, integración y navegador. |

La partida comienza con variables sin asignar. El jugador recorre plataformas, acciona controles para fijar o cambiar sus valores y consulta el estado de las cláusulas. Al intentar cruzar la meta, el controlador comprueba sobre el estado actual del nivel que todas las variables definidas tengan valor, que la fórmula sea verdadera y que la partida siga activa. Un contacto duplicado emite una sola transición de victoria. La escena dibuja el resultado a partir de ese estado. Los niveles de campaña requieren un recorrido realizable con al menos un testigo SAT. Las fórmulas UNSAT se usan en pruebas o en una actividad que permita concluir el ejercicio explícitamente.

El HUD usa texto y señalización visual complementaria para dar a conocer los estados, el signo de cada literal y las variables pendientes. La primera versión apunta a teclado en escritorio y a que la interfaz se adapte a los tamaños soportados. Las animaciones de personajes originales parten de una pose de referencia y usan un anclaje coherente. Se revisa la alineación de cada animación con su cuerpo de colisión.

## Casos de referencia

Se propone una regla de contenido de tres variables distintas por cláusula. Un literal puede estar negado. Cada cláusula usa disyunción, y la fórmula usa conjunción de cláusulas.

- **SAT.** `(x1 ∨ x2 ∨ ¬x3) ∧ (¬x1 ∨ x2 ∨ x3)`. El testigo `(verdadero, verdadero, falso)` satisface ambas cláusulas por `x2`. Hay seis asignaciones válidas entre las ocho posibles.
- **UNSAT.** Para `x1`, `x2` y `x3`, toma la conjunción de las ocho cláusulas obtenidas eligiendo de forma independiente el signo de cada variable. Cada asignación hace falsos los tres literales de exactamente una de esas cláusulas, así que el conjunto completo es insatisfacible.
- **Variante de control.** Si se elimina cualquiera de las ocho cláusulas, la única asignación válida es la que hacía falsa esa cláusula. Por ejemplo, al quitar `(x1 ∨ x2 ∨ x3)`, el único testigo es `(falso, falso, falso)`.

Una enumeración independiente en Python comprobó los conteos, el testigo SAT y las ocho variantes de control. Estos casos servirán como datos de prueba del futuro motor.

Con `n` variables, `m` cláusulas e indexación de costo constante, verificar las cláusulas con una asignación ya disponible cuesta `O(m)`. Revisar además que la asignación esté completa cuesta `O(n + m)`. Enumerar las `2^n` asignaciones construyendo de nuevo un vector completo en cada iteración cuesta `O(2^n(n + m))` en el peor caso. El análisis final deberá ajustar sus cotas a la implementación y medir el dominio por separado de la física y el renderizado. 3-SAT es NP-completo. Una eventual afirmación de NP-dureza del juego requeriría un modelo de niveles y una reducción con ambas direcciones demostradas. [Notas de complejidad sobre 3-SAT](https://www.cs.princeton.edu/courses/archive/fall16/cos521/Lectures/lec22.pdf)

## Pruebas obligatorias

| ID | Nivel y herramienta | Criterio de aceptación |
| --- | --- | --- |
| U1 | Unitaria · Vitest | Literales positivos y negativos, disyunción y conjunción correctas. Una asignación parcial distingue cláusulas satisfechas, falsas y pendientes. |
| U2 | Unitaria · Vitest | Rechazar aridad, índices y repeticiones inválidos según la regla de contenido. La conjunción vacía es verdadera en el evaluador y el validador de contenido la rechaza como nivel. |
| U3 | Unitaria · Vitest | Verificar los casos SAT, UNSAT y las ocho variantes contra un oráculo independiente. Revalidar testigos. Un límite agotado produce un resultado indeterminado. |
| I1 | Integración · Vitest | Misma semilla, parámetros y versión generan los mismos datos. Cada variable del nivel tiene un control y cada cláusula conserva los signos. Cada testigo de campaña pasa el verificador. Aplica al incorporar el generador. |
| I2 | Integración · Vitest | El controlador rechaza la meta con asignación parcial o falsa, incluso si recibe la acción de llegada. Acepta una solución completa una sola vez y rechaza eventos de una partida o nivel anterior. |
| I3 | Integración · Vitest | La edición de una variable actualiza la asignación y el estado que consumirá la interfaz. Reinicio, muerte y cambio de nivel restablecen el estado de la partida previsto por las reglas. |
| F1 | Funcional · Playwright | Arrancar el build, cargar recursos, usar los controles reales, alcanzar una solución y cruzar la meta. Verificar victoria, HUD y ausencia de errores de arranque en consola. |
| F2 | Funcional · Playwright | Intentar llegar sin asignar, con una asignación falsa y después de invalidar una solución. Probar saltos, bordes, alta velocidad y salidas de mapa. Cada intento conserva la regla de victoria y permite recuperación cuando corresponde. |
| F3 | Funcional · Playwright | Comprobar pausa, pérdida y recuperación de foco, muerte, reinicio y transición de nivel. Verificar lectura del HUD y acceso a controles en los tamaños soportados. |
| F4 | Playtest manual | Recorrer cada nivel de campaña con un testigo y explorar al menos una ruta lateral o un intento de salto en la meta. Revisar colisiones, claridad de signos, legibilidad y alineación de sprites. Adjuntar evidencia reproducible de los fallos. |

Los futuros puntos de entrada serán `npm run typecheck`, `npm run build`, `npm run test:unit`, `npm run test:integration` y `npm run test:e2e`. La primera verificación funcional apunta a Chromium. La matriz de navegadores y entradas se amplía según lo que declare la versión. Una versión jugable queda aprobada cuando pasa las comprobaciones aplicables, se revisa el inventario de licencias y se cierran todos los errores críticos. Todo resultado fallido o bloqueado se registra en [progress.md](progress.md) con el comando, la versión y los pasos de reproducción.

## Orden de trabajo propuesto

1. Confirmar la restricción de lenguaje del curso y verificar un entorno ejecutable con las dependencias y navegadores de proyecto.
2. Construir el dominio 3-SAT y su conjunto de pruebas, y verificar a mano una instancia de nivel antes de generar niveles por semilla.
3. Integrar un nivel original completo con física, controles, HUD y regla de victoria. Pasar el recorrido positivo y los intentos de atajo.
4. Habilitar la generación, ampliar la cobertura de niveles y recopilar mediciones reproducibles para la sustentación.

Reparto propuesto para los tres integrantes. Una persona implementa dominio y análisis, otra integra niveles y Phaser, y la tercera se encarga del HUD, Playwright y el inventario de recursos. Cada parte recibe una revisión cruzada antes de etiquetar su primera versión jugable.
