// node render.cjs            all chunks, one browser per core -> build/silent.mp4
// node render.cjs 7.5-12,20  only the chunks touching those seconds, then reassemble
const{TL,open}=require('./browser.cjs'),{spawn,execFileSync}=require('child_process'),fs=require('fs'),path=require('path'),os=require('os');
const{fps,end}=TL(),B=path.join(__dirname,'build'),F=Math.round(fps*end),N=Math.max(Math.min(os.cpus().length,4),Math.round(end/5.4)),span=i=>[Math.round(F*i/N),Math.round(F*(i+1)/N)],part=i=>path.join(B,`part_${String(i).padStart(3,'0')}.mp4`);
async function chunk(i){const[a,b]=span(i),t0=Date.now(),tmp=part(i)+'.tmp.mp4',ff=spawn('ffmpeg',['-v','error','-y','-f','image2pipe','-c:v','mjpeg','-framerate',fps,'-i','-','-c:v','libx264','-preset','veryfast','-crf','14','-pix_fmt','yuv420p','-g',fps,tmp],{stdio:['pipe','inherit','inherit']});const done=new Promise((y,n)=>ff.on('close',c=>c?n(Error('ffmpeg '+c)):y()));
  await open(async p=>{for(let f=a;f<b;f++){await p.evaluate(t=>renderAt(t),f/fps);const d=await p.screenshot({type:'jpeg',quality:96});if(!ff.stdin.write(d))await new Promise(r=>ff.stdin.once('drain',r))}});
  ff.stdin.end();await done;fs.renameSync(tmp,part(i));console.log(`chunk ${i+1}/${N} ${(a/fps).toFixed(1)}-${(b/fps).toFixed(1)}s took ${((Date.now()-t0)/1000).toFixed(0)}s`)}
(async()=>{let q=[...Array(N).keys()];if(process.argv[2]){const R=process.argv[2].split(',').map(s=>s.split('-').map(Number));q=q.filter(i=>{const[a,b]=span(i);return R.some(([x,y=x])=>x*fps<b&&y*fps>=a)})}
  await Promise.all(Array.from({length:Math.min(os.cpus().length,4,q.length)},async()=>{while(q.length)await chunk(q.shift())}));
  const miss=[...Array(N).keys()].filter(i=>!fs.existsSync(part(i)));if(miss.length)throw Error('chunks never rendered: '+miss);
  const l=path.join(B,'parts.txt');fs.writeFileSync(l,[...Array(N).keys()].map(i=>`file '${part(i)}'`).join('\n'));execFileSync('ffmpeg',['-v','error','-y','-f','concat','-safe','0','-i',l,'-c','copy',path.join(B,'silent.mp4')]);console.log('build/silent.mp4 ready')})().catch(e=>{console.error(e.message);process.exit(1)})
