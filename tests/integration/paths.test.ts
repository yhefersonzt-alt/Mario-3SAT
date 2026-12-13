import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { World, formulas } from '../../src/world/index.ts';
import { test } from '../test.ts';

const paths:Record<string,string> = JSON.parse(readFileSync(new URL('../paths.json', import.meta.url),'utf8'));
for(const index of [0,1] as const) {
  const formula = formulas[index];
  for(let mask=0; mask<2**formula.variableCount; mask++) {
    const key = mask.toString(2).padStart(formula.variableCount,'0');
    test('Mundo 1-'+(index+1)+' · recorrido físico desde el inicio · '+key,()=>{
      const values = [...key].map(bit=>bit==='1');
      const closed = formula.clauses.findIndex(clause=>
        clause.every(literal=>values[literal.variable]===literal.negated));
      const world = new World(index);
      const keys = paths[key];
      assert.match(keys,/^(?:[.jd][1-9][0-9]*)+$/);
      const run = {left:false,right:true,run:true};
      for(const [,code,duration] of keys.matchAll(/([.jd])([0-9]+)/g)) {
        for(let tick=0; tick<Number(duration); tick++) {
          world.step({...run,jump:code==='j',down:code==='d'});
        }
      }
      assert.deepEqual(world.values,values);
      if(closed===-1) {
        assert.equal(world.status,'won');
        assert.equal(world.passed,formula.clauses.length);
      } else {
        const wall = world.gates[closed];
        assert.equal(world.player.x+world.player.w,wall.x);
        for(let i=0; i<70; i++) {
          world.step({...run,jump:i<30,down:false});
          assert.ok(world.player.x+world.player.w<=wall.x);
          assert.equal(world.status,'playing');
        }
        assert.equal(world.passed,closed);
        assert.equal(wall.open,false);
      }
    });
  }
}
