export const ink = '#171633';
export const cream = '#fff9da';
export const gold = '#ffe16a';
export const mint = '#7effb4';
export const red = '#ff8b72';

export class Pixels {
  readonly ctx: CanvasRenderingContext2D;
  readonly images: Record<string, HTMLImageElement>;
  private readonly glyphs: Record<string,string>;

  constructor(ctx: CanvasRenderingContext2D, images: Record<string, HTMLImageElement>, glyphs: Record<string,string>) {
    this.ctx = ctx;
    this.images = images;
    this.glyphs = glyphs;
  }

  rect(x:number, y:number, w:number, h:number, color:string) {
    this.ctx.fillStyle = color;
    this.ctx.fillRect(Math.round(x), Math.round(y), w, h);
  }

  panel(x:number,y:number,w:number,h:number, edge = '#fff0bc') {
    this.rect(x+2,y,w-4,h,ink);
    this.rect(x,y+2,w,h-4,ink);
    this.rect(x+2,y+2,w-4,h-4,edge);
    this.rect(x+3,y+3,w-6,h-6,ink);
  }

  sprite(name:string, frame:number, x:number, y:number, size=16, flip=false, scale=1) {
    const ctx = this.ctx;
    const width = Math.round(size*scale);
    if (flip) {
      ctx.save();
      ctx.translate(Math.round(x)+width,0);
      ctx.scale(-1,1);
    }
    ctx.drawImage(this.images[name],frame*size,0,size,size,flip ? 0 : Math.round(x),Math.round(y),width,width);
    if (flip) ctx.restore();
  }

  text(text:string, x:number, y:number, color=cream, scale=1, centered=true, shadow=true) {
    const value = text.toUpperCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'');
    const left = Math.round(centered ? x - (value.length*6-1)*scale/2 : x);
    if (shadow) this.text(value,left,y+scale,ink,scale,false,false);
    for (let i=0;i<value.length;i++) {
      const rows = this.glyphs[value[i]] ?? this.glyphs['?'];
      for(let row=0;row<7;row++) {
        const bits = parseInt(rows.slice(row*2,row*2+2),16);
        for(let col=0;col<5;col++) {
          if (bits & (16 >> col)) this.rect(left+(i*6+col)*scale,y+row*scale,scale,scale,color);
        }
      }
    }
  }

  landscape(theme:string, offset:number, frame:number) {
    for (const layer of [theme,theme+'-near']) {
      const foreground = layer.endsWith('near');
      const shift = Math.round(offset*(foreground ? .56 : .18) + (foreground ? 0 : frame/32)) % 800;
      this.ctx.drawImage(this.images[layer],-shift,0);
      if (shift>400) this.ctx.drawImage(this.images[layer],800-shift,0);
    }
  }
}
