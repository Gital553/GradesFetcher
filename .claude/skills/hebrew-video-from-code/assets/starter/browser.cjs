// Opens film.html in headless Chromium with software WebGL. Shared by stills.cjs and render.cjs.
const fs=require('fs'),path=require('path');
const load=()=>{for(const p of['playwright','/opt/node-tools/node_modules/playwright'])try{return require(p)}catch{}throw Error('Playwright not found: npm i playwright && npx playwright install chromium')};
exports.TL=()=>{const t=JSON.parse(fs.readFileSync(path.join(__dirname,'timeline.json'),'utf8')),B=path.join(__dirname,'build');fs.mkdirSync(B,{recursive:true});const f=path.join(B,'timeline.js'),s='window.TL='+JSON.stringify(t);if(!fs.existsSync(f)||fs.readFileSync(f,'utf8')!==s)fs.writeFileSync(f,s);return t};
exports.open=async fn=>{const b=await load().chromium.launch({args:['--allow-file-access-from-files','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
  try{const p=await b.newPage({viewport:{width:1920,height:1080}});let bad;p.on('console',m=>{const s=m.text();if(!/ReadPixels|GL Driver/.test(s))console.log('>',s.slice(0,600))});p.on('pageerror',e=>{bad=e;console.log('ERR',e.message)});
    await p.goto('file://'+path.join(__dirname,'film.html'));await p.waitForFunction('window.ready',null,{timeout:60000}).catch(e=>{throw bad||e});return await fn(p)}finally{await b.close()}};
