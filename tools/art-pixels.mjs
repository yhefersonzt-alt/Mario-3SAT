import { mkdirSync, writeFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { crc32, deflateSync } from 'node:zlib';

export function chunk(kind, data) {
  const result = Buffer.alloc(data.length + 12);
  result.writeUInt32BE(data.length);
  result.write(kind, 4);
  data.copy(result, 8);
  result.writeUInt32BE(crc32(result.subarray(4, -4)), data.length + 8);
  return result;
}

// Pixels are stored as RRGGBBAA, 0 is transparent.
export class Grid {
  constructor(w, h) {
    this.w = w;
    this.h = h;
    this.pixels = new Uint32Array(w * h);
  }

  dot(x, y, color) {
    if (x >= 0 && y >= 0 && x < this.w && y < this.h) {
      this.pixels[Math.floor(x) + this.w * Math.floor(y)] = color * 256 + 255;
    }
  }

  rect(x, y, w, h, color) {
    for (let j = 0; j < h; j++) {
      for (let i = 0; i < w; i++) this.dot(x + i, y + j, color);
    }
  }

  oval(x, y, w, h, color) {
    for (let j = -h; j <= h; j++) {
      const extent = Math.round(w * Math.sqrt(1 - (j / h) ** 2));
      this.rect(x - extent, y + j, 2 * extent + 1, 1, color);
    }
  }

  stamp(x, y, rows, palette) {
    for (const [j, row] of rows.entries()) {
      for (let i = 0; i < row.length; i++) {
        const key = row[i];
        if (key === '.') continue;
        if (!(key in palette)) throw Error('Missing color ' + key);
        this.dot(x + i, y + j, palette[key]);
      }
    }
  }

  paste(source, x, y, scale = 1) {
    for (let j = 0; j < source.h; j++) {
      for (let i = 0; i < source.w; i++) {
        const pixel = source.pixels[j * source.w + i];
        if (pixel) this.rect(x + i * scale, y + j * scale, scale, scale, pixel >>> 8);
      }
    }
  }

  save(path) {
    const header = Buffer.alloc(13);
    header.writeUInt32BE(this.w);
    header.writeUInt32BE(this.h, 4);
    header[8] = 8;
    header[9] = 6;
    const bytes = Buffer.alloc((this.w * 4 + 1) * this.h);
    for (let i = 0; i < this.pixels.length; i++) {
      bytes.writeUInt32BE(this.pixels[i], i * 4 + Math.floor(i / this.w) + 1);
    }
    mkdirSync(dirname(path), { recursive: true });
    writeFileSync(path, Buffer.concat([
      Buffer.from('89504e470d0a1a0a', 'hex'),
      chunk('IHDR', header), chunk('IDAT', deflateSync(bytes)), chunk('IEND', Buffer.alloc(0)),
    ]));
  }

  asset(name) {
    this.save(resolve('public/assets', name + '.png'));
  }
}

export function strip(name, size, count, draw) {
  const sheet = new Grid(size * count, size);
  for (let i = 0; i < count; i++) {
    const frame = new Grid(size, size);
    draw(frame, i);
    if (!frame.pixels.some(pixel => pixel)) throw Error('Empty frame ' + name + i);
    sheet.paste(frame, i * size, 0);
  }
  sheet.asset(name);
  return sheet;
}
