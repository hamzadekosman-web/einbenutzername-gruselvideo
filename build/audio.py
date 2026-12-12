import json,os,subprocess,numpy as np
from scipy.io import wavfile
from scipy.signal import butter,sosfilt
B=os.path.dirname(os.path.abspath(__file__)); SR=48000; R=np.random.default_rng(3)
def t(d): return np.arange(int(SR*d))/SR
def lp(x,f): return sosfilt(butter(4,f,'low',fs=SR,output='sos'),x)
def hp(x,f): return sosfilt(butter(4,f,'high',fs=SR,output='sos'),x)
def save(n,x,db=-4):
    x=x/(np.abs(x).max()+1e-9)*10**(db/20); wavfile.write(f'{B}/sfx/{n}.wav',SR,(np.stack([x,x],1)*32767).astype(np.int16))
def verb(x,s=1.5,m=0.35):
    ir=R.standard_normal(int(SR*s))*np.exp(-np.linspace(0,6,int(SR*s))); ir=lp(ir,5000); y=np.convolve(x,ir)[:len(x)+int(SR*s*0.5)]; y/=np.abs(y).max()+1e-9
    return np.pad(x,(0,len(y)-len(x)))*(1-m)+y*m
# Pfeifmelodie (absteigend, unheimlich)
notes=[(1318,0.35),(1174,0.35),(1046,0.35),(987,0.5),(880,0.25),(830,0.7)]; ws=[]
for fr,d in notes:
    tt=t(d); f0=fr*(1+0.012*np.sin(2*np.pi*5.5*tt)); ph=2*np.pi*np.cumsum(f0)/SR
    ws.append((np.sin(ph)+0.04*R.standard_normal(len(tt)))*np.minimum(1,np.minimum(tt/0.04,(d-tt)/0.06)))
save('whistle',verb(np.concatenate(ws),2.0,0.4))
# Schlittenglocken (Klingeln)
out=np.zeros(int(SR*2.5))
for i in range(40):
    p=int(R.random()*(len(out)-SR*0.4)); tt=t(0.35); s=sum(np.sin(2*np.pi*f*tt)*np.exp(-tt*k) for f,k in [(2650,14),(4100,18),(5300,22),(3300,16)]); out[p:p+len(s)]+=s*R.uniform(0.3,1)
save('sleigh_bells',hp(out,1500)*np.minimum(1,t(2.5)/0.1))
# Luft entweicht
tt=t(1.6); save('air_hiss',hp(R.standard_normal(len(tt)),2500)*np.exp(-tt*1.8)*np.minimum(1,tt/0.03)+lp(R.standard_normal(len(tt)),300)*np.exp(-tt*4)*0.5)
# Knochenklappern
out=np.zeros(int(SR*2.0))
for i in range(60):
    p=int(R.random()*(len(out)-SR*0.1)); tt=t(0.05); s=(np.sin(2*np.pi*R.uniform(900,2200)*tt)+hp(R.standard_normal(len(tt)),2000)*0.5)*np.exp(-tt*120); out[p:p+len(s)]+=s
save('bones_clatter',out)
# Stoff reißt
tt=t(0.7); save('cloth_rip',hp(R.standard_normal(len(tt)),900)*(0.5+0.5*np.sign(np.sin(2*np.pi*38*tt)))*np.exp(-tt*3))
# Stimme zusammenbauen
L=json.load(open(B+'/lines.json')); ev=json.load(open(B+'/vo_events.json')); end=max(e['at']+L[e['id']]['dur'] for e in ev)+2
vo=np.zeros(int(SR*end))
for e in ev:
    sr,x=wavfile.read(f"{B}/vo/{e['id']}.wav"); x=x.astype(np.float32)/32768; p=int(e['at']*SR); vo[p:p+len(x)]+=x
wavfile.write(B+'/vo.wav',SR,(np.clip(vo,-1,1)*32767).astype(np.int16))
# Effekt-Zeitplan nach Szenen
S={s['key']:s for s in json.load(open(B+'/../src/data/shots.json'))}
def T(k,frac=0.0,line=None,add=0.0):
    s=S[k]; base=s['from']/30
    if line is not None: return round(base+s['lines'][line]['s']+add,3)
    return round(base+s['dur']/30*frac+add,3)
total=sum(s['dur'] for s in S.values())/30
E=[]
def a(sfx,at,gain=None,bed=False,dur=None,beat=''):
    e={'sfx':sfx,'at':at,'beat':beat,'bed':bed}
    if gain is not None: e['gain']=gain
    if dur: e['dur']=dur
    E.append(e)
