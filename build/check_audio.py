import sys,json,subprocess,random,re,difflib,time
from multiprocessing import Process,Queue
W=sys.argv[1]+'/sherpa-onnx-whisper-small'
D=json.load(open('site/data.json'));sys.path.insert(0,'build')
random.seed(4)
S=[(p,h) for p in D['audio'] for h in D['audio'][p] if len(h)>30]; random.shuffle(S)
def norm(s): return re.sub(r'[^a-záéíóöőúüű0-9 ]','',s.lower())
def run(items,q,end):
    import sherpa_onnx,numpy as np
    r=sherpa_onnx.OfflineRecognizer.from_whisper(encoder=W+'/small-encoder.int8.onnx',decoder=W+'/small-decoder.int8.onnx',tokens=W+'/small-tokens.txt',language='hu',num_threads=1)
    for p,h in items:
        if time.time()>end: break
        o,l=D['audio'][p][h]
        with open(f'site/audio/{p}.mp3','rb') as f: f.seek(o); b=f.read(l)
        x=np.frombuffer(subprocess.run(['ffmpeg','-loglevel','error','-i','-','-f','f32le','-ar','16000','-ac','1','-'],input=b,stdout=subprocess.PIPE).stdout,dtype='f4')
        s=r.create_stream(); s.accept_waveform(16000,x); r.decode_stream(s)
        q.put((difflib.SequenceMatcher(None,norm(h),norm(s.result.text)).ratio(),p,h,s.result.text))
    q.put(None)
q=Queue();end=time.time()+50
P=[Process(target=run,args=(S[i::4],q,end)) for i in range(4)];[p.start() for p in P]
res=[];n=0
while n<4:
    x=q.get()
    if x is None:n+=1
    else:res.append(x)
res.sort();print(len(res),'checked; mean',sum(x[0] for x in res)/len(res),'below .8:',sum(x[0]<.8 for x in res))
for x in res[:14]:print(round(x[0],2),*x[1:],sep=' | ')
