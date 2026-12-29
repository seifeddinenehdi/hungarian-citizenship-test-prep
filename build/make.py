import sys,json,subprocess,io,os,wave,re
sys.path.insert(0,'build')
from multiprocessing import Pool
from parse import load; from say import say; from sounds import ABC,PAIRS
TTS=sys.argv[1]
L,T,R=load()
packs={}
def add(p,h,v,sp): packs.setdefault(p,{}).setdefault(h,(v,sp))
for g in(L,T,R):
    for d in g:
        for h,_ in d['w']: add(d['id'],h,'anna',.8)
        if 'o' in d: add(d['id'],d['o'],'imre',.9)
        for i,(h,_) in enumerate(d['s']): add(d['id'],h,'anna' if i%2==0 else 'imre',.88)
for a in ABC: add('ABC',a[2],'anna',.75)
for a in PAIRS: add('ABC',a[0],'anna',.75); add('ABC',a[2],'anna',.75)
E={}
def engine(v):
    if v not in E:
        import sherpa_onnx as s
        d=f'{TTS}/vits-piper-hu_HU-{v}-medium'
        E[v]=s.OfflineTts(s.OfflineTtsConfig(model=s.OfflineTtsModelConfig(vits=s.OfflineTtsVitsModelConfig(model=f'{d}/hu_HU-{v}-medium.onnx',tokens=f'{d}/tokens.txt',data_dir=f'{d}/espeak-ng-data'),num_threads=1)))
    return E[v]
def one(p):
    import numpy as np
    idx={};off=0;out=open(f'site/audio/{p}.mp3','wb')
    for h,(v,sp) in packs[p].items():
        t=say(h); t=t if t[-1] in '.!?;' else t.rstrip(',:')+'.'
        r=engine(v).generate(t,sid=0,speed=sp); x=np.array(r.samples); assert len(x)>2000,h
        x=np.concatenate([np.zeros(2200),x/max(.2,abs(x).max())*.85,np.zeros(3300)])
        raw=(x*32767).astype('<i2').tobytes()
        b=subprocess.run(['ffmpeg','-loglevel','error','-f','s16le','-ar',str(r.sample_rate),'-ac','1','-i','-','-c:a','libmp3lame','-b:a','40k','-write_xing','0','-id3v2_version','0','-f','mp3','-'],input=raw,stdout=subprocess.PIPE,check=True).stdout
        out.write(b); idx[h]=[off,len(b)]; off+=len(b)
    return p,idx
def sched():
    D=[]; add=lambda k,**a: D.append(dict(k=k,**a))
    def week(ls,r,pat):
        for x in pat:
            if isinstance(x,int): add('L',u=[ls[x]])
            elif x=='R': add('R',u=ls,r=r)
            else: add('U',u=[ls[i] for i in x])
    ids=[d['id'] for d in L]
    week(ids[:4],'R1',[0,1,(0,1),2,3,(2,3),'R'])
    for i in range(13): week(ids[4+3*i:7+3*i],f'R{i+2}',[0,(0,),1,(1,),2,(2,),'R'])
    for i in range(10):
        a,b=2*i+1,2*i+2
        add('T',u=[f'{a}a']);add('T',u=[f'{a}b']);add('W',u=[f'{a}a',f'{a}b'])
        add('T',u=[f'{b}a']);add('T',u=[f'{b}b']);add('W',u=[f'{b}a',f'{b}b'])
        add('X',u=[f'{a}a',f'{a}b',f'{b}a',f'{b}b'])
    for i in range(5): add('V',u=[f'{t}{h}' for t in range(4*i+1,4*i+5) for h in 'ab'])
    for k in 'MW MO Z MW MO Z F MO C'.split(): add(k,u=[])
    assert len(D)==182,len(D)
    return D
if __name__=='__main__':
    os.makedirs('site/audio',exist_ok=True); ps=sorted(packs,key=lambda p:-len(packs[p]))
    A={}
    if len(sys.argv)>2: # rebuild only the named packs
        A=json.load(open('site/data.json'))['audio']; ps=sys.argv[2].split(',')
    with Pool(4) as po: A.update(po.imap_unordered(one,ps))
    S={h:say(h) for g in(L,T,R) for d in g for h,_ in d['s'] if say(h)!=h}
    json.dump(dict(L=L,T=T,R=R,abc=ABC,pairs=PAIRS,days=sched(),say=S,audio=A),open('site/data.json','w'),ensure_ascii=False,separators=(',',':'))
    print(sum(len(v) for v in packs.values()),'clips')
