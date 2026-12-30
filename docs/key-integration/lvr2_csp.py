#!/usr/bin/env python3
"""Keeps the LVR2 page (story-viewers.html) on a strict script policy: only its own files and the exact inline scripts
it contains (by sha256 hash) may run, so a script injected into the page would be refused. Run by stamp_lvr2.sh."""
import re,hashlib,base64,sys
f=sys.argv[1]
s=open(f,encoding='utf-8').read()
hs=[]
for m in re.finditer(r'<script(?![^>]*\bsrc=)[^>]*>(.*?)</script>',s,re.S):
    d=hashlib.sha256(m.group(1).encode('utf-8')).digest()
    hs.append("'sha256-"+base64.b64encode(d).decode()+"'")
pol=re.search(r'(<meta http-equiv="Content-Security-Policy" content=")([^"]*)(")',s)
c=pol.group(2)
c2=re.sub(r"script-src [^;]*;","script-src 'self' "+' '.join(hs)+";",c,1)
if c2!=c:
    s=s.replace(c,c2,1); open(f,'w',encoding='utf-8').write(s)
print('inline scripts hashed:',len(hs),'changed' if c2!=c else 'unchanged')
