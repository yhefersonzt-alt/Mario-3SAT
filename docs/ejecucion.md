> Documento histórico del prototipo 0.1.0. Para la campaña actual consulta el [manual](manual.md) y el [informe](pruebas.md).

# Ejecución y verificación

## Ejecutar en Windows

Desde la raíz del proyecto, con acceso autorizado al registro de npm y con Node compatible, ejecutar en PowerShell:

```powershell
npm.cmd install --cache .npm-cache
npm.cmd run test:browsers:install
npm.cmd run dev
```

Abre la URL que indica Vite y pulsa **Iniciar prueba**. Las flechas o A/D mueven al personaje. Espacio o flecha arriba saltan. E cambia la variable del terminal próximo cuando el personaje está en suelo. R reinicia la partida y Esc pone en pausa. Para llegar a la meta hay que saltar el foso tras el tercer terminal. Un testigo para el nivel es `X1 = verdadero, X2 = verdadero, X3 = falso`.

```powershell
npm.cmd run typecheck
npm.cmd run test:unit
npm.cmd run test:integration
npm.cmd run build
npm.cmd run test:e2e
```

`test:e2e` compila la aplicación antes de iniciar la vista previa y el navegador. El informe HTML queda en `playwright-report/`. Los casos guardan imágenes del menú, el nivel, la victoria y el HUD en pantalla estrecha bajo `test-results/` cuando llegan a esos estados. El proyecto usa Chromium con su sandbox activo y Canvas 2D. La primera instalación exitosa generará el lockfile para conservarlo en Git y usar `npm.cmd ci --cache .npm-cache` en instalaciones posteriores.

Para verificar el motor y la integración de reglas con Node 26 cuando faltan las dependencias npm:

```powershell
npm.cmd run test:native
```

Esta ejecución carga los mismos casos automatizados de unidad e integración por medio de `node:test`. El tipado, la compilación y Playwright tienen sus comprobaciones propias.

## Estructura

| Ruta | Responsabilidad |
| --- | --- |
| `src/algorithms/` y `src/analytics/` | Fórmula, asignaciones, validación, búsquedas y métricas. |
| `src/game/` y `src/levels/` | Reglas de la partida y contenido del escenario inicial. |
| `src/scenes/`, `src/entities/`, `src/gadgets/` y `src/physics/` | Escena de Phaser, personaje, terminales, meta y superficies. |
| `src/core/`, `src/ui/` y `src/utils/` | Manifiesto de recursos, menú, HUD y etiquetas. |
| `public/assets/` | Sprites y directorios para fondos, audio y tilesets. |
| `tests/unit/`, `tests/integration/` y `tests/e2e/` | Casos del dominio, del controlador y del navegador. |
| `docs/` y `skills/` | Instrucciones del proyecto y flujos reutilizables. |

## Convenciones del motor

Los índices internos empiezan en 0 y se muestran como X1, X2 y X3. `null` representa una variable pendiente. Cada cláusula contiene tres índices distintos, con signo en cada aparición. La conjunción vacía devuelve verdadero como caso formal y el controlador la rechaza al crear un nivel.

`solve(formula, algorithm, { maxNodes })` enumera soluciones completas. Fuerza bruta recorre toda la tabla. Backtracking descarta prefijos que ya falsifican alguna cláusula. DPLL aplica propagación unitaria y ramifica sobre las variables que quedan, incluidas las que son libres dentro de una rama. Así conserva todos los testigos. Un presupuesto agotado devuelve `indeterminate` con los testigos encontrados hasta el momento.

`assignmentsEvaluated` cuenta las asignaciones completas que pasan por el verificador del algoritmo, incluidas las rechazadas. `operations` suma nodos visitados, cláusulas inspeccionadas, literales inspeccionados y escrituras explícitas sobre los valores. La propagación tiene además su propio contador. `elapsedMs` usa un reloj monotónico y mide la búsqueda y el registro de resultados. El conteo de operaciones mide estos eventos del algoritmo, mientras que las copias de arreglos y otras operaciones internas contribuyen al tiempo.

Con `n` variables y `m` cláusulas, la fuerza bruta reutiliza un vector de tamaño `n`, visita `2^n` asignaciones y puede inspeccionar hasta `m` cláusulas por asignación. Guardar `s` testigos ocupa `O(sn)`. Backtracking y DPLL mantienen una pila explícita con hasta `O(n)` estados pendientes de tamaño `O(n)` en el peor caso. La propagación vuelve a recorrer la fórmula tras producir asignaciones. El número de estados explorados puede crecer exponencialmente.

## Recursos del prototipo

El sprite [explorer.png](../public/assets/sprites/explorer.png) y el diseño geométrico de plataformas, terminales y escenario se crearon para el Grupo 1 en esta etapa. El sprite usa una cuadrícula original de 16 × 20 y su cuerpo de colisión se define en el módulo del personaje. Los fondos y bloques se dibujan con primitivas de Phaser. El prototipo usa tipografías del sistema. El proyecto sigue pendiente de una licencia de distribución. Phaser se distribuye bajo licencia MIT. [Licencia de Phaser 3.90.0](https://github.com/phaserjs/phaser/blob/v3.90.0/license.txt)
