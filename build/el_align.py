import json,math,numpy as np
sil=[tuple(map(float,l.split())) for l in open('el/sil.txt')]
D=314.749
segs=[];cur=0
for a,b in sil: segs.append((cur,a));cur=b
segs.append((cur,D))
L=json.load(open('/home/user/video-projekt/build/lines.json'))
ids=list(L); nd=json.load(open('el/numdur.json'))
items=[]
for j,lid in enumerate(ids):
    items.append(('n',nd[str(j+1)],j+1)); items.append(('l',L[lid]['dur'],lid))
S=len(segs);I=len(items)
par={'n':[0.35,1.0],'l':[0.1,1.4]}
for it in range(4):
    INF=1e18;dp=np.full((S+1,I+1),INF);bk=np.zeros((S+1,I+1),int);dp[0,0]=0
    for j in range(I):
        kind,p,_=items[j];a,b=par[kind];pred=a+b*p
        maxg=2 if kind=='n' else 8
        for i in range(S):
            if dp[i,j]>=INF: continue
            for k in range(i+1,min(S,i+maxg)+1):
                obs=segs[k-1][1]-segs[i][0]
                c=math.log(obs/pred)**2+(3 if kind=='n' and k-i>1 else 0)
                if dp[i,j]+c<dp[k,j+1]: dp[k,j+1]=dp[i,j]+c;bk[k,j+1]=i
    k=S;res=[]
    for j in range(I,0,-1):
        i=bk[k,j];res.append((items[j-1],segs[i][0],segs[k-1][1],k-i));k=i
    res=res[::-1]
    for kind in 'nl':
        xs=np.array([r[0][1] for r in res if r[0][0]==kind]);ys=np.array([r[2]-r[1] for r in res if r[0][0]==kind])
        b,a=np.polyfit(xs,ys,1);par[kind]=[max(0,a),b]
    print(it,round(dp[S,I],2),par)
out=[];bad=[]
for (kind,p,name),s,e,n in res:
    a,b=par[kind];pred=a+b*p;r=(e-s)/pred
    if kind=='l': out.append({'id':name,'s':float(s),'e':float(e),'n':int(n),'ratio':round(r,2)})
    if abs(math.log(r))>0.35: bad.append((kind,name,round(s,1),round(e-s,2),round(pred,2),n))
json.dump(out,open('el/align.json','w'),indent=0)
print('suspicious:',bad)
