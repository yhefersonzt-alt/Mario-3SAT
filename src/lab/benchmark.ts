import { solve } from '../algorithms/solvers.ts';
import { formulas } from '../world/formulas.ts';
import { algorithms, compare, contradiction, formulaText } from './experiment.ts';

console.log('Entorno', process.platform, process.arch, process.version);
for (const formula of [...formulas, contradiction]) {
  console.log(formulaText(formula));
  const rows = compare(formula).map(({ algorithm, status, solutions, metrics }) => {
    const samples: number[] = [];
    for (let batch = -5; batch < 21; batch++) {
      let elapsed = 0;
      for (let iteration = 0; iteration < 1000; iteration++) {
        elapsed += solve(formula, algorithm).metrics.elapsedMs;
      }
      // One thousand executions measured in ms give the mean per execution in µs.
      if (batch >= 0) samples.push(elapsed);
    }
    samples.sort((a, b) => a - b);
    return {
      method: algorithms[algorithm],
      status,
      solutions: solutions.length,
      nodes: metrics.nodesVisited,
      assignments: metrics.assignmentsEvaluated,
      operations: metrics.operations,
      medianUs: samples[10].toFixed(3),
      q1Us: samples[5].toFixed(3),
      q3Us: samples[15].toFixed(3),
    };
  });
  console.table(rows);
}
