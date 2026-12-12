import { createServer } from 'node:http';
import { createReadStream } from 'node:fs';
import { stat } from 'node:fs/promises';
import { dirname, resolve, relative, isAbsolute, extname, sep } from 'node:path';
import { fileURLToPath } from 'node:url';
import { spawn } from 'node:child_process';
import { networkInterfaces } from 'node:os';

const root=dirname(fileURLToPath(import.meta.url));
const args=new Set(process.argv.slice(2));
const host=args.has('--lan')?'0.0.0.0':'127.0.0.1';
const port=Number(process.env.DEWDROP_PORT||8765);
const mime={
  '.mp3':'audio/mpeg','.wav':'audio/wav','.json':'application/json',
  '.html':'text/html; charset=utf-8','.js':'text/javascript; charset=utf-8',
  '.css':'text/css; charset=utf-8','.png':'image/png','.webp':'image/webp','.gif':'image/gif','.svg':'image/svg+xml'
};
const server=createServer(async(req,res)=>{
  try{
    if(req.method!=='GET'&&req.method!=='HEAD'){res.writeHead(405).end();return;}
    const path=decodeURIComponent(new URL(req.url,'http://127.0.0.1').pathname);
    const file=path==='/'?resolve(root,'index.html'):resolve(root,'.'+path);
    const inside=relative(root,file);
    const type=mime[extname(file)];
    if(!inside || inside==='..'||inside.startsWith('..'+sep)||isAbsolute(inside)||!type){
      res.writeHead(404).end('File not found');return;
    }
    const entry=await stat(file);
    if(!entry.isFile()){res.writeHead(404).end('File not found');return;}
    res.writeHead(200,{'Content-Type':type,'Content-Length':entry.size,'Cache-Control':'no-cache','X-Content-Type-Options':'nosniff'});
    if(req.method==='HEAD'){res.end();return;}
    const stream=createReadStream(file);
    stream.on('error',()=>res.destroy());stream.pipe(res);
  }catch{if(!res.headersSent)res.writeHead(404);res.end('File not found');}
});
server.once('error',error=>{console.error(error.message);process.exitCode=1;});
server.listen(port,host,()=>{
  const address='http://127.0.0.1:'+port+'/';
  console.log('Dewdrop Wild  '+address);
  if(args.has('--lan')) for(const group of Object.values(networkInterfaces())){
    for(const item of group||[]) if(!item.internal&&item.family==='IPv4')console.log('Wi-Fi  http://'+item.address+':'+port+'/');
  }
  if(args.has('--open')&&process.platform==='win32'){
    const opener=spawn('explorer.exe',[address],{stdio:'ignore',detached:true,windowsHide:true});
    opener.on('error',()=>{});opener.unref();
  }
});
