# Timeline + Mix für den Phantom-Test. Schreibt src/data/phantom.json und public/phantom_mix.wav
import json,re,os,numpy as np
from scipy.io import wavfile
H=os.path.dirname(os.path.abspath(__file__)); P=os.path.abspath(H+'/../..')
L=json.load(open(H+'/lines.json',encoding='utf8')); FPS=30; SR=48000
HOT={'vierzig','Mord','Phantom','nie','Wattestäbchen'}
# Zeitplan der Zeilen
gaps={'P01':0.35,'P02':0.3,'P03':0.35,'P04':0.45,'P05':0.25,'P06':1.0,'P07':0.0}
t=0.35; lines=[]; words=[]
for lid,v in L.items():
    d=v['dur']; lines.append({'id':lid,'s':t,'e':t+d})
    toks=v['text'].split(); w8=[len(x)+2 for x in toks]; tot=sum(w8); c=t; ws=[]
    for x,w in zip(toks,w8):
        dd=d*w/tot; clean=re.sub(r'[.,:]','',x); ws.append({'w':x,'s':round(c,3),'e':round(c+dd,3),'hot':clean in HOT}); c+=dd
    words+=ws; v['words']=ws; t+=d+gaps[lid]
end_vo=t; total=end_vo+2.6
W=lambda lid,i: L[lid]['words'][i]['s']-0.05
panels=[('office',0),('board',W('P01',5)),('swab',W('P02',0)),('map',W('P02',4)),('window',W('P03',0)),('safe',W('P03',1)),('siren',W('P03',2)),('cap',W('P03',4)),
 ('press',W('P04',0)),('paper',W('P04',4)),('detective',W('P05',0)),('shock',W('P06',0)),('eyes',W('P06',3)),('black',L['P06']['words'][-1]['e']+0.15),('factory',W('P07',0)),('swabbox',W('P07',4)),('cta',end_vo+0.25)]
out=[]
for i,(k,s) in enumerate(panels):
    e=panels[i+1][1] if i+1<len(panels) else total
    out.append({'key':k,'from':round(s*FPS),'dur':round(e*FPS)-round(s*FPS)})
out[0]['from']=0
json.dump({'total':round(total*FPS),'panels':out,'words':words,'lines':lines},open(P+'/src/data/phantom.json','w'),ensure_ascii=False)
# Mix
N=int((total+0.5)*SR); mix=np.zeros((N,2),np.float32)
def load(p):
    sr,x=wavfile.read(p); x=x.astype(np.float32)/(32768 if x.dtype==np.int16 else 1)
    if x.ndim==1: x=np.stack([x,x],1)
    if sr!=SR: idx=(np.arange(int(len(x)*SR/sr))*sr/SR).astype(int); x=x[idx]
    return x
def put(x,at,g=1.0,fade_out=None):
    p=int(at*SR); x=x[:max(0,N-p)]*g
    if fade_out: n=min(len(x),int(fade_out*SR)); x[-n:]*=np.linspace(1,0,n)[:,None]
    mix[p:p+len(x)]+=x
SFX=P+'/build/sfx/'
for ln in lines: put(load(H+f"/vo/{ln['id']}.wav"),ln['s'],1.0)
bed=load(SFX+'drone_tense.wav'); 
while len(bed)<N: bed=np.concatenate([bed,bed])
fade=np.ones(N); fade[:SR]=np.linspace(0,1,SR); fade[-2*SR:]=np.linspace(1,0,2*SR)
mix+=bed[:N]*0.22*fade[:,None]
for p in out[1:]:
    if p['key'] not in ('black',): put(load(SFX+'whoosh.wav'),p['from']/FPS-0.05,0.18)
sb=load(SFX+'sub_boom.wav')
put(sb,[p for p in out if p['key']=='map'][0]['from']/FPS,0.5)
put(load(SFX+'glass_tap.wav'),[p for p in out if p['key']=='window'][0]['from']/FPS,0.5)
put(load(SFX+'door_slam.wav'),[p for p in out if p['key']=='safe'][0]['from']/FPS,0.35)
put(sb,[p for p in out if p['key']=='cap'][0]['from']/FPS,0.6)
put(load(SFX+'heartbeat_fast.wav'),[p for p in out if p['key']=='detective'][0]['from']/FPS,0.45,fade_out=0.5)
put(load(SFX+'stinger_jumpscare.wav'),[p for p in out if p['key']=='shock'][0]['from']/FPS,0.35)
put(load(SFX+'silence_drop.wav'),[p for p in out if p['key']=='black'][0]['from']/FPS,0.5)
put(load(SFX+'riser.wav'),[p for p in out if p['key']=='black'][0]['from']/FPS-0.2,0.3,fade_out=0.3)
put(sb,[p for p in out if p['key']=='swabbox'][0]['from']/FPS,0.7)
put(load(SFX+'music_box_eerie.wav'),[p for p in out if p['key']=='factory'][0]['from']/FPS,0.25,fade_out=1.5)
pk=np.abs(mix).max(); mix=mix/pk*0.89 if pk>0.89 else mix
wavfile.write(P+'/public/phantom_mix.wav',SR,(mix*32767).astype(np.int16))
print('total %.1fs, %d panels'%(total,len(out))); print([(p['key'],round(p['from']/30,2)) for p in out])
