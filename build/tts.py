import sys,subprocess,os,json,re
B=os.path.dirname(os.path.abspath(__file__)); TT=os.environ.get('TTS_DIR',os.path.expanduser('~/.cache/piper'))
model=[f for f in os.listdir(TT+'/voice') if f.endswith('.onnx')][0]
os.makedirs(B+'/vo',exist_ok=True); out={}
fx={'narr':'asetrate=22050*0.93,aresample=48000,atempo=1.0','kid':'asetrate=22050*1.28,aresample=48000,atempo=0.82','monster':'asetrate=22050*0.7,aresample=48000,atempo=1.2,aecho=0.8:0.6:60:0.4','silbon':'asetrate=22050*0.82,aresample=48000,atempo=1.0,aecho=0.8:0.7:90:0.45'}
for ln in open(B+'/lines.txt',encoding='utf-8'):
    ln=ln.rstrip('\n')
    if not ln: continue
    p=ln.split('|'); lid,cap=p[0],p[1]; say=p[2] if len(p)>2 and p[2] else re.sub(r'\^[rb]','',cap).replace('„','').replace('“','')
    voice=p[3] if len(p)>3 else 'narr'
    raw=f'{B}/vo/{lid}_raw.wav'; fin=f'{B}/vo/{lid}.wav'
    subprocess.run([TT+'/piper/piper','-m',TT+'/voice/'+model,'-f',raw,'--length_scale','1.05','--sentence_silence','0'],input=say.encode(),capture_output=True,check=True)
    subprocess.run(['ffmpeg','-v','error','-y','-i',raw,'-af',fx[voice]+',silenceremove=start_periods=1:start_threshold=-45dB,areverse,silenceremove=start_periods=1:start_threshold=-45dB,areverse,loudnorm=I=-16:TP=-1.5','-ar','48000','-ac','1',fin],check=True)
    d=float(subprocess.run(['ffprobe','-v','error','-show_entries','format=duration','-of','csv=p=0',fin],capture_output=True,text=True).stdout)
    out[lid]={'cap':cap,'dur':round(d,3),'voice':voice}
json.dump(out,open(B+'/lines.json','w'),ensure_ascii=False,indent=0)
print(len(out),'lines', round(sum(v['dur'] for v in out.values()),1),'s speech')
