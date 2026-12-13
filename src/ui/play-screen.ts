import type { GameSession } from '../game/session.ts';
import { tutorialFormula } from '../levels/training.ts';
import { clauseLabel, valueLabel, variableLabel } from '../utils/labels.ts';

type SessionSnapshot = ReturnType<GameSession['snapshot']>;
type Overlay = 'menu' | 'paused' | 'won' | 'playing';

export function createPlayScreen() {
  function get<T extends HTMLElement = HTMLElement>(id: string): T {
    const element = document.getElementById(id);
    if (!element) throw new Error(`Falta el elemento ${id}.`);
    return element as T;
  }

  const overlay = get('overlay');
  const title = get('overlay-title');
  const subtitle = get('overlay-copy');
  const primary = get<HTMLButtonElement>('primary-action');
  const reset = get<HTMLButtonElement>('restart');
  const pause = get<HTMLButtonElement>('pause');
  const cue = get('cue');
  const message = get('round-message');
  const variables = Array.from({ length: tutorialFormula.variableCount }, (_, index) => {
    const item = document.createElement('li');
    const label = document.createElement('span');
    label.className = 'variable-label';
    label.textContent = variableLabel(index);
    const value = document.createElement('span');
    value.className = 'value';
    value.dataset.testid = `variable-${index + 1}`;
    item.append(label, value);
    get('variables').append(item);
    return value;
  });
  const clauses = tutorialFormula.clauses.map((clause, index) => {
    const item = document.createElement('li');
    const expression = document.createElement('code');
    expression.textContent = `(${clauseLabel(clause)})`;
    const value = document.createElement('span');
    value.dataset.testid = `clause-${index + 1}`;
    item.append(expression, value);
    get('clauses').append(item);
    return value;
  });
  const overlayContent = {
    menu: ['3-SAT CHALLENGE', 'Ajusta tres terminales y lleva una asignación válida hasta la salida.', 'Iniciar prueba'],
    paused: ['En pausa', 'La partida se reanuda cuando quieras.', 'Continuar'],
    won: ['Fórmula resuelta', 'Las dos cláusulas se cumplen y la salida está desbloqueada.', 'Jugar de nuevo'],
  } as const;

  return {
    primary, reset, pause,
    setCue(text: string) {
      if (cue.textContent !== text) cue.textContent = text;
    },
    setMessage(text: string) {
      if (message.textContent !== text) message.textContent = text;
    },
    render(snapshot: SessionSnapshot) {
      for (const [index, value] of snapshot.values.entries()) {
        variables[index].textContent = valueLabel(value);
        variables[index].dataset.state = String(value);
      }
      for (const [index, value] of snapshot.clauses.entries()) {
        clauses[index].textContent = value === null ? 'Pendiente' : value ? 'Satisfecha' : 'Falsa';
        clauses[index].dataset.state = String(value);
      }
      get('clause-count').textContent = `${snapshot.clauses.filter(value => value === true).length} / ${clauses.length}`;
    },
    setOverlay(mode: Overlay) {
      overlay.hidden = mode === 'playing';
      reset.disabled = mode === 'menu';
      pause.disabled = mode !== 'playing';
      if (mode !== 'playing') {
        const [heading, text, action] = overlayContent[mode];
        title.textContent = heading;
        subtitle.textContent = text;
        primary.textContent = action;
      }
    },
  };
}

export type PlayScreen = ReturnType<typeof createPlayScreen>;
