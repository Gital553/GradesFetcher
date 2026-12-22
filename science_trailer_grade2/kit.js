// Shared toolkit: easing, materials, fur, bendable limbs, environment props.
import * as T from 'three';
export {T};
export const cl=(x,a=0,b=1)=>Math.min(b,Math.max(a,x)),mix=(a,b,t)=>a+(b-a)*t;
export const ss=(a,b,x)=>{const t=cl((x-a)/(b-a));return t*t*(3-2*t)};
export const back=(a,b,x)=>{const t=cl((x-a)/(b-a)),c=1.9;return 1+(c+1)*Math.pow(t-1,3)+c*Math.pow(t-1,2)};
export const V=(x,y,z)=>new T.Vector3(x,y,z),C=h=>new T.Color(h);
export const rng=s=>()=>{s=(s*1664525+1013904223)>>>0;return s/4294967296};
const b64=(s,A)=>{const b=atob(s),u=new Uint8Array(b.length);for(let i=0;i<b.length;i++)u[i]=b.charCodeAt(i);return new A(u.buffer)};
export function sculpt(n){const m=MESH[n],g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(b64(m.p,Float32Array),3));g.setAttribute('normal',new T.BufferAttribute(b64(m.n,Float32Array),3));g.setAttribute('color',new T.BufferAttribute(b64(m.c,Float32Array),3));g.setIndex(new T.BufferAttribute(b64(m.i,Uint32Array),1));return g}
export const mat=(color,o={})=>new T.MeshStandardMaterial({color,roughness:.8,...o});
const add=(p,...k)=>{p.add(...k);return p};
export function mesh(g,m,o={}){const x=new T.Mesh(g,m);x.castShadow=o.cast??true;x.receiveShadow=o.recv??true;if(o.p)x.position.set(...o.p);if(o.s)Array.isArray(o.s)?x.scale.set(...o.s):x.scale.setScalar(o.s);if(o.r)x.rotation.set(...o.r);return x}
export const S=(r,a=32,b=24)=>new T.SphereGeometry(r,a,b);
// ---- shell fur: N instanced shells, strands carved by a 3D cell hash
export function furry(geo,{len=.05,n=14,dens=46,gravity=.35,rough=.95,holes=[],rest=false,comb='vec3(-.55,-.8,0.)'}={}){
  const g=new T.Group(),base=mesh(geo,new T.MeshStandardMaterial({vertexColors:true,roughness:rough}));g.add(base);const X=[...holes];while(X.length<4)X.push([99,99,99,0]);
  const m=new T.MeshStandardMaterial({vertexColors:true,roughness:rough});
  m.onBeforeCompile=s=>{s.uniforms.uL={value:len};s.uniforms.uN={value:n};s.uniforms.uD={value:dens};s.uniforms.uG={value:gravity};s.uniforms.uX={value:X.map(h=>new T.Vector4(...h))};
    s.vertexShader=(rest?'attribute vec3 rest;':'')+'uniform float uL,uN,uG;varying float vH;varying vec3 vP;varying vec3 vOn;\n'+s.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>
      vH=float(gl_InstanceID+1)/uN;vP=${rest?'rest':'position'};vOn=${rest?'vec3(0.,normalize(rest.yz+1e-5))':'normal'};vec3 comb=${comb};comb-=normal*dot(comb,normal);transformed+=normal*uL*vH+comb*uL*uG*3.*vH*vH;`);
    s.fragmentShader='uniform vec4 uX[4];uniform float uD;varying float vH;varying vec3 vP;varying vec3 vOn;float hh(vec3 p){p=fract(p*.3183099+.1);p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}\n'+s.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
      vec3 q=vP*uD;vec3 c=floor(q);vec3 f=fract(q)-.5;f-=vOn*dot(f,vOn);float r=hh(c);float d=length(f);for(int i=0;i<4;i++)if(distance(vP,uX[i].xyz)<uX[i].w)discard;
      if(vH>.25+.75*r||d>.62*(1.-vH*.72))discard;
      diffuseColor.rgb*=mix(.72,1.12,vH)*mix(.9,1.1,hh(c+7.));`)};
  const sh=new T.InstancedMesh(geo,m,n);const I=new T.Matrix4();for(let i=0;i<n;i++)sh.setMatrixAt(i,I);sh.receiveShadow=true;sh.frustumCulled=false;g.add(sh);return g}
