"""Score (MIDI -> FluidR3 sampled instruments) + sound effects + narration -> build/mix.wav (stereo, -16 LUFS)."""
import subprocess,os,numpy as np,mido
from scipy.signal import butter,sosfiltfilt
H=os.path.dirname(os.path.abspath(__file__));B=os.path.join(H,'build');A=os.path.join(H,'audio');SR=48000;END=86.0
VO=[(.25,3.35,3.9),(4.15,5.95,8.5),(6.88,11.25,11.2),(12.25,17.35,17.9),(18.2,19.4,24.2),(20.28,21.75,30.3),(21.92,24.3,33.0),(25.15,30.45,40.3),(31.3,33.45,49.5),(34.2,38.75,55.9),(39.68,42.6,64.0),(42.8,45.3,68.1),(46.0,49.2,74.6),(49.75,51.4,79.2)]
at=lambda s:next(f+s-a for a,b,f in VO if a-.05<=s<=b+.05)
P={'C':0,'Db':1,'D':2,'Eb':3,'E':4,'F':5,'F#':6,'G':7,'Ab':8,'A':9,'Bb':10,'B':11}
def n(s):i=2 if len(s)>2 else 1;return P[s[:i]]+12*(int(s[i:])+1)
E=[]  # (time, dur, channel, note, vel)
INS={0:46,1:45,2:12,3:9,4:73,5:71,6:48,7:32,8:8,10:11}   # harp,pizz,marimba,glock,flute,clarinet,strings,bass,celesta,vibes
PAN={0:44,1:80,2:40,3:86,4:58,5:72,6:64,7:64,8:88,10:36}
def pl(t,d,c,s,v=70):
    for q in (s.split() if isinstance(s,str) else [s]):E.append((t,d,c,n(q) if isinstance(q,str) else q,v))
def dr(t,k,v=60):E.append((t,.2,9,k,v))
def seq(t0,b,c,m,v=70,leg=.95):
    t=t0
    for s,l in m:
        if s!='-':pl(t,l*b*leg,c,s,v)
        t+=l*b
    return t
# --- 0-8 night riddle: D minor, harp + celesta, theme on flute
b=.5
for i,ch in enumerate(['D3 A3 D4 F4','Bb2 F3 Bb3 D4','G2 D3 G3 Bb3','A2 E3 A3 C4']):
    t=.4+i*2
    for j,q in enumerate(ch.split()):pl(t+j*.25,1.8,0,q,56-j*3)
    pl(t,2.1,6,ch.split()[0]+' '+ch.split()[1],34)
THEME=[('D5',1),('F5',.5),('E5',.5),('D5',1),('A4',1)]
seq(1.0,.5,8,[('A5',1),('D6',.5),('C6',.5),('A5',1),('F5',1)],58);seq(4.9,.5,8,[('-',2),('D6',.5),('A5',.5),('D6',2)],36)
# --- 8-17.6 meeting: pizzicato tiptoe, three hop accents, then warm F major
for i,q in enumerate(['D3','A3','D3','A3']):pl(8.1+i*.42,.2,1,q,30)
for i,(h,c) in enumerate(zip([9.75,10.45,11.05],['D4 F4 A4','E4 G4 C5','F4 A4 C5'])):pl(h,.25,1,c,74);pl(h+.05,.4,3,c.split()[2].replace('4','6').replace('5','6'),44)
b=.46;t=11.6
for i,(r,c) in enumerate([('F2','A3 C4 F4'),('D2','A3 D4 F4'),('Bb1','Bb3 D4 F4')]):
    T=t+i*4*b;pl(T,b*1.8,7,r,62);pl(T+2*b,b*1.4,7,r,50)
    for k in(1,3):pl(T+k*b,.25,1,c,44)
    pl(T,4*b,6,c,30)
seq(15.35,b,2,[('C5',.5),('A4',.5),('C5',.5),('F5',1),('-',1)],50)
# --- 17.6-29.6 the question: sparse, curious; clock-like marimba during the think pause
for i,(r,c) in enumerate([('D2','D3 A3 F4'),('Bb1','D3 Bb3 F4'),('G1','D3 Bb3 G4'),('A1','E3 A3 Db4')]):
    T=17.9+i*1.9;pl(T,1.9,6,c,34);pl(T,1.2,7,r,50)
    for j,q in enumerate(c.split()):pl(T+.18*j,1.4,0,q,40)
