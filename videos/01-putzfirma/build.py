# Timeline + Mix für "Wie verdient eine Putzfirma ihr Geld?". Schreibt src/data/putz.json und public/putz_mix.wav
import json,re,os,numpy as np
from scipy.io import wavfile
from scipy.signal import butter,lfilter
H=os.path.dirname(os.path.abspath(__file__)); P=os.path.abspath(H+'/../..')
L=json.load(open(H+'/lines.json',encoding='utf8')); FPS=30; SR=48000
HOT={'dreißig','paar','Verträge','fünfzehnhundert','achtzehntausend','Extras','Haken','Personal','sechzig','siebzig','fünf','fünfzehn','zwei','vier','schlau','Gegend','Arztpraxen','Zuverlässigkeit','niemand','Kommentare','Geld','Geheimnis'}
SHOW={'dreißig':'30','fünfzehnhundert':'1.500','achtzehntausend':'18.000','hundert':'100','sechzig':'60','siebzig':'70','fünf':'5','fünfzehn':'15','zwei':'2','vier':'4','Euro':'€'}
gap={'L01':0.3,'L02':0.45,'L03':0.55,'L04':0.25,'L05':0.5,'L06':0.35,'L07':0.5,'L08':0.45,'L09':0.6,'L10':0.3,'L11':0.35,'L12':0.4,'L13':0.35,'L14':0.6,'L15':0.4,'L16':0.35,'L17':0.4,'L18':0.25,'L19':0.6,'L20':0}
t=0.25; lines=[]; words=[]
for lid,v in L.items():
    d=v['dur']; lines.append({'id':lid,'s':round(t,3),'e':round(t+d,3)})
    toks=v['text'].split(); w8=[len(x)+2 for x in toks]; tot=sum(w8); c=t; ws=[]
    for x,w in zip(toks,w8):
        dd=d*w/tot; clean=re.sub(r'[.,:?!]','',x); punct=x[len(clean):]
        ws.append({'w':SHOW.get(clean,clean)+punct,'s':round(c,3),'e':round(c+dd,3),'hot':clean in HOT,'line':lid}); c+=dd
    words+=ws; v['words']=ws; t+=d+gap[lid]
end_vo=t; total=end_vo+2.6
def W(lid,i): return L[lid]['words'][i]['s']-0.06
panels=[('hook',0),('shrink',W('L02',0)),('question',W('L03',0)),('oneoff',W('L04',0)),('contract',W('L05',0)),('office',W('L06',0)),('monthly',W('L06',6)),
 ('yearly',W('L07',0)),('extras',W('L08',0)),('haken',W('L09',0)),('bar',W('L10',0)),('staff',W('L11',0)),('costs',W('L12',0)),('profit',W('L13',0)),
 ('perhour',W('L14',0)),('smart',W('L15',0)),('map',W('L16',0)),('doctor',W('L17',0)),('reliable',W('L18',0)),('angry',W('L19',0)),('cta',W('L20',0))]
out=[]
for i,(k,s) in enumerate(panels):
    e=panels[i+1][1] if i+1<len(panels) else total
    out.append({'key':k,'from':round(s*FPS),'dur':round(e*FPS)-round(s*FPS)})
out[0]['from']=0; out[0]['dur']=out[1]['from']
# Wortzeiten für Beats in Szenen (Frames)
beats={lid:[round(w['s']*FPS) for w in v['words']] for lid,v in L.items()}
os.makedirs(P+'/src/data',exist_ok=True)
json.dump({'total':round(total*FPS),'panels':out,'words':words,'lines':lines,'beats':beats},open(P+'/src/data/putz.json','w'),ensure_ascii=False)
# ---------- Ton ----------
N=int((total+0.5)*SR); mix=np.zeros((N,2),np.float32)
def load(p):
    sr,x=wavfile.read(p); x=x.astype(np.float32)/(32768 if x.dtype==np.int16 else 1)
    if x.ndim==1: x=np.stack([x,x],1)
    if sr!=SR: idx=(np.arange(int(len(x)*SR/sr))*sr/SR).astype(int); x=x[idx]
    return x
def put(x,at,g=1.0):
    p=max(0,int(at*SR)); x=x[:max(0,N-p)]*g; mix[p:p+len(x)]+=x
st=lambda m: np.stack([m,m],1).astype(np.float32)
tt=lambda d: np.arange(int(d*SR))/SR
def pop(f0=700):
    x=tt(0.12); return st(np.sin(2*np.pi*(f0+900*np.exp(-x*40))*x)*np.exp(-x*35))
def ding():
    x=tt(0.9); return st((np.sin(2*np.pi*1568*x)+0.6*np.sin(2*np.pi*2093*x)+0.3*np.sin(2*np.pi*3136*x))*np.exp(-x*5)*0.5)
def buzz():
    x=tt(0.45); return st(np.sign(np.sin(2*np.pi*110*x))*0.35*np.exp(-x*3)*(1-np.exp(-x*200)))
def tick():
    x=tt(0.04); return st(np.random.default_rng(1).standard_normal(len(x))*np.exp(-x*150)*0.5)
