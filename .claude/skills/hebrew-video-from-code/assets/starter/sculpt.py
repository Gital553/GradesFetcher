"""Sculpt animals as smooth-blended SDFs -> meshes with vertex colours (JSON of base64 arrays)."""
import numpy as np,base64,json,os,time
from skimage import measure
def ell(P,c,r,rot=None):
    q=P-np.array(c,np.float32)
    if rot is not None:q=q@rot
    r=np.array(r,np.float32);k0=np.linalg.norm(q/r,axis=-1);k1=np.linalg.norm(q/(r*r),axis=-1)+1e-6
    return k0*(k0-1)/k1
def cap(P,a,b,ra,rb=None):
    a=np.array(a,np.float32);b=np.array(b,np.float32);rb=ra if rb is None else rb
    pa=P-a;ba=b-a;h=np.clip((pa@ba)/(ba@ba),0,1);return np.linalg.norm(pa-h[...,None]*ba,axis=-1)-(ra+(rb-ra)*h)
def smin(a,b,k):
    h=np.clip(.5+.5*(b-a)/k,0,1);return b+(a-b)*h-k*h*(1-h)
def rx(a):c,s=np.cos(a),np.sin(a);return np.array([[1,0,0],[0,c,-s],[0,s,c]],np.float32)
def rz(a):c,s=np.cos(a),np.sin(a);return np.array([[c,-s,0],[s,c,0],[0,0,1]],np.float32)
def ry(a):c,s=np.cos(a),np.sin(a);return np.array([[c,0,s],[0,1,0],[-s,0,c]],np.float32)
def hexc(h):h=h.lstrip('#');v=np.array([int(h[i:i+2],16)/255 for i in(0,2,4)]);return np.where(v<=.04045,v/12.92,((v+.055)/1.055)**2.4)
def build(name,sdf,color,lo,hi,res):
    ax=[np.arange(lo[i],hi[i],res,dtype=np.float32) for i in range(3)]
    G=np.stack(np.meshgrid(*ax,indexing='ij'),-1);D=sdf(G)
    v,f,_,_=measure.marching_cubes(D,0,spacing=(res,)*3);v=(v+np.array(lo)).astype(np.float32)
    e=res*.8;n=np.stack([sdf(v+np.eye(3,dtype=np.float32)[i]*e)-sdf(v-np.eye(3,dtype=np.float32)[i]*e) for i in range(3)],-1);n/=np.linalg.norm(n,axis=-1,keepdims=True)+1e-9
    # orient faces outward
    fn=np.cross(v[f[:,1]]-v[f[:,0]],v[f[:,2]]-v[f[:,0]])
    if (fn*n[f[:,0]]).sum()<0:f=f[:,::-1]
    c=color(v,n).astype(np.float32)
    b=lambda a:base64.b64encode(a.tobytes()).decode()
    print(name,len(v),len(f),flush=True)
    return {'p':b(v),'n':b(n.astype(np.float32)),'c':b(c),'i':b(f.astype(np.uint32))}
mix=lambda a,b,t:a+(b-a)*np.clip(t,0,1)[:,None]
ss=lambda a,b,x:(lambda t:t*t*(3-2*t))(np.clip((x-a)/(b-a),0,1))
M={}
# ---- kangaroo rat, faces +x. y up. body sits upright on big hind legs
def ratbody(P):
    d=ell(P,(0,.62,0),(.50,.52,.44),rz(-.35));d=smin(d,ell(P,(.12,.42,0),(.40,.36,.40)),.18)
    d=smin(d,cap(P,(.22,.85,0),(.40,1.12,0),.27,.27),.2)
    for z in(-1,1):d=smin(d,ell(P,(-.10,.34,.27*z),(.34,.30,.20)),.12)
    return d
def rathead(P): # local origin at neck/head centre
    d=ell(P,(0,0,0),(.42,.38,.40));d=smin(d,ell(P,(.30,-.08,0),(.26,.19,.20)),.16)
    for z in(-1,1):
        d=smin(d,ell(P,(.16,-.12,.20*z),(.22,.19,.17)),.10)
        e=ell(P,(-.16,.36,.25*z),(.07,.20,.15),rx(.35*z)@rz(-.15));inn=ell(P,(-.085,.37,.265*z),(.05,.145,.10),rx(.35*z)@rz(-.15))
        d=smin(d,np.maximum(e,-inn),.05)
    return d
B,Cc,Pk,Dk=map(hexc,('#d8944a','#fff1dc','#f2a7a0','#8a5a34'))
def ratbc(v,n):
    t=ss(.12,.42,n[:,0]*.75-n[:,1]*.45+(.55-v[:,1])*.15);return mix(np.tile(B,(len(v),1)),Cc,t)
def rathc(v,n):
    c=np.tile(B,(len(v),1));t=ss(.02,-.12,v[:,1]+.10*np.abs(v[:,2])-.10*v[:,0]);c=mix(c,Cc,t)
    ear=ss(.30,.36,v[:,1])*ss(.2,.6,n[:,0]);c=mix(c,Pk,ear)
    spot=ss(.12,.08,np.linalg.norm(v-np.array([.24,.17,0]),axis=1)*0+np.minimum(np.linalg.norm(v-np.array([.20,.24,.24]),axis=1),np.linalg.norm(v-np.array([.20,.24,-.24]),axis=1)));return mix(c,Cc,spot*.9)