pl(25.6,3.6,6,'E3 A3 D4 E4',34)
for i in range(8):pl(25.7+i*.45,.18,2,['A4','E4'][i%2],46+i*2);pl(25.7+i*.45,.15,1,'A2',34)
for i,q in enumerate(['A5','Db6','E6']):pl(26.1+i*.9,1.0,3,q,66)
# --- 29.6-40 answer: D major opens up when the drop appears
pl(29.7,2.4,6,'D3 A3 D4 F#4',32)
for i in range(5):pl(30+i*.5,.2,1,['D4','A3'][i%2],44)
for j,q in enumerate('D4 F#4 A4 D5 F#5 A5 D6 F#6'.split()):pl(32.1+j*.09,2.2,0,q,58+j*2)
for i,(r,c) in enumerate([('D2','D4 F#4 A4'),('G1','D4 G4 B4'),('A1','E4 A4 Db5'),('D2','F#4 A4 D5')]):
    T=32.9+i*1.7;pl(T,1.75,6,c,46);pl(T,1.4,7,r,58);pl(T,1.5,10,c,34)
seq(34.75,.425,4,[('F#5',1),('A5',1),('B5',1.5),('A5',.5),('G5',1),('F#5',1),('E5',1),('F#5',.5),('A5',.5),('D6',2.6)],54)
# --- 40-49 camel: strolling hijaz clarinet, bass + hand drum
b=.44
for i in range(5):
    T=40.15+i*4*b
    pl(T,b,7,['D2','D2','G2','D2','D2'][i],70);pl(T+2*b,b,7,'A2' if i!=2 else 'D2',56)
    for k in(1,3):pl(T+k*b,.22,1,['D4 F#4 A4','D4 F#4 A4','D4 G4 Bb4','Eb4 G4 Bb4','D4 F#4 A4'][i],48)
    for k,d,v in((0,64,62),(.75,63,36),(1,63,46),(2,64,54),(2.5,63,40),(3,63,48)):dr(T+k*b,d,v)
seq(40.15,b,5,[('A4',1),('Bb4',.5),('A4',.5),('F#4',1),('G4',.5),('A4',.5),('G4',.5),('F#4',.5),('Eb4',1),('D4',2),('-',1),('D4',.5),('F#4',.5),('G4',1),('Bb4',.5),('A4',.5),('G4',.5),('F#4',.5),('Eb4',1),('D4',2)],50)
# --- 49-55.2 fish: flowing harp + vibes
for i,c in enumerate(['G3 B3 D4 F#4 A4 D5','E3 G3 B3 D4 F#4 B4','C3 G3 C4 E4 G4 B4','D3 A3 D4 F#4 A4 C5']):
    T=49.1+i*1.5;q=c.split()
    for j in range(8):pl(T+j*.1875,1.0,0,q[[0,2,3,4,5,4,3,2][j]],46)
    pl(T,1.6,6,q[0]+' '+q[2]+' '+q[3],30);pl(T,1.6,7,q[0].replace('3','2'),40)
seq(49.5,.375,10,[('D6',2),('B5',1),('A5',1),('G5',2),('F#5',1),('E5',1),('E5',2),('G5',1),('B5',1),('A5',3)],40)
# --- 55.2-63.2 bear: slow snowy waltz, celesta + low strings pizz
b=.44
for i,(r,c) in enumerate([('C2','E4 G4'),('A1','E4 A4'),('F1','F4 A4'),('G1','F4 B4'),('C2','E4 G4'),('G1','F4 B4')]):
    T=55.3+i*3*b;pl(T,b*1.6,7,r,72);pl(T,3*b,6,r.replace('1','2') if r[-1]=='1' else 'C3',34);pl(T+b,.3,1,c,42);pl(T+2*b,.3,1,c,38)
seq(55.3,b,8,[('G5',2),('E5',1),('A5',2),('G5',1),('A5',1),('C6',1),('A5',1),('B5',2),('G5',1),('C6',2),('G5',1),('B5',1),('D6',1),('F6',1)],50)
# --- 63.2-73.6 everyone: bright F major, all together
b=.40
for i,(r,c) in enumerate([('F2','F4 A4 C5'),('D2','F4 A4 D5'),('Bb1','F4 Bb4 D5'),('C2','E4 G4 C5'),('F2','F4 A4 C5'),('Bb1','F4 Bb4 D5')]):
    T=63.35+i*4*b;pl(T,b*1.7,7,r,70);pl(T+2*b,b*1.4,7,r,56);pl(T,4*b,6,c,38)
    for k in range(8):pl(T+k*b/2,.22,2,c.split()[[0,1,2,1,0,2,1,2][k]],44)
    for k in(1,3):pl(T+k*b,.2,1,c,46);dr(T+k*b,82,40)
    for k in(0,2):dr(T+k*b,64,34)
