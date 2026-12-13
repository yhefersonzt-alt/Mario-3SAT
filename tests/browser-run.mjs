// Local QA only. Feed the keyboard adapter at fixed-step boundaries.
export function replay(routes, capture, report) {
  const game = document.querySelector('#game');
  const canvas = document.querySelector('#game canvas');
  const held = new Set();
  const keys = {left:'ArrowLeft',right:'ArrowRight',jump:'Space',run:'KeyX',down:'ArrowDown'};
  const frames = [
    {2:'inicio-1',185:'variables',540:'centro-1',702:'clausulas',1339:'castillo'},
    {2:'inicio-2',75:'plataformas',620:'subsuelo',1540:'salida',1650:'final-2'}
  ];
  let lastWorld = -1;
  let last = performance.now();
  let samples = 0;
  let measuring = false;
  const keyboard = (code, down) => {
    if (held.has(code)===down) return;
    if (down) held.add(code);
    else held.delete(code);
    window.dispatchEvent(new KeyboardEvent(down?'keydown':'keyup',{code,bubbles:true}));
  };
  const release = () => { for(const code of held) keyboard(code,false); };
  const track = event => {
    const {index,frame} = event.detail;
    if(lastWorld!==index) {
      release();
      lastWorld=index;
      measuring=true;
      last=performance.now();
      samples=0;
    }
    const input=routes[index][frame];
    if (!input) return;
    for (const [name,code] of Object.entries(keys)) keyboard(code,input[name]);
    const name = frames[index][frame];
    if(name) requestAnimationFrame(()=>capture(name,canvas));
  };
  function monitor() {
    if (game.dataset.state==='play' && measuring) samples++;
    if (game.dataset.state==='cleared' && measuring) {
      report({result:'cleared',level:lastWorld+1,renderFps:samples*1000/(performance.now()-last),...game.dataset});
      release();
      measuring=false;
    }
    if (game.dataset.state==='lost'||game.dataset.state==='finished') {
      window.removeEventListener('sat3:step',track);
      release();
      report({result:game.dataset.state,...game.dataset});
      return;
    }
    requestAnimationFrame(monitor);
  }
  window.addEventListener('sat3:step',track);
  capture('menu',canvas);
  document.querySelector('#choices button').click();
  monitor();
}
