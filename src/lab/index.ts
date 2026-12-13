import { evaluateLiteral, type Assignment, type Formula, type Truth } from '../algorithms/sat3.ts';
import { variableLabel } from '../utils/labels.ts';
import { Pixels, cream, gold } from '../ui/pixels.ts';
import { algorithms, compare, contradiction, describeAssignment, formulaText, parseFormula } from './experiment.ts';
import './style.css';

interface LabOptions {
  glyphs?: Record<string, string>;
  presentation: boolean;
  formulas: readonly Formula[];
  close: () => void;
  play: (index: 0 | 1) => void;
  current?: { index: 0 | 1; values: Assignment };
}

const worlds = ['1-1 · Reino booleano', '1-2 · Cavernas de negación', 'Caso UNSAT', 'Fórmula personalizada'];
const symbol = (value: Truth) => value === null ? '?' : value ? 'V' : 'F';

function pixelHeading(element: HTMLElement, glyphs?: Record<string, string>) {
  const label = element.textContent;
  if (!glyphs || !label) return;
  const scale = element.tagName === 'H1' ? 4 : 2;
  const canvas = document.createElement('canvas');
  canvas.width = label.length * 6 * scale;
  canvas.height = 8 * scale;
  const context = canvas.getContext('2d');
  if (!context) return;
  const pixel = new Pixels(context, {}, glyphs);
  pixel.text(label, 0, scale, scale === 4 ? '#842e4b' : '#584497', scale, false, false);
  pixel.text(label, 0, 0, scale === 4 ? gold : cream, scale, false, false);
  canvas.setAttribute('aria-hidden', 'true');
  element.setAttribute('aria-label', label);
  canvas.textContent = label;
  element.replaceChildren(canvas);
}

function showBars(rows: { name: string; count: number }[]) {
  const max = Math.max(1, ...rows.map(row => row.count));
  return rows.map(row => `<div class="lab-bar">
    <span>${row.name}</span><i><b style="width:${row.count / max * 100}%"></b></i>
    <span>${row.count}</span></div>`).join('');
}

