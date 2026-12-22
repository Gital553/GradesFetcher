// Timeline + nikud overlay. window.renderAt(seconds) draws one deterministic frame.
import * as K from './kit.js';window.KIT=K;const{T,cl,mix,ss,back,V}=K;
const{build}=await import('./scenes.js');const{RoomEnvironment}=await import('three/addons/environments/RoomEnvironment.js');
await document.fonts.load("100px 'Varela Round'",'אָ?');await document.fonts.ready;
const cv=document.getElementById('c'),ov=document.getElementById('ov');
const r=new T.WebGLRenderer({canvas:cv,antialias:true,preserveDrawingBuffer:true});r.shadowMap.enabled=true;r.shadowMap.type=T.PCFSoftShadowMap;r.toneMapping=T.ACESFilmicToneMapping;r.toneMappingExposure=1.08;
const env=new T.PMREMGenerator(r).fromScene(new RoomEnvironment(),.04).texture,W=build(env);
// film seconds. VO segments: [file in, file out, film start]
export const VO=[[.25,3.35,3.9],[4.15,5.95,8.5],[6.88,11.25,11.2],[12.25,17.35,17.9],[18.2,19.4,24.2],[20.28,21.75,30.3],[21.92,24.3,33.0],[25.15,30.45,40.3],[31.3,33.45,49.5],[34.2,38.75,55.9],[39.68,42.6,64.0],[42.8,45.3,68.1],[46.0,49.2,74.6],[49.75,51.4,79.2]];
const at=s=>{for(const[a,b,f]of VO)if(s>=a-.05&&s<=b+.05)return f+s-a;throw s};
export const CUT=[['title',0,8],['meet',8,17.6],['ask',17.6,29.6],['answer',29.6,40],['camel',40,49],['fish',49,55.2],['bear',55.2,63.2],['four',63.2,73.6],['end',73.6,86]];
export const END=86;const IRIS=[8,40,49,55.2,63.2,73.6];
const el=(c,h,p)=>{const e=document.createElement('div');e.className=c;e.innerHTML=h;Object.assign(e.style,p||{});ov.append(e);return e};
const words=a=>a.map(([w,s])=>`<span class=w data-t=${s==null?-1:at(s)}>${w}</span>`).join(' ');
const I=[];const item=(e,a,b,f)=>{I.push({e,a,b,f});return e};
const pop=(e,t,a,b,x='-50%')=>{const i=back(0,.5,t-a),o=ss(b-.3,b,t);e.style.opacity=Math.min(cl((t-a)/.16),1-o);e.style.transform=`translate(${x},${mix(60,0,i)+o*30}px) scale(${mix(.7,1,i)})`};
const card=(ws,a,b,c='')=>item(el('card tx '+c,words(ws)),a,b);
let gid=0;const DROP=(s,x='')=>(gid++,`<svg width=${s} height=${s*1.25} viewBox="-50 -70 100 125"><defs><radialGradient id=dg${gid} cx=.38 cy=.6 r=.75><stop offset=0 stop-color=#a9e8ff /><stop offset=.5 stop-color=#38b4f5 /><stop offset=1 stop-color=#1273cf /></radialGradient></defs><path d="M0-66C14-34 40-14 40 14A40 40 0 0 1-40 14C-40-14-14-34 0-66Z" fill=url(#dg${gid}) /><path d="M-24 14A25 25 0 0 0-8 38" stroke=#fff stroke-width=8 stroke-linecap=round fill=none opacity=.9 />${x}</svg>`);
const SEEDS=`<svg width=150 height=130 viewBox="0 0 150 130"><g transform="translate(75 68)">${[[-38,8,-28],[36,10,26],[0,-10,0]].map(([x,y,a])=>`<g transform="translate(${x} ${y}) rotate(${a})"><path d="M0-48C26-22 26 26 0 42C-26 26-26-22 0-48Z" fill=#fff3da stroke=#4b3427 stroke-width=5 /><path d="M0-40V36M-11-22C-15 0-13 18-7 30M11-22C15 0 13 18 7 30" stroke=#4b3427 stroke-width=5 fill=none stroke-linecap=round /></g>`).join('')}</g></svg>`;
const AIR=`<svg width=150 height=130 viewBox="0 0 150 130" fill=none stroke=#5aa9e6 stroke-width=12 stroke-linecap=round><path d="M12 46H92A19 19 0 1 0 74 26M12 72H122A20 20 0 1 1 103 93M12 98H66A14 14 0 1 1 53 112"/></svg>`;
// ---- on-screen Hebrew: vocalised only
item(el('title tx','חִידָה בַּמִּדְבָּר'),.9,7.6,(e,t)=>{const i=back(0,.8,t-.9),o=ss(7.0,7.6,t);e.style.opacity=Math.min(cl((t-.9)/.4),1-o);e.style.transform=`translateY(${mix(-70,0,i)}px) scale(${mix(.86,1,i)+t*.004})`});
card([['חֻלְדַּת',7.16],['הַקֶּנְגּוּרוּ',7.54]],at(7.1),17.3);
const arrow=el('','<svg width=1920 height=1080 style="position:absolute;left:0;top:0"><defs><marker id=ah markerWidth=5 markerHeight=5 refX=2.6 refY=2.5 orient=auto><path d="M0 0L5 2.5L0 5Z" fill=#fff8ea /></marker></defs><path id=ap fill=none stroke=#fff8ea stroke-width=11 stroke-linecap=round marker-end=url(#ah) /></svg>',{left:0,top:0});
item(arrow,at(10.14)+.1,17.3,(e,t)=>{const s=W.meet,q=s.rat.g.localToWorld(V(-1.86,1.35,.12)).project(s.cam),x=(q.x+1)*960,y=(1-q.y)*540,k=ss(at(10.14)+.1,at(10.14)+.6,t);const p=document.getElementById('ap');p.setAttribute('d',`M${x+235} ${y-70}Q${x+130} ${y-120} ${x+46} ${y-26}`);p.style.strokeDasharray='320';p.style.strokeDashoffset=320*(1-k);p.setAttribute('marker-end',k>.8?'url(#ah)':'');e.style.opacity=Math.min(k*3,1-ss(17,17.3,t));L1.style.left=x+232+'px';L1.style.top=y-150+'px'});
const L1=el('lbl tx',words([['זָנָב',10.14]]));item(L1,at(10.14),17.3,(e,t)=>pop(e,t,at(10.14),17.3,'0'));
const nod=el('',`<div style="background:#fff8ea;border-radius:50%;width:270px;height:270px;display:grid;place-items:center;box-shadow:0 14px 0 #e9cfa0,0 26px 50px #0b103a66">${DROP(130,'<path id=xx d="M-46-50L46 52M46-50L-46 52" stroke=#e8413c stroke-width=15 stroke-linecap=round pathLength=2 />')}</div>`,{left:'420px',top:'330px'});
item(nod,at(12.96),29.2,(e,t)=>{pop(e,t,at(12.96),29.2,'0');const k=ss(at(13.44),at(13.44)+.5,t)*2;const x=document.getElementById('xx');x.style.strokeDasharray='2.2';x.style.strokeDashoffset=2.2-k*1.1});
card([['אֵיךְ',16.34],['הִיא',16.52],['חַיָּה',16.72],['בְּלִי',null],['לִשְׁתּוֹת?',null]],at(16.1),29.2,'s');
[0,1,2].forEach(i=>item(el('','<svg width=92 height=92 viewBox="-50 -50 100 100"><path d="M0-44L13-15 44-13 20 8 28 40 0 22-28 40-20 8-44-13-13-15Z" stroke-linejoin=round stroke-width=9 /></svg>',{left:1920/2+118*(1-i)-46+'px',top:'110px'}),25.7,29.2,(e,t)=>{const on=t>26.1+i*.9,k=back(0,.45,t-26.1-i*.9);const p=e.querySelector('path');p.setAttribute('fill',on?'#ffd24d':'#ffffff22');p.setAttribute('stroke',on?'#ffd24d':'#ffffff99');e.style.opacity=Math.min(cl((t-25.7)/.3),1-ss(28.9,29.2,t));e.style.transform=`scale(${on?mix(.6,1,k):.8})`}));
item(el('card tx',words([['זְרָעִים',20.98]])),at(20.9),at(23.5),(e,t)=>pop(e,t,at(20.9),99));
item(el('card tx',`<span class=w data-t=-1>זְרָעִים</span><svg width=130 height=80 viewBox="0 0 130 80"><path d="M118 40H22M50 12L20 40L50 68" fill=none stroke=#f08a24 stroke-width=15 stroke-linecap=round stroke-linejoin=round /></svg><span class=w data-t=${at(23.66)}>מַיִם</span>`),at(23.5),39.7,(e,t)=>{e.style.opacity=1-ss(39.4,39.7,t);e.style.transform=`translate(-50%,0) scale(${mix(.86,1,back(0,.4,t-at(23.5)))})`});
card([['גָּמָל',25.44]],at(25.4),48.7).style.left='1400px';card([['דָּג',31.38]],at(31.4),54.9);card([['דֹּב',34.3],['הַקֹּטֶב',34.66]],at(34.3),62.9);
// four windows
const CX=[1665,1195,725,255],CY=330,R=205;
item(el('',`<svg width=1920 height=1080 style="position:absolute;left:0;top:0"><defs><pattern id=pt width=90 height=90 patternUnits=userSpaceOnUse><circle cx=20 cy=20 r=5 fill=#ffdca6 /><circle cx=65 cy=65 r=5 fill=#ffdca6 /></pattern><mask id=mk><rect width=1920 height=1080 fill=#fff />${CX.map(x=>`<circle cx=${x} cy=${CY} r=${R} fill=#000 />`).join('')}</mask></defs><g mask=url(#mk)><rect width=1920 height=1080 fill=#ffeccb /><rect width=1920 height=1080 fill=url(#pt) /></g>${CX.map(x=>`<circle cx=${x} cy=${CY+10} r=${R+8} fill=none stroke=#e2b878 stroke-width=20 /><circle cx=${x} cy=${CY} r=${R+6} fill=none stroke=#fff stroke-width=22 />`).join('')}</svg>`,{left:0,top:0}),63.2,73.6,e=>{e.style.opacity=1});
[[DROP(104),'מַיִם',40.78,1500],[SEEDS,'אֹכֶל',41.38,960],[AIR,'אֲוִיר',41.98,420]].forEach(([ic,w,s,x])=>item(el('need tx',ic+words([[w,s]]),{left:x+'px',top:'610px'}),at(s)-.08,73.6,(e,t)=>pop(e,t,at(s)-.08,99)));
card([['לְכָל',43.08],['אֶחָד',43.4],['דֶּרֶךְ',44.22],['מִשֶּׁלּוֹ',44.54]],at(43.0),73.3,'s');
// finale
item(el('end tx',words([['מָה',49.8],['אַתֶּם',50.04],['רוֹצִים',50.34],['לִשְׁאֹל?',50.66]])),at(49.8),END,(e,t)=>{const i=back(0,.6,t-at(49.8));e.style.opacity=cl((t-at(49.8))/.25);e.style.transform=`translateY(${mix(-50,0,i)}px)`});
[[300,.0,.75],[560,.8,1.05],[820,1.7,.62],[1560,.5,.9],[1720,1.4,.6],[180,2.0,.55],[690,2.6,.8]].forEach(([x,d,s],i)=>item(el('q tx','?',{left:x+'px',top:'0'}),75.6+d,END,(e,t)=>{const u=t-75.6-d;e.style.opacity=Math.min(1,u*1.5)*(.75+.25*Math.sin(t*3+i));e.style.transform=`translate(-50%,${mix(760,330+((i*83)%170),1-Math.pow(1-cl(u/5),2.4))+Math.sin(t*1.3+i)*12}px) scale(${s*Math.min(1,.4+u)}) rotate(${Math.sin(t*.9+i*2)*9}deg)`}));
el('','',{}).id='vig';const iris=el('','<svg width=1920 height=1080><path id=ip fill=#1a1f5c fill-rule=evenodd /></svg>');iris.id='iris';
const FOUR=[['meet',7.2,[0.05,1.45,6.3],[-.18,1.12,0]],['camel',.3,[-.5,2.5,10.2],[-.55,1.95,0]],['fish',3.4,[.0,1.9,7.4],[.18,1.75,0]],['bear',5.4,[-.1,1.9,8.4],[-.1,1.45,0]]];
const SH={meet:105,ask:120,answer:150,camel:95,fish:55,bear:125,end:0};const DAY={four:1,camel:1,fish:1,bear:1};window.CUT=CUT;window.END=END;
window.renderAt=t=>{
  const c=CUT.find(q=>t<q[2])||CUT.at(-1);r.setSize(1920,1080,false);
  if(c[0]=='four'){r.setScissorTest(true);FOUR.forEach(([k,o,p,l],i)=>{const s=W[k];s.draw(o+(t-c[1])*(k=='camel'?.0:1)+(k=='camel'?8.2+(t-c[1]):0)*0+(k=='camel'?(t-c[1])*.12:0));const m=s.cam;m.clearViewOffset();m.aspect=1;m.fov=30;m.position.set(...p);m.lookAt(...l);m.updateProjectionMatrix();const d=2*R+16;r.setViewport(CX[i]-R-8,1080-CY-R-8,d,d);r.setScissor(CX[i]-R-8,1080-CY-R-8,d,d);r.render(s.scene,m)});r.setScissorTest(false);r.setViewport(0,0,1920,1080)}
  else{const s=W[c[0]];s.draw(t-c[1]);s.cam.aspect=16/9;s.cam.setViewOffset(1920,1080,0,SH[c[0]]??0,1920,1080);s.cam.updateProjectionMatrix();r.render(s.scene,s.cam)}
  for(const i of I){const on=t>=i.a&&t<i.b;i.e.style.display=on?'':'none';if(on){i.f?i.f(i.e,t):pop(i.e,t,i.a,i.b);for(const w of i.e.querySelectorAll('.w')){const q=+w.dataset.t;if(q<0)continue;const k=ss(q-.04,q+.10,t)*(1-ss(q+.75,q+1.15,t));w.style.color=`color-mix(in srgb,#f0720f ${k*100}%,${i.e.classList.contains('end')?'#fff6dc':'#23306b'})`;w.style.transform=`translateY(${-9*k}px) scale(${1+.07*k})`}}}
  let rad=1200;for(const x of IRIS){const d=t-x;if(d<0&&d>-.45)rad=Math.min(rad,mix(1150,0,ss(0,1,(d+.45)/.42)));else if(d>=0&&d<.55)rad=Math.min(rad,1150*ss(0,1,(d-.05)/.5))}if(t<1)rad=1150*ss(0,1,(t-.1)/.9);if(t>END-1)rad=1150*(1-ss(0,1,(t-END+1)/.85));
  iris.style.display=rad<1149?'':'none';document.getElementById('ip').setAttribute('d',`M0 0H1920V1080H0Z M${960-Math.max(rad,.01)} 560a${Math.max(rad,.01)} ${Math.max(rad,.01)} 0 1 0 ${2*Math.max(rad,.01)} 0a${Math.max(rad,.01)} ${Math.max(rad,.01)} 0 1 0 ${-2*Math.max(rad,.01)} 0Z`);
  document.getElementById('vig').style.display=DAY[c[0]]?'none':'';r.getContext().finish()};
window.VO=VO;window.ready=1;
