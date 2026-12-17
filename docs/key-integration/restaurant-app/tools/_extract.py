#!/usr/bin/env python3
"""ONE-TIME helper (kept for the record): pulls the data arrays out of the finished Johnny Mac's app (git HEAD copy)
into JSON files, so the app can be rebuilt from template + brand data. Not needed to add a restaurant."""
import json,re,subprocess,sys,os
SRC=sys.argv[1]
s=open(SRC).read()
def balanced(text,start):
    op=text[start];cl={'[':']','{':'}'}[op];d=0;i=start;q=None
    while i<len(text):
        ch=text[i]
        if q:
            if ch=='\\': i+=2;continue
            if ch==q:q=None
        else:
            if ch in '\'"`':q=ch
            elif ch==op:d+=1
            elif ch==cl:
                d-=1
                if d==0:return i+1
        i+=1
    raise SystemExit('unbalanced '+text[start:start+30])
out={}
for name in ['GIFTS','REW','MENU','LOCS','DAYPIC','DAYS','POP','GAL']:
    m=re.search(r'var '+name+r'=\s*([\[{])',s)
    st=m.start(1);en=balanced(s,st);out[name]=(st,en,s[st:en])
os.makedirs('/tmp/_ext',exist_ok=True)
res={}
for k,(st,en,lit) in out.items():
    js="console.log(JSON.stringify("+lit+"))"
    p=subprocess.run(['node','-e',js],capture_output=True,text=True)
    if p.returncode: raise SystemExit(k+' '+p.stderr[:300])
    res[k]=json.loads(p.stdout)
    print(k,len(lit),'->',len(p.stdout))
json.dump(res,open('/tmp/_ext/data.json','w'),ensure_ascii=False)
json.dump({k:[v[0],v[1]] for k,v in out.items()},open('/tmp/_ext/spans.json','w'))
