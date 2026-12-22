import {T,V,C,S,mix,cl,ss,mat,mesh,sculpt,furry,Limb,spline,vc,eye,blink} from './kit.js';
const Bc=C('#d8944a'),Cr=C('#fff1dc'),Dk=C('#6e4526'),Pk=C('#f2a7a0');
// ===== kangaroo rat: faces +x, stands on y=0, ~1.6 high
export function rat(q=1){
  const g=new T.Group(),b=new T.Group(),h=new T.Group();g.add(b);
  b.add(furry(sculpt('ratBody'),{len:.075,n:q?16:7,dens:44}));h.position.set(.42,1.26,0);b.add(h);
  h.add(furry(sculpt('ratHead'),{len:.05,n:q?14:6,dens:54,holes:[[.27,.08,.275,.118],[.27,.08,-.275,.118],[.56,-.04,0,.085]]}));
  const eyes=[-1,1].map(z=>{const e=eye(.105,'#d8944a');e.position.set(.255,.075,.262*z);e.rotation.y=-.72*z;h.add(e);return e});
  h.add(mesh(S(.062),mat('#e8857f',{roughness:.35}),{p:[.565,-.035,0],s:[.9,.8,1.15]}));
  const mouth=new T.Group();mouth.position.set(.5,-.165,0);h.add(mouth);for(const z of[-1,1])mouth.add(mesh(new T.TorusGeometry(.036,.0085,8,20,Math.PI),mat('#7a4433'),{p:[.02,0,.036*z],r:[Math.PI,Math.PI/2,0],cast:false}));
  const teeth=mesh(new T.BoxGeometry(.02,.05,.055),mat('#fff'),{p:[.51,-.2,0],cast:false});h.add(teeth);
  const wm=new T.MeshBasicMaterial({color:'#fff6e8',transparent:true,opacity:.75});for(const z of[-1,1])for(let i=0;i<3;i++){const c=new T.QuadraticBezierCurve3(V(.45,-.1+i*.022,.1*z),V(.52,-.1+i*.07,.38*z),V(.36,-.2+i*.13,.66*z));h.add(mesh(new T.TubeGeometry(c,14,.0045,5),wm,{cast:false,recv:false}))}
  const paws=[-1,1].map(z=>{const l=new Limb(vc(),16,12);b.add(l.m);const f=mesh(S(.07),mat('#ffd9c4'),{s:[1.1,.9,.9]});b.add(f);return{l,f,z}});
  const feet=[-1,1].map(z=>{const f=new T.Group();f.position.set(-.1,.07,.3*z);const s=mesh(S(.1),mat('#ffe6cf',{roughness:.9}),{p:[.2,0,0],s:[3.4,.75,1.25]});f.add(s);for(let i=-1;i<2;i++)f.add(mesh(S(.052,16,12),mat('#ffd9c4'),{p:[.52,-.005,.065*i]}));b.add(f);return f});
  const tail=new Limb(vc({roughness:1}),70,14);g.add(tail.m);
  const tip=k=>k<.72?mix(.066,.042,k/.72):.042*(1-ss(.9,1,k))+.10*Math.sin(Math.PI*ss(.70,1.0,k)*.99)*Math.sqrt(1-ss(.93,1.0,k)*.985),tc=k=>Bc.clone().lerp(Cr,.25).lerp(Dk,ss(.7,.8,k)).lerp(Cr,ss(.93,.99,k)*.8);
  const p={air:0,sq:0,pitch:0,nod:0,turn:0,tilt:0,sway:0,curl:0,paw:0,nib:0,t:0,blink:null,lift:0};
  return{g,b,h,p,eyes,pose(o){Object.assign(p,o);const{air,sq,t}=p;b.scale.set(1+sq*.13,1-sq*.17,1+sq*.13);b.position.y=0;b.rotation.z=p.pitch;
    const br=Math.sin(t*2.6)*.012;b.scale.y*=1+br;h.rotation.set(p.tilt,p.turn,p.nod,'YZX');h.position.y=1.26+br;
    const bl=p.blink??blink(t);eyes.forEach(e=>e.blink(bl));
    const nb=p.nib*Math.sin(t*26);mouth.position.y=-.165+nb*.014;teeth.position.y=-.2+nb*.016;h.position.x=.42+p.nib*Math.sin(t*13)*.006;
    for(const a of paws){const s=V(.34,.86,.24*a.z),e=V(mix(.62,.80,p.paw),mix(.66,.98,p.paw)+nb*.01,mix(.2,.085,p.paw)*a.z),m=s.clone().lerp(e,.5).add(V(-.03,-.12,.05*a.z)),c=spline([s,m,e]);a.l.set(c,k=>mix(.1,.055,k),k=>Bc.clone().lerp(Cr,ss(.2,.9,k)));a.f.position.copy(e)}
    feet.forEach(f=>{f.rotation.z=-1.05*air;f.position.y=.07-.12*air;f.position.x=-.1-.1*air});
    const w=Math.sin(t*2.1)*.16+p.sway,up=p.lift;
    const c=spline([V(-.34,.30,0),V(-.78,.16+.25*air+.1*up,.04+w*.1),V(-1.25,.20+.5*air+.45*up,.10+w*.35),V(-1.62,.62+.35*air+.5*up,.06+w*.7),V(-1.72+.1*p.curl,1.15+.05*air+.5*up,-.02+w),V(-1.98+.35*p.curl,1.62-.35*air+.45*up,-.02+w*1.25)]);
    tail.set(c,tip,tc)}}}
