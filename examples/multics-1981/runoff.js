/* PHOSPHOR-9 terminal: machine "multics-1981", runoff: a segment of text and control lines (.fi .nf .ad .na .ce .sp .br
   .bp .pa .ne .in .un .ll .pl .ma .m1-.m4 .he .fo .eh .oh .ef .of .ds .ss .ms .li .tr .cc .ar .ro .op .sk .eq .ft .if .rt
   .la .gb .gf .sr .ur .ts .ty .rd .wt .ex .mp .pi .fh .fr .ch .* .~) made into 66-line pages with headers and footers, on
   the terminal or, with -segment, in name.runout for the line printer. Loaded the first time runoff runs.
   Copyright (C) 2026 Gaijin Systems. GNU AGPL v3 or later; see LICENSE.

   This is a port to JavaScript of the routines that fill, adjust, centre, space and eject in RUNOFF for Multics
   (runoff_mr0 to runoff_mr9 and runoff_driver, in BCPL, by R F Mabee), whose files carry this notice:
     Copyright (c) 1974 by Massachusetts Institute of Technology and Honeywell Information Systems, Inc.
     General permission is granted to copy and use this program, but not to sell it, provided that the above
     copyright statement is given.  Contact Information Processing Services, MIT, for further information.
   They are among the Multics sources that Bull HN released with this permission:
     Permission to use, copy, modify, and distribute these programs and their documentation for any purpose and
     without fee is hereby granted, provided that this copyright notice and the above historical background appear
     in all copies and that both the copyright notice and historical background and this permission notice appear
     in supporting documentation, and that the names of MIT, HIS, BULL or BULL HN not be used in advertising or
     publicity pertaining to distribution of the programs without specific prior written permission.
       Copyright 1972 by the Massachusetts Institute of Technology and Honeywell Information Systems Inc.
       Copyright 2006 by Bull HN Information Systems Inc.
       Copyright 2006 by Bull SAS
       All Rights Reserved
   (The historical background is that of the MIT Multics Internet Server: Bull donated the Multics software
   materials to MIT as a contribution to computer science knowledge, and as evidence of the common contributions
   of MIT, Bell Laboratories, General Electric, Honeywell and Bull to the development of the system.)
   Hyphenation (-hyphenate calls a procedure the user supplies) and the .chars segment are not here. */
