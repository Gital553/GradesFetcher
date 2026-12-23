// Timeline + vocalised Hebrew overlay. window.renderAt(seconds) draws one deterministic frame.
import * as K from './kit.js';const{T,cl,mix,ss,back}=K;
const{build}=await import('./scenes.js');const{RoomEnvironment}=await import('three/addons/environments/RoomEnvironment.js');
await document.fonts.load("100px 'Varela Round'",'אָ?');await document.fonts.ready;
const cv=document.getElementById('c'),ov=document.getElementById('ov'),{end:END,cuts:CUT,iris:IRIS,vo:VO}=TL;
const r=new T.WebGLRenderer({canvas:cv,antialias:true,preserveDrawingBuffer:true});r.shadowMap.enabled=true;r.shadowMap.type=T.PCFSoftShadowMap;r.toneMapping=T.ACESFilmicToneMapping;r.toneMappingExposure=1.08;
const scene=build(new T.PMREMGenerator(r).fromScene(new RoomEnvironment(),.04).texture);
// at(s): second inside the narration recording -> second in the film. Use it for every spoken word.
const at=s=>{for(const[a,b,f]of VO)if(s>=a-.05&&s<=b+.05)return f+s-a;throw Error('no narration segment holds '+s)};
const el=(c,h,p)=>{const e=document.createElement('div');e.className=c;e.innerHTML=h;Object.assign(e.style,p||{});ov.append(e);return e};
const words=a=>a.map(([w,s])=>`<span class=w data-t=${s??-1}>${w}</span>`).join(' ');
const I=[],item=(e,a,b,f)=>{I.push({e,a,b,f});return e};
const pop=(e,t,a,b,x='-50%')=>{const i=back(0,.5,t-a),o=ss(b-.3,b,t);e.style.opacity=Math.min(cl((t-a)/.16),1-o);e.style.transform=`translate(${x},${mix(60,0,i)+o*30}px) scale(${mix(.7,1,i)})`};
const card=(ws,a,b,c='')=>item(el('card tx '+c,words(ws)),a,b);

// ---- on-screen Hebrew. [word, film second when it is spoken]; null = never highlighted
item(el('title tx','חִידָה בַּמִּדְבָּר'),.9,3.6,(e,t)=>{const i=back(0,.8,t-.9);e.style.opacity=Math.min(cl((t-.9)/.4),1-ss(3.2,3.6,t));e.style.transform=`translateY(${mix(-70,0,i)}px)`});
card([['חֻלְדַּת',7.6],['הַקֶּנְגּוּרוּ',8.0]],7.5,11.7);

// pixels to lift the picture so that a bottom caption never covers feet
const LIFT={meet:105},DAY=new Set(['camel','fish','bear']);
el('','').id='vig';const iris=el('','<svg width=1920 height=1080><path id=ip fill=#1a1f5c fill-rule=evenodd /></svg>');iris.id='iris';
window.renderAt=t=>{
  const c=CUT.find(q=>t<q[2])||CUT.at(-1),s=scene(c[0]);r.setSize(1920,1080,false);s.draw(t-c[1]);s.cam.aspect=16/9;s.cam.setViewOffset(1920,1080,0,LIFT[c[0]]??0,1920,1080);s.cam.updateProjectionMatrix();r.render(s.scene,s.cam);
  for(const i of I){const on=t>=i.a&&t<i.b;i.e.style.display=on?'':'none';if(!on)continue;i.f?i.f(i.e,t):pop(i.e,t,i.a,i.b);
    for(const w of i.e.querySelectorAll('.w')){const q=+w.dataset.t;if(q<0)continue;const k=ss(q-.04,q+.10,t)*(1-ss(q+.75,q+1.15,t));w.style.color=`color-mix(in srgb,#f0720f ${k*100}%,#23306b)`;w.style.transform=`translateY(${-9*k}px) scale(${1+.07*k})`}}
  let R=1200;for(const x of IRIS){const d=t-x;if(d<0&&d>-.45)R=Math.min(R,mix(1150,0,ss(0,1,(d+.45)/.42)));else if(d>=0&&d<.55)R=Math.min(R,1150*ss(0,1,(d-.05)/.5))}if(t<1)R=1150*ss(0,1,(t-.1)/.9);if(t>END-1)R=1150*(1-ss(0,1,(t-END+1)/.85));R=Math.max(R,.01);
  iris.style.display=R<1149?'':'none';document.getElementById('ip').setAttribute('d',`M0 0H1920V1080H0Z M${960-R} 560a${R} ${R} 0 1 0 ${2*R} 0a${R} ${R} 0 1 0 ${-2*R} 0Z`);
  document.getElementById('vig').style.display=DAY.has(c[0])?'none':'';r.getContext().finish()};
window.ready=1;