export function seed(s=1){const g=new T.Group(),p=[];for(let i=0;i<=20;i++){const u=i/20;p.push(new T.Vector2(Math.sin(Math.PI*Math.pow(u,.75))*.42*(1-.25*u)+.001,(u-.5)*1.5))}const G=new T.LatheGeometry(p,40),n=G.attributes.position.count,c=new Float32Array(n*3),A=C('#3a2a22'),B=C('#fff3da');for(let i=0;i<n;i++){const a=Math.atan2(G.attributes.position.getZ(i),G.attributes.position.getX(i)),k=ss(-.15,.35,Math.sin(a*7)),q=B.clone().lerp(A,1-k);c.set([q.r,q.g,q.b],i*3)}G.setAttribute('color',new T.BufferAttribute(c,3));const m=mesh(G,vc({roughness:.45}));m.scale.set(1,1,.62);g.add(m);g.scale.setScalar(s);return g}
export function drop(s=1){const p=[];for(let i=0;i<=30;i++){const u=i/30,a=u*Math.PI;p.push(new T.Vector2(Math.sin(a)*(u<.5?1:Math.pow(Math.sin(a),.55*(u-.5)*2))*.5*(1-ss(.45,1,u)*.18)+.0001,-Math.cos(a)*.5+ss(.5,1,u)*.34))}const G=new T.LatheGeometry(p,48);G.computeVertexNormals();
  const m=new T.MeshPhysicalMaterial({color:'#39b6ff',emissive:'#1479e0',emissiveIntensity:.35,roughness:.06,clearcoat:1});const g=new T.Group();g.add(mesh(G,m));const w=new T.MeshBasicMaterial({color:'#fff',transparent:true,opacity:.95});g.add(mesh(S(.085),w,{p:[-.17,.06,.41],s:[.8,1.35,.5],cast:false}),mesh(S(.035),w,{p:[-.22,-.13,.40],cast:false}));g.scale.setScalar(s);return g}
