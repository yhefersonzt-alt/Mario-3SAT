// Rebuild every original sheet with Node. An optional path receives a contact sheet.
import { Grid } from './art-pixels.mjs';
import { daylight, underground } from './art-scenery.mjs';
import { day, cave, keep, items, burst } from './art-blocks.mjs';
import { hero, enemies } from './art-actors.mjs';

if (process.argv[2]) {
  const preview = new Grid(1600, 1200);
  for (const layer of daylight) preview.paste(layer, 0, 0, 2);
  for (const layer of underground) preview.paste(layer, 0, 448, 2);
  preview.rect(0, 896, 1600, 304, 0x5590be);
  preview.paste(hero, 0, 896, 3);
  preview.paste(enemies, 0, 968, 4);
  preview.paste(day, 0, 1064, 4);
  preview.paste(cave, 0, 1128, 4);
  preview.paste(items, 870, 978, 3);
  preview.paste(burst, 1040, 1070, 3);
  preview.paste(keep, 1300, 982, 2);
  preview.save(process.argv[2]);
}
