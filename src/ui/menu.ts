import { Pixels, cream, gold, ink, mint } from './pixels.ts';

export type Action = [string, () => void];
export type Page = 'menu'|'select'|'help'|'settings'|'credits'|'paused'|'finished'|'over';
export const worldNames = ['REINO BOOLEANO','CAVERNAS DE NEGACION'];
const tips = {
  help: [
    'FLECHAS O A D    MOVER     SHIFT O X    CORRER',
    'ESPACIO / Z / ARRIBA   SALTO DE ALTURA VARIABLE',
    'ABAJO / S   AGACHARSE O BAJAR POR UNA TUBERIA',
    'R   REINTENTAR      ESC   PAUSA      M   AUDIO',
    'TAB   FORMULA    P   EXPOSICION    F   PANTALLA',
    '',
    'TOMA LA RUTA ALTA PARA V O LA BAJA PARA F.',
    'CADA ELECCION QUEDA FIJA HASTA EL REINICIO.',
    'ABRE TODAS LAS PUERTAS Y ALCANZA LA BANDERA.',
    'PISA ENEMIGOS. GOLPEA BLOQUES DESDE ABAJO.',
  ],
  credits: [
    'ANALISIS Y COMPLEJIDAD DE ALGORITMOS',
    'GRUPO 1  ·  TRES INTEGRANTES',
    'MOTOR PHASER 3  ·  MUSICA Y ARTE ORIGINALES',
    'INSPIRACION ACADEMICA  ·  THIRTEEN DOORS',
    'MIT HARDNESS GROUP Y COLABORADORES  ·  2024',
    'PROYECTO UNIVERSITARIO NO OFICIAL',
  ],
};

function logo(p:Pixels) {
  const ctx = p.ctx;
  const colors = ['#fffbd7','#ffe672','#ffc43d','#ff8c39'];
  const word = '3-SAT';
  for(let dy=-2;dy<=5;dy++) {
    for(let dx=-2;dx<=2;dx++) {
      if (Math.abs(dx)+Math.abs(dy)>2 && dy<2) continue;
      p.text(word,200+dx,21+dy,dy>=3?'#672541':ink,5,true,false);
    }
  }
  for(let i=0;i<4;i++) {
    ctx.save();
    ctx.beginPath();
    ctx.rect(100,21+i*9,200,9);
    ctx.clip();
    p.text(word,200,21,colors[i],5,true,false);
    ctx.restore();
  }
  p.rect(124,62,152,21,ink);
  p.rect(121,65,158,15,ink);
  p.rect(124,65,152,14,'#c13744');
  p.text('CHALLENGE',200,65,cream,2);
  p.rect(152,5,96,13,ink);
  p.text('SUPER MARIO',200,8,cream);
}

export function menuTop(page:Page, count:number) {
  if (page==='menu') return 92;
  if (page==='help' || page==='credits') return 179;
  return 112 - count*7 + 19;
}

export function menuArt(p:Pixels, frame:number) {
  p.landscape('day',0,frame);
  for(let i=0;i<25;i++) {
    p.sprite('day-tiles',0,i*16,192);
    p.sprite('day-tiles',1,i*16,208);
  }
  p.ctx.drawImage(p.images.castle,303,96);
  for(let i=0;i<4;i++) {
    p.sprite('day-tiles',i===2?4+Math.floor(frame/12)%3:2,32+i*16,125);
    if (i!==2) p.sprite('items',Math.floor(frame/9+i)%4,32+i*16,103);
  }
  p.sprite('fox',Math.floor(frame/40)%2,47,156,24,false,1.5);
  p.sprite('foes',2+Math.floor(frame/12)%2,282,168,24);
  p.sprite('items',11,101,31+Math.round(3*Math.sin(frame/20)));
  p.sprite('items',11,282,40+Math.round(3*Math.cos(frame/20)));
  logo(p);
  p.rect(66,203,268,15,'#171633f4');
  p.text('GRUPO 1  ·  ADAPTACION ACADEMICA NO OFICIAL',200,207,cream);
}

export function renderMenu(p:Pixels,page:Page,actions:Action[],selected:number,frame:number,score:number,best:number) {
  const top = menuTop(page,actions.length);
  if (page==='menu') {
    menuArt(p,frame);
    p.panel(119,85,162,112,'#ffe493');
  } else {
    p.rect(0,0,400,224,'#17163399');
    const headings = {
      credits:'CREDITOS',help:'COMO JUGAR',settings:'CONFIGURACION',paused:'PAUSA',
      finished:'RETO SUPERADO',over:'GAME OVER',select:'ELIGE MUNDO',
    };
    if (page==='help'||page==='credits') {
      p.panel(31,17,338,184);
      p.text(headings[page],200,28,gold,2);
      tips[page].forEach((line,i)=>p.text(line,200,53+i*12,i>5?mint:cream));
    } else {
      p.panel(67,top-48,266,66+actions.length*15);
      p.text(headings[page],200,top-37,gold,2);
      if (page==='finished'||page==='over') p.text('PUNTOS '+score+'  ·  RECORD '+best,200,top-16,mint);
      if (page==='select') p.text('ELIGE UNA RUTA Y RESUELVE SU FORMULA',200,top-16,mint);
    }
  }
  actions.forEach(([label],i)=>{
    const y = top + i*15;
    if (selected===i) {
      const width = page==='menu'?148:230;
      p.rect(200-width/2,y-2,width,13,'#49365d');
      p.text('>',209-width/2+Math.round(Math.sin(frame/8)),y+1,gold);
    }
    p.text(label,200,y+1,i===selected ? gold : cream);
  });
}