// ===== dromedary: faces +x
export function camel(q=1){const g=new T.Group(),Y=1.95,body=furry(sculpt('camelBody'),{len:.055,n:q?10:5,dens:30});body.position.y=Y;g.add(body);const cb=C('#d9a05c'),cl2=C('#f0cf9c'),dk=C('#a8713a');
  const neck=new Limb(null,44,20,{L:1.9,r:.25,len:.05,n:q?9:5,dens:30});g.add(neck.m);const h=new T.Group();h.scale.setScalar(1.14);h.add(furry(sculpt('camelHead'),{len:.03,n:q?9:5,dens:46,holes:[[.10,.09,.185,.082],[.10,.09,-.185,.082],[.62,-.1,0,.16]]}));g.add(h);
  const eyes=[-1,1].map(z=>{const e=eye(.066,'#c98f4e');e.position.set(.10,.09,.185*z);e.rotation.y=-.95*z;h.add(e);for(let i=-1;i<2;i++)e.add(mesh(new T.CapsuleGeometry(.007,.055,4,8),mat('#3b2417'),{p:[.045,.065,.03*i],r:[0,0,-.9],cast:false}));return e});
  for(const z of[-1,1])h.add(mesh(S(.024,12,10),mat('#6b4327'),{p:[.622,-.08,.062*z],s:[.6,.7,1.3],cast:false}));
  const jaw=mesh(new T.TorusGeometry(.10,.009,8,24,Math.PI*.9),mat('#7a4c2a'),{p:[.555,-.155,0],r:[Math.PI*.55,0,-Math.PI/2+.1],cast:false});h.add(jaw);
  for(const[x,z,k]of[[.78,.26,.05],[.70,-.26,-.08],[-.74,.27,-.06],[-.66,-.27,.1]]){const l=new Limb(null,30,16,{L:1.8,r:.13,len:.03,n:q?7:4,dens:34});g.add(l.m);const f=x>0?1:-1;l.set(spline([V(x,Y-.15,z*.9),V(x+k,1.15,z),V(x+k*.4-.02*f,.98,z),V(x+k*.2,.5,z),V(x,.10,z)]),u=>u<.5?mix(.25,.125,ss(0,.42,u))+.018*Math.exp(-Math.pow((u-.47)*14,2)):mix(.125,.105,(u-.5)*2)+.018*Math.exp(-Math.pow((u-.47)*14,2)),u=>cb.clone().lerp(cl2,ss(.4,.9,u)));g.add(mesh(S(.15,24,16),mat('#b88349'),{p:[x+.05,.07,z],s:[1.25,.55,1.05]}))}
  const tail=new Limb(vc(),24,10);g.add(tail.m);
  return{g,h,eyes,pose({t=0,drink=0,gulp=-1,chew=0}={}){const e=ss(0,1,drink),H=V(mix(2.30,2.62,e),mix(3.05,.62,e)+Math.sin(t*1.5)*.02*(1-e),0),a=V(1.05,Y-.02,0);h.position.copy(H);h.rotation.z=mix(-.06,-1.02,e)+chew*Math.sin(t*9)*.02;
    const c=spline([a,V(mix(1.60,1.72,e),mix(Y+.02,Y-.42,e),0),V(mix(1.98,2.22,e),mix(2.42,1.22,e),0),H.clone().add(V(mix(-.10,-.16,e),mix(-.06,.14,e),0))]);
    neck.set(c,u=>mix(.33,.165,ss(0,.75,u))+(gulp>=0?.075*Math.exp(-Math.pow((u-(1-gulp))*9,2)):0),u=>cb.clone().lerp(dk,.0));
    const w=Math.sin(t*2.4)*.13;tail.set(spline([V(-1.12,Y+.12,0),V(-1.36,Y-.1,w*.3),V(-1.42,Y-.55,w)]),u=>u<.75?mix(.055,.035,u/.75):.035+.05*Math.sin((u-.75)*4*Math.PI),u=>cb.clone().lerp(dk,ss(.7,.8,u)));eyes.forEach(x=>x.blink(blink(t,1.1)))}}}