a('drone_low',0,-19,True,total,'Grund-Drone')
a('drone_tense',T('house_red',0.55),-20,True,T('fold_horns',1)-T('house_red',0.55),'Spannung ab rotem Licht')
a('wind',T('house_multi'),-24,True,total-T('house_multi'),'Wind')
a('riser',0.2,-14,beat='Räder'); a('glitch_hit',T('cards_vortex'),-6); a('whoosh',T('cards_vortex',0.2),-8); a('whoosh',T('cards_final'),-10); a('sub_boom',T('cards_final',0.1),-8)
a('sub_boom',T('phone'),-10); a('reverse_swell',T('house_red',0.3),-10); a('sub_boom',T('house_red',0.55),-4); a('glitch_hit',T('house_red',0.55),-12)
a('sleigh_bells',T('facade_tilt'),-8)
a('stinger_jumpscare',T('title_n1'),-3); a('scream_monster',T('title_n1',0.1),-12)
a('chains_drag',T('scroll_you'),-16); a('whoosh',T('house_n1_roof'),-12)
for k in ['title_n2','title_n3','title_n4']: a('sub_boom',T(k),-8)
a('breathing_monster',T('title_n2'),-12); a('bones_clatter',T('title_n3'),-12); a('scream_monster',T('title_n4'),-14)
a('whisper',T('kids_scared',0.3),-10); a('heartbeat',T('empty_street'),-10)
a('stinger_jumpscare',T('title_n5'),-5); a('footstep_snow',T('hide_santa'),-12); a('heartbeat_fast',T('roof_eyes'),-10); a('reverse_swell',T('roof_eyes',0.2),-10)
a('sub_boom',T('title_s1'),-6); a('whoosh',T('title_s1'),-10); a('whoosh',T('s1_flying'),-12)
a('glass_tap',T('n2_frozen'),-14)
a('chains_drag',T('chain_s1',line=0),-8); a('scream_monster',T('chain_s1',line=0,add=0.9),-14); a('door_slam',T('chain_s1',line=1),-8)
a('scream_monster',T('s2_lamppost'),-12); a('door_slam',T('s2_lamppost',0.3),-6); a('whoosh',T('s2_lamppost',0.7),-8)
a('door_slam',T('catch_lamppost',0.3),-4); a('door_slam',T('s2_sack',0.8),-10)
a('crying_distant',T('s3_drain'),-6); a('crying_distant',T('s3_listen'),-12); a('whoosh',T('s3_away'),-14)
a('reverse_swell',T('s4_rise'),-8); a('sub_boom',T('s4_rise',line=1),-6)
a('chains_drag',T('s4_chained'),-8); a('door_slam',T('s4_chained',line=1),-8)
a('glitch_hit',T('scroll_cross'),-16); a('heartbeat',T('sack_pulse'),-6)
a('footstep_heavy',T('n1_approach'),-8); a('sleigh_bells',T('n1_approach'),-14); a('breathing_monster',T('n1_approach',line=1),-10)
a('whistle',T('street_notes',line=0),-16); a('whistle',T('far_close'),-8); a('sub_boom',T('title_s5'),-6); a('whistle',T('title_s5'),-12)
a('whoosh',T('s5_catch_n2'),-8); a('door_slam',T('s5_catch_n2',line=1),-8); a('bones_clatter',T('sack_four'),-10)
a('whistle',T('n3_whistle',line=1),-4); a('bones_clatter',T('n3_whistle',line=1,add=0.4),-8)
a('scream_monster',T('n4_charge'),-14); a('footstep_heavy',T('n4_charge'),-10); a('door_slam',T('n4_charge',0.55),-6)
a('whisper',T('n5_voice',0.6),-6); a('sub_boom',T('s5_angry'),-8); a('door_slam',T('s5_bag_n5',0.5),-10)
a('heartbeat',T('two_monsters'),-10); a('whistle',T('s5_whistle'),-4)
a('sleigh_bells',T('bells'),-2); a('sleigh_bells',T('bells',add=1.5),-4); a('sleigh_bells',T('bells',line=1),-4)
a('chains_drag',T('chain_neck'),-4); a('chains_drag',T('drag_santa'),-8); a('air_hiss',T('drag_santa',0.45),-6)
a('heartbeat_fast',T('kids_exposed'),-8); a('cloth_rip',T('sack_rip',0.2),-4); a('bones_clatter',T('sack_rip',line=1),-4)
a('silence_drop',T('s5_down')); a('door_slam',T('stuff_s5',0.8),-10); a('heartbeat_fast',T('reach_brother'),-6)
a('whistle',T('whistle_sack',line=0),-8); a('cloth_rip',T('bony_hand',0.05),-6); a('sleigh_bells',T('bony_hand',0.55),-8)
a('sleigh_bells',T('bells_fall'),-12); a('door_slam',T('fight_roof'),-10); a('whoosh',T('fight_roof',0.3),-10)
a('whoosh',T('thrown_climb'),-8); a('door_slam',T('thrown_climb',0.4),-6)
a('whisper',T('count_bones'),-8); a('bones_clatter',T('count_bones',0.3),-12); a('flesh_slash',T('bite_arm'),-4); a('scream_monster',T('bite_arm',0.05),-8)
a('whisper',T('count_206'),-8); a('sub_boom',T('count_206',line=2,add=0.8),-4); a('door_slam',T('fold_horns',line=1,add=0.4),-8)
a('music_box_eerie',T('survived'),-10); a('whistle',T('fold_leave'),-14); a('sub_boom',T('brother_whisper',line=1),-10)
json.dump({'vo':B+'/vo.wav','events':E},open(B+'/timeline.json','w'),indent=0,ensure_ascii=False)
print(len(E),'events', round(total,1),'s')
