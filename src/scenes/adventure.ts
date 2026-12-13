import Phaser from 'phaser';
import { Campaign } from '../game/campaign.ts';
import { formulas } from '../world/index.ts';
import { Sound } from '../core/sound.ts';
import { Pixels, cream, gold, ink, mint } from '../ui/pixels.ts';
import { renderWorld, hud, formulaPanel } from '../ui/render-world.ts';
import { menuTop, renderMenu, worldNames, type Page, type Action } from '../ui/menu.ts';
import { openLab } from '../lab/index.ts';

import { resources } from '../core/art.ts';
const controls = new Set(['ArrowLeft','ArrowRight','ArrowUp','ArrowDown','KeyA','KeyD','KeyS',
  'ShiftLeft','ShiftRight','Space','KeyZ','KeyX','KeyR','KeyM','KeyF','KeyP','Tab','Escape','Enter']);
const tick = 1000/60;
const container = document.getElementById('game')!;
const choices = document.getElementById('choices')!;
const study = document.getElementById('study')!;
const loading = document.getElementById('loading')!;
type State = Page|'intro'|'play'|'lost'|'cleared';

export class Adventure extends Phaser.Scene {
  private pixels!: Pixels;
  private mixer!: Sound;
  private buffer!: Phaser.Textures.CanvasTexture;
  private state:State = 'menu';
  private campaign = new Campaign(0);
  private get world() { return this.campaign.world; }
  private actions:Action[] = [];
  private selected = 0;
  private held = new Set<string>();
  private disposeLab?:()=>void;
  private showFormula = false;
  private frame = 0;
  private accumulator = 0;
  private best = 0;
  private cameraX = 0;
  private failed = false;

  preload() {
    this.load.setBaseURL(import.meta.env.BASE_URL);
    this.load.on('loaderror',(file:Phaser.Loader.File)=>{
      this.failed = true;
      loading.textContent = 'Error al cargar '+file.key+'. Revisa los recursos y vuelve a abrir el juego.';
    });
    for (const [name,path] of Object.entries(resources)) this.load.image(name,'assets/'+path+'.png');
    this.load.json('menu','assets/ui/menu.json');
    this.load.json('font','assets/fonts/terminal.json');
    this.load.json('score','assets/audio/score.json');
  }

  create() {
    if (this.failed) return;
    this.buffer = this.textures.createCanvas('display',400,224)!;
    this.add.image(0,0,'display').setOrigin(0,0);
    const ctx = this.buffer.context;
    ctx.imageSmoothingEnabled = false;
    const images = Object.fromEntries(Object.keys(resources).map(key=>[key,this.textures.get(key).getSourceImage() as HTMLImageElement]));
    this.pixels = new Pixels(ctx, images, this.cache.json.get('font'));
    this.mixer = new Sound(this.cache.json.get('score'));
    try {
      const saved = JSON.parse(localStorage.getItem('sat3-options') ?? '{}');
      this.mixer.volume = [0,.2,.4,.6,.8,1].includes(saved.volume)?saved.volume:.4;
      this.mixer.muted = saved.muted === true;
      if (Number.isSafeInteger(saved.best)) this.best = saved.best;
    } catch { /* Los ajustes son opcionales en navegación privada. */ }
    const listeners = new AbortController();
    const signal = listeners.signal;
    window.addEventListener('keydown',event=>this.press(event),{signal});
    window.addEventListener('keyup',event=>this.held.delete(event.code),{signal});
    window.addEventListener('blur',()=>{
      this.held.clear();
      if(this.state==='play' && !this.disposeLab) this.menu('paused');
    },{signal});
    window.addEventListener('resize',()=>this.layout(),{signal});
    this.events.once('shutdown',()=>{ listeners.abort(); this.mixer.stop(); this.disposeLab?.(); });
    this.game.canvas.setAttribute('aria-label','Aventura de lógica 3-SAT');
    this.menu('menu');
    this.layout();
    loading.hidden = true;
  }

  private layout() {
    const scale = Math.min(innerWidth/400,innerHeight/224);
    const snapped = scale>=1 && Math.floor(scale)/scale>=.85 ? Math.floor(scale) : scale;
    container.style.width = 400*snapped+'px';
    const bounds = container.getBoundingClientRect();
    Object.assign(choices.style,{ left:bounds.left+'px',top:bounds.top+'px',width:bounds.width+'px',height:bounds.height+'px' });
  }