// ===== polar bear: faces +x
export function bear(q=1){const g=new T.Group(),Y=1.28,b=new T.Group();g.add(b);b.position.y=Y;b.add(furry(sculpt('bearBody'),{len:.12,n:q?16:6,dens:26,gravity:.4}));const h=new T.Group();h.position.set(1.42,.42,0);h.scale.setScalar(1.16);b.add(h);h.add(furry(sculpt('bearHead'),{len:.06,n:q?13:6,dens:42,holes:[[.37,.085,.19,.078],[.37,.085,-.19,.078],[.64,-.05,0,.11]]}));
  const eyes=[-1,1].map(z=>{const e=eye(.062,'#efe6da');e.position.set(.36,.085,.185*z);e.rotation.y=-.55*z;h.add(e);return e});h.add(mesh(S(.082),mat('#1c1a1f',{roughness:.25}),{p:[.635,-.045,0],s:[.75,.75,1.15]}));
  for(const z of[-1,1])h.add(mesh(new T.TorusGeometry(.042,.010,8,20,Math.PI),mat('#4a4149'),{p:[.60,-.155,.042*z],r:[Math.PI,Math.PI/2,0],cast:false}));
  const w=C('#fffaf0'),s2=C('#dfe9f3'),legs=[[.72,.34,0],[.66,-.34,Math.PI],[-.78,.36,Math.PI],[-.72,-.36,0]].map(([x,z,f])=>{const l=new Limb(null,20,20,{L:1.2,r:.26,len:.09,n:q?12:5,dens:26,gravity:.4});g.add(l.m);const p=mesh(S(.24,32,24),mat('#fff8ee',{roughness:1}),{s:[1.3,.62,1.1]});g.add(p);const cl3=[-1,0,1].map(i=>{const c=mesh(S(.035,12,8),mat('#4a4149'),{s:[1.5,.8,.8]});g.add(c);return[c,i]});return{x,z,f,l,p,cl3}});
  return{g,b,h,eyes,pose({t=0,walk=0,ph=0,look=0,nod=0,blinkAt=null}={}){b.position.y=Y+Math.abs(Math.sin(ph))*.035*walk+Math.sin(t*1.8)*.008;b.rotation.x=Math.sin(ph)*.02*walk;h.rotation.set(0,look,nod+Math.sin(ph*2)*.03*walk);
    for(const L of legs){const a=ph+L.f,dx=Math.sin(a)*.30*walk,up=Math.max(0,Math.cos(a))*.20*walk,P=V(L.x+dx+.03,.13+up,L.z);L.l.set(spline([V(L.x-.02,Y-.02,L.z*.86),V(L.x+dx*.35+.04,.66+up*.6,L.z),P]),u=>mix(.33,.215,u),u=>w.clone().lerp(s2,(1-u)*.5));L.p.position.copy(P).add(V(.07,-.01,0));L.cl3.forEach(([c,i])=>c.position.copy(P).add(V(.37,-.05,i*.1)))}
    eyes.forEach(e=>e.blink(blinkAt??blink(t,2)))}}}