export function openLab(root: HTMLElement, options: LabOptions): () => void {
  const { presentation, current, formulas } = options;
  const view = document.createElement('section');
  view.className = 'lab';
  view.innerHTML = `
    <div class="lab-shell">
      <header><h1>${presentation ? 'Modo de exposición' : 'Laboratorio 3-SAT'}</h1>
        <button id="lab-close">Volver</button></header>
      <nav aria-label="Fórmula de estudio">
        <button id="lab-world1">Mundo 1-1</button><button id="lab-world2">Mundo 1-2</button>
        <button id="lab-unsat">Caso UNSAT</button>
        <button id="lab-custom" ${presentation ? 'hidden' : ''}>Personalizar</button>
        <button id="lab-play" class="lab-cta" hidden>Iniciar mapa</button>
      </nav>
      <form hidden>
        <label for="lab-text">Una cláusula por línea. Usa tres índices distintos del 1 al 12. El signo menos niega la variable.</label>
        <textarea id="lab-text" rows="4" spellcheck="false" maxlength="1024" required></textarea>
        <p>Ejemplo: 1 2 -3 equivale a X1 ∨ X2 ∨ ¬X3. El índice mayor determina cuántas variables hay. Máximo 32 filas.</p>
        <button class="lab-cta">Evaluar fórmula</button>
        <button id="lab-cancel" type="button">Cancelar</button>
        <p role="alert"></p>
      </form>
      <div class="lab-columns">
        <section>
          <h2 id="lab-source"></h2>
          <p id="lab-meta"></p>
          <div id="lab-inputs"></div>
          <div id="lab-state" role="status"></div>
          <div id="lab-circuit"></div>
          <p>∨ une los literales de una fila. ∧ exige todas las filas. ¬ invierte un valor. ? indica una decisión pendiente.</p>
          <button id="lab-reset">${presentation ? 'Reiniciar demostración' : 'Limpiar valores'}</button>
          <button id="lab-restore" hidden>Copiar partida</button>
        </section>
        <section>
          <h2 id="lab-algorithms">Algoritmos</h2>
          <p>Se comparan todas las asignaciones posibles de la fórmula, con independencia de los valores seleccionados.</p>
          <div id="lab-results"></div>
          <button id="lab-run" class="lab-cta">Ejecutar los tres</button>
          <button id="lab-export">Exportar JSON</button>
          <div id="lab-witness">
            <h3>Soluciones</h3>
            <p id="lab-solution"></p>
            <button id="lab-prev" aria-label="Solución anterior">◀</button>
            <button id="lab-next" aria-label="Solución siguiente">▶</button>
            <button id="lab-apply">Usar testigo</button>
          </div>
        </section>
      </div>
      <details ${presentation ? 'open' : ''}>
        <summary>Del mapa a la investigación</summary>
        <p>Una ruta alta activa X y una baja activa ¬X. Un solo literal verdadero abre su cláusula. La meta exige una asignación completa y superar todas las puertas. Los ensayos aquí solo afectan esta copia.</p>
        <p>La sección 7 de <em>Thirteen Doors</em> estudia reducciones desde SAT. Aquí se representan las conexiones mediante un estado lógico compartido. Probar la dificultad de toda una familia de juegos exigiría una construcción polinómica y demostrar la equivalencia entre soluciones y recorridos.</p>
      </details>
      <details>
        <summary>Complejidad y crecimiento</summary>
        <p>3-SAT pregunta si existe una asignación que satisface una conjunción de cláusulas de tres literales. Una propuesta incorrecta descarta solo esa asignación. UNSAT exige descartar todas las posibilidades.</p>
        <p>P reúne problemas de decisión resolubles en tiempo polinómico. NP admite certificados verificables en tiempo polinómico para los casos afirmativos. Un problema NP-Hard admite reducciones polinómicas desde todos los problemas de NP. Si además pertenece a NP, es NP-Complete. 3-SAT cumple ambas condiciones.</p>
        <p>Verificar n valores y m cláusulas cuesta O(n + m). La fuerza bruta recorre 2ⁿ asignaciones. Backtracking descarta ramas con una cláusula falsa y DPLL además fuerza los valores que exigen las cláusulas unitarias. Los tres enumeran todos los testigos.</p>
        <h3>Asignaciones posibles</h3>
        ${showBars([3, 5, 8, 10, 12].map(n => ({ name: `n = ${n}`, count: 2 ** n })))}
        <p>Operaciones suma nodos, cláusulas y literales inspeccionados y escrituras de valores. Asignaciones cuenta vectores completos evaluados. El tiempo incluye la búsqueda y el registro de soluciones. En ejemplos pequeños puede quedar por debajo de la resolución del reloj.</p>
      </details>
    </div>`;
  root.replaceChildren(view);
  const get = <T extends HTMLElement = HTMLElement>(selector: string) => view.querySelector<T>(selector)!;
  pixelHeading(get('h1'), options.glyphs);
  pixelHeading(get('#lab-algorithms'), options.glyphs);
  const presets = [get('#lab-world1'), get('#lab-world2'), get('#lab-unsat'), get('#lab-custom')];
  const customForm = get<HTMLFormElement>('form');
  const input = get<HTMLTextAreaElement>('#lab-text');
  const variables = get('#lab-inputs');
  const circuit = get('#lab-circuit');

  let source: number;
  let formula: Formula;
  let values: Truth[];
  let results: ReturnType<typeof compare>;
  let solutionIndex = 0;

  function renderDecision() {
    const { clauses, state, satisfied } = describeAssignment(formula, values);
    values.forEach((value, index) => {
      get<HTMLSelectElement>(`#lab-x${index}`).value = symbol(value);
    });
    get('#lab-state').textContent = `${state} · ${satisfied}/${clauses.length} cláusulas satisfechas`;
    circuit.innerHTML = formula.clauses.map((clause, i) => {
      const literals = clause.map(literal => {
        const value = evaluateLiteral(literal, values);
        return `<span data-val="${symbol(value)}">${literal.negated ? '¬' : ''}${variableLabel(literal.variable)} ${symbol(value)}</span>`;
      });
      const reason = clauses[i] === null ? 'Pendiente' : clauses[i] ? 'Satisfecha' : '3 falsos';
      return `<div class="lab-wire"><b>C${i + 1}</b>${literals.join('<i>∨</i>')}<i>→</i>
        <strong data-val="${symbol(clauses[i])}">${reason}</strong></div>`;
    }).join('');
  }

  function displayWitness(offset: number) {
    const { solutions } = results[0];
    get('#lab-witness').hidden = solutions.length === 0;
    if (!solutions.length) return;
    solutionIndex = (solutionIndex + offset + solutions.length) % solutions.length;
    const text = solutions[solutionIndex].map(symbol).join(' · ');
    get('#lab-solution').textContent = `${solutionIndex + 1}/${solutions.length}   (${text})`;
    get('#lab-next').hidden = get('#lab-prev').hidden = solutions.length === 1;
  }

  function run() {
    results = compare(formula);
    const { status, solutions } = results[0];
    const verdict = status === 'indeterminate' ? 'Indeterminado' : status.toUpperCase();
    get('#lab-results').innerHTML = `
      <strong class="lab-verdict">${verdict} · ${solutions.length} soluciones</strong>
      <div class="lab-scroll"><table>
        <thead><tr><th>Método</th><th>Operaciones</th><th>Asignaciones</th><th>ms</th></tr></thead>
        <tbody>${results.map(({ algorithm, metrics }) => `
          <tr><th scope="row">${algorithms[algorithm]}</th>
          <td>${metrics.operations}</td><td>${metrics.assignmentsEvaluated}</td><td>${metrics.elapsedMs.toFixed(4)}</td></tr>`).join('')}
        </tbody>
      </table></div>
      <h3>Operaciones</h3>
      ${showBars(results.map(({ algorithm, metrics }) => ({ name: algorithms[algorithm], count: metrics.operations })))}`;
    solutionIndex = 0;
    displayWitness(0);
  }

  function load(index: number, selected: Formula) {
    source = index;
    formula = selected;
    customForm.hidden = true;
    presets.forEach((button, i) => button.setAttribute('aria-pressed', String(i === index)));
    get('#lab-play').hidden = !presentation || index > 1;
    get('#lab-restore').hidden = current?.index !== index;
    get('#lab-source').textContent = worlds[index];
    pixelHeading(get('#lab-source'), options.glyphs);
    get('#lab-meta').textContent = `${formula.variableCount} variables · ${formula.clauses.length} cláusulas · ${2 ** formula.variableCount} asignaciones`;
    values = current?.index === index ? [...current.values] : Array<Truth>(formula.variableCount).fill(null);
    variables.innerHTML = values.map((_, i) => `
      <label>${variableLabel(i)}<select id="lab-x${i}">
        <option>?</option><option>V</option><option>F</option></select></label>`).join('');
    renderDecision();
    run();
  }

  variables.onchange = () => {
    values = Array.from(variables.querySelectorAll('select'), select =>
      select.value === '?' ? null : select.value === 'V');
    renderDecision();
  };
  get('#lab-reset').onclick = () => {
    values.fill(null);
    renderDecision();
  };
  get('#lab-restore').onclick = () => {
    if (current?.index !== source) return;
    values = [...current.values];
    renderDecision();
  };
  get('#lab-play').onclick = () => {
    if (source === 0 || source === 1) options.play(source);
  };
  presets[0].onclick = () => load(0, formulas[0]);
  presets[1].onclick = () => load(1, formulas[1]);
  presets[2].onclick = () => load(2, contradiction);
  presets[3].onclick = () => {
    input.value = formulaText(formula);
    get('[role=alert]').textContent = '';
    customForm.hidden = false;
    input.focus();
  };
  get('#lab-cancel').onclick = () => { customForm.hidden = true; };
  customForm.onsubmit = event => {
    event.preventDefault();
    try {
      load(3, parseFormula(input.value));
    } catch (error) {
      get('[role=alert]').textContent = error instanceof Error ? error.message : 'Fórmula inválida.';
    }
  };
  get('#lab-prev').onclick = () => displayWitness(-1);
  get('#lab-next').onclick = () => displayWitness(1);
  get('#lab-apply').onclick = () => {
    values = [...results[0].solutions[solutionIndex]];
    renderDecision();
  };
  get('#lab-close').onclick = options.close;
  get('#lab-run').onclick = run;
  get('#lab-export').onclick = () => {
    const payload = { source: worlds[source], formula, values, decision: describeAssignment(formula, values), results };
    const url = URL.createObjectURL(new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' }));
    const link = document.createElement('a');
    link.href = url;
    link.download = '3-sat-resultados.json';
    link.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  };
  const initial = current?.index ?? 0;
  load(initial, formulas[initial]);
  get('#lab-close').focus();
  return () => view.remove();
}
