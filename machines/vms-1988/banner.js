/* PHOSPHOR-9 terminal: machine "vms-1988", the print symbiont's banner pages: PRINT's /FLAG, /BURST and /TRAILER pages on
   LPA0:, as VAX/VMS V4.6's printed them (seen under SIMH: r7-vms/vax/f18d.lpt, g1d.lpt, g1bf1.lpt, g1bf2.lpt, g1bf3.lpt).
   Copyright (C) 2026 Gaijin Systems. GNU AGPL v3 or later; see LICENSE.

   The letters are one 5x7 font, each dot printed as the letter itself: small, 5 columns and 2 between, for the user's name
   and on the trailer page; large, each dot two wide and two high (10 columns and 2 between), for a file's name and type
   on the flag page when both fit (11 characters each). A row of letters is centred in the 132 columns; what does not fit
   is left off (19 small letters, 11 large). "-" prints as a blank. Blank lines are a single blank.
   - the bar: three lines of the bar letter (A to Z, one a file printed: each copy of each file, banner pages or not;
     after Z, A) and the bar digit (0 to 9, one a job printed since the queue started), the middle one saying
     "DIGITAL EQUIPMENT CORPORATION - VAX/VMS VERSION  KG" (so the V4.6 kit's symbiont has it).
   - the flag page (60 lines): the bar, two blank lines, the user's name small, two blank lines, the file's name and type
     (large on two rows of letters with two blank lines between; or small on one row, name and type together, when they
     come to 18 or fewer; or the name small, a blank line and the type small), blank lines, then at the bottom: the FILE paragraph,
     a blank line, the JOB paragraph (STARTED ON PRINTER), a blank line and the bar, its last line the 58th; two blank lines.
   - /BURST: a flag page over the fold: its 58 lines, two blank lines, six lines of VAX/VMS (on the page's bottom margin),
     a carriage return and a blank, a blank line, and the flag page again with its bar a line lower; then the file. Every
     file of the job has one.
   - the trailer page (58 lines, after the file): "END OF FILE" small with the bar beside its middle three rows, two blank
     lines, the user's name small, two blank lines, the file's name small (with its type, cut at 19, when the two come to
     20 or fewer, else the name alone, cut at 18), blank lines, then at the bottom the QUALIFIERS
     paragraph (the job's options, continued 12 columns in), a blank line, FILE, a blank line, JOB (COMPLETED ON
     PRINTER), a blank line, the bar, a blank line and two lines of column numbers 1 to 132.
   - FILE and JOB paragraphs are broken at the last blank that leaves a line of 131 columns or fewer (the blanks there left
     out), unless what is left would then take more lines than cutting the line at 132 would: then it is cut at 132 and the
     next line goes on from there (read off the 190 paragraphs in those printouts; all agree). */