for s,q in((40.78,'C6'),(41.38,'F6'),(41.98,'A6')):pl(at(s)-.05,1.2,3,q,70)
seq(67.0,b,4,[('A5',1),('C6',1),('D6',1),('C6',1),('A5',1),('Bb5',1),('G5',1),('F5',2.5)],46)
# --- 73.6-86 finale: the riddle theme comes back in major
for i,(r,c) in enumerate([('D2','D4 F#4 A4'),('B1','D4 F#4 B4'),('G1','D4 G4 B4'),('A1','E4 A4 Db5'),('D2','D4 F#4 A4 D5')]):
    T=73.9+i*2.05;L=2.1 if i<4 else 3.6;pl(T,L,6,c,42);pl(T,L*.9,7,r,54)
    for j,q in enumerate(c.split()*2):pl(T+j*.255,1.6,0,q if j<len(c.split()) else q.replace('5','6').replace('4','5'),44)
seq(75.0,.51,8,[('D6',1),('F#6',.5),('E6',.5),('D6',1),('A5',1),('-',1),('B5',1),('D6',1),('E6',2)],50)
for j,q in enumerate('D5 F#5 A5 D6 F#6 A6'.split()):pl(82.1+j*.13,2.6,3 if j%2 else 8,q,54)
def midi(p):
    m=mido.MidiFile(ticks_per_beat=480);tr=mido.MidiTrack();m.tracks.append(tr);ev=[]
    for c,i in INS.items():tr.append(mido.Message('program_change',channel=c,program=i));tr.append(mido.Message('control_change',channel=c,control=10,value=PAN[c]));tr.append(mido.Message('control_change',channel=c,control=91,value=70))
    rg=np.random.default_rng(3)
    for t,d,c,k,v in E:
        t=max(0,t+rg.normal(0,.006));ev+=[(t,1,mido.Message('note_on',channel=c,note=k,velocity=int(np.clip(v+rg.normal(0,3),1,127)))),(t+d,0,mido.Message('note_off',channel=c,note=k))]
    ev.sort(key=lambda e:(e[0],e[1]));last=0
    for t,_,g in ev:k=int(round(t*960));tr.append(g.copy(time=k-last));last=k
    m.save(p)
def load(p,sr=SR):
    r=subprocess.run(['ffmpeg','-v','error','-i',p,'-f','f32le','-ac','2','-ar',str(sr),'-'],capture_output=True,check=True).stdout;return np.frombuffer(r,np.float32).reshape(-1,2).copy()
def filt(x,lo=None,hi=None,o=2):
    if lo:x=sosfiltfilt(butter(o,lo,'high',fs=SR,output='sos'),x,axis=0)
    if hi:x=sosfiltfilt(butter(o,hi,'low',fs=SR,output='sos'),x,axis=0)
    return x.astype(np.float32)
db=lambda d:10**(d/20)
rms=lambda x:float(np.sqrt((x**2).mean())+1e-9)
def put(buf,x,t,g=1,fi=.01,fo=.05,pan=0):
    x=x.copy();a,b=int(fi*SR),int(fo*SR);x[:a]*=np.linspace(0,1,a)[:,None];x[-b:]*=np.linspace(1,0,b)[:,None];x*=g*np.array([min(1,1-pan),min(1,1+pan)],np.float32);i=int(t*SR);e=min(len(buf),i+len(x));buf[i:e]+=x[:e-i]
