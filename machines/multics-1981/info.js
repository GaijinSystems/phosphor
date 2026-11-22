/* PHOSPHOR-9 terminal: machine "multics-1981", the info segments in >doc>info that help prints and list_help lists.
   They are the real ones of Multics MR12.8 dated 1981 or earlier (infosegs.js, read in the first time help or list_help
   runs), with help's paging as MR12.8 pages them; until then each is its names and its length, from the index here.
   Any other is not found, as on a system without it. A few are this terminal's own, in their form: the terminal's
   words (phosphor.info, and one for each word), and multics.info.
   Copyright (C) 2026 Gaijin Systems. GNU AGPL v3 or later; see LICENSE. */
Phosphor.setup(function(P){
  'use strict';
  var M=P.multics,DIR='/documentation/info_segments',WHEN=new Date(P.systemDate.getTime()-86400000*30);
  /* the real ones: their names, and their lines in info */
  var IDX='runoff,rf:152 ready_off,rdf:5 ready_on,rdn:5 ready,rdy:15';
  var REAL=IDX.split(' ').filter(Boolean).map(function(x){var p=x.split(':');return {names:p[0].split(','),total:+p[1]}});
  var INFO=null,OWN=[]; /* INFO: name -> {dir, names, total, pages, q, brief}, once infosegs.js is in */
  function parse(){
    if(INFO||!M.INFOSRC)return INFO;
    INFO={};var cur=null;
    M.INFOSRC.replace(/^\n/,'').replace(/\n$/,'').replace(/\\x60/g,'`').split('\n').forEach(function(l){ /* \x60: a backquote, which the text may not hold as it is */
      var m=/^@@ (\S+) (.*)$/.exec(l);
      if(m){cur={dir:m[1],names:m[2].split(' '),pages:[[]],q:[],brief:null};cur.names.forEach(function(n){if(!P.has(INFO,n))INFO[n]=cur});return}
      if(!cur)return;
      if(l==='@b'){cur.brief=[];return}
      if(cur.brief){cur.brief.push(l);return}
      m=/^@\?(\d+) (.*)$/.exec(l);
      if(m){cur.q.push({t:m[2],n:+m[1]});cur.pages.push([]);return}
      cur.pages[cur.pages.length-1].push(l);
    });
    Object.keys(INFO).forEach(function(n){var I=INFO[n];I.total=+(/(\d+) lines? in info\)$/.exec(I.pages[0][1]||'')||[0,0])[1]});
    OWN.forEach(function(I){I.names.forEach(function(n){INFO[n]=I})}); /* this terminal's own, over any of the same name */
    return INFO;
  }
  M.info=function(name){var I=parse();return I&&P.has(I,name)?I[name]:null};
  M.infoList=function(){ /* each info's names, primary first, in order of the primary name */
    var I=parse(),seen=[],L=[];
    if(!I)return L;
    Object.keys(I).forEach(function(n){if(seen.indexOf(I[n])<0){seen.push(I[n]);L.push(I[n].names)}});
    return L.sort(function(a,b){return a[0]<b[0]?-1:a[0]>b[0]?1:0});
  };
  function text(I){ /* the info's lines, as help -all prints them after its heading */
    var L=[];
    I.pages.forEach(function(p,j){
      if(j<I.q.length){p=p.slice(0,p.length-(/^ /.test(I.q[j].t)?1:0));if(p.length&&p[p.length-1]==='')p=p.slice(0,-1)}
      L=L.concat(j?p:p.slice(3));
    });
    return L;
  }
  function seg(names,total,body){
    var n=P.put(DIR+'/'+names[0]+'.info','f',{owner:'Initializer',date:WHEN,body:body,acl:[['r','*.*.*']]});
    M.names(n,names.slice(1).map(function(x){return x+'.info'}));
  }
  REAL.forEach(function(r){
    seg(r.names,r.total,function(){
      var I=M.info(r.names[0]);if(I)return text(I);
      var b=[];for(var i=0;i<r.total;i++)b.push('');return b; /* not read in yet */
    });
  });
  /* this terminal's own, in the form of the real ones: a date line, then paragraphs with a title, filled to 70 */
  function fill(s){
    var out=[],l='';
    s.split(/\s+/).filter(Boolean).forEach(function(w){if(!l){l=w;return}var g=/[.:?!]$/.test(l)?2:1;if(l.length+g+w.length>70){out.push(l);l=w}else l+=' '.repeat(g)+w});
    if(l)out.push(l);return out;
  }
  function own(names,date,paras){
    var body=[date+'  '+names.join(', ')];
    paras.forEach(function(p){body.push('');body=body.concat(typeof p==='string'?fill(p):p)});
    var I={dir:'>doc>info',names:names,total:body.length,q:[],brief:null,
      pages:[['','>doc>info>'+names[0]+'.info   ('+body.length+' lines follow; '+body.length+' lines in info)',''].concat(body)]};
    OWN.push(I);
    seg(names,body.length,function(){return body});
  }
  var TERMS={about:'what this terminal\'s owner has to say',source:'where the terminal\'s own program can be had',sound:'the keys\' clicks: sound on, or sound off',
    fill:'the screen as big as the window allows, and back again',effects:'how hard the tube works: effects auto, full or lite',connect:'another machine on the line: connect, then its name'};
  var words=Object.keys(TERMS).filter(function(k){return P.has(P.cmds,k)&&!(k==='connect'&&P.allowed.length<2)});
  own(['phosphor'],'1980-06-02',['The terminal\'s words:  these are answered by the terminal itself, not by Multics, whatever system it is connected to.',
    words.map(function(k){return '   '+(k+'          ').slice(0,10)+TERMS[k]}),'For one of them, type:  help WORD']);
  words.forEach(function(k){
    own([k],'1980-06-02',['Syntax:  '+k+(k==='sound'?' on|off':k==='effects'?' {auto|full|lite}':k==='connect'?' {machine}':''),'Function:  '+TERMS[k]+'.','Notes:  The terminal answers this, not Multics.']);
  });
  own(['multics'],'1978-09-15',['Multics:  the Multiplexed Information and Computing Service.  Project MAC at MIT, Bell Telephone Laboratories and General Electric began it in 1965.  Bell Labs left in 1969; Honeywell, which bought General Electric\'s computer business in 1970, sells it now.',
    'Features:  a single-level store, where a segment is both memory and file; dynamic linking; rings of protection; an access control list on every entry; and a supervisor written almost entirely in PL/I.',
    'Notes:  The people Bell Labs took home wrote a smaller system on a PDP-7, and named it after this one, more or less.']);
});
