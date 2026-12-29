import re,glob
def rows(path,multi=False):
    out=[]
    for ln,l in enumerate(open(path),1):
        l=l.rstrip('\n')
        if not l.strip(): continue
        if l[0]=='#':
            a=[x.strip() for x in l[1:].split('|')]
            d={'num':int(a[0]),'w':[],'s':[],'q':[],'g':[]}
            if len(a)==3 and re.fullmatch(r'\d+[ab]',a[1]): d['id']=a[1]; d['t']=a[2]
            else:
                d['t']=a[1]
                if len(a)>2: d['hu']=a[2]
            out.append(d); continue
        k,v=l[0],l[3:]; assert l[1:3]==': ',(path,ln,l)
        if k in 'ws':
            p=v.split(' = '); assert len(p)==2,(path,ln,l); d[k].append(p)
        elif k=='q':
            p=[x.strip() for x in v.split('|')]; assert len(p)==4 and len(set(p[1:]))==3,(path,ln,l); d['q'].append(p)
        elif k=='g': d['g'].append(v)
        elif k=='o': d['o']=v
        elif k=='n': d['note']=v
        elif k=='r': d['r']=1
        else: raise SystemExit((path,ln,l))
    return out
def load():
    L=[d for f in('content/1.txt','content/2.txt') for d in rows(f) if 'r' not in d]
    T=rows('content/3.txt'); R=rows('content/readings.txt')
    assert len(L)==43 and len(T)==40 and len(R)==14
    for i,d in enumerate(L): d['id']='L%d'%(i+1)
    for i,d in enumerate(R): d['id']='R%d'%(i+1)
    assert [t['id'] for t in T]==[f'{i}{h}' for i in range(1,21) for h in 'ab']
    for d in L+T: assert len(d['w'])>=8 and len(d['s'])>=5 and len(d['q'])>=2,d['t']
    for d in L+T+R: d.pop('num')
    return L,T,R
