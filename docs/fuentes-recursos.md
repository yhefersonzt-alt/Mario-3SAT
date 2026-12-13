# Fuentes y recursos · Grupo 1

La campaña de 3-SAT Challenge emplea personajes, escenarios, sprites, niveles, tipografía de juego, partituras y efectos originales. El título conserva el nombre del trabajo universitario. La adaptación académica es independiente de Nintendo.

## Investigación y alcance

- La sección 7 de [Thirteen Doors, MIT Hardness Group y colaboradores, FUN 2024](https://arxiv.org/pdf/2404.10380) y el [marco de reducción de Aloupis y colaboradores](https://arxiv.org/pdf/1203.1895) orientaron la organización por inicio, decisiones, cláusulas, verificación y meta. Se consultó el [repositorio de gadgets del curso MIT](https://github.com/65440-2023/mario-hardness-gadgets) como catálogo de construcciones experimentales. Sus parches y niveles quedan fuera del juego.
- Las rutas paralelas de cada variable escriben un valor inmutable. Un índice enlaza cada aparición de un literal con su variable. El orden de las puertas y las paredes limita los cruces y los saltos de sección. Las conexiones son lógicas en memoria. Los cruces físicos direccionales del artículo y sus puertas de apertura, cierre y tránsito tienen otras condiciones. Estas dos instancias fijas ilustran SAT. Una prueba formal de dificultad para una familia de niveles exigiría una construcción polinómica y demostrar ambas direcciones de la equivalencia.
- Se revisó la separación de controles, superficies colisionables, cámara y capas del [ejemplo de Phaser](https://github.com/phaserjs/examples/blob/2053b039d78d13e71168b3be589287e5631adfe7/public/src/tilemap/collision/matter%20platformer%20modify%20map.js). Se consultó la gestión de daño e invulnerabilidad en [player-control.js](https://github.com/pablogozalvez/Super-Mario-Phaser/blob/6b9918d92b07d9a7ac25aa61b8878879ad1f8072/javascript/game/player-control.js). El proyecto implementa sus propias colisiones y tiempos por paso fijo. La consulta de GitHub por “super mario phaser”, “super mario bros typescript” y “mario platformer tilemap” se realizó mediante el conector de búsqueda porque las páginas de resultados no cargaron. Licencias de los ejemplos externos sin verificar para redistribución. Incorporación de código de esos proyectos: ninguna.
- [Game Studio de OpenAI](https://github.com/openai/plugins/tree/main/plugins/game-studio) aportó pautas para separar simulación, entradas y renderizado, emplear anclajes comunes, mantener el HUD pequeño y verificar estados en navegador. El flujo histórico de [playwright-interactive](https://github.com/openai/skills/blob/main/skills/.curated/playwright-interactive/SKILL.md) requiere quitar protecciones. Se usó el runner de Playwright con sandbox activo.
- Como referencias visuales se consultaron [material de análisis del diseño inicial](https://gigazine.net/news/20150914-mario-world-making/), [la evolución de los mundos iniciales](https://www.anaitgames.com/articulos/retrospectiva-super-mario-bros-mundo-uno-uno) y el catálogo de [Kenney](https://kenney.nl/assets/platformer-art-pixel). Se examinó la oferta de [audio de plataformas de OpenGameArt](https://opengameart.org/content/8-bit-platformer-sfx-0). Los recursos del juego se elaboraron localmente sin incorporar contenido de estos catálogos.

## Inventario de distribución

| Ruta | Procedencia y uso |
| --- | --- |
| public/assets/characters, enemies, tilesets, objects, effects, backgrounds | Arte original del proyecto. Láminas creadas localmente con herramientas del repositorio. |
| public/assets/ui/menu.json | Textos de la pantalla de inicio del Grupo 1. |
| public/assets/fonts/terminal.json | Matrices de letras de 5 × 7 dibujadas para este proyecto. |
| public/assets/audio/score.json | Dos melodías y secuencias de efectos propias. El sintetizador Web Audio genera tonos cuadrados y bajos triangulares. |
| public/assets/sprites/explorer.png | Recurso original del prototipo inicial, conservado como antecedente. |
| Phaser 3.90.0 | Motor de escenas, carga y Canvas. [MIT, Phaser Studio](https://github.com/phaserjs/phaser/blob/v3.90.0/license.txt). Avisos en el directorio de producción. |
| TypeScript, Vite, Vitest, Playwright | Herramientas de desarrollo ya presentes. Se mantienen sus versiones resueltas y avisos en los paquetes instalados. |

El Grupo 1 conserva la decisión sobre la licencia de distribución de su propio material. Los documentos científicos se citan como referencias bibliográficas.