  private save() {
    this.mixer.adjust();
    const {volume,muted} = this.mixer;
    try { localStorage.setItem('sat3-options',JSON.stringify({volume,muted,best:this.best})); }
    catch { /* La sesión funciona sin almacenamiento persistente. */ }
  }

  private fullscreen() {
    const stage = document.getElementById('stage')!;
    const operation = document.fullscreenElement ? document.exitFullscreen() : stage.requestFullscreen?.();
    void operation?.catch(()=>{ this.menu('settings'); });
  }

  private toggleMute() {
    this.mixer.muted = !this.mixer.muted;
    this.save();
    if(this.state==='settings') this.menu('settings',1);
  }

  private menu(page:Page,selected = 0) {
    this.mixer.stop();
    this.held.clear();
    this.state = page;
    if(page==='paused') this.campaign.pause();
    this.selected = selected;
    const back:Action = ['VOLVER',()=>this.menu('menu')];
    const labels: string[] = this.cache.json.get('menu');
    const menus:Record<Page,Action[]> = {
      menu:[
        [labels[0],()=>this.start(0)],
        [labels[1],()=>this.menu('select')],
        [labels[2],()=>this.menu('help')],
        [labels[3],()=>this.study(false)],
        [labels[4],()=>this.study(true)],
        [labels[5],()=>this.menu('settings')],
        [labels[6],()=>this.menu('credits')],
      ],
      select:[['1-1  '+worldNames[0],()=>this.start(0)],['1-2  '+worldNames[1],()=>this.start(1)],back],
      settings:[
        ['VOLUMEN '+Math.round(this.mixer.volume*100)+'%',()=>{
          this.mixer.volume = (Math.round(this.mixer.volume*5)+1)%6/5;
          this.save(); this.menu('settings'); this.mixer.play('select');
        }],
        ['SONIDO '+(this.mixer.muted?'OFF':'ON'),()=>this.toggleMute()],
        ['PANTALLA COMPLETA',()=>this.fullscreen()],back,
      ],
      paused:[['CONTINUAR',()=>this.change('play')],['REINTENTAR',()=>this.retry()],
        ['MODO EXPOSICION',()=>this.study(true)],['MENU PRINCIPAL',back[1]]],
      over:[['NUEVA PARTIDA',()=>this.start(this.world.index)],['MENU PRINCIPAL',back[1]]],
      finished:[['VOLVER A JUGAR',()=>this.start(0)],['MENU PRINCIPAL',back[1]]],
      credits:[back],help:[back],
    };
    this.actions = menus[page];
    const top = menuTop(page,this.actions.length);
    choices.replaceChildren(...this.actions.map(([text,action],index)=>{
      const button = document.createElement('button');
      button.type = 'button';
      button.textContent = text;
      button.style.left = page==='menu'?'31%':'21%';
      button.style.width = page==='menu'?'38%':'58%';
      button.style.top = (top+index*15-2)/224*100+'%';
      button.style.height = 14/224*100+'%';
      button.onpointermove = button.onfocus = ()=>{ this.selected = index; };
      button.onclick = ()=>{ this.mixer.unlock(); action(); };
      return button;
    }));
  }

  private study(presentation:boolean) {
    const active = this.state==='play'||this.state==='paused';
    if (this.state==='play') this.menu('paused');
    this.held.clear();
    choices.hidden = true;
    study.hidden = false;
    this.disposeLab = openLab(study,{
      presentation, formulas, glyphs:this.cache.json.get('font'), close:()=>this.closeStudy(),
      current:active ? {index:this.world.index,values:[...this.world.values]} : undefined,
      play:index=>{ this.closeStudy(); this.start(index); },
    });
  }

  private closeStudy() {
    this.disposeLab?.();
    this.disposeLab = undefined;
    study.hidden = true;
    choices.hidden = false;
  }

