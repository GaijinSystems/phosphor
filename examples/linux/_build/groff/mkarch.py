# groff.js: the archive it carries (the programs, emscripten's glue and the WebAssembly, and groff-base's data
# files), raw deflate, base64, put in place of @@Z@@ in groff.tpl.js.
#   python3 mkarch.py <em-out> <deb-root> <groff.tpl.js> <groff.js>
import os,sys,json,zlib,base64
SRC=sys.argv[1]; DEB=sys.argv[2]; TPL=sys.argv[3]; OUT=sys.argv[4]
ents=[];blob=bytearray()
def add(path,kind,data=b'',target=None):
    global blob
    if kind=='f': ents.append([path,'f',len(data)]); blob+=data
    elif kind=='l': ents.append([path,'l',target])
    else: ents.append([path,'d'])
for p in ['troff','grotty','grops','tbl','eqn','pic','preconv','soelim','groff']:
    add('bin/'+p+'.js','f',open(SRC+'/'+p+'.js','rb').read())
for p in ['troff','grotty','grops','tbl','eqn','pic','preconv','soelim','groff']:
    add('bin/'+p+'.wasm','f',open(SRC+'/'+p+'.wasm','rb').read())
for top in ['etc/groff','usr/lib/groff','usr/share/groff']:
    for root,dirs,files in os.walk(DEB+'/'+top):
        dirs.sort();files.sort()
        if root.endswith('font/devps'): dirs[:]=[d for d in dirs if d!='generate']; files[:]=[f for f in files if not f.endswith('.afm')]  # afmtodit's, not read when groff runs
        rel='/'+os.path.relpath(root,DEB)
        add(rel,'d')
        for f in dirs+files:
            fp=os.path.join(root,f)
            if os.path.islink(fp):
                add(rel+'/'+f,'l',target=os.readlink(fp))
                if f in dirs: dirs.remove(f)
            elif f in files: add(rel+'/'+f,'f',open(fp,'rb').read())
head=json.dumps(ents,separators=(',',':')).encode()
raw=head+b'\n'+bytes(blob)
c=zlib.compressobj(9,zlib.DEFLATED,-15,9); z=c.compress(raw)+c.flush()
b64=base64.b64encode(z).decode()
print('entries',len(ents),'raw',len(raw),'deflated',len(z),'b64',len(b64))
tpl=open(TPL,encoding='utf-8',newline='\n').read()
assert tpl.count('@@Z@@')==1
open(OUT,'w',encoding='utf-8',newline='\n').write(tpl.replace('@@Z@@',b64))
