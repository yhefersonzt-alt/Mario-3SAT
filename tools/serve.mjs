import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { extname } from 'node:path';
import { spawn } from 'node:child_process';

const pages = process.argv.includes('--pages');
const mount = pages ? '/Mario-3SAT/' : '/';
const root = new URL(pages ? '../dist-pages/' : '../dist/', import.meta.url);
const types = { '.html':'text/html; charset=utf-8', '.png':'image/png', '.json':'application/json', '.css':'text/css', '.js':'text/javascript', '.txt':'text/plain' };
const server = createServer(async (req,res)=>{
  const pathname = req.url.split('?')[0];
  if (!pathname.startsWith(mount)) {
    res.writeHead(404).end();
    return;
  }
  const file = '/' + pathname.slice(mount.length);
  if (file!=='/' && !/^\/(?:[\w-]+\/)*[\w.-]+\.(?:js|css|json|png|txt|html)$/.test(file)) {
    res.writeHead(404).end();
    return;
  }
  const path = file==='/'?'index.html':file.slice(1);
  try {
    const content = await readFile(new URL(path,root));
    res.writeHead(200,{'Content-Type':types[extname(path)],'Cache-Control':'no-store'});
    res.end(content);
  } catch {
    res.writeHead(404).end();
  }
});
server.on('error',error=>{
  if(error.code==='EADDRINUSE' && process.argv.includes('--open')) {
    console.log('Puerto habitual ocupado. Se abrirá una sesión local alternativa.');
    server.listen(0,'127.0.0.1');
    return;
  }
  console.error('No se pudo iniciar el servidor local.',error.message);
  process.exitCode=1;
});
const port=process.argv.includes('--test') ? 4173 : process.argv.includes('--open') ? 43107 : 0;
server.listen(port,'127.0.0.1',()=>{
  const url = 'http://127.0.0.1:'+server.address().port+mount;
  console.log('3-SAT Challenge en '+url);
  console.log('Conserva esta ventana abierta durante la partida. Ctrl+C para salir.');
  if (process.argv.includes('--open') && process.platform==='win32') {
    spawn('explorer.exe',[url],{windowsHide:true}).on('error',()=>console.log('Abre la dirección en tu navegador.'));
  }
});
