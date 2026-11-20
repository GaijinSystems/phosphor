/* PHOSPHOR-9 terminal: machine "cpm-1982", its disk wrecked and put right again (destroy: yes in machine.js).
   Copyright (C) 2026 Gaijin Systems. GNU AGPL v3 or later; see LICENSE.

   CP/M 2.2 has one user and no protection: whoever is at the console may do anything to the disk. What wrecks it,
   and what follows, as z80pack's CP/M 2.2 does it (seen running there):
   - ERA *.* (once STAT *.* $R/W has cleared the files' R/O) takes every file in the user area. The system tracks are
     not files: a cold or warm boot still comes up to A>, and every program is NAME? from then on.
   - SYSGEN with no source (RETURN at SOURCE DRIVE NAME) writes whatever is in memory at 0900H onto the system tracks:
     the system MOVCPM left there, or the remains of the last program. A program of the visitor's may do the same
     through the BIOS's WRITE (cpm80.js), and SAVE, PIP or DDT may put any bytes in any file.
   - with the CCP and BDOS on the system tracks not the system, the next warm boot (SYSGEN's own RETURN TO REBOOT, a
     program's end, CTRL-C in a program) loads them and runs them: nothing more comes. At the next cold boot the
     machine's boot ROM reads the loader in the first sector and jumps to it; with the loader or the BIOS not the
     system, nothing at all comes; with only the CCP and BDOS bad, the BIOS signs on and then nothing (on z80pack,
     whatever the rest of the CCP happens to do: zeros over part of it there gave a stray Bdos Err On A: Select).
   - the way back is the one of the day: boot the CP/M distribution diskette, SYSGEN from it onto the machine's own disk,
     and PIP the programs back onto it (B:=*.COM). The owner's hands are the terminal's word DISK: DISK DIST puts the
     distribution diskette in drive A and this machine's own disk in drive B (its unreadable disk taken out) and
     presses reset; DISK OWN puts the own disk back in A and presses reset. What is done to the distribution diskette
     itself is not kept: it is the owner's working copy, and goes in each time as it came. What is lost from the own
     disk and not on the distribution diskette (TERM, the games, the site's files) comes back only when the browser's
     data for the site is cleared, as the disk comes. */
