import assert from 'node:assert/strict';
import { solve } from '../../src/algorithms/solvers.ts';
import { createSession } from '../../src/game/session.ts';
import { training, tutorialFormula } from '../../src/levels/training.ts';
import { clauseLabel } from '../../src/utils/labels.ts';
import { test } from '../test.ts';

test('El nivel tiene un control por variable y preserva los signos de la fórmula', () => {
  assert.deepEqual(training.terminals.map(terminal => terminal.variable), [0, 1, 2]);
  assert.deepEqual(tutorialFormula.clauses.map(clauseLabel), ['X1 ∨ X2 ∨ ¬X3', '¬X1 ∨ X2 ∨ X3']);
  assert.equal(solve(tutorialFormula, 'dpll').status, 'sat');
  assert.throws(() => createSession({ variableCount: 3, clauses: [] }), TypeError);
});

test('La meta rechaza estados incompletos aunque todas las cláusulas ya sean verdaderas', () => {
  const session = createSession(tutorialFormula);
  const run = session.snapshot().run;
  assert.equal(session.reachGoal(run), 'incomplete');
  assert.ok(session.cycle(run, 1));
  assert.deepEqual(session.snapshot().clauses, [true, true]);
  assert.equal(session.reachGoal(run), 'incomplete');
  assert.equal(session.snapshot().completed, false);
});

test('La victoria usa la asignación actual y se emite una sola vez', () => {
  const session = createSession(tutorialFormula);
  const run = session.snapshot().run;
  for (const variable of [0, 1, 2]) session.cycle(run, variable);
  session.cycle(run, 1);
  session.cycle(run, 2);
  assert.deepEqual(session.snapshot().values, [true, false, false]);
  assert.deepEqual(session.snapshot().clauses, [true, false]);
  assert.equal(session.reachGoal(run), 'invalid');
  session.cycle(run, 1);
  assert.equal(session.reachGoal(run), 'won');
  assert.equal(session.reachGoal(run), 'ignored');
  assert.equal(session.cycle(run, 2), false);
});

test('Un reinicio descarta valores y eventos correspondientes a una partida anterior', () => {
  const session = createSession(tutorialFormula);
  const firstRun = session.snapshot().run;
  for (const variable of [0, 1, 2]) session.cycle(firstRun, variable);
  assert.equal(session.reachGoal(firstRun), 'won');
  const run = session.reset();
  assert.notEqual(run, firstRun);
  assert.equal(session.reachGoal(firstRun), 'ignored');
  assert.equal(session.cycle(firstRun, 0), false);
  assert.equal(session.cycle(run, 3), false);
  assert.equal(session.cycle(run, 0.5), false);
  assert.deepEqual(session.snapshot(), {
    run, completed: false, values: [null, null, null], clauses: [null, null],
  });
});

test('Una instantánea no puede modificar las decisiones internas', () => {
  const session = createSession(tutorialFormula);
  const snapshot = session.snapshot();
  (snapshot.values as unknown[])[0] = true;
  assert.deepEqual(session.snapshot().values, [null, null, null]);
});
