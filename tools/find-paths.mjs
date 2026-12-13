// Offline input search. Only the keyboard sequences are kept as test fixtures.
// The tests replay every sequence on a fresh world without any state copying.
import { World } from '../src/world/index.ts';
import { writeFileSync } from 'node:fs';
const input = {right:true,left:false,down:false,jump:false,run:true};
function clone(w){
  const copy = a=>({...a});
  const state=Object.assign(Object.create(World.prototype),w);
  state.player=copy(w.player);
  state.values=w.values.slice();
  state.sounds=[];
  for(const name of ['enemies','items','particles','gates']) state[name]=w[name].map(copy);
  // Only ground and stone tiles remain immutable throughout a run.
  state.tiles=w.tiles.map(t=>t.kind==='ground'||t.kind==='stone'?t:copy(t));
  const paired=t=>state.tiles[w.tiles.indexOf(t)];
  state.standingOn=paired(w.standingOn);
  state.movers=w.movers.map(m=>({...m,tile:paired(m.tile)}));
  if(w.transport) state.transport={...w.transport,pipe:paired(w.transport.pipe),exit:paired(w.transport.exit)};
  return state;
}
function run(candidate,duration,jump,delay,target) {
  const w=clone(candidate.w);
  const p=w.player;
  let buttons='';
  for(let i=0;i<duration;i++) {
    const down=w.index===1 && p.x>=3391 && p.x<=3414 && p.y+p.h<=161 && p.grounded;
    const up=!down && i>=delay && i<jump+delay;
    const code=down?'d':up?'j':'.';
    w.step({...input,down,jump:up});
    buttons+=code;
    if(w.status==='dead' || p.y>196) return;
    if(w.status==='won') break;
    if(w.sounds.includes('variable') && w.values.some((v,k)=>v!==null&&v!==target[k])) return;
  }
  return {w,buttons:candidate.buttons+buttons};
}
function rank({w},target) {
  const p=w.player;
  const fork=w.forks.find(f=>w.values[f.variable]===null);
  let bonus=0;
  if(fork && fork.x-p.x<105 && !target[fork.variable]) {
    bonus=Math.min(p.y+p.h-192,0)*1.4;
  }
  if(w.index===1 && p.x>3320 && p.x<3480) {
    bonus=w.transport ? 180 : p.x>3414 ? -140 : -Math.abs(p.y+p.h-160);
  }
  return (w.status==='won'?100000:0)+p.x+4*p.vx+(p.grounded?3:0)+(p.y>178?-10:0)+bonus;
}
function find(index,target,start,width){
  let beam=start;
  let best=0,stuck=0;
  for(let round=0;round<115;round++) {
    const results=[];
    for (const c of beam) {
      for(const [jump,delay] of [[0,0],[19,0],[7,0],[22,7],[23,15],[7,12],[12,4]]) {
        const next=run(c,24,jump,delay,target);
        if (!next) continue;
        const {w}=next;
        const gate=w.gates[w.passed];
        if(w.status==='won'||(gate && w.clauses[w.passed]===false && w.player.x===gate.x-w.player.w)) return next;
        results.push(next);
      }
    }
    if(!results.length) break;
    results.sort((a,b)=>rank(b,target)-rank(a,target));
    const seen=new Set();
    beam=[];
    for(const c of results){
      const p=c.w.player;
      const id=[Math.round(p.x/10),Math.round(p.y/8),Math.round(p.vy/2),c.buttons.at(-1)].join(',');
      if(seen.has(id)) continue;
      seen.add(id);
      beam.push(c);
      if(beam.length>=width) break;
    }
    if(beam[0].w.player.x<=best) stuck++;
    else stuck=0;
    best=Math.max(best,beam[0].w.player.x);
    if(stuck>4) break;
    const next=beam[0].w.forks.find(f=>target[f.variable]!==undefined&&beam[0].w.values[f.variable]===null);
    if (next && next.x-best<220 && next.x-best>=154) {
      cache.set(target.slice(0,next.variable).map(Number).join(''),beam);
    }
  }
}
const cache=new Map();
const output={};
for(const index of [0,1]){
  cache.clear();
  const n=index?5:3;
  for(let i=0;i<2**n;i++) {
    const key=i.toString(2).padStart(n,'0');
    const target=key.split('').map(s=>s==='1');
    let result;
    for(const width of [5,10,18]){
      let prefix=key;
      while(prefix&&!cache.has(prefix)) prefix=prefix.slice(0,-1);
      const start=cache.get(prefix)??[{w:new World(index),buttons:''}];
      result=find(index,target,start,width);
      if(result) break;
      cache.delete(prefix);
    }
    if(result) {
      const {w,buttons}=result;
      output[key]=buttons.match(/(.)\1*/g).map(part=>part[0]+part.length).join('');
      console.log(key,w.status,w.passed,w.frame);
    } else console.log(key,'missing');
    writeFileSync('tests/paths.json',JSON.stringify(output,null,2)+'\n');
  }
}