  private press(event:KeyboardEvent) {
    if(this.disposeLab) {
      if (event.code==='Escape') this.closeStudy();
      return;
    }
    const code = event.code;
    if (!controls.has(code) || event.ctrlKey || event.altKey || event.metaKey) return;
    if (code==='Tab' && this.actions.length) return;
    event.preventDefault();
    if(event.repeat) return;
    this.mixer.unlock();
    this.held.add(code);
    if (code==='KeyM') return this.toggleMute();
    if (code==='KeyF') return this.fullscreen();
    if (code==='KeyR' && ['play','paused'].includes(this.state)) return this.retry();
    if (code==='KeyP' && ['play','paused','menu'].includes(this.state)) return this.study(true);
    if (this.actions.length) {
      if (code==='Escape') {
        if (this.state==='paused') this.change('play');
        else this.menu('menu');
      } else if (code==='Enter'||code==='Space') this.actions[this.selected][1]();
      else if (code==='ArrowDown'||code==='ArrowUp') {
        this.selected=(this.selected+(code==='ArrowDown'?1:-1)+this.actions.length)%this.actions.length;
        this.mixer.play('select');
      }
      return;
    }
    if (code==='Escape' && this.state==='play') this.menu('paused');
    if (code==='Tab' && this.state==='play') this.showFormula = !this.showFormula;
  }

  private change(state:State) {
    this.actions = [];
    choices.replaceChildren();
    this.held.clear();
    this.state = state;
    if(state==='play') this.campaign.resume();
    if(state==='intro') { this.cameraX=0; this.showFormula=false; }
    this.mixer.stop();
  }

  private start(index:0|1) {
    this.campaign = new Campaign(index);
    this.change('intro');
  }

  private retry() {
    this.campaign.retry();
    this.change(this.campaign.phase);
  }

  private advance() {
    this.frame++;
    if(this.actions.length) return;
    const w = this.world;
    if (this.state==='play') {
      window.dispatchEvent(new CustomEvent('sat3:step',{detail:{index:w.index, frame:w.frame}}));
    }
    const down = (...keys:string[])=>keys.some(key=>this.held.has(key));
    this.campaign.step({left:down('KeyA','ArrowLeft'),right:down('KeyD','ArrowRight'),
      jump:down('Space','KeyZ','ArrowUp'),down:down('KeyS','ArrowDown'),run:down('KeyX','ShiftLeft','ShiftRight')});
    this.cameraX = Math.round(Math.max(0,Math.min(w.width-400,w.player.x-145)));
    const phase = this.campaign.phase;
    if(phase===this.state) {
      if(phase==='play') for(const name of new Set(w.sounds)) this.mixer.play(name);
      return;
    }
    if(phase==='finished'||phase==='over') this.menu(phase);
    else this.change(phase);
    if(phase==='cleared') {
      this.best=Math.max(this.best,this.campaign.score);
      this.save();
      this.mixer.play('win');
    } else if(phase==='lost') this.mixer.play('death');
    else if(phase==='over') this.mixer.play('over');
  }

  update(_time:number,delta:number) {
    if (!this.pixels || this.disposeLab) return;
    const p = this.pixels;
    const w = this.world;
    this.accumulator+=Math.min(delta,100);
    while(this.accumulator>=tick) {
      this.accumulator-=tick;
      this.advance();
    }
    if(w!==this.world) return;
    container.dataset.state=this.state;
    container.dataset.world=String(w.index+1);
    container.dataset.frame=String(w.frame);
    container.dataset.x=String(Math.round(w.player.x));
    container.dataset.values=w.values.map(v=>v===null?'-':v?'V':'F').join('');
    container.dataset.gates=String(w.passed);
    const playing = ['play','paused','lost','cleared'].includes(this.state);
    if (playing) {
      if (this.state==='play') this.mixer.music(w.index);
      renderWorld(p,w,this.cameraX,this.state==='cleared'?this.frame:w.frame);
      hud(p,w,this.campaign.lives,this.campaign.score,this.campaign.coins,this.campaign.time,this.mixer.muted);
      if (this.showFormula && this.state==='play') formulaPanel(p,w);
      if (this.state==='lost'||this.state==='cleared') {
        p.panel(94,59,212,32);
        p.text(this.state==='lost'?'VIDA PERDIDA':'META SUPERADA',200,68,gold,2);
      }
    } else if(this.state!=='menu') {
      p.landscape('day',0,this.frame);
    }
    if(this.state==='intro') {
      p.rect(0,0,400,224,ink);
      p.text('WORLD 1-'+(w.index+1),200,70,gold,2);
      p.text(worldNames[w.index],200,97,cream);
      p.sprite('fox',0,173,114,24);
      p.text('X '+this.campaign.lives,214,124,cream);
      p.text('ARRIBA V   ·   ABAJO F',200,160,mint);
    } else if(this.actions.length) {
      renderMenu(p,this.state as Page,this.actions,this.selected,this.frame,this.campaign.score,this.best);
    }
  }
}