// ---- bendable tapered tube, rebuilt per frame
export class Limb{
  constructor(m,N=40,R=14,fur=null){this.N=N;this.R=R;this.len=fur?.L??1;const g=this.g=new T.BufferGeometry(),c=(N+1)*(R+1);for(const k of['position','normal','color'])g.setAttribute(k,new T.BufferAttribute(new Float32Array(c*3),3));
    const ix=[];for(let i=0;i<N;i++)for(let j=0;j<R;j++){const a=i*(R+1)+j,b=a+R+1;ix.push(a,b,a+1,b,b+1,a+1)}g.setIndex(ix);if(fur){const q=new Float32Array(c*3);let w=0;for(let i=0;i<=N;i++)for(let j=0;j<=R;j++){const a=j/R*Math.PI*2;q[w++]=i/N*fur.L;q[w++]=Math.cos(a)*fur.r;q[w++]=Math.sin(a)*fur.r}g.setAttribute('rest',new T.BufferAttribute(q,3));this.m=furry(g,{rest:true,comb:'vec3(0.,-1.,0.)',...fur})}else this.m=mesh(g,m);this.m.traverse(o=>o.frustumCulled=false)}
  set(pf,rf,cf){const{N,R}=this,P=this.g.attributes.position.array,Q=this.g.attributes.normal.array,K=this.g.attributes.color.array,pts=[];for(let i=0;i<=N;i++)pts.push(pf(i/N));
    let nrm=V(0,0,1),w=0;for(let i=0;i<=N;i++){const t=pts[Math.min(N,i+1)].clone().sub(pts[Math.max(0,i-1)]).normalize();nrm.sub(t.clone().multiplyScalar(nrm.dot(t))).normalize();const b=t.clone().cross(nrm),r=rf(i/N),dr=(rf(Math.min(1,(i+1)/N))-rf(Math.max(0,(i-1)/N)))/(pts[Math.min(N,i+1)].distanceTo(pts[Math.max(0,i-1)])||1),c=cf(i/N);
      for(let j=0;j<=R;j++){const a=j/R*Math.PI*2,d=nrm.clone().multiplyScalar(Math.cos(a)).addScaledVector(b,Math.sin(a));P[w]=pts[i].x+d.x*r;P[w+1]=pts[i].y+d.y*r;P[w+2]=pts[i].z+d.z*r;d.addScaledVector(t,-dr).normalize();Q[w]=d.x;Q[w+1]=d.y;Q[w+2]=d.z;K[w]=c.r;K[w+1]=c.g;K[w+2]=c.b;w+=3}}
    for(const k of['position','normal','color'])this.g.attributes[k].needsUpdate=true}}
export const spline=a=>{const c=new T.CatmullRomCurve3(a,false,'centripetal');return u=>c.getPoint(u)};
export const vc=o=>new T.MeshStandardMaterial({vertexColors:true,roughness:.85,...o});
// ---- eyes with catchlights and lids
export function eye(r,lid){const g=new T.Group();g.add(mesh(S(r),new T.MeshPhysicalMaterial({color:'#120a08',roughness:.08,clearcoat:1,clearcoatRoughness:.03}),{cast:false}));
  const w=new T.MeshBasicMaterial({color:'#fff'});g.add(mesh(S(r*.27),w,{p:[r*.62,r*.55,r*.42],cast:false,recv:false}),mesh(S(r*.13),w,{p:[r*.84,-r*.25,r*.42],cast:false,recv:false}));
  const L=mesh(new T.SphereGeometry(r*1.09,32,16,0,Math.PI*2,0,Math.PI/2),mat(lid,{side:T.DoubleSide}),{cast:false});g.add(L);g.lid=L;g.blink=k=>{L.visible=k>.02;L.rotation.z=mix(1.35,-.55,k)*1};return g}