// ===== goldfish: faces +x
export function fish(){const g=new T.Group();const m=mesh(sculpt('fish'),new T.MeshPhysicalMaterial({vertexColors:true,roughness:.32,clearcoat:.7,clearcoatRoughness:.25,sheen:.4}));
  m.material.onBeforeCompile=s=>{s.vertexShader='varying vec3 vP;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvP=position;');s.fragmentShader='varying vec3 vP;\n'+s.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
    vec2 q=vec2(vP.x*13.,vP.y*15.);q.x+=mod(floor(q.y),2.)*.5;vec2 f=vec2(fract(q.x)-.5,fract(q.y));float k=smoothstep(.42,.55,length(vec2(f.x,f.y*.62)));float z=smoothstep(.42,.22,vP.x)*smoothstep(-.8,-.55,vP.x);diffuseColor.rgb*=1.-k*.13*z;`)};g.add(m);
  const eyes=[-1,1].map(z=>{const o=new T.Group();o.position.set(.44,.11,.262*z);o.rotation.y=-.42*z+(z>0?-Math.PI/2:Math.PI/2)+ (z>0?.0:.0);const e=new T.Group();o.add(e);e.add(mesh(S(.15),mat('#fffdf5',{roughness:.2}),{s:[1,1,.55],cast:false}));const pu=mesh(S(.098),new T.MeshPhysicalMaterial({color:'#160d0a',roughness:.05,clearcoat:1}),{p:[0,0,.045],s:[1,1,.6],cast:false});e.add(pu,mesh(S(.032),new T.MeshBasicMaterial({color:'#fff'}),{p:[-.03,.045,.10],cast:false}));if(z>0)o.rotation.y=-.0+.35;else o.rotation.y=Math.PI-.35;g.add(o);return o});
  const lip=mesh(new T.TorusGeometry(.062,.027,12,28),mat('#ff9a55',{roughness:.4}),{p:[.825,-.065,0],r:[0,Math.PI/2,0]}),hole=mesh(new T.CircleGeometry(.06,24),new T.MeshBasicMaterial({color:'#5c1f12'}),{p:[.822,-.065,0],r:[0,Math.PI/2,0],cast:false});g.add(lip,hole);
  const fm=()=>new T.MeshPhysicalMaterial({color:'#ff8a2a',emissive:'#ff5a10',emissiveIntensity:.22,transparent:true,opacity:.86,side:T.DoubleSide,roughness:.4,vertexColors:true});
  const fin=(L,W,n=26,k=14)=>{const G=new T.PlaneGeometry(1,1,n,k),p=G.attributes.position,o=[],c=new Float32Array(p.count*3);for(let i=0;i<p.count;i++){const u=p.getX(i)+.5,v=p.getY(i);o.push([u,v]);const s=.78+.22*Math.cos(v*60)*(.3+u*.7),e=mix(1,1.25,u);c.set([s*e,s*e,s*e],i*3)}G.setAttribute('color',new T.BufferAttribute(c,3));const M=mesh(G,fm());M.o=o;return M};
  const tail=[fin(),fin()],dor=fin(),pec=[fin(),fin()],anal=fin();g.add(...tail,dor,...pec,anal);
  const setf=(M,f)=>{const p=M.geometry.attributes.position;M.o.forEach(([u,v],i)=>{const q=f(u,v);p.setXYZ(i,...q)});p.needsUpdate=true;M.geometry.computeVertexNormals()};
  return{g,pose({t=0,gulp=0}={}){const w=t*4.2,wag=x=>Math.sin(w+x*2.2)*.09*Math.max(0,-x+.1);m.rotation.y=Math.sin(w)*.03;
    tail.forEach((M,s)=>setf(M,(u,v)=>{const a=(s?-1:1)*(.40+v*.80),l=(1.0+.12*v)*Math.pow(u,.9)*(1-.10*Math.cos(v*Math.PI*2)),x=-.86-Math.cos(a)*l,y=.02+Math.sin(a)*l*1.02+ (s?-.02:.02);return[x,y,Math.sin(w-1-u*2.4)*.28*u+Math.sin(w*1.3+v*5)*.05*u]}));
    setf(dor,(u,v)=>{const x=mix(.22,-.52,v+.5),h=.42*u*Math.sin(Math.PI*cl((v+.5)*.92+.08));return[x-u*.26,.40-.24*Math.pow(v+.18,2)+h,Math.sin(w*.8-v*4)*.07*u]});
    setf(anal,(u,v)=>{const x=mix(-.18,-.55,v+.5),h=.32*u*Math.sin(Math.PI*cl((v+.5)*.9+.1));return[x-u*.18,-.36-h,Math.sin(w*.8-v*4+1)*.06*u]});
    pec.forEach((M,s)=>{const z=s?-1:1,f=Math.sin(t*5.5)*.35;setf(M,(u,v)=>{const a=v*1.1-.35,l=.42*u;return[.16-Math.cos(a)*l*.85,-.16+Math.sin(a)*l-.04*u,z*(.29+l*(.55+f*.6))]})});
    const o=.75+.45*Math.max(0,Math.sin(t*3.2))*gulp;lip.scale.set(o,o,1);hole.scale.setScalar(o)}}}
