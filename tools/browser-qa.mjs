import { spawn } from 'node:child_process';
import { createServer } from 'node:http';
import { readFile, writeFile, mkdir } from 'node:fs/promises';
import { route } from '../tests/routes.ts';
import { replay } from '../tests/browser-run.mjs';
import { extname } from 'node:path';

const output = new URL('../docs/capturas/',import.meta.url);
await mkdir(output,{recursive:true});
const names = new Set(['inicio-1','variables','centro-1','clausulas','castillo','inicio-2','plataformas','subsuelo','salida','final-2','menu','laboratorio','exposicion']);
const routes = JSON.stringify([route(0),route(1)]);
const script = `
const report = data => fetch('/result',{method:'POST',body:JSON.stringify(data)});
const capture = (name,canvas) => canvas.toBlob(blob=>fetch('/capture/'+name,{method:'POST',body:blob}));
window.addEventListener('error',event=>report({error:event.message}));
window.addEventListener('unhandledrejection',event=>report({error:String(event.reason)}));
const previous = console.error;
console.error=(...args)=>{report({error:args.join(' ')});previous(...args)};
function ready(){
  if(document.querySelector('#game').dataset.state!=='menu') return requestAnimationFrame(ready);
  const launch=document.createElement('button');
  launch.textContent='QA · Reproducir ambos mundos';
  launch.style='position:fixed;bottom:0;left:0;z-index:10;padding:10px';
  document.body.append(launch);
  launch.onclick=()=>{
    launch.remove();
    report({viewport:[innerWidth,innerHeight]});
    (${replay.toString()})(${routes},capture,report);
  };
  if(location.hash==='#campaign') launch.click();
}
requestAnimationFrame(ready);
`;
let url;
const types={'.js':'text/javascript','.css':'text/css','.json':'application/json','.txt':'text/plain','.png':'image/png'};
const server=createServer(async(req,res)=>{
  try {
    const path=req.url;
    if(req.method==='POST') {
      if(req.headers.origin!==url || Number(req.headers['content-length'])>1500000) return res.writeHead(403).end();
      const chunks=[];
      let bytes=0;
      for await(const part of req) {
        bytes+=part.length;
        if(bytes>1500000) return res.writeHead(413).end();
        chunks.push(part);
      }
      const data=Buffer.concat(chunks);
      const name=path.slice('/capture/'.length);
      if(path==='/result') console.log('Resultado',JSON.parse(data.toString()));
      else if(path.startsWith('/capture/')&&names.has(name)&&data.readUInt32BE(0)===0x89504e47) {
        await writeFile(new URL(name+'.png',output),data);
        console.log('Captura',name);
      } else return res.writeHead(400).end();
      return res.writeHead(204).end();
    }
    res.setHeader('Cache-Control','no-store');
    if(path==='/') {
      const source=await readFile('dist/index.html','utf8');
      res.setHeader('Content-Type','text/html; charset=utf-8');
      return res.end(source.replace('</body>','<script>'+script+'</script></body>'));
    }
    if(!/^\/assets\/(?:[\w-]+\/)*[\w-]+\.(?:css|js|png|json)$/.test(path)) return res.writeHead(404).end();
    res.setHeader('Content-Type',types[extname(path)]);
    res.end(await readFile('dist'+path));
  } catch (err) {
    console.error(err.message);
    res.writeHead(400).end();
  }
});
server.listen(0,'127.0.0.1',()=>{
  url = 'http://127.0.0.1:'+server.address().port;
  console.log('Verificación de campaña en '+url);
  if (process.argv.includes('--open') && process.platform==='win32') {
    spawn('explorer.exe',[url+'/#campaign'],{windowsHide:true}).on('error',()=>console.log('Abre la dirección local.'));
  }
});