if __name__=='__main__':
    t=time.time();r=.022
    M['ratBody']=build('ratBody',ratbody,ratbc,(-.75,-.05,-.7),(.85,1.5,.7),r)
    M['ratHead']=build('ratHead',rathead,rathc,(-.6,-.6,-.6),(.75,.75,.6),r*.85)
    def camelbody(P):
        d=ell(P,(0,0,0),(1.0,.58,.50));d=smin(d,ell(P,(-.02,.55,0),(.44,.52,.34)),.28)
        d=smin(d,ell(P,(.72,-.02,0),(.42,.46,.40)),.2);d=smin(d,ell(P,(-.72,.0,0),(.40,.46,.42)),.2)
        d=smin(d,cap(P,(.85,.0,0),(1.22,-.05,0),.30,.24),.2);return d
    Cb,Ct,Cl=map(hexc,('#d9a05c','#a8713a','#f0cf9c'))
    M['camelBody']=build('camelBody',camelbody,lambda v,n:mix(mix(np.tile(Cb,(len(v),1)),Ct,ss(.62,1.0,v[:,1])),Cl,ss(-.2,-.7,n[:,1])*.8),(-1.4,-.8,-.7),(1.7,1.25,.7),.032)
    def camelhead(P):
        d=ell(P,(0,0,0),(.30,.25,.22));d=smin(d,ell(P,(.34,-.09,0),(.27,.17,.17)),.14);d=smin(d,ell(P,(.50,-.12,0),(.15,.15,.165)),.07)
        for z in(-1,1):
            d=smin(d,ell(P,(.02,.10,.13*z),(.13,.11,.09)),.06)
            e=ell(P,(-.17,.24,.17*z),(.05,.14,.08),rx(.5*z));d=smin(d,np.maximum(e,-ell(P,(-.12,.25,.18*z),(.035,.10,.05),rx(.5*z))),.03)
        return d
    M['camelHead']=build('camelHead',camelhead,lambda v,n:mix(mix(np.tile(Cb,(len(v),1)),Cl,ss(.30,.48,v[:,0])),Ct,ss(.18,.3,v[:,1])*ss(.05,-.1,v[:,0])*.8),(-.45,-.45,-.4),(.8,.5,.4),.018)
    def bearbody(P):
        d=ell(P,(0,0,0),(1.05,.66,.62));d=smin(d,ell(P,(-.62,.05,0),(.62,.66,.60)),.25);d=smin(d,ell(P,(.62,.02,0),(.55,.58,.54)),.25)
        d=smin(d,cap(P,(.85,.12,0),(1.28,.30,0),.42,.34),.22);d=smin(d,ell(P,(-1.24,.12,0),(.13,.12,.12)),.08);return d
    W,Ws=map(hexc,('#fffaf0','#dbe6f2'))
    M['bearBody']=build('bearBody',bearbody,lambda v,n:mix(np.tile(W,(len(v),1)),Ws,ss(.1,-.8,n[:,1])),(-1.6,-.9,-.8),(1.85,.95,.8),.036)
    def bearhead(P):
        d=ell(P,(0,0,0),(.43,.38,.40));d=smin(d,ell(P,(.36,-.10,0),(.27,.19,.21)),.14)
        for z in(-1,1):
            e=ell(P,(-.13,.33,.26*z),(.09,.14,.13));d=smin(d,np.maximum(e,-ell(P,(-.06,.35,.27*z),(.055,.085,.075))),.05)
        return d
    M['bearHead']=build('bearHead',bearhead,lambda v,n:mix(mix(np.tile(W,(len(v),1)),Ws,ss(0,-.9,n[:,1])),hexc('#e9c9c0'),ss(.27,.33,v[:,1])*ss(.3,.7,n[:,0])*.8),(-.6,-.6,-.6),(.8,.6,.6),.02)
    def fish(P):
        d=ell(P,(0,0,0),(.78,.50,.33));d=smin(d,cap(P,(-.45,0,0),(-.92,.02,0),.22,.09),.2);d=smin(d,ell(P,(.62,-.05,0),(.20,.19,.17)),.12);return d
    O1,O2,O3=map(hexc,('#ff5a0a','#ff8a1c','#ffd894'))
    M['fish']=build('fish',fish,lambda v,n:mix(mix(np.tile(O1,(len(v),1)),O2,ss(.25,-.15,v[:,1])),O3,ss(-.12,-.42,v[:,1])),(-1.15,-.7,-.5),(1.0,.7,.5),.024)
    B=os.path.join(os.path.dirname(os.path.abspath(__file__)),'build');os.makedirs(B,exist_ok=True)
    open(os.path.join(B,'meshes.js'),'w').write('window.MESH='+json.dumps(M));print('sec',time.time()-t)
