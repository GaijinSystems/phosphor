# builds tzdata.js from the time zone files zic.sh made:
#   python3 enc.py <zoneinfo directory> <out directory>
# Every file's 64-bit data (TZif version 2 and up): its transitions, its local time types and its footer, the POSIX TZ
# string for the times after the last transition; a link is kept as the name of the file it points to.
import sys,os,zlib,base64,json,struct
SRC=sys.argv[1]; OUT=sys.argv[2]
def tzif(b):
    assert b[:4]==b'TZif' and b[4:5] in (b'2',b'3',b'4'),'not TZif 2+'
    def counts(o): return struct.unpack('>6l',b[o+20:o+44])
    isut,isstd,leap,time,typ,char=counts(0)
    o=44+time*5+typ*6+char+leap*8+isstd+isut   # skip the 32-bit data
    isut,isstd,leap,time,typ,char=counts(o); o+=44
    assert leap==0,'leap seconds'
    tt=list(struct.unpack('>%dq'%time,b[o:o+8*time])); o+=8*time
    ti=list(b[o:o+time]); o+=time
    types=[]
    for k in range(typ):
        off,dst,ai=struct.unpack('>lBB',b[o+6*k:o+6*k+6]); types.append([off,dst,ai])
    o+=6*typ; chars=b[o:o+char]; o+=char+isstd+isut
    for t in types: t[2]=chars[t[2]:chars.index(b'\0',t[2])].decode('ascii')
    assert b[o:o+1]==b'\n'; foot=b[o+1:b.index(b'\n',o+1)].decode('ascii')
    return tt,ti,types,foot
def b36(n):
    s='-' if n<0 else ''; n=abs(n); d=''
    while True:
        d='0123456789abcdefghijklmnopqrstuvwxyz'[n%36]+d; n//=36
        if not n: break
    return s+d
names=[];files={};links={}
for root,dirs,fs in os.walk(SRC):
    dirs.sort()
    for f in sorted(fs):
        p=os.path.join(root,f); n=os.path.relpath(p,SRC)
        if n in ('tzdata.zi',): continue
        if os.path.islink(p):
            t=os.path.normpath(os.path.join(os.path.dirname(n),os.readlink(p)))
            links[n]=t
        else: files[n]=open(p,'rb').read()
recs=[];index={};seen={}
for n in sorted(files):
    b=files[n]
    if b in seen: links[n]=seen[b]; continue   # the same file under another name (zic's copies)
    seen[b]=n
    tt,ti,types,foot=tzif(b)
    for a in [t[2] for t in types]: assert not any(c in a for c in '|;,\x1e'),n
    assert '|' not in foot and '\x1e' not in foot,n
    prev=0; T=[]
    for t,i in zip(tt,ti): T.append(b36(t-prev)+'.'+b36(i)); prev=t
    recs.append(n+'|'+';'.join('%s,%d,%s'%(b36(o),d,a) for o,d,a in types)+'|'+foot+'|'+','.join(T))
for n,t in sorted(links.items()):
    while t in links and t!=n: t=links[t]
    if t not in files and t not in links: print('link outside the files:',n,'->',t); continue
    recs.append(n+'|='+t)
text='\x1e'.join(recs)
c=zlib.compressobj(9,zlib.DEFLATED,-15,9); z=c.compress(text.encode())+c.flush()
print('zones',len(recs),'files',len(seen),'text',len(text),'deflated',len(z))
JS='''/* PHOSPHOR-9 terminal: machine "linux", the time zone files of Debian 13's tzdata 2026f-0+deb13u1 (/usr/share/zoneinfo), as
   zic built them from the tz database with Debian's options (backzone for the zones of zone.tab, -b fat): every zone's
   transitions, its local time types and the POSIX TZ string for the times after the last transition. The tz database is in
   the public domain. Read only when a program first needs it. One record a zone: name|types|TZ string|transitions, the types
   "offset,isdst,abbreviation" ; apart, the transitions "time.type" , apart, each time after the first as the difference from
   the one before, numbers in base 36; or name|=target for a link. Records \\x1e apart, the whole raw deflate in base64.
   Copyright (C) 2026 Gaijin Systems. GNU AGPL v3 or later; see LICENSE. */
Phosphor.setup(function(P){
'use strict';
var T=null;
function parse(text){
  var Z=new Map(),L=[];
  text.split('\\x1e').forEach(function(r){
    var F=r.split('|');
    if(F[1].charAt(0)==='='){L.push([F[0],F[1].slice(1)]);return}
    var types=F[1].split(';').map(function(x){var a=x.split(',');return [parseInt(a[0],36),+a[1],a[2]]}),tr=F[3]?F[3].split(','):[],
      tt=new Float64Array(tr.length),ti=new Uint8Array(tr.length),t=0;
    tr.forEach(function(x,k){var a=x.split('.');t+=parseInt(a[0],36);tt[k]=t;ti[k]=parseInt(a[1],36)});
    Z.set(F[0],{types:types,footer:F[2],tt:tt,ti:ti});
  });
  L.forEach(function(l){Z.set(l[0],Z.get(l[1]))});
  return Z;
}
P.debian.tzdata=function(){ /* a promise of the zones: name -> {types, footer, tt, ti} */
  if(T)return Promise.resolve(T);
  var b=atob(D),u=new Uint8Array(b.length);for(var i=0;i<b.length;i++)u[i]=b.charCodeAt(i);
  return new Response(new Blob([u]).stream().pipeThrough(new DecompressionStream('deflate-raw'))).text().then(function(t){return T=parse(t)});
};
var D='%s';
});
'''
open(OUT+'/tzdata.js','w').write(JS%base64.b64encode(z).decode())
