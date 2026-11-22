# Turns the raw captures (modinfo -0 output, NUL-separated) into the plain-text files kept here, and back.
#   python3 totext.py <capture dir> <out dir>
# A record is "@@ <name>", then one entry per field, in order; "@pt" starts the module's raw parmtype
# entries (modinfo -0 -F parmtype). An entry's first line starts with "- ", each further line of the same
# value (a value with newlines in it, as kmod prints signatures and some parameter descriptions) with "  ".
import sys
def lines(fields):
    o=[]
    for x in fields:
        p=x.split('\n'); o.append('- '+p[0]); o.extend('  '+l for l in p[1:])
    return o
def fields(ls):
    F=[]
    for l in ls:
        if l.startswith('- '): F.append(l[2:])
        elif l.startswith('  '): F[-1]+='\n'+l[2:]
        else: raise ValueError(repr(l))
    return F
def read_modules(path):
    """[(name, fields, parmtype entries)] from the text form"""
    out=[]; cur=None
    for l in open(path,encoding='utf-8',newline='\n').read().split('\n')[:-1]:
        if l.startswith('@@ '): cur=[l[3:],[],[]]; k=1; out.append(cur); continue
        if l=='@pt': k=2; continue
        cur[k].append(l)
    return [(n,fields(a),fields(b)) for n,a,b in out]
def read_list(path):
    return fields(open(path,encoding='utf-8',newline='\n').read().split('\n')[:-1])
if __name__=='__main__':
    D,O=sys.argv[1],sys.argv[2]
    b=open(D+'/all0.bin','rb').read().decode('utf-8')
    o=[]
    for r in b.split('\x01')[1:]:
        name,rest=r.split('\x02',1); full,pt=rest.split('\x03',1)
        assert full.endswith('\0') and (pt=='' or pt.endswith('\0'))
        o.append('@@ '+name); o+=lines(full.split('\0')[:-1]); o.append('@pt'); o+=lines(pt.split('\0')[:-1] if pt else [])
    open(O+'/modinfo.txt','w',encoding='utf-8',newline='\n').write('\n'.join(o)+'\n')
    m=open(D+'/modules.builtin.modinfo','rb').read().decode('utf-8'); assert m.endswith('\0')
    open(O+'/modules.builtin.modinfo.txt','w',encoding='utf-8',newline='\n').write('\n'.join(lines(m.split('\0')[:-1]))+'\n')
    # check: back to the raw form
    back=''.join('\x01'+n+'\x02'+''.join(x+'\0' for x in a)+'\x03'+''.join(x+'\0' for x in p) for n,a,p in read_modules(O+'/modinfo.txt'))
    assert back==b, 'modinfo.txt does not give all0.bin back'
    assert ''.join(x+'\0' for x in read_list(O+'/modules.builtin.modinfo.txt'))==m
    print('ok', len(o), 'lines')