export const blink=(t,s=0)=>{const p=(t+s)%3.4;return p<.2?Math.sin(p/.2*Math.PI):0};
// ---- canvas textures
export function tex(w,h,f,o={}){const c=document.createElement('canvas');c.width=w;c.height=h;f(c.getContext('2d'),w,h);const t=new T.CanvasTexture(c);t.colorSpace=o.data?T.NoColorSpace:T.SRGBColorSpace;t.anisotropy=8;if(o.rep){t.wrapS=t.wrapT=T.RepeatWrapping;t.repeat.set(...o.rep)}return t}
export const glowTex=tex(256,256,(x,w)=>{const g=x.createRadialGradient(w/2,w/2,0,w/2,w/2,w/2);g.addColorStop(0,'rgba(255,255,255,1)');g.addColorStop(.25,'rgba(255,255,255,.45)');g.addColorStop(.6,'rgba(255,255,255,.1)');g.addColorStop(1,'rgba(255,255,255,0)');x.fillStyle=g;x.fillRect(0,0,w,w)});
export const glow=(c,s,o=1)=>{const p=new T.Sprite(new T.SpriteMaterial({map:glowTex,color:c,transparent:true,opacity:o,blending:T.AdditiveBlending,depthWrite:false,fog:false}));p.scale.setScalar(s);return p};
export function sky(stops,r=90){const m=new T.ShaderMaterial({side:T.BackSide,depthWrite:false,fog:false,uniforms:{c:{value:stops.map(s=>C(s[1]))},p:{value:stops.map(s=>s[0])}},vertexShader:'varying vec3 v;void main(){v=normalize(position);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  fragmentShader:`varying vec3 v;uniform vec3 c[${stops.length}];uniform float p[${stops.length}];float n(vec2 q){return fract(sin(dot(q,vec2(12.9,78.2)))*43758.5);}void main(){float y=v.y;vec3 k=c[0];for(int i=1;i<${stops.length};i++)k=mix(k,c[i],smoothstep(p[i-1],p[i],y));k+=(n(gl_FragCoord.xy)-.5)/200.;gl_FragColor=vec4(k,1.);#include <colorspace_fragment>\n}`.replace('#include','\n#include')});return new T.Mesh(S(r,48,32),m)}
const N2=(x,z)=>Math.sin(x*1.7+Math.sin(z*1.3))*.5+Math.sin(z*2.1+x*.6)*.3+Math.sin(x*3.9-z*2.7)*.12;
export function ground(h,color,{size=70,seg=220,bump,bs=1,rep=26,rough=.97}={}){const g=new T.PlaneGeometry(size,size,seg,seg);g.rotateX(-Math.PI/2);const p=g.attributes.position;for(let i=0;i<p.count;i++)p.setY(i,h(p.getX(i),p.getZ(i)));g.computeVertexNormals();
  const m=mat(color,{roughness:rough});if(bump){m.bumpMap=bump;bump.repeat.set(rep,rep);m.bumpScale=bs}return mesh(g,m,{cast:false})}
export const ripple=()=>tex(512,512,(x,w)=>{const d=x.createImageData(w,w),R=rng(5);for(let j=0;j<w;j++)for(let i=0;i<w;i++){const u=i/w*Math.PI*2,v=j/w*Math.PI*2;const s=Math.sin(v*9+Math.sin(u*2)*1.4+Math.sin(u*3+v)*.7);const k=128+s*52+(R()-.5)*46;d.data.set([k,k,k,255],(j*w+i)*4)}x.putImageData(d,0,0)},{data:1,rep:[20,20]});
export const grain=()=>tex(256,256,(x,w)=>{const d=x.createImageData(w,w),R=rng(9);for(let i=0;i<w*w;i++){const k=100+R()*90;d.data.set([k,k,k,255],i*4)}x.putImageData(d,0,0)},{data:1,rep:[30,30]});
export function rock(s,color,seed=1){const g=new T.SphereGeometry(1,48,32),p=g.attributes.position,k=seed*7.3;for(let i=0;i<p.count;i++){const a=V().fromBufferAttribute(p,i),f=1+N2(a.x*1.5+k,a.z*1.5+a.y*1.8)*.26;p.setXYZ(i,a.x*f,a.y*f*.72,a.z*f)}g.computeVertexNormals();return mesh(g,mat(color,{roughness:.95}),{s})}
export function stars(n,seed=3,r=80){const R=rng(seed),p=[],a=[];for(let i=0;i<n;i++){const th=Math.PI*(1+R()),y=.06+R()*.9,q=Math.sqrt(1-y*y);p.push(Math.cos(th)*q*r,y*r,Math.sin(th)*q*r);a.push(R(),R())}const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('a',new T.Float32BufferAttribute(a,2));
  const m=new T.ShaderMaterial({transparent:true,depthWrite:false,blending:T.AdditiveBlending,uniforms:{t:{value:0}},vertexShader:'attribute vec2 a;uniform float t;varying float k;void main(){k=.45+.55*sin(t*(1.+a.y*2.)+a.x*40.);gl_PointSize=2.5+pow(a.x,6.)*9.+a.y*2.;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:'varying float k;void main(){float d=length(gl_PointCoord-.5)*2.;gl_FragColor=vec4(vec3(1.,.95,.85),(smoothstep(1.,.0,d))*k);}'});const o=new T.Points(g,m);o.tick=t=>m.uniforms.t.value=t;return o}
export function cactus(h=2.4,c='#4f8f6b'){const g=new T.Group(),m=mat(c,{roughness:.8});const seg=(a,b,r)=>{const L=a.distanceTo(b),x=mesh(new T.CapsuleGeometry(r,L,10,24),m);x.position.copy(a).lerp(b,.5);x.quaternion.setFromUnitVectors(V(0,1,0),b.clone().sub(a).normalize());g.add(x)};
  seg(V(0,0,0),V(0,h,0),.28);seg(V(0,h*.45,0),V(.7,h*.5,0),.17);seg(V(.7,h*.5,0),V(.72,h*.82,0),.17);seg(V(0,h*.6,0),V(-.62,h*.64,0),.15);seg(V(-.62,h*.64,0),V(-.64,h*.9,0),.15);
  const f=mat('#ff9ab0');for(const[x,y]of[[0,h+.28],[.72,h*.82+.17],[-.64,h*.9+.15]])for(let i=0;i<5;i++)g.add(mesh(S(.07,12,8),f,{p:[x+Math.cos(i*1.257)*.07,y,Math.sin(i*1.257)*.07]}));return g}
export function lights(s,{hemi=['#9fb8ff','#c98f5a',1],key=['#fff',3,[4,7,5]],rim=['#9bd',2,[-4,4,-6]],fill,area=7,center=[0,0,0]}){s.add(new T.HemisphereLight(...hemi));const k=new T.DirectionalLight(key[0],key[1]);k.position.set(...key[2]).add(V(...center));k.target.position.set(...center);k.castShadow=true;k.shadow.mapSize.set(2048,2048);Object.assign(k.shadow.camera,{left:-area,right:area,top:area,bottom:-area,near:.5,far:40});k.shadow.bias=-.0006;k.shadow.normalBias=.03;k.shadow.radius=5;s.add(k,k.target);
  for(const q of[rim,fill])if(q){const d=new T.DirectionalLight(q[0],q[1]);d.position.set(...q[2]);s.add(d)}return k}
