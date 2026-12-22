// node render.cjs            -> all chunks, 4 at a time -> build/silent.mp4
// node render.cjs 3,4        -> re-render only those chunks, then reassemble
const {spawn,execFileSync}=require('child_process'),fs=require('fs'),path=require('path');const shot=require('./shot.cjs');
const FPS=30,END=86,N=16,B=path.join(__dirname,'build'),T=Math.round(END*FPS);
const span=i=>[Math.round(T*i/N),Math.round(T*(i+1)/N)],part=i=>path.join(B,`part_${String(i).padStart(2,'0')}.mp4`);
async function chunk(i){const[a,b]=span(i),t0=Date.now();const ff=spawn('ffmpeg',['-v','error','-y','-f','image2pipe','-c:v','mjpeg','-framerate',FPS,'-i','-','-c:v','libx264','-preset','veryfast','-crf','14','-pix_fmt','yuv420p','-g',FPS,part(i)],{stdio:['pipe','inherit','inherit']});
  await shot('film.html',1920,1080,async p=>{for(let f=a;f<b;f++){await p.evaluate(t=>renderAt(t),f/FPS);const d=await p.screenshot({type:'jpeg',quality:96});if(!ff.stdin.write(d))await new Promise(r=>ff.stdin.once('drain',r))}});
  ff.stdin.end();await new Promise(r=>ff.on('close',r));console.log(`chunk ${i} ${b-a}f ${((Date.now()-t0)/1000).toFixed(0)}s`)}
(async()=>{fs.mkdirSync(B,{recursive:true});const q=(process.argv[2]?process.argv[2].split(',').map(Number):[...Array(N).keys()]);await Promise.all([0,1,2,3].map(async()=>{while(q.length)await chunk(q.shift())}));
  fs.writeFileSync(path.join(B,'parts.txt'),[...Array(N).keys()].map(i=>`file '${part(i)}'`).join('\n'));execFileSync('ffmpeg',['-v','error','-y','-f','concat','-safe','0','-i',path.join(B,'parts.txt'),'-c','copy',path.join(B,'silent.mp4')]);console.log('silent.mp4 ready')})()
