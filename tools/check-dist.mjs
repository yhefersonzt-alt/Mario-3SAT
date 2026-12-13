import { spawn } from 'node:child_process';
import { once } from 'node:events';
import { readFile, readdir } from 'node:fs/promises';
import assert from 'node:assert/strict';
const pages = process.argv.includes('--pages');
const directory = pages ? 'dist-pages' : 'dist';
const options = [pages ? '--pages' : ''].filter(Boolean);
const server=spawn(process.execPath,['tools/serve.mjs', ...options],{windowsHide:true,stdio:['ignore','pipe','inherit']});
try {
  const [message]=await once(server.stdout,'data',{signal:AbortSignal.timeout(10000)});
  const base=message.toString().match(/http:\/\/127\.0\.0\.1:\d+\/\S*/)[0];
  const files=await readdir(directory,{recursive:true,withFileTypes:true});
  let count=0;
  for (const file of files.filter(f=>f.isFile())) {
    const path=file.parentPath+'/'+file.name;
    const url=path.replaceAll('\\','/').slice(directory.length+1);
    const response=await fetch(base+(url==='index.html'?'':url));
    assert.equal(response.status,200,url);
    assert.ok(response.headers.get('content-type'),url);
    assert.deepEqual(Buffer.from(await response.arrayBuffer()),await readFile(path));
    count++;
  }
  assert.equal((await fetch(base+'package.json')).status,404);
  const entry = await (await fetch(base)).text();
  const links = [...entry.matchAll(/(?:src|href)="([^"]+\.(?:js|css))"/g)];
  assert.ok(links.length >= 2, 'Falta el código o la hoja de estilos en index.html');
  for (const [, link] of links) {
    const target = new URL(link, base);
    assert.ok(target.href.startsWith(base), target.href);
    assert.equal((await fetch(target)).status, 200, target.href);
  }
  console.log(count, 'archivos y enlaces de entrada verificados por HTTP local en', new URL(base).pathname);
} finally {
  server.kill();
}