def stamp():
    x=tt(0.35); n=np.random.default_rng(2).standard_normal(len(x)); b,a=butter(2,500/(SR/2)); return st(lfilter(b,a,n)*np.exp(-x*14)*3+np.sin(2*np.pi*60*x)*np.exp(-x*12)*0.8)
# Musikbett: lockerer Pluck-Loop, 104 BPM, C–Am–F–G
bpm=104; beat=60/bpm; chords=[[60,64,67],[57,60,64],[53,57,60],[55,59,62]]
mf=lambda m: 440*2**((m-69)/12)
bed=np.zeros(N,np.float32); bass=np.zeros(N,np.float32)
nb=int(total/beat)+2
for b in range(nb):
    ch=chords[(b//4)%4]; at=int(b*beat*SR)
    for k,step in enumerate([0,0.5]):
        m=ch[(b*2+k)%3]+12; x=tt(0.35); s=(np.sin(2*np.pi*mf(m)*x)+0.3*np.sin(4*np.pi*mf(m)*x))*np.exp(-x*9)*0.18
        p=at+int(step*beat*SR); bed[p:p+len(s)]+=s[:max(0,N-p)]
    if b%2==0:
        x=tt(beat*1.8); s=np.sin(2*np.pi*mf(ch[0]-24)*x)*np.exp(-x*2.5)*0.35; bass[at:at+len(s)]+=s[:max(0,N-at)]
    x=tt(0.05); hh=np.random.default_rng(b).standard_normal(len(x))*np.exp(-x*90)*0.04; p=at+int(0.5*beat*SR); bed[p:p+len(hh)]+=hh[:max(0,N-p)]
music=(bed+bass); env=np.ones(N); env[:int(0.5*SR)]=np.linspace(0,1,int(0.5*SR)); env[-int(2.5*SR):]=np.linspace(1,0,int(2.5*SR))
# Ducking unter der Stimme
vo=np.zeros(N,np.float32)
for ln in lines:
    x=load(H+f"/vo/{ln['id']}.wav"); put(x,ln['s'],1.0); p=int(ln['s']*SR); vo[p:p+len(x)]=1
k=int(0.25*SR); duck=np.convolve(vo,np.ones(k)/k,'same'); g=0.55-0.3*np.clip(duck,0,1)
# Haken: Musik kurz weg
hk=[p for p in out if p['key']=='haken'][0]['from']/FPS; hs=int(hk*SR); g[hs:hs+int(1.3*SR)]*=0.15
mix+=st(music*env*g)
SFX=P+'/build/sfx/'; wh=load(SFX+'whoosh.wav')
F=lambda key: [p for p in out if p['key']==key][0]['from']/FPS
for p in out[1:]: put(wh,p['from']/FPS-0.08,0.12)
put(ding(),0.4,0.35); put(pop(500),F('shrink')+0.3,0.3)
for i in range(4): put(pop(300+i*60),F('shrink')+0.5+i*0.18,0.18)
put(pop(900),F('question')+0.1,0.35); put(buzz(),F('oneoff')+0.6,0.3); put(stamp(),F('contract')+0.25,0.8)
for i in range(5): put(tick(),F('office')+0.35+i*0.22,0.6)
put(ding(),F('monthly')+0.4,0.3)
for i in range(12): put(tick(),F('yearly')+0.1+i*0.08,0.35)
put(ding(),F('yearly')+1.1,0.4)
for i in range(4): put(pop(600+i*120),F('extras')+0.6+i*0.55,0.3)
put(load(SFX+'sub_boom.wav'),F('haken'),0.55); put(buzz(),F('haken')+0.1,0.25)
for i in range(4): put(pop(400+i*80),F('staff')+0.35+i*0.45,0.25)
for i in range(5): put(pop(500+i*90),F('costs')+0.3+i*0.42,0.25)
put(pop(250),F('profit')+0.4,0.4); put(buzz(),F('perhour')+0.9,0.2)
put(ding(),F('smart')+0.2,0.35)
for i in range(4): put(pop(700+i*50),F('map')+0.5+i*0.25,0.2)
put(ding(),F('doctor')+0.6,0.25); put(load(SFX+'clock_tick.wav'),F('reliable'),0.35)
put(load(SFX+'door_slam.wav'),F('angry')+0.3,0.3); put(pop(800),F('cta')+0.2,0.35); put(ding(),F('cta')+0.5,0.25)
pk=np.abs(mix).max(); mix=mix/pk*0.9 if pk>0.9 else mix
wavfile.write(P+'/public/putz_mix_raw.wav',SR,(mix*32767).astype(np.int16))
os.system(f'ffmpeg -v error -y -i {P}/public/putz_mix_raw.wav -af "loudnorm=I=-15:TP=-1.5:LRA=9,alimiter=limit=0.89:level=false" -ar 48000 {P}/public/putz_mix.wav && rm {P}/public/putz_mix_raw.wav')
print('total %.1fs, %d panels, VO bis %.1fs'%(total,len(out),end_vo)); print([(p['key'],round(p['from']/30,2)) for p in out])
