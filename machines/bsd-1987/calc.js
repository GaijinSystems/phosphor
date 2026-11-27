/* PHOSPHOR-9 terminal: machine "bsd-1987", bc and dc, loaded the first time either runs (later.js).
   Copyright (C) 2026 Gaijin Systems. GNU AGPL v3 or later; see LICENSE. The program logic follows the 4.3BSD sources
   (usr.bin/dc/dc.c and dc.h, usr.bin/bc.y and usr.lib/lib.b), copyright the Regents of the University of California;
   dc, bc and lib.b came to 4.3BSD from AT&T's UNIX, under Caldera's licence for Ancient UNIX (its text is in man.js).

   dc keeps its numbers as 4.3BSD's does: base-100 digits, lowest first, in signed chars, a negative number in 100's
   complement (its top digit -1), and its scale in one more char after them; so its answers, its rounding and its
   oddities are the real one's. bc is its yacc parser, run on the tables 4.3BSD's yacc makes from bc.y, and it hands
   the dc code it writes to dc through a pipe, as bc.y's main() does. */
(function(P){
'use strict';
var EOF=-1,NEED=-2,INTR={},EXIT={},ABORT={},SEGV={},BUS={};
function sc(c){return c<<24>>24} /* a C char */
function idiv(a,b){return Math.trunc(a/b)}
/* ---------- input: a file's bytes, the terminal (a line as it is typed; ^D gives one EOF) or a pipe ---------- */
function stream(s,end){return {s:s||'',i:0,back:[],end:end!==false,eof:false}}
function getc(f){
  if(!f)return EOF;
  if(f.back.length)return f.back.pop();
  if(f.i<f.s.length)return f.s.charCodeAt(f.i++)&255;
  if(f.end)return EOF;
  if(f.eof){f.eof=false;return EOF}
  return NEED;
}
function ungetc(c,f){if(f&&c!==EOF)f.back.push(c&255)}

/* ---------- dc: usr.bin/dc/dc.c. pr(text) is its standard output, I its standard input, file the file named ---------- */
function DC(pr,I,file){
  var ARRAYST=161,MAXIND=2048,STKSZ=100,RDSKSZ=100,NL=1,NG=2,NE=3;
  function B(){return {a:[],rd:0,wt:0}} /* salloc */
  function len(p){return p.wt}
  function rew(p){p.rd=0}
  function create(p){p.rd=p.wt=0}
  function fsfile(p){p.rd=p.wt}
  function trunc(p){p.wt=p.rd}
  function sfeof(p){return p.rd===p.wt}
  function sfbeg(p){return p.rd===0}
  function sgetc(p){return p.rd===p.wt?EOF:p.a[p.rd++]|0}
  function slookc(p){return p.rd===p.wt?EOF:p.a[p.rd]|0}
  function sbackc(p){return p.rd===0?EOF:p.a[--p.rd]|0}
  function sputc(p,c){p.a[p.wt++]=sc(c)}
  function salterc(p,c){p.a[p.rd++]=sc(c);if(p.rd>p.wt)p.wt=p.rd}
  function sunputc(p){p.rd=--p.wt;return p.a[p.wt]|0}
  function sungetc(p,c){p.a[--p.rd]=sc(c)}
  function copy(p){var q={a:p.a.slice(0,p.wt),rd:0,wt:p.wt};if(p.w)q.w=p.w.slice();return q}
  function seekc(p,n){for(var i=p.wt;i<n;i++)if(p.a[i]===undefined)p.a[i]=0;p.rd=n;if(n>p.wt)p.wt=n}
  function num(){var p=B();for(var i=0;i<arguments.length;i++)sputc(p,arguments[i]);return p}
  var stack=[],stkerr=0,R=[null],rp=0,curfile=file||I,stable=[],sfree=256,k=0,savk=0,skd=0,skr=0,rem=null,irem=null,arg1,arg2,neg;
  var scalptr=num(0),basptr=num(10),tenptr=num(10),inbas=num(10),sqtemp=num(2),chptr=B(),strptr=B(),divxyz=B();
  var obase=10,log10=log2(10),logo=0,ll=70,fw=1,fw1=0,count=0,outdit=hexot,ticks=0;
  function OUTC(x){pr(typeof x==='number'?String.fromCharCode(x&255):x);if(--count===0){pr('\\\n');count=ll}}
  function TEST2(){if((count-=2)<=0){pr('\\\n');count=ll}}
  function empty(){pr('stack empty\n')}
  function pushp(p){if(stack.length===STKSZ){pr('out of stack space\n');return}stkerr=0;stack.push(p)}
  function pop(){if(!stack.length){stkerr=1;return null}return stack.pop()}
  function log2(n){if(n===0)return 0;var i=31;if(n<0)return i;while((n=n<<1)>0)i--;return --i}
  function* RC(){var c;while((c=readc())===NEED)if((yield 'in')===P.INT)throw INTR;return c} /* readc, waiting for a line */
  function readc(){
    for(;;){
      if(rp!==0&&R[rp]){if(!sfeof(R[rp]))return sgetc(R[rp]);rp--;continue}
      var c=getc(curfile);
      if(c!==EOF)return c;
      if(curfile!==I){curfile=I;continue}
      throw EXIT;
    }
  }
  function unreadc(c){c=sc(c);if(rp!==0&&R[rp])sungetc(R[rp],c);else ungetc(c,curfile)}
  function chsign(p){
    var carry=0,ct;rew(p);
    while(!sfeof(p)){ct=sc(100-slookc(p)-carry);carry=1;if(ct>=100){ct-=100;carry=0}salterc(p,ct)}
    if(carry!==0){sputc(p,-1);fsfile(p);sbackc(p);ct=sbackc(p);if(ct===99){trunc(p);sputc(p,-1)}}
    else{fsfile(p);ct=sbackc(p);if(ct===0)trunc(p)}
  }
  function add(a1,a2){
    var size=Math.max(len(a1),len(a2)),p=B(),carry=0,n,c,n1,n2;rew(a1);rew(a2);
    while(--size>=0){
      n1=sfeof(a1)?0:sgetc(a1);n2=sfeof(a2)?0:sgetc(a2);n=n1+n2+carry;
      if(n>=100){carry=1;n-=100}else if(n<0){carry=-1;n+=100}else carry=0;
      sputc(p,n);
    }
    if(carry!==0)sputc(p,carry);
    fsfile(p);
    if(!sfbeg(p)){while(!sfbeg(p)&&(c=sbackc(p))===0);if(c!==0)salterc(p,c);trunc(p)}
    fsfile(p);
    if(!sfbeg(p)&&sbackc(p)===-1){while((c=sbackc(p))===99);sgetc(p);salterc(p,-1);trunc(p)}
    return p;
  }
  function mult(p,q){
    var mp=p,mq=q,sign=0,offset=0,carry,cq,cp,mt,mcr,mr=B(),i;
    fsfile(p);if(!sfbeg(p)&&sbackc(p)<0){mp=copy(p);chsign(mp);sign=~sign}
    fsfile(q);if(!sfbeg(q)&&sbackc(q)<0){mq=copy(q);chsign(mq);sign=~sign}
    for(i=0;i<=len(mp)+len(mq);i++)mr.a[i]=0;
    rew(mq);
    while(!sfeof(mq)){
      cq=sgetc(mq);rew(mp);rew(mr);mr.rd+=offset;carry=0;
      while(!sfeof(mp)){cp=sgetc(mp);mcr=sfeof(mr)?0:slookc(mr);mt=cp*cq+carry+mcr;carry=idiv(mt,100);salterc(mr,mt%100)}
      offset++;
      if(carry!==0){mcr=sfeof(mr)?0:slookc(mr);salterc(mr,mcr+carry)}
    }
    if(sign<0)chsign(mr);
    return mr;
  }
  function div(ddivd,ddivr){
    var divsign=0,remsign=0,offset,divcarry=0,carry,dig=0,magic,d,dd,c,td,cc,p=B(),divd,divr;
    rem=null;
    if(len(ddivr)===0){pushp(ddivr);pr('divide by 0\n');return p}
    divr=ddivr;fsfile(divr);
    if(sbackc(divr)===-1){divr=copy(ddivr);chsign(divr);divsign=~divsign}
    divd=copy(ddivd);fsfile(divd);
    if(!sfbeg(divd)&&sbackc(divd)===-1){chsign(divd);divsign=~divsign;remsign=~remsign}
    offset=len(divd)-len(divr);
    if(offset>=0){
      seekc(p,offset+1);sputc(divd,0);magic=0;fsfile(divr);c=sbackc(divr);if(c<10)magic++;
      c=c*100+(sfbeg(divr)?0:sbackc(divr));
      if(magic>0){c=(c*100+(sfbeg(divr)?0:sbackc(divr)))*2;c=idiv(c,25)}
      while(offset>=0){
        fsfile(divd);td=sbackc(divd)*100;dd=sfbeg(divd)?0:sbackc(divd);td=(td+dd)*100;dd=sfbeg(divd)?0:sbackc(divd);td=td+dd;
        cc=c;if(offset===0)td+=1;else cc+=1;
        if(magic!==0)td=td<<3;
        dig=idiv(td,cc);rew(divr);rew(divxyz);carry=0;
        while(!sfeof(divr)){d=sgetc(divr)*dig+carry;carry=idiv(d,100);salterc(divxyz,d%100)}
        salterc(divxyz,carry);rew(divxyz);seekc(divd,offset);carry=0;
        while(!sfeof(divd)){d=slookc(divd);d=d-(sfeof(divxyz)?0:sgetc(divxyz))-carry;carry=0;if(d<0){d+=100;carry=1}salterc(divd,d)}
        divcarry=carry;sbackc(p);salterc(p,dig);sbackc(p);
        if(--offset>=0)divd.wt--;
      }
      if(divcarry!==0){salterc(p,dig-1);salterc(divd,-1);divd=add(divr,divd)}
      rew(p);divcarry=0;
      while(!sfeof(p)){d=slookc(p)+divcarry;divcarry=0;if(d>=100){d-=100;divcarry=1}salterc(p,d)}
      if(divcarry!==0)salterc(p,divcarry);
      fsfile(p);while(!sfbeg(p)){if(sbackc(p)===0)trunc(p);else break}
      if(divsign<0)chsign(p);
      fsfile(divd);while(!sfbeg(divd)){if(sbackc(divd)===0)trunc(divd);else break}
    }
    if(remsign<0)chsign(divd);
    rem=divd;return p;
  }
  function dscale(){
    var dr=pop();if(stkerr){empty();return 1}
    var dd=pop();if(stkerr){empty();pushp(dr);return 1}
    fsfile(dd);skd=sunputc(dd);fsfile(dr);skr=sunputc(dr);
    if(sfbeg(dr)||sbackc(dr)===0){sputc(dr,skr);pushp(dr);pr('divide by 0\n');return 1}
    var c=k-skd+skr;
    if(c<0)arg1=removr(dd,-c);else{arg1=add0(dd,c);irem=null}
    arg2=dr;savk=sc(k);return 0;
  }
  function divide(){if(dscale()===0)binop('/')}
  function removr(p,n){
    var q=B(),r=B(),s;rew(p);
    while(n>1){sputc(q,sgetc(p));n-=2}
    while(!sfeof(p))sputc(r,sgetc(p));
    if(n===1){s=div(r,tenptr);rew(rem);if(!sfeof(rem))sputc(q,sgetc(rem));irem=q;return s}
    irem=q;return r;
  }
  function sqrt(p){
    var n=len(p),c,nn,r=B(),q,s,t,i;
    fsfile(p);c=sbackc(p);
    if((n&1)!==1)c=c*100+(sfbeg(p)?0:sbackc(p));
    n=(n+1)>>1;for(i=0;i<n;i++)r.a[i]=0;seekc(r,n);
    nn=1;while((c-=nn)>=0)nn+=2;
    c=(nn+1)>>1;fsfile(r);sbackc(r);
    if(c>=100){c-=100;salterc(r,c);sputc(r,1)}else salterc(r,c);
    for(;;){
      q=div(p,r);s=add(q,r);q=div(s,sqtemp);s=copy(r);chsign(s);t=add(s,q);
      fsfile(t);nn=sfbeg(t)?0:sbackc(t);
      if(nn>=0)return r;
      r=q;
    }
  }
  function exp(base,ex){
    var r=num(1),p=copy(base),e=copy(ex),temp=0,c;
    fsfile(e);
    if(sfbeg(e))return r;
    if(sbackc(e)<0){temp++;chsign(e)}
    while(len(e)!==0){e=div(e,sqtemp);if(len(rem)!==0)r=mult(p,r);p=mult(p,copy(p))}
    if(temp!==0){
      if((c=len(base))===0)return r;
      if(c>1)create(r);
      else{rew(base);if((c=sgetc(base))<=1){create(r);sputc(r,c)}else create(r)}
    }
    return r;
  }
  function add0(p,ct){
    var q=B();while(ct>1){sputc(q,0);ct-=2}
    rew(p);while(!sfeof(p))sputc(q,sgetc(p));
    return ct===1?mult(tenptr,q):q;
  }
  function removc(p,n){
    var q=B();rew(p);while(n>1){sgetc(p);n-=2}
    while(!sfeof(p))sputc(q,sgetc(p));
    return n===1?div(q,tenptr):q;
  }
  function scalint(p){var n=sunputc(p);return removc(p,n)}
  function scale(p,n){var t=add0(p,n),s=exp(inbas,num(n)),q=div(t,s);sputc(q,n);return q}
  function eqk(){
    var p=pop();if(stkerr){empty();return 1}
    var q=pop();if(stkerr){empty();pushp(p);return 1}
    var skp=sunputc(p),skq=sunputc(q);
    if(skp===skq){arg1=p;arg2=q;savk=sc(skp);return 0}
    if(skp<skq){savk=sc(skq);p=add0(p,skq-skp)}
    else{savk=sc(skp);q=add0(q,skp-skq)}
    arg1=p;arg2=q;return 0;
  }
  function binop(c){var r=c==='+'?add(arg1,arg2):c==='*'?mult(arg1,arg2):div(arg1,arg2);sputc(r,savk);pushp(r)}
  function subt(){
    arg1=pop();if(stkerr){empty();return 1}
    savk=sc(sunputc(arg1));chsign(arg1);sputc(arg1,savk);pushp(arg1);
    if(eqk()!==0)return 1;
    binop('+');return 0;
  }
  function* readin(){
    var dp=0,dpct=0,p=B(),c;
    for(;;){
      c=yield* RC();
      if(c===46){ /* a second point: put back and read again for ever. An interrupt comes between the getc and the ungetc, as a rule,
                     and takes the point with it */
        if(dp!==0)for(;;)if((yield 'hang')===P.INT)throw INTR;
        dp++;continue;
      }
      if(c===92){yield* RC();continue}
      if(c>=65&&c<=70)c=c-55;else if(c>=48&&c<=57)c-=48;else break;
      if(dp!==0){if(dpct>=99)continue;dpct++}
      create(chptr);if(c!==0)sputc(chptr,c);
      p=add(chptr,mult(p,inbas));
    }
    unreadc(c);
    if(dp===0){sputc(p,0);return p}
    return scale(p,dpct);
  }
  /* registers: each a stack of values (S and L) from a table of 256 entries. An array's value has w, its words: pointers
     to values, or null. A register that : took with the stack then empty holds null, the 0 pointer dc.c leaves in its val:
     l and : read through it (Segmentation fault), s and L release or push it (Bus error), ; gives a null word */
  function top(c){var s=stable[c];return s&&s.length?s:null}
  function take(c){if(--sfree===0){sfree++;pr('symbol table overflow\n');return false}(stable[c]=stable[c]||[]).push(null);return true}
  function* load(){
    var c=(yield* RC())&255,s=top(c),p;
    if(!s){pushp(num(0));return}
    p=s[s.length-1];
    if(!p||p.bad)throw SEGV;
    if(c>=ARRAYST&&p.w){var q=copy(p);q.w=p.w.map(function(e){return e?copy(e):null});pushp(q)}else pushp(copy(p));
  }
  function* cond(c){
    if(subt()!==0)return 1;
    var p=pop(),cc;sunputc(p);
    if(len(p)===0){if(c===60||c===62||c===NE){yield* RC();return 0}yield* load();return 1}
    if(c===61){yield* RC();return 0}
    if(c===NE){yield* load();return 1}
    fsfile(p);cc=sbackc(p);
    if((cc<0&&(c===60||c===NG))||(cc>0&&(c===62||c===NL))){yield* RC();return 0}
    yield* load();return 1;
  }
  function* command(){ /* !: a comparison, or a line for sh -c */
    var c=yield* RC(),line;
    if(c===60)return yield* cond(NL);
    if(c===62)return yield* cond(NG);
    if(c===61)return yield* cond(NE);
    line=String.fromCharCode(c&255);
    while((c=yield* RC())!==10)line+=String.fromCharCode(c&255);
    yield {sh:line};
    pr('!\n');return 0;
  }
  function execute(){
    var p=pop();if(stkerr){empty();return}
    if(rp!==0&&R[rp]){if(!sfeof(R[rp]))rp++} /* a macro at its end gives its place to the next */
    else rp++;
    if(rp>=RDSKSZ)throw SEGV; /* readstk[RDSKSZ] is past its end, where readptr itself is */
    R[rp]=p;rew(p);
  }
  function print(h){
    var sc0,p,q,dec,dig,dout,ct,s;
    if(h.w)h=h.w.length?num(0,0,0,0):B(); /* an array: its first pointer's bytes */
    rew(h);
    while(!sfeof(h))if(sgetc(h)>99){rew(h);s='';while(!sfeof(h))s+=String.fromCharCode(sgetc(h)&255);pr(s+'\n');return}
    fsfile(h);sc0=sbackc(h);
    if(sfbeg(h)){pr('0\n');return}
    count=ll;p=copy(h);sunputc(p);fsfile(p);
    if(sbackc(p)<0){chsign(p);OUTC('-')}
    if(obase===0||obase===-1){oneot(p,sc0,'d');return}
    if(obase===1){oneot(p,sc0,'1');return}
    if(obase===10){tenot(p,sc0);return}
    create(strptr);dig=log10*sc0;dout=idiv(idiv(dig,10)+dig,logo);
    dec=getdec(p,sc0);p=removc(p,sc0);
    while(len(p)!==0){p=div(p,basptr);outdit(rem,0)}
    fsfile(strptr);while(!sfbeg(strptr))OUTC(sbackc(strptr));
    if(sc0===0){pr('\n');return}
    create(strptr);OUTC('.');ct=0;
    do{q=mult(basptr,dec);dec=getdec(q,sc0);outdit(removc(q,sc0),1)}while(++ct<dout);
    rew(strptr);while(!sfeof(strptr))OUTC(sgetc(strptr));
    pr('\n');
  }
  function getdec(p,sc0){
    var q=B(),t,s,cc;rew(p);
    if(len(p)*2<sc0)return copy(p);
    while(sc0>=1){sputc(q,sgetc(p));sc0-=2}
    if(sc0!==0){t=mult(q,tenptr);s=B();cc=len(q);rew(t);while(cc-->0)sputc(s,sgetc(t));sputc(s,0);return div(s,tenptr)}
    return q;
  }
  function tenot(p,sc0){
    var c,f=0;fsfile(p);
    while(!sfbeg(p)&&(p.rd-1)*2>=sc0){c=sbackc(p);pr(c<10&&f===1?'0'+c:String(c));f=1;TEST2()}
    if(sc0===0){pr('\n');return}
    if(p.rd*2>sc0){c=sbackc(p);pr(idiv(c,10)+'.');TEST2();OUTC(c%10+48);sc0--}
    else OUTC('.');
    while(sc0>p.rd*2){OUTC('0');sc0--}
    while(sc0>1){c=sbackc(p);pr(c<10?'0'+c:String(c));sc0-=2;TEST2()}
    if(sc0===1)OUTC(idiv(sbackc(p),10)+48);
    pr('\n');
  }
  function oneot(p,sc0,ch){var q=removc(p,sc0),m=num(-1);while(len(q)>0){q=add(m,q);OUTC(ch)}pr('\n')}
  function hexot(p){
    rew(p);if(sfeof(p)){sputc(strptr,48);return}
    var c=sgetc(p);
    if(c>=16){pr('hex digit > 16');return}
    sputc(strptr,c<10?c+48:c-10+65);
  }
  function bigot(p,flg){ /* a digit of a base above 16: in decimal, as wide as the base's biggest, a space before it */
    var t,l,ng=0;
    if(flg===1)t=B();else{t=strptr;l=len(strptr)+fw-1}
    if(len(p)!==0){
      fsfile(p);if(sbackc(p)<0){ng=1;chsign(p)}
      while(len(p)!==0){p=div(p,tenptr);rew(rem);sputc(t,sfeof(rem)?48:sgetc(rem)+48)}
    }
    if(flg===1){
      l=fw1-len(t);if(ng!==0){l--;sputc(strptr,45)}
      fsfile(t);while(l-->0)sputc(strptr,48);
      while(!sfbeg(t))sputc(strptr,sbackc(t));
    }else{
      l-=len(strptr);while(l-->0)sputc(strptr,48);
      if(ng!==0){sunputc(strptr);sputc(strptr,45)}
    }
    sputc(strptr,32);
  }
  function index(p){ /* the index of : and ;, or -1 after its error */
    var q=scalint(p),c=0;fsfile(q);
    if(!sfbeg(q)&&(c=sbackc(q))<0){pr('neg index\n');return -1}
    if(len(q)>2){pr('index too big\n');return -1}
    if(!sfbeg(q))c=c*100+sbackc(q);
    if(c>=MAXIND){pr('index too big\n');return -1}
    return c;
  }
  function* commnds(){
    var c,p,q,s,n,d,l,sign,sk,sk1,sk2,t,fsave;
    for(;;){
      if(++ticks%4000===0)yield 'tick';
      c=yield* RC();
      if(c>=48&&c<=57||c>=65&&c<=70||c===46){unreadc(c);pushp(yield* readin());continue}
      switch(c){
      case 32:case 10:case 255:case EOF:continue;
      case 89: /* Y: the allocator's dump; where things are in memory is this machine's own */
        p=stack[stack.length-1]||B();
        pr('stk 70220 rd '+(29848+p.rd).toString(8)+' wt '+(29848+p.wt).toString(8)+' beg 70230 last '+(29848+p.a.length).toString(8)+'\n');
        pr(p.a.slice(0,p.wt).map(function(x){return x+' '}).join('')+'\n');
        pr('all '+ticks+' rel '+(ticks-stack.length)+' headmor 1\nnbytes '+(1024+stack.length*8)+'\n');continue;
      case 95:p=yield* readin();savk=sc(sunputc(p));chsign(p);sputc(p,savk);pushp(p);continue;
      case 45:subt();continue;
      case 43:if(eqk()===0)binop('+');continue;
      case 42:
        arg1=pop();if(stkerr){empty();continue}
        arg2=pop();if(stkerr){pushp(arg1);empty();continue}
        sk1=sunputc(arg1);sk2=sunputc(arg2);binop('*');p=pop();sunputc(p);savk=sc(sk1+sk2);
        if(savk>k&&savk>sk1&&savk>sk2){sk=sk1;if(sk<sk2)sk=sk2;if(sk<k)sk=k;p=removc(p,savk-sk);savk=sc(sk)}
        sputc(p,savk);pushp(p);continue;
      case 47:divide();continue;
      case 37:
        if(dscale()!==0)continue;
        binop('/');pop();
        if(irem===null){sputc(rem,skr+k);pushp(rem);continue}
        q=add(add0(rem,skd-(skr+k)),irem);sputc(q,skd);pushp(q);continue;
      case 118:
        p=pop();if(stkerr){empty();continue}
        savk=sc(sunputc(p));
        if(len(p)===0){sputc(p,savk);pushp(p);continue}
        if(sbackc(p)<0){pr('sqrt of neg number\n');continue}
        if(k<savk)n=savk;else{n=k*2-savk;savk=sc(k)}
        q=sqrt(add0(p,n));sputc(q,savk);pushp(q);continue;
      case 94:
        neg=0;arg1=pop();if(stkerr){empty();continue}
        if(sunputc(arg1)!==0){pr('exp not an integer\n');continue}
        arg2=pop();if(stkerr){pushp(arg1);empty();continue}
        if(!sfbeg(arg1)&&sbackc(arg1)<0){neg++;chsign(arg1)}
        if(len(arg1)>=3){pr('exp too big\n');continue}
        savk=sc(sunputc(arg2));p=exp(arg2,arg1);rew(arg1);c=sgetc(arg1);
        if(!sfeof(arg1))c=sgetc(arg1)*100+c;
        d=c*savk;
        if(neg===0){n=k>=savk?k:savk;if(n<d){q=removc(p,d-n);sputc(q,n);pushp(q)}else{sputc(p,d);pushp(p)};continue}
        sputc(p,d);pushp(num(1,0));pushp(p);divide();continue; /* 1 over it */
      case 122:
        p=B();n=stack.length;if(n>=100){sputc(p,idiv(n,100));n%=100}
        sputc(p,n);sputc(p,0);pushp(p);continue;
      case 90:
        p=pop();if(stkerr){empty();continue}
        n=(len(p)-1)<<1;fsfile(p);sbackc(p);
        if(!sfbeg(p)){
          if((c=sbackc(p))<0){n-=2;if(sfbeg(p))n+=1;else{if((c=sbackc(p))===0)n+=1;else if(c>90)n-=1}}
          else if(c<10)n-=1;
        }
        q=B();if(n>=100){sputc(q,n%100);n=idiv(n,100)}
        sputc(q,n);sputc(q,0);pushp(q);continue;
      case 105:p=pop();if(stkerr){empty();continue}inbas=scalint(p);continue;
      case 73:p=copy(inbas);sputc(p,0);pushp(p);continue;
      case 111:
        p=pop();if(stkerr){empty();continue}
        p=scalint(p);sign=0;n=len(p);q=copy(p);fsfile(q);l=c=sbackc(q);
        if(n!==1){
          if(c<0){sign=1;chsign(q);n=len(q);fsfile(q);l=c=sbackc(q)}
          if(n!==1)while(!sfbeg(q))l=l*100+sbackc(q);
        }
        logo=log2(l);obase=sign===1?-l:l;basptr=p;outdit=bigot;
        if(n===1&&sign===0&&c<=16){outdit=hexot;fw=1;fw1=0;ll=70;continue}
        t=add(num(-1),q);n=sign+len(t)*2;fsfile(t);if(sbackc(t)>9)n++;
        fw=n;fw1=n-1;ll=70;if(fw<ll)ll=idiv(70,fw)*fw;continue;
      case 79:p=copy(basptr);sputc(p,0);pushp(p);continue;
      case 91:
        n=0;p=B();
        for(;;){if((c=yield* RC())===93){if(n===0)break;n--}sputc(p,c);if(c===91)n++}
        pushp(p);continue;
      case 107:
        p=pop();if(stkerr){empty();continue}
        p=scalint(p);if(len(p)>1){pr('scale too big\n');continue}
        rew(p);k=sfeof(p)?0:sgetc(p);scalptr=p;continue;
      case 75:p=copy(scalptr);sputc(p,0);pushp(p);continue;
      case 88:
        p=pop();if(stkerr){empty();continue}
        fsfile(p);pushp(num(sbackc(p),0));continue;
      case 81:
        p=pop();if(stkerr){empty();continue}
        if(len(p)>2){pr('Q?\n');continue}
        rew(p);if((c=sgetc(p))<0){pr('neg Q\n');continue}
        while(c-->0){if(rp===0){pr('readstk?\n');continue}rp--} /* the error's continue is this loop's */
        continue;
      case 113:if(rp<=1)throw EXIT;rp-=2;continue;
      case 102:if(!stack.length)pr('empty stack\n');else for(n=stack.length-1;n>=0;n--)print(stack[n]);continue;
      case 112:if(!stack.length)pr('empty stack\n');else print(stack[stack.length-1]);continue;
      case 80:
        p=pop();if(stkerr){empty();continue}
        s='';for(n=0;n<p.wt&&p.a[n];n++)s+=String.fromCharCode(p.a[n]&255);pr(s);continue;
      case 100:if(!stack.length){pr('empty stack\n');continue}pushp(copy(stack[stack.length-1]));continue;
      case 99:while(stkerr===0)pop();continue;
      case 83:
        if(!stack.length){pr('save: args\n');continue}
        c=(yield* RC())&255;if(!take(c))continue;
        p=pop();
        if(c>=ARRAYST&&!p.w)p={a:[],rd:0,wt:0,w:[null]}; /* auto: a number's four bytes as the array's one pointer */
        else if(c>=ARRAYST&&p.w.length){ /* an array (bc's array argument): copy(p,PTRSZ) keeps its length and three more chars go after it.
          Past one pointer they go past what it allocated, the next allocation finds the heap broken, and dc aborts, as it did
          running bc's h(a[]); with one, its length is no longer whole pointers, and the first look through them crashes */
          if(p.w.length>1){pr('out of space: redef\nall 49 rel 29 headmor 1\nnbytes -41897\nstk 100460 rd 76200 wt 76202 beg 76200 last 76202\n1 0 \n');throw ABORT}
          p.bad=true;
        }
        stable[c][stable[c].length-1]=p;continue;
      case 115:
        if(!stack.length){pr('save:args\n');continue}
        c=(yield* RC())&255;
        if(top(c)&&!top(c)[top(c).length-1])throw BUS;
        if(top(c)&&top(c)[top(c).length-1].bad)throw SEGV;
        if(!top(c)&&!take(c))continue;
        stable[c][stable[c].length-1]=pop();continue;
      case 108:yield* load();continue;
      case 76:
        c=(yield* RC())&255;
        if(!top(c)){pr('L?\n');continue}
        if(!top(c)[top(c).length-1])throw BUS;
        if(top(c)[top(c).length-1].bad)throw SEGV;
        sfree++;pushp(stable[c].pop());continue;
      case 58:
        p=pop();if(stkerr){empty();continue}
        if((c=index(p))<0)continue;
        n=(yield* RC())&255;
        if(!top(n)){if(!take(n))continue;p={a:[],rd:0,wt:0,w:[]}}
        else{p=stable[n][stable[n].length-1];if(!p)throw SEGV;if(!p.w)p={a:[],rd:0,wt:0,w:[]}}
        s=pop();if(stkerr){empty();continue}
        while(p.w.length<c)p.w.push(null);
        p.w[c]=s;stable[n][stable[n].length-1]=p;continue;
      case 59:
        p=pop();if(stkerr){empty();continue}
        if((c=index(p))<0)continue;
        n=(yield* RC())&255;
        if(top(n)){p=stable[n][stable[n].length-1];if(p&&p.w&&c<p.w.length&&p.w[c]){pushp(copy(p.w[c]));continue}}
        pushp(num(0,0,0,0));continue; /* a null pointer's four bytes */
      case 120:execute();continue;
      case 63:
        if(++rp>=RDSKSZ)throw SEGV;
        R[rp]=null;fsave=curfile;curfile=I;
        while((c=yield* RC())===33)yield* command();
        p=num(c);
        while((c=yield* RC())!==10){sputc(p,c);if(c===92)sputc(p,yield* RC())}
        curfile=fsave;R[rp]=p;continue;
      case 33:if((yield* command())===1)execute();continue;
      case 60:case 62:case 61:if((yield* cond(c))===1)execute();continue;
      default:pr((c>>>0).toString(8)+' is unimplemented\n');
      }
    }
  }
  return (function*(){for(;;){try{yield* commnds()}catch(e){if(e!==INTR)throw e;rp=0;R=[null];curfile=I}}})(); /* onintr: the macros dropped, the terminal read again */
}

/* ---------- bc: usr.bin/bc.y. Its yacc tables, as 4.3BSD's yacc (usr.bin/yacc) makes them from bc.y ---------- */
var YY=(function(t){var o={};for(var n in t)o[n]=t[n].split(',').map(Number);return o})({
yyexca:'-1,1,0,-1,59,7,10,7,-2,0',
yyact:'26,92,31,98,38,20,142,88,77,76,84,43,126,71,129,33,41,39,113,40,34,42,150,27,90,91,89,86,87,85,44,34,23,26,164,152,165,43,20,144,'
  +'143,210,41,39,43,40,101,42,43,41,39,131,40,41,42,31,27,93,42,208,34,162,34,193,127,160,26,37,44,35,154,20,99,155,132,100,128,97,'
  +'96,94,35,57,30,12,111,73,18,26,31,27,17,214,20,184,44,36,222,3,1,0,203,44,74,75,0,44,0,26,117,35,27,35,20,0,0,0,12,0,0,18,0,31,0,'
  +'0,0,145,0,26,112,0,27,43,20,0,0,213,41,39,0,40,191,42,31,161,0,72,125,2,26,12,27,0,18,20,0,0,50,0,0,0,0,0,31,185,0,0,32,0,151,0,'
  +'62,27,0,83,190,192,0,134,0,0,0,0,31,0,0,26,0,202,44,0,20,136,0,83,0,0,50,0,204,0,0,0,0,31,43,0,0,156,27,41,39,0,40,83,42,0,14,134,'
  +'6,32,28,25,15,13,0,16,29,221,0,50,21,22,8,7,83,10,11,9,163,0,31,166,168,167,205,24,5,133,0,14,45,6,32,28,25,15,13,0,16,29,62,44,0,'
  +'21,22,8,7,19,10,11,9,83,159,215,217,211,0,0,24,5,46,58,14,223,6,32,28,25,15,13,224,16,29,0,0,186,21,22,8,7,0,10,11,9,0,79,32,28,'
  +'25,140,0,24,5,0,0,138,0,21,22,0,0,0,81,82,80,79,32,28,25,67,0,0,24,0,0,63,0,21,22,209,0,0,81,82,80,115,32,28,25,0,0,0,24,0,216,0,'
  +'218,21,22,0,0,0,81,82,80,0,79,32,28,25,0,0,24,0,0,0,0,0,21,22,0,0,0,81,82,80,48,49,0,0,0,0,0,24,51,52,53,54,55,56,60,61,0,115,32,'
  +'28,25,0,51,52,53,54,55,56,0,21,22,0,0,0,81,82,80,43,0,0,48,49,41,39,24,40,0,42,51,52,53,54,55,56,135,0,0,0,0,0,0,47,0,0,59,64,68,'
  +'0,0,0,0,0,0,48,49,0,0,0,0,0,0,51,52,53,54,55,56,0,0,0,0,0,0,201,44,0,0,0,188,189,0,0,0,0,60,61,51,52,53,54,55,56,51,52,53,54,55,'
  +'56,188,189,0,0,0,0,0,0,51,52,53,54,55,56,69,70,0,137,139,141,65,66,51,52,53,54,55,56,51,52,53,54,55,56,69,70,4,0,0,0,65,66,51,52,'
  +'53,54,55,56,51,52,53,54,55,56,0,0,0,78,0,0,0,0,0,95,43,0,0,0,0,41,39,0,40,0,42,0,102,103,104,105,106,107,108,109,110,0,183,114,0,'
  +'0,187,0,0,0,116,118,119,0,0,120,121,122,0,43,123,124,0,182,41,39,43,40,130,42,181,41,39,0,40,0,42,44,43,0,0,0,158,41,39,0,40,146,'
  +'42,148,149,0,0,43,212,0,0,157,41,39,0,40,0,42,0,0,0,43,0,0,0,0,41,39,0,40,44,42,0,0,0,130,0,44,169,0,170,171,172,173,174,175,176,'
  +'177,178,44,179,180,0,0,0,0,0,0,0,0,0,0,114,170,44,0,0,130,0,194,195,196,197,198,199,200,43,153,44,0,147,41,39,0,40,0,42,0,0,0,0,0,'
  +'0,206,207,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,219,220,0,0,0,0,0,0,0,0,0,0,0,0,0,44',
yypact:'-1000,-7,50,-254,167,-1000,189,-1000,41,220,274,268,26,-1000,-1000,-1000,-1000,-1000,-249,-250,108,-248,-251,-284,-93,39,108,'
  +'-1000,38,37,-256,-1000,-1000,-1000,-1000,-1000,31,-1000,-45,108,108,108,108,108,108,108,108,108,-1000,-1000,87,-1000,-1000,-1000,'
  +'-1000,-1000,-1000,67,108,108,-1000,-1000,108,108,108,-1000,-1000,108,108,-1000,-1000,21,-1000,-1000,36,108,-10,34,-1000,156,130,'
  +'254,248,-252,-51,-1000,-1000,-1000,-52,-1000,-1000,-1000,-93,-1000,108,673,108,108,-1000,-101,-254,-58,11,11,-64,-64,-64,-64,167,'
  +'618,167,29,-1000,-1000,167,116,604,-1000,167,167,589,167,167,167,167,-1000,26,25,108,2,-26,108,-1000,108,108,108,108,108,108,108,'
  +'108,108,-1000,108,108,-1000,577,-1000,570,531,50,-1000,-1000,234,-1000,145,47,-1000,-1000,-1000,108,22,108,108,108,108,108,108,'
  +'108,167,386,167,167,167,167,167,167,167,167,94,7,-1000,-1000,-1000,-40,-1000,108,108,-1000,-1000,-1000,-1000,18,26,0,167,167,167,'
  +'167,167,167,214,-1000,-1000,10,-254,167,167,26,-1000,26,108,108,-1000,52,-1000,-1000,-1000,-1000,167,167,-1000,-254,-1000,-1000',
yypgo:'0,98,145,12,97,95,93,13,91,540,440,85,64,14,90,84,32,18,82,67',
yyr1:'0,1,1,1,6,6,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,10,10,10,10,10,10,14,12,7,7,3,3,13,13,13,13,13,13,13,9,9,9,9,9,9,9,9,'
  +'9,9,9,9,9,9,9,9,9,9,9,9,9,9,9,9,9,9,9,9,9,9,9,9,9,9,9,9,9,9,9,9,9,9,9,9,9,9,9,9,9,9,9,9,9,9,9,15,15,17,17,16,18,18,18,11,4,5,5,5,'
  +'8,8,19,19',
yyr2:'0,0,3,8,1,4,1,0,1,3,6,3,6,1,4,3,1,3,3,3,3,3,3,3,1,1,7,7,8,4,1,1,1,1,1,1,4,0,1,3,1,1,3,3,3,3,3,3,1,3,3,2,3,3,3,3,4,2,2,2,2,5,5,5,5,'
  +'2,2,2,2,2,2,2,2,2,2,2,2,4,3,1,2,3,2,1,1,3,3,6,6,4,4,3,1,4,2,3,3,3,3,3,3,1,1,1,1,3,1,3,1,1,1,2,0,3,0,1,3,1,3,1,3',
yychk:'-1000,-1,-2,-4,-9,286,258,273,272,277,275,276,123,263,256,262,265,-14,126,274,45,270,271,-16,285,261,40,63,260,266,-18,95,259,-3,'
  +'10,59,-5,-19,258,43,45,42,47,37,94,61,91,-10,270,271,40,278,279,280,281,282,283,40,61,-10,270,271,40,61,-10,270,271,61,-10,270,'
  +'271,-7,-2,-11,-11,-11,258,258,-9,258,277,275,276,126,258,277,275,276,258,277,275,276,285,-16,40,-9,40,40,259,41,44,91,-9,-9,-9,-9,'
  +'-9,-9,-9,-9,-9,-15,41,-17,-9,258,-9,41,-9,-9,-9,-9,-9,-9,-9,125,-3,-12,40,-13,-9,61,40,91,61,-10,61,-10,61,-10,61,-10,258,91,91,'
  +'-16,-9,41,-9,-9,123,-19,93,93,41,44,91,41,41,-2,40,-13,59,264,60,62,267,269,268,-9,-9,-9,-9,-9,-9,-9,-9,-9,-9,-9,-9,41,41,59,-6,'
  +'-3,61,-10,270,271,-17,93,-13,41,-9,-9,-9,-9,-9,-9,-9,93,93,93,-7,284,-9,-9,41,-2,41,61,-10,125,-8,-19,-2,-12,-2,-9,-9,-3,44,-12,'
  +'-19',
yydef:'1,-2,0,114,6,8,84,13,16,101,102,103,7,24,25,112,112,112,0,0,0,0,0,79,83,0,0,92,0,0,108,109,110,2,40,41,0,115,119,0,0,0,0,0,0,0,0,'
  +'0,57,60,0,30,31,32,33,34,35,0,0,0,65,67,0,0,0,69,71,0,0,73,75,0,38,37,0,0,94,0,51,84,101,102,103,0,58,66,70,74,59,68,72,76,82,80,'
  +'0,0,0,0,111,0,0,0,49,50,52,53,54,55,9,0,11,0,78,104,106,84,0,15,17,18,0,19,20,21,22,23,7,0,0,0,48,0,113,0,0,0,0,0,0,0,0,0,94,0,0,'
  +'81,0,91,0,0,0,116,120,56,77,0,0,14,90,39,0,0,0,0,0,0,0,0,0,29,0,85,86,95,96,97,98,99,100,0,0,89,93,36,7,4,0,0,61,63,105,107,0,7,0,'
  +'42,43,44,45,46,47,56,62,64,0,0,10,12,7,37,7,0,0,3,0,117,26,27,37,87,88,5,0,28,118'
});
/* /usr/lib/lib.b, the library bc -l reads first, for the machine whose file of that name holds no text */
var LIBB=[
  "/*\tlib.b\t4.1\t83/04/02\t*/",
  "",
  "scale = 20",
  "define e(x){",
  "\tauto a, b, c, d, e, g, w, y",
  "",
  "\tt = scale",
  "\tscale = t + .434*x + 1",
  "",
  "\tw = 0",
  "\tif(x<0){",
  "\t\tx = -x",
  "\t\tw = 1",
  "\t}",
  "\ty = 0",
  "\twhile(x>2){",
  "\t\tx = x/2",
  "\t\ty = y + 1",
  "\t}",
  "",
  "\ta=1",
  "\tb=1",
  "\tc=b",
  "\td=1",
  "\te=1",
  "\tfor(a=1;1==1;a++){",
  "\t\tb=b*x",
  "\t\tc=c*a+b",
  "\t\td=d*a",
  "\t\tg = c/d",
  "\t\tif(g == e){",
  "\t\t\tg = g/1",
  "\t\t\twhile(y--){",
  "\t\t\t\tg = g*g",
  "\t\t\t}",
  "\t\t\tscale = t",
  "\t\t\tif(w==1) return(1/g)",
  "\t\t\treturn(g/1)",
  "\t\t}",
  "\t\te=g",
  "\t}",
  "}",
  "",
  "define l(x){",
  "\tauto a, b, c, d, e, f, g, u, s, t",
  "\tif(x <=0) return(1-10^scale)",
  "\tt = scale",
  "",
  "\tf=1",
  "\tscale = scale + scale(x) - length(x) + 1",
  "\ts=scale",
  "\twhile(x > 2){",
  "\t\ts = s + (length(x)-scale(x))/2 + 1",
  "\t\tif(s>0) scale = s",
  "\t\tx = sqrt(x)",
  "\t\tf=f*2",
  "\t}",
  "\twhile(x < .5){",
  "\t\ts = s + (length(x)-scale(x))/2 + 1",
  "\t\tif(s>0) scale = s",
  "\t\tx = sqrt(x)",
  "\t\tf=f*2",
  "\t}",
  "",
  "\tscale = t + length(f) - scale(f) + 1",
  "\tu = (x-1)/(x+1)",
  "",
  "\tscale = scale + 1.1*length(t) - 1.1*scale(t)",
  "\ts = u*u",
  "\tb = 2*f",
  "\tc = b",
  "\td = 1",
  "\te = 1",
  "\tfor(a=3;1==1;a=a+2){",
  "\t\tb=b*s",
  "\t\tc=c*a+d*b",
  "\t\td=d*a",
  "\t\tg=c/d",
  "\t\tif(g==e){",
  "\t\t\tscale = t",
  "\t\t\treturn(u*c/d)",
  "\t\t}",
  "\t\te=g",
  "\t}",
  "}",
  "",
  "define s(x){",
  "\tauto a, b, c, s, t, y, p, n, i",
  "\tt = scale",
  "\ty = x/.7853",
  "\ts = t + length(y) - scale(y)",
  "\tif(s<t) s=t",
  "\tscale = s",
  "\tp = a(1)",
  "",
  "\tscale = 0",
  "\tif(x>=0) n = (x/(2*p)+1)/2",
  "\tif(x<0) n = (x/(2*p)-1)/2",
  "\tx = x - 4*n*p",
  "\tif(n%2!=0) x = -x",
  "",
  "\tscale = t + length(1.2*t) - scale(1.2*t)",
  "\ty = -x*x",
  "\ta = x",
  "\tb = 1",
  "\ts = x",
  "\tfor(i=3; 1==1; i=i+2){",
  "\t\ta = a*y",
  "\t\tb = b*i*(i-1)",
  "\t\tc = a/b",
  "\t\tif(c==0){scale=t; return(s/1)}",
  "\t\ts = s+c",
  "\t}",
  "}",
  "",
  "define c(x){",
  "\tauto t",
  "\tt = scale",
  "\tscale = scale+1",
  "\tx = s(x+2*a(1))",
  "\tscale = t",
  "\treturn(x/1)",
  "}",
  "",
  "define a(x){",
  "\tauto a, b, c, d, e, f, g, s, t",
  "\tif(x==0) return(0)",
  "\tif(x==1)",
  "\t\tif(scale<52)",
  "return(.7853981633974483096156608458198757210492923498437764/1)",
  "\tt = scale",
  "\tf=1",
  "\twhile(x > .5){",
  "\t\tscale = scale + 1",
  "\t\tx= -(1-sqrt(1.+x*x))/x",
  "\t\tf=f*2",
  "\t}",
  "\twhile(x < -.5){",
  "\t\tscale = scale + 1",
  "\t\tx = -(1-sqrt(1.+x*x))/x",
  "\t\tf=f*2",
  "\t}",
  "\ts = -x*x",
  "\tb = f",
  "\tc = f",
  "\td = 1",
  "\te = 1",
  "\tfor(a=3;1==1;a=a+2){",
  "\t\tb=b*s",
  "\t\tc=c*a+d*b",
  "\t\td=d*a",
  "\t\tg=c/d",
  "\t\tif(g==e){",
  "\t\t\tscale = t",
  "\t\t\treturn(x*c/d)",
  "\t\t}",
  "\t\te=g",
  "\t}",
  "}",
  "",
  "define j(n,x){",
  "auto a,b,c,d,e,g,i,s,k,t",
  "",
  "\tt = scale",
  "\tk = 1.36*x + 1.16*t - n",
  "\tk = length(k) - scale(k)",
  "\tif(k>0) scale = scale + k",
  "",
  "s= -x*x/4",
  "if(n<0){",
  "\tn= -n",
  "\tx= -x",
  "\t}",
  "a=1",
  "c=1",
  "for(i=1;i<=n;i++){",
  "\ta=a*x",
  "\tc = c*2*i",
  "\t}",
  "b=a",
  "d=1",
  "e=1",
  "for(i=1;1;i++){",
  "\ta=a*s",
  "\tb=b*i*(n+i) + a",
  "\tc=c*i*(n+i)",
  "\tg=b/c",
  "\tif(g==e){",
  "\t\tscale = t",
  "\t\treturn(g/1)",
  "\t\t}",
  "\te=g",
  "\t}",
  "}"
].join('\n')+'\n';
/* out(text): its standard output (the pipe to dc, or with -c the terminal); I: its standard input; files: its arguments */
function BC(out,I,files,open){
  var LETTER=258,DIGIT=259,SQRT=260,LENGTH=261,IF=262,FFF=263,EQ=264,WHILE=265,FOR=266,NE=267,LE=268,GE=269,INCR=270,DECR=271,
      RETURN=272,BREAK=273,DEFINE=274,BASE=275,OBASE=276,SCALE=277,EQPL=278,EQMI=279,EQMUL=280,EQDIV=281,EQREM=282,EQEXP=283,
      AUTO=284,DOT=285,QSTR=286,ERR=256,LAST=768;
  var WORDS={'if':IF,wh:WHILE,fo:FOR,sq:SQRT,re:RETURN,br:BREAK,de:DEFINE,sc:SCALE,ba:BASE,ib:BASE,ob:OBASE,di:FFF,au:AUTO,le:LENGTH};
  var numb=[' 0',' 1',' 2',' 3',' 4',' 5',' 6',' 7',' 8',' 9',' 10',' 11',' 12',' 13',' 14'];
  /* cary: the constants and loop registers being written; string: the quoted strings, never given back; b_space: the bundles */
  var cary=[],cp=0,string=[],str=0,crs=48,rcrs=48,bindx=0,lev=0,ln=0,ss=null,bstack=[0],pre='',post='',bsp=[],bsn=0;
  var yyval,yylval,peekc=-1,inp,ifile=0,sargc=files.length;
  function getout(){out('q');throw EXIT}
  function getf(p){return typeof p==='string'?String.fromCharCode(p.charCodeAt(0)-96):''}
  function geta(p){return typeof p==='string'?String.fromCharCode(p.charCodeAt(0)+64):''}
  function cstr(A,i){var s='';while(A[i])s+=String.fromCharCode(A[i++]&255);return s}
  function printf(s){out(s.replace(/%(.?)/g,function(m,c){return c==='%'?'%':''}))} /* a string printed as printf's format */
  function routput(p){
    if(p&&p.b!==undefined){for(var i=p.b;bsp[i]!==0&&i<bsp.length;)routput(bsp[i++]);return}
    if(typeof p==='string')printf(p);
    else if(p&&p.c!==undefined)out(cstr(cary,p.c));
    else if(p&&p.s!==undefined)printf(cstr(string,p.s));
  }
  function name(s){return s&&s.c!==undefined?cstr(cary,s.c):typeof s==='string'?s:''}
  function bundle(){
    var q=bsn;
    for(var i=0;i<arguments.length;i++){if(bsn>=3000)yyerror('bundling space exceeded');bsp[bsn++]=arguments[i]}
    bsp[bsn++]=0;return yyval={b:q};
  }
  function output(p){routput(p);bsn=0;out('\n');cp=0;crs=rcrs}
  function conout(p,s){out('[');routput(p);out(']s'+name(s)+'\n');lev--}
  function yyerror(s){
    if(ifile>sargc)ss='teletype';
    out('c['+s+' on line '+(ln+1)+', '+(ss||'')+']pc\n');
    cp=0;crs=rcrs;bindx=0;lev=0;bsn=0;
  }
  function pp(s){bundle('S',s,pre);pre=yyval;bundle(post,'L',s,'s.');post=yyval}
  function tp(s){bundle('0S',s,pre);pre=yyval;bundle(post,'L',s,'s.');post=yyval}
  function* gc(){var c;while((c=getc(inp))===NEED)yield 'in';if(c===EOF&&inp===I)I.end=true;return c} /* it ignores interrupts; stdio's end of file stays */
  function* getch(){
    for(;;){
      var ch=peekc<0?yield* gc():peekc;peekc=-1;
      if(ch!==EOF)return ch;
      if(++ifile>sargc){if(ifile>=sargc+2)getout();inp=I;ln=0;continue}
      if((inp=open(files[ifile-1]))){ln=0;ss=files[ifile-1];continue}
      yyerror('cannot open input file');return 0;
    }
  }
  function* cpeek(c,yes,no){if((peekc=yield* getch())!==c)return no;peekc=-1;return yes}
  function* yylex(){
    var c,ch,t;
    for(;;){
      c=yield* getch();peekc=-1;
      while(c===32||c===9)c=yield* getch();
      if(c===92){yield* getch();continue}
      if(c>=97&&c<=122){ /* look ahead to look for reserved words */
        peekc=yield* getch();
        if(peekc>=97&&peekc<=122){
          if(c===113&&peekc===117)getout(); /* qu: quit */
          t=WORDS[String.fromCharCode(c,peekc)];
          if(!t)return ERR;
          peekc=-1;while((ch=yield* getch())>=97&&ch<=122);peekc=ch;
          return t;
        }
        yylval=String.fromCharCode(c);return LETTER;
      }
      if(c>=48&&c<=57||c>=65&&c<=70){yylval=c;return DIGIT}
      switch(c){
      case 46:return DOT;
      case 61:
        t={61:EQ,43:EQPL,45:EQMI,42:EQMUL,47:EQDIV,37:EQREM,94:EQEXP}[peekc=yield* getch()];
        if(!t)return 61;
        peekc=-1;return t;
      case 43:t=yield* cpeek(61,EQPL,43);return yield* cpeek(43,INCR,t);
      case 45:t=yield* cpeek(61,EQMI,45);return yield* cpeek(45,DECR,t);
      case 60:return yield* cpeek(61,LE,60);
      case 62:return yield* cpeek(61,GE,62);
      case 33:return yield* cpeek(61,NE,33);
      case 47:
        if((peekc=yield* getch())===42){peekc=-1;while((yield* getch())!==42||(peekc=yield* getch())!==47);peekc=-1;continue}
        if(peekc===61){peekc=-1;return EQDIV}
        return 47;
      case 42:return yield* cpeek(61,EQMUL,42);
      case 37:return yield* cpeek(61,EQREM,37);
      case 94:return yield* cpeek(61,EQEXP,94);
      case 34:
        yylval={s:str};
        while((c=yield* getch())!==34){string[str++]=c;if(str>=999){yyerror('string space exceeded');getout()}}
        string[str++]=0;return QSTR;
      default:return c;
      }
    }
  }
  function action(m,V,pv){
    function $(i){return V[pv-i]}
    var fix={65:'Kd1+k',66:'K1+dk',67:'Kd1-k',68:'K1-dk',69:'Id1+i',70:'I1+di',71:'Id1-i',72:'I1-di',73:'Od1+o',74:'O1+do',75:'Od1-o',76:'O1-do',
      101:'K',102:'I',103:'O',24:'fY',25:'c',92:'?'};
    if(fix[m]){bundle(fix[m]);return}
    switch(m){
    case 2:output($(1));break;
    case 3:bundle(pre,$(1),post,'0',numb[lev],'Q');conout(yyval,$(6));rcrs=crs;output('');lev=bindx=0;break;
    case 6:bundle($(0),'ps.');break;
    case 7:bundle('');break;
    case 8:bundle('[',$(0),']P');break;
    case 9:bundle($(0),'s',$(2));break;
    case 10:bundle($(0),$(3),':',geta($(5)));break;
    case 11:bundle('l',$(2),$(0),$(1),'s',$(2));break;
    case 12:bundle($(3),';',geta($(5)),$(0),$(1),$(3),':',geta($(5)));break;
    case 13:bundle(numb[lev-(bindx>0?bstack[bindx-1]:lev)],'Q');break; /* bstack[-1] is lev, before it in memory */
    case 14:bundle($(1),post,numb[lev],'Q');break;
    case 15:case 16:bundle('0',post,numb[lev],'Q');break;
    case 17:bundle($(0),'k');break;
    case 18:bundle('K',$(0),$(1),'k');break;
    case 19:bundle($(0),'i');break;
    case 20:bundle('I',$(0),$(1),'i');break;
    case 21:bundle($(0),'o');break;
    case 22:bundle('O',$(0),$(1),'o');break;
    case 23:case 36:case 91:yyval=$(1);break;
    case 26:conout($(0),$(5));bundle($(2),$(5),' ');break;
    case 27:bundle($(1),$(3),$(5));conout(yyval,$(5));bundle($(3),$(5),' ');break;
    case 28:bundle($(1),$(3),'s.',$(5),$(6));conout(yyval,$(6));bundle($(7),'s.',$(5),$(6),' ');break;
    case 29:bundle($(0),'S',$(2));break;
    case 30:yyval='+';break;case 31:yyval='-';break;case 32:yyval='*';break;case 33:yyval='/';break;case 34:yyval='%%';break;case 35:yyval='^';break;
    case 37:--bindx;break;
    case 39:bundle($(2),$(0));break;
    case 40:ln++;break;
    case 42:bundle($(2),$(0),'=');break;
    case 43:bundle($(2),$(0),'>');break;
    case 44:bundle($(2),$(0),'<');break;
    case 45:bundle($(2),$(0),'!=');break;
    case 46:bundle($(2),$(0),'!>');break;
    case 47:bundle($(2),$(0),'!<');break;
    case 48:bundle($(0),' 0!=');break;
    case 49:bundle($(2),$(0),'+');break;
    case 50:bundle($(2),$(0),'-');break;
    case 51:bundle(' 0',$(0),'-');break;
    case 52:bundle($(2),$(0),'*');break;
    case 53:bundle($(2),$(0),'/');break;
    case 54:bundle($(2),$(0),'%%');break;
    case 55:bundle($(2),$(0),'^');break;
    case 56:bundle($(1),';',geta($(3)));break;
    case 57:bundle('l',$(1),'d1+s',$(1));break;
    case 58:bundle('l',$(0),'1+ds',$(0));break;
    case 59:bundle('l',$(0),'1-ds',$(0));break;
    case 60:bundle('l',$(1),'d1-s',$(1));break;
    case 61:bundle($(2),';',geta($(4)),'d1+',$(2),':',geta($(4)));break;
    case 62:bundle($(1),';',geta($(3)),'1+d',$(1),':',geta($(3)));break;
    case 63:bundle($(2),';',geta($(4)),'d1-',$(2),':',geta($(4)));break;
    case 64:bundle($(1),';',geta($(3)),'1-d',$(1),':',geta($(3)));break;
    case 77:bundle($(1),'l',getf($(3)),'x');break;
    case 78:bundle('l',getf($(2)),'x');break;
    case 79:bundle(' ',$(0));break;
    case 80:bundle(' .',$(0));break;
    case 81:bundle(' ',$(2),'.',$(0));break;
    case 82:bundle(' ',$(1),'.');break;
    case 83:yyval='l.';break;
    case 84:bundle('l',$(0));break;
    case 85:bundle($(0),'ds',$(2));break;
    case 86:bundle('l',$(2),$(0),$(1),'ds',$(2));break;
    case 87:bundle($(0),'d',$(3),':',geta($(5)));break;
    case 88:bundle($(3),';',geta($(5)),$(0),$(1),'d',$(3),':',geta($(5)));break;
    case 89:bundle($(1),'Z');break;
    case 90:bundle($(1),'X');break;
    case 93:bundle($(1),'v');break;
    case 94:bundle('L',$(0));break;
    case 95:bundle($(0),'dk');break;
    case 96:bundle('K',$(0),$(1),'dk');break;
    case 97:bundle($(0),'di');break;
    case 98:bundle('I',$(0),$(1),'di');break;
    case 99:bundle($(0),'do');break;
    case 100:bundle('O',$(0),$(1),'do');break;
    case 105:bundle($(2),$(0));break;
    case 107:bundle('l',geta($(2)));break;
    case 108:cary[cp++]=0;break;
    case 109:yyval={c:cp};cary[cp++]=95;break;
    case 110:yyval={c:cp};cary[cp++]=$(0);break;
    case 111:cary[cp++]=$(0);break;
    case 112: /* CRS: the next register for a loop or an if */
      yyval={c:cp};cary[cp++]=crs++;cary[cp++]=0;
      if(crs===91)crs+=3;
      if(crs===97)crs=123;
      if(crs>=161){yyerror('program too big');getout()}
      bstack[bindx++]=lev++;break;
    case 113:yyval=getf($(1));pre='';post='';lev=1;bstack[bindx=0]=0;break;
    case 115:case 116:pp($(0));break;
    case 117:case 118:tp($(0));break;
    case 120:yyval=geta($(2));break;
    }
  }
  function* yyparse(){ /* usr/lib/yaccpar */
    var S=[],V=[],sp=-1,state=0,ch=-1,errflag=0,n,m,j,pv,push=true,x;
    for(;;){
      if(push){if(++sp>=150){yyerror('yacc stack overflow');return}S[sp]=state;V[sp]=yyval}
      push=true;n=YY.yypact[state];
      if(n>-1000){
        if(ch<0&&(ch=yield* yylex())<0)ch=0;
        if((n+=ch)>=0&&n<LAST&&YY.yychk[n=YY.yyact[n]]===ch){ch=-1;yyval=yylval;state=n;if(errflag>0)errflag--;continue}
      }
      if((n=YY.yydef[state])===-2){
        if(ch<0&&(ch=yield* yylex())<0)ch=0;
        for(x=0;YY.yyexca[x]!==-1||YY.yyexca[x+1]!==state;x+=2);
        while(YY.yyexca[x+=2]>=0)if(YY.yyexca[x]===ch)break;
        if((n=YY.yyexca[x+1])<0)return;
      }
      if(n===0){ /* error: attempt to resume parsing */
        if(errflag===3){if(ch===0)return;ch=-1;push=false;continue} /* no shift yet: drop the token */
        if(errflag===0)yyerror('syntax error');
        errflag=3;
        for(;;){
          if(sp<0)return;
          n=YY.yypact[S[sp]]+ERR;
          if(n>=0&&n<LAST&&YY.yychk[YY.yyact[n]]===ERR){state=YY.yyact[n];break}
          sp--;
        }
        continue;
      }
      pv=sp;sp-=YY.yyr2[n];yyval=V[sp+1];m=n;n=YY.yyr1[n];j=YY.yypgo[n]+S[sp]+1;
      if(j>=LAST||YY.yychk[state=YY.yyact[j]]!==-n)state=YY.yyact[YY.yypgo[n]];
      action(m,V,pv);
    }
  }
  return (function*(){
    if(sargc===0)inp=I;else if(!(inp=open(files[0]))){yyerror('cannot open input file');inp=I}
    ifile=1;ln=0;ss=files[0];
    yield* yyparse();
  })();
}

/* ---------- running them: the output a line at a time, what is left of a line shown before what is typed next ---------- */
function output(){
  var buf='';
  function clean(s){return s.replace(/[\u0000-\u0008\u000b-\u001f\u007f]/g,'')}
  var O={
    put:function(s){buf+=s},
    flush:function(all){
      var i=buf.lastIndexOf('\n');
      if(i>=0){P.say(clean(buf.slice(0,i)).split('\n'));buf=buf.slice(i+1)}
      if(buf&&(all||P.piped())){P.typeLine(clean(buf),'',null,{open:true});buf=''}
    },
    ask:function(cb){O.flush();var p=clean(buf);buf='';P.ask(p,cb,true)}
  };
  return O;
}
function open(f){
  var n=P.unread(P.find(f));
  if(!n||n.prot)return null;
  if(n.type==='d')return stream('');
  var t=P.bytes(n);
  return stream(!t&&f==='/usr/lib/lib.b'?LIBB:t);
}
function withStdin(then){if(P.stdin())P.input([],function(L){then(stream(P.joined(L)))});else then(stream('',false))}
/* main: the program, which waits for its standard input I; feed: bc writing into dc's pipe */
function go(main,O,I,feed,pipe){
  var v,fed=false;
  function step(){
    for(;;){
      var r;
      try{r=main.next(v)}catch(e){
        if(e===ABORT||e===SEGV||e===BUS){O.flush(true);P.typeLine((e===ABORT?'Illegal instruction':e===BUS?'Bus error':'Segmentation fault')+' (core dumped)','err');P.status(e===ABORT?132:e===BUS?138:139);return}
        if(e!==EXIT)throw e;r={done:true};
      }
      v=undefined;
      if(r.done){O.flush(true);P.status(0);return}
      if(r.value==='tick'){O.flush();P.queue(function(){return P.sleep(0)});P.queue(step);return}
      if(r.value.sh){O.flush();P.sub('sh -c '+P.shQuote(r.value.sh),step);return}
      if(r.value==='hang'){O.ask(function(l){if(l===P.INT)v=l;step()});return}
      if(feed&&!fed){ /* dc has read all bc has written: bc goes on */
        var f;
        try{f=feed.next()}catch(e){if(e!==EXIT)throw e;f={done:true}}
        if(f.done){fed=true;pipe.end=true}
        if(f.done||pipe.i<pipe.s.length)continue;
        O.ask(function(l){if(l===null)I.eof=true;else if(l!==P.INT)I.s+=l+'\n';step()});return;
      }
      O.ask(function(l){if(l===P.INT)v=l;else if(l===null)I.eof=true;else I.s+=l+'\n';step()});return;
    }
  }
  step();
}
P.command({names:['dc'],path:'/usr/bin',noHelpFlag:true,run:function(a){
  var A=a.slice(),f=null;
  while(A.length&&A[0].charAt(0)==='-')A.shift(); /* any flag: dbg, which nothing reads */
  if(A.length&&!(f=open(A[0]))){P.typeLine("can't open file "+A[0]);P.status(1);return}
  withStdin(function(I){var O=output();go(DC(O.put,I,f),O,I)});
}});
P.command({names:['bc'],path:'/usr/bin',noHelpFlag:true,run:function(a){
  var A=a.slice(),o;
  if(A.length&&A[0].charAt(0)==='-'){
    o=A[0].charAt(1);
    if(o==='d'||o==='c'){A.shift();withStdin(function(I){var O=output();go(BC(O.put,I,A,open),O,I)});return} /* the dc code itself */
    if(o!=='l'){P.typeLine('unrecognizable argument');P.status(0);return}
    A[0]='/usr/lib/lib.b';
  }
  withStdin(function(I){
    var O=output(),pipe=stream('',false);
    go(DC(O.put,pipe,null),O,I,BC(function(s){pipe.s+=s},I,A,open),pipe);
  });
}});
})(window.Phosphor);