Phosphor.setup(function(P){
'use strict';
var M=P.multics;
var LL_=65,PL_=66,MA1_=4,MA2_=2,MA3_=2,MA4_=4,MAXHEADS=20,BIG=1000000000;

M.runoff=function(a){
  var o={from:1,to:999999,start:1,file:false,stop:false,wait:false,npgn:false,number:false,noControl:false,noFill:false,param:'',passes:1,margin:-1,device:0},names=[];
  for(var i=0;i<a.length;i++){
    var x=a[i];
    if(x.charAt(0)!=='-'||x==='-'){names.push(x);continue}
    var k=x.slice(1),num=function(){
      if(i+1>=a.length){M.err('runoff: Expected argument missing. '+x);return null}
      var v=a[++i];if(!/^-?\d+$/.test(v)){M.err('runoff: Non-numeric digits in numeric argument. '+v);return null}return +v;
    },v;
    if(/^(file|segment|sm|sg)$/.test(k))o.file=true;
    else if(/^(stop|sp)$/.test(k))o.stop=true;
    else if(/^(wait|wt)$/.test(k))o.wait=true;
    else if(/^(no_pagination|npgn|nopagination)$/.test(k))o.npgn=true;
    else if(/^(pagination|pgnt)$/.test(k))o.npgn=false;
    else if(/^(number|nb)$/.test(k))o.number=true;
    else if(/^(no_control|ncontrol)$/.test(k))o.noControl=true;
    else if(/^(no_fill|nfill)$/.test(k))o.noFill=true;
    else if(/^(hyphenate|hph|chars|character|ch)$/.test(k)){}
    else if(/^(parameter|pm)$/.test(k)){if(i+1>=a.length){M.err('runoff: Expected argument missing. '+x);return}o.param=a[++i]}
    else if(/^(from|fm)$/.test(k)){if((v=num())===null)return;o.from=v}
    else if(k==='to'){if((v=num())===null)return;o.to=v}
    else if(/^(start|page|pg)$/.test(k)){if((v=num())===null)return;o.start=v}
    else if(k==='pass'){if((v=num())===null)return;o.passes=Math.max(1,v)}
    else if(/^(margin|indent|in)$/.test(k)){if((v=num())===null)return;o.margin=v}
    else if(/^(device|dv|ball|bl)$/.test(k)){if((v=num())===null)return;o.device=v}
    else{M.err('runoff: Specified control argument is not accepted. '+x);return}
  }
  var src=[];
  for(var j=0;j<names.length;j++){
    var nm=names[j].replace(/\.runoff$/,'')+'.runoff',r=M.path(nm);
    if(r.err){M.err('runoff: '+r.err+' '+r.shown);return}
    if(!r.n||r.n.type==='d'){M.err('runoff: Entry not found. '+nm);return}
    if(!M.can(r.n,'r')){M.err('runoff: Incorrect access on entry. '+nm);return}
    src.push({n:r.n,name:r.name.replace(/\.runoff$/,''),dir:r.dir});
  }
  if(!src.length){
    M.out('runoff: Pathnames of input segments expected.  Options:');
    M.out('-file  -stop  -wait  -chars  -no_pagination  -hyphenate  -number  -no_control  -no_fill');
    M.out('-from <n>  -to <n>  -start <n>  -device <n>  -pass <n>  -margin <n>');
    return;
  }
  if(!o.device)o.device=o.file?202:37;
  if([1050,2741,963,12,15,41,88,37,202,300].indexOf(o.device)<0){M.err('runoff: Illegal device type specified.  Legal devices:');M.err('1050 2741 37 202 300 963 012 015 041 088');return}
  var errs=[],steps=[];
  src.forEach(function(s){
    var R=Roff(s,o,errs);
    if(o.file){
      var w=M.write(M.join(s.dir,s.name+'.runout'),R.lines);
      if(w!==true)M.err('runoff: '+w+' '+s.name+'.runout');
    }
    else steps=steps.concat(R.pages);
  });
  /* on the terminal: the pages, waiting for a newline first with -wait or -stop, before each with -stop; the errors after */
  var k=0;
  (function next(){
    if(k>=steps.length){errs.forEach(function(e){M.out(e)});return}
    var pg=steps[k++];
    if(pg.wait){P.ask('',function(l){if(l===P.INT){M.quitHere(l);return}show(pg);next()},true);return}
    show(pg);next();
  })();
  function show(pg){pg.lines.forEach(function(l){M.out(l)})}
};

function Roff(seg,o,errs){
  var G={}; /* runoff's globals */
  var out=[],cur='';
  var file=o.file,printersw=o.device===202||o.device===300;
  var extra=o.margin<0?(printersw&&file?20:0):o.margin;
  /* ---------- input ---------- */
  var stack=[],input=null,inputLines=0,jump=-1;
  function open(n,name){stack.push({L:input?input.L:null,i:input?input.i:0,lines:inputLines,name:G.InputFileName});input={L:P.text(n).slice(),i:0};inputLines=0;G.InputFileName=name}
  function close(){var s=stack.pop();if(!s||!s.L){input=null;return}input={L:s.L,i:s.i};inputLines=s.lines;G.InputFileName=s.name}
  var Raw='',Nr=0,Nrx=0;
  function readline(){ /* the next line, tabs to every tenth column and trailing blanks gone; false at the end */
    while(input&&input.i>=input.L.length){if(!stack.length||!stack[stack.length-1].L){input=null;break}close()}
    if(!input)return false;
    var l=input.L[input.i++],t='';
    for(var i=0;i<l.length;i++){var c=l.charAt(i);if(c==='\t'){var p=width(t);t+=' '.repeat(10-p%10)}else t+=c}
    inputLines++;
    Raw=t.replace(/ +$/,'');Nr=Raw.length;
    return true;
  }
  /* ---------- output ---------- */
  var saved=0;
  /* a run that would put out more than a segment holds (255K words, 1044480 characters: a page length or indent of
     millions) is cut short there, as a QUIT would cut it */
  var OUTMAX=1044480,nout=0;
  function writeChar(c){
    if(++nout>OUTMAX)return;
    if(G.Ft){G.Footbuf+=c;return}
    if(!G.Print)return;
    var cc=G.Conv[c]!==undefined?G.Conv[c]:c;
    if(cc==='\n'){cur=cur.replace(/ +$/,'');out.push(cur);cur='';return}
    if(cc==='\f'){out.push(cur+'\f');cur='';return}
    cur+=cc;
  }
  function blank(n){for(var i=0;i<n&&nout<=OUTMAX;i++)writeChar(' ')}
  function width(c){
    if(c.length!==1){var w=0;for(var i=0;i<c.length;i++)w+=width(c.charAt(i));return w}
    var k=c.charCodeAt(0);return k>=32&&k<127?1:k===8?-1:0;
  }
  function newline(n){
    for(var i=0;i<n&&nout<=OUTMAX;i++){
      if(G.Ft){nout++;G.FootList.push(G.Footbuf);G.Footbuf='';G.Fl++}
      else{writeChar('\n');G.Nl++}
    }
    setLinesLeft();
  }
  function heads(h){var n=0;for(var i=1;i<=MAXHEADS;i++)if(h[i])n++;return n}
  function setLinesLeft(){G.LinesLeft=G.Pl-G.Nl-G.Ma3-G.Ma4-G.Fl-heads(G.OddPage?G.Of:G.Ef)}
  function printerIndent(){
    if(!(G.Print||G.Ft))return;
    var p=0;
    if(o.number){var v=String(inputLines);for(var i=v.length;i<=5;i++)writeChar(' ');for(var j=0;j<v.length;j++)writeChar(v.charAt(j));p=v.length;if(p<10){writeChar('\t');p=10}}
    if(extra){while(Math.floor(p/10)<Math.floor(extra/10)){writeChar(' '.repeat(10-p%10));p+=10-p%10}while(p<extra){writeChar(' ');p++}}
  }
  function need(n){if(n*G.Ms>G.LinesLeft)eject()}
  function needSS(n){if(n>G.LinesLeft)eject()}
  /* ---------- text ---------- */
  var Char=[''],Nc=0;
  function text(){
    if(Nr===0){brk();spacing();newline(1);return}
    if(Raw.charAt(0)===' ')brk();
    if(G.Eq>0){equation();return}
    for(var i=1;i<=Nr;i++)Char[Nc+i]=Raw.charAt(i-1);
    Nc+=Nr;
    if(G.Ce>0){center();return}
    if(!G.Fi){brk();return}
    fill();
    while(Nc>0&&Char[Nc]===' ')Nc--;
    if(Nc>0){
      var x=Char[Nc-1],y=Char[Nc];
      if(/[.:;!?]/.test(y)||(y==='"'||y===')')&&/[.!?]/.test(x)){Nc++;Char[Nc]=' '} /* two blanks after a full stop */
      Nc++;Char[Nc]=' ';
    }
  }
  function fill(){
    for(;;){
      if(Nc<G.Ll-G.Un||nout>OUTMAX)return;
      var Ne=0,Nc1=0,Ne1=0,Nco=0,Usable=G.Ll-G.Un,Undent=G.In-G.Un;
      Char[Nc+1]=' ';
      for(var i=1;i<=Nc+1;i++){
        if(Char[i]===' '){
          if(Ne<=Usable||Ne1===0){Nc1=i;Ne1=Ne}
          if(Ne>=Usable)break;
          while(i<=Nc){Ne++;if(Char[i+1]!==' ')break;i++}
        }
        else Ne+=width(Char[i]);
        if(Nco===0&&Ne>=Undent)Nco=i+1;
      }
      if(Ne<Usable)return;
      spacing();
      if(G.Print||G.Ft){
        printerIndent();blank(G.Un);
        if(G.Ad&&Ne1<Usable){
          if(Undent===0)adjust(1,Nc1-1,Usable-Ne1);
          else{G.PadLeft=false;if(Nco===0||Nco>Nc1)Nco=Nc1;for(var q=1;q<Nco;q++)writeChar(Char[q]);adjust(Nco,Nc1-1,Usable-Ne1)}
        }
        else for(var q2=1;q2<Nc1;q2++)writeChar(Char[q2]);
      }
      newline(1);
      while(Char[Nc1+1]===' '&&Nc1<Nc)Nc1++;
      Nc-=Nc1;if(Nc<0)Nc=0;
      for(var k=1;k<=Nc;k++)Char[k]=Char[Nc1+k];
      G.Un=G.In;
    }
  }
  function adjust(b,e,pad){ /* blanks put into the gaps, the odd ones on the right and on the left by turns */
    var gaps=0;
    for(var i=b;i<=e;i++)if(Char[i]===' '){if(i>b)gaps++;while(Char[i+1]===' '&&i<e)i++}
    var s=0,k=-1;
    if(gaps){s=Math.floor(pad/gaps);k=pad-s*gaps}
    for(var j=b;j<=e;j++){
      writeChar(Char[j]);
      if(Char[j+1]===' '&&Char[j]!==' '&&j<e){
        blank(s);
        if(G.PadLeft){if(k>0){writeChar(' ');k--}}
        else if(k<gaps)k++;else writeChar(' ');
      }
    }
    G.PadLeft=!G.PadLeft;
  }
  function brk(){
    if(G.Fi)fill();
    while(Nc>0&&Char[Nc]===' ')Nc--;
    if(Nc>0){
      spacing();
      if(G.Print||G.Ft){printerIndent();blank(G.Un);for(var i=1;i<=Nc;i++)writeChar(Char[i])}
      newline(1);
      G.Un=G.In;
    }
    Nc=0;
  }
  function spacing(){
    if(G.Nl>0){
      newline(Math.min(G.Ms-1,G.LinesLeft+G.Fl));
      if(G.LinesLeft>=G.Ms||G.Ft||G.Flp){G.Flp=false;return}
      eject();
    }
    if(G.Ft)return;
    G.OddPage=G.Np%2!==0;
    if(printersw)G.Nl+=3; /* the printer DIM cannot use the first three lines of a page */
    newline(G.Ma1-G.Nl);
    for(var i=1;i<=MAXHEADS;i++)title((G.OddPage?G.Oh:G.Eh)[i]);
    newline(G.Ma2);
    if(G.LinesLeft+G.Fl<=0)G.LinesLeft=1-G.Fl;
    if(G.Pi===0)return;
    if(G.Pi>=G.LinesLeft){
      newline(G.LinesLeft+G.Fl);
      if(G.Pi>G.Pl*10)G.Pi=G.Pi%(G.Pl*10);
      G.Pi-=G.Pl;G.Flp=false;spacing();return;
    }
    newline(G.Pi);G.Pi=0;
  }
  function eject(){
    if(G.Ft)return;
    if(G.Fl)printFootnotes();
    if(G.Nl===0)return;
    var F=G.OddPage?G.Of:G.Ef;
    newline(G.NoPaging?G.Ma3:G.Pl-G.Nl-G.Ma4-heads(F));
    for(var i=MAXHEADS;i>=1;i--)title(F[i]);
    if(printersw&&!G.NoPaging){for(var k=0;k<G.Mp&&nout<=OUTMAX;k++)writeChar('\f')}
    else newline(G.NoPaging?G.Ma4:G.Pl-G.Nl);
    G.Nl=0;G.LinesLeft=G.Pl;
    if(G.Fr)G.Foot=1;
    G.Np=G.NNp;G.NNp++;
    G.Print=o.from<=G.Np&&G.Np<=o.to;
  }
  function center(){
    var ne=0;for(var i=1;i<=Nc;i++)ne+=width(Char[i]);
    spacing();printerIndent();
    blank(Math.floor((G.Ll-G.In-ne)/2)+G.In);
    for(var j=1;j<=Nc;j++)writeChar(Char[j]);
    newline(1);Nc=0;G.Ce--;
  }
  function equation(){spacing();Nrx=0;title(readhead());G.Eq--}
  /* ---------- headers and footers ---------- */
  function readhead(){return {ll:G.Ll,in:G.In,t:Raw.slice(Nrx)}}
  function sethead(h){
    var old=Nrx;
    if(Nrx>=Nr){for(var i=1;i<=MAXHEADS;i++)h[i]=null}
    else{
      var f;
      if(/[0-9]/.test(Raw.charAt(Nrx))){
        f=readNumber();
        if(!(f>0&&f<=MAXHEADS)){report('Bad header number');f=1}
        h[f]=null;
      }else{f=1;for(var j=1;j<=MAXHEADS;j++)h[j]=null}
      if(Nrx<Nr)h[f]=readhead();
    }
    Nrx=old;
  }
  function title(h){
    if(!h)return;
    if(G.Print||G.Ft){
      var w=h.t;
      if(w.indexOf(G.Spec)>=0)w=useRef(w);
      var d=w.charAt(0),parts=(w+d+d+d+d).split(d).slice(1,4);
      if(parts.some(function(x){return x.length})){
        var W=parts.map(width),g=[0,h.in,0,0];
        if(!parts[1].length){g[2]=0;g[3]=h.ll-W[2]-W[0]-h.in}
        else{g[2]=Math.max(0,Math.floor((h.ll-h.in-W[1])/2)-W[0]);g[3]=h.ll-W[2]-W[1]-g[2]-W[0]-h.in}
        if(!parts[2].length)g[3]=0;
        printerIndent();
        for(var i=0;i<3;i++){blank(g[i+1]);for(var k=0;k<parts[i].length;k++)writeChar(parts[i].charAt(k))}
      }
    }
    newline(1);
  }
  /* ---------- symbols: %name% and % alone for the page number ---------- */
  function roman(n){
    n=Math.abs(n);var o='';
    var T=[[1000,'m'],[900,'cm'],[500,'d'],[400,'cd'],[100,'c'],[90,'xc'],[50,'l'],[40,'xl'],[10,'x'],[9,'ix'],[5,'v'],[4,'iv'],[1,'i']];
    T.forEach(function(t){while(n>=t[0]){o+=t[1];n-=t[0]}});
    return o;
  }
  function pageNo(){return G.Roman?roman(G.Np):String(G.Np)}
  function symbol(name){
    if(name==='Date'){var d=P.now();return P.p2(d.getMonth()+1)+'/'+P.p2(d.getDate())+'/'+P.p2(d.getFullYear()%100)}
    if(P.has(G.Syms,name))return String(G.Syms[name]);
    if(['Ad','Ce','Eq','Fi','Fr','Ft','Ll','Ms','Nl','Pi','Pl','Un','Ma1','Ma2','Ma3','Ma4','NNp','Foot','In','Np','LinesLeft','Roman','PadLeft'].indexOf(name)>=0)return String(+G[name]|0);
    if(name==='InputLines')return String(inputLines);
    if(name==='FileName')return seg.name;
    if(name==='InputFileName')return G.InputFileName;
    if(name==='Parameter')return G.Parameter;
    if(name==='From')return String(o.from);
    if(name==='To')return String(o.to);
    return '';
  }
  function useRef(s){
    var o2='',i=0,sc=G.Spec;
    while(i<s.length){
      var c=s.charAt(i);
      if(c!==sc){o2+=c;i++;continue}
      if(s.charAt(i+1)===sc){o2+=sc;i+=2;continue}
      var j=i+1;
      while(j<s.length&&/[A-Za-z0-9_]/.test(s.charAt(j)))j++;
      if(s.charAt(j)===sc&&j>i+1){o2+=symbol(s.slice(i+1,j));i=j+1;continue}
      o2+=pageNo();i++;
    }
    return o2;
  }
  function checkRef(){
    if(Raw.charAt(Nrx)!==G.Spec&&Raw.charAt(Nrx+1)!==G.Spec)return;
    var r=G.Roman;G.Roman=false;
    Raw=Raw.slice(0,Nrx)+useRef(Raw.slice(Nrx));Nr=Raw.length;
    G.Roman=r;
  }
  /* ---------- numbers in control lines: +n and -n change the old value ---------- */
  function readExp(){ /* a numeric expression: numbers, # octal, parentheses, + - * / \ and comparisons */
    var s=Raw.slice(Nrx),p=0,bad=false;
    function ws(){while(s.charAt(p)===' ')p++}
    function prim(){
      ws();var c=s.charAt(p),m;
      if(c==='('){p++;var v=cmpx();ws();if(s.charAt(p)===')')p++;else bad=true;return v}
      if(c==='-'){p++;return -prim()}
      if(c==='+'){p++;return prim()}
      if(c==='#'&&(m=s.slice(p+1).match(/^[0-7]+/))){p+=1+m[0].length;return parseInt(m[0],8)}
      if((m=s.slice(p).match(/^\d+/))){p+=m[0].length;return +m[0]}
      bad=true;return 0;
    }
    function term(){var v=prim();for(;;){ws();var c=s.charAt(p);if(c==='*'){p++;v*=prim()}else if(c==='/'){p++;var d=prim();v=d?Math.trunc(v/d):0}else if(c==='\\'){p++;var e=prim();v=e?v%e:0}else return v}}
    function sum(){var v=term();for(;;){ws();var c=s.charAt(p);if(c==='+'){p++;v+=term()}else if(c==='-'){p++;v-=term()}else return v}}
    function cmpx(){var v=sum();for(;;){ws();var c=s.charAt(p);if(c==='='){p++;v=v===sum()?-1:0}else if(c==='<'){p++;v=v<sum()?-1:0}else if(c==='>'){p++;v=v>sum()?-1:0}else return v}}
    var v=cmpx();ws();
    if(bad||p<s.length&&s.charAt(p)!==' ')report('Malformed expression');
    Nrx=Nr;
    return v;
  }
  function number(){if(Nrx>=Nr)return 1;checkRef();return readExp()}
  function readNumber(){var m=Raw.slice(Nrx).match(/^\d+/);Nrx+=m?m[0].length:0;while(Raw.charAt(Nrx)===' ')Nrx++;return m?+m[0]:0}
  function setParam(k,dflt){
    checkRef();
    if(Nrx>=Nr){G[k]=dflt;return}
    var c=Raw.charAt(Nrx),old=G[k],v=readExp();
    if(c==='+'||c==='-')v=old+v;
    G[k]=Math.max(0,v);
  }
  function report(s){errs.push(s+' in line '+inputLines+' of file '+G.InputFileName+'. '+Raw)}
  /* ---------- footnotes: kept, and put out at the foot of the page ---------- */
  function footBegin(){brk();G.Ft=true;G.Findent=G.In;G.Fd=G.Ms;G.Ms=1;G.Footbuf=''}
  function footEnd(){brk();G.Ft=false;G.In=G.Findent;G.Un=G.In;G.Ms=G.Fd;setLinesLeft()}
  function printFootnotes(){
    var L=G.FootList;G.FootList=[];G.Fl=0;
    setLinesLeft();
    var dem=G.Fth?null:'________________________________________';
    if(G.Fth)title(G.Fth);else{printerIndent();for(var i=0;i<dem.length;i++)writeChar(dem.charAt(i));newline(1)}
    L.forEach(function(l){for(var i=0;i<l.length;i++)writeChar(l.charAt(i));newline(1)});
  }
  /* ---------- control lines ---------- */
  function control(){
    Nrx=3;
    while(Raw.charAt(Nrx)!==' '&&Nrx<Nr)Nrx++;
    while(Raw.charAt(Nrx)===' '&&Nrx<Nr)Nrx++;
    var w=Raw.slice(1,3);
    switch(w){
      case 'ad':brk();G.Ad=true;return;
      case 'ar':G.Roman=false;return;
      case 'bp':brk();eject();return;
      case 'br':brk();return;
      case 'cc':G.Spec=Nrx>=Nr?'%':Raw.charAt(Nrx);return;
      case 'ce':brk();G.Ce=number();need(G.Ce);return;
      case 'ch':return;
      case 'ds':brk();G.Ms=2;need(2);return;
      case 'ef':sethead(G.Ef);setLinesLeft();return;
      case 'eh':sethead(G.Eh);return;
      case 'eq':brk();G.Eq=number();need(G.Eq);return;
      case 'ex':if(Nrx<Nr){checkRef();M.line(Raw.slice(Nrx),true)}return;
      case 'fh':G.Fth=Nrx>=Nr?null:readhead();return;
      case 'fi':brk();if(!o.noFill)G.Fi=true;return;
      case 'fo':sethead(G.Ef);sethead(G.Of);setLinesLeft();return;
      case 'fr':{var f=Raw.charAt(Nrx);if(f==='f')G.Fr=false;else if(f==='t')G.Fr=true;else if(f==='u')G.NoFtNo=true;else G.Fr=false;return}
      case 'ft':if(G.Ft)footEnd();else footBegin();return;
      case 'gb':skipToLabel(false);return;
      case 'gf':skipToLabel(true);return;
      case 'he':sethead(G.Eh);sethead(G.Oh);return;
      case 'if':insertFile();return;
      case 'in':brk();setParam('In',0);G.Un=G.In;return;
      case 'la':return;
      case 'li':G.LIno=number();return;
      case 'll':setParam('Ll',LL_);return;
      case 'ma':{var at=Nrx;setParam('Ma1',MA1_);Nrx=at;setParam('Ma4',MA4_);setLinesLeft();return}
      case 'm1':setParam('Ma1',MA1_);return;
      case 'm2':setParam('Ma2',MA2_);return;
      case 'm3':setParam('Ma3',MA3_);setLinesLeft();return;
      case 'm4':setParam('Ma4',MA4_);setLinesLeft();return;
      case 'mp':setParam('Mp',1);return;
      case 'ms':brk();setParam('Ms',1);need(2);return;
      case 'na':brk();G.Ad=false;return;
      case 'ne':needSS(number());return;
      case 'nf':brk();G.Fi=false;return;
      case 'of':sethead(G.Of);setLinesLeft();return;
      case 'oh':sethead(G.Oh);return;
      case 'op':brk();eject();G.Np=G.Np+1-G.Np%2;G.NNp=G.Np+1;G.Print=o.from<=G.Np&&G.Np<=o.to;return;
      case 'pa':brk();eject();setParam('Np',G.Np);G.NNp=G.Np+1;G.Print=o.from<=G.Np&&G.Np<=o.to;return;
      case 'pi':G.Pi+=number();if(G.Pi<=G.LinesLeft){newline(G.Pi);G.Pi=0}return;
      case 'pl':if(!G.NoPaging)setParam('Pl',PL_);setLinesLeft();return;
      case 'rd':return; /* (a line from the terminal in place of this one: not here) */
      case 'ro':G.Roman=true;return;
      case 'rt':Nr=0;close();return;
      case 'sk':G.NNp+=number();return;
      case 'sp':brk();if(G.Nl===0)spacing();newline(Math.min(number(),G.LinesLeft));need(2);return;
      case 'sr':setRef();return;
      case 'ss':brk();G.Ms=1;need(2);return;
      case 'tr':for(var t=Nrx;t<Nr;t+=2)G.Conv[Raw.charAt(t)]=Raw.charAt(t+1)||' ';return;
      case 'ts':if(number()===0)readline();return;
      case 'ty':checkRef();typeout(Raw.slice(Nrx));return;
      case 'un':brk();G.Un=Nrx>=Nr?0:G.In-number();if(G.Un<0)G.Un=0;return;
      case 'ur':if(Nrx<Nr){Raw=useRef(Raw.slice(Nrx));Nr=Raw.length;G.again=true}return;
      case 'wt':return;
    }
    if(Raw.charAt(1)==='*'||Raw.charAt(1)==='~')return;
    report('Unknown control request');
  }
  function skipToLabel(fwd){
    var want='.la'+Raw.slice(3);
    if(!fwd){input.i=0;inputLines=0}
    while(readline()){if(Raw===want)return;if(++guard>200000)return} /* the lines read again count against the run's limit: a .gb back to a label loops otherwise */
    Nr=0;report('Target label not found');
  }
  function insertFile(){
    var m=Raw.slice(Nrx).match(/^\S+/);
    if(!m){report('Missing file name');return}
    Nrx+=m[0].length;while(Raw.charAt(Nrx)===' ')Nrx++;
    var nm=m[0].replace(/\.runoff$/,'')+'.runoff',r=M.path(nm.charAt(0)==='>'||nm.charAt(0)==='<'?nm:M.mp(seg.dir)+'>'+nm);
    if(r.err||!r.n||r.n.type==='d'||!M.can(r.n,'r')){report('Unable to open input file');return}
    if(stack.length>=30){report('Input files nested too deeply');return}
    if(Nrx<Nr)G.Parameter=Raw.slice(Nrx);
    open(r.n,m[0].replace(/^.*[<>]/,'').replace(/\.runoff$/,''));
  }
  function setRef(){ /* .sr name value: a number, or a "string" */
    var m=Raw.slice(Nrx).match(/^(\S+)\s*(.*)$/);
    if(!m)return;
    var v=m[2],sm=v.match(/^"((?:[^"]|"")*)"$/);
    if(sm)G.Syms[m[1]]=sm[1].replace(/""/g,'"');
    else{Nrx=Nrx+m[0].length-m[2].length;G.Syms[m[1]]=v?readExp():0}
  }
  function typeout(s){if(file)M.out(s);else out.push({ty:s})} /* .ty: on error_output, in its place among the lines */

  /* ---------- the run: SetSwitches, then the input a line at a time ---------- */
  G.Print=o.from<=o.start&&o.start<=o.to;G.Np=o.start;G.NNp=G.Np+1;G.OddPage=G.Np%2!==0;
  G.Ad=true;G.Ce=0;G.Eq=0;G.Fl=0;G.Flp=false;G.Fi=!o.noFill;G.Foot=1;G.FootList=[];G.Footbuf='';G.Fr=true;G.Ft=false;G.Fth=null;
  G.In=0;G.Un=0;G.LIno=o.noControl?BIG:0;G.Ll=LL_;G.Mp=1;G.Ms=1;G.Nl=0;G.PadLeft=false;G.Pi=0;G.Roman=false;G.Spec='%';
  G.Oh=[];G.Eh=[];G.Of=[];G.Ef=[];G.Syms={};G.Conv={};G.Parameter=o.param;G.InputFileName=seg.name;
  G.NoPaging=o.npgn;
  if(G.NoPaging){G.Pl=BIG;G.Ma1=G.Ma2=G.Ma3=G.Ma4=0}else{G.Pl=PL_;G.Ma1=MA1_;G.Ma2=MA2_;G.Ma3=MA3_;G.Ma4=MA4_}
  G.Waitsw=o.wait||o.stop;
  setLinesLeft();
  open(seg.n,seg.name);
  var guard=0;
  while(nout<=OUTMAX&&readline()){
    if(++guard>200000)break;
    do{
      G.again=false;
      if(G.LIno===0&&Raw.charAt(0)==='.')control();
      else{text();if(!o.noControl&&G.LIno>0)G.LIno--}
    }while(G.again&&++guard<=200000); /* a .ur whose expansion is itself counts against the same limit */
    Nr=0;
  }
  if(G.Ft)footEnd();
  brk();
  do{eject()}while(G.Fl!==0);
  if(cur)out.push(cur);
  /* the pages for the terminal: split where -stop waits */
  var lines=[];
  out.forEach(function(l){if(typeof l==='object')lines.push(l.ty);else lines.push(l)});
  if(file)return {lines:lines.map(function(l){return l.replace(/\f$/,'\f')})};
  var P0=[{lines:[],wait:o.wait||o.stop}],per=G.NoPaging?BIG:G.Pl;
  lines.forEach(function(l,i){
    if(o.stop&&i>0&&i%per===0)P0.push({lines:[],wait:true});
    P0[P0.length-1].lines.push(l);
  });
  return {pages:P0};
}
});
