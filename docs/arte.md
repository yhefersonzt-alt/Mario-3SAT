# Arte del juego

El zorro del pañuelo turquesa, las criaturas, las construcciones y los dos paisajes son diseños originales para el Grupo 1. Los módulos de `tools/art*.mjs` contienen los patrones dibujados a mano, las paletas y el trazado en cuadrículas enteras. La generación local conserva las mismas medidas, semilla y posiciones en cada ejecución. Las imágenes se usan desde `public/assets` y quedan bajo la licencia que el equipo decida para su obra. Todos estos recursos son propios. Los patrones y fondos prescinden de material externo.

## Reproducción

Desde la raíz del proyecto, `node tools/art.mjs` regenera los PNG. Un segundo argumento opcional, por ejemplo `node tools/art.mjs "$env:TEMP/arte-3sat.png"` en PowerShell, guarda una lámina de inspección. Requiere Node 26 o una versión compatible con `node:zlib.crc32`. El juego distribuido usa directamente los PNG generados.

## Atlas horizontales

Los índices empiezan en cero. Cada secuencia tiene escala constante y el anclaje de sus actores está al centro de la base.

| Archivo | Cuadrícula | Fotogramas |
| --- | --- | --- |
| `characters/fox.png` | 24 × 24 | Reposo 0–1, paso 2–5, carrera 6–9, salto 10, caída 11, freno 12, agachado 13, tubería 14–15, daño 16, energía 17, derrota 18 y celebración 19–20. |
| `enemies/foes.png` | 24 × 24 | Caminante 0–1, tortuga 2–3, caparazón 4–5, flor de tubería 6–7, aplastado 8. |
| `tilesets/day.png` y `tilesets/cave.png` | 16 × 16 | Suelo 0–1, ladrillo 2, escalón 3, sorpresa 4–6, usado 7, plataforma 8, móvil 9, boca de tubo 10–11, cuerpo de tubo 12–13, puerta 14–15. |
| `objects/items.png` | 16 × 16 | Moneda 0–3, hongo 4, bandera 5–6, destello 7, escombro 8, indicadores 9–10 y estrella 11. |
| `effects/burst.png` | 16 × 16 | Destello en expansión 0–4. |
| `objects/castle.png` | 96 × 96 | Fortaleza de tres torres. |

Cada paisaje en `backgrounds/` ocupa 800 × 224 píxeles. El primer plano de vegetación o cristales, con sufijo `-near`, lleva transparencia para desplazarlo independientemente del fondo. Los códigos de color de las superficies distinguen las partes sólidas del paisaje y se repiten en las barreras y los objetos interactivos.
