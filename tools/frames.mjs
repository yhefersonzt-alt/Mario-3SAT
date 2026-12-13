// Pixel-level regression views for machines where Chromium cannot launch.
// Use the same level state, PNG sheets, font and rendering functions as Phaser.
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { createRequire } from 'node:module';
import { deflateSync } from 'node:zlib';
import { chunk } from './art-pixels.mjs';
import { World } from '../src/world/index.ts';
import { resources } from '../src/core/art.ts';
import { Pixels } from '../src/ui/pixels.ts';
import { renderMenu } from '../src/ui/menu.ts';
import { renderWorld, hud, formulaPanel } from '../src/ui/render-world.ts';
import { route } from '../tests/routes.ts';
const { PNG } = createRequire(import.meta.url)('../node_modules/playwright-core/lib/utilsBundle.js');
const images = Object.fromEntries(Object.entries(resources).map(([key,path])=>[
  key, PNG.sync.read(readFileSync('public/assets/'+path+'.png'))
]));
const output = 'docs/fotogramas/';
mkdirSync(output,{recursive:true});

class Surface {
  canvas = new PNG({width:400,height:224});
  state = {x:0, sign:1, left:0, right:400, top:0, bottom:224};
  stack = [];
  save(){ this.stack.push({...this.state}); }
  restore(){ this.state = this.stack.pop(); }
  translate(dx){ this.state.x+=dx; }
  scale(sign){ this.state.sign*=sign; }
  beginPath(){}
  rect(x,y,w,h){ this.region=[x+this.state.x,y,w,h]; }
  clip(){
    const [x,y,w,h]=this.region, s=this.state;
    s.left=Math.max(s.left,x);
    s.right=Math.min(s.right,x+w);
    s.top=Math.max(s.top,y);
    s.bottom=Math.min(s.bottom,y+h);
  }
  put(x,y,source,index) {
    const s=this.state;
    x=s.x+(s.sign===1?x:-x-1);
    if(x<s.left || x>=s.right || y<s.top || y>=s.bottom) return;
    const target=this.canvas.data, i=4*(400*y+x), alpha=source[index+3]/255;
    if(!alpha) return;
    for(let channel=0;channel<3;channel++) {
      target[i+channel]=Math.round(source[index+channel]*alpha+target[i+channel]*(1-alpha));
    }
    target[i+3]=255;
  }
  fillRect(x,y,w,h){
    const rgba=Buffer.from(this.fillStyle.slice(1)+(this.fillStyle.length===7?'ff':''),'hex');
    for(let j=0;j<h;j++) for(let i=0;i<w;i++) this.put(x+i,y+j,rgba,0);
  }
  drawImage(img,...args){
    const [sx,sy,sw,sh,dx,dy,dw,dh]=args.length===2?
      [0,0,img.width,img.height,...args,img.width,img.height]:args;
    if(sx<0 || sy<0 || sx+sw>img.width || sy+sh>img.height) throw Error('Sprite fuera de la lámina');
    for(let j=0;j<dh;j++) for(let i=0;i<dw;i++) {
      const x=sx+Math.floor((i+.5)*sw/dw), y=sy+Math.floor((j+.5)*sh/dh);
      this.put(Math.round(dx)+i,Math.round(dy)+j,img.data,4*(y*img.width+x));
    }
  }
  record(name){
    if(this.stack.length) throw Error('Contexto gráfico sin restaurar');
    writeFileSync(output+name+'.png',PNG.sync.write(this.canvas));
  }
}
const ctx=new Surface();
const animate=process.argv.includes('--replay');
const chunks=[];
let sequence=0, frames=0;
function uint(value) {
  const buffer=Buffer.alloc(4);
  buffer.writeUInt32BE(value);
  return buffer;
}
function recordFrame(ticks) {
  const control=Buffer.concat([uint(sequence++),uint(400),uint(224),Buffer.alloc(14)]);
  control.writeUInt16BE(ticks,20);
  control.writeUInt16BE(60,22);
  chunks.push(chunk('fcTL',control));
  const rows=Buffer.alloc(1601*224);
  for(let y=0;y<224;y++) ctx.canvas.data.copy(rows,y*1601+1,y*1600,(y+1)*1600);
  const data=deflateSync(rows,{level:5});
  chunks.push(frames++===0?chunk('IDAT',data):chunk('fdAT',Buffer.concat([uint(sequence++),data])));
}
const font=JSON.parse(readFileSync('public/assets/fonts/terminal.json','utf8'));
const p=new Pixels(ctx,images,font);
const labels=JSON.parse(readFileSync('public/assets/ui/menu.json','utf8')).map(label=>[label]);
if(labels.length!==7) throw Error('Revisar las opciones del menú');
renderMenu(p,'menu',labels,0,80,0,0);
ctx.record('menu');
if(animate) recordFrame(90);
const marks=[
  {2:'inicio-1',185:'variables',540:'centro-1',702:'clausulas',1339:'castillo'},
  {2:'inicio-2',75:'plataformas',620:'subsuelo',1540:'salida',1650:'final-2'},
];
let score=0,coins=0;
for (const index of [0,1]) {
  const w=new World(index);
  for(const input of route(index)){
    w.step(input);
    const name=marks[index][w.frame];
    const renderTick=animate && (w.frame%5===0 || w.status==='won');
    if(name || renderTick) {
      const camera=Math.round(Math.max(0,Math.min(w.width-400,w.player.x-145)));
      renderWorld(p,w,camera,w.frame);
      hud(p,w,3,score+w.score,coins+w.coins,300-Math.floor(w.frame/60),false);
      if(renderTick) recordFrame(w.status==='won'?90:5);
      if(name) ctx.record(name);
      if(name==='subsuelo') {
        formulaPanel(p,w);
        ctx.record('panel');
      }
    }
    if(w.status==='won') break;
  }
  if(w.status!=='won') throw Error('El recorrido falló');
  score+=w.score;
  coins+=w.coins;
  console.log({index,frame:w.frame,score,coins,values:w.values,passed:w.passed});
}
if(animate) {
  const header=Buffer.concat([uint(400),uint(224),Buffer.from([8,6,0,0,0])]);
  writeFileSync('docs/recorrido.png',Buffer.concat([
    Buffer.from('89504e470d0a1a0a','hex'),chunk('IHDR',header),
    chunk('acTL',Buffer.concat([uint(frames),uint(0)])),...chunks,chunk('IEND',Buffer.alloc(0))
  ]));
  console.log(frames,'fotogramas APNG');
}
