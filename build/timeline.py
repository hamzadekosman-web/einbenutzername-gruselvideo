import json,re,os
B=os.path.dirname(os.path.abspath(__file__)); L=json.load(open(B+'/lines.json',encoding='utf-8'))
FPS=30; GAP=0.22; shots=[]; words=[]; vo=[]; t=0.0; over=0
for ln in open(B+'/shots.txt'):
    k,a,b,ls=ln.strip().split('|'); orig=float(b)-float(a); ids=[x for x in ls.split(',') if x]
    sp=sum(L[i]['dur'] for i in ids)+GAP*max(0,len(ids)-1)
    dur=max(orig, sp+0.25) if ids else orig
    if dur>orig: over+=dur-orig
    fr=round(dur*FPS); dur=fr/FPS
    # center-ish: start a bit after cut, spread remaining slack between lines
    slack=dur-sp-0.15 if ids else 0; gap=GAP+(min(slack,0.6*len(ids))/max(1,len(ids)) if ids else 0)
    c=t+0.08; lines=[]
    for i in ids:
        d=L[i]['dur']; vo.append({'id':i,'at':round(c,3)}); lines.append({'id':i,'s':round(c-t,3),'e':round(c-t+d,3)})
        toks=L[i]['cap'].split(); w8=[len(re.sub(r'\^[rb]','',x))+2 for x in toks]; tot=sum(w8); cc=c
        for x,w in zip(toks,w8):
            hot=None; m=re.search(r'\^([rb])$',x)
            if m: hot=m.group(1); x=x[:-2]
            dd=d*w/tot; words.append({'w':x,'s':round(cc,3),'e':round(cc+dd,3),**({'hot':hot} if hot else {})}); cc+=dd
        c+=d+gap
    shots.append({'key':k,'from':round(t*FPS),'dur':fr,'lines':lines}); t+=dur
json.dump(shots,open(B+'/../src/data/shots.json','w'),ensure_ascii=False)
json.dump(words,open(B+'/../src/data/words.json','w'),ensure_ascii=False)
json.dump(vo,open(B+'/vo_events.json','w'))
print('total %.1fs, stretched %.1fs over original'%(t,over))
