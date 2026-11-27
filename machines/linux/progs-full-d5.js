/* PHOSPHOR-9 terminal: machine "linux", perl 5.40's h2xs (version 1.23) as it answers the guest on Debian 13: its options as
   Getopt::Long 2.57 reads them (bundling, pass_through), the #defines and enums it scans in the header files it is given, and every
   file of the extension it writes: the .pm, the .xs with ppport.h (Devel::PPPort 3.72's, in progs-full-d6.js) and the constant()
   code ExtUtils::Constant 0.25 makes (fallback/const-c.inc and const-xs.inc, and the copy of that code in Makefile.PL), README,
   the test, Changes and MANIFEST, with Text::Wrap 2024.001's line breaks. Ported from /usr/bin/h2xs and the modules it uses, which
   are free software under perl's Artistic License or GNU GPL; the texts it writes are theirs. C::Scan, which -x needs, is not
   installed on the server, so -x stops where the real one does. Loaded when it is first run.
   Copyright (C) 2026 Gaijin Systems. GNU AGPL v3 or later; see LICENSE. */
(function(P){
'use strict';
var D=P.debian;
function err(s){String(s).split('\n').forEach(function(l){P.typeLine(l,'err')})}
function warn(s){err(String(s).replace(/\n$/,''))} /* perl's warn: a message that ends its line, on standard error */
function setSt(n){P.queue(function(){P.status(n)})} /* after the lines before it are out */
function sp(n){return n>0?' '.repeat(n):''}
var F={};

/* ---------- Text::Tabs and Text::Wrap 2024.001 (tabstop 8; h2xs and ExtUtils::Constant wrap at 80 columns, overflowing) ---------- */
function expand(s){
  var o='',col=0;
  for(var i=0;i<s.length;i++){var c=s.charAt(i);
    if(c==='\t'){var pad=8-col%8;o+=sp(pad);col+=pad}else if(c==='\n'){o+=c;col=0}else{o+=c;col++}}
  return o;
}
function unexpand(x){ /* runs of two or more spaces that end an eighth column become a tab */
  return x.split('\n').map(function(l){
    l=expand(l);var o='',i=0;
    for(;i+8<=l.length;i+=8)o+=l.slice(i,i+8).replace(/  +$/,'\t');
    var last=l.slice(i);return o+(last==='        '?'\t':last);
  }).join('\n');
}
function wrap(ip,xp,t){
  var columns=80;t=expand(t);
  var lead=ip,nll=columns-expand(xp).length-1,ll=columns-expand(ip).length-1,nl='',rem='',r='',pos=0;
  if(ll<0)ll=0;
  for(;;){
    var rest=t.slice(pos);
    if(/^\s*$/.test(rest)){pos=t.length;break}
    var m=new RegExp('^([^\\n]{0,'+ll+'})(\\n|\\r\\n|\\s|\\n+|$)').exec(rest)||/^([^\n]*?)(\n|\r\n|\s|\n+|$)/.exec(rest);
    r+=unexpand(nl+lead+m[1]);rem=m[2];pos+=m[0].length;
    lead=xp;ll=nll;nl='\n';
  }
  return r+rem;
}

/* ---------- h2xs's scans of a header: its regexes' matches, found in one pass each ---------- */
function isLT(c){return c==='\n'||c==='\r'||c==='\u2028'||c==='\u2029'}
function stripComments(t){ /* t.replace(/\/\*[^*]*\*+([^/*][^*]*\*+)*\/|("(\\.|[^"\\])*"|'(\\.|[^'\\])*'|.[^/"'\\]*)/g,(a0,a1,a2)=>a2||''), in one pass:
     a comment goes; a string, or anything else, stays */
  var n=t.length,o=[],p=0,last=0,cEnd=-2,fail={'"':-1,"'":-1};
  function strEnd(qc,k){for(;k<n;){var ch=t.charAt(k);if(ch===qc)return k;if(ch==='\\'){if(k+1<n&&!isLT(t.charAt(k+1))){k+=2;continue}fail[qc]=k;return -1}k++}fail[qc]=n;return -1}
  while(p<n){var c=t.charAt(p);
    if(c==='/'&&t.charAt(p+1)==='*'){if(cEnd===-2||cEnd>=0&&cEnd<p+2)cEnd=t.indexOf('*/',p+2);
      if(cEnd>=0){o.push(t.slice(last,p));p=last=cEnd+2;continue}}
    if(c==='"'||c==="'"){var e=fail[c]>=p+1?-1:strEnd(c,p+1);if(e>=0){p=e+1;continue}}
    if(isLT(c)){p++;continue}
    for(p++;p<n;p++){c=t.charAt(p);if(c==='/'||c==='"'||c==="'"||c==='\\')break}}
  o.push(t.slice(last));return o.join('')}
function lineComments(s){ /* s.replace(/\/\*.*?(\*\/|\n)|\/\/.*\/g,'') for a line's rest (no newline in it), in one pass */
  var o='',p=0,a=-2,b=-2;
  for(;;){if(a!==-1&&a<p)a=s.indexOf('/*',p);if(b!==-1&&b<p)b=s.indexOf('//',p);
    if(a>=0&&(b<0||a<b)){var c=s.indexOf('*/',a+2);if(c<0){a=-1;continue}o+=s.slice(p,a);p=c+2;continue}
    if(b>=0){o+=s.slice(p,b);p=s.length}
    break}
  return o+s.slice(p)}
function enums(src){ /* [name, body] of each match of /\benum\s*([\w_]*)\s*\{\s([^}]+)\}/g, in one pass */
  var r=[],n=src.length,p=0,cEnd=-2,W=/\w/,S=/\s/;
  for(;;){var i=src.indexOf('enum',p);if(i<0)break;p=i+1;
    if(i>0&&W.test(src.charAt(i-1)))continue;
    var j=i+4;while(j<n&&S.test(src.charAt(j)))j++;
    var k=j;while(k<n&&W.test(src.charAt(k)))k++;
    var l=k;while(l<n&&S.test(src.charAt(l)))l++;
    if(src.charAt(l)!=='{'||l+1>=n||!S.test(src.charAt(l+1)))continue;
    var x=l+2;if(cEnd===-2||cEnd>=0&&cEnd<x)cEnd=src.indexOf('}',x);
    if(cEnd<=x)continue;
    r.push([src.slice(j,k),src.slice(x,cEnd)]);p=cEnd+1}
  return r}

/* ---------- ExtUtils::Constant 0.25 (Constant.pm, Constant/Base.pm 0.07, Constant/XS.pm 0.03, Constant/Utils.pm 0.04) ---------- */
var XSC={'':'',IV:'PUSHi(iv)',UV:'PUSHu((UV)iv)',NV:'PUSHn(nv)',PV:'PUSHp(pv, strlen(pv))',PVN:'PUSHp(pv, iv)',SV:'PUSHs(sv)',YES:'PUSHs(&PL_sv_yes)',NO:'PUSHs(&PL_sv_no)',UNDEF:''};
var XST={IV:'*iv_return = ',UV:'*iv_return = (IV)',NV:'*nv_return = ',PV:'*pv_return = ',PVN:['*pv_return = ','*iv_return = (IV)'],SV:'*sv_return = ',YES:null,NO:null,UNDEF:null};
function has(o,k){return Object.prototype.hasOwnProperty.call(o,k)}
function keysOf(o){return Object.keys(o).sort()}
function oct3(c){return '\\'+('00'+c.charCodeAt(0).toString(8)).slice(-3)}
function escs(s){return s.replace(/\\/g,'\\\\').replace(/(["'])/g,'\\$1').replace(/\n/g,'\\n').replace(/\r/g,'\\r').replace(/\t/g,'\\t').replace(/\f/g,'\\f').replace(/\x07/g,'\\a')}
function C_stringify(s){return escs(s).replace(/[^\0-\x7f]/g,oct3).replace(/[\0-\x1f\x7f]/g,oct3)}
function perl_stringify(s){return escs(s).replace(/[^\0-\x7f]/g,function(c){return '\\x{'+c.charCodeAt(0).toString(16).toUpperCase()+'}'}).replace(/[\0-\x1f\x7f]/g,oct3)}
function cHeader(){
  var n=1,L=['#define PERL_constant_NOTFOUND\t'+(n++)+'\n','#define PERL_constant_NOTDEF\t'+(n++)+'\n'];
  keysOf(XSC).forEach(function(k){if(k)L.push('#define PERL_constant_IS'+k+'\t'+(n++)+'\n')});
  L.push('\n#ifndef NVTYPE\ntypedef double NV; /* 5.6 and later define NVTYPE, and typedef NV to it.  */\n#endif\n#ifndef aTHX_\n#define aTHX_ /* 5.6 or later define this for threading support.  */\n#endif\n#ifndef pTHX_\n#define pTHX_ /* 5.6 or later define this for threading support.  */\n#endif\n');
  return L.join('');
}
function params(what,K){
  keysOf(what).forEach(function(k){if(!has(XSC,k))K.W("ExtUtils::Constant doesn't know how to handle values of type "+k+' at /usr/share/perl/5.40/ExtUtils/Constant/XS.pm line 161'+K.ds+'.')});
  var p={};if(what[''])p['']=1;if(what.IV||what.UV||what.PVN)p.IV=1;if(what.NV)p.NV=1;if(what.PV||what.PVN)p.PV=1;if(what.SV)p.SV=1;return p;
}
function otherDef(p){return (p['']?', int utf8':'')+(p.IV?', IV *iv_return':'')+(p.NV?', NV *nv_return':'')+(p.PV?', const char **pv_return':'')+(p.SV?', SV **sv_return':'')}
function otherArgs(p){return (p['']?', utf8':'')+(p.IV?', iv_return':'')+(p.NV?', nv_return':'')+(p.PV?', pv_return':'')+(p.SV?', sv_return':'')}
function macroOf(it){return it.macro!==undefined?it.macro:it.name!==undefined?it.name:it.value}
function real(m){return m!==undefined&&m!==null&&String(m)!==''&&String(m)!=='1'}
function memEQ_clause(name,at,indent){
  indent=sp(indent||4);var front;
  if(at&&typeof at==='object'){name=name.slice(at.c.length);front=C_stringify(at.c);at=undefined}
  var len=name.length;
  if(len<2){if(at===0||len===0)return indent+'{\n';at=1}
  if(len<3&&at!==undefined){var ck=at===1?0:at===0?1:undefined;
    if(ck!==undefined)return indent+'if (name['+ck+"] == '"+C_stringify(name.charAt(ck))+"') {\n"}
  if(len===2&&at===undefined||len===3&&at===2)return indent+"if (name[0] == '"+C_stringify(name.charAt(0))+"' && name[1] == '"+C_stringify(name.charAt(1))+"') {\n";
  if(len===3&&at===1)return indent+"if (name[0] == '"+C_stringify(name.charAt(0))+"' && name[2] == '"+C_stringify(name.charAt(2))+"') {\n";
  var pointer='^';
  if(at!==undefined&&len===at+1){pointer=C_stringify(name.slice(-1));name=name.slice(0,-1);len--}
  name=C_stringify(name);
  var body=indent+'if (memEQ(name, "'+name+'", '+len+')) {\n';
  if(at!==undefined)body+=indent+'/*      '+sp(5)+sp(4)+sp(at)+pointer+sp(len-at+String(len).length)+'    */\n';
  else if(front!==undefined)body+=indent+'/*                '+front+sp(len+1+String(len).length)+'    */\n';
  return body;
}
function assign(indent,type,item,vals,K){
  if(!has(XST,type)){K.push('ExtUtils::Constant::Base::assign',[K.self,{},vals[0]],'Base.pm line 405');K.confess("Can't generate code for type "+type+' at /usr/share/perl/5.40/ExtUtils/Constant/Base.pm line 354')}
  var ts=XST[type],L=[];
  if(Array.isArray(ts)){if(vals.length===1)K.die('Type '+type+' is aggregate, but only single value given at /usr/share/perl/5.40/ExtUtils/Constant/XS.pm line 107');L=ts.map(function(t,i){return t+vals[i]+';'})}
  else if(ts!==null)L=[ts+(vals[0]===undefined?'':vals[0])+';'];
  return L.map(function(l){return indent+l+'\n'}).join('')+indent+'return PERL_constant_IS'+type+';\n';
}
function return_clause(indentN,item,K){
  var value=item.value!==undefined?item.value:item.undef?undefined:item.name,macro=macroOf(item),indent=sp(indentN||6);
  var c=real(macro)?(macro?'#ifdef '+macro+'\n':'#if 0\n'):'';
  c+=assign(indent,item.type,item,[value],K);
  if(real(macro))c+='#else\n'+indent+'return PERL_constant_NOTDEF;\n';
  return c+(real(macro)?'#endif\n':'');
}
function match_clause(at,indentN,item,K){
  var indent=sp(indentN||4),b=memEQ_clause(item.name,at,indent.length);
  K.push('ExtUtils::Constant::Base::return_clause',[K.self,{},item],'Base.pm line 472');b+=return_clause(2+indent.length,item,K);K.pop();
  return b+indent+'}\n';
}
function switch_clause(indentN,comment,namelen,items,list,K){
  var indent=sp(indentN||2),names=list.map(function(i){return i.name}).sort(),leader=indent+'/* ',follower=sp(leader.length);
  var body=indent+'/* Names all of length '+namelen+'.  */\n';
  if(comment!==undefined){body=wrap(leader,follower,comment)+'\n';leader=follower}
  var safe=names.map(function(n){return /^[A-Za-z0-9_]*$/.test(n)?n:('"'+perl_stringify(n)+'"').replace(/\*\//g,'*"."/').replace(/\/\*/g,'/"."*')});
  body+=wrap(leader,follower,safe.join(' ')+' */')+'\n';
  var best=[1e38,Infinity,undefined,undefined],order=[namelen-1];
  for(var j=0;j<=namelen-2;j++)order.push(j);
  order.forEach(function(i){
    var min=Infinity,max=0,spread={},nk=0,ss=0;
    names.forEach(function(n){var ch=n.charAt(i),o=ch===''?0:ch.charCodeAt(0);if(o>max)max=o;if(o<min)min=o;if(!has(spread,ch)){spread[ch]=[];nk++}spread[ch].push(n)});
    Object.keys(spread).forEach(function(k){ss+=spread[k].length*spread[k].length});
    var rms=Math.sqrt(ss/nk);
    if(rms<best[0]||rms===best[0]&&max-min<best[1])best=[rms,max-min,i,spread];
  });
  var off=best[2],sw=best[3];
  body+=indent+'/* Offset '+off+' gives the best switch position.  */\n';
  var chop=off===0&&namelen>2;
  body+=chop?indent+'switch (*name++) {\n':indent+'switch (name['+off+']) {\n';
  keysOf(sw).forEach(function(ch){
    body+=indent+"case '"+C_stringify(ch)+"':\n";
    sw[ch].map(function(n){return items[n]}).sort(function(l,r){return (r.weight||0)-(l.weight||0)||(l.name<r.name?-1:l.name>r.name?1:0)}).forEach(function(it){
      K.push('ExtUtils::Constant::Base::match_clause',[K.self,{},it],'Base.pm line '+(chop?597:600));body+=match_clause(chop?{c:ch}:off,2+indent.length,it,K);K.pop();
    });
    body+=indent+'  break;\n';
  });
  return body+indent+'}\n';
}
function normalise(defType,what,items,list,K){
  return list.map(function(o){
    var it;
    if(typeof o==='object'){
      var type=o.type||defType;what[type]=1;it={name:o.name,type:type};
      if(o.macro!==undefined&&String(o.macro)!==o.name)it.macro=o.macro;
      if(o.value!==undefined&&String(o.value)!==o.name)it.value=o.value;
      if(o.undef)it.undef=true;
    }else{it={name:o,type:defType};what[defType]=1}
    if(!has(XST,it.type))K.W("ExtUtils::Constant::XSdoesn't know how to handle values of type  used in macro "+it.name+' at /usr/share/perl/5.40/ExtUtils/Constant/Base.pm line 715'+K.ds+'.');
    items[it.name]=it;return it;
  });
}
function dogfood(pkg,sub,defType,what,breakout,items){
  var r='  /* When generated this function returned values for the list of names given\n     in this section of perl code.  Rather than manually editing these functions\n     to add or remove constants, which would result in this comment and section\n     of code becoming inaccurate, we recommend that you edit this section of\n     code, and use it to regenerate a new set of constant functions which you\n     then use to replace the originals.\n\n     Regenerate these constant functions by feeding this entire source file to\n     perl -x\n\n#!/usr/bin/perl -w\nuse ExtUtils::Constant qw (constant_types C_constant XS_constant);\n\n';
  r+=dump_names(defType,what,0,1,items);
  r+='\nprint constant_types(), "\\n"; # macro defs\n';
  pkg=perl_stringify(pkg);
  r+='foreach (C_constant ("'+pkg+'", \''+sub+'\', \''+defType+'\', $types, undef, '+breakout+', @names) ) {\n    print $_, "\\n"; # C constant subs\n}\nprint "\\n#### XS Section:\\n";\nprint XS_constant ("'+pkg+'", $types);\n__END__\n   */\n\n';
  return r;
}
function C_constant(pkg,sub,defType,what,list,child,K){ /* child: [namelen, items] when called for the names of one length */
  var namelen,items,breakout=3;
  if(child){namelen=child[0];items=child[1]}
  else{items={};list=normalise(defType,what,items,list,K)}
  var p=params(what,K),subs=[];
  var body='static int\n'+sub+' (pTHX_ const char *name'+(namelen===undefined?', STRLEN len':'')+otherDef(p)+') {\n';
  if(namelen!==undefined){
    K.push('ExtUtils::Constant::Base::switch_clause',[K.self,{},namelen,items].concat(list),'Base.pm line 938');
    body+=switch_clause(2,'When generated this function returned values for the list of names given here.  However, subsequent manual editing may have added or removed some.',namelen,items,list,K);K.pop();
  }else{
    body+='  /* Initially switch on the length of the name.  */\n'+dogfood(pkg,sub,defType,what,breakout,list)+'  switch (len) {\n';
    var by=[];
    list.forEach(function(it){var l=it.name.length;(by[l]=by[l]||[]).push(it)});
    for(var i=0;i<by.length;i++){
      if(!by[i])continue;
      body+='  case '+i+':\n';
      if(by[i].length===1){K.push('ExtUtils::Constant::Base::match_clause',[K.self,undefined,by[i][0]],'Base.pm line 967');body+=match_clause(undefined,undefined,by[i][0],K);K.pop()}
      else if(by[i].length<breakout){K.push('ExtUtils::Constant::Base::switch_clause',[K.self,{},i,items].concat(by[i]),'Base.pm line 971');body+=switch_clause(4,undefined,i,items,by[i],K);K.pop()}
      else{
        var w2={};by[i].forEach(function(it){w2[it.type]=1});
        var p2=params(w2,K);
        K.push('ExtUtils::Constant::Base::C_constant',[K.self,{}].concat(by[i]),'Base.pm line 986');
        subs=subs.concat(C_constant(pkg,sub+'_'+i,defType,w2,by[i],[i,items],K));K.pop();
        body+='    return '+sub+'_'+i+' (aTHX_ name'+otherArgs(p2)+');\n';
      }
      body+='    break;\n';
    }
    body+='  }\n';
  }
  return subs.concat([body+'  return PERL_constant_NOTFOUND;\n}\n']);
}
function XS_constant(pkg,what,K){
  var p=params(what,K),xs='void\nconstant(sv)\n    PREINIT:\n#ifdef dXSTARG\n\tdXSTARG; /* Faster if we have it.  */\n#else\n\tdTARGET;\n#endif\n\tSTRLEN\t\tlen;\n        int\t\ttype;\n';
  xs+=p.IV?'\tIV\t\tiv = 0; /* avoid uninit var warning */\n':'\t/* IV\t\tiv;\tUncomment this if you need to return IVs */\n';
  xs+=p.NV?'\tNV\t\tnv = 0.0; /* avoid uninit var warning */\n':'\t/* NV\t\tnv;\tUncomment this if you need to return NVs */\n';
  xs+=p.PV?'\tconst char\t*pv = NULL; /* avoid uninit var warning */\n':'\t/* const char\t*pv;\tUncomment this if you need to return PVs */\n';
  xs+='    INPUT:\n\tSV *\t\tsv;\n        const char *\ts = SvPV(sv, len);\n';
  if(p[''])xs+='    INPUT:\n\tint\t\tutf8 = SvUTF8(sv);\n';
  xs+='    PPCODE:\n';
  if(!!p.IV!==!!p.NV)xs+='        /* Change this to constant(aTHX_ s, len, &iv, &nv);\n           if you need to return both NVs and IVs */\n';
  xs+='\ttype = constant(aTHX_ s, len'+(p['']?', utf8':'')+(p.IV?', &iv':'')+(p.NV?', &nv':'')+(p.PV?', &pv':'')+(p.SV?', &sv':'')+');\n';
  var q=pkg.replace(/%/g,'%%');
  xs+='      /* Return 1 or 2 items. First is error message, or undef if no error.\n           Second, if present, is found value */\n        switch (type) {\n        case PERL_constant_NOTFOUND:\n          sv =\n\t    sv_2mortal(newSVpvf("%s is not a valid '+q+' macro", s));\n          PUSHs(sv);\n          break;\n        case PERL_constant_NOTDEF:\n          sv = sv_2mortal(newSVpvf(\n\t    "Your vendor has not defined '+q+' macro %s, used",\n\t\t\t\t   s));\n          PUSHs(sv);\n          break;\n';
  keysOf(XSC).forEach(function(t){
    if(!t)return;
    if(!what[t])xs+='\t/* Uncomment this if you need to return '+t+'s\n';
    xs+='        case PERL_constant_IS'+t+':\n';
    if(XSC[t])xs+='          EXTEND(SP, 2);\n          PUSHs(&PL_sv_undef);\n          '+XSC[t]+';\n';
    xs+='          break;\n';
    if(!what[t])xs=xs.slice(0,-1)+' */\n';
  });
  return xs+'        default:\n          sv = sv_2mortal(newSVpvf(\n\t    "Unexpected return type %d while processing '+q+' macro %s, used",\n               type, s));\n          PUSHs(sv);\n        }\n';
}
function dump_names(defType,what,indentN,declare,list){
  var indent=sp(indentN||0),simple=[],complex=[],used={},r='';
  list.forEach(function(o){
    var it=typeof o==='object'?o:{name:o},type=typeof o==='object'?(o.type||defType):defType;
    used[type]=1;
    if(type===defType&&it.name.length&&/^[A-Za-z0-9_]+$/.test(it.name)&&it.macro===undefined&&it.value===undefined)simple.push(it.name);
    else complex.push(it);
  });
  if(declare===undefined&&what)for(var k in what)if(!used[k]){declare=1;break}
  if(declare)r=indent+'my $types = {map {($_, 1)} qw('+keysOf(what||{}).join(' ')+')};\n';
  r+=wrap(indent+'my @names = (qw(',indent+'               ',simple.sort().join(' ')+')');
  complex.sort(function(a,b){return a.name<b.name?-1:a.name>b.name?1:0}).forEach(function(it){
    var line=',\n'+indent+'            {name=>"'+perl_stringify(it.name)+'"';
    if(it.type!==undefined)line+=', type=>"'+it.type+'"';
    ['macro','value'].forEach(function(t){if(it[t]!==undefined)line+=', '+t+'=>"'+perl_stringify(String(it[t]))+'"'});
    r+=(line+'}').replace(/\*\//g,'*" . "/').replace(/\/\*/g,'/" . "*');
  });
  return r+');\n';
}
function Kctx(W,die,ds){
  var K={W:W,ds:ds,self:'ExtUtils::Constant::XS',stack:[],seen:new Map()};
  function addr(o){if(!K.seen.has(o))K.seen.set(o,'HASH(0x55d'+(0x7a3e10+0x28*K.seen.size+0x1c0*(K.seen.size%5)).toString(16)+'0'+(K.seen.size*7%10)+'8)');return K.seen.get(o)} /* Carp shows each hash by where it is in memory, which differs from run to run */
  function arg(v){return v===undefined||v===null?'undef':typeof v==='object'?addr(v):/^-?(?:\d+(?:\.\d*)?|\.\d+)(?:[eE][-+]?\d+)?$/.test(String(v))?String(v):'"'+String(v).replace(/[\\"]/g,'\\$&')+'"'}
  K.push=function(fn,args,at){K.stack.push('\t'+fn+'('+args.slice(0,8).map(arg).join(', ')+(args.length>8?', ...':'')+') called at '+(/^\//.test(at)?at:(/^Constant/.test(at)?'/usr/share/perl/5.40/ExtUtils/':'/usr/share/perl/5.40/ExtUtils/Constant/')+at))};
  K.pop=function(){K.stack.pop()};
  K.die=function(m){die(m+K.ds+'.\n',25)};
  K.confess=function(m){die(m+K.ds+'.\n'+K.stack.slice().reverse().join('\n')+'\n',25)};
  return K;
}
function autoload(module,cv,die){
  if(parseFloat(cv)<5)die("Can't maintain compatibility back as far as version "+cv+' at /usr/bin/h2xs line 1164.');
  return "sub AUTOLOAD {\n    # This AUTOLOAD is used to 'autoload' constants from the constant()\n    # XS function.\n\n    my $constname;\n"+(parseFloat(cv)>=5.006?'    our $AUTOLOAD;\n':'')+
    '    ($constname = $AUTOLOAD) =~ s/.*:://;\n    croak "&'+module+'::constant not defined" if $constname eq \'constant\';\n    my ($error, $val) = constant($constname);\n    if ($error) { croak $error; }\n'+
    "    {\n\tno strict 'refs';\n\t# Fixed between 5.005_53 and 5.005_61\n#XXX\tif ($] >= 5.00561) {\n#XXX\t    *$AUTOLOAD = sub () { $val };\n#XXX\t}\n#XXX\telse {\n\t    *$AUTOLOAD = sub { $val };\n#XXX\t}\n    }\n    goto &$AUTOLOAD;\n}\n\n";
}
function snippet(name,defType,list){ /* WriteMakefileSnippet, INDENT 2 */
  var r="ExtUtils::Constant::WriteConstants(\n                                   NAME         => '"+name+"',\n                                   NAMES        => \\@names,\n                                   DEFAULT_TYPE => '"+defType+"',\n"+
    "                                   C_FILE       => 'const-c.inc',\n                                   XS_FILE      => 'const-xs.inc',\n                                );\n";
  r=r.replace(/\n$/,'').split('\n').map(function(l){return '  '+l}).join('\n')+'\n';
  return dump_names(defType,undefined,2,undefined,list)+r;
}

/* ---------- Getopt::Long 2.57, as h2xs configures it: bundling and pass_through, so what it does not know stays an argument ---------- */
var H2OPTS=[['omit-autoload','A'],['beta-version','B'],['omit-changes','C'],['cpp-flags','F','s'],['func-mask','M','s'],['overwrite_ok','O'],['omit-pod','P'],['omit-XS','X'],
  ['gen-accessors','a'],['compat-version','b','s'],['omit-constant','c'],['debugging','d'],['omit-enums','e','o'],['force','f'],['global','g'],['help','h','','?'],
  ['omit-const-func','k'],['gen-tied-var','m'],['name','n','s'],['opaque-re','o','s'],['remove-prefix','p','s'],['const-subs','s','s'],['default-type','t','s'],
  ['version','v','s'],['autogen-xsubs','x'],['use-new-tests'],['use-old-tests'],['skip-exporter'],['skip-ppport'],['skip-autoloader'],['skip-warnings'],['skip-strict'],['use-xsloader']];
var OPCTL={};
H2OPTS.forEach(function(s){var c={name:s[0],type:s[2]||''};OPCTL[s[0].toLowerCase()]=c;if(s[1])OPCTL[s[1]]=c;if(s[3])OPCTL[s[3]]=c});
var OPNAMES=Object.keys(OPCTL).sort();
function getopts(argv){
  var A=argv.slice(),ret=[],O={};
  function find(opt){
    var m=/^(--|-|\+)([\s\S]*)$/.exec(opt);if(!m||opt==='-')return null;
    var st=m[1],o=m[2],optarg,rest,tryopt,k;
    if(st==='--'&&(k=o.indexOf('=',1))>0){optarg=o.slice(k+1);o=o.slice(0,k)}
    if(st==='-'){tryopt=o.charAt(0);rest=o.slice(1);if(rest==='')rest=undefined}
    else if(o!==''){
      o=o.toLowerCase();tryopt=o;
      var hits=OPNAMES.filter(function(n){return n.indexOf(o)===0});
      if(!(hits.length<=1||hits.filter(function(h){return h===o}).length===1)){
        var hs={};hits.forEach(function(h){hs[OPCTL[h].name]=1});
        if(Object.keys(hs).length!==1)return null;hits=Object.keys(hs);
      }
      if(hits.length===1&&hits[0]!==o)tryopt=hits[0].length>1?hits[0].toLowerCase():hits[0];
    }else tryopt='';
    var c=has(OPCTL,tryopt)?OPCTL[tryopt]:null;if(!c)return null;
    if(c.type===''){if(optarg!==undefined)return null;if(rest!==undefined)A.unshift('-'+rest);return [c.name,1]}
    if(optarg!==undefined?optarg==='':!(rest!==undefined||A.length>0)){if(c.type==='s')return null;return [c.name,'']}
    var arg=rest!==undefined?rest:optarg!==undefined?optarg:A.shift();
    if(c.type==='s'||optarg!==undefined||rest!==undefined||arg==='-')return [c.name,arg];
    if(arg==='--'||/^(--|-|\+)./.test(arg)){A.unshift(arg);arg=''}
    return [c.name,arg];
  }
  while(A.length){
    var opt=A.shift();
    if(opt==='--'){ret.push(opt);break}
    var r=find(opt);
    if(!r){ret.push(opt);continue}
    O[r[0]]=r[1];
  }
  return {o:O,args:ret.concat(A)};
}

var H2HELP=['h2xs [OPTIONS ... ] [headerfile [extra_libraries]]','version: 1.23','OPTIONS:',
'    -A, --omit-autoload   Omit all autoloading facilities (implies -c).','    -B, --beta-version    Use beta $VERSION of 0.00_01 (ignored if -v).',
'    -C, --omit-changes    Omit creating the Changes file, add HISTORY heading','                          to stub POD.',
'    -F, --cpp-flags       Additional flags for C preprocessor/compile.','    -M, --func-mask       Mask to select C functions/macros','                          (default is select all).',
'    -O, --overwrite-ok    Allow overwriting of a pre-existing extension directory.','    -P, --omit-pod        Omit the stub POD section.',
'    -X, --omit-XS         Omit the XS portion (implies both -c and -f).','    -a, --gen-accessors   Generate get/set accessors for struct and union members','                          (used with -x).',
'    -b, --compat-version  Specify a perl version to be backwards compatible with.','    -c, --omit-constant   Omit the constant() function and specialised AUTOLOAD','                          from the XS file.',
'    -d, --debugging       Turn on debugging messages.','    -e, --omit-enums      Omit constants from enums in the constant() function.','                          If a pattern is given, only the matching enums are','                          ignored.',
'    -f, --force           Force creation of the extension even if the C header','                          does not exist.','    -g, --global          Include code for safely storing static data in the .xs file.',
'    -h, -?, --help        Display this help message.','    -k, --omit-const-func Omit \'const\' attribute on function arguments','                          (used with -x).',
'    -m, --gen-tied-var    Generate tied variables for access to declared','                          variables.','    -n, --name            Specify a name to use for the extension (recommended).',
'    -o, --opaque-re       Regular expression for "opaque" types.','    -p, --remove-prefix   Specify a prefix which should be removed from the','                          Perl function names.',
'    -s, --const-subs      Create subroutines for specified macros.','    -t, --default-type    Default type for autoloaded constants (default is IV).',
'        --use-new-tests   Use Test::More in backward compatible modules.','        --use-old-tests   Use the module Test rather than Test::More.','        --skip-exporter   Do not export symbols.',
'        --skip-ppport     Do not use portability layer.','        --skip-autoloader Do not use the module C<AutoLoader>.','        --skip-strict     Do not use the pragma C<strict>.',
'        --skip-warnings   Do not use the pragma C<warnings>.','    -v, --version         Specify a version number for this extension.','    -x, --autogen-xsubs   Autogenerate XSUBs using C::Scan.',
'        --use-xsloader    Use XSLoader in backward compatible modules (ignored','                          when used with -X).','','extra_libraries',
'         are any libraries that might be needed for loading the','         extension, e.g. -lm would try to link in the math library.'];

/* ---------- h2xs itself ---------- */
function canon(p){ /* File::Spec::Unix's canonpath */
  p=p.replace(/\/+/g,'/');
  while(/\/\.(\/|$)/.test(p))p=p.replace(/\/\.(\/|$)/,'/');
  while(p.length>2&&p.slice(0,2)==='./')p=p.slice(2);
  p=p.replace(/^\/(\.\.\/)+/,'/').replace(/^\/\.\.$/,'/');
  if(p.length>1)p=p.replace(/\/$/,'');
  return p===''?'.':p;
}
function catfile(d,f){return canon(d+'/'+f)}
function node(abs){return P.find(abs)}
function isF(abs){var n=node(abs);return !!n&&n.type==='f'&&!n.dev}
function isD(abs){var n=node(abs);return !!n&&n.type==='d'}
function modeText(bits,t){var s=t;for(var i=8;i>=0;i--)s+=(bits>>i&1)?'rwx'.charAt((8-i)%3):'-';return s}
function lsNames(dir){var n=node(dir);return n&&n.type==='d'&&n.kids?Object.keys(n.kids).filter(function(k){return k.charAt(0)!=='.'}):[]}
function globSort(L){ /* File::Glob's order: case folded, then as they are */
  return L.sort(function(a,b){var x=a.toLowerCase(),y=b.toLowerCase();return x<y?-1:x>y?1:a<b?-1:a>b?1:0});
}
function perlNum(s){return /^\s*[+-]?(\d+(\.\d*)?([eE][+-]?\d+)?|\.\d+([eE][+-]?\d+)?|inf(inity)?|nan)\s*$/i.test(s)}
function numShow(v){var o='',i=0;for(;i<v.length&&o.length<56;i++){var ch=v.charCodeAt(i);if(ch>127){o+='M-';ch&=127}o+=ch===10?'\\n':ch===13?'\\r':ch===12?'\\f':ch===92?'\\\\':ch===0?'\\0':ch<32||ch===127?'^'+String.fromCharCode(ch^64):String.fromCharCode(ch)}return o+(i<v.length?'...':'')}
function ctime(d){
  function p2(v){return String(v).padStart(2,'0')}
  return P.days[d.getDay()].slice(0,3)+' '+P.months[d.getMonth()].slice(0,3)+' '+String(d.getDate()).padStart(2)+' '+p2(d.getHours())+':'+p2(d.getMinutes())+':'+p2(d.getSeconds())+' '+d.getFullYear();
}
var STOP={};

F.h2xs=function(argv){
  var S={}; /* what the steps share */
  function flush(){(S.buf||[]).forEach(function(l){P.typeLine(l)});S.buf=null} /* perl's standard output to a pipe or a file: kept in its buffer until it ends */
  P.queue(function(){try{first(argv,S)}catch(e){if(e!==STOP)throw e;S.dead=true;flush()}});
  P.queue(function(){
    if(S.dead||!S.ppport)return;
    var want=S.ppport;
    return (D.ppportGz?Promise.resolve(true):P.load(['progs-full-d6.js'])).then(function(){
      if(!D.ppportGz||typeof DecompressionStream==='undefined')return;
      var bin=atob(D.ppportGz),u=new Uint8Array(bin.length);for(var i=0;i<bin.length;i++)u[i]=bin.charCodeAt(i);
      return new Response(new Blob([u]).stream().pipeThrough(new DecompressionStream('gzip'))).text().then(function(t){P.writeFile(want,P.lines(t))});
    });
  });
  P.queue(function(){if(S.dead||!S.rest)return;try{S.rest()}catch(e){if(e!==STOP)throw e}flush()});
};

function first(argv,S){
  function die(msg,code){warn(msg);setSt(code===undefined?2:code);throw STOP}
  function usage(m){if(m!==undefined)warn(m+'\n');H2HELP.forEach(function(l){P.typeLine(l,'err')});setSt(255);throw STOP}
  S.buf=P.piped&&P.piped()?[]:null;
  function outp(s){String(s).replace(/\n$/,'').split('\n').forEach(function(l){if(S.buf)S.buf.push(l);else P.typeLine(l)})} /* print: to the terminal a line at a time */
  var g=getopts(argv),o=g.o,ARGS=argv.slice(),args=g.args;
  var A=o['omit-autoload'],B=o['beta-version'],C=o['omit-changes'],Fl=o['cpp-flags'],M=o['func-mask'],Ov=o['overwrite_ok'],Pp=o['omit-pod'],X=o['omit-XS'],
      b=o['compat-version'],c=o['omit-constant'],dbg=o['debugging'],e=o['omit-enums'],f=o['force'],gl=o['global'],h=o.help,
      mm=o['gen-tied-var'],n=o.name,oo=o['opaque-re'],p=o['remove-prefix'],s=o['const-subs'],t=o['default-type'],v=o.version,x=o['autogen-xsubs'],
      newT=o['use-new-tests'],oldT=o['use-old-tests'],skipExp=o['skip-exporter'],skipPP=o['skip-ppport'],skipAL=o['skip-autoloader'],
      skipW=o['skip-warnings'],skipS=o['skip-strict'],xsl=o['use-xsloader'];
  function T(x){return x!==undefined&&x!==''&&x!=='0'&&x!==0} /* perl's truth */
  if(T(h))usage();
  var cv='5.040001',m;
  if(T(b)){
    if(T(b)&&T(mm))usage('You cannot use -b and -m at the same time.\n');
    if(!(m=/^v?(\d+)\.(\d+)\.(\d+)/.exec(b)))usage('You must provide the backwards compatibility version in X.Y.Z form. (i.e. 5.5.0)\n');
    var maj=+m[1],min=+m[2],sub=+m[3];
    function d3(v){return String(v).padStart(3,'0')}
    cv=maj<5||maj===5&&min<6?(sub?maj+'.'+d3(min)+String(sub).padStart(2,'0'):maj+'.'+d3(min)):maj+'.'+d3(min)+d3(sub);
  }else warn('Defaulting to backwards compatibility with perl 5.40.1\nIf you intend this module to be compatible with earlier perl versions, please\nspecify a minimum perl version with the -b option.\n\n');
  var cvn=parseFloat(cv),TV='0.01';
  if(T(B))TV='0.00_01';
  if(T(v)){
    TV=v;var tv=TV,beta=/(\d)_(\d\d)/.test(tv);tv=tv.replace(/(\d)_(\d\d)/,'$1$2');
    if(!perlNum(tv))warn('You have specified a non-numeric version.  Unless you supply an\nappropriate VERSION class method, users may not be able to specify a\nminimum required version with C<use '+(T(n)?n:'Your::Module')+' versionnum>.\n\n');
    else B=beta?1:'';
  }
  if(T(A))skipAL=c=1;
  if(T(X))c=f=1;
  if(!T(t))t='IV';
  var cxsub={};
  if(T(s)){var sl=s.split(/,+/);while(sl.length&&sl[sl.length-1]==='')sl.pop();sl.forEach(function(k){cxsub[k]=1})}
  var extralibs='',path_h=[];
  while(args.length){var arg=args.shift();if(arg===''||arg==='0')break;
    if(/^-l/i.test(arg)){extralibs+=arg+' ';continue}
    if(extralibs)break;
    path_h.push(arg);
  }
  if(!(path_h.length||T(n)))usage('Must supply header file or module name\n');
  var fmask=null,eRe=null,pRe=null; /* -e's and -p's patterns, made when first used */
  function rx(src,line){try{return D.safeRe(src)}catch(er){
    var dep=[],i,cl=-1;for(i=0;i<src.length;i++){var ch=src.charAt(i);if(ch==='\\'){i++;continue}if(ch==='(')dep.push(i);else if(ch===')'){if(dep.length)dep.pop();else{cl=i;break}}}
    var at=cl>=0?cl+1:dep.length?dep[0]+1:src.length;
    die('Unmatched '+(cl>=0?')':'(')+' in regex; marked by <-- HERE in m/'+src.slice(0,at)+' <-- HERE '+src.slice(at)+'/ at /usr/bin/h2xs line '+line+'.\n',255)}}
  if(M!==undefined)fmask=rx(M,704);
  if(oo!==undefined)rx(oo,705);
  if(T(x))die('C::Scan required if you use -x option.\nTo install C::Scan, execute\n   perl -MCPAN -e "install C::Scan"\n',2);
  else if(T(oo)||T(Fl)){if(T(oo))warn('Option -o does not make sense without -x.\n');if(T(Fl)&&T(X))warn('Option -F does not make sense with -X.\n')}
  var cwd=P.st.cwd,ini=path_h.slice(),name,module=T(n)?n:undefined,cnames={},evals=7; /* string evals perl has made by then (eval 8 is the first header's Fcntl one) */
  function abs(rel){return rel.charAt(0)==='/'?rel:P.norm(cwd+'/'+rel)}
  if(path_h.length){
    var paths=['.','/usr/include','/usr/local/include','/opt/local/include','/usr/gnu/include','/opt/gnu/include','/usr/GNU/include','/opt/GNU/include','/usr/include'];
    path_h.forEach(function(ph,ix){
      if(name===undefined||name===''||name==='0')name=ph;
      if(module===undefined||module===''||module==='0'){name=name.replace(/\.h$/,'');if(!/::/.test(name)){name=name.replace(/^[\s\S]*\//,'');name=name.charAt(0).toUpperCase()+name.slice(1)}module=name}
      if(/::/.test(ph)){ph=ph.replace(/::/g,'/');if(T(n))warn('Nesting of headerfile ignored with -n\n')}
      if(!/\.h$/.test(ph))ph+='.h';
      var tmp=ph,rel=ph,dirs=paths.slice();
      if(!isF(abs(ph))){
        var found=false;
        for(var i=0;i<paths.length;i++){ph=catfile(paths[i],tmp);if(isF(abs(ph))){found=true;break}}
        if(found)rel=ph;
        else{var ep=module.replace(/::/g,'/');if(isD(abs('ext')))ep=canon('ext/'+ep);rel=catfile(ep,tmp);ph=tmp;dirs.push(ep)}
      }
      path_h[ix]=ph;
      if(T(c))return;
      if(!T(f)&&!isF(abs(rel)))die("Can't find "+tmp+' in '+dirs.join(' ')+'\n',2);
      var nd=node(abs(rel));
      if(!nd)die("Can't open "+rel+': No such file or directory\n',2);
      if(nd.prot)die("Can't open "+rel+': Permission denied\n',13);
      var text=nd.type==='d'?'':P.joined(P.text(nd));
      var lines=text.match(/[^\n]*\n|[^\n]+$/g)||[];
      lines.forEach(function(l){
        l=l.replace(/\?\?=/g,'#').replace(/\?\?!/g,'|').replace(/\?\?'/g,'^').replace(/\?\?\(/g,'[').replace(/\?\?\)/g,']').replace(/\?\?-/g,'~').replace(/\?\?\//g,'\\').replace(/\?\?</g,'{').replace(/\?\?>/g,'}');
        var mm2=/^[ \t]*#[ \t]*define\s+([$\w]+)\b(?!\()\s*(?=[^"\s])(.*)/.exec(l);
        if(!mm2)return;
        var def=mm2[1],rest=lineComments(mm2[2]).replace(/^\s+/,'').replace(/\s+$/,'');
        if(rest===''){if(T(dbg))outp('Skip empty '+def+'\n');return}
        if(/"/.test(rest)){if(T(dbg))outp('Skip stringy '+def+' => '+rest+'\n');return}
        if(T(dbg))outp('Matched '+l+' ('+def+')\n');
        var nm=def;
        if(/^_.*_h_*$/i.test(nm))return;
        if(p!==undefined){
          if(!pRe)pRe=[rx('^'+p+'(\\d)',850)];if(!pRe[0].test(nm)){if(!pRe[1])pRe[1]=rx('^'+p,851);if(pRe[1].test(nm))nm=nm.replace(pRe[1],'')}
          else warn("can't remove "+p+" prefix from '"+nm+"'!\n");
        }
        if(!fmask||fmask.test(nm)){if(T(dbg)&&fmask)outp('... Passes mask of -M.\n');cnames[nm]=cnames[nm]&&typeof cnames[nm]!=='object'?cnames[nm]+1:1}
      });
      if(e!==undefined&&!T(e))return;
      evals++; /* eval 'use Fcntl qw/SEEK_SET/; SEEK_SET' */
      var src=stripComments(text);
      src=src.replace(/\/\/.*$/gm,'');
      enums(src).forEach(function(em){
        if(T(e)&&(eRe||(eRe=rx(e,882))).test(em[0]))return;
        var val=0;
        em[1].split(',').forEach(function(item){
          if(/^\s*$/.test(item))return;
          var km=/(\w+)\s*(?:=\s*(.*))?/.exec(item),key=km?km[1]:'';
          if(km&&km[2])val=km[2];
          else{if(typeof val==='string'&&!perlNum(val))warn('Argument "'+numShow(val)+'" isn\'t numeric in addition (+) at /usr/bin/h2xs line 887.\n');val=1+(parseFloat(val)||0)} /* the value itself is only kept for -x */
          cnames[key]=km?{name:key,macro:1}:{name:'',macro:1,undef:true}; /* an item with no word in it: its name is undef */
        });
      });
    });
  }
  /* the extension's directory: in ./ext when there is one */
  var base=isD(abs('ext'))?abs('ext'):cwd,ext=base===cwd?'':'ext/';
  var parts=module.split('::'),modpname=parts.join('-'),modfname=parts.pop(),modpmdir=['lib'].concat(parts).join('/'),modpmname=modpmdir+'/'+modfname+'.pm';
  var mdir=P.norm(base+'/'+modpname);
  if(T(Ov)){if(node(mdir))warn('Overwriting existing '+ext+modpname+'!!!\n')}
  else if(node(mdir))die("Won't overwrite existing "+ext+modpname+'\n',ext?255:2);
  var umask=P.umask?P.umask():2,me=P.st.user;
  function mkpath(rel,where){
    var segs=rel.split('/').filter(function(x){return x!==''}),at=where,shown='';
    segs.forEach(function(sg){
      at=at==='/'?'/'+sg:at+'/'+sg;shown=shown?shown+'/'+sg:sg;
      var nd=node(at);if(nd&&nd.type==='d')return;
      if(nd)die('mkdir '+shown+': File exists at /usr/bin/h2xs line 921.\n',17);
      var up=node(P.dirOf(at));
      if(!up||P.mayPut&&!P.mayPut(up))die('mkdir '+shown+': Permission denied at /usr/bin/h2xs line 921.\n',13);
      P.put(at,'d',{owner:me,date:P.now(),mode:modeText(509&~umask,'d')});
    });
  }
  function mkdir1(at){if(!isD(at))P.put(at,'d',{owner:me,date:P.now(),mode:P.newMode('d')})}
  if(!isD(mdir))mkpath(modpname,base);
  var W=function(s){warn(s+'\n')};
  function put(rel,text,what){if(!P.writeFile(mdir+'/'+rel,P.lines(text)))die("Can't create "+(what||ext+modpname+'/'+rel)+': Permission denied\n',13)}
  if(!T(X)&&!T(skipPP)){
    warn('Writing '+ext+modpname+'/ppport.h\n');
    S.ppport=mdir+'/ppport.h';
  }
  S.rest=function(){rest()};
  function rest(){
  if(!T(X))put(modfname+'.xs','');
  var specs=[],names=Object.keys(cnames).sort();
  names.forEach(function(k){specs.push(typeof cnames[k]==='object'?cnames[k]:k)});
  mkpath(modpmdir,mdir);
  warn('Writing '+ext+modpname+'/'+modpmname+'\n');
  var pm='package '+module+';\n\nuse '+cv+';\n';
  if(!T(skipS))pm+='use strict;\n';
  if(!(T(skipW)||cvn<5.006))pm+='use warnings;\n';
  if(!(T(X)||T(c)||T(A)))pm+='use Carp;\n';
  if(!T(skipExp))pm+='\nrequire Exporter;\n';
  var dyna=!T(X)&&cvn<5.006&&!T(xsl);
  if(dyna)pm+='require DynaLoader;\n';
  if(!T(skipAL))pm+=!T(c)?'use AutoLoader;\n':'use AutoLoader qw(AUTOLOAD);\n';
  if(cvn<5.006){var vars='$VERSION @ISA';if(!T(skipExp))vars+=' @EXPORT @EXPORT_OK %EXPORT_TAGS';if(!(T(X)||T(c)||T(A)))vars+=' $AUTOLOAD';if(T(B)&&!T(X))vars+=' $XS_VERSION';pm+='use vars qw('+vars+');'}
  var isa=[];if(!T(skipExp))isa.push('Exporter');if(dyna)isa.push('DynaLoader');
  var myISA='our @ISA = qw('+isa.join('\n\t')+');';if(cvn<5.006)myISA=myISA.replace(/^our /,'');
  pm+='\n'+myISA+'\n\n';
  var tmp='';
  if(!T(skipExp))tmp+="# Items to export into callers namespace by default. Note: do not export\n# names by default without a very good reason. Use EXPORT_OK instead.\n# Do not simply export all your public functions/methods/constants.\n\n# This allows declaration\tuse "+module+" ':all';\n# If you do not need this, moving things directly into @EXPORT or @EXPORT_OK\n# will save memory.\nour %EXPORT_TAGS = ( 'all' => [ qw(\n\t"+names.join('\n\t')+"\n) ] );\n\nour @EXPORT_OK = ( @{ $EXPORT_TAGS{'all'} } );\n\nour @EXPORT = qw(\n\t"+names.join('\n\t')+'\n);\n\n';
  tmp+="our $VERSION = '"+TV+"';\n";
  if(T(B)){if(!T(X))tmp+='our $XS_VERSION = $VERSION;\n';tmp+='$VERSION = eval $VERSION;  # see L<perlmodstyle>\n'}
  tmp+='\n';
  if(cvn<5.006)tmp=tmp.replace(/^our /gm,'');
  pm+=tmp;
  if(!(T(c)||T(X))){if(cvn<5)put(modpmname,pm);pm+=autoload(module,cv,function(m){die(m,25)})}
  if(!T(X)){tmp=dyna?'bootstrap '+module+' $VERSION;\n':"require XSLoader;\nXSLoader::load('"+module+"', $VERSION);\n";if(T(B))tmp=tmp.replace(/\$VERSION/g,'$XS_VERSION');pm+=tmp}
  pm+='\n# Preloaded methods go here.\n';
  if(!T(A))pm+='\n# Autoload methods go after '+(T(Pp)?'__END__':'=cut')+', and are processed by the autosplit program.\n';
  pm+='\n1;\n__END__\n';
  var pw=(P.colonRows('/etc/passwd').filter(function(r){return r[0]===me})[0])||null,author,email;
  if(pw&&pw[4]!==undefined){author=pw[4].replace(/,.*$/,'');email=me+'@'}
  if(author!==undefined)author=author.replace(/'/g,"\\'");
  if(!author)author='A. U. Thor';if(!email)email='a.u.thor@a.galaxy.far.far.away';
  var now=new Date(P.now());
  var licence='Copyright (C) '+now.getFullYear()+' by '+author+'\n\nThis library is free software; you can redistribute it and/or modify\nit under the same terms as Perl itself, either Perl version 5.40.1 or,\nat your option, any later version of Perl 5 you may have available.\n';
  var revhist=T(C)?'#\n#=head1 HISTORY\n#\n#=over 8\n#\n#=item '+TV+'\n#\n#Original version; created by h2xs 1.23 with options\n#\n#  '+ARGS.join('\n\t')+'\n#\n#=back\n#\n':'';
  var expdoc=T(skipExp)?'':'#\n#=head2 EXPORT\n#\n#None by default.\n#\n';
  if(names.length&&!T(Pp)&&!T(skipExp))expdoc+='#=head2 Exportable constants\n#\n#  '+names.join('\n  ')+'\n#\n';
  var lh=licence.replace(/\n$/,'').split('\n').map(function(l){return '#'+l}).join('\n')+'\n';
  if(!T(Pp)){
    var pod="## Below is stub documentation for your module. You'd better edit it!\n#\n#=head1 NAME\n#\n#"+module+' - Perl extension for blah blah blah\n#\n#=head1 SYNOPSIS\n#\n#  use '+module+';\n#  blah blah blah\n#\n#=head1 DESCRIPTION\n#\n#Stub documentation for '+module+', created by h2xs. It looks like the\n#author of the extension was negligent enough to leave the stub\n#unedited.\n#\n#Blah blah blah.\n'+expdoc+revhist+
      '\n#\n#=head1 SEE ALSO\n#\n#Mention other useful documentation such as the documentation of\n#related modules or operating system documentation (such as man pages\n#in UNIX), or any relevant external documentation such as RFCs or\n#standards.\n#\n#If you have a mailing list set up for your module, mention it here.\n#\n#If you have a web site set up for your module, mention it here.\n#\n#=head1 AUTHOR\n#\n#'+author+', E<lt>'+email+'E<gt>\n#\n#=head1 COPYRIGHT AND LICENSE\n#\n'+lh+'\n#\n#=cut\n';
    pm+=pod.replace(/^#/gm,'');
  }
  put(modpmname,pm);
  if(!T(X)){
    warn('Writing '+ext+modpname+'/'+modfname+'.xs\n');
    var xs='#define PERL_NO_GET_CONTEXT\n#include "EXTERN.h"\n#include "perl.h"\n#include "XSUB.h"\n\n';
    if(!T(skipPP))xs+='#include "ppport.h"\n\n';
    if(path_h.length){ini.forEach(function(hh){xs+='#include <'+hh.replace(/^\/usr\/include\//,'')+'>\n'});xs+='\n'}
    if(T(gl))xs+='\n/* Global Data */\n\n#define MY_CXT_KEY "'+module+'::_guts" XS_VERSION\n\ntypedef struct {\n    /* Put Global Data in here */\n    int dummy;\t\t/* you can access this elsewhere as MY_CXT.dummy */\n} my_cxt_t;\n\nSTART_MY_CXT\n\n';
    if(!T(c)){
      mkdir1(mdir+'/fallback');
      warn('Writing '+ext+modpname+'/fallback/const-c.inc\n');
      warn('Writing '+ext+modpname+'/fallback/const-xs.inc\n');
      put('fallback/const-c.inc',cHeader()+'\n');put('fallback/const-xs.inc',''); /* what is in them if it dies: the head, still in its buffer */
      var K=Kctx(W,die,S.ppport?', <DATA> line 1':''),types={},cc;
      K.push('ExtUtils::Constant::WriteConstants',['C_FILE','fallback/const-c.inc','XS_FILE','fallback/const-xs.inc','DEFAULT_TYPE',t,'NAME',module,'NAMES',specs],'/usr/bin/h2xs line 1446');
      K.push('ExtUtils::Constant::Base::C_constant',[K.self,{}].concat(specs),'Constant.pm line 539');
      try{cc=C_constant(module,'constant',t,types,specs,null,K)}catch(er){if(er===STOP)put(modfname+'.xs',xs);throw er}
      put('fallback/const-c.inc',cHeader()+'\n'+cc.map(function(z){return z+'\n'}).join(''));
      put('fallback/const-xs.inc',XS_constant(module,types,K));
      xs+='#include "const-c.inc"\n';
    }
    xs+='\nMODULE = '+module+'\t\tPACKAGE = '+module+'\t\t'+(p!==undefined?'PREFIX = '+p:'')+'\n\n';
    if(!T(c))xs+='INCLUDE: const-xs.inc\n';
    if(T(gl))xs+='\nBOOT:\n{\n    MY_CXT_INIT;\n    /* If any of the fields in the my_cxt_t struct need\n       to be initialised, do it here.\n     */\n}\n\n';
    keysOf(cxsub).forEach(function(k){xs+='char *\n'+k+'()\n\n    CODE:\n#ifdef '+k+'\n\tRETVAL = '+k+';\n#else\n\tcroak("Your vendor has not defined the '+module+' macro '+k+'");\n#endif\n\n    OUTPUT:\n\tRETVAL\n\n'});
    put(modfname+'.xs',xs);
  }
  warn('Writing '+ext+modpname+'/Makefile.PL\n');
  var prq='';
  if(cvn<5.006002&&T(newT))prq+="'Test::More'  =>  0, ";else if(cvn<5.006002)prq+="'Test'        =>  0, ";
  if(!T(X)&&T(xsl))prq+="'XSLoader'    =>  0, ";
  var pl='use '+cv+";\nuse ExtUtils::MakeMaker;\n# See lib/ExtUtils/MakeMaker.pm for details of how to influence\n# the contents of the Makefile that is written.\nWriteMakefile(\n    NAME              => '"+module+"',\n    VERSION_FROM      => '"+modpmname+"', # finds $VERSION, requires EU::MM from perl >= 5.5\n    PREREQ_PM         => {"+prq+"}, # e.g., Module::Name => 1.1\n    ABSTRACT_FROM     => '"+modpmname+"', # retrieve abstract from module\n    AUTHOR            => '"+author+' <'+email+">',\n    #LICENSE           => 'perl',\n    #Value must be from legacy list of licenses here\n    #https://metacpan.org/pod/Module::Build::API\n";
  if(!T(X)){
    var here=lsNames(mdir).concat(S.ppport?['ppport.h']:[]);
    var I=here.some(function(k){return /\.h$/.test(k)})||here.some(function(k){return /\.hh$/.test(k)})?'-I.':'';
    pl+="    LIBS              => ['"+extralibs+"'], # e.g., '-lm'\n    DEFINE            => '"+(Fl===undefined?'':Fl)+"', # e.g., '-DHAVE_SOMETHING'\n"+(I?'':'\t# Insert -I. if you add *.h files later:\n')+"    INC               => '"+I+"', # e.g., '"+(I?'-I. ':'')+"-I/usr/include/other'\n";
    var nC=here.filter(function(k){return /\.(c|cc|C)$/.test(k)&&k!==modfname+'.c'}).length;
    pl+=(nC?'':'\t# Un-comment this if you add C files to link with later:\n')+'    '+(nC?'':'# ')+"OBJECT            => '$(O_FILES)', # link all the C files too\n";
  }
  pl+=');\n';
  if(!T(c)){
    var gen=snippet(module,t,specs),bad=[];
    pl+="if  (eval {require ExtUtils::Constant; 1}) {\n  # If you edit these definitions to change the constants used by this module,\n  # you will need to use the generated const-c.inc and const-xs.inc\n  # files to replace their \"fallback\" counterparts before distributing your\n  # changes.\n"+gen+
      "\n}\nelse {\n  use File::Copy;\n  use File::Spec;\n  foreach my $file ('const-c.inc', 'const-xs.inc') {\n    my $fallback = File::Spec->catfile('fallback', $file);\n    copy ($fallback, $file) or die \"Can't copy $fallback to $file: $!\";\n  }\n}\n";
    /* h2xs runs that code, finds what it writes the same as the fallback copies, and removes it again; a name with a $ in it
       is a variable to perl in that code's "...", which use strict refuses */
    gen.split('\n').forEach(function(l,i){var r=/"[^"]*"/g,q,v;while((q=r.exec(l))){var vr=/\$([A-Za-z_]\w*)/g;while((v=vr.exec(q[0])))bad.push('Global symbol "$'+v[1]+'" requires explicit package name (did you forget to declare "my $'+v[1]+'"?) at (eval '+(evals+1)+') line '+(i+1)+(T(skipPP)?'':', <DATA> line 1')+'.\n')}});
    if(bad.length)warn('Attempting to test constant code in '+ext+modpname+'/Makefile.PL:\n'+gen+'\n__END__\ngave unexpected error '+bad.join('')+'\nPlease report the circumstances of this bug in h2xs version 1.23\nusing the issue tracker at https://github.com/Perl/perl5/issues.\n');
    else{C_constant(module,'constant',t,{},specs,null,Kctx(function(){},function(){},''));['const-c.inc','const-xs.inc'].forEach(function(k){var z=node(mdir+'/'+k);if(z&&z.parent&&z.type!=='d')delete z.parent.kids[z.name]})}
  }
  put('Makefile.PL',pl);
  warn('Writing '+ext+modpname+'/README\n');
  var rh=modpname+' version '+TV,rp=cvn<5.006002&&T(newT)?'Test::More':cvn<5.006002?'Test':'blah blah blah';
  put('README',rh+'\n'+'='.repeat(rh.length)+'\n\nThe README is used to introduce the module and provide instructions on\nhow to install the module, any machine dependencies it may have (for\nexample C compilers and installed libraries) and any other information\nthat should be provided before the module is installed.\n\nA README file is required for CPAN modules since CPAN extracts the\nREADME file from a module distribution so that people browsing the\narchive can use it get an idea of the modules uses. It is usually a\ngood idea to provide version information here so that people can\ndecide whether fixes for the module are worth downloading.\n\nINSTALLATION\n\nTo install this module type the following:\n\n   perl Makefile.PL\n   make\n   make test\n   make install\n\nDEPENDENCIES\n\nThis module requires these other modules and libraries:\n\n  '+rp+'\n\nCOPYRIGHT AND LICENCE\n\nPut the correct copyright and licence information here.\n\n'+licence+'\n\n',ext+modpname+'/README:');
  mkdir1(mdir+'/t');
  var tf='t/'+modpname+'.t',nt=names.length?2:1;
  warn('Writing '+ext+modpname+'/'+tf+'\n');
  var ex="# Before 'make install' is performed this script should be runnable with\n# 'make test'. After 'make install' it should work as 'perl "+modpname+".t'\n\n#########################\n\n# change 'tests => "+nt+"' to 'tests => last_test_to_print';\n\nuse strict;\nuse warnings;\n\n";
  var loop='  next if (eval "my \\$a = $constname; 1");\n  if ($@ =~ /^Your vendor has not defined '+module+' macro $constname/) {\n    print "# pass: $@";\n  } else {\n    print "# fail: $@";\n    $fail = 1;\n  }\n';
  if(T(oldT)||cvn<5.006002&&!T(newT)){
    ex+='use Test;\nBEGIN { plan tests => '+nt+' };\nuse '+module+";\nok(1); # If we made it this far, we're ok.\n\n";
    if(names.length)ex+='\nmy $fail;\nforeach my $constname (qw(\n'+wrap('\t','\t',names.join(' '))+')) {\n'+loop+'}\nif ($fail) {\n  print "not ok 2\\n";\n} else {\n  print "ok 2\\n";\n}\n\n';
  }else{
    ex+='use Test::More tests => '+nt+";\nBEGIN { use_ok('"+module+"') };\n\n";
    if(names.length)ex+='\nmy $fail = 0;\nforeach my $constname (qw(\n'+wrap('\t','\t',names.join(' '))+')) {\n'+loop+"\n}\n\nok( $fail == 0 , 'Constants' );\n";
  }
  ex+='#########################\n\n# Insert your test code below, the Test::More module is use()ed here so read\n# its man page ( perldoc Test::More ) for help writing this test script.\n\n';
  put(tf,ex);
  if(!T(C)){
    warn('Writing '+ext+modpname+'/Changes\n');
    var q=ARGS.map(function(a){return /[\s"'`$*?^|&<>\[\]{}()]/.test(a)?"'"+a+"'":a});
    put('Changes','Revision history for Perl extension '+module+'.\n\n'+TV+'  '+ctime(now)+'\n\t- original version; created by h2xs 1.23 with options\n\t\t'+q.join(' ')+'\n\n');
  }
  warn('Writing '+ext+modpname+'/MANIFEST\n');
  put('MANIFEST','');
  var files=[];
  function globF(dir,pre){globSort(lsNames(dir)).forEach(function(k){if(isF(dir+'/'+k))files.push(pre+k)})}
  globF(mdir,'');globF(mdir+'/t','t/');globF(mdir+'/fallback','fallback/');globF(mdir+'/'+modpmdir,modpmdir+'/');
  put('MANIFEST',files.join('\n')+'\n');
  setSt(0);
  }
}

/* each program, as the server runs it */
Object.keys(F).forEach(function(n){P.command({names:[n],noHelpFlag:true,run:function(a,raw,w){F[n](a,raw,w)}})});
})(window.Phosphor);
