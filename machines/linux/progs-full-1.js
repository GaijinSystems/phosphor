/* PHOSPHOR-9 terminal: machine "linux", programs of trixie's packages (names a to l) that work here as they do on the server, run
   as the guest at its serial console: hostname 3.25's dnsdomainname and domainname, laptop-detect 0.16, dbus 1.16's dbus-uuidgen,
   linux-base 4.12's linux-version, util-linux 2.41's bits, less 668's lessecho and lesspipe/lessfile, and discover 2.1's
   discover-config. Their messages are the programs' own (GNU GPL and the other licences in /usr/share/doc/<package>/copyright).
   Loaded when one of them is first run. Copyright (C) 2026 Gaijin Systems. GNU AGPL v3 or later; see LICENSE. */
(function(P){
'use strict';
var D=P.debian;
function err(s){String(s).split('\n').forEach(function(l){P.typeLine(l,'err')})}
function say(L){if(L.length)P.say(L)}
function out(s){say(String(s).replace(/\n$/,'').split('\n'))} /* text that ends its last line */
function st(n){P.queue(function(){P.status(n)})}
function readIn(fn){var L=P.stdin();if(L){fn(L);return}P.input([],function(L){fn(L||[])})} /* a pipe's lines, or what is typed until ^D */
function textOf(n){return P.joined(P.text(n))}
var F={};

/* ---------- hostname 3.25 as dnsdomainname and domainname (hostname.c: what the name it is called by shows) ---------- */
var HUSAGE=['Usage: hostname [-b] {hostname|-F file}         set host name (from file)','       hostname [-a|-A|-d|-f|-i|-I|-s|-y]       display formatted name',
  '       hostname                                 display host name','','       {yp,nis,}domainname {nisdomain|-F file}  set NIS domain name (from file)',
  '       {yp,nis,}domainname                      display NIS domain name','','       dnsdomainname                            display dns domain name','',
  '       hostname -V|--version|-h|--help          print info and exit','','Program name:','       {yp,nis,}domainname=hostname -y','       dnsdomainname=hostname -d','',
  'Program options:','    -a, --alias            alias names','    -A, --all-fqdns        all long host names (FQDNs)','    -b, --boot             set default hostname if none available',
  '    -d, --domain           DNS domain name','    -f, --fqdn, --long     long host name (FQDN)','    -F, --file             read host name or NIS domain name from given file',
  '    -i, --ip-address       addresses for the host name','    -I, --all-ip-addresses all addresses for the host','    -s, --short            short host name',
  '    -y, --yp, --nis        NIS/YP domain name','','Description:','   This command can get or set the host name or the NIS domain name. You can',
  '   also get the DNS domain or the FQDN (fully qualified domain name).','   Unless you are using bind or NIS for host lookups you can change the',
  '   FQDN (Fully Qualified Domain Name) and the DNS domain name (which is','   part of the FQDN) in the /etc/hosts file.'];
function hosts(){ /* /etc/hosts as the resolver reads it: the line that names this host, [address, canonical name, aliases...] */
  var n=P.find('/etc/hosts'),h=P.st.hostname,r=null;
  if(n&&n.type!=='d')P.text(n).forEach(function(l){var f=l.replace(/#.*/,'').trim().split(/\s+/);if(!r&&f.length>1&&f.slice(1).indexOf(h)>=0)r=f});
  return r||['127.0.1.1',h];
}
function hostnameAs(me,a){
  var type=me==='dnsdomainname'?'d':'nis',file=null,boot=false,ops=[],end=false,
    LONG={domain:'d',boot:'b',file:'F',fqdn:'f','all-fqdns':'A',help:'h',long:'f',short:'s',version:'V',alias:'a','ip-address':'i','all-ip-addresses':'I',nis:'y',yp:'y'};
  function usage(toOut){if(toOut)say(HUSAGE);else err(HUSAGE.join('\n'));st(255)}
  for(var i=0;i<a.length;i++){var x=a[i],m;
    if(end||x==='-'||x.charAt(0)!=='-'){ops.push(x);continue}
    if(x==='--'){end=true;continue}
    var L=[];
    if((m=/^--([^=]*)(?:=([\s\S]*))?$/.exec(x))){
      var ks=Object.keys(LONG).filter(function(k){return k.indexOf(m[1])===0}),ex=ks.indexOf(m[1])>=0?[m[1]]:ks;
      if(ex.length>1&&ex.some(function(k){return LONG[k]!==LONG[ex[0]]})){err(me+": option '"+x+"' is ambiguous; possibilities:"+ex.map(function(k){return " '--"+k+"'"}).join(''));usage(true);return}
      if(!ex.length){err(me+": unrecognized option '"+x+"'");usage(true);return}
      var c=LONG[ex[0]];
      if(c==='F'){var v=m[2]!==undefined?m[2]:a[++i];if(v===undefined){err(me+": option '--file' requires an argument");usage(true);return}L.push(['F',v])}
      else if(m[2]!==undefined){err(me+": option '--"+ex[0]+"' doesn't allow an argument");usage(true);return}
      else L.push([c]);
    }else for(var j=1;j<x.length;j++){var ch=x.charAt(j);
      if('aAdfbFh?iIsVy'.indexOf(ch)<0||ch==='?'){err(me+": invalid option -- '"+ch+"'");usage(true);return}
      if(ch==='F'){var w=j+1<x.length?x.slice(j+1):a[++i];if(w===undefined){err(me+": option requires an argument -- 'F'");usage(true);return}L.push(['F',w]);break}
      L.push([ch]);
    }
    for(var k=0;k<L.length;k++){var o=L[k][0];
      if(o==='V'){P.typeLine('hostname 3.25');return}
      if(o==='h'){usage(true);return}
      if(o==='b')boot=true;else if(o==='F')file=L[k][1];else if(o==='y')type='nisdef';else type=o;
    }
  }
  var name=null;
  if(file!==null){
    var n=P.find(file);
    if(!n||n.prot||!P.may(n,'r')||n.type==='d'){if(!boot){err(me+': '+(!n?'No such file or directory':n.type==='d'?'Is a directory':'Permission denied'));st(1);return}}
    else{var T=P.text(n);name='';for(var t=0;t<T.length;t++){if(T[t]===''||T[t].charAt(0)==='#')continue;name=T[t];break}}
    if(boot&&!name)name=P.st.hostname;
  }
  if(ops.length){if(name!==null){usage(false);return}name=ops.shift()}
  if(ops.length){usage(false);return}
  if(name!==null){ /* set_name: only root may */
    if(type==='nis'||type==='nisdef'){err(me+': you must be root to change the domain name');st(1);return}
    usage(false);return;
  }
  var H=hosts(),canon=H[1];
  switch(type){
    case 'nis':P.typeLine('(none)');return;
    case 'nisdef':err(me+': Local domain name not set');st(1);return;
    case 's':P.typeLine(P.st.hostname.split('.')[0]);return;
    case 'A':P.typeLine('');return; /* getnameinfo(NI_NAMEREQD) finds no name for the server's addresses */
    case 'I':P.typeLine(D.ip4+' '+D.ip6+' ');return;
    case 'a':P.typeLine(H.slice(2).join(' '));return;
    case 'i':P.typeLine(H[0]);return;
    case 'f':P.typeLine(canon);return;
    case 'd':if(canon.indexOf('.')>=0)P.typeLine(canon.slice(canon.indexOf('.')+1));return;
  }
}
F.dnsdomainname=function(a){hostnameAs('dnsdomainname',a)};
F.domainname=function(a){hostnameAs('domainname',a)};

/* ---------- laptop-detect 0.16+nmu1: a virtual machine, chassis type 1 and no batteries. -D traces it as dash does ---------- */
var LDUSE=["Usage: /usr/bin/laptop-detect [-h|--help|-v|--verbose]","","  -h | --help      print this help","  -v | --verbose   be verbose (messages go to STDOUT)",
  "  -V | --version   print version information","  -D | --debug     debug mode",""," Possible return values:","  0  most likely running on a laptop",
  "  1  most likely NOT running on a laptop","  2  called with unknown option, -h, --help, -V, --version, -D or --debug"];
F['laptop-detect']=function(a){
  var x=a[0]||'';
  if(x==='-V'||x==='--version'){P.typeLine('Version: 0.16+nmu1');st(2);return}
  if(x==='-h'||x==='--help'){say(LDUSE);st(2);return}
  if(x&&!/^(-v|--verbose|-D|--debug)$/.test(x)){say(['UNKNOWN OPTION: '+x].concat(LDUSE));st(2);return}
  var msg="We're not on a laptop (no relevant hint found)";
  if(x==='-D'||x==='--debug'){
    err(['+ test -d /proc/pmu','+ command -v dmidecode','+ dmidecode=/usr/sbin/dmidecode','+ [ -r /dev/mem -a -x /usr/sbin/dmidecode ]',
      '+ [ -e /sys/devices/virtual/dmi/id/chassis_type ]','+ cat /sys/devices/virtual/dmi/id/chassis_type','+ chassis_type=1','+ /sbin/modprobe battery','+ true',
      '+ sysfs_power_supply=/sys/class/power_supply','+ [ -d /sys/class/power_supply ]','+ ls /sys/class/power_supply','+ [ -d /proc/acpi/battery ]','+ [ -f /proc/apm ]',
      '+ /bin/true '+msg,'+ /bin/true 1'].join('\n'));
    st(0);return;
  }
  if(x)err(msg); /* -v: to the standard error, whatever its help says */
  st(1);
};

/* ---------- dbus-uuidgen (dbus 1.16.2): a new UUID, or the machine's, or one kept in a file ---------- */
function hex32(){var s='';for(var i=0;i<32;i++)s+='0123456789abcdef'.charAt(Math.floor(Math.random()*16));return s}
function rnd8(){var c='ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789',s='';for(var i=0;i<8;i++)s+=c.charAt(Math.floor(Math.random()*c.length));return s}
F['dbus-uuidgen']=function(a){
  var file=null,get=false,ensure=false;
  function usage(){err('Usage: dbus-uuidgen [--ensure[=FILENAME]] [--get[=FILENAME]]');st(1)}
  for(var i=0;i<a.length;i++){var x=a[i],m;
    if((m=/^--(ensure|get)([\s\S]*)$/.exec(x))){
      var r=m[2];if(r&&!/^[= ]/.test(r)){usage();return}
      r=r.replace(/^=/,'').replace(/^ +/,'');if(r)file=r;
      if(m[1]==='get')get=true;else ensure=true;
    }else if(x==='--help'){err('Usage: dbus-uuidgen [--ensure[=FILENAME]] [--get[=FILENAME]]');st(0);return}
    else if(x==='--version'){say(['D-Bus UUID Generator 1.16.2','Copyright (C) 2006 Red Hat, Inc.','This is free software; see the source for copying conditions.',
      'There is NO warranty; not even for MERCHANTABILITY or FITNESS FOR A PARTICULAR PURPOSE.']);return}
    else{usage();return}
  }
  if(get&&ensure){err("Can't specify both --get and --ensure");st(1);return}
  if(!get&&!ensure){P.typeLine(hex32());return}
  function fail(s){err(s);st(1)}
  function readUuid(f){ /* the UUID, or {why, junk} */
    var n=P.find(f);
    if(!n||n.prot||!P.may(n,'r'))return {why:'Failed to open "'+f+'": '+(n?'Permission denied':'No such file or directory')};
    if(n.type==='d')return {why:'"'+f+'" is not a regular file'};
    var s=textOf(n).replace(/^[ \t\r\n]+|[ \t\r\n]+$/g,'');
    if(s.length!==32)return {junk:1,why:"UUID file '"+f+"' should contain a hex string of length 32, not length "+s.length+', with no other text'};
    var e=/^[0-9a-fA-F]*/.exec(s)[0].length;
    if(!e)return {junk:1,why:"UUID file '"+f+"' contains invalid hex data"};
    if(e<32)return {junk:1,why:"UUID file '"+f+"' contains "+(e>>1)+' bytes of hex-encoded data instead of 16'};
    return s.toLowerCase();
  }
  if(file===null){ /* the machine's: /var/lib/dbus/machine-id, else /etc/machine-id; it has one */
    var u=readUuid(P.find('/var/lib/dbus/machine-id')?'/var/lib/dbus/machine-id':'/etc/machine-id');
    if(typeof u!=='string'){fail(u.why);return}
    if(get)P.typeLine(u);return;
  }
  var v=readUuid(file);
  if(typeof v==='string'){if(get)P.typeLine(v);return}
  if(get||v.junk){fail(v.why);return}
  var tmp=file+'.'+rnd8(),abs=P.norm(file),dir=P.find(P.dirOf(abs));
  if(!dir||dir.type!=='d'){fail('Could not create '+tmp+': No such file or directory');return}
  if(!P.canWrite(abs)){fail('Could not create '+tmp+': Permission denied');return}
  P.writeFile(abs,[hex32()],false);
  var nn=P.find(abs,true);if(nn&&nn.owner===P.st.user)nn.mode='-rw-r--r--';
};

/* ---------- linux-version (linux-base 4.12, a Perl script): the kernels in /boot, compared as DebianLinux.pm compares them ---------- */
function lvUsage(){return ['Usage: /usr/bin/linux-version compare KERNEL-VER-1 OP KERNEL-VER-2','       /usr/bin/linux-version sort [--reverse] [KERNEL-VER-1 KERNEL-VER-2 ...]',
  '       /usr/bin/linux-version list [--paths]','',"The version arguments must be kernel version strings as shown by","'uname -r' and used in filenames, not package versions.",'',
  'The valid comparison operators are: lt le eq ge gt']}
function lvSplit(v){return v.match(/(?:\d+|-?[^-\d]*)/g)||['']}
function lvCmp(l,r){
  var A=lvSplit(l),B=lvSplit(r);
  for(var i=0;;i++){
    var x=A[i],y=B[i],xp=x!==undefined&&/^-(?:rc|trunk)$/.test(x),yp=y!==undefined&&/^-(?:rc|trunk)$/.test(y),
      xn=x!==undefined&&/^\d+/.test(x),yn=y!==undefined&&/^\d+/.test(y);
    if(xp||yp){if(!yp)return -1;if(!xp)return 1}
    if(x===undefined||y===undefined){if(y!==undefined)return -1;return x!==undefined?1:0}
    if(xn&&yn){var p=parseFloat(x),q=parseFloat(y);if(p<q)return -1;if(p>q)return 1}
    else{if(x<y)return -1;if(x>y)return 1}
  }
}
F['linux-version']=function(a){
  function bad(){err(lvUsage().join('\n'));st(2)}
  if(!a.length){bad();return}
  var c=a[0],r=a.slice(1);
  if(c==='help'||a.indexOf('--help')>=0){say(lvUsage());return}
  if(c==='compare'){
    var OP={lt:function(s){return s<0},le:function(s){return s<=0},eq:function(s){return s===0},ge:function(s){return s>=0},gt:function(s){return s>0}};
    if(r.length!==3||!P.has(OP,r[1])){bad();return}
    st(OP[r[1]](lvCmp(r[0],r[2]))?0:1);return;
  }
  if(c==='sort'){
    var sign=1;if(r[0]==='--reverse'){sign=-1;r=r.slice(1)}
    function show(V){V.sort(function(x,y){return lvCmp(x[0],y[0])*sign});say(V.map(function(v){return v[0]+v[1]}))}
    if(r.length){show(r.map(function(x){return [x,'']}));return}
    readIn(function(L){show(L.map(function(l){var m=/^([^ \n]*)(.*)$/.exec(l);return [m[1],m[2]]}))});return;
  }
  if(c==='list'){
    var paths=r.length===1&&r[0]==='--paths';
    if(r.length&&!paths){bad();return}
    var b=P.find('/boot'),L=[];
    if(b&&b.type==='d'&&b.kids)Object.keys(b.kids).sort().forEach(function(k){if(/^vmlinu[xz]-/.test(k)&&!/\.sig$/.test(k)){var v=k.slice(8);L.push(paths?v+' /boot/'+k:v)}});
    say(L);return;
  }
  bad();
};

/* ---------- bits (util-linux 2.41): bit masks and lists of bit numbers, one to the other ---------- */
var BITSHELP=['','Usage:',' bits [options] [<mask_or_list>...]','','Convert bit masks from/to various formats.','','Arguments:',
  ' <mask_or_list>      bits specified as a hex mask (e.g. 0xeec2)','                       or as a comma-separated list of bit IDs','',' If not specified, arguments will be read from stdin.','',
  'Options:',' -h, --help          display this help',' -V, --version       display version',' -w <num>, --width <num>','                     maximum width of bit masks (default 8192)','',
  'Output modes:',' -m, --mask          display bits as a hex mask value (default)',' -g, --grouped-mask  display bits as a hex mask value in 32bit',
  '                       comma separated groups',' -b, --binary        display bits as a binary mask value',' -l, --list          display bits as a compressed list of bit IDs','',
  'For more details see bits(1).'];
function bitsNbits(width){return Math.ceil(width/64)*64} /* cpuset_alloc's size, in bits */
function bitsParse(s,width){ /* cpumask_parse after 0x or a comma, else cpulist_parse (whose failures bits does not check: what it set
                                before the failure stays): a Uint8Array of the allocated bits, or null for a bad mask */
  var max=bitsNbits(width),B=new Uint8Array(max),m;
  if(/^(,|0x)/.test(s)){
    var h=s.replace(/^,/,'');if(h.length>1&&h.slice(0,2)==='0x')h=h.slice(2);
    for(var p=h.length-1,bit=0;p>=0;p--,bit+=4){
      if(h.charAt(p)===',')p--;
      var d=p>=0?parseInt(h.charAt(p),16):NaN;if(isNaN(d)||!/[0-9a-fA-F]/.test(h.charAt(p)))return null;
      for(var k=0;k<4;k++)if(d>>k&1&&bit+k<max)B[bit+k]=1;
    }
    return B;
  }
  var toks=s.split(',');
  for(var t=0;t<toks.length;t++){
    if(!(m=/^(\d+)(?:-(\d+)(?::(\d+))?)?/.exec(toks[t])))return B;
    var a=+m[1],b=m[2]!==undefined?+m[2]:a,st=m[3]!==undefined?+m[3]:1;
    if(/^\d+-(?!\d)/.test(toks[t])||st===0||a>b)return B;
    for(;a<=b;a+=st){if(a>=max)return B;B[a]=1}
  }
  return B;
}
function bitsShow(B,width,mode){ /* print_bits */
  var hi=-1;for(var i=width-1;i>=0;i--)if(B[i]){hi=i;break}
  if(hi<0)return mode==='l'?null:mode==='g'?'0':mode==='b'?'0b0':'0x0';
  var hex='';for(var q=0;q<=hi;q+=4){var d=0;for(var k=0;k<4;k++)if(B[q+k])d|=1<<k;hex=d.toString(16)+hex}
  hex=hex.replace(/^0+/,'');
  if(mode==='m')return '0x'+hex;
  if(mode==='g'){var o='',started=false,len=hex.length;for(var c=0;c<len;c++){if(started&&(len-c)%8===0)o+=',';if(hex.charAt(c)!=='0')started=true;o+=hex.charAt(c)}return o}
  if(mode==='b'){var t='0b';for(var b=hi;b>=0;b--){if(b<hi&&(b+1)%4===0)t+='_';t+=B[b]?'1':'0'}return t}
  var R=[],s=-1;for(var j=0;j<=width;j++){if(j<width&&B[j]){if(s<0)s=j}else if(s>=0){R.push(s===j-1?String(s):s===j-2?s+','+(j-1):s+'-'+(j-1));s=-1}}return R.join(',');
}
F.bits=function(a){
  var mode='m',width=8192,ops=[],end=false;
  for(var i=0;i<a.length;i++){var x=a[i],m;
    if(end||x.charAt(0)!=='-'||x==='-'){ops.push(x);continue}
    if(x==='--'){end=true;continue}
    if((m=/^--([^=]+)(?:=([\s\S]*))?$/.exec(x))){
      var LO=['help','version','width','mask','grouped-mask','binary','list'],k=LO.filter(function(l){return l.indexOf(m[1])===0});
      if(k.indexOf(m[1])>=0)k=[m[1]];
      if(k.length!==1){P.tryHelp('bits',k.length?"option '"+x+"' is ambiguous; possibilities:"+k.map(function(l){return " '--"+l+"'"}).join(''):"unrecognized option '"+x+"'",1);return}
      k=k[0];
      if(k==='width'){var v=m[2]!==undefined?m[2]:a[++i];if(v===undefined){P.tryHelp('bits',"option '--width' requires an argument",1);return}if(!setW(v))return;continue}
      if(m[2]!==undefined){P.tryHelp('bits',"option '--"+k+"' doesn't allow an argument",1);return}
      if(k==='help'){say(BITSHELP);return}if(k==='version'){P.typeLine('bits from util-linux 2.41.5');return}
      mode={mask:'m','grouped-mask':'g',binary:'b',list:'l'}[k];continue;
    }
    for(var j=1;j<x.length;j++){var c=x.charAt(j);
      if(c==='w'){var w=j+1<x.length?x.slice(j+1):a[++i];if(w===undefined){P.tryHelp('bits',"option requires an argument -- 'w'",1);return}if(!setW(w))return;break}
      if(c==='h'){say(BITSHELP);return}if(c==='V'){P.typeLine('bits from util-linux 2.41.5');return}
      if('mgbl'.indexOf(c)>=0){mode=c;continue}
      P.tryHelp('bits',"invalid option -- '"+c+"'",1);return;
    }
  }
  function setW(v){if(!/^\s*\d+$/.test(v)||+v>131072){err("bits: invalid --width: '"+v+"'"+(/^\s*\d+$/.test(v)?': Numerical result out of range':''));st(1);return false}width=+v;return true}
  function run(L){
    if(!width){P.input([],function(){});return} /* its loop that clears the bits past the width never ends */
    var acc=new Uint8Array(bitsNbits(width));
    for(var k=0;k<L.length;k++){
      var s=L[k],op='|';
      if(/^[&^~|]/.test(s)){op=s.charAt(0);s=s.slice(1)}
      var B=bitsParse(s,width);
      if(B===null){err('bits: error: invalid bit mask: '+L[k]);st(1);return}
      for(var z=width;z<B.length;z++)B[z]=0;
      for(var q=0;q<B.length;q++)acc[q]=op==='&'?acc[q]&B[q]:op==='^'?acc[q]^B[q]:op==='~'?(B[q]?0:acc[q]):acc[q]|B[q];
    }
    var r=bitsShow(acc,width,mode);if(r!==null)P.typeLine(r);
  }
  if(ops.length){run(ops);return}
  readIn(function(L){run(L.map(function(l){return l.replace(/\s+$/,'')}))});
};

/* ---------- lessecho (less 668): its arguments, quoted for less's shell ---------- */
F.lessecho=function(a){ /* lessecho.c: no metacharacter is known until -m or -n names one */
  var open='"',close='"',esc='\\',all=false,mc='',i=0,words=[];
  function num(r){ /* lstrtol(r, &s, 0), and whether it read anything */
    var m=/^[ \t]*([-+]?)(0x([0-9a-fA-F]*)|0([0-7]*)|([1-9][0-9]*))?[ \t]*/.exec(r),v=0;
    if(m[3]!==undefined)v=parseInt(m[3]||'0',16);else if(m[4]!==undefined)v=parseInt(m[4]||'0',8);else if(m[5])v=parseInt(m[5],10);
    if(m[1]==='-')v=-v;
    return {c:String.fromCharCode(((v%256)+256)%256),ok:m[0].length>0&&m[2]!==undefined||/^[ \t]/.test(r)};
  }
  for(;i<a.length;i++){var x=a[i];
    if(x.charAt(0)!=='-')break;
    var c=x.charAt(1),r=x.slice(2);
    if(c==='a'){all=true;continue}
    if(c==='o'){open=r.charAt(0)||'\u0000';continue}if(c==='c'){close=r.charAt(0)||'\u0000';continue}
    if(c==='p'||c==='d'||c==='n'||c==='f'){var v=num(r);if(!v.ok){err('Missing number after -'+c);st(1);return}if(c==='p')open=v.c;else if(c==='d')close=v.c;else if(c==='f')esc=v.c;else mc+=v.c;continue}
    if(c==='m'){mc+=r.charAt(0);continue}
    if(c==='e'){esc=r==='-'?'':r;continue}
    if(c==='?'){err('usage: lessecho [-ox] [-cx] [-pn] [-dn] [-mx] [-nn] [-ex] [-fn] [-a] file ...');st(0);return}
    if(c==='-'){
      if(r===''){i++;break}
      if(r==='version'){P.typeLine('1.15');return}
      if(r==='help'){err('usage: lessecho [-ox] [-cx] [-pn] [-dn] [-mx] [-nn] [-ex] [-fn] [-a] file ...');st(0);return}
      err('Invalid option after --');st(1);return;
    }
    err('Invalid option letter');st(1);return;
  }
  function meta(ch){return ch!==''&&mc.replace(/\u0000/g,'').indexOf(ch)>=0}
  for(;i<a.length;i++){var w=a[i],has=[].some.call(w,meta);
    if(all||has&&esc==='')w=open+w+close;
    else w=[].map.call(w,function(ch){return (meta(ch)?esc:'')+ch}).join('');
    words.push(w);
  }
  if(words.length)P.typeLine(words.join(' '));
};

/* ---------- lesspipe and lessfile (less 668): the commands for the shell's start-up, or a file decoded for less ---------- */
var LP=[ /* the script's case, in its order: [names, command, or what it says when the tool is not installed]; $1 is the file */
  [/\.a$/,'echo "No ar available"'],[/\.arj$/,'echo "No unarj available"'],[/\.tar\.bz2$/,'bunzip2 -dc "$1" | tar tvvf -'],[/\.bz$/,'echo "No bunzip available"'],
  [/\.bz2$/,'bunzip2 -dc "$1"'],[/\.(deb|udeb|ddeb|ipk)$/,'echo "$1:"; dpkg --info "$1"; echo; echo \'*** Contents:\'; dpkg-deb --contents "$1"'],
  [/\.doc$/,'if ( file "$1" | grep ASCII 2>/dev/null >/dev/null); then cat "$1"; else echo "No catdoc available"; fi'],[/\.egg$/,'echo "No unzip available"'],
  [/\.(gif|jpeg|jpg|pcd|png|tga|tiff|tif)$/,'echo "No identify available"; echo "Install ImageMagick to browse images"'],
  [/\.(iso|bin|raw)$/,'echo "No isoinfo available"; echo "Install mkisofs to view ISO images"'],[/\.(lha|lzh)$/,'echo "No lha available"'],
  [/\.(tar\.lz|tlz|lz)$/,'echo "No lzip or lunzip available"'],[/\.tar\.lzma$/,'lzma -dc "$1" | tar tfvv -'],[/\.lzma$/,'lzma -dc "$1"'],
  [/\.pdf$/,'echo "No pdftotext available"'],[/\.(rar|r[0-9][0-9])$/,'echo "No rar or unrar available"'],[/\.rpm$/,'echo "rpm isn\'t available, no query on rpm package possible"'],
  [/\.snap$/,'echo "No unsquashfs available"'],[/\.(tar\.gz|tgz|tar\.z|tar\.dz)$/,'tar tzvf "$1"'],[/\.(tar\.xz|txz)$/,'xz -dc "$1" | tar tfvv -'],
  [/\.(tar\.zst|tzst)$/,'zstd -qdc "$1" | tar tfvv -'],[/\.whl$/,'echo "No unzip available"'],[/\.xz$/,'xz -dc "$1"'],[/\.zst$/,'zstd -qdc "$1"'],
  [/\.(gz|z|dz)$/,'gzip -dc "$1"'],[/\.tar$/,'tar tvf "$1"'],[/\.(jar|war|ear|xpi|zip)$/,'echo "No unzip, miniunzip or miniunz available"'],
  [/\.7z$/,'echo "No 7za or 7zr available"'],[/\.zoo$/,'echo "No unzoo or zoo available"']];
function lessPipe(me,a){
  if(a.length===0){
    var csh=/csh$/.test(P.env.SHELL||''),open=me==='lessfile'?'/usr/bin/lessfile %s':'| /usr/bin/lesspipe %s',close='/usr/bin/'+me+' %s %s';
    say(csh?['setenv LESSOPEN "'+open+'";','setenv LESSCLOSE "'+close+'";']:['export LESSOPEN="'+open+'";','export LESSCLOSE="'+close+'";']);return;
  }
  if(a.length===2){ /* LESSCLOSE: lessfile removes the file it made; what goes wrong is said on /dev/tty */
    if(me==='lessfile'){var t=P.find(a[1]);if(t&&t.type!=='d')P.exec('rm -f '+P.shQuote(a[1]));else P.typeLine('Error in deleting '+a[1])}
    return;
  }
  if(a.length!==1)return;
  var f=a[0],n=P.find(f);
  if(!n||n.prot||!P.may(n,'r'))return; /* [ ! -r "$1" ]: nothing to do */
  var low=f.toLowerCase(),q=P.shQuote(f),cmd=null,home=P.st.home;
  for(var i=0;i<LP.length&&!cmd;i++)if(LP[i][0].test(low))cmd=LP[i][1];
  var uf=[home+'/.config/lessfilter',home+'/.lessfilter'].filter(function(x){var u=P.find(x);return u&&u.type!=='d'&&P.may(u,'x')})[0]; /* the user's own filter first */
  var body=(uf?P.shQuote(uf)+' '+q+' && exit 0; ':'')+(cmd||':').replace(/"\$1:"/g,P.shQuote(f+':')).replace(/"\$1"/g,q);
  if(me==='lessfile'){ /* the decoded text goes to a file of its own in /tmp (umask 077), whose name it prints if there is anything in it */
    P.queue(function(){P.capture('('+body+') 2>/dev/null',[],function(L){
      if(!L.length)return;
      var tmp='/tmp/lessf'+rnd8().slice(0,6);
      if(P.writeFile(tmp,L,false)){var t=P.find(tmp,true);if(t)t.mode='-rw-------';P.typeLine(tmp)}
    })});
    st(0);return;
  }
  P.exec('('+body+') 2>/dev/null');st(0);
}
F.lesspipe=function(a){lessPipe('lesspipe',a)};
F.lessfile=function(a){lessPipe('lessfile',a)};

/* ---------- discover-config (discover 2.1.0): how libdiscover was built ---------- */
var DCV=[['major_version','2'],['minor_version','1'],['micro_version','0'],['version','2.1.0'],['cppflags',''],['ldflags',''],['libs','-ldiscover -lusb-1.0 -lexpat'],['prefix','/usr'],
  ['exec_prefix','/usr/local'],['bindir','/usr/local/bin'],['sbindir','/usr/local/sbin'],['libexecdir','/usr/local/libexec'],['datadir',''],['sysconfdir','/etc'],['sharedstatedir','/usr/com'],
  ['localstatedir','/var'],['libdir','/usr/lib/x86_64-linux-gnu'],['includedir','/usr/include'],['oldincludedir','/usr/include'],['infodir','/usr/share/info'],
  ['mandir','/usr/share/man'],['build','x86_64-pc-linux-gnu'],['build_cpu','x86_64'],['build_vendor','pc'],['build_os','linux-gnu'],['host','x86_64-pc-linux-gnu'],
  ['host_cpu','x86_64'],['host_vendor','pc'],['host_os','linux-gnu'],['target','x86_64-pc-linux-gnu'],['target_cpu','x86_64'],['target_vendor','pc'],['target_os','linux-gnu'],
  ['lt_current','2'],['lt_revision','1'],['lt_age','0']];
F['discover-config']=function(a){
  var U=['usage: /usr/bin/discover-config --VAR ...','','Print the value of the variable VAR.  Run /usr/bin/discover-config -l or /usr/bin/discover-config --list for a list','of valid variable names.'];
  if(!a.length){say(U);st(64);return}
  var O=[];
  for(var i=0;i<a.length;i++){var x=a[i];
    if(x==='-l'){ /* --list, which its usage names, is not one it knows */say(O.concat(DCV.map(function(v){return v[0]})));return}
    var v=/^--(.*)$/.exec(x),f=v&&DCV.filter(function(d){return d[0]===v[1]})[0];
    if(!f){say(O.concat(U));st(64);return}
    O.push(f[1]);
  }
  say(O);
};

/* ---------- util-linux 2.41's ipcmk, ipcrm, ipcs and lsipc: this server's System V IPC, which the guest's ipcmk fills (kept for the session) ---------- */
var IPC=D.ipc||(D.ipc={shm:[],msg:[],sem:[],next:{shm:0,msg:0,sem:0},psx:[]});
var IPCL={msgmni:32000,msgmax:8192,msgmnb:16384,shmmni:4096,shmmax:'18446744073692774399',shmall:'18446744073692774399',sems:[32000,1024000000,500,32000],semvmx:32767};
function ipcHex(k){return '0x'+(k>>>0).toString(16).padStart(8,'0')}
function pidNow(){return P.pidNow&&P.pidNow()||P.newPid&&P.newPid()||1000}
function ctimeStr(t){return new Date(t).toString().replace(/^(\w+) (\w+) (\d+) (\d+) ([\d:]+).*$/,function(m,w,mo,d,y,h){return w+' '+mo+' '+String(+d).padStart(2)+' '+h+' '+y})}
function sizeArg(s){ /* strtosize: KiB, MiB ... with the iB optional */
  var m=/^(\d+)(?:([KMGTPEZY])(?:iB)?|([KMGTPEZY])B)?$/.exec(s);if(!m)return null;
  var p='KMGTPEZY',e=m[2]?p.indexOf(m[2])+1:m[3]?p.indexOf(m[3])+1:0;return m[3]?(+m[1])*Math.pow(1000,e):(+m[1])*Math.pow(1024,e);
}
function human(n){ /* size_to_human_string, as lsipc and ipcs --human print it */
  var u=['B','K','M','G','T','P','E'],i=0;while(n>=1024&&i<6){n/=1024;i++}
  if(i===0)return Math.round(n)+'B';var r=Math.round(n*10)/10;return (r%1===0?String(r):r.toFixed(1))+u[i];
}
F.ipcmk=function(a){
  var want=[],mode=0o644,name=null;
  for(var i=0;i<a.length;i++){var x=a[i],m=/^--([^=]+)(?:=(.*))?$/.exec(x),LO={shmem:'M','posix-shmem':'m',semaphore:'S','posix-semaphore':'s',queue:'Q','posix-mqueue':'q',mode:'p',name:'n',help:'h',version:'V'};
    var opts=[];
    if(m){var k=Object.keys(LO).filter(function(l){return l.indexOf(m[1])===0});if(k.indexOf(m[1])>=0)k=[m[1]];if(k.length!==1){P.tryHelp('ipcmk',"unrecognized option '"+x+"'",1);return}opts.push([LO[k[0]],m[2]])}
    else if(x.charAt(0)==='-'&&x.length>1){for(var j=1;j<x.length;j++){var c=x.charAt(j);if('MmSspn'.indexOf(c)>=0){var v=j+1<x.length?x.slice(j+1):undefined;opts.push([c,v]);break}opts.push([c])}}
    else{P.tryHelp('ipcmk','bad usage',1);return}
    for(var q=0;q<opts.length;q++){var c2=opts[q][0],val=opts[q][1];
      if('MmSspn'.indexOf(c2)>=0&&val===undefined){val=a[++i];if(val===undefined){P.tryHelp('ipcmk',"option requires an argument -- '"+c2+"'",1);return}}
      if(c2==='h'){say(['','Usage:',' ipcmk [options]','','Create various IPC resources.','','Options:',' -M, --shmem <size>       create shared memory segment of size <size>',
        ' -m, --posix-shmem <size> create POSIX shared memory segment of size <size>',' -S, --semaphore <number> create semaphore array with <number> elements',
        ' -s, --posix-semaphore    create POSIX semaphore',' -Q, --queue              create message queue',' -q, --posix-mqueue       create POSIX message queue',
        ' -p, --mode <mode>        permission for the resource (default is 0644)',' -n, --name <name>        name of the POSIX resource','',' -h, --help               display this help',
        ' -V, --version            display version','','Arguments:',' Values for <size> may be followed by a suffix: KiB, MiB,',' GiB, TiB, PiB, EiB, ZiB, or YiB (where the "iB" is optional).','',
        ' -n, --name <name> option is required for POSIX IPC','','For more details see ipcmk(1).']);return}
      if(c2==='V'){P.typeLine('ipcmk from util-linux 2.41.5');return}
      if(c2==='M'||c2==='m'){var sz=sizeArg(val);if(sz===null){err("ipcmk: failed to parse size: '"+val+"': Invalid argument");st(1);return}want.push([c2,sz]);continue}
      if(c2==='S'){if(!/^\d+$/.test(val)){err("ipcmk: failed to parse elements: '"+val+"': Invalid argument");st(1);return}want.push(['S',+val]);continue}
      if(c2==='Q'||c2==='s'||c2==='q'){want.push([c2]);continue}
      if(c2==='p'){mode=parseInt(val,8);continue}
      if(c2==='n'){name=val;continue}
      P.tryHelp('ipcmk',"invalid option -- '"+c2+"'",1);return;
    }
  }
  if(!want.length){P.tryHelp('ipcmk','bad usage',1);return}
  var out=[],now=P.now(),pid=pidNow();
  for(var w=0;w<want.length;w++){var t=want[w][0];
    if(/[msq]/.test(t)&&!name){P.tryHelp('ipcmk','name is required for POSIX IPC',1);return}
    var key=Math.floor(Math.random()*4294967295)>>>0;
    if(t==='M'){if(want[w][1]<1){err('ipcmk: create share memory failed: Invalid argument');st(1);return}var id=IPC.next.shm++;IPC.shm.push({id:id,key:key,mode:mode,size:want[w][1],ctime:+now,cpid:pid,owner:P.st.user});out.push('Shared memory id: '+id)}
    else if(t==='Q'){var id2=IPC.next.msg++;IPC.msg.push({id:id2,key:key,mode:mode,ctime:+now,owner:P.st.user});out.push('Message queue id: '+id2)}
    else if(t==='S'){if(want[w][1]<1){say(out);err('ipcmk: create semaphore failed: Invalid argument');st(1);return}var id3=IPC.next.sem++;IPC.sem.push({id:id3,key:key,mode:mode,nsems:want[w][1],ctime:+now,owner:P.st.user});out.push('Semaphore id: '+id3)}
    else{var nm=name.charAt(0)==='/'?name:'/'+name;IPC.psx.push({t:t,name:name,size:want[w][1]||0,mode:mode,mtime:+now,owner:P.st.user});out.push((t==='m'?'POSIX shared memory name: ':t==='q'?'POSIX message queue name: ':'POSIX semaphore name: ')+name)}
  }
  say(out);
};
F.ipcrm=function(a){
  var rc=0;
  function bad(m){P.tryHelp('ipcrm',m,1)}
  function rm(kind,how,v){
    var L=IPC[kind],k=how==='id'?parseInt(v,10):parseInt(v,16),i=-1;
    if(isNaN(k)||!/^\d+$/.test(v)&&how==='id'){err('ipcrm: invalid id: '+v);rc=1;return}
    for(var j=0;j<L.length;j++)if((how==='id'?L[j].id:L[j].key)===k)i=j;
    if(i<0||L[i].owner!==P.st.user&&!P.isRoot()){err('ipcrm: invalid '+(how==='id'?'id ('+v+')':'key ('+v+')'));rc=1;return}
    L.splice(i,1);
  }
  if(!a.length){bad('bad usage');return}
  if(/^(shm|msg|sem)$/.test(a[0])){var kind=a[0];if(a.length<2){bad('not enough arguments');return}a.slice(1).forEach(function(v){rm(kind,'id',v)});if(rc)st(rc);return}
  var MAP={m:['shm','id'],M:['shm','key'],q:['msg','id'],Q:['msg','key'],s:['sem','id'],S:['sem','key']},LO={'shmem-id':'m','shmem-key':'M','queue-id':'q','queue-key':'Q','semaphore-id':'s','semaphore-key':'S',all:'a',verbose:'v',help:'h',version:'V'};
  for(var i=0;i<a.length;i++){var x=a[i],m=/^--([^=]+)(?:=(.*))?$/.exec(x),c,v;
    if(m){var ks=Object.keys(LO).filter(function(l){return l.indexOf(m[1])===0});if(ks.indexOf(m[1])>=0)ks=[m[1]];if(ks.length!==1){bad("unrecognized option '"+x+"'");return}c=LO[ks[0]];v=m[2];
      if(c==='a'){var cat=v;if(v!==undefined&&!/^(shm|pshm|msg|pmsg|sem|psem)$/.test(v)){bad("unknown argument: "+v);return}['shm','msg','sem'].forEach(function(k){if(!cat||cat===k)IPC[k]=IPC[k].filter(function(r){return r.owner!==P.st.user})});continue}}
    else if(/^-[a-zA-Z]/.test(x)){c=x.charAt(1);v=x.length>2?x.slice(2):undefined}
    else{bad('bad usage');return}
    if(c==='h'){say(['','Usage:',' ipcrm [options]',' ipcrm shm|msg|sem <id>...','','Remove certain IPC resources.','','Options:',' -m, --shmem-id <id>        \t\t\t\tremove shared memory segment by id',
      ' -M, --shmem-key <key>      \t\t\t\tremove shared memory segment by key','     --posix-shmem <name>   \t\t\t\tremove POSIX shared memory segment by name',' -q, --queue-id <id>        \t\t\t\tremove message queue by id',
      ' -Q, --queue-key <key>      \t\t\t\tremove message queue by key','     --posix-mqueue <name>  \t\t\t\tremove POSIX message queue by name',' -s, --semaphore-id <id>    \t\t\t\tremove semaphore by id',
      ' -S, --semaphore-key <key>  \t\t\t\tremove semaphore by key','     --posix-semaphore <name> \t\t\t\tremove POSIX semaphore by name',' -a, --all[=shm|pshm|msg|pmsg|sem|psem]\tremove all (in the specified category)',
      ' -v, --verbose              \t\t\t\texplain what is being done','',' -h, --help                 display this help',' -V, --version              display version','','For more details see ipcrm(1).']);return}
    if(c==='V'){P.typeLine('ipcrm from util-linux 2.41.5');return}
    if(c==='a'){IPC.shm=IPC.shm.filter(function(r){return r.owner!==P.st.user});IPC.msg=IPC.msg.filter(function(r){return r.owner!==P.st.user});IPC.sem=IPC.sem.filter(function(r){return r.owner!==P.st.user});continue}
    if(c==='v')continue;
    if(!MAP[c]){bad("invalid option -- '"+c+"'");return}
    if(v===undefined){v=a[++i];if(v===undefined){bad("option requires an argument -- '"+c+"'");return}}
    rm(MAP[c][0],MAP[c][1],v);
  }
  if(rc)st(rc);
};
function ipcsOwn(r){return r.owner.slice(0,10).padEnd(10)}
F.ipcs=function(a){
  var res={},fmt='',id=null,hum=false,bytes=false;
  var LO={id:'i',help:'h',version:'V',shmems:'m',queues:'q',semaphores:'s',all:'a',time:'t',pid:'p',creator:'c',limits:'l',summary:'u',human:'H',bytes:'b'};
  for(var i=0;i<a.length;i++){var x=a[i],m=/^--([^=]+)(?:=(.*))?$/.exec(x),cs=[];
    if(m){var ks=Object.keys(LO).filter(function(l){return l.indexOf(m[1])===0});if(ks.indexOf(m[1])>=0)ks=[m[1]];if(ks.length!==1){P.tryHelp('ipcs',"unrecognized option '"+x+"'",1);return}cs=[[LO[ks[0]],m[2]]]}
    else if(/^-./.test(x)){for(var j=1;j<x.length;j++){var c=x.charAt(j);if(c==='i'){cs.push(['i',j+1<x.length?x.slice(j+1):undefined]);break}cs.push([c])}}
    else{P.tryHelp('ipcs','bad usage',1);return}
    for(var q=0;q<cs.length;q++){var c2=cs[q][0];
      if(c2==='i'){var v=cs[q][1];if(v===undefined){v=a[++i];if(v===undefined){P.tryHelp('ipcs',"option requires an argument -- 'i'",1);return}}id=+v;continue}
      if(c2==='h'){say(['','Usage:',' ipcs [resource-option...] [output-option]',' ipcs -m|-q|-s -i <id>','','Show information on IPC facilities.','','Options:',' -i, --id <id>  print details on resource identified by <id>',
        ' -h, --help     display this help',' -V, --version  display version','','Resource options:',' -m, --shmems      shared memory segments',' -q, --queues      message queues',' -s, --semaphores  semaphores',
        ' -a, --all         all (default)','','Output options:',' -t, --time        show attach, detach and change times',' -p, --pid         show PIDs of creator and last operator',
        ' -c, --creator     show creator and owner',' -l, --limits      show resource limits',' -u, --summary     show status summary','     --human       show sizes in human-readable format',
        ' -b, --bytes       show sizes in bytes','','For more details see ipcs(1).']);return}
      if(c2==='V'){P.typeLine('ipcs from util-linux 2.41.5');return}
      if('mqs'.indexOf(c2)>=0){res[c2]=true;continue}if(c2==='a'){res.m=res.q=res.s=true;continue}
      if('tpclu'.indexOf(c2)>=0){fmt=c2;continue}if(c2==='H'){hum=true;continue}if(c2==='b'){bytes=true;continue}
      P.tryHelp('ipcs',"invalid option -- '"+c2+"'",1);return;
    }
  }
  var R=Object.keys(res);
  if(id!==null){
    if(R.length!==1){err('ipcs: when using an ID, a single resource must be specified');st(1);return}
    var kind={m:'shm',q:'msg',s:'sem'}[R[0]],r=IPC[kind].filter(function(e){return e.id===id})[0];
    if(!r){err('ipcs: id '+id+' not found');st(0);return}
    var u=uidOf2(r.owner),o=('0'+(r.mode&0o777).toString(8));
    if(kind==='shm')say(['','Shared memory Segment shmid='+id,'uid='+u+'\tgid='+u+'\tcuid='+u+'\tcgid='+u,'mode='+o+'\taccess_perms='+o,'bytes='+r.size+'\tlpid=0\tcpid='+r.cpid+'\tnattch=0',
      'att_time=Not set                   ','det_time=Not set                   ','change_time='+ctimeStr(r.ctime)+'  ','']);
    else if(kind==='msg')say(['','Message Queue msqid='+id,'uid='+u+'\tgid='+u+'\tcuid='+u+'\tcgid='+u+'\tmode='+o,'cbytes=0\tqbytes=16384\tqnum=0\tlspid=0\tlrpid=0',
      'send_time=Not set                   ','rcv_time=Not set                   ','change_time='+ctimeStr(r.ctime)+'  ','']);
    else{var S=['','Semaphore Array semid='+id,'uid='+u+'\t gid='+u+'\t cuid='+u+'\t cgid='+u,'mode='+o+', access_perms='+o,'nsems = '+r.nsems,'otime = Not set                   ','ctime = '+ctimeStr(r.ctime)+'  ','semnum     value      ncount     zcount     pid       '];
      for(var n=0;n<r.nsems;n++)S.push(String(n).padEnd(10)+' 0          0          0          0         ');say(S.concat(['']))}
    return;
  }
  if(!R.length)R=['m','q','s'];
  var O=[],order=['q','m','s'].filter(function(k){return res[k]||!Object.keys(res).length});
  function hhmm(t){var d=new Date(t);return ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'][d.getMonth()]+' '+String(d.getDate()).padStart(2)+' '+[d.getHours(),d.getMinutes(),d.getSeconds()].map(function(v){return String(v).padStart(2,'0')}).join(':')}
  if(fmt==='l'){
    if(order.indexOf('q')>=0)O.push('','------ Messages Limits --------','max queues system wide = 32000',hum?'max size of message = 8K':'max size of message (bytes) = 8192',hum?'default max size of queue = 16K':'default max size of queue (bytes) = 16384');
    if(order.indexOf('m')>=0)O.push('','------ Shared Memory Limits --------','max number of segments = 4096',hum?'max seg size = 16E':'max seg size (kbytes) = 18014398509465599',hum?'max total shared memory = 16E':'max total shared memory (kbytes) = 18446744073709551612',hum?'min seg size = 1B':'min seg size (bytes) = 1');
    if(order.indexOf('s')>=0)O.push('','------ Semaphore Limits --------','max number of arrays = 32000','max semaphores per array = 32000','max semaphores system wide = 1024000000','max ops per semop call = 500','semaphore max value = 32767');
    say(O.concat(['']));return;
  }
  if(fmt==='u'){
    var pages=IPC.shm.reduce(function(s,r){return s+Math.ceil(r.size/4096)},0);
    if(order.indexOf('q')>=0)O.push('','------ Messages Status --------','allocated queues = '+IPC.msg.length,'used headers = 0','used space = 0 bytes');
    if(order.indexOf('m')>=0)O.push('','------ Shared Memory Status --------','segments allocated '+IPC.shm.length,'pages allocated '+pages,'pages resident  0','pages swapped   0','Swap performance: 0 attempts\t 0 successes');
    if(order.indexOf('s')>=0)O.push('','------ Semaphore Status --------','used arrays = '+IPC.sem.length,'allocated semaphores = '+IPC.sem.reduce(function(s,r){return s+r.nsems},0));
    say(O.concat(['']));return;
  }
  order.forEach(function(k){
    var L=IPC[{m:'shm',q:'msg',s:'sem'}[k]],p8=function(r){return ((r.mode&0o777).toString(8)).padEnd(10)},idc=function(r){return String(r.id).padEnd(10)};
    if(fmt==='t'){
      if(k==='m'){O.push('','------ Shared Memory Attach/Detach/Change Times --------','shmid      owner      attached             detached             changed             ');L.forEach(function(r){O.push(idc(r)+' '+ipcsOwn(r)+' Not set              Not set              '+hhmm(r.ctime).padEnd(20))})}
      if(k==='q'){O.push('','------ Message Queues Send/Recv/Change Times --------','msqid    owner      send                 recv                 change              ');L.forEach(function(r){O.push(String(r.id).padEnd(8)+' '+ipcsOwn(r)+' Not set              Not set              '+hhmm(r.ctime).padEnd(20))})}
      if(k==='s'){O.push('','------ Semaphore Operation/Change Times --------','semid    owner      last-op                    last-changed              ');L.forEach(function(r){O.push(String(r.id).padEnd(8)+' '+ipcsOwn(r)+'  Not set                    '+ctimeStr(r.ctime)+'  ')})}
    }else if(fmt==='p'){
      if(k==='m'){O.push('','------ Shared Memory Creator/Last-op PIDs --------','shmid      owner      cpid       lpid      ');L.forEach(function(r){O.push(idc(r)+' '+ipcsOwn(r)+' '+String(r.cpid).padEnd(10)+' '+'0'.padEnd(10))})}
      if(k==='q'){O.push('','------ Message Queues PIDs --------','msqid      owner      lspid      lrpid     ');L.forEach(function(r){O.push(String(r.id).padEnd(8)+' '+ipcsOwn(r)+'  '+'0'.padStart(5)+' '+'0'.padStart(9))})}
    }else if(fmt==='c'){
      var t={m:'Shared Memory Segment Creators/Owners',q:'Message Queues Creators/Owners',s:'Semaphore Arrays Creators/Owners'}[k],h={m:'shmid',q:'msqid',s:'semid'}[k];
      O.push('','------ '+t+' --------',h.padEnd(10)+' perms      cuid       cgid       uid        gid       ');
      L.forEach(function(r){var o=r.owner.padEnd(10);O.push(idc(r)+' '+p8(r)+' '+o+' '+o+' '+o+' '+o)});
    }else{
      if(k==='q'){O.push('','------ Message Queues --------','key        msqid      owner      perms      used-bytes   messages    ');L.forEach(function(r){O.push(ipcHex(r.key)+' '+idc(r)+' '+ipcsOwn(r)+' '+p8(r)+' '+'0'.padEnd(12)+' '+'0'.padEnd(12))})}
      if(k==='m'){O.push('','------ Shared Memory Segments --------','key        shmid      owner      perms      '+(hum?'size       ':'bytes      ')+'nattch     status      ');
        L.forEach(function(r){O.push(ipcHex(r.key)+' '+idc(r)+' '+ipcsOwn(r)+' '+p8(r)+' '+(hum?human(r.size).padStart(9)+' ':String(r.size).padEnd(10))+' '+'0'.padEnd(10)+' '+'      '+' '+'      ')})}
      if(k==='s'){O.push('','------ Semaphore Arrays --------','key        semid      owner      perms      nsems     ');L.forEach(function(r){O.push(ipcHex(r.key)+' '+idc(r)+' '+ipcsOwn(r)+' '+p8(r)+' '+String(r.nsems).padEnd(10))})}
    }
  });
  say(O.concat(['']));
};
function uidOf2(name){var r=P.colonRows('/etc/passwd').filter(function(x){return x[0]===name})[0];return r?+r[2]:0}
F.lsipc=function(a){
  var g=false,R={};
  for(var i=0;i<a.length;i++){var x=a[i];
    if(x==='-g'||x==='--global'){g=true;continue}
    var r1=x==='-m'||x==='--shmems'?'m':x==='-q'||x==='--queues'?'q':x==='-s'||x==='--semaphores'?'s':null;
    if(r1){if(Object.keys(R).some(function(k){return k!==r1})){err('lsipc: mutually exclusive arguments: --posix-shmems --posix-mqueues --posix-semaphores --shmems --queues --semaphores');st(1);return}R[r1]=(R[r1]||0)+1;continue}
    if(x==='-V'||x==='--version'){P.typeLine('lsipc from util-linux 2.41.5');return}
    if(/^--/.test(x)){P.tryHelp('lsipc',"unrecognized option '"+x+"'",1);return}
    if(/^-./.test(x)&&'hMQSiNbceJnloPrty'.indexOf(x.charAt(1))<0){P.tryHelp('lsipc',"invalid option -- '"+x.charAt(1)+"'",1);return}
  }
  var pages=IPC.shm.reduce(function(s,r){return s+Math.ceil(r.size/4096)},0),nsem=IPC.sem.reduce(function(s,r){return s+r.nsems},0),pq=IPC.psx.filter(function(p){return p.t==='q'}).length;
  function pct(u,l){return (u/l*100).toFixed(2)+'%'}
  var rows={q:[['MSGMNI','Number of System V message queues','32000',String(IPC.msg.length),pct(IPC.msg.length,32000)],['MSGMAX','Max size of System V message (bytes)','8K','-','-'],
      ['MSGMNB','Default max size of System V queue (bytes)','16K','-','-'],['MQUMNI','Number of POSIX message queues','256',String(pq),pct(pq,256)],['MQUMAX','Max size of POSIX message (bytes)','8K','-','-'],
      ['MQUMNB','Number of messages in POSIX message queue','10','-','-']],
    m:[['SHMMNI','Shared memory segments','4096',String(IPC.shm.length),pct(IPC.shm.length,4096)],['SHMALL','Shared memory pages','18446744073692774399','0','0.00%'],
      ['SHMMAX','Max size of shared memory segment (bytes)','16E','-','-'],['SHMMIN','Min size of shared memory segment (bytes)','1B','-','-']],
    s:[['SEMMNI','Number of semaphore identifiers','32000',String(IPC.sem.length),pct(IPC.sem.length,32000)],['SEMMNS','Total number of semaphores','1024000000',String(nsem),pct(nsem,1024000000)],
      ['SEMMSL','Max semaphores per semaphore set.','32000','-','-'],['SEMOPM','Max number of operations per semop(2)','500','-','-'],['SEMVMX','Semaphore max value','32767','-','-']]};
  var K=Object.keys(R);
  if(K.length&&!g){ /* the resources' own tables */
    var H={m:'KEY        ID     PERMS OWNER SIZE NATTCH STATUS CTIME  CPID LPID COMMAND',q:'KEY        ID     PERMS OWNER USEDBYTES MSGS LSPID LRPID',s:'KEY        ID     PERMS OWNER NSEMS'};
    K.forEach(function(k){var O=[H[k]],L=IPC[{m:'shm',q:'msg',s:'sem'}[k]];if(!L.length)return; /* nothing at all, not even the heading */L.forEach(function(r){var b=ipcHex(r.key)+' '+String(r.id).padEnd(2)+' '+modeStrIpc(r.mode)+' '+r.owner;
      O.push(k==='m'?b+' '+human(r.size).padStart(4)+'      0        '+hm2(r.ctime)+' '+String(r.cpid)+'    0 ':k==='q'?b+'        0B 0        0     0':b+' '+String(r.nsems).padStart(5))});say(O)});
    return;
  }
  var L=[];(K.length?['q','m','s'].filter(function(k){return R[k]}):['q','m','s']).forEach(function(k){L=L.concat(K.length&&k==='q'?rows.q.slice(0,3):rows[k])}); /* -q: System V's queues alone */
  var w=[8,0,0,0,0];L.forEach(function(r){for(var c=1;c<5;c++)w[c]=Math.max(w[c],r[c].length)});w[1]=Math.max(w[1],11);w[2]=Math.max(w[2],5);w[3]=Math.max(w[3],4);w[4]=Math.max(w[4],4);
  /* -g with -m, -q or -s: one table, the resource's own columns (empty: -g lists no resource) before the limits' */
  var pre=K.length?{m:'KEY ID PERMS OWNER SIZE NATTCH STATUS CTIME CPID LPID COMMAND ',q:'KEY ID PERMS OWNER USEDBYTES MSGS LSPID LRPID ',s:'KEY ID PERMS OWNER NSEMS '}[K[0]].repeat(R[K[0]]):'',pad=' '.repeat(pre.length); /* given twice, its columns are there twice */
  say([pre+'RESOURCE '+'DESCRIPTION'.padEnd(w[1])+' '+'LIMIT'.padStart(w[2])+' '+'USED'.padStart(w[3])+' '+'USE%'.padStart(w[4])]
    .concat(L.map(function(r){return pad+r[0].padEnd(8)+' '+r[1].padEnd(w[1])+' '+r[2].padStart(w[2])+' '+r[3].padStart(w[3])+' '+r[4].padStart(w[4])})));
};
function modeStrIpc(m){var R='rwxrwxrwx',s='';for(var i=0;i<9;i++)s+=m&(256>>i)?R.charAt(i):'-';return s}
function hm2(t){var d=new Date(t);return String(d.getHours()).padStart(2,'0')+':'+String(d.getMinutes()).padStart(2,'0')}

/* ---------- dpkg 1.22's dpkg-divert, dpkg-statoverride and dpkg-realpath; apt 3.0's apt-config and apt-sortpkgs: this server's
   diversions and overrides (Debian's merged-/usr ones), which only root may change ---------- */
var DPK={"ddhelp": ["Usage: dpkg-divert [<option>...] <command>", "", "Commands:", "  [--add] <file>           add a diversion.", "  --remove <file>          remove the diversion.", "  --list [<glob-pattern>]  show file diversions.", "  --listpackage <file>     show what package diverts the file.", "  --truename <file>        return the diverted file.", "", "Options:", "  --package <package>      name of the package whose copy of <file> will not", "                             be diverted.", "  --local                  all packages' versions are diverted.", "  --divert <divert-to>     the name used by other packages' versions.", "  --rename                 actually move the file aside (or back).", "  --no-rename              do not move the file aside (or back) (default).", "  --admindir <directory>   set the directory with the diversions file.", "  --instdir <directory>    set the root directory, but not the admin dir.", "  --root <directory>       set the directory of the root filesystem.", "  --test                   don't do anything, just demonstrate.", "  --quiet                  quiet operation, minimal output.", "  --help                   show this help message.", "  --version                show the version.", "", "When adding, default is --local and --divert <original>.distrib.", "When removing, --package or --local and --divert must match if specified.", "Package preinst/postrm scripts should always specify --package and --divert."], "sohelp": ["Usage: dpkg-statoverride [<option> ...] <command>", "", "Commands:", "  --add <owner> <group> <mode> <path>", "                           add a new <path> entry into the database.", "  --remove <path>          remove <path> from the database.", "  --list [<glob-pattern>]  list current overrides in the database.", "", "Options:", "  --admindir <directory>   set the directory with the statoverride file.", "  --instdir <directory>    set the root directory, but not the admin dir.", "  --root <directory>       set the directory of the root filesystem.", "  --update                 immediately update <path> permissions.", "  --force                  deprecated alias for --force-all.", "  --force-<thing>[,...]    override problems (see --force-help).", "  --no-force-<thing>[,...] stop when problems encountered.", "  --refuse-<thing>[,...]   ditto.", "  --quiet                  quiet operation, minimal output.", "  --help                   show this help message.", "  --version                show the version."], "rphelp": ["Usage: dpkg-realpath [<option>...] <pathname>", "", "Options:", "  -z, --zero                   end output line with NUL, not newline.", "      --instdir <directory>    set the root directory.", "      --root <directory>       set the root directory.", "      --version                show the version.", "      --help                   show this help message."], "ddver": ["Debian dpkg-divert version 1.22.22 (amd64).", "This is free software; see the GNU General Public License version 2 or", "later for copying conditions. There is NO warranty."], "sover": ["Debian dpkg-statoverride version 1.22.22 (amd64).", "This is free software; see the GNU General Public License version 2 or", "later for copying conditions. There is NO warranty."], "rpver": ["Debian dpkg-realpath version 1.22.22 (amd64).", "This is free software; see the GNU General Public License version 2 or", "later for copying conditions. There is NO warranty."], "ashelp": ["apt 3.0.4 (amd64)", "Usage: apt-sortpkgs [options] file1 [file2 ...]", "", "apt-sortpkgs is a simple tool to sort package information files.", "By default it sorts by binary package information, but the -s option", "can be used to switch to source package ordering instead.", "", "See apt-sortpkgs(1) for more information about the available commands.", "Configuration options and syntax is detailed in apt.conf(5).", "Information about how to configure sources can be found in sources.list(5).", "Package and version choices can be expressed via apt_preferences(5).", "Security details are available in apt-secure(8)."], "achelp": ["apt 3.0.4 (amd64)", "Usage: apt-config [options] command", "", "apt-config is an interface to the configuration settings used by", "all APT tools, mainly intended for debugging and shell scripting.", "", "Most used commands:", "  shell - get configuration values via shell evaluation", "  dump - show the active configuration setting", "", "See apt-config(8) for more information about the available commands.", "Configuration options and syntax is detailed in apt.conf(5).", "Information about how to configure sources can be found in sources.list(5).", "Package and version choices can be expressed via apt_preferences(5).", "Security details are available in apt-secure(8)."], "dump": ["APT \"\";", "APT::Architecture \"amd64\";", "APT::Build-Essential \"\";", "APT::Build-Essential:: \"build-essential\";", "APT::Install-Recommends \"1\";", "APT::Install-Suggests \"0\";", "APT::Key \"\";", "APT::Key::Assert-Pubkey-Algo \">=rsa2048,ed25519,ed448,nistp256,nistp384,nistp512,brainpoolP256r1,brainpoolP320r1,brainpoolP384r1,brainpoolP512r1,secp256k1\";", "APT::Key::Assert-Pubkey-Algo::Next \">=rsa2048,ed25519,ed448,nistp256,nistp384,nistp512\";", "APT::Key::Assert-Pubkey-Algo::Future \">=rsa3072,ed25519,ed448\";", "APT::Sandbox \"\";", "APT::Sandbox::User \"_apt\";", "APT::NeverAutoRemove \"\";", "APT::NeverAutoRemove:: \"^firmware-linux.*\";", "APT::NeverAutoRemove:: \"^linux-firmware$\";", "APT::NeverAutoRemove:: \"^linux-image-[a-z0-9]*$\";", "APT::NeverAutoRemove:: \"^linux-image-[a-z0-9]*-[a-z0-9]*$\";", "APT::VersionedKernelPackages \"\";", "APT::VersionedKernelPackages:: \"linux-.*\";", "APT::VersionedKernelPackages:: \"kfreebsd-.*\";", "APT::VersionedKernelPackages:: \"gnumach-.*\";", "APT::VersionedKernelPackages:: \".*-modules\";", "APT::VersionedKernelPackages:: \".*-kernel\";", "APT::Never-MarkAuto-Sections \"\";", "APT::Never-MarkAuto-Sections:: \"metapackages\";", "APT::Never-MarkAuto-Sections:: \"tasks\";", "APT::Move-Autobit-Sections \"\";", "APT::Move-Autobit-Sections:: \"oldlibs\";", "APT::Periodic \"\";", "APT::Periodic::Update-Package-Lists \"1\";", "APT::Periodic::Unattended-Upgrade \"1\";", "APT::AutoRemove \"\";", "APT::AutoRemove::SuggestsImportant \"false\";", "APT::Update \"\";", "APT::Update::Post-Invoke \"\";", "APT::Update::Post-Invoke:: \"rm -f /var/cache/apt/archives/*.deb /var/cache/apt/archives/partial/*.deb /var/cache/apt/*.bin || true\";", "APT::Architectures \"\";", "APT::Architectures:: \"amd64\";", "APT::Compressor \"\";", "APT::Compressor::. \"\";", "APT::Compressor::.::Name \".\";", "APT::Compressor::.::Extension \"\";", "APT::Compressor::.::Binary \"\";", "APT::Compressor::.::Cost \"0\";", "APT::Compressor::zstd \"\";", "APT::Compressor::zstd::Name \"zstd\";", "APT::Compressor::zstd::Extension \".zst\";", "APT::Compressor::zstd::Binary \"zstd\";", "APT::Compressor::zstd::Cost \"60\";", "APT::Compressor::zstd::CompressArg \"\";", "APT::Compressor::zstd::CompressArg:: \"-6\";", "APT::Compressor::zstd::UncompressArg \"\";", "APT::Compressor::zstd::UncompressArg:: \"-d\";", "APT::Compressor::lz4 \"\";", "APT::Compressor::lz4::Name \"lz4\";", "APT::Compressor::lz4::Extension \".lz4\";", "APT::Compressor::lz4::Binary \"false\";", "APT::Compressor::lz4::Cost \"50\";", "APT::Compressor::gzip \"\";", "APT::Compressor::gzip::Name \"gzip\";", "APT::Compressor::gzip::Extension \".gz\";", "APT::Compressor::gzip::Binary \"gzip\";", "APT::Compressor::gzip::Cost \"100\";", "APT::Compressor::gzip::CompressArg \"\";", "APT::Compressor::gzip::CompressArg:: \"-6n\";", "APT::Compressor::gzip::UncompressArg \"\";", "APT::Compressor::gzip::UncompressArg:: \"-d\";", "APT::Compressor::xz \"\";", "APT::Compressor::xz::Name \"xz\";", "APT::Compressor::xz::Extension \".xz\";", "APT::Compressor::xz::Binary \"xz\";", "APT::Compressor::xz::Cost \"200\";", "APT::Compressor::xz::CompressArg \"\";", "APT::Compressor::xz::CompressArg:: \"-6\";", "APT::Compressor::xz::UncompressArg \"\";", "APT::Compressor::xz::UncompressArg:: \"-d\";", "APT::Compressor::bzip2 \"\";", "APT::Compressor::bzip2::Name \"bzip2\";", "APT::Compressor::bzip2::Extension \".bz2\";", "APT::Compressor::bzip2::Binary \"bzip2\";", "APT::Compressor::bzip2::Cost \"300\";", "APT::Compressor::bzip2::CompressArg \"\";", "APT::Compressor::bzip2::CompressArg:: \"-6\";", "APT::Compressor::bzip2::UncompressArg \"\";", "APT::Compressor::bzip2::UncompressArg:: \"-d\";", "APT::Compressor::lzma \"\";", "APT::Compressor::lzma::Name \"lzma\";", "APT::Compressor::lzma::Extension \".lzma\";", "APT::Compressor::lzma::Binary \"xz\";", "APT::Compressor::lzma::Cost \"400\";", "APT::Compressor::lzma::CompressArg \"\";", "APT::Compressor::lzma::CompressArg:: \"--format=lzma\";", "APT::Compressor::lzma::CompressArg:: \"-6\";", "APT::Compressor::lzma::UncompressArg \"\";", "APT::Compressor::lzma::UncompressArg:: \"--format=lzma\";", "APT::Compressor::lzma::UncompressArg:: \"-d\";", "Dir \"/\";", "Dir::State \"var/lib/apt\";", "Dir::State::lists \"lists/\";", "Dir::State::cdroms \"cdroms.list\";", "Dir::State::extended_states \"extended_states\";", "Dir::State::status \"/var/lib/dpkg/status\";", "Dir::Cache \"var/cache/apt\";", "Dir::Cache::archives \"archives/\";", "Dir::Cache::srcpkgcache \"\";", "Dir::Cache::pkgcache \"\";", "Dir::Etc \"etc/apt\";", "Dir::Etc::sourcelist \"sources.list\";", "Dir::Etc::sourceparts \"sources.list.d\";", "Dir::Etc::main \"apt.conf\";", "Dir::Etc::netrc \"auth.conf\";", "Dir::Etc::netrcparts \"auth.conf.d\";", "Dir::Etc::parts \"apt.conf.d\";", "Dir::Etc::preferences \"preferences\";", "Dir::Etc::preferencesparts \"preferences.d\";", "Dir::Etc::trustedparts \"trusted.gpg.d\";", "Dir::Etc::apt-listchanges-main \"listchanges.conf\";", "Dir::Etc::apt-listchanges-parts \"listchanges.conf.d\";", "Dir::Boot \"boot\";", "Dir::Usr \"usr\";", "Dir::Bin \"\";", "Dir::Bin::methods \"/usr/lib/apt/methods\";", "Dir::Bin::solvers \"\";", "Dir::Bin::solvers:: \"/usr/lib/apt/solvers\";", "Dir::Bin::planners \"\";", "Dir::Bin::planners:: \"/usr/lib/apt/planners\";", "Dir::Bin::dpkg \"/usr/bin/dpkg\";", "Dir::Bin::gzip \"/bin/gzip\";", "Dir::Bin::bzip2 \"/bin/bzip2\";", "Dir::Bin::xz \"/usr/bin/xz\";", "Dir::Bin::lz4 \"/usr/bin/lz4\";", "Dir::Bin::zstd \"/usr/bin/zstd\";", "Dir::Bin::lzma \"/usr/bin/xz\";", "Dir::Media \"\";", "Dir::Media::MountPath \"/media/apt\";", "Dir::Log \"var/log/apt\";", "Dir::Log::Terminal \"term.log\";", "Dir::Log::History \"history.log\";", "Dir::Log::Planner \"eipp.log.xz\";", "Dir::Ignore-Files-Silently \"\";", "Dir::Ignore-Files-Silently:: \"~$\";", "Dir::Ignore-Files-Silently:: \"\\.disabled$\";", "Dir::Ignore-Files-Silently:: \"\\.bak$\";", "Dir::Ignore-Files-Silently:: \"\\.dpkg-[a-z]+$\";", "Dir::Ignore-Files-Silently:: \"\\.ucf-[a-z]+$\";", "Dir::Ignore-Files-Silently:: \"\\.save$\";", "Dir::Ignore-Files-Silently:: \"\\.orig$\";", "Dir::Ignore-Files-Silently:: \"\\.distUpgrade$\";", "Acquire \"\";", "Acquire::AllowInsecureRepositories \"0\";", "Acquire::AllowWeakRepositories \"0\";", "Acquire::AllowDowngradeToInsecureRepositories \"0\";", "Acquire::cdrom \"\";", "Acquire::cdrom::mount \"/media/cdrom/\";", "Acquire::IndexTargets \"\";", "Acquire::IndexTargets::deb \"\";", "Acquire::IndexTargets::deb::Packages \"\";", "Acquire::IndexTargets::deb::Packages::MetaKey \"$(COMPONENT)/binary-$(ARCHITECTURE)/Packages\";", "Acquire::IndexTargets::deb::Packages::flatMetaKey \"Packages\";", "Acquire::IndexTargets::deb::Packages::ShortDescription \"Packages\";", "Acquire::IndexTargets::deb::Packages::Description \"$(RELEASE)/$(COMPONENT) $(ARCHITECTURE) Packages\";", "Acquire::IndexTargets::deb::Packages::flatDescription \"$(RELEASE) Packages\";", "Acquire::IndexTargets::deb::Packages::Optional \"0\";", "Acquire::IndexTargets::deb::Translations \"\";", "Acquire::IndexTargets::deb::Translations::MetaKey \"$(COMPONENT)/i18n/Translation-$(LANGUAGE)\";", "Acquire::IndexTargets::deb::Translations::flatMetaKey \"$(LANGUAGE)\";", "Acquire::IndexTargets::deb::Translations::ShortDescription \"Translation-$(LANGUAGE)\";", "Acquire::IndexTargets::deb::Translations::Description \"$(RELEASE)/$(COMPONENT) Translation-$(LANGUAGE)\";", "Acquire::IndexTargets::deb::Translations::flatDescription \"$(RELEASE) Translation-$(LANGUAGE)\";", "Acquire::IndexTargets::deb-src \"\";", "Acquire::IndexTargets::deb-src::Sources \"\";", "Acquire::IndexTargets::deb-src::Sources::MetaKey \"$(COMPONENT)/source/Sources\";", "Acquire::IndexTargets::deb-src::Sources::flatMetaKey \"Sources\";", "Acquire::IndexTargets::deb-src::Sources::ShortDescription \"Sources\";", "Acquire::IndexTargets::deb-src::Sources::Description \"$(RELEASE)/$(COMPONENT) Sources\";", "Acquire::IndexTargets::deb-src::Sources::flatDescription \"$(RELEASE) Sources\";", "Acquire::IndexTargets::deb-src::Sources::Optional \"0\";", "Acquire::Changelogs \"\";", "Acquire::Changelogs::URI \"\";", "Acquire::Changelogs::URI::Origin \"\";", "Acquire::Changelogs::URI::Origin::Debian \"https://metadata.ftp-master.debian.org/changelogs/@CHANGEPATH@_changelog\";", "Acquire::Changelogs::URI::Origin::Ubuntu \"https://changelogs.ubuntu.com/changelogs/pool/@CHANGEPATH@/changelog\";", "Acquire::Changelogs::AlwaysOnline \"\";", "Acquire::Changelogs::AlwaysOnline::Origin \"\";", "Acquire::Changelogs::AlwaysOnline::Origin::Ubuntu \"1\";", "Acquire::Snapshots \"\";", "Acquire::Snapshots::URI \"\";", "Acquire::Snapshots::URI::Origin \"\";", "Acquire::Snapshots::URI::Origin::Debian \"https://snapshot.debian.org/archive/debian/@SNAPSHOTID@/\";", "Acquire::Snapshots::URI::Origin::Ubuntu \"https://snapshot.ubuntu.com/ubuntu/@SNAPSHOTID@/\";", "Acquire::Snapshots::URI::Override \"\";", "Acquire::Snapshots::URI::Override::Label \"\";", "Acquire::Snapshots::URI::Override::Label::Debian-Security \"https://snapshot.debian.org/archive/debian-security/@SNAPSHOTID@/\";", "Acquire::Snapshots::URI::Host \"\";", "Acquire::Snapshots::URI::Host::archive.ubuntu.com \"https://snapshot.ubuntu.com/@PATH@/@SNAPSHOTID@/\";", "Acquire::Snapshots::URI::Host::deb.debian.org \"https://snapshot.debian.org/archive/@PATH@/@SNAPSHOTID@/\";", "Acquire::Snapshots::URI::Host::.archive.ubuntu.com \"https://snapshot.ubuntu.com/@PATH@/@SNAPSHOTID@/\";", "Acquire::Snapshots::URI::Host::security.ubuntu.com \"https://snapshot.ubuntu.com/@PATH@/@SNAPSHOTID@/\";", "Acquire::Snapshots::URI::Host::ppa.launchpadcontent.net \"https://snapshot.ppa.launchpadcontent.net/@PATH@/@SNAPSHOTID@/\";", "Acquire::Snapshots::URI::Host::ppa.launchpad.net \"https://snapshot.ppa.launchpadcontent.net/@PATH@/@SNAPSHOTID@/\";", "Acquire::GzipIndexes \"true\";", "Acquire::Languages \"\";", "Acquire::Languages:: \"none\";", "Acquire::CompressionTypes \"\";", "Acquire::CompressionTypes::xz \"xz\";", "Acquire::CompressionTypes::bz2 \"bzip2\";", "Acquire::CompressionTypes::lzma \"lzma\";", "Acquire::CompressionTypes::gz \"gzip\";", "Acquire::CompressionTypes::lz4 \"lz4\";", "Acquire::CompressionTypes::zst \"zstd\";", "DPkg \"\";", "DPkg::Path \"/usr/sbin:/usr/bin:/sbin:/bin\";", "DPkg::Pre-Install-Pkgs \"\";", "DPkg::Pre-Install-Pkgs:: \"/usr/bin/apt-listchanges --apt || test $? -lt 10\";", "DPkg::Pre-Install-Pkgs:: \"/usr/sbin/dpkg-preconfigure --apt || true\";", "DPkg::Tools \"\";", "DPkg::Tools::Options \"\";", "DPkg::Tools::Options::/usr/bin/apt-listchanges \"\";", "DPkg::Tools::Options::/usr/bin/apt-listchanges::Version \"2\";", "DPkg::Tools::Options::/usr/bin/apt-listchanges::InfoFD \"20\";", "DPkg::Post-Invoke \"\";", "DPkg::Post-Invoke:: \"rm -f /var/cache/apt/archives/*.deb /var/cache/apt/archives/partial/*.deb /var/cache/apt/*.bin || true\";", "Unattended-Upgrade \"\";", "Unattended-Upgrade::Origins-Pattern \"\";", "Unattended-Upgrade::Origins-Pattern:: \"origin=Debian,codename=${distro_codename},label=Debian\";", "Unattended-Upgrade::Origins-Pattern:: \"origin=Debian,codename=${distro_codename},label=Debian-Security\";", "Unattended-Upgrade::Origins-Pattern:: \"origin=Debian,codename=${distro_codename}-security,label=Debian-Security\";", "Binary \"apt-config\";", "Binary::apt-cdrom \"\";", "Binary::apt-cdrom::APT \"\";", "Binary::apt-cdrom::APT::Internal \"\";", "Binary::apt-cdrom::APT::Internal::OpProgress \"\";", "Binary::apt-cdrom::APT::Internal::OpProgress::EraseLines \"0\";", "Binary::apt \"\";", "Binary::apt::APT \"\";", "Binary::apt::APT::Color \"1\";", "Binary::apt::APT::Output-Version \"30\";", "Binary::apt::APT::Cache \"\";", "Binary::apt::APT::Cache::Show \"\";", "Binary::apt::APT::Cache::Show::Version \"2\";", "Binary::apt::APT::Cache::AllVersions \"0\";", "Binary::apt::APT::Cache::ShowVirtuals \"1\";", "Binary::apt::APT::Cache::Search \"\";", "Binary::apt::APT::Cache::Search::Version \"2\";", "Binary::apt::APT::Cache::ShowDependencyType \"1\";", "Binary::apt::APT::Cache::ShowVersion \"1\";", "Binary::apt::APT::Get \"\";", "Binary::apt::APT::Get::Upgrade-Allow-New \"1\";", "Binary::apt::APT::Get::Update \"\";", "Binary::apt::APT::Get::Update::InteractiveReleaseInfoChanges \"1\";", "Binary::apt::APT::Cmd \"\";", "Binary::apt::APT::Cmd::Show-Update-Stats \"1\";", "Binary::apt::APT::Cmd::Pattern-Only \"1\";", "Binary::apt::APT::Keep-Downloaded-Packages \"0\";", "Binary::apt::DPkg \"\";", "Binary::apt::DPkg::Progress-Fancy \"1\";", "Binary::apt::DPkg::Lock \"\";", "Binary::apt::DPkg::Lock::Timeout \"120\";", "Binary::apt::Pager \"1\";", "CommandLine \"\";", "CommandLine::AsString \"apt-config dump\";"], "div": [["/sbin/mkfs.bfs", "/sbin/mkfs.bfs.usr-is-merged", "util-linux-extra"], ["/lib/x86_64-linux-gnu/libhistory.so.8.2", "/lib/x86_64-linux-gnu/libhistory.so.8.2.usr-is-merged", "libreadline8t64"], ["/lib/x86_64-linux-gnu/libreadline.so.8", "/lib/x86_64-linux-gnu/libreadline.so.8.usr-is-merged", "libreadline8t64"], ["/lib/x86_64-linux-gnu/libe2p.so.2", "/lib/x86_64-linux-gnu/libe2p.so.2.usr-is-merged", "libext2fs2t64"], ["/sbin/mkfs.minix", "/sbin/mkfs.minix.usr-is-merged", "util-linux-extra"], ["/lib/x86_64-linux-gnu/libext2fs.so.2.4", "/lib/x86_64-linux-gnu/libext2fs.so.2.4.usr-is-merged", "libext2fs2t64"], ["/sbin/mkfs.cramfs", "/sbin/mkfs.cramfs.usr-is-merged", "util-linux-extra"], ["/lib64/ld-linux-x86-64.so.2", "/lib64/ld-linux-x86-64.so.2.usr-is-merged", "libc6"], ["/lib/x86_64-linux-gnu/libext2fs.so.2", "/lib/x86_64-linux-gnu/libext2fs.so.2.usr-is-merged", "libext2fs2t64"], ["/lib/x86_64-linux-gnu/libhistory.so.8", "/lib/x86_64-linux-gnu/libhistory.so.8.usr-is-merged", "libreadline8t64"], ["/lib/x86_64-linux-gnu/libreadline.so.8.2", "/lib/x86_64-linux-gnu/libreadline.so.8.2.usr-is-merged", "libreadline8t64"], ["/lib/x86_64-linux-gnu/libe2p.so.2.3", "/lib/x86_64-linux-gnu/libe2p.so.2.3.usr-is-merged", "libext2fs2t64"], ["/libx32", "/.libx32.usr-is-merged", "base-files"], ["/sbin/ctrlaltdel", "/sbin/ctrlaltdel.usr-is-merged", "util-linux-extra"], ["/sbin/fsck.minix", "/sbin/fsck.minix.usr-is-merged", "util-linux-extra"], ["/lib32", "/.lib32.usr-is-merged", "base-files"], ["/libo32", "/.libo32.usr-is-merged", "base-files"], ["/lib/x86_64-linux-gnu/libtirpc.so.3", "/lib/x86_64-linux-gnu/libtirpc.so.3.usr-is-merged", "libtirpc3t64"], ["/lib/x86_64-linux-gnu/libtirpc.so.3.0.0", "/lib/x86_64-linux-gnu/libtirpc.so.3.0.0.usr-is-merged", "libtirpc3t64"], ["/sbin/fsck.cramfs", "/sbin/fsck.cramfs.usr-is-merged", "util-linux-extra"]], "so": ["root games 2755 /usr/lib/games/nethack/recover", "root crontab 2755 /usr/bin/crontab", "root Debian-exim 640 /etc/exim4/passwd.client", "root messagebus 4754 /usr/lib/dbus-1.0/dbus-daemon-launch-helper"]};
function dpkgErr(me,msg,use){err(me+': error: '+msg);if(use){err('');err('Use --help for help about '+use+'.')}st(2)}
function fnm(pat,s){return (P.globRe?P.globRe(pat):new RegExp('^'+pat.replace(/[.+^${}()|\\]/g,'\\$&').replace(/\*/g,'.*').replace(/\?/g,'.')+'$')).test(s)}
F['dpkg-divert']=function(a){
  var me='dpkg-divert',use='diverting files',cmd=null,ops=[],pkg=null,local=false,divert=null,rename=null,test=false,quiet=false;
  for(var i=0;i<a.length;i++){var x=a[i],m=/^--([^=]+)(?:=(.*))?$/.exec(x);
    if(!m){if(x.charAt(0)==='-'&&x.length>1){dpkgErr(me,'unknown option '+x,use);return}ops.push(x);continue}
    var k=m[1],v=m[2];
    if(/^(add|remove|list|listpackage|truename)$/.test(k)){if(cmd&&cmd!==k){dpkgErr(me,'conflicting actions --'+k+' and --'+cmd,use);return}cmd=k;continue}
    if(k==='help'){say(DPK.ddhelp);return}if(k==='version'){say(DPK.ddver);return}
    if(/^(package|divert|admindir|instdir|root)$/.test(k)){if(v===undefined)v=a[++i];if(v===undefined){dpkgErr(me,'--'+k+' needs an argument',use);return}if(k==='package')pkg=v;if(k==='divert')divert=v;continue}
    if(k==='local'){local=true;continue}if(k==='rename'){rename=true;continue}if(k==='no-rename'){rename=false;continue}if(k==='test'){test=true;continue}if(k==='quiet'){quiet=true;continue}
    dpkgErr(me,'unknown option '+x,use);return;
  }
  cmd=cmd||'add';
  var D3=DPK.div.map(function(d){return {from:d[0],to:d[1],pkg:d[2]===':'?'':d[2]}});
  function desc(d){return (d.pkg?'diversion of ':'local diversion of ')+d.from+' to '+d.to+(d.pkg?' by '+d.pkg:'')}
  if(cmd==='list'){say(D3.filter(function(d){return !ops.length||ops.some(function(p){return fnm(p,d.from)||fnm(p,d.to)||fnm(p,d.pkg)})}).map(desc));return}
  if(cmd==='listpackage'||cmd==='truename'){
    if(ops.length!==1){dpkgErr(me,'--'+cmd+' needs a single argument',use);return}
    var f=D3.filter(function(d){return d.from===ops[0]})[0];
    if(cmd==='truename')P.typeLine(f?f.to:ops[0]);else if(f)P.typeLine(f.pkg||'LOCAL');
    return;
  }
  if(rename===null&&cmd!=='list')err(me+': warning: please specify --no-rename explicitly, the default will change to --rename in 1.20.x');
  if(ops.length!==1){dpkgErr(me,'--'+cmd+' needs a single argument',use);return}
  var file=ops[0];
  if(file.charAt(0)!=='/'){dpkgErr(me,"filename \""+file+"\" is not absolute",use);return}
  var ex=D3.filter(function(d){return d.from===file})[0];
  if(cmd==='remove'){
    if(!ex){if(!quiet)P.typeLine("No diversion 'any diversion of "+file+"', none removed.");st(0);return}
    if(!quiet)P.typeLine("Removing '"+desc(ex)+"'");
  }else{
    var to=divert||file+'.distrib',nd={from:file,to:to,pkg:pkg||''};
    if(ex){if(ex.to===to&&ex.pkg===nd.pkg){if(!quiet)P.typeLine("Leaving '"+desc(ex)+"'");st(0);return}dpkgErr(me,"'"+desc(nd)+"' clashes with '"+desc(ex)+"'");return}
    if(!quiet)P.typeLine("Adding '"+desc(nd)+"'");
  }
  if(test){st(0);return}
  dpkgErr(me,"unable to create new file '/var/lib/dpkg/diversions-new': Permission denied");
};
F['dpkg-statoverride']=function(a){
  var me='dpkg-statoverride',use='overriding file stat information',cmd=null,ops=[],quiet=false;
  for(var i=0;i<a.length;i++){var x=a[i],m=/^--([^=]+)(?:=(.*))?$/.exec(x);
    if(!m){if(x.charAt(0)==='-'&&x.length>1){dpkgErr(me,'unknown option '+x,use);return}ops.push(x);continue}
    var k=m[1];
    if(/^(add|remove|list)$/.test(k)){if(cmd&&cmd!==k){dpkgErr(me,'conflicting actions --'+k+' and --'+cmd,use);return}cmd=k;continue}
    if(k==='help'){say(DPK.sohelp);return}if(k==='version'){say(DPK.sover);return}
    if(/^(admindir|instdir|root)$/.test(k)){if(m[2]===undefined)i++;continue}
    if(/^(update|force|force-.*|no-force|refuse-.*|quiet)$/.test(k)){if(k==='quiet')quiet=true;continue}
    dpkgErr(me,'unknown option '+x,use);return;
  }
  if(!cmd){dpkgErr(me,'need an action option',use);return}
  var S=DPK.so.map(function(l){var f=l.split(' ');return {l:l,path:f.slice(3).join(' ')}});
  if(cmd==='list'){var L=S.filter(function(s){return !ops.length||ops.some(function(p){return fnm(p,s.path)})});say(L.map(function(s){return s.l}));st(L.length?0:1);return}
  if(cmd==='remove'){
    if(ops.length!==1){dpkgErr(me,'--remove needs one arg',use);return}
    if(!S.some(function(s){return s.path===ops[0]})){if(!quiet)err(me+': warning: no override present');st(2);return}
  }else{
    if(ops.length!==4){dpkgErr(me,'--add needs four arguments',use);return}
    if(S.some(function(s){return s.path===ops[3]})){dpkgErr(me,"an override for '"+ops[3]+"' already exists; aborting");return}
  }
  dpkgErr(me,"unable to create new file '/var/lib/dpkg/statoverride-new': Permission denied");
};
F['dpkg-realpath']=function(a){
  var me='dpkg-realpath',use='this utility',zero=false,ops=[];
  for(var i=0;i<a.length;i++){var x=a[i];
    if(x==='-z'||x==='--zero'){zero=true;continue}
    if(x==='--help'){say(DPK.rphelp);return}if(x==='--version'){say(DPK.rpver);return}
    if(/^--(instdir|root)(=|$)/.test(x)){if(x.indexOf('=')<0)i++;continue}
    if(x.charAt(0)==='-'&&x.length>1){dpkgErr(me,'unknown option '+x,use);return}
    ops.push(x);
  }
  if(!ops.length){dpkgErr(me,'need a pathname argument',use);return}
  var p=ops[0],abs=P.norm(p),parts=abs.split('/').filter(Boolean),cur='',hops=0;
  for(var k=0;k<parts.length;k++){
    var nx=cur+'/'+parts[k],n=P.find(nx,true,false,true),l=n?D.linkOf(nx,n):null;
    if(l&&hops++<40){var t=l.charAt(0)==='/'?l:(cur||'')+'/'+l;var rest=parts.slice(k+1);parts=P.norm(t).split('/').filter(Boolean).concat(rest);cur='';k=-1;continue}
    cur=nx;
  }
  var r=cur||'/';
  if(zero){var L=P.lines(r+'\u0000');L.raw=true;P.say(L)}else P.typeLine(r);
};
F['apt-config']=function(a){
  var cmd=null,ops=[],empty=true,fmt=null,files=[];
  for(var i=0;i<a.length;i++){var x=a[i];
    if(x==='-h'||x==='--help'){say(DPK.achelp);return}if(x==='-v'||x==='--version'){P.typeLine('apt 3.0.4 (amd64)');return}
    if(x==='--no-empty'){empty=false;continue}if(x==='--empty'){empty=true;continue}
    if(x==='--format'){fmt=a[++i];continue}if(/^--format=/.test(x)){fmt=x.slice(9);continue}
    if(x==='-c'||x==='--config-file'){files.push(a[++i]);continue}if(/^--config-file=/.test(x)){files.push(x.slice(14));continue}
    if(x==='-o'||x==='--option'){i++;continue}
    if(x.charAt(0)==='-'&&x.length>1){err("E: Command line option '"+(x.charAt(1)==='-'?x.slice(2):x.charAt(1))+"' [from "+x+'] is not understood in combination with the other options.');st(100);return}
    if(cmd===null)cmd=x;else ops.push(x);
  }
  for(var f=0;f<files.length;f++)if(!P.find(files[f])){err('W: Unable to read '+files[f]+' - open (2: No such file or directory)');st(100);return}
  if(cmd===null){say(DPK.achelp);st(1);return}
  var V={};DPK.dump.forEach(function(l){var m=/^(\S+) "(.*)";$/.exec(l);if(m&&!P.has(V,m[1]))V[m[1]]=m[2]});
  if(cmd==='dump'){
    var L=DPK.dump.filter(function(l,i){var m=/^(\S+) "(.*)";$/.exec(l);return (empty||!m||m[2]!==''||i===0)&&(!ops.length||ops.some(function(o){return m&&(m[1]===o||m[1].indexOf(o+'::')===0)}))});
    if(fmt)L=L.map(function(l){var m=/^(\S+) "(.*)";$/.exec(l);return m?fmt.replace(/%f/g,m[1]).replace(/%v/g,m[2]).replace(/%n/g,'\n').replace(/%N/g,'\t'):l}).join('').split('\n').filter(function(x,i,A){return i<A.length-1||x!==''});
    say(L);return;
  }
  if(cmd==='shell'){
    if(ops.length%2){err("E: Arguments not in pairs");st(100);return}
    var O=[];for(var j=0;j<ops.length;j+=2){var key=ops[j+1].replace(/\/[fdbi]$/,''),v=P.has(V,key)?V[key]:null;
      if(v===null)continue;if(/\/d$/.test(ops[j+1]))v=(v.charAt(0)==='/'?'':(V.Dir||'/').replace(/\/?$/,'/'))+v.replace(/\/?$/,'/'); /* FindDir: under Dir */
      O.push(ops[j]+"='"+v.replace(/'/g,"'\\''")+"'")}
    say(O);return;
  }
  err('E: Invalid operation '+cmd);st(100);
};
F['apt-sortpkgs']=function(a){
  var src=false,files=[];
  for(var i=0;i<a.length;i++){var x=a[i];
    if(x==='-h'||x==='--help'){say(DPK.ashelp);return}if(x==='-v'||x==='--version'){P.typeLine('apt 3.0.4 (amd64)');return}
    if(x==='-s'||x==='--source'){src=true;continue}
    if(x.charAt(0)==='-'&&x.length>1){err("E: Command line option '"+x.replace(/^-+/,'').charAt(0)+"' [from "+x+"] is not known.");st(100);return}
    files.push(x);
  }
  if(!files.length){say(DPK.ashelp);st(1);return}
  var out=[];
  for(var f=0;f<files.length;f++){
    var n=P.find(files[f]);if(!n||n.type==='d'||!P.may(n,'r')){err('E: Could not open file '+files[f]+' - open (2: '+(n?n.type==='d'?'Is a directory':'Permission denied':'No such file or directory')+')');st(100);return}
    var S=[],cur=[];P.text(n).forEach(function(l){if(l===''){if(cur.length)S.push(cur);cur=[]}else cur.push(l)});if(cur.length)S.push(cur);
    function key(s,k){var l=s.filter(function(x){return x.toLowerCase().indexOf(k.toLowerCase()+':')===0})[0];return l?l.slice(k.length+1).trim():''}
    S.sort(function(x,y){var p=key(x,src?'Package':'Package'),q=key(y,'Package');return p<q?-1:p>q?1:0});
    S.forEach(function(s){out=out.concat(s,[''])});
  }
  say(out);
};
F.addgroup=function(a){P.exec(['/usr/sbin/adduser'].concat(a.map(P.shQuote)).join(' '))}; /* adduser's own program, by its other name: it says the same */
F['bsd-mailx']=function(a){P.exec(['mailx'].concat(a.map(P.shQuote)).join(' '))};
F['inetutils-telnet']=function(a){P.exec(['telnet'].concat(a.map(P.shQuote)).join(' '))};

/* ---------- util-linux 2.41's lsns and lslocks: what the guest may see of this server's processes (its own, for namespaces; cron's
   lock on its pid file, whose path the guest cannot read: shown as the mount point it is on, and ...) ---------- */
function guestProcs(){return D.procRows().filter(function(r){return r[0]===P.st.user&&!/^(systemd|\(?sd-pam\)?)$/.test(r[2])}).sort(function(x,y){return x[1]-y[1]})}
var NSTYPES=[['time',4026531834],['cgroup',4026531835],['pid',4026531836],['user',4026531837],['uts',4026531838],['ipc',4026531839],['net',4026531840],['mnt',4026531841]];
function fitW(s,used){var w=P.piped()?Infinity:P.columns();return used+s.length>w?s.slice(0,Math.max(0,w-used)):s}
F.lsns=function(a){
  var type=null,noh=false,raw=false,json=false,tree=false,pid=null;
  for(var i=0;i<a.length;i++){var x=a[i];
    if(x==='-t'||x==='--type'){type=a[++i];if(type===undefined){P.tryHelp('lsns',"option requires an argument -- 't'",1);return}continue}
    if(/^--type=/.test(x)){type=x.slice(7);continue}
    if(x==='-n'||x==='--noheadings'){noh=true;continue}if(x==='-r'||x==='--raw'){raw=true;continue}if(x==='-J'||x==='--json'){json=true;continue}
    if(x==='-T'||x==='--tree'||/^--tree=/.test(x)){tree=true;continue}if(x==='-l'||x==='--list'||x==='-u'||x==='--notruncate'||x==='-W'||x==='--nowrap'){continue}
    if(x==='-p'||x==='--task'){pid=a[++i];continue}
    if(x==='-V'||x==='--version'){P.typeLine('lsns from util-linux 2.41.5');return}
    if(/^--/.test(x)){P.tryHelp('lsns',"unrecognized option '"+x+"'",1);return}
    if(/^-./.test(x)){P.tryHelp('lsns',"invalid option -- '"+x.charAt(1)+"'",1);return}
    P.tryHelp('lsns','bad usage',1);return; /* a namespace by its number: none here is the guest's to name */
  }
  if(type&&!NSTYPES.some(function(t){return t[0]===type})){err("lsns: unknown namespace type: "+type);st(1);return}
  var G=guestProcs();if(pid!==null&&!G.some(function(r){return String(r[1])===pid})){err('lsns: failed to read namespace of '+pid+': No such process');st(1);return} /* unverified wording */
  if(!G.length)return;
  var first=G[0],cmd=first[2]==='bash'||first[2]==='sh'?'-'+first[2]:first[2],user=P.st.user,L=NSTYPES.filter(function(t){return !type||t[0]===type});
  if(tree){var u=NSTYPES[3];L=[u].concat(NSTYPES.filter(function(t){return t!==u&&(!type||t[0]===type)}))}
  if(json){var J=['{','   "namespaces": ['];L.forEach(function(t,k){J.push('      {','         "ns": '+t[1]+',','         "type": "'+t[0]+'",','         "nprocs": '+G.length+',','         "pid": '+first[1]+',','         "user": "'+user+'",','         "command": "'+cmd+'"','      }'+(k<L.length-1?',':''))});J.push('   ]','}');say(J.map(function(l,k){return l}));return}
  var net=type==='net',O=[];
  if(raw){if(!noh)O.push(net?'NS TYPE NPROCS PID USER NETNSID NSFS COMMAND':'NS TYPE NPROCS PID USER COMMAND');L.forEach(function(t){O.push(t[1]+' '+t[0]+' '+G.length+' '+first[1]+' '+user+(net?' unassigned ':' ')+cmd.replace(/ /g,'\\x20'))});say(O);return}
  var tw=Math.max(6,(type||'').length),uw=Math.max(4,user.length);
  if(net){if(!noh)O.push('        NS TYPE NPROCS   PID '+'USER'.padEnd(uw)+'    NETNSID NSFS COMMAND');L.forEach(function(t){var h=String(t[1]).padStart(10)+' '+'net  '+String(G.length).padStart(6)+' '+String(first[1]).padStart(5)+' '+user.padEnd(uw)+' unassigned      ';O.push(h+fitW(cmd,h.length))});say(O);return}
  var NSW=tree?12:10;
  if(!noh)O.push('NS'.padStart(tree?2:10).padEnd(NSW)+' '+'TYPE'.padEnd(tw)+' '+'NPROCS'+' '+'  PID'+' '+'USER'.padEnd(uw)+' COMMAND');
  if(tree&&!noh)O[0]='NS'.padEnd(NSW)+' '+'TYPE'.padEnd(tw)+' NPROCS   PID '+'USER'.padEnd(uw)+' COMMAND';
  if(!tree&&!noh)O[0]='        NS '+'TYPE'.padEnd(tw)+' NPROCS   PID '+'USER'.padEnd(uw)+' COMMAND';
  L.forEach(function(t,k){var ns=tree?(k===0?String(t[1])+'  ':(k===L.length-1?'└─':'├─')+t[1]):String(t[1]).padStart(10);
    var h=ns+' '+t[0].padEnd(tw)+' '+String(G.length).padStart(6)+' '+String(first[1]).padStart(5)+' '+user.padEnd(uw)+' ';O.push(h+fitW(cmd,h.length))});
  say(O);
};
F.lslocks=function(a){
  var noh=false,raw=false,json=false,pid=null;
  for(var i=0;i<a.length;i++){var x=a[i];
    if(x==='-n'||x==='--noheadings'){noh=true;continue}if(x==='-r'||x==='--raw'){raw=true;continue}if(x==='-J'||x==='--json'){json=true;continue}
    if(x==='-u'||x==='--notruncate'||x==='-b'||x==='--bytes'||x==='-i'||x==='--noinaccessible'){continue}
    if(x==='-p'||x==='--pid'){pid=a[++i];continue}
    if(x==='-V'||x==='--version'){P.typeLine('lslocks from util-linux 2.41.5');return}
    if(/^--/.test(x)){P.tryHelp('lslocks',"unrecognized option '"+x+"'",1);return}
    if(/^-./.test(x)){P.tryHelp('lslocks',"invalid option -- '"+x.charAt(1)+"'",1);return}
    P.tryHelp('lslocks','bad usage',1);return;
  }
  var cron=D.procRows().filter(function(r){return r[2]==='cron'})[0],L=cron?[['cron',cron[1],'FLOCK','','WRITE','0','0','0','/run...']]:[];
  if(pid!==null)L=L.filter(function(r){return String(r[1])===pid});
  if(json){var J=['{','   "locks": ['];L.forEach(function(r,k){J.push('      {','         "command": "'+r[0]+'",','         "pid": '+r[1]+',','         "type": "FLOCK",','         "size": null,','         "mode": "WRITE",','         "m": false,','         "start": 0,','         "end": 0,','         "path": "'+r[8]+'"','      }'+(k<L.length-1?',':''))});J.push('   ]','}');say(J);return}
  if(raw){var R=noh?[]:['COMMAND PID TYPE SIZE MODE M START END PATH'];L.forEach(function(r){R.push(r[0]+' '+r[1]+' FLOCK  WRITE 0 0 0 '+r[8])});say(R);return}
  var pw=Math.max(3,Math.max.apply(null,L.map(function(r){return String(r[1]).length}).concat([0]))),O=noh?[]:['COMMAND'.padEnd(16)+' '+'PID'.padStart(pw)+'  TYPE SIZE MODE  M START END PATH'];
  L.forEach(function(r){O.push(r[0].padEnd(16)+' '+String(r[1]).padStart(pw)+' FLOCK      WRITE 0     0   0 '+r[8])});
  say(O);
};

/* ---------- xz-utils 5.8's lz* names (lzgrep, lzegrep, lzfgrep, lzless, lzmore: xzgrep and the others under their lzma names) and
   bzip2 1.0.8's bzdiff and bzcmp, xz's lzdiff and lzcmp: the files decompressed, then compared (the scripts' own way) ---------- */
F.lzgrep=function(a){P.exec(['xzgrep'].concat(a.map(P.shQuote)).join(' '))};
F.lzegrep=function(a){P.exec(['xzegrep'].concat(a.map(P.shQuote)).join(' '))};
F.lzfgrep=function(a){P.exec(['xzfgrep'].concat(a.map(P.shQuote)).join(' '))};
F.lzless=function(a){P.exec(['xzless'].concat(a.map(P.shQuote)).join(' '))};
F.lzmore=function(a){P.exec(['xzmore'].concat(a.map(P.shQuote)).join(' '))};
function zdiff(me,a){ /* bzdiff's script: options before the files go to diff (or cmp) */
  var cmp=/cmp$/.test(me),bz=/^bz/.test(me),ops=[],files=[];
  a.forEach(function(x){if(x.charAt(0)==='-'&&!files.length)ops.push(x);else files.push(x)});
  var dec=bz?'bzip2 -cdfq':'xz -cdfq',tool=cmp?'cmp':'diff';
  if(bz){
    for(var i=0;i<files.length;i++){var n=P.find(files[i]);if(!n||n.type==='d'){P.typeLine(me+': '+files[i]+' not found or not a regular file');st(1);return}}
    if(!files.length||files.length>2){P.typeLine('Usage: '+me+' ['+tool+'_options] file [file]');st(1);return}
    var f1=files[0],f2=files[1];
    if(!f2){if(!/\.(bz2|tbz2?)$/.test(f1)){P.typeLine(me+': '+f1+': unknown suffix');st(1);return}f2=f1.replace(/\.bz2$/,'').replace(/\.tbz2?$/,'.tar');P.exec(dec+' '+P.shQuote(f1)+' | '+tool+' '+ops.join(' ')+' - '+P.shQuote(f2));return}
    var tmp='/tmp/bzdiff.'+(rnd8()+rnd8()).slice(0,10);
    P.exec('('+dec+' '+P.shQuote(f2)+' > '+tmp+'; '+dec+' '+P.shQuote(f1)+' | '+tool+' '+ops.join(' ')+' - '+tmp+'; r=$?; rm -f '+tmp+'; exit $r)'); /* in a subshell, as the script is */
    return;
  }
  if(!files.length||files.length>2){err('/usr/bin/'+me+": Invalid number of operands; try '"+me+" --help' for help");st(2);return}
  for(var j=0;j<files.length;j++)if(!P.find(files[j])){err('/usr/bin/'+me+': 66: cannot open '+files[j]+': No such file');st(2);return}
  /* xzdiff 5.8.1: a compressed file (or -) is read through its decompressor and given to diff or cmp as -; of two compressed files the
     first comes in on descriptor 5 (named /dev/fd/5) and the second on the standard input. This shell has no /dev/fd: the first is
     decompressed into a file of its own, and what diff or cmp say of that file is said of /dev/fd/5 */
  var g1=files[0],g2=files[1],o=ops.length?ops.join(' ')+' ':'',q=P.shQuote;
  var COMP=/(?:[-.](?:[zZ]|[gx]z|bz2|lzma|lz|lzo|zst|lz4)|_z|\.t[abglx]z|\.tbz2|\.tzo|\.tzst)$/;
  function dz(f){return (/(?:[-.]bz2|\.tbz2?)$/.test(f)?'bzip2':/(?:[-.][zZ]|_z|[-.]gz|\.t[ag]z)$/.test(f)?'gzip':'xz')+' -cdfq '+q(f)}
  if(!g2){g2=g1.replace(/\.t[abglx]z$|\.tbz2$|\.tzo$|\.tzst$/,function(x){return x.slice(0,2)+'ar'}).replace(/[-.][abglmostxzZ24]*$/,'');P.exec(dz(g1)+' | '+tool+' '+o+'- '+q(g2));return}
  var c1=COMP.test(g1)||g1==='-',c2=COMP.test(g2)||g2==='-';
  if(c1&&c2){var t='/tmp/xzdiff.'+(rnd8()+rnd8()).slice(0,10),fix=" | sed 's|"+t+"|/dev/fd/5|'";
    P.exec('('+dz(g1)+' > '+t+'; '+dz(g2)+' | '+tool+' '+o+'-- '+t+' - > '+t+'.o 2> '+t+'.e; r=$?; cat '+t+'.o'+fix+'; cat '+t+'.e'+fix+' >&2; rm -f '+t+' '+t+'.o '+t+'.e; exit $r)');return}
  if(c1){P.exec(dz(g1)+' | '+tool+' '+o+'-- - '+q(g2));return}
  if(c2){P.exec(dz(g2)+' | '+tool+' '+o+'-- '+q(g1)+' -');return}
  P.exec(tool+' '+o+'-- '+q(g1)+' '+q(g2));
}
['bzdiff','bzcmp','lzdiff','lzcmp'].forEach(function(n){F[n]=function(a){zdiff(n,a)}});

/* ---------- libcap 2.75's getcap and getpcaps: no file here has capabilities (trixie's ping needs none); root's processes have them all,
   the guest's none ---------- */
F.getcap=function(a){
  var U=['usage: getcap [-h] [-l] [-n] [-r] [-v] <filename> [<filename> ...]','','\tdisplays the capabilities on the queried file(s).'],verbose=false,files=[],rec=false;
  for(var i=0;i<a.length;i++){var x=a[i];
    if(x.charAt(0)==='-'&&x.length>1){for(var j=1;j<x.length;j++){var c=x.charAt(j);if(c==='v')verbose=true;else if(c==='r')rec=true;else if(c==='l'||c==='n')continue;else{say(U);st(c==='h'?0:1);return}}continue}
    files.push(x);
  }
  if(!files.length){say(U);st(1);return}
  var O=[];
  files.forEach(function(f){
    var n=P.find(f,true,false,true);
    if(!n){err(f+' (No such file or directory)');return}
    if(verbose&&!(rec&&n.type==='d'))O.push(f);
  });
  say(O);st(0);
};
F.getpcaps=function(a){
  var U=['usage: getpcaps [opts] <pid> [<pid> ...]','','  This program displays the capabilities on the queried process(es).','  The capabilities are displayed in the cap_from_text(3) format.','',
    '  Optional arguments:','     --help, -h or --usage display this message.','     --verbose             use a more verbose output format.','     --ugly or --legacy    use the archaic legacy output format.',
    '     --iab                 show IAB of process too.','     --license             display license info'];
  var fmt='',iab=false,pids=[];
  for(var i=0;i<a.length;i++){var x=a[i];
    if(/^(--help|-h|--usage)$/.test(x)){say(U);st(0);return}
    if(x==='--verbose'){fmt='v';continue}if(x==='--ugly'||x==='--legacy'){fmt='u';continue}if(x==='--iab'){iab=true;continue}
    if(x==='--license'){P.typeLine('getpcaps see LICENSE file for details.');P.typeLine('Copyright (c) 1997-8,2007-8,2019,2021 Andrew G. Morgan  <morgan@kernel.org>');continue}
    pids.push(x);
  }
  if(!pids.length){say(U);st(1);return}
  var rows=D.procRows(),rc=0,O=[];
  pids.forEach(function(p){
    if(!/^\d+$/.test(p)){say(O);O=[];err('Cannot parse pid '+p+': (Invalid argument)');rc=1;return}
    var r=rows.filter(function(x){return String(x[1])===p})[0]||(p==='1'?['root',1]:null);
    if(!r){say(O);O=[];err("Failed to get cap's for process "+p+': (No such process)');rc=1;return}
    var c=r[0]==='root'?'=ep':'=';
    O.push(fmt==='u'?"Capabilities for `"+p+"': "+c:fmt==='v'?"Capabilities for '"+p+"': "+c:p+': '+(iab?'"'+c+'" []':c));
  });
  say(O);st(rc);
};

/* each program, as the server runs it: one in sbin is not found by its name alone where sbin is not in PATH */
Object.keys(F).forEach(function(n){P.command({names:[n],noHelpFlag:true,run:function(a,raw,w){
  var w0=w&&w[0]||'';
  if(/sbin$/.test(P.paths[n]||'')&&w0&&w0.indexOf('/')<0&&!D.inPath(n)){err(P.profile.notFound.replace('%s',w0));st(127);return}
  F[n](a,raw,w);
}})});
})(window.Phosphor);
