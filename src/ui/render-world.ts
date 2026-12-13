import type { World } from '../world/index.ts';
import { formulas } from '../world/formulas.ts';
import { evaluateLiteral } from '../algorithms/sat3.ts';
import { clauseLabel } from '../utils/labels.ts';
import { Pixels, cream, gold, ink, mint, red } from './pixels.ts';

function poseFrame(world:World, frame:number) {
  const phase = Math.floor(frame/8);
  const poses = {
    idle: Math.floor(frame/45)%2, walk:2+phase%4, run:6+Math.floor(frame/4)%4, jump:10, fall:11,
    brake:12, duck:13, pipe:14+phase%2, hurt:16, grow:17, dead:18, win:19+phase%2,
  };
  return poses[world.player.pose];
}

export function renderWorld(p:Pixels, w:World, camera:number, frame:number) {
  const theme = w.index ? 'cave' : 'day';
  const tiles = theme+'-tiles';
  const animate = Math.floor(frame/9);
  p.landscape(theme,camera,frame);
  const visible = (x:number) => x > camera-100 && x < camera+420;
  p.ctx.save();
  p.ctx.translate(-camera,0);
  if (visible(w.flagX)) {
    p.ctx.drawImage(p.images.castle,w.flagX+44,96);
    p.rect(w.flagX,68,4,124,ink);
    p.rect(w.flagX+1,68,2,124,cream);
    p.sprite('items',11,w.flagX-6,57);
    p.sprite('items',5+animate%2,w.flagX+3,72);
  }
  for (const gate of w.gates) {
    if (!visible(gate.x)) continue;
    for(let i=0;i<(gate.open ? 3 : 12);i++) p.sprite(tiles,gate.open?15:14,gate.x,i*16);
    const center = gate.x+8;
    const clause = formulas[w.index].clauses[gate.clause];
    p.panel(center-39,49,79,28,gate.open ? mint : gold);
    p.text('C'+(gate.clause+1)+(gate.open?' ABIERTA':' CERRADA'),center,54,gate.open?mint:gold);
    clause.forEach((literal,i) => {
      const value = evaluateLiteral(literal,w.values);
      p.text((literal.negated?'¬':'')+'X'+(literal.variable+1),center+22*(i-1),65,value===null?cream:value?mint:red);
    });
    if (Math.abs(w.player.x-gate.x)<42 && !gate.open) {
      p.panel(center-59,91,118,18);
      p.text('R PARA REINTENTAR',center,96,gold);
    }
  }

  for(const tile of w.tiles) {
    if (!visible(tile.x) || tile.kind==='hidden') continue;
    const {x,kind} = tile;
    const y = tile.y - tile.bump;
    if(kind==='pipe') {
      for(let row=0;row<tile.h;row+=16) {
        const left = row === 0 ? 10 : 12;
        p.sprite(tiles,left,x,y+row);
        p.sprite(tiles,left+1,x+16,y+row);
      }
      if (tile.entrance) p.sprite('items',10,x+8,y+1+animate%3);
    } else {
      const index = {ground:tile.y===192?0:1,brick:2,stone:3,question:4+animate%3,used:7,moving:9}[kind];
      for(let offset=0;offset<tile.w;offset+=16) p.sprite(tiles,index,x+offset,y);
    }
  }
  for(const fork of w.forks) {
    if (!visible(fork.x)) continue;
    const current = w.values[fork.variable];
    for(const upper of [true,false]) {
      const y = upper ? 86 : 144;
      const color = current===null ? gold : current===upper ? mint : '#b1a8be';
      p.panel(fork.x-24,y,48,16,color);
      p.text('X'+(fork.variable+1)+(upper?' ↑ V':' ↓ F'),fork.x,y+4,color);
    }
  }
  for(const item of w.items) {
    if (visible(item.x)) p.sprite('items',item.kind==='coin'?animate%4:4,item.x+item.w/2-8,item.y+item.h/2-8);
  }
  for (const enemy of w.enemies) {
    if (!visible(enemy.x) || enemy.h<=0) continue;
    const id = {walker:0,turtle:2,shell:4,plant:6}[enemy.kind];
    const phase = enemy.kind==='shell' && !enemy.vx ? 0 : animate%2;
    if (enemy.kind==='plant') {
      p.ctx.save();
      p.ctx.beginPath();
      p.ctx.rect(enemy.x-6,enemy.y-1,28,enemy.h+1);
      p.ctx.clip();
    }
    p.sprite('foes',id+phase,enemy.x+enemy.w/2-12,enemy.kind==='plant'?enemy.y-2:enemy.y+enemy.h-24,24,enemy.vx>0);
    if (enemy.kind==='plant') p.ctx.restore();
  }
  for(const part of w.particles) {
    p.sprite('burst',Math.max(0,4-Math.min(4,Math.floor(part.life/5))),part.x-4,part.y-4,16,false,0.5);
  }
  const hero = w.player;
  const size = hero.big ? 32 : 24;
  if (!hero.invulnerable || frame%6<4 || w.status!=='playing') {
    const pipe = hero.pose==='pipe' && w.tiles.find(t=>t.kind==='pipe' && t.x<=hero.x && hero.x<t.x+t.w);
    if (pipe) {
      p.ctx.save();
      p.ctx.beginPath();
      p.ctx.rect(pipe.x,0,pipe.w,pipe.y);
      p.ctx.clip();
    }
    p.sprite('fox',poseFrame(w,frame),hero.x+hero.w/2-size/2,hero.y+hero.h-size,24,hero.facing<0,size/24);
    if(pipe) p.ctx.restore();
  }
  p.ctx.restore();
}

export function hud(p:Pixels, w:World, lives:number, score:number, coins:number, time:number, muted:boolean) {
  p.rect(0,0,400,21,'#161537ef');
  p.text(String(score).padStart(6,'0'),10,6,cream,1,false);
  p.sprite('items',0,61,2);
  p.text('X'+String(coins).padStart(2,'0'),79,6,gold,1,false);
  p.text('WORLD 1-'+(w.index+1),154,6);
  p.text('TIEMPO '+time,238,6,time<40?red:cream);
  p.sprite('fox',0,294,0,24,false,.8);
  p.text('X'+lives,321,6);
  p.text(muted?'M OFF':'M ON',373,6,mint);
  const state = w.values.includes(null) ? '...' : w.clauses.every(Boolean) ? 'OK' : 'FALSA';
  const values = w.values.map(v=>v===null?'-':v?'V':'F').join('');
  const progress = 'X '+values+'  C '+w.clauses.filter(Boolean).length+'/'+w.clauses.length+'  P '+w.passed+'  '+state;
  p.rect(5,24,progress.length*6+8,13,'#151632e8');
  p.text(progress,10,27,cream,1,false);
}

export function formulaPanel(p:Pixels,w:World) {
  const f = formulas[w.index];
  p.panel(85,42,230,49+f.clauses.length*13);
  p.text(w.values.map((value,i)=>'X'+(i+1)+'='+(value===null?'-':value?'V':'F')).join(' '),200,50,gold);
  f.clauses.forEach((clause,index)=>{
    const state = w.clauses[index];
    p.text('C'+(index+1)+'  '+clauseLabel(clause),98,65+13*index,cream,1,false);
    p.text(state===null?'PENDIENTE':state?'VERDADERA':'FALSA',275,65+13*index,state===null?gold:state?mint:red);
  });
  p.text('TAB CERRAR  ·  P EXPOSICION',200,75+f.clauses.length*13,mint);
}
