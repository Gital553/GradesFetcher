// node stills.cjs 1.5 6 9.2   -> build/stills.jpg, a labelled-by-order contact sheet (left to right, top to bottom)
const{TL,open}=require('./browser.cjs'),{execFileSync}=require('child_process'),path=require('path'),fs=require('fs');
(async()=>{const tl=TL(),D=path.join(__dirname,'build','stills');fs.rmSync(D,{recursive:true,force:true});fs.mkdirSync(D,{recursive:true});
  const T=process.argv.slice(2).map(Number);if(!T.length)for(const[,a,b]of tl.cuts)T.push(a+(b-a)*.35,a+(b-a)*.8);
  await open(async p=>{for(const[i,t]of T.entries()){await p.evaluate(t=>renderAt(t),t);await p.screenshot({path:path.join(D,String(i).padStart(3,'0')+'.jpg'),type:'jpeg',quality:92})}});
  const out=path.join(__dirname,'build','stills.jpg');execFileSync('ffmpeg',['-v','error','-y','-i',path.join(D,'%03d.jpg'),'-vf',`scale=800:-1,tile=2x${Math.ceil(T.length/2)}`,'-frames:v','1',out]);console.log(out,T.map(t=>t.toFixed(1)).join(' '))})().catch(e=>{console.error(e.message);process.exit(1)})