def main():
    os.makedirs(B,exist_ok=True);midi(f'{B}/score.mid')
    subprocess.run(['fluidsynth','-ni','-g','0.7','-r',str(SR),'-o','synth.reverb.room-size=0.75','-o','synth.reverb.level=0.55','-o','synth.reverb.damp=0.3','-F',f'{B}/score.wav','/usr/share/sounds/sf2/FluidR3_GM.sf2',f'{B}/score.mid'],check=True,capture_output=True)
    L=int(END*SR);M=load(f'{B}/score.wav')[:L];M=np.pad(M,((0,L-len(M)),(0,0)));M*=.062/rms(M)
    # voice: gentle high-pass, presence, evened phrase loudness, tiny room
    src=load(f'{A}/vo.mp3');V=np.zeros((L,2),np.float32);duck=np.zeros(L,np.float32)
    for a,b,t in VO:
        x=src[int(a*SR):int(b*SR)];x=filt(x,85);x=x+.28*filt(x,2500,7000);act=np.abs(x[:,0])>.02;x*=.125/rms(x[act]);x=np.tanh(x/.8)*.8;put(V,x,t,1,.02,.06)
        d=int(.045*SR);wet=np.zeros((len(x)+3*d,2),np.float32)
        for k,(g,p) in enumerate(((.07,.4),(.045,-.5),(.025,.2))):wet[d*(k+1):d*(k+1)+len(x)]+=filt(x,300,4500)*g*np.array([1-max(0,p),1+min(0,p)],np.float32)
        put(V,wet,t,1);i,e=int((t-.12)*SR),int((t+b-a+.15)*SR);duck[i:e]=1
    k=int(.18*SR);duck=np.convolve(duck,np.hanning(k)/np.hanning(k).sum(),'same').astype(np.float32)[:,None]
    mid=filt(M,350,3800);M=(M-mid*.60*duck)*(1-duck*(1-db(-7)))
    # effects
    X=np.zeros((L,2),np.float32);s=lambda q:load(f'{A}/sfx_{q}.mp3')
    def nrm(x,r):return x*(r/rms(x))
    nt=nrm(filt(s('night'),150),.010)
    for a,b in((0,40),(73.6,86)):
        t=a
        while t<b:
            d=min(13.2,b-t+.8);put(X,nt[:int(d*SR)],t,1,.8,.8);t+=12.4
    hop=s('hop1');hop/=np.abs(hop).max()
    for t in(10.25,10.95,11.55,18.25,18.95):put(X,hop,t-.02,.32,pan=.35)
    nb=s('nibble');nb=filt(nb,300);nb/=np.abs(nb).max();put(X,nb[:int(1.9*SR)],30.2,.13);put(X,nb[:int(1.5*SR)],37.9,.11)
    dp=s('drop');dp/=np.abs(dp).max();put(X,dp,32.35,.42,pan=-.35);put(X,dp[:int(1.4*SR)],36.95,.22)
    dk=s('drink');dk=filt(dk,120);dk/=np.abs(dk).max();put(X,dk,42.0,.16,.1,.4,-.2)
    put(X,nrm(s('under'),.022),49,1,.3,.8);put(X,nrm(filt(s('wind'),150),.020)[:int(8*SR)],55.2,1,.5,.9)
    sn=s('snow');sn/=np.abs(sn).max();put(X,sn[:int(3.0*SR)],55.4,.26,.05,.4,.25)
    # soft air for the iris transitions
    rg=np.random.default_rng(1)
    for t in(8,40,49,55.2,63.2,73.6):
        m=int(1.0*SR);w=filt(rg.normal(0,1,(m,2)).astype(np.float32),350,2600);w*=(np.sin(np.pi*np.linspace(0,1,m))**2)[:,None];put(X,nrm(w,.016),t-.5)
    Y=M+V+X*(1-duck*.62);f=int(1.4*SR);Y[-f:]*=np.linspace(1,0,f)[:,None]**1.3
    import wave
    def wr(p,z):
        with wave.open(p,'w') as w:w.setnchannels(2);w.setsampwidth(2);w.setframerate(SR);w.writeframes((np.clip(z,-1,1)*32767).astype('<i2').tobytes())
    wr(f'{B}/pre.wav',Y*.7)
    subprocess.run(['ffmpeg','-v','error','-y','-i',f'{B}/pre.wav','-af','loudnorm=I=-16:TP=-1.5:LRA=11','-ar',str(SR),f'{B}/mix.wav'],check=True)
    # clarity: voice vs everything else, 300-3800 Hz, only while she speaks
    act=np.zeros(L,bool)
    for a,b,t in VO:act[int(t*SR):int((t+b-a)*SR)]=1
    v=filt(V,300,3800)[act];o=filt(M+X*(1-duck*.62),300,3800)[act];print('voice over bed in speech band: %.1f dB'%(20*np.log10(rms(v)/rms(o))))
    for a,b,t in VO:
        i,e=int(t*SR),int((t+b-a)*SR);print('  %5.1fs %+.1f dB'%(t,20*np.log10(rms(filt(V[i:e],300,3800))/rms(filt((M+X*(1-duck*.62))[i:e],300,3800)))),end='')
    print();R=[round(20*np.log10(rms(Y[int(t*SR):int((t+2)*SR)])),1) for t in range(0,86,2)];print('2s levels dB',R)
main()
