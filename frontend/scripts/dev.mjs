// Vite middleware mode avoids enumerating OS network interfaces to print
// server URLs, which is unsupported in some restricted development containers.
import { createServer } from 'vite';
import { createServer as createHttpServer } from 'node:http';
const args = process.argv.slice(2);
const value = (flag, fallback) => args.includes(flag) ? args[args.indexOf(flag)+1] : fallback;
const host = value('--host', '0.0.0.0');
const port = Number(value('--port', '4173'));
if(!Number.isInteger(port)||port<1||port>65535) throw new Error('Invalid port');
const vite = await createServer({server:{middlewareMode:true,hmr:false},appType:'spa'});
const server = createHttpServer(vite.middlewares);
server.listen(port,host,()=>console.log('DTZ prototype ready on port '+port));
server.on('error',err=>{console.error(err.message);process.exitCode=1;void vite.close()});