(function(P){
'use strict';
var W=null;
var distImg=null,distBad=null; /* the distribution diskette's system tracks, as this start has them */
/* the distribution diskette: DRI's programs, at the sizes fs.js gives them */
var DIST=[['asm.com',8192,1],['ddt.com',4864,1],['dump.com',512,1],['ed.com',6656,1],['load.com',1792,1],['movcpm.com',9856],
  ['pip.com',7424,1],['stat.com',5248,1],['submit.com',1280,1],['sysgen.com',1408],['xsub.com',768,1]];
function on(){return !!(W&&W.on)}
function state(){return on()&&W.state()||{}}
function dim(t){P.typeLine(t,'dim')}
function blankTrack(img){for(var i=52*128;i<img.length;i++)if(img.charCodeAt(i)!==0xE5)return false;return true}
function own(d){return P.cpmDisk.dist?d==='B':d!=='B'}
P.cpmDisk={
  dist:false, /* the distribution diskette is in drive A, this machine's own disk in drive B */
  b:null, /* while it is: the own disk's files */
  get:function(d){ /* the system tracks of the disk in drive d: a string of 104 records, or null as they came */
    if(!own(d))return distImg;
    if(!on())return null; /* a site that has switched destroy off: the system tracks stay as they came */
    var s=state().sys;
    try{return typeof s==='string'?atob(s):null}catch(e){return null}
  },
  put:function(d,img,k){ /* written: what of it is not the system; k, the memory size of a system MOVCPM made other than 64K */
    var x=P.cpm80.damage(img),good=!x.loader&&!x.ccp&&!x.bios,as=good&&blankTrack(img)?null:img;
    if(!own(d)){distImg=as;distBad=x;return}
    if(!on())return;
    W.mark({sys:as===null?null:btoa(as),loader:x.loader||null,ccp:x.ccp||null,bios:x.bios||null,k:good&&k&&k!==64?k:null});
  },
  bad:function(d){ /* what of the system tracks of the disk in drive d is not the system */
    if(!own(d))return distBad||{};
    if(!on())return {};
    var s=state();return {loader:!!s.loader,ccp:!!s.ccp,bios:!!s.bios};
  },
  warmFails:function(){return !!P.cpmDisk.bad('A').ccp}, /* the warm boot loads the CCP and BDOS from drive A */
  hang:function(){ /* the processor runs what it loaded: nothing more comes */
    P.queue(function(){dim('(nothing more comes. a reload starts the machine again.)');return new Promise(function(){})});
  },
  copyIn:function(K,L){copyIn(K,L)},
  copied:function(F){ /* programs PIP has put on the own disk in drive B, to be on it when it is in drive A again */
    if(!on())return;
    var c=state().copied;c=(Array.isArray(c)?c:[]).filter(function(x){return F.every(function(f){return f.n!==x.n})});
    W.mark({copied:c.concat(F)});
  }
};
function copyIn(K,L){ /* the files PIP copied, onto the disk whose files K are: DRI's programs by name, any other by its bytes */
  if(!Array.isArray(L))return;
  var R=P.root.kids;P.root.kids=K;
  try{L.forEach(function(x){
    if(!x||typeof x.n!=='string'||!/^[^\s\/.]{1,8}(\.[^\s\/.]{1,3})?$/.test(x.n)||!Number.isInteger(x.s))return;
    var o={bin:true,size:x.s};
    if(typeof x.d==='string'&&DIST.some(function(f){return f[2]&&f[0]===x.d}))o.dri=x.d;
    else if(typeof x.b==='string'){try{o.body=[atob(x.b)];o.size=o.body[0].length}catch(e){return}}
    P.sys('/'+x.n,'f',o);
    K[x.n].user=0;
  })}finally{P.root.kids=R}
}

/* ---------- the start ---------- */
P.setup(function(){
  W=P.wreck;
  if(!on())return;
  W.boot=start;
  /* the damage as kept, read before the engine has its key (the files' key, with damage for files), so that the sign-on
     can be left out: with the loader or the BIOS not the system, or another size of system, the start types its own */
  var d=location.pathname.replace(/[^\/]*$/,''),s=P.saved((P.machine||'cpm')+'/damage'+(d==='/'?'':':'+d));
  if(s&&typeof s==='object'&&!s.dist&&(s.loader||s.bios||s.k)){P.profile.raw.banner=[];P.profile.sec.banner=[]}
});
function start(){
  var s=state();
  if(s.dist){P.queue(dist);return true}
  if(s.copied){copyIn(P.root.kids,s.copied);W.mark({copied:null})} /* PIP's copies, made while the disk was in drive B */
  if(s.k&&!s.loader&&!s.bios){signOn(s.k);if(!s.ccp)return false}
  if(!s.loader&&!s.bios&&!s.ccp)return false;
  P.queue(function(){
    P.pause(3000);
    dim('(nothing more comes. the owner puts the CP/M 2.2 distribution diskette in drive A and this machine\'s own disk in drive B, and presses reset.)');
    W.mark({dist:true});
    P.pause(1500);
    signOn(64);
    P.queue(dist);
  });
  return true;
}
function signOn(k){P.typeLine(k+'k CP/M vers 2.2','',null,{speed:.5});P.typeLine('')} /* the BIOS's, as the banner has it */
function dist(){ /* the distribution diskette's CCP: its files in drive A, the own disk's in B */
  P.cpmDisk.dist=true;
  var K=P.cpmDisk.b=P.root.kids;
  copyIn(K,state().copied);
  P.root.kids={};
  DIST.forEach(function(f){P.sys('/'+f[0],'f',f[2]?{bin:true,size:f[1],dri:f[0]}:{bin:true,size:f[1]})});
  ccp();
}
function ccp(){P.ask('A>',function(l){if(l&&l.trim())P.exec(l);P.queue(ccp)})}

/* ---------- the owner's hands: the terminal's word DISK ---------- */
P.command({names:['disk'],help:"the owner's diskettes",terminal:true,noHelpFlag:true,enabled:function(p){return !!p.destroy},run:function(a,raw,w){
  var x=(w[1]||'').toLowerCase(),d=P.cpmDisk.dist;
  if(x==='dist'&&!d){W.mark({dist:true});P.queue(function(){location.reload()});return}
  if(x==='own'&&d){W.mark({dist:null});P.queue(function(){location.reload()});return}
  if(d)P.say(['drive a holds the cp/m 2.2 distribution diskette, drive b this machine\'s own disk.',
    'disk own: the owner puts the own disk back in drive a, and presses reset.']);
  else P.say(['drive a holds this machine\'s own disk, drive b a disk that cannot be read.',
    'disk dist: the owner puts the cp/m 2.2 distribution diskette in drive a and the own disk in drive b, and presses reset.']);
}});
})(window.Phosphor);
