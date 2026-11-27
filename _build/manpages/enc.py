# builds manpages.js from the pages kept here as text:
#   python3 enc.py <this directory> <out directory>
# man/: each page unpacked (the machine has it as the same path with .gz); links.txt: the links among them, "path -> target",
# with "=> page" after a link through /etc/alternatives; index.txt: man-db's index of them, as accessdb prints it.
# manpages.js holds one archive, raw deflate in base64: a JSON head ({files: [[path, size]...], links: [[path, target]...],
# index: its length}), a newline, the index as tab-separated rows, then the pages' bytes one after another.
import sys,os,re,zlib,base64,json
D=sys.argv[1]; OUT=sys.argv[2]
files=[]
for root,dirs,names in os.walk(D+'/man'):
    dirs.sort()
    for n in sorted(names):
        p=os.path.join(root,n); files.append((os.path.relpath(p,D+'/man')+'.gz',open(p,'rb').read()))
files.sort()
links=[]
for l in open(D+'/links.txt',encoding='utf-8'):
    l=l.rstrip('\n')
    if not l: continue
    path,t=l.split(' -> ',1)
    if ' => ' in t: t=t.split(' => ',1)[1]  # update-alternatives' link: the page the machine's choice is
    links.append((path,t))
# accessdb: KEY -> "NAME EXT SEC MTIME MTIME_NS ID POINTER FILTER COMP WHATIS"; a value that starts with a space lists the
# KEY~EXT entries of a name with several pages, which are rows of their own
rows=[]
for l in open(D+'/index.txt',encoding='utf-8'):
    m=re.match(r'^(.*?) -> "(.*)"$',l.rstrip('\n'))
    if not m or m.group(1).startswith('$') or m.group(2).startswith(' '): continue
    key=m.group(1).split('~')[0]; f=m.group(2).split(' ',9)
    name=key if f[0]=='-' else f[0]
    rows.append('\t'.join([key,name,f[1],f[2],f[5],'' if f[6]=='-' else f[6],f[9] if len(f)>9 else '']))
idx='\n'.join(rows).encode('utf-8')
head=json.dumps({'files':[[p,len(b)] for p,b in files],'links':links,'index':len(idx)},separators=(',',':'),ensure_ascii=False).encode('utf-8')
blob=head+b'\n'+idx+b''.join(b for p,b in files)
c=zlib.compressobj(9,zlib.DEFLATED,-15); z=c.compress(blob)+c.flush()
tpl=open(D+'/manpages.tpl.js',encoding='utf-8').read()
open(OUT+'/manpages.js','w',encoding='utf-8').write(tpl.replace('@@Z@@',base64.b64encode(z).decode()))
print(len(files),'pages,',len(links),'links,',len(rows),'index rows,',len(blob),'bytes, deflated',len(z))