(function(B){
'use strict';
/* the font: each character's 7 rows, 5 bits a row, the leftmost column the highest bit (g1d.lpt, g1bf1.lpt) */
var FONT={'$':[4,15,20,14,5,30,4],'.':[0,0,0,0,0,6,6],'0':[14,17,19,21,25,17,14],'1':[4,12,4,4,4,4,14],
  '2':[14,17,1,2,4,8,31],'3':[14,17,1,2,1,17,14],'4':[18,18,18,31,2,2,2],'5':[31,16,28,2,1,17,14],'6':[14,16,16,30,17,17,14],
  '7':[30,1,1,2,4,8,16],'8':[14,17,17,14,17,17,14],'9':[14,17,17,15,1,1,14],';':[6,6,0,6,6,2,4],'A':[14,17,17,17,31,17,17],
  'B':[30,17,17,30,17,17,30],'C':[15,16,16,16,16,16,15],'D':[30,17,17,17,17,17,30],'E':[31,16,16,30,16,16,31],
  'F':[31,16,16,30,16,16,16],'G':[15,16,16,16,23,17,14],'H':[17,17,17,31,17,17,17],'I':[14,4,4,4,4,4,14],'J':[1,1,1,1,17,17,14],
  'K':[17,17,18,28,18,17,17],'L':[16,16,16,16,16,16,31],'M':[17,27,21,17,17,17,17],'N':[17,17,25,21,19,17,17],
  'O':[14,17,17,17,17,17,14],'P':[30,17,17,30,16,16,16],'Q':[14,17,17,17,21,18,13],'R':[30,17,17,30,20,18,17],
  'S':[15,16,16,14,1,1,30],'T':[31,4,4,4,4,4,4],'U':[17,17,17,17,17,17,31],'V':[17,17,17,17,17,10,4],'W':[17,17,17,17,21,27,17],
  'X':[17,17,10,4,10,17,17],'Y':[17,17,10,4,4,4,4],'Z':[31,1,2,4,8,16,31],'_':[0,0,0,0,0,0,31]};
var W=132,SMALL=19,LARGE=11;
function rep(c,n){return new Array(n+1).join(c)}
function trim(s){return s.replace(/ +$/,'')||' '}
function letters(text,size){ /* a row of letters, small (size 1) or large (2): 7 or 14 lines, centred */
  text=String(text).toUpperCase().slice(0,size>1?LARGE:SMALL);
  var cell=5*size+2,start=Math.max(0,Math.floor((W-(text.length*cell-2))/2)),L=[];
  for(var r=0;r<7;r++){
    var s=rep(' ',start);
    for(var i=0;i<text.length;i++){
      var ch=text.charAt(i),g=FONT[ch]||[0,0,0,0,0,0,0];
      for(var b=4;b>=0;b--)s+=rep(g[r]>>b&1?ch:' ',size);
      if(i<text.length-1)s+='  ';
    }
    s=trim(s);for(var k=0;k<size;k++)L.push(s);
  }
  return L;
}
function bar(o){var a=rep(o.L,10)+'    ',z='    '+rep(o.L,10),d=rep(o.D,104);
  return [a+d+z,a+rep(o.D,24)+'  DIGITAL EQUIPMENT CORPORATION - VAX/VMS VERSION  KG  '+rep(o.D,25)+z,a+d+z]}
function wrap(t){ /* FILE and JOB: broken at a blank, or cut where that saves a line */
  var L=[],n=function(k){return Math.ceil(k/W)};
  while(t.length>W){
    var p=t.lastIndexOf(' ',W-1),rest=p>0?t.slice(p+1).replace(/^ +/,''):null;
    if(rest===null||n(rest.length)>n(t.length-W)){L.push(t.slice(0,W));t=t.slice(W)}
    else{L.push(t.slice(0,p).replace(/ +$/,''));t=rest}
  }
  L.push(t);return L;
}
function quals(o){ /* the job's options, in the symbiont's order, continued 12 columns in */
  var q=o.q||{},A=[];
  if(q.burst)A.push('/BURST');
  A.push(q.feed===false?'/NOFEED':'/FEED');
  if(q.copies>1)A.push('/COPIES='+q.copies+'('+(q.copy||1)+' OF '+q.copies+')');
  if(q.flag)A.push('/FLAG');
  A.push('/FORM=DEFAULT');
  if(q.header)A.push('/HEADER');
  A.push('/LENGTH=66','/LIBRARY=SYS$LIBRARY:SYSDEVCTL.TLB','/MARGIN=(BOTTOM=6)');
  if(q.space)A.push('/SPACE');
  if(q.trailer)A.push('/TRAILER');
  A.push('/TRUNCATE','/WIDTH=132');
  var L=[],s='QUALIFIERS:';
  A.forEach(function(x){if(s.length+1+x.length>=W){L.push(s);s=rep(' ',12)+x}else s+=' '+x});
  L.push(s);return L;
}
function about(o,done){ /* the FILE and JOB paragraphs, a blank line after each */
  var f='FILE '+o.spec+' '+o.fid+', LAST REVISED ON '+o.revised+', IS A '+o.blocks+' BLOCK SEQUENTIAL FILE OWNED BY UIC '+o.owner+
    '.  THE RECORDS ARE VARIABLE LENGTH WITH IMPLIED (CR) CARRIAGE CONTROL.  THE LONGEST RECORD IS '+o.longest+' BYTES.';
  var j='JOB '+o.job+' ('+o.entry+') QUEUED TO SYS$PRINT ON '+o.queued+' BY USER '+o.user+', UIC '+o.uic+', UNDER ACCOUNT '+
    (o.account||' ')+' AT PRIORITY 100, '+(done?'COMPLETED':'STARTED')+' ON PRINTER _LPA0: ON '+o.at+' FROM QUEUE SYS$PRINT.';
  return wrap(f.toUpperCase()).concat([' '],wrap(j.toUpperCase()),[' ']);
}
function fill(top,bottom,h){return top.concat(rep(' \n',Math.max(0,h-top.length-bottom.length)).split('\n').slice(0,-1),bottom)}
function names(o){ /* the flag page's file name and type */
  var n=String(o.name).toUpperCase(),t=String(o.type).toUpperCase();
  if(n.length<=LARGE&&t.length<=LARGE)return letters(n,2).concat([' ',' '],letters(t,2));
  if(n.length+t.length<SMALL)return letters(n+t,1);
  return letters(n,1).concat([' '],letters(t,1));
}
function flagBody(o,h){return fill(bar(o).concat([' ',' '],letters(o.user,1),[' ',' '],names(o)),about(o,false).concat(bar(o)),h)}
function marks(o){o.L=String.fromCharCode(65+(o.letter%26+26)%26);o.D=String((o.digit%10+10)%10);return o}
/* the pages, each with the form feed it starts with. o: user, uic, account, spec (the file's full name), name, type (".TXT;1"),
   fid, revised, blocks, owner (the file's owner's UIC), longest, job, entry, queued, at (the printer's time), letter (files
   printed before it), digit (jobs printed before it), q (burst, feed, copies, copy, flag, header, space, trailer) */
B.flag=function(o){marks(o);return '\f'+flagBody(o,58).concat([' ',' ']).join('\n')};
B.burst=function(o){
  marks(o);var v=rep('  VAX/VMS',12).slice(2),fold=[];
  for(var i=0;i<3;i++)fold.push(rep(' ',10)+v,rep(' ',14)+v);
  fold[5]+='\r '; /* the blank line after the fold is a carriage return and a blank on the last VAX/VMS line */
  return '\f'+flagBody(o,58).concat([' ',' '],fold,[' '],flagBody(o,59)).join('\n');
};
B.trailer=function(o){
  marks(o);
  var end=letters('END OF FILE',1),b=[rep(o.L,10)+'   '+rep(o.D,13)+'  ',rep(o.D,14)+'   '+rep(o.L,10)];
  for(var r=2;r<5;r++)end[r]=b[0]+(end[r].slice(28)+rep(' ',77)).slice(0,77)+b[1];
  var n=String(o.name).toUpperCase(),t=String(o.type).toUpperCase(),file=n.length+t.length<=SMALL+1?n+t:n.slice(0,SMALL-1);
  var top=end.concat([' ',' '],letters(o.user,1),[' ',' '],letters(file,1));
  var ruler='',ones=rep('1234567890',14).slice(0,W);for(var k=1;k<=13;k++)ruler+=rep(' ',9)+k%10;
  return '\f'+fill(top,quals(o).concat([' '],about(o,true),bar(o),[' ',ruler,ones]),58).join('\n');
};
})(typeof module!=='undefined'?module.exports:(function(){var E={};window.Phosphor.setup(function(P){P.vmsBanner=E});return E})());
