import re
U=['','egy','kettő','három','négy','öt','hat','hét','nyolc','kilenc']
T1=['','tizen','huszon','harminc','negyven','ötven','hatvan','hetven','nyolcvan','kilencven']
def n(x):
    if x==0: return 'nulla'
    r=''
    if x>=1000: r+=('' if x//1000==1 else n(x//1000).replace('kettő','két'))+'ezer'; rest=x%1000; r+=('-' if x>2000 and rest else ''); x=rest
    if x>=100: r+=('' if x//100==1 else U[x//100].replace('kettő','két'))+'száz'; x%=100
    if x==10: return r+'tíz'
    if x==20: return r+'húsz'
    return r+T1[x//10]+U[x%10]
O={1:'első',2:'második'}
OU=['','egyedik','kettedik','harmadik','negyedik','ötödik','hatodik','hetedik','nyolcadik','kilencedik']
def o(x):
    if x in O: return O[x]
    if x%10: return n(x-x%10).replace('tíz','tizen').replace('húsz','huszon')*(x>9)+OU[x%10]
    return {10:'tizedik',20:'huszadik',30:'harmincadik'}[x]
def day(x): return 'elseje' if x==1 else o(x)+('a' if re.search('[aou]',o(x)[-5:]) else 'e')
M='január|február|március|április|május|június|július|augusztus|szeptember|október|november|december'
ROM={'II':2,'IV':4,'LV':55}
def say(t):
    t0=t
    t=t.replace('1848-49. évi','ezernyolcszáznegyvennyolc-negyvenkilences').replace('1956. évi f','ezerkilencszázötvenhatos f').replace('1990. évi r','ezerkilencszázkilencvenes r')
    t=re.sub(r'\b(II|IV|LV)\. ',lambda m:o(ROM[m[1]])+' ',t)
    t=re.sub(r'(\d) (\d{3})\b',r'\1\2',t)
    def d(m):
        x=int(m[2]); s=m[3]
        if s in('-án','-én','-jén'): r='elsején' if x==1 else day(x)[:-1]+('á' if day(x)[-1]=='a' else 'é')+'n'
        elif s in('-ét','-át'): r=day(x)[:-1]+('á' if day(x)[-1]=='a' else 'é')+'t'
        else: r=day(x)
        return m[1]+' '+r
    t=re.sub(r'(\d{4})\. (?=(?:'+M+r')|évi)',lambda m:n(int(m[1]))+(' ' if 'évi' not in t[m.end():m.end()+4] else 'adik '),t)
    t=t.replace('kilencvenháromadik évi','kilencvenharmadik évi')
    t=re.sub(r'((?:'+M+r')) (\d+)(-j?[áé][nt]|\.)',d,t,flags=re.I)
    t=re.sub(r'(?<=és )(\d+)-([áé])t(?= )|(\d+)-([áé])t',lambda m:day(int(m[1] or m[3]))[:-1]+(m[2] or m[4])+'t',t)
    t=t.replace('9,5 millió','kilenc és fél millió').replace('112-es','száztizenkettes').replace('Váci út 10.','Váci út tíz.')
    t=re.sub(r'(\d+)\. (?=\S)',lambda m:o(int(m[1]))+' ',t)
    def y(m):
        w=n(int(m[1])); s=m[2]
        return w+s if s else re.sub('kettő$','két',w)
    t=re.sub(r'(\d+)(?:-([a-zöőúüáé]+))?',y,t)
    for a,b in(('ÁVH','á-vé-há'),('KDNP','ká-dé-en-pé'),('C-vitamin','cé-vitamin'),('Az EU ','Az e-u '),(' EU',' e-u')): t=t.replace(a,b)
    return t[:1].upper()+t[1:] if t!=t0 else t
if __name__=='__main__':
    import sys;sys.path.insert(0,'build')
    from parse import load
    for g in load():
        for d in g:
            for h,_ in d['s']+d['w']:
                if say(h)!=h: print(say(h))
