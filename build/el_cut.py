import json,subprocess,os,sys
B=os.path.dirname(os.path.abspath(__file__)); SP=os.environ.get('EL_DIR',B+'/el')
TEMPO=float(sys.argv[1]) if len(sys.argv)>1 else 1.0
A={x['id']:x for x in json.load(open(SP+'/align.json'))}
A['L42']['e']=137.27; A['L92']['s']=304.16; A['L95']['s']=313.28; A['L95']['e']=314.58
P=json.load(open(B+'/lines_piper.json'))
fx={'narr':'','kid':'rubberband=pitch=1.3:formant=shifted,','monster':'rubberband=pitch=0.72,aecho=0.8:0.6:60:0.35,','silbon':'rubberband=pitch=0.85,aecho=0.8:0.7:90:0.4,'}
out={}
for lid,v in P.items():
    s=A[lid]['s']-0.04; e=A[lid]['e']+0.08; fin=f'{B}/vo/{lid}.wav'
    af=fx[v['voice']]+(f'atempo={TEMPO},' if TEMPO!=1 else '')+'silenceremove=stop_periods=-1:stop_duration=0.18:stop_threshold=-42dB:stop_silence=0.16,afade=t=in:d=0.02,areverse,afade=t=in:d=0.06,areverse,loudnorm=I=-16:TP=-1.5'
    subprocess.run(['ffmpeg','-v','error','-y','-ss',f'{s:.3f}','-to',f'{e:.3f}','-i',SP+'/full.wav','-af',af,'-ar','48000','-ac','1',fin],check=True)
    d=float(subprocess.run(['ffprobe','-v','error','-show_entries','format=duration','-of','csv=p=0',fin],capture_output=True,text=True).stdout)
    out[lid]={**v,'dur':round(d,3)}
json.dump(out,open(B+'/lines.json','w'),ensure_ascii=False,indent=0)
print('speech %.1fs'%sum(x['dur'] for x in out.values()))
