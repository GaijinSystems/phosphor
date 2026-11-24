/* PHOSPHOR-9 terminal: machine "multics-1981", the calendar command: a page for one month, its name and year in big
   letters of asterisks, a box seven lines high for each day, and small calendars of the months before and after
   fitted into the empty boxes. Loaded the first time calendar runs.
   Copyright (C) 2026 Gaijin Systems. GNU AGPL v3 or later; see LICENSE.

   The layout follows calendar.pl1 (THVV 12/73, Dennis Capps 1977-80) and bigletter_.pl1, and FONT below is the
   9 x 8 letter matrix of letseg_.alm, from the Multics sources, which carry these notices:
     Copyright, (C) Honeywell Information Systems Inc., 1982
     Copyright (c) 1972 by Massachusetts Institute of Technology and Honeywell Information Systems, Inc.
   and were released by Bull HN with this permission:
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
   of MIT, Bell Laboratories, General Electric, Honeywell and Bull to the development of the system.) */
Phosphor.setup(function(P){
'use strict';
var M=P.multics;
/* letseg_$letseg: for each character from ! to DEL, nine rows of eight bits, the first row the high byte */
var FONT='181818181818001818666600000000000000002424ff24ff24240000087ec87e0b7e080000e3e60c183067c7001824241849868678000c180000000000000003060c0c0c0c0c0603c060303030303060c00018995aff5a991800'+
'00001818ff18180000000000000000606080000000007e000000000000000000006060000303060c183060c0c01866666666666618000c1c0c0c0c0c0c3f003c4603060c18307f007f060c1c0603067c0003070f1b337f030300'+
'fcc0c0f80c068c78003864607c6666663c00ff060c1830606060001866661866666618001866663e0606261c0000000060600060600000000060600060608003060c1830180c06030000007e007e000000c06030180c183060c0'+
'3c42020438303000307e819da5a5a59f7e003c7ec3c3ffc3c3c300fcc2c2fcc2c3c3fe007ec1c0c0c0c0c17e00fcc2c3c3c3c3c2fc00ffc0c0fec0c0c0ff00ffc0c0fec0c0c0c0007ec1c0c0cfc3c37e00c3c3c3ffc3c3c3c300'+
'3c1818181818183c000303030303c3c37e00c6ccd8e0d8ccc6c300c0c0c0c0c0c0c0ff00c3e7dbdbc3c3c3c300c3e3d3dbcbcfc7c3007ec3c3c3c3c3c37e00fcc2c2fcc0c0c0c0007ec3c3c3c3c3cb7e02fcc2c2fcc2c3c3c300'+
'7ec1c07e0303837e00ff1818181818181800c3c3c3c3c3c3c37e00c3c3c3c3c3663c1800c3c3c3dbdbe7c38100c3663c183c66c3c30081c3663c1818181800ff03060c183060ff000f0c0c0c0c0c0c0c0fc0c06030180c060303'+
'f030303030303030f00814000000000000000000000000000000ff180c000000000000000000007e037fc37f00c0c0c0fec3c3c3fe000000007fc0c0c07f000303037fc3c3c37f000000007ec3fec07e00001c30fc3030303000'+
'0000007ec0cfc37e00c0c0c0fec3c3c3c300000018003818183c0000001800181818d8f800c0ccd8f0d8ccc600000078181818181e00000000b6dbdbdbdb00000000bec3c3c3c3000000007ec3c3c37e00000000fec3c3fec0c0'+
'0000007ec3c37f0307000000b8ecc0c0c0000000007ec07e037e000000187e1818181800000000c3c3c3c37f00000000c3c3663c1800000000c3dbdbe74200000000c33c183cc300000000c363361c18780000007e0c18307e00'+
'03060c061c060c0603101010100010101010c060306038603060c03c0400000000000000000000000000000000';
function bigletter(s){ /* bigletter_: nine lines, each letter eight columns and two between, a blank ten; 132 columns at most */
  var L=[];
  for(var row=0;row<9;row++){
    var b=[],x=0;
    for(var i=0;i<s.length;i++){
      var k=s.charCodeAt(i);
      if(x>124||k<32)continue;
      if(k===32){x+=10;continue}
      var bits=parseInt(FONT.substr(((k-33)*9+row)*2,2),16);
      for(var j=0;j<8;j++){if(bits&(128>>j))b[x]='*';x++}
      x+=2;
    }
    for(var t=0;t<b.length;t++)if(!b[t])b[t]=' ';
    L.push(b.join('').replace(/ +$/,''));
  }
  return L;
}

var MON=['January','February','March','April','May','June','July','August','September','October','November','December'],
  MONL=MON.map(function(x){return x.toLowerCase()}),
  DAYN=['Sunday','Monday','Tuesday','Wednesday','Thursday','Friday','Saturday'],DAYL=DAYN.map(function(x){return x.toLowerCase()});
function leap(y){return y%4===0&&(y%100!==0||y%400===0)}
function ndays(m,y){return [31,leap(y)?29:28,31,30,31,30,31,31,30,31,30,31][m]}
function day(y,m,d){return new Date(y,m,d)} /* a day, at midnight */
function pad(s,n){s=String(s);return s.length>=n?s.slice(0,n):s+' '.repeat(n-s.length)}
function rj(s,n){s=String(s);return s.length>=n?s:' '.repeat(n-s.length)+s}

/* ---------- convert_date_to_binary_, as much of it as a calendar line wants: a date, a day of the week, offsets ---------- */
function Bad(m){this.msg=m}
var UNITS={day:1,days:1,da:1,week:7,weeks:7,wk:7,month:'m',months:'m',mo:'m',year:'y',years:'y',yr:'y'};
function cdtb(str,base){ /* a Date, or throws Bad; base: what a day of the week or an offset is counted from */
  var s=String(str).trim().toLowerCase().replace(/,/g,' '),t=new Date(base),got=false,m;
  t.setHours(0,0,0,0);
  if(!s)throw new Bad('The date/time is invalid.');
  var W=s.split(/\s+/),i=0;
  function num(x){return /^\d+$/.test(x)?+x:NaN}
  while(i<W.length){
    var w=W[i];
    if(w==='today'||w==='now'){t=new Date(P.now());t.setHours(0,0,0,0);i++;got=true;continue}
    if((m=w.match(/^(\d{1,2})\/(\d{1,2})(?:\/(\d{2}|\d{4}))?$/))){
      var y=m[3]===undefined?t.getFullYear():m[3].length===2?1900+ +m[3]:+m[3];
      if(+m[1]<1||+m[1]>12||+m[2]<1||+m[2]>ndays(+m[1]-1,y))throw new Bad('The date/time is invalid.');
      t=day(y,+m[1]-1,+m[2]);i++;got=true;continue;
    }
    var mi=MONL.findIndex(function(x){return w.length>=3&&x.indexOf(w)===0});
    if(mi>=0&&!isNaN(num(W[i+1]||''))){
      var dd=num(W[i+1]),yy=W[i+2]&&/^\d{2,4}$/.test(W[i+2])?(W[i+2].length===2?1900+ +W[i+2]:+W[i+2]):t.getFullYear();
      if(dd<1||dd>ndays(mi,yy))throw new Bad('The date/time is invalid.');
      t=day(yy,mi,dd);i+=W[i+2]&&/^\d{2,4}$/.test(W[i+2])?3:2;got=true;continue;
    }
    var di=DAYL.findIndex(function(x){return w.length>=3&&x.indexOf(w)===0});
    if(di>=0){ /* the first such day after the one counted from */
      t=new Date(t.getFullYear(),t.getMonth(),t.getDate()+1);
      while(t.getDay()!==di&&!isNaN(t))t=new Date(t.getFullYear(),t.getMonth(),t.getDate()+1);
      if(isNaN(t))throw new Bad('The date/time is invalid.');
      i++;got=true;continue;
    }
    var n,u;
    if((m=w.match(/^([+-]?\d+)([a-z]+)$/))&&P.has(UNITS,m[2])){n=+m[1];u=UNITS[m[2]];i++}
    else if(/^[+-]?\d+$/.test(w)&&P.has(UNITS,W[i+1]||'')){n=+w;u=UNITS[W[i+1]];i+=2}
    else throw new Bad('The date/time is invalid.');
    if(u==='m')t=new Date(t.getFullYear(),t.getMonth()+n,t.getDate());
    else if(u==='y')t=new Date(t.getFullYear()+n,t.getMonth(),t.getDate());
    else t=new Date(t.getFullYear(),t.getMonth(),t.getDate()+n*u);
    if(isNaN(t))throw new Bad('The date/time is invalid.'); /* beyond the dates the clock can hold */
    got=true;
  }
  if(!got)throw new Bad('The date/time is invalid.');
  return t;
}
function easter(year){ /* the New Scientist's method, as calendar.pl1 has it */
  var a=year%19,b=Math.floor(year/100),c=year%100,d=Math.floor(b/4),e=b%4,i=Math.floor(c/4),k=c%4,
    g=Math.floor((8*b+13)/25),h=(19*a+b-d-g+15)%30,l=(2*e+2*i-k+32-h)%7,m=Math.floor((a+11*h+19*l)/433),
    month=Math.floor((h+l-7*m+90)/25),dd=(h+l-7*m+33*month+19)%32;
  return [month-1,dd];
}

M.calendar=function(a){
  var opt={bht:7},files=[],when=new Date(P.now()),abort=false,warn=false;
  for(var an=0;an<a.length;an++){
    var x=a[an];
    if(x.charAt(0)==='-'){
      if(x==='-date'||x==='-dt'){
        if(an+1>=a.length){M.err('calendar: Expected argument missing. Argument number '+(an+2)+'.  Command terminated.');return}
        try{when=cdtb(a[++an],P.now())}catch(e){if(!(e instanceof Bad))throw e;M.err('calendar: '+e.msg+' Argument '+(an+1)+': '+a[an]+'.  Command terminated.');return}
      }
      else if(x==='-sp'||x==='-stop')opt.stop=opt.wait=true;
      else if(x==='-wt'||x==='-wait')opt.wait=true;
      else if(x==='-fc'||x==='-force')opt.force=true;
      else if(x==='-fw'||x==='-fiscal_week')opt.fw=true;
      else if(x==='-jul'||x==='-julian')opt.jul=true;
      else if(x==='-bht'||x==='-box_height'){
        if(an+1>=a.length){M.err('calendar: Expected argument missing. Argument number '+(an+2)+'.  Command terminated.');return}
        var v=a[++an];
        if(!/^[+-]?\d+$/.test(v)){M.err('calendar: Error in conversion. Argument '+(an+1)+': '+v+'.  Command terminated.');return}
        opt.bht=+v;
      }
      else{M.err('calendar: Specified control argument is not implemented by this command. Argument '+(an+1)+': '+x+'.');abort=true}
      continue;
    }
    var r=M.path(x);
    if(!r.err&&r.n&&r.n.type!=='d'&&M.can(r.n,'r')){files.push({n:r.n,name:r.name});continue}
    if(an===0){try{when=cdtb(x,P.now());warn=true;continue}catch(e){if(!(e instanceof Bad))throw e}} /* the old syntax: a date first */
    M.err('calendar: '+(r.err||(!r.n?'Entry not found.':r.n.type==='d'?'Entry is not a segment.':'Incorrect access on entry.'))+' Argument '+(an+1)+': '+x+'.');abort=true;
  }
  if(abort){M.err('calendar: Errors in command arguments.  Command aborted.');return}
  if(opt.bht<1)opt.bht=1;
  if(opt.bht>40)opt.bht=40;

  var yy=when.getFullYear(),mm=when.getMonth(),days=ndays(mm,yy),wkd=day(yy,mm,1).getDay(),
    mmp=(mm+11)%12,yyp=mm?yy:yy-1,mmf=(mm+1)%12,yyf=mm===11?yy+1:yy,bom=day(yy,mm,1),bomp=day(yyp,mmp,1),bomf=day(yyf,mmf,1),
    NOTES=[],errors=false,names=MON.slice(),wnames=DAYN.slice();
  for(var dd=0;dd<=31;dd++)NOTES.push([]);
  function note(d,text){NOTES[d].push(pad(text,16).replace(/ +$/,''))}
  function before(t){return new Date(t.getFullYear(),t.getMonth(),t.getDate()-1)} /* "the day before the beginning of the month" */
  files.forEach(function(f){
    P.text(f.n).forEach(function(line,ln){
      if(line.charAt(0)==='*')return;
      var F=parseLine(line),ok=true;
      try{
        if(!F.length)throw new Bad('');
        var op=F[0];
        if(op==='date'){
          if(F.length<3)throw new Bad('');
          var t=cdtb(F[1],before(bom));
          if(t.getMonth()===mm&&t.getFullYear()===yy)note(t.getDate(),F[2]);
        }
        else if(op==='rel'){
          if(F.length<5)throw new Bad('');
          var xm,rb;
          if(F[1].slice(0,2)==='-1')xm=mmp;else if(F[1].slice(0,2)==='+1')xm=mmf;
          else{if(!/^\s*\d+\s*$/.test(F[1]))throw new Bad('');xm=+F[1]-1;if(xm<0)xm=mm}
          if(xm===mmp)rb=bomp;else if(xm===mm)rb=bom;else if(xm===mmf)rb=bomf;else return;
          var t1=F[2].trim()==='0'?before(rb):cdtb(F[2],before(rb)),t2=cdtb(F[3],t1);
          if(t2.getMonth()===mm&&t2.getFullYear()===yy)note(t2.getDate(),F[4]);
        }
        else if(op==='repeat'){
          if(F.length<5)throw new Bad('');
          var iv=1;
          if(F[3].trim()!=='0'){var ti=cdtb(F[3],bom);iv=Math.max(1,Math.round((ti-bom)/864e5))}
          var sd,sabs;
          if(F[1].trim()==='0'){sd=1;sabs=bom}
          else{
            var ts=cdtb(F[1],before(bom));
            if(ts>=bomf)return;
            sabs=ts;sd=ts.getDate();
            if(ts<bom)sd=iv-((Math.round((bom-ts)/864e5)-1)%iv);
          }
          var ed,e3=F[2].trim();
          if(e3==='0')ed=days;
          else if(/^\d+$/.test(e3)){
            var endt=new Date(sabs.getFullYear(),sabs.getMonth(),sabs.getDate()+(+e3-1)*iv);
            if(endt<bom)return;
            ed=endt>=bomf?days:endt.getDate();
          }
          else{var te=cdtb(F[2],before(bom));if(te<bom)return;ed=te>=bomf?days:te.getDate()}
          for(var d=sd;d<=ed;d+=iv)note(d,F[4]);
        }
        else if(op==='easter'){
          if(mm!==2&&mm!==3)return;
          var E=easter(yy);
          if(E[0]===mm)note(E[1],F[1]||'');
        }
        else if(op==='rename'){
          names=names.map(function(n){return n===F[1]?F.slice(2).join(','):n});
          wnames=wnames.map(function(n){return n===F[1]?F.slice(2).join(','):n});
        }
        else throw new Bad('');
      }catch(e){
        if(!(e instanceof Bad))throw e;
        M.err('calendar: '+(e.msg?e.msg+' ':'')+'Illegal command on line '+(ln+1)+' in '+f.name+': '+line);errors=true;
      }
    });
  });
  if(errors){
    if(opt.force)M.err('calendar: Error diagnostics complete.');
    else{M.err('calendar: Errors in input files.  Command aborted.');return}
  }
  function print(){
    var O=bigletter(names[mm]+' '+P.p2(yy%100)),bht=opt.bht;
    var head='';
    wnames.forEach(function(n,i){var k=Math.floor((17-n.length)/2);head=pad(head,i*17+k)+n.slice(0,17-k)});
    O.push('',pad(head,119));
    var bar='-'.repeat(120),w0=wkd;
    O.push(' '.repeat(w0*17)+bar.slice(w0*17));
    /* the week being built: box_height lines of 120 columns */
    var L=[];
    function fresh(){L=[];for(var i=0;i<bht;i++){var s='';for(var k=0;k<7;k++)s+='|'+' '.repeat(16);L.push((s+'|').split(''))}}
    function put(r,col,s){if(r<0||r>=bht)return;for(var i=0;i<s.length&&col+i<120;i++)if(col+i>=0)L[r][col+i]=s.charAt(i)}
    function text(r,d,s){put(r,(d-1)*17+1,pad(s,16))}
    function brk(r,d,c){put(r,(d-1)*17,c)}
    var llth=120;
    function putweek(){for(var i=0;i<bht;i++)O.push(L[i].slice(0,llth).join(''))}
    function small(base,mo,y,head,right){ /* the small calendar of a month, written over the boxes from column base: 7 lines, 120 columns each */
      function at(off,s){put(Math.floor((base+off)/120),(base+off)%120,s)}
      at(right?30:0,head);
      var w=day(y,mo,1).getDay(),row=1,k=w;
      for(var j=0;j<w;j++)at(row*120+(right?30:1)+3*j,'   ');
      for(var dd=1;dd<=ndays(mo,y);dd++){
        at(row*120+(right?30:1)+3*k,rj(dd,2)+' ');
        if(++k>6){k=0;row++}
      }
      for(;row<=6;row++,k=0)for(var q=k;q<7;q++)at(row*120+(right?30:1)+3*q,'   ');
    }
    function prev(base){small(base,mmp,yyp,pad(' '+pad(names[mmp],9)+'       '+rj(yyp,4),22),false)}
    function foll(base){small(base,mmf,yyf,pad(names[mmf],9)+'       '+rj(yyf,4)+' ',true)}
    fresh();
    for(var d0=1;d0<=w0;d0++)for(var r=0;r<bht;r++){brk(r,d0,' ');text(r,d0,'')}
    if(w0>1&&bht>6)prev(0);
    if(w0>2&&bht>6)foll(0);
    var dom=1,dow=w0+1,size=bht,jj=0,jjj=0,fwno=0;
    var boy=day(yy,0,1),daysYr=leap(yy)?366:365;
    if(opt.jul&&bht>1){size=bht-1;jj=Math.round((bom-boy)/864e5)+1;jjj=daysYr-jj}
    if(opt.fw){ /* Honeywell's fiscal weeks: counted from the Monday on or before January 1 */
      var bw=boy.getDay();if(bw>=6)bw-=7;
      var fwbase=new Date(yy,0,1+1-bw),firstMon=new Date(yy,mm,1+((8-(w0||7))%7));
      fwno=1+Math.floor(Math.round((firstMon-fwbase)/864e5)/7);
    }
    for(;;){
      if(opt.fw&&dow===2){text(0,2,' FW '+rj(fwno,2)+'       '+rj(dom,2)+' ');fwno++}
      else text(0,dow,rj(dom,15)+' ');
      if(opt.jul&&bht>1){text(bht-1,dow,rj(jj,3)+'          '+rj(jjj,3));jj++;jjj--}
      for(var i=size;i>=2;i--)text(i-1,dow,NOTES[dom].length?NOTES[dom].shift():'');
      dow++;dom++;
      if(dom>days)break;
      if(dow>7){
        putweek();
        for(var r2=0;r2<bht;r2++){for(var k2=1;k2<=7;k2++)brk(r2,k2,'|');L[r2][119]='|'}
        dow=1;O.push(bar);
      }
    }
    var onlyCals=w0===0&&days===28&&bht>6;
    if(w0<3&&bht>6){
      var base;
      if(onlyCals){
        putweek();O.push(bar);llth=51;base=0;
        for(var r3=0;r3<bht;r3++)for(var d3=1;d3<=3;d3++){brk(r3,d3,' ');text(r3,d3,' ')}
      }else{
        base=4*17+1;
        for(var r4=0;r4<bht;r4++){
          text(r4,dow,' ');L[r4][119]=' ';
          for(var d4=dow+1;d4<=7;d4++){brk(r4,d4,' ');text(r4,d4,' ')}
        }
      }
      foll(base);
      if(w0<2)prev(base);
    }
    else llth=1+(dow-1)*17;
    putweek();
    llth=1+(dow-1)*17;
    O.push((onlyCals?'':bar.slice(0,llth))+'\\014'); /* and a form feed, which an ASCII terminal shows in octal */
    /* an ASCII terminal's line is 79 columns: tty_ folds a longer one, and the rest goes on after \c */
    O.forEach(function(l){ /* (the blanks at the end of a line count: they are sent, and only look like nothing) */
      if(l.length<=79){M.out(l.replace(/ +$/,''));return}
      M.out(l.slice(0,79).replace(/ +$/,''));
      for(var i=79;i<l.length;i+=77)M.out('\\c'+l.slice(i,i+77).replace(/ +$/,''));
    });
    if(warn){M.err('calendar: WARNING: You are using an obsolete syntax.');M.err('New syntax is: calendar {paths} {-ctlargs}');M.err('Type "help calendar" for details.')}
    for(var dd2=1;dd2<=days;dd2++)NOTES[dd2].forEach(function(t){M.err('calendar: Item cannot fit in '+names[mm]+' '+dd2+': '+t)});
  }
  if(opt.wait){ /* -wait, -stop: a newline before the page, as for paper to go in; -stop another after it */
    P.ask('',function(l){
      if(l===P.INT){M.quitHere(l);return}
      print();
      if(opt.stop)P.ask('',function(l2){M.quitHere(l2)},true);
    },true);
    return;
  }
  print();
};
function parseLine(line){ /* calendar.pl1's parse_line: up to five fields, the first from the first non-blank, the rest after each comma */
  var s=line.replace(/^ +/,'');
  if(!s)return [];
  var F=[];
  while(F.length<5){
    var c=s.indexOf(',');
    if(c<0){F.push(s);break}
    F.push(s.slice(0,c));s=s.slice(c+1);
    if(!s)break;
  }
  return F;
}
});
