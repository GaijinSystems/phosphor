/* PHOSPHOR-9 terminal: machine "multics-1981", the PL/I and FORTRAN compilers: pl1 and fortran read a source segment,
   report what is wrong with it as the compilers do, and, unless an error of severity 3 was found, make an object
   segment in the working directory, which runs when its name is typed. The languages are subsets: for PL/I,
   procedures (external and internal), declare (fixed, float, binary, decimal, character, varying, bit, arrays,
   initial, entry, file, builtin), assignment, call, if/then/else, do groups and loops, goto, return, stop,
   put list/edit/skip, get list, and the common builtin functions, with ioa_ for formatted output; for FORTRAN,
   the free-form source Multics takes, integer, real, double precision, logical, character, dimension, assignment,
   if (logical and block), do loops, goto, continue, print, write and read with format statements or *, stop, end,
   and the intrinsic functions. A QUIT stops a program, and start goes on with it. Loaded the first time either
   compiler or a program they made runs.
   Copyright (C) 2026 Gaijin Systems. GNU AGPL v3 or later; see LICENSE.
   The texts of the diagnostics (MSG and FMSG below) are those of pl1_error_messages_ and fort_message_table, from
   the Multics sources, which carry these notices:
     Copyright, (C) Honeywell Information Systems Inc., 1982
     Copyright, (C) Honeywell Limited, 1983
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
   of MIT, Bell Laboratories, General Electric, Honeywell and Bull to the development of the system.)
   The layout of the diagnostics follows pl1_error_print.pl1; the output formats are those of programs compiled
   and run under MR12.8 on the DPS8M simulator. The code is new. */
Phosphor.setup(function(P){
'use strict';
var M=P.multics,S=M.S;
var pending=null; /* a program stopped by a QUIT, which start goes on with */
var R0=M.resume,D0=M.drop;
M.resume=function(){if(pending){var p=pending;pending=null;p();return true}return R0()};
M.drop=function(){pending=null;D0()};

/* ---------- the diagnostics, as the compilers word them ---------- */
var MSG={
  1:[3,'A syntax error has been found in this statement.  Processing of the statement has been terminated.'],
  2:[3,'Excess left parentheses have been found in this statement.  Processing of the statement has been terminated.'],
  3:[3,'A syntax error has been found in this declare statement.  Processing will continue with what appears to be the next declaration.'],
  4:[3,'Excess right parentheses have been found in this statement.'],
  7:[3,'An unrecognizable attribute has been found in the declaration of $.'],
  49:[3,'The right-hand-side of this apparent assignment statement is not an expression.'],
  54:[3,'The identifier $ appears as a label prefix on more than one statement in the same block.'],
  64:[2,'The undeclared identifier $ has been used as an entry but is not a builtin function known to this implementation.  It has been declared as an external entry constant.'],
  75:[1,'The undeclared identifier $ has been contextually declared as a file constant.  It will acquire default attributes.'],
  76:[2,'The identifier $ has been multiply declared.  References to it may not have been properly resolved.'],
  77:[1,'The undeclared identifier $ has been declared by implication.  It will acquire default attributes.'],
  87:[3,'$ has been invoked with the wrong number of arguments.'],
  96:[3,'A statement must begin with an identifier or semicolon, not a $.'],
  99:[2,'Text follows the logical end of the program.  Check for a premature end statement.'],
  101:[2,'The source program had insufficient end statements.  One has been supplied.'],
  121:[3,'The number of arguments used in a reference to the builtin function $ is not equal to the number of arguments required by that function.'],
  145:[3,'The left hand side of an assignment operator cannot be an expression or a label constant.'],
  150:[2,'This else clause has no if statement preceding it and has been ignored.  Check for a missing end statement.'],
  180:[4,'The first statement of a program must be a procedure statement.'],
  230:[3,'$ has been used in a context which requires a label value.'],
  254:[3,'A data list is required in this get or put statement.  Only the get data or put data statement can be written without a data list.'],
  255:[3,'The "edit" or "list" keywords of a get or put statement must be followed by a parenthesized data list.  $ was found in place of the left parenthesis.'],
  361:[2,'The last statement of the source program does not end in a semicolon.  One has been supplied.'],
  362:[3,'The source segment $ ends while in a string constant.  The string has been closed.'],
  401:[3,'An invalid occurrence of an else clause.'],
  407:[3,'The control variable of a do statement was not followed by an equal sign.  Iteration has been omitted.'],
  417:[2,'The identifier $ following the keyword "end" on an end statement could not be matched with a previous label on a do, begin, or procedure statement.'],
  431:[2,'The keyword "then" is missing from an if statement.'],
  445:[3,'The keyword "call" is not followed by an identifier in a call statement.']
};
var FMSG={
  1:[3,'This segment contains no FORTRAN statements, just comment lines.'],
  6:[3,'Syntax error in ^a statement. Text follows logical end of statement.'],
  8:[3,'The do loop ending with ^a has not been terminated.'],
  11:[3,'Syntax error. A right parenthesis is required in place of ^a.'],
  12:[3,'The label ^a has been referenced but not declared.'],
  32:[3,'This is not an assignment statement and ^a is not a known keyword.'],
  37:[3,'Syntax error. A format statement must have a statement label.'],
  70:[3,'The statement label ^a has been previously defined. This definition is ignored.'],
  102:[3,'Syntax error. Unexpected occurance of ^a.'],
  140:[3,'The end statement is missing.']
};
function wrap(text,w){ /* words, a blank between, as many to a line as go in w columns */
  var L=[],cur='';
  text.split(/\s+/).forEach(function(x){
    if(!x)return;
    if(!cur)cur=x;else if(cur.length+1+x.length<=w)cur+=' '+x;else{L.push(cur);cur=x}
  });
  if(cur)L.push(cur);
  return L;
}

/* ---------- output: a line that grows until a newline ends it ---------- */
function Stream(){
  var line='';
  return {
    put:function(s){
      var parts=String(s).split('\n');
      for(var i=0;i<parts.length-1;i++){M.out(line+parts[i]);line=''}
      line+=parts[parts.length-1];
    },
    col:function(){return line.length},
    flush:function(){if(line){M.out(line);line=''}}
  };
}
function RunErr(name,extra){this.name=name;this.extra=extra}

/* ---------- the object segments ---------- */
function objectFor(srcN,srcName,lang,prog){
  var name=srcName.replace(/\.(pl1|fortran)$/,''),abs=M.join(P.st.cwd,name),n=M.node(abs),ok;
  ok=M.write(abs,[]);
  if(ok!==true){M.err(lang+': '+ok+' '+M.mp(abs));return}
  n=M.node(abs);
  n.bin=true;n.recs=1;n.obj={lang:lang,src:P.text(srcN).slice(),name:name};
  n.acl=[['re',S.person+'.'+S.project+'.*'],['re','*.SysDaemon.*']];
  M.changed();
}
M.runObject=function(n,args,typed){ /* a program that pl1 or fortran made: it runs until it ends, an error, or a QUIT */
  var o=n.obj,prog;
  try{prog=o.lang==='pl1'?pl1Compile(o.src,o.name).prog:ftCompile(o.src,o.name).prog}catch(e){prog=null}
  if(!prog){M.err('Error:  Bad object segment. '+M.mp(P.pathOf(n)));return}
  var where=M.mp(P.pathOf(n)),st=Stream();
  var gen=o.lang==='pl1'?pl1Run(prog,st,where,args):ftRun(prog,st,where);
  drive(gen,st,where);
};
function drive(gen,st,where){
  var level=S.level,input=null,result;
  P.queue(function step(){
    return new Promise(function(res){
      (function go(){
        try{
          var t=Date.now();
          for(;;){
            var r=gen.next(input);input=null;
            if(r.done){st.flush();res();return}
            if(r.value&&r.value.read){ /* get list, read: a line from the terminal */
              st.flush();
              P.ask(r.value.prompt||'',function(l){
                if(l===P.INT||l===null){M.quitHere(l===P.INT?l:null);if(l===P.INT){pending=function(){input='';drive(gen,st,where)}}return}
                input=String(l);drive(gen,st,where);
              },true);
              res();return;
            }
            if(Date.now()-t>40)break;
          }
          st.flush();
          P.sleep(0).then(function(){
            if(S.level!==level||S.quit){pending=function(){drive(gen,st,where)};res();return} /* a QUIT: the program waits at the new level */
            go();
          });
        }catch(e){
          st.flush();
          if(e instanceof RunErr){
            S.level++;
            M.err('');
            M.err('Error:  '+e.name+' condition by '+where+(e.line?'|'+((e.line*7+13)&0o777).toString(8)+' (line '+e.line+')':''));
            if(e.extra)e.extra.forEach(function(x){M.err(x)});
            M.err('system handler for error returns to command level');
            res();return;
          }
          throw e;
        }
      })();
    });
  });
}

/* =================================================================================================================
   PL/I
   ================================================================================================================= */
var KEYW=/^(dcl|declare|proc|procedure|call|put|get|if|do|end|goto|go|return|stop|begin|else|on|revert|signal|format|entry|allocate|free|close|open)$/;
var BUILTINS={abs:1,mod:2,max:-2,min:-2,sqrt:1,sin:1,cos:1,tan:1,atan:-1,exp:1,log:1,log10:1,floor:1,ceil:1,trunc:1,round:2,fixed:-1,float:-1,
  length:1,substr:-2,index:2,verify:2,search:2,ltrim:-1,rtrim:-1,copy:2,reverse:1,translate:-2,char:-1,character:-1,bit:-1,divide:-3,
  sign:1,hbound:2,lbound:2,dim:2,date:0,time:0,null:0,binary:-1,bin:-1,decimal:-1,dec:-1,unspec:1,string:1,collate:0,high:1,low:1,before:2,after:2,
  min0:-2,maxlength:1,rank:1,byte:1,addr:1,clock:0,vclock:0};
function plLex(src,name,diag){ /* tokens with the line each is on */
  var T=[],i=0,line=1,s=src;
  while(i<s.length){
    var c=s.charAt(i);
    if(c==='\n'){line++;i++;continue}
    if(/\s/.test(c)){i++;continue}
    if(c==='/'&&s.charAt(i+1)==='*'){var e=s.indexOf('*/',i+2);if(e<0)e=s.length;for(var k=i;k<e;k++)if(s.charAt(k)==='\n')line++;i=e+2;continue}
    if(c==='"'){
      var v='',j=i+1,ln=line;
      for(;;){
        if(j>=s.length){diag(362,ln,name);break}
        var d=s.charAt(j);
        if(d==='"'){if(s.charAt(j+1)==='"'){v+='"';j+=2;continue}j++;break}
        if(d==='\n')line++;
        v+=d;j++;
      }
      if(/^b[1-4]?$/i.test(s.slice(j).match(/^[bB][1-4]?(?![A-Za-z0-9_$])/)?s.slice(j).match(/^[bB][1-4]?/)[0]:'x')){j+=s.slice(j).match(/^[bB][1-4]?/)[0].length;T.push({t:'bit',v:v.replace(/[^01]/g,''),line:ln});i=j;continue}
      T.push({t:'str',v:v,line:ln});i=j;continue;
    }
    var m;
    if((m=s.slice(i).match(/^(\d+\.?\d*|\.\d+)([eE][+-]?\d+)?([bB](?![A-Za-z0-9_$]))?/))){
      var txt=m[0],isFloat=!!m[2]||txt.indexOf('.')>=0;
      T.push({t:'num',v:parseFloat(m[1]+(m[2]||'')),fl:!!m[2],dot:txt.indexOf('.')>=0,line:line,s:txt});i+=txt.length;continue;
    }
    if((m=s.slice(i).match(/^[A-Za-z][A-Za-z0-9_$]*/))){T.push({t:'id',v:m[0],line:line});i+=m[0].length;continue}
    if((m=s.slice(i).match(/^(\*\*|\|\||\^=|\^<|\^>|<=|>=|->|[-+*\/=<>&|^(),;:.%])/))){T.push({t:'op',v:m[0],line:line});i+=m[0].length;continue}
    T.push({t:'bad',v:c,line:line});i++;
  }
  return T;
}
function pl1Compile(lines,name){
  var src=lines.join('\n'),D=[],seen={};
  function diag(num,line,tok,stmt){D.push({n:num,line:line,tok:tok,stmt:stmt})}
  var T=plLex(src,name+'.pl1',function(n,l,t){diag(n,l,t?'"'+t+'"':null)});
  /* statements: the tokens up to each semicolon */
  var ST=[],cur=[];
  T.forEach(function(t){if(t.t==='op'&&t.v===';'){ST.push(cur);cur=[]}else cur.push(t)});
  if(cur.length){diag(361,cur[0].line,null);ST.push(cur)}
  function srcOf(st){ /* the statement as written, for SOURCE: */
    if(!st||!st.length)return '';
    var L=lines[st[0].line-1]||'';
    return L.replace(/^\s+/,'');
  }
  var pos=0,prog=null,decl={},scopes=[],procs={};
  function err(n,st,tok){diag(n,st&&st.length?st[0].line:0,tok,st)}
  /* ---------- expressions ---------- */
  function Parser(toks,st){
    var p=0;
    function peek(v){var t=toks[p];return t&&t.t==='op'&&t.v===v}
    function next(){return toks[p++]}
    function expect(v){if(peek(v)){p++;return true}throw 'syntax'}
    function prim(){
      var t=next();
      if(!t)throw 'syntax';
      if(t.t==='num')return {k:'num',v:t.v,fl:t.fl,dot:t.dot};
      if(t.t==='str')return {k:'str',v:t.v};
      if(t.t==='bit')return {k:'bit',v:t.v};
      if(t.t==='op'&&t.v==='('){var e=expr();expect(')');return e}
      if(t.t==='op'&&(t.v==='-'||t.v==='+'||t.v==='^')){var a=pow();return {k:'un',op:t.v,a:a}}
      if(t.t==='id'){
        var r={k:'ref',name:t.v.toLowerCase(),args:null,line:t.line,tok:t.v};
        if(peek('(')){p++;r.args=[];if(!peek(')')){do{r.args.push(expr())}while(peek(',')&&++p)}expect(')')}
        return r;
      }
      throw 'syntax';
    }
    function pow(){var a=prim();if(peek('**')){p++;var b=unary();return {k:'bin',op:'**',a:a,b:b}}return a}
    function unary(){if(peek('-')||peek('+')||peek('^')){var o=next().v;return {k:'un',op:o,a:unary()}}return pow()}
    function mul(){var a=unary();while(peek('*')||peek('/')){var o=next().v;a={k:'bin',op:o,a:a,b:unary()}}return a}
    function add(){var a=mul();while(peek('+')||peek('-')){var o=next().v;a={k:'bin',op:o,a:a,b:mul()}}return a}
    function cat(){var a=add();while(peek('||')){p++;a={k:'bin',op:'||',a:a,b:add()}}return a}
    function cmp(){var a=cat();while(peek('=')||peek('^=')||peek('<')||peek('>')||peek('<=')||peek('>=')||peek('^<')||peek('^>')){var o=next().v;a={k:'bin',op:o,a:a,b:cat()}}return a}
    function and(){var a=cmp();while(peek('&')){p++;a={k:'bin',op:'&',a:a,b:cmp()}}return a}
    function expr(){var a=and();while(peek('|')){p++;a={k:'bin',op:'|',a:a,b:and()}}return a}
    return {expr:expr,peek:peek,next:next,expect:expect,at:function(){return p},set:function(x){p=x},end:function(){return p>=toks.length},prim:prim};
  }
  /* ---------- statements ---------- */
  function kw(st,i){var t=st[i];return t&&t.t==='id'?t.v.toLowerCase():null}
  function isAssign(st,j){ /* an identifier, maybe subscripted, then = at the top level */
    if(!st[j]||st[j].t!=='id')return false;
    var n1=st[j+1];if(!n1||n1.t!=='op'||!/^(=|\(|,|->|\.)$/.test(n1.v))return false; /* do i = ...: a keyword, then a name */
    var d=0;
    for(var i=j+1;i<st.length;i++){var t=st[i];if(t.t!=='op')continue;if(t.v==='(')d++;else if(t.v===')')d--;else if(d===0)return t.v==='='||t.v===','&&!(kw(st,j)==='dcl'||kw(st,j)==='declare');}
    return false;
  }
  var blocks=[]; /* do, begin and procedure being built */
  function parseDcl(st,i){ /* dcl a fixed bin, (b, c) char (8) varying init ("x"), ... */
    var p=Parser(st,st);p.set(i);
    function attrs(){
      var a={type:null,base:null,prec:null,len:null,varying:false,dims:null,init:null,entry:false,file:false,builtin:false,ext:false,label:false,ptr:false,bad:null};
      while(!p.end()&&!p.peek(',')&&!p.peek(')')){
        var t=p.next();
        if(t.t==='op'&&t.v==='('){ /* dimensions */
          var dims=[];do{var lo=p.expr();if(p.peek(':')){p.next();dims.push([lo,p.expr()])}else dims.push([{k:'num',v:1},lo])}while(p.peek(',')&&p.next());
          p.expect(')');a.dims=dims;continue;
        }
        if(t.t!=='id'){throw 'dcl'}
        var w=t.v.toLowerCase();
        if(w==='fixed'||w==='float'){a.type=w}
        else if(w==='bin'||w==='binary'||w==='dec'||w==='decimal'){a.base=w.slice(0,3);if(!a.type)a.type='fixed'}
        else if(w==='real'||w==='aligned'||w==='unaligned'||w==='unal'||w==='automatic'||w==='auto'||w==='static'||w==='internal'||w==='int'||w==='signed'||w==='unsigned'||w==='constant'||w==='parameter'||w==='parm'){}
        else if(w==='external'||w==='ext')a.ext=true;
        else if(w==='char'||w==='character'||w==='bit'){a.type=w==='bit'?'bit':'char';a.len=1;if(p.peek('(')){p.next();if(p.peek('*')){p.next();a.len=-1}else a.len=p.expr();p.expect(')')}}
        else if(w==='varying'||w==='var')a.varying=true;
        else if(w==='init'||w==='initial'){p.expect('(');a.init=[];do{var rep=null;if(p.peek('(')){var at=p.at();p.next();rep=p.expr();p.expect(')');if(p.peek(',')||p.peek(')')){p.set(at);rep=null}}a.init.push({rep:rep,e:p.expr()})}while(p.peek(',')&&p.next());p.expect(')')}
        else if(w==='entry'){a.entry=true;if(p.peek('(')){var d=0;do{var x=p.next();if(x.t==='op'&&x.v==='(')d++;if(x.t==='op'&&x.v===')')d--}while(d>0&&!p.end())}}
        else if(w==='options'||w==='returns'){p.expect('(');var dd=1;while(dd>0&&!p.end()){var y=p.next();if(y.t==='op'&&y.v==='(')dd++;if(y.t==='op'&&y.v===')')dd--}}
        else if(w==='file'||w==='stream'||w==='print'||w==='output'||w==='input')a.file=true;
        else if(w==='builtin')a.builtin=true;
        else if(w==='label')a.label=true;
        else if(w==='pointer'||w==='ptr'||w==='offset')a.ptr=true;
        else if(w==='condition'||w==='cond'||w==='area'||w==='based'||w==='like'||w==='defined'||w==='def'||w==='controlled'||w==='ctl'){a.other=true;if(p.peek('(')){p.next();var e3=1;while(e3>0&&!p.end()){var z=p.next();if(z.t==='op'&&z.v==='(')e3++;if(z.t==='op'&&z.v===')')e3--}}else if(w==='like'||w==='defined'||w==='def')p.next()}
        else{a.bad=a.bad||w;}
        if(p.peek('(')&&(a.type==='fixed'||a.type==='float')&&a.prec===null){p.next();a.prec=p.expr();if(p.peek(',')){p.next();a.scale=p.expr()}p.expect(')')}
      }
      return a;
    }
    function one(){
      var names=[];
      if(p.peek('(')){p.next();do{var t=p.next();if(!t||t.t!=='id')throw 'dcl';names.push(t.v.toLowerCase())}while(p.peek(',')&&p.next());p.expect(')')}
      else{var t2=p.next();if(!t2||t2.t!=='id')throw 'dcl';names.push(t2.v.toLowerCase())}
      /* a level number: structures are not here */
      var a=attrs();
      names.forEach(function(n){
        if(a.bad){err(7,st,'"'+n+'"')}
        var sc=scopes[scopes.length-1];
        if(P.has(sc.decl,n))err(76,st,'"'+n+'"');
        sc.decl[n]=Object.assign({},a,{name:n});
      });
    }
    try{
      do{one()}while(p.peek(',')&&p.next());
      if(!p.end())throw 'dcl';
    }catch(e){if(e==='dcl'||e==='syntax')err(3,st,null);else throw e}
  }
  function parseStmt(){ /* one statement and what it takes with it: a then, a do group; null at the end */
    if(pos>=ST.length)return null;
    var st=ST[pos++],labels=[],i=0;
    while(st[i]&&st[i].t==='id'&&st[i+1]&&st[i+1].t==='op'&&st[i+1].v===':'){labels.push(st[i].v.toLowerCase());i+=2}
    var node=stmt(st,i,labels);
    if(node)node.labels=labels,node.line=st.length?st[0].line:0,node.src=srcOf(st),node.st=st;
    return node;
  }
  function stmt(st,i,labels){
    if(i>=st.length)return {k:'null'};
    var w=kw(st,i);
    if(!w){var t=st[i];err(96,st,t.t==='str'?'"'+t.v+'"':t.v);return {k:'null'}}
    if(isAssign(st,i)&&!(w==='if'&&false))return assign(st,i);
    var p=Parser(st,st);p.set(i+1);
    switch(w){
      case 'dcl':case 'declare':parseDcl(st,i+1);return {k:'null',dcl:true};
      case 'proc':case 'procedure':{
        if(!labels.length){err(1,st);return {k:'null'}}
        var params=[];
        if(p.peek('(')){p.next();if(!p.peek(')'))do{params.push(p.next().v.toLowerCase())}while(p.peek(',')&&p.next());p.expect(')')}
        var pr={k:'proc',name:labels[0],params:params,body:[],decl:{},procs:{},labels:{},labs:labels};
        if(scopes.length)scopes[scopes.length-1].procs[labels[0]]=pr;
        scopes.push(pr);
        block(pr.body,pr);
        scopes.pop();
        return pr;
      }
      case 'begin':{var b={k:'do',body:[],labs:labels};block(b.body,b);return b}
      case 'do':return doStmt(st,p,labels);
      case 'end':{
        var lab=st[i+1];
        if(lab&&lab.t==='id'){var L=lab.v.toLowerCase();if(!blocks.some(function(x){return x.labs&&x.labs.indexOf(L)>=0}))err(417,st,'"'+lab.v+'"')}
        return {k:'end'};
      }
      case 'if':{
        var thenAt=-1,d=0;
        for(var j=i+1;j<st.length;j++){var x=st[j];if(x.t==='op'&&x.v==='(')d++;if(x.t==='op'&&x.v===')')d--;if(d===0&&x.t==='id'&&x.v.toLowerCase()==='then'){thenAt=j;break}}
        if(thenAt<0){err(431,st);return {k:'null'}}
        var cp=Parser(st.slice(i+1,thenAt),st),c;
        try{c=cp.expr();if(!cp.end())throw 'syntax'}catch(e){if(e!=='syntax')throw e;err(1,st);return {k:'null'}}
        var inner=st.slice(thenAt+1),then;
        if(inner.length){then=stmt(inner,0,[])}else{then=parseStmt()}
        if(then&&then.line===undefined){then.line=st[0].line;then.src=srcOf(st);then.labels=[]}
        var node={k:'if',c:c,then:then,els:null};
        /* else: the next statement */
        if(pos<ST.length&&kw(ST[pos],0)==='else'){
          var es=ST[pos++],rest=es.slice(1);
          var el;
          if(rest.length)el=stmt(rest,0,[]);else el=parseStmt();
          if(el&&el.line===undefined){el.line=es[0].line;el.src=srcOf(es);el.labels=[]}
          node.els=el;
        }
        return node;
      }
      case 'else':err(150,st);return {k:'null'};
      case 'call':{
        var t=st[i+1];
        if(!t||t.t!=='id'){err(445,st);return {k:'null'}}
        try{var r=p.prim();if(!p.end())throw 'syntax';return {k:'call',ref:r}}catch(e){if(e!=='syntax')throw e;err(1,st);return {k:'null'}}
      }
      case 'goto':case 'go':{
        var q=i+1;if(w==='go'&&kw(st,q)==='to')q++;
        var lt=st[q];
        if(!lt||lt.t!=='id'){err(1,st);return {k:'null'}}
        return {k:'goto',label:lt.v.toLowerCase(),tok:lt.v};
      }
      case 'return':{if(p.end())return {k:'return'};try{p.expect('(');var e=p.expr();p.expect(')');return {k:'return',e:e}}catch(x){err(1,st);return {k:'null'}}}
      case 'stop':return {k:'stop'};
      case 'put':case 'get':return io(w,st,p);
      case 'on':case 'revert':case 'signal':case 'format':case 'close':case 'open':return {k:'null'};
      default:
        if(isAssign(st,i))return assign(st,i);
        err(1,st);return {k:'null'};
    }
  }
  function assign(st,i){
    var eq=-1,d=0;
    for(var j=i;j<st.length;j++){var x=st[j];if(x.t!=='op')continue;if(x.v==='(')d++;else if(x.v===')')d--;else if(d===0&&x.v==='='){eq=j;break}}
    var lp=Parser(st.slice(i,eq),st),targets=[];
    try{do{var r=lp.prim();if(r.k!=='ref')throw 'lhs';targets.push(r)}while(lp.peek(',')&&lp.next());if(!lp.end())throw 'lhs'}
    catch(e){if(e==='lhs'||e==='syntax'){err(145,st);return {k:'null'}}throw e}
    var rp=Parser(st.slice(eq+1),st),v;
    try{v=rp.expr();if(!rp.end())throw 'syntax'}catch(e){if(e!=='syntax')throw e;err(49,st);return {k:'null'}}
    return {k:'assign',targets:targets,e:v};
  }
  function doStmt(st,p,labels){
    var g={k:'do',body:[],labs:labels};
    try{
      if(p.end()){}
      else if(kw(st,p.at())==='while'){p.next();p.expect('(');g.w=p.expr();p.expect(')')}
      else{
        var v=p.prim();
        if(v.k!=='ref'||!p.peek('=')){err(407,st);v=null}
        else{
          p.next();g.v=v;g.from=p.expr();
          for(;;){
            var k=kw(st,p.at());
            if(k==='to'){p.next();g.to=p.expr()}
            else if(k==='by'){p.next();g.by=p.expr()}
            else if(k==='while'){p.next();p.expect('(');g.w=p.expr();p.expect(')')}
            else break;
          }
          if(!p.end())throw 'syntax';
        }
      }
    }catch(e){if(e!=='syntax')throw e;err(1,st)}
    block(g.body,g);
    return g;
  }
  function block(body,owner){ /* statements until the end that closes this one */
    blocks.push(owner||{});
    var lastEnd=false;
    for(;;){
      var s=parseStmt();
      if(!s){ /* the source ran out: one end is supplied for each open block */
        var last=ST[ST.length-1]||[];
        D.push({n:101,line:last.length?last[0].line:0,tok:null,stmt:last,supplied:true});
        break;
      }
      if(s.k==='end'){if(owner)owner.endLine=s.line;break}
      if(s.k==='proc'){continue}
      body.push(s);
    }
    blocks.pop();
  }
  /* the procedure statement */
  var first=ST[0]||[],li=0,flabels=[];
  while(first[li]&&first[li].t==='id'&&first[li+1]&&first[li+1].t==='op'&&first[li+1].v===':'){flabels.push(first[li].v.toLowerCase());li+=2}
  var fk=kw(first,li);
  if(!(fk==='proc'||fk==='procedure')||!flabels.length){
    if(first.length)D.push({n:180,line:first[0].line,tok:null,stmt:first});
  }else{
    pos=1;
    prog=stmt(first,li,flabels); /* the procedure statement, and its body to the end that closes it */
  }
  if(prog&&pos<ST.length){
    var rest=ST[pos];
    D.push({n:99,line:rest.length?rest[0].line:0,tok:null,stmt:rest});
  }
  /* ---------- names: what is declared, builtin, or declared by implication ---------- */
  if(prog){
    var usedPut=false,implicit={};
    (function walk(pr,outer){
      var vis=Object.assign({},outer);
      Object.keys(pr.decl).forEach(function(k){vis[k]=pr.decl[k]});
      pr.params.forEach(function(k){if(!vis[k]||vis[k]===outer[k])vis[k]=pr.decl[k]||(pr.decl[k]={name:k,type:'fixed',implicitParam:true})});
      Object.keys(pr.procs).forEach(function(k){vis[k]={name:k,proc:pr.procs[k]}});
      var labels={};
      (function lab(L){L.forEach(function(s){(s.labels||[]).forEach(function(l){if(labels[l])D.push({n:54,line:s.line,tok:'"'+l+'"',stmt:s.st});labels[l]=s});if(s.body)lab(s.body);if(s.k==='if'){if(s.then)lab([s.then]);if(s.els)lab([s.els])}})})(pr.body);
      pr.labelMap=labels;
      Object.keys(labels).forEach(function(l){if(!vis[l])vis[l]={name:l,label:true,isLabel:true}});
      function ref(r,s,callee){
        if(r.k==='ref'){
          var d=vis[r.name];
          if(!d){
            if(callee||r.args&&!P.has(BUILTINS,r.name)){
              if(!implicit[r.name]){implicit[r.name]=true;D.push({n:64,line:s.line,tok:'"'+r.tok+'"',stmt:s.st})}
              d=vis[r.name]=prog.decl[r.name]={name:r.name,entry:true,ext:true};
            }
            else if(P.has(BUILTINS,r.name)&&(r.args||BUILTINS[r.name]===0)){d=vis[r.name]={name:r.name,builtin:true}}
            else{
              if(!implicit[r.name]){implicit[r.name]=true;D.push({n:77,line:s.line,tok:'"'+r.tok+'"',stmt:s.st})}
              d=vis[r.name]=prog.decl[r.name]={name:r.name,type:'fixed',implicit:true};
            }
          }
          r.d=d;
          (r.args||[]).forEach(function(a){ref(a,s)});
        }
        else if(r.k==='bin'){ref(r.a,s);ref(r.b,s)}
        else if(r.k==='un')ref(r.a,s);
      }
      function walkS(L){L.forEach(function(s){
        if(!s)return;
        if(s.k==='assign'){s.targets.forEach(function(t){ref(t,s)});ref(s.e,s)}
        else if(s.k==='call')ref(s.ref,s,true);
        else if(s.k==='if'){ref(s.c,s);walkS([s.then]);if(s.els)walkS([s.els])}
        else if(s.k==='do'){if(s.v)ref(s.v,s);['from','to','by','w'].forEach(function(k){if(s[k])ref(s[k],s)});walkS(s.body)}
        else if(s.k==='return'&&s.e)ref(s.e,s);
        else if(s.k==='goto'){if(!labels[s.label]&&!(vis[s.label]&&vis[s.label].label)){if(!vis[s.label])D.push({n:77,line:s.line,tok:'"'+s.tok+'"',stmt:s.st});D.push({n:230,line:s.line,tok:'"'+s.tok+'"',stmt:s.st})}}
        else if(s.k==='put'||s.k==='get'){
          if(!vis.sysprint&&!vis.sysin&&!usedPut){usedPut=true;D.push({n:75,line:0,tok:'"'+(s.k==='put'?'sysprint':'sysin')+'"',stmt:null})}
          (s.items||[]).forEach(function(e){ref(e,s)});(s.fmt||[]).forEach(function(f){(f.args||[]).forEach(function(a){ref(a,s)})});
        }
      })}
      walkS(pr.body);
      Object.keys(pr.decl).forEach(function(k){var d=pr.decl[k];if(d.init)d.init.forEach(function(x){ref(x.e,{line:0,st:null})});if(d.dims)d.dims.forEach(function(b){ref(b[0],{});ref(b[1],{})});if(d.len&&typeof d.len==='object')ref(d.len,{});if(d.prec&&typeof d.prec==='object'){}});
      Object.keys(pr.procs).forEach(function(k){walk(pr.procs[k],vis)});
      pr.vis=vis;
    })(prog,{});
  }
  D.sort(function(a,b){return (a.line||0)-(b.line||0)||(a.n===75?-1:0)});
  return {prog:prog,D:D};
  function io(w,st,p){
    var s={k:w,skip:null,items:[],mode:null,fmt:null,page:false};
    try{
      while(!p.end()){
        var k=kw(st,p.at());
        if(k==='skip'){p.next();s.skip={k:'num',v:1};if(p.peek('(')){p.next();s.skip=p.expr();p.expect(')')}}
        else if(k==='page'){p.next();s.page=true}
        else if(k==='line'){p.next();p.expect('(');s.line=p.expr();p.expect(')')}
        else if(k==='list'||k==='edit'||k==='data'){
          p.next();s.mode=k;
          if(!p.peek('(')){var tk=st[p.at()];err(255,st,tk?(tk.t==='str'?'"'+tk.v+'"':tk.v):';');return {k:'null'}}
          p.next();
          do{s.items.push(p.expr())}while(p.peek(',')&&p.next());
          p.expect(')');
          if(k==='edit'){
            p.expect('(');s.fmt=fmtList(p);p.expect(')');
          }
        }
        else if(k==='file'){p.next();p.expect('(');p.next();p.expect(')')}
        else throw 'syntax';
      }
      if(!s.mode&&!s.skip&&!s.page&&!s.line){err(254,st);return {k:'null'}}
    }catch(e){if(e!=='syntax')throw e;err(1,st);return {k:'null'}}
    return s;
  }
  function fmtList(p){ /* a(n) f(w,d) e(w,d) x(n) skip column(n) b, and a count before a parenthesized list */
    var F=[];
    do{
      var rep=null;
      if(!p.end()&&p.peek('(')){var at=p.at();p.next();var inner=fmtList(p);p.expect(')');F.push({k:'group',rep:{k:'num',v:1},items:inner});continue}
      var t=st0(p);
      if(t&&t.t==='num'){p.next();rep={k:'num',v:t.v};if(p.peek('(')){p.next();var g=fmtList(p);p.expect(')');F.push({k:'group',rep:rep,items:g});continue}}
      var id=p.next();
      if(!id||id.t!=='id')throw 'syntax';
      var f={k:id.v.toLowerCase(),args:[],rep:rep};
      if(p.peek('(')){p.next();do{f.args.push(p.expr())}while(p.peek(',')&&p.next());p.expect(')')}
      F.push(f);
    }while(p.peek(',')&&p.next());
    return F;
    function st0(p){var at=p.at();var t=p.next();p.set(at);return t}
  }
}
/* ---------- the compiler's report ---------- */
function pl1Report(lines,name,D){
  var mem={},lastStmt=null,worst=0;
  D.forEach(function(d){
    var m=MSG[d.n]||[3,''],sev=m[0];
    worst=Math.max(worst,sev);
    M.out('');
    M.out((sev===1?'WARNING '+d.n:sev===4?'FATAL ERROR '+d.n:'ERROR '+d.n+', SEVERITY '+sev)+(d.line?' ON LINE '+d.line:''));
    if(mem[d.n]){
      if(d.tok&&m[1].indexOf('$')>=0)M.out(d.tok);
    }else{
      mem[d.n]=true;
      var text=m[1].replace('$',d.tok||'');
      wrap(text,79).forEach(function(l){M.out(l)});
    }
    if(d.stmt&&d.line&&d.stmt!==lastStmt){
      lastStmt=d.stmt;
      var L=(lines[d.line-1]||'').replace(/^\s+/,'');
      M.out('SOURCE:   '+L);
      if(d.supplied)M.out('');
    }
  });
  return worst;
}
M.pl1=function(a){
  var paths=[];
  for(var i=0;i<a.length;i++){
    var x=a[i];
    if(x.charAt(0)==='-'){
      if(/^-(table|tb|brief_table|bftb|list|ls|map|symbols|sb|optimize|ot|profile|pf|brief|bf|check|ck|source|sc|severity[1-4]|sv[1-4]|time|tm|no_optimize|not|separate_static|ss|link|lk)$/.test(x))continue;
      M.err('pl1: Specified control argument is not accepted. '+x);return;
    }
    paths.push(x);
  }
  M.out('PL/I 25a'); /* MR8.0's compiler was PL/I release 25a (MTB-433); MR12.8 says "PL/1 33f" */
  if(!paths.length)return;
  var src=paths[0],r=M.path(/\.pl1$/.test(src)?src:src+'.pl1');
  if(r.err){M.bad('pl1',r.err,r.shown);return}
  if(!r.n){M.bad('pl1','Entry not found.',src);return}
  if(!M.can(r.n,'r')||r.n.type==='d'){M.bad('pl1','Incorrect access on entry.',src);return}
  M.charge(6);
  var lines=P.text(r.n),C=pl1Compile(lines,r.name.replace(/\.pl1$/,''));
  var worst=pl1Report(lines,r.name,C.D);
  if(worst>=3||!C.prog){
    M.err('pl1: An error of severity '+worst+' has occurred.');
    M.err('pl1: Translation failed. '+r.name);
    return;
  }
  objectFor(r.n,r.name,'pl1',C.prog);
};

/* ---------- running PL/I ---------- */
function* pl1Run(prog,st,where,args){
  var steps=0;
  function tick(){return ++steps%2000===0}
  /* storage: each block activation has its variables */
  function Frame(pr,outer){
    var F={pr:pr,vars:{},outer:outer};
    Object.keys(pr.decl).forEach(function(k){
      var d=pr.decl[k];
      if(d.entry||d.file||d.builtin||d.label&&!d.dims||d.other)return;
      F.vars[k]=alloc(d,F);
    });
    return F;
  }
  function lookup(F,name){for(var f=F;f;f=f.outer)if(P.has(f.vars,name))return f.vars[name];return null}
  function evalConst(e,F){return val(e,F)}
  function alloc(d,F){
    var len=d.len===null||d.len===undefined?null:typeof d.len==='object'?num(evalConst(d.len,F)):d.len;
    var v={d:d,type:d.type||(d.ptr?'ptr':'fixed'),len:len,varying:d.varying,fl:d.type==='float',prec:d.prec?num(evalConst(d.prec,F)):null};
    if(d.dims){
      v.lo=d.dims.map(function(b){return num(evalConst(b[0],F))});v.hi=d.dims.map(function(b){return num(evalConst(b[1],F))});
      var n=1;for(var i=0;i<v.lo.length;i++)n*=Math.max(0,v.hi[i]-v.lo[i]+1);
      v.a=[];for(var j=0;j<n;j++)v.a.push(blank(v));
    }else v.v=blank(v);
    if(d.init){
      var vals=[];d.init.forEach(function(x){var n2=x.rep?num(val(x.rep,F)):1;for(var q=0;q<n2;q++)vals.push(val(x.e,F))});
      if(v.a)for(var k=0;k<v.a.length&&k<vals.length;k++)v.a[k]=conv(v,vals[k]);
      else if(vals.length)v.v=conv(v,vals[0]);
    }
    return v;
  }
  function blank(v){return v.type==='char'?(v.varying?'':' '.repeat(Math.max(0,v.len||1))):v.type==='bit'?{b:(v.varying?'':'0'.repeat(Math.max(0,v.len||1)))}:v.type==='ptr'?null:0}
  /* values: numbers (with fl true for float), strings, {b:'0101'} for bits */
  function N(x,fl){return {n:x,fl:!!fl}}
  function num(x){
    if(x&&typeof x==='object'&&'n' in x)return x.n;
    if(typeof x==='number')return x;
    if(x&&typeof x==='object'&&'b' in x)return x.b?parseInt(x.b,2)||0:0;
    var s=String(x).trim();
    if(!s)return 0;
    if(!/^[-+]?(\d+\.?\d*|\.\d+)([eE][-+]?\d+)?$/.test(s))throw new RunErr('conversion',['Attempt to convert to numeric from a character string with characters that are not numeric.']);
    return parseFloat(s);
  }
  function isNum(x){return x&&typeof x==='object'&&'n' in x}
  function isBit(x){return x&&typeof x==='object'&&'b' in x}
  function str(x){ /* conversion to character */
    if(typeof x==='string')return x;
    if(isBit(x))return x.b;
    if(isNum(x))return listNum(x).trim();
    return String(x);
  }
  function conv(v,x){ /* assignment to a variable of v's type */
    if(v.type==='char'){
      var s=isNum(x)?listNum(x):str(x);
      if(v.len===null||v.len<0)return s;
      if(v.varying)return s.slice(0,v.len);
      return (s+' '.repeat(Math.max(0,v.len-s.length))).slice(0,v.len);
    }
    if(v.type==='bit'){
      var b=isBit(x)?x.b:isNum(x)?Math.abs(Math.trunc(x.n)).toString(2):String(x).replace(/[^01]/g,'');
      if(v.varying)return {b:b.slice(0,v.len)};
      return {b:(b+'0'.repeat(Math.max(0,v.len-b.length))).slice(0,v.len)};
    }
    if(v.type==='ptr')return x;
    var n=num(x);
    if(v.type==='fixed'){
      if(!isFinite(n))throw new RunErr('size');
      return v.d&&v.d.scale?n:Math.trunc(n);
    }
    return n;
  }
  function elem(v,subs){
    if(!v.a)throw new RunErr('subscriptrange');
    var k=0,m=1;
    for(var i=v.lo.length-1;i>=0;i--){var s=subs[i];if(s<v.lo[i]||s>v.hi[i])throw new RunErr('subscriptrange');k+=(s-v.lo[i])*m;m*=v.hi[i]-v.lo[i]+1}
    return k;
  }
  function typed(v,x){ /* a variable's value, with what it is */
    if(v.type==='fixed')return N(x,false);
    if(v.type==='float')return N(x,true);
    return x;
  }
  function get(r,F){
    var v=lookup(F,r.name);
    if(!v)throw new RunErr('error');
    if(v.a){
      if(!r.args)return {arr:v};
      return typed(v,v.a[elem(v,r.args.map(function(a){return Math.trunc(num(val(a,F)))}))]);
    }
    return typed(v,v.v);
  }
  function set(r,F,x){
    var v=lookup(F,r.name);
    if(!v){ /* substr as a pseudovariable */
      throw new RunErr('error');
    }
    if(v.a){
      if(!r.args){for(var i=0;i<v.a.length;i++)v.a[i]=conv(v,x);return}
      v.a[elem(v,r.args.map(function(a){return Math.trunc(num(val(a,F)))}))]=conv(v,x);return;
    }
    v.v=conv(v,x);
  }
  function arith(op,a,b){
    var fl=!!(a.fl||b.fl),x=a.n,y=b.n,r;
    switch(op){
      case '+':r=x+y;break;case '-':r=x-y;break;case '*':r=x*y;break;
      case '/':if(y===0)throw new RunErr('zerodivide');r=x/y;fl=fl||r!==Math.trunc(r);break;
      case '**':r=Math.pow(x,y);if(!isFinite(r))throw new RunErr('overflow');fl=fl||y<0;break;
    }
    if(!fl&&Math.abs(r)>34359738367)throw new RunErr('fixedoverflow');
    return N(r,fl);
  }
  function cmp(op,a,b){
    var r;
    if(typeof a==='string'||typeof b==='string'){
      var s=str(a),t=str(b),n=Math.max(s.length,t.length);s=s.padEnd(n);t=t.padEnd(n);r=s<t?-1:s>t?1:0;
    }else if(isBit(a)&&isBit(b)){var u=a.b,w=b.b,m=Math.max(u.length,w.length);u=u.padEnd(m,'0');w=w.padEnd(m,'0');r=u<w?-1:u>w?1:0}
    else{var x=num(a),y=num(b);r=x<y?-1:x>y?1:0}
    var t2={'=':r===0,'^=':r!==0,'<':r<0,'>':r>0,'<=':r<=0,'>=':r>=0,'^<':r>=0,'^>':r<=0}[op];
    return {b:t2?'1':'0'};
  }
  function truth(x){if(isBit(x))return x.b.indexOf('1')>=0;if(isNum(x))return x.n!==0;return String(x).replace(/[^01]/g,'').indexOf('1')>=0}
  function val(e,F){
    switch(e.k){
      case 'num':return N(e.v,e.fl||e.dot&&e.v!==Math.trunc(e.v));
      case 'str':return e.v;
      case 'bit':return {b:e.v};
      case 'un':{
        var a=val(e.a,F);
        if(e.op==='^'){var b=isBit(a)?a.b:str(a);return {b:b.replace(/[01]/g,function(c){return c==='1'?'0':'1'})}}
        if(e.op==='-'){var n=isNum(a)?a:N(num(a));return N(-n.n,n.fl)}
        return isNum(a)?a:N(num(a));
      }
      case 'bin':{
        var x=val(e.a,F),y=val(e.b,F);
        if(e.op==='||')return str(x)+str(y);
        if(e.op==='&'||e.op==='|'){
          var p=isBit(x)?x.b:str(x),q=isBit(y)?y.b:str(y),m=Math.max(p.length,q.length);p=p.padEnd(m,'0');q=q.padEnd(m,'0');
          var o='';for(var i=0;i<m;i++)o+=e.op==='&'?(p[i]==='1'&&q[i]==='1'?'1':'0'):(p[i]==='1'||q[i]==='1'?'1':'0');
          return {b:o};
        }
        if(/^(=|\^=|<|>|<=|>=|\^<|\^>)$/.test(e.op))return cmp(e.op,x,y);
        return arith(e.op,isNum(x)?x:N(num(x)),isNum(y)?y:N(num(y)));
      }
      case 'ref':{
        var d=e.d||{};
        if(d.builtin||!lookup(F,e.name)&&P.has(BUILTINS,e.name)&&!d.proc&&!d.entry)return builtin(e,F);
        if(d.proc||d.entry){var r=callProc(e,F,true);if(r===undefined)throw new RunErr('error');return r}
        return get(e,F);
      }
    }
  }
  function builtin(e,F){
    var A=(e.args||[]).map(function(a){return val(a,F)}),n=e.name,x=A[0];
    function need(k){if(A.length<k)throw new RunErr('error')}
    switch(n){
      case 'abs':need(1);return N(Math.abs(num(x)),x.fl);
      case 'mod':{need(2);var a=num(A[0]),b=num(A[1]);if(b===0)return N(a,A[0].fl);return N(a-b*Math.floor(a/b),A[0].fl||A[1].fl)}
      case 'max':return N(Math.max.apply(null,A.map(num)),A.some(function(v){return v.fl}));
      case 'min':return N(Math.min.apply(null,A.map(num)),A.some(function(v){return v.fl}));
      case 'sqrt':{need(1);var s=num(x);if(s<0)throw new RunErr('error',['sqrt: argument is negative']);return N(Math.sqrt(s),true)}
      case 'sin':return N(Math.sin(num(x)),true);case 'cos':return N(Math.cos(num(x)),true);case 'tan':return N(Math.tan(num(x)),true);
      case 'atan':return N(A.length>1?Math.atan2(num(A[0]),num(A[1])):Math.atan(num(x)),true);
      case 'exp':return N(Math.exp(num(x)),true);case 'log':return N(Math.log(num(x)),true);case 'log10':return N(Math.log10(num(x)),true);
      case 'floor':return N(Math.floor(num(x)),x.fl);case 'ceil':return N(Math.ceil(num(x)),x.fl);case 'trunc':return N(Math.trunc(num(x)),x.fl);
      case 'round':{var f=Math.pow(10,num(A[1]||N(0)));return N(Math.round(num(x)*f)/f,x.fl)}
      case 'sign':return N(Math.sign(num(x)),false);
      case 'fixed':case 'binary':case 'bin':case 'decimal':case 'dec':return N(n==='fixed'?Math.trunc(num(x)):num(x),n==='fixed'?false:x.fl);
      case 'float':return N(num(x),true);
      case 'divide':{var dv=num(A[1]);if(dv===0)throw new RunErr('zerodivide');var q=num(A[0])/dv;return N(A.length>3&&num(A[3])>0?q:Math.trunc(q),false)}
      case 'length':return N((isBit(x)?x.b:str(x)).length);
      case 'substr':{
        var s2=isBit(x)?x.b:str(x),i=Math.trunc(num(A[1])),l=A.length>2?Math.trunc(num(A[2])):s2.length-i+1;
        if(i<1||l<0||i+l-1>s2.length)throw new RunErr('stringrange');
        var r=s2.substr(i-1,l);return isBit(x)?{b:r}:r;
      }
      case 'index':{var h=str(x),nd=str(A[1]);return N(nd?h.indexOf(nd)+1:0)}
      case 'verify':{var h2=str(x),c=str(A[1]);for(var k=0;k<h2.length;k++)if(c.indexOf(h2[k])<0)return N(k+1);return N(0)}
      case 'search':{var h3=str(x),c2=str(A[1]);for(var k2=0;k2<h3.length;k2++)if(c2.indexOf(h3[k2])>=0)return N(k2+1);return N(0)}
      case 'ltrim':{var t=str(x),set=A.length>1?str(A[1]):' ';var j=0;while(j<t.length&&set.indexOf(t[j])>=0)j++;return t.slice(j)}
      case 'rtrim':{var t2=str(x),set2=A.length>1?str(A[1]):' ';var j2=t2.length;while(j2>0&&set2.indexOf(t2[j2-1])>=0)j2--;return t2.slice(0,j2)}
      case 'copy':return str(x).repeat(Math.max(0,Math.trunc(num(A[1]))));
      case 'reverse':return str(x).split('').reverse().join('');
      case 'translate':{var s3=str(x),to=str(A[1]),fr=A.length>2?str(A[2]):'';return s3.split('').map(function(ch){var p=fr?fr.indexOf(ch):ch.charCodeAt(0);return p>=0&&p<to.length?to[p]:ch}).join('')}
      case 'char':case 'character':{var s4=isNum(x)?listNum(x).trim():str(x);if(A.length>1){var w=Math.trunc(num(A[1]));s4=(s4+' '.repeat(w)).slice(0,w)}return s4}
      case 'bit':{var b2=isBit(x)?x.b:Math.trunc(num(x)).toString(2);if(A.length>1){var w2=Math.trunc(num(A[1]));b2=b2.padStart(w2,'0').slice(-w2)}return {b:b2}}
      case 'hbound':case 'lbound':case 'dim':{var v=lookup(F,e.args[0].name),dd=Math.trunc(num(A[1]))-1;if(!v||!v.a)throw new RunErr('error');return N(n==='hbound'?v.hi[dd]:n==='lbound'?v.lo[dd]:v.hi[dd]-v.lo[dd]+1)}
      case 'date':{var D=P.now();return P.p2(D.getFullYear()%100)+P.p2(D.getMonth()+1)+P.p2(D.getDate())}
      case 'time':{var T=P.now();return P.p2(T.getHours())+P.p2(T.getMinutes())+P.p2(T.getSeconds())+'000000'}
      case 'clock':case 'vclock':return N(P.now().getTime()*1000);
      case 'null':return null;
      case 'collate':{var o='';for(var z=0;z<128;z++)o+=String.fromCharCode(z);return o}
      case 'high':return '\x7f'.repeat(Math.trunc(num(x)));case 'low':return '\0'.repeat(Math.trunc(num(x)));
      case 'before':{var h4=str(x),p4=h4.indexOf(str(A[1]));return p4<0?h4:h4.slice(0,p4)}
      case 'after':{var h5=str(x),f5=str(A[1]),p5=h5.indexOf(f5);return p5<0?'':h5.slice(p5+f5.length)}
      case 'rank':return N(str(x).charCodeAt(0)||0);case 'byte':return String.fromCharCode(Math.trunc(num(x)));
      case 'unspec':case 'string':return isBit(x)?x:str(x);
      case 'maxlength':return N(str(x).length);
    }
    throw new RunErr('error');
  }
  /* list-directed output of a number: fixed as an integer, right-justified, float in E-form */
  function listNum(x){
    if(!x.fl)return String(Math.trunc(x.n)).padStart(LISTW,' ');
    return eForm(x.n);
  }
  /* ---------- calls ---------- */
  var callDepth=0;
  function callProc(r,F,fn){
    var d=r.d||{},name=r.name,A=(r.args||[]).map(function(a){return val(a,F)});
    if(d.proc){
      if(++callDepth>200)throw new RunErr('storage',['Attempt to reference beyond end of stack.']);
      var pr=d.proc,G=Frame(pr,F);
      pr.params.forEach(function(p,i){if(G.vars[p])G.vars[p].v=conv(G.vars[p],A[i]===undefined?N(0):A[i])});
      var res=runBlock(pr,G);
      callDepth--;
      return res;
    }
    if(name==='ioa_'||name==='ioa_$nnl'){ioa(A,name!=='ioa_$nnl');return}
    if(name==='com_err_'){var code=A[0],who=str(A[1]);st.flush();M.err(who+': '+ioaFmt(A.slice(2)));return}
    /* an external procedure: another object segment in the working directory, else the linker's complaint */
    var r2=M.path(name);
    if(!r2.err&&r2.n&&r2.n.obj&&r2.n.obj.lang==='pl1'){
      var C=pl1Compile(r2.n.obj.src,r2.n.obj.name);
      if(C.prog){var G2=Frame(C.prog,null);C.prog.params.forEach(function(p,i){if(G2.vars[p])G2.vars[p].v=conv(G2.vars[p],A[i]===undefined?N(0):A[i])});return runBlock(C.prog,G2)}
    }
    var e=new RunErr('Linkage error',['referencing '+name+'|'+name,'Segment not found.']);e.link=true;e.line=r.line;
    throw e;
  }
  function ioaFmt(A){ /* ioa_'s controls: ^a ^d ^f ^e ^o ^b ^/ ^- ^x ^^, with a width after the ^ */
    var f=str(A[0]),o='',k=1;
    for(var i=0;i<f.length;i++){
      var c=f.charAt(i);
      if(c!=='^'){o+=c;continue}
      var m=f.slice(i+1).match(/^(\d*)(?:\.(\d+))?([adfeobi\/\-x^s])/i);
      if(!m){o+=c;continue}
      i+=m[0].length;
      var w=m[1]?+m[1]:null,dg=m[2]?+m[2]:null,t=m[3].toLowerCase(),v=A[k];
      if(t==='/'){o+='\n'.repeat(w||1);continue}
      if(t==='-'){var n=w||1;for(var q=0;q<n;q++){var col=o.length-o.lastIndexOf('\n')-1;o+=' '.repeat(10-col%10)}continue}
      if(t==='x'){o+=' '.repeat(w||1);continue}
      if(t==='^'){o+='^';continue}
      k++;
      var s;
      if(v===undefined){s='';}
      else if(t==='a'){s=isNum(v)?listNum(v).trim():str(v).replace(/ +$/,'')}
      else if(t==='d'||t==='i'){s=String(Math.trunc(num(v)))}
      else if(t==='f'){var nn=num(v);s=dg!==null?nn.toFixed(dg):String(+nn.toPrecision(8))}
      else if(t==='e'){s=eForm(num(v)).trim()}
      else if(t==='o'){s=(Math.trunc(num(v))>>>0).toString(8)}
      else if(t==='b'){s=isBit(v)?v.b:Math.trunc(num(v)).toString(2)}
      else s=str(v);
      if(w!==null&&t!=='a')s=s.padStart(w);
      else if(w!==null)s=(s+' '.repeat(w)).slice(0,w);
      o+=s;
    }
    return o;
  }
  function ioa(A,nl){st.put(ioaFmt(A)+(nl?'\n':''))}
  /* ---------- stream output: put list, put edit, put skip ---------- */
  function putItem(s){ /* list-directed: each item at the next tab stop, a blank after it */
    var c=st.col();
    if(c>0){var stop=Math.ceil(c/TABW)*TABW;if(stop-c<1)stop+=TABW;st.put(' '.repeat(stop-c))}
    st.put(s);
  }
  function listForm(x){
    if(isNum(x))return listNum(x)+' ';
    if(isBit(x))return '"'+x.b+'"b ';
    if(x===null)return 'null ';
    return String(x)+' ';
  }
  function editItems(items,fmts,F){
    var flat=[];
    (function expand(L){L.forEach(function(f){var n=f.rep?Math.trunc(num(val(f.rep,F))):1;for(var i=0;i<n;i++){if(f.k==='group')expand(f.items);else flat.push(f)}})})(fmts);
    if(!flat.length)return;
    var fi=0;
    function nextData(){
      for(var guard=0;guard<1000;guard++){
        var f=flat[fi%flat.length];fi++;
        var A=f.args.map(function(a){return Math.trunc(num(val(a,F)))});
        if(f.k==='x'){st.put(' '.repeat(A[0]||1));continue}
        if(f.k==='skip'){st.put('\n'.repeat(A.length?A[0]:1));continue}
        if(f.k==='column'||f.k==='col'){var c=st.col(),w=(A[0]||1)-1;if(c>w)st.put('\n');st.put(' '.repeat(Math.max(0,w-st.col())));continue}
        if(f.k==='page'){st.put('\n');continue}
        return {f:f,A:A};
      }
      return null;
    }
    items.forEach(function(it){
      var x=val(it,F),g=nextData();if(!g)return;
      var f=g.f,A=g.A,s;
      if(f.k==='a'){s=isNum(x)?listNum(x).trim():str(x);if(A.length)s=(s+' '.repeat(A[0])).slice(0,A[0])}
      else if(f.k==='f'){var w=A[0]||10,dd=A[1]||0,n=num(x);s=dd?n.toFixed(dd):String(Math.round(n));if(s.length>w)throw new RunErr('size');s=s.padStart(w)}
      else if(f.k==='e'){var w2=A[0]||13,d2=A.length>1?A[1]:6;s=eEdit(num(x),w2,d2)}
      else if(f.k==='b'){s=isBit(x)?x.b:Math.trunc(num(x)).toString(2);if(A.length)s=(s+' '.repeat(A[0])).slice(0,A[0])}
      else if(f.k==='p'){s=str(x)}
      else s=str(x);
      st.put(s);
    });
  }
  /* ---------- statements ---------- */
  function Goto(label,frame){this.label=label;this.frame=frame}
  function Ret(v){this.v=v}
  function Stop(){}
  function* runList(L,F,from){
    for(var i=from||0;i<L.length;i++){
      var s=L[i];
      if(tick())yield {};
      yield* one(s,F);
    }
  }
  function* one(s,F){
    if(!s)return;
    try{
      switch(s.k){
        case 'null':return;
        case 'assign':{var v=val(s.e,F);s.targets.forEach(function(t){
          if(t.d&&t.d.builtin&&t.name==='substr'){ /* substr as a pseudovariable */
            var base=t.args[0],cur2=str(get(base,F)),i=Math.trunc(num(val(t.args[1],F))),l=t.args.length>2?Math.trunc(num(val(t.args[2],F))):cur2.length-i+1;
            if(i<1||l<0||i+l-1>cur2.length)throw new RunErr('stringrange');
            var ins=(str(v)+' '.repeat(l)).slice(0,l);set(base,F,cur2.slice(0,i-1)+ins+cur2.slice(i-1+l));return;
          }
          set(t,F,v)});return}
        case 'call':callProc(s.ref,F,false);return;
        case 'if':if(truth(val(s.c,F)))yield* one(s.then,F);else if(s.els)yield* one(s.els,F);return;
        case 'do':{
          if(!s.v&&!s.w&&!s.to&&!s.from){yield* block(s.body,F);return}
          if(!s.v){while(truth(val(s.w,F))){if(tick())yield {};yield* block(s.body,F)}return}
          var by=s.by?val(s.by,F):N(1),to=s.to?val(s.to,F):null;
          set(s.v,F,val(s.from,F));
          for(;;){
            var cv=num(get(s.v,F)),b=num(by);
            if(to!==null&&(b>=0?cv>num(to):cv<num(to)))break;
            if(s.w&&!truth(val(s.w,F)))break;
            if(tick())yield {};
            yield* block(s.body,F);
            set(s.v,F,N(num(get(s.v,F))+b,by.fl));
          }
          return;
        }
        case 'goto':throw new Goto(s.label,F);
        case 'return':throw new Ret(s.e?val(s.e,F):undefined);
        case 'stop':throw new Stop();
        case 'put':{
          if(s.page)st.put('\n');
          if(s.skip){var n=Math.trunc(num(val(s.skip,F)));st.put('\n'.repeat(Math.max(1,n)))}
          if(s.mode==='list')s.items.forEach(function(e){var x=val(e,F);if(x&&x.arr){x.arr.a.forEach(function(y){putItem(listForm(typed(x.arr,y)))})}else putItem(listForm(x))});
          else if(s.mode==='edit')editItems(s.items,s.fmt,F);
          else if(s.mode==='data')s.items.forEach(function(e){putItem(e.tok+'='+listForm(val(e,F)).trim()+';')});
          return;
        }
        case 'get':{
          for(var k=0;k<s.items.length;k++){
            if(!inbuf.length){var l=yield {read:true};inbuf=String(l||'').split(/[\s,]+/).filter(function(x){return x})}
            if(!inbuf.length){k--;continue}
            var tok=inbuf.shift(),m=tok.match(/^"(.*)"$/);
            set(s.items[k],F,m?m[1]:/^[-+]?(\d+\.?\d*|\.\d+)([eE][-+]?\d+)?$/.test(tok)?N(parseFloat(tok),/[.eE]/.test(tok)):tok);
          }
          return;
        }
      }
    }catch(e){
      if(e instanceof RunErr&&!e.line)e.line=s.line;
      throw e;
    }
  }
  var inbuf=[];
  function* block(L,F){ /* a do group's statements, and the gotos to its labels */
    var from=0;
    for(;;){
      try{yield* runList(L,F,from);return}
      catch(e){
        if(e instanceof Goto&&e.frame===F){var k=findLabel(L,e.label);if(k>=0){from=k;continue}}
        throw e;
      }
    }
  }
  function findLabel(L,l){for(var i=0;i<L.length;i++)if(L[i]&&(L[i].labels||[]).indexOf(l)>=0)return i;return -1}
  function runBlock(pr,F){ /* a procedure called from an expression or a call: run to its end */
    var g=procBody(pr,F),r;
    for(;;){r=g.next();if(r.done)return r.value}
  }
  function* procBody(pr,F){
    try{yield* block(pr.body,F)}
    catch(e){
      if(e instanceof Ret)return e.v;
      if(e instanceof Goto){throw new RunErr('error',['label not in block'])}
      throw e;
    }
  }
  var main=Frame(prog,null);
  prog.params.forEach(function(p,i){if(main.vars[p])main.vars[p].v=conv(main.vars[p],args[i]===undefined?'':args[i])});
  try{
    yield* procBody(prog,main);
  }catch(e){
    if(e instanceof Stop)return;
    if(e instanceof RunErr&&e.link){
      st.flush();
      S.level++;
      M.err('Error:  Linkage error by '+where+'|'+((e.line*7+13)&511).toString(8)+' (line '+e.line+')');
      e.extra.forEach(function(x){M.err(x)});
      return;
    }
    throw e;
  }
}
var LISTW=10,TABW=25; /* list-directed output (as Multics PL/I lays it out): fixed numbers right-justified in ten
  columns, each item at a tab stop of 25 */
function eForm(n){ /* float list-directed form, as 1.50000e+00 */
  if(n===0)return ' 0.00000e+00';
  var s=n.toExponential(5).replace(/e([+-])(\d)$/,'e$10$2');
  return (n<0?'':' ')+s;
}
function eEdit(n,w,d){var s=n.toExponential(Math.max(0,d)).replace(/e([+-])(\d)$/,'e$10$2');return s.padStart(w)}

/* =================================================================================================================
   FORTRAN
   ================================================================================================================= */
function ftCompile(lines,name){
  var D=[],stmts=[],labels={},fmts={};
  function diag(n,line,a,b){D.push({n:n,line:line,a:a,b:b})}
  /* statements: a line each; a label is the number it starts with; & at the end of a line goes on in the next */
  var L=[];
  lines.forEach(function(raw,i){
    var l=raw.replace(/\t/g,' ');
    if(/^[cC*](\s|$)/.test(l)||/^\s*$/.test(l)||/^\s*!/.test(l))return;
    l=l.replace(/!.*$/,'');
    if(L.length&&L[L.length-1].cont){L[L.length-1].t+=' '+l.trim();L[L.length-1].cont=/&\s*$/.test(l);if(L[L.length-1].cont)L[L.length-1].t=L[L.length-1].t.replace(/&\s*$/,'');return}
    var m=l.match(/^\s*(\d{1,5})\s+(.*)$/),cont=/&\s*$/.test(l);
    L.push({line:i+1,label:m?+m[1]:null,t:(m?m[2]:l.trim()).replace(/&\s*$/,''),cont:cont,src:raw});
  });
  if(!L.length){diag(1,0);return {prog:null,D:D}}
  var ended=false;
  L.forEach(function(s,idx){
    if(ended){return}
    var r=ftStmt(s,diag);
    if(!r)return;
    r.line=s.line;r.label=s.label;
    if(s.label!==null){if(labels[s.label]!==undefined)diag(70,s.line,String(s.label));else labels[s.label]=stmts.length}
    if(r.k==='format'){if(s.label===null)diag(37,s.line);else fmts[s.label]=r.f;}
    stmts.push(r);
    if(r.k==='end')ended=true;
  });
  if(!ended)diag(140,L[L.length-1].line);
  /* labels referenced */
  function refd(l,line){if(labels[l]===undefined&&!refd[l]){refd[l]=true;D.push({n:12,line:0,a:String(l),late:true})}}
  stmts.forEach(function(s){
    if(s.k==='goto')refd(s.to,s.line);
    if(s.k==='do'&&s.end!==null)refd(s.end,s.line);
    if((s.k==='print'||s.k==='write'||s.k==='read')&&typeof s.fmt==='number'&&fmts[s.fmt]===undefined)refd(s.fmt,s.line);
    if(s.k==='if'&&s.then&&s.then.k==='goto')refd(s.then.to,s.line);
  });
  /* block ifs and do loops matched */
  var stack=[];
  stmts.forEach(function(s,i){
    if(s.k==='ifthen'){stack.push({k:'if',i:i,arms:[i]})}
    else if(s.k==='elseif'||s.k==='else'){var t=stack[stack.length-1];if(t&&t.k==='if')t.arms.push(i);else diag(102,s.line,'else')}
    else if(s.k==='endif'){var t2=stack.pop();if(!t2||t2.k!=='if')diag(102,s.line,'end if');else{t2.arms.push(i);t2.arms.forEach(function(a){stmts[a].arms=t2.arms})}}
    else if(s.k==='do'&&s.end===null){stack.push({k:'do',i:i})}
    else if(s.k==='enddo'){var t3=stack.pop();if(!t3||t3.k!=='do')diag(102,s.line,'end do');else{stmts[t3.i].endAt=i;s.start=t3.i}}
  });
  stmts.forEach(function(s,i){if(s.k==='do'&&s.end!==null){var e=labels[s.end];if(e!==undefined&&e<i)diag(8,s.line,String(s.end));s.endAt=e}});
  var worst=0;D.forEach(function(d){worst=Math.max(worst,(FMSG[d.n]||[3])[0])});
  return {prog:worst>=3?null:{stmts:stmts,labels:labels,fmts:fmts},D:D};
}
var FKW=/^(integer|real|double\s*precision|logical|character|dimension|print|write|read|format|do|continue|goto|go\s*to|if|else\s*if|elseif|else|end\s*if|endif|end\s*do|enddo|stop|end|call|return|program|implicit|parameter|data|common|save|external|intrinsic|pause)\b/i;
function ftStmt(s,diag){
  var t=s.t,low=t.toLowerCase(),m;
  try{
    /* an assignment: a name, perhaps subscripted, then = */
    if((m=t.match(/^([a-z][a-z0-9_$]*)\s*(\([^=]*\))?\s*=(?!=)(.*)$/i))&&!/^(do\s*\d|if\s*\()/i.test(t)&&!(/^do\s/i.test(t)&&/,/.test(m[3]))){
      return {k:'assign',lhs:fexpr(m[1]+(m[2]||'')),rhs:fexpr(m[3])};
    }
    if((m=low.match(/^(integer|real|double\s*precision|logical|character(?:\s*\*\s*\d+)?)\s+(.*)$/))){
      var ty=m[1].replace(/\s+/g,''),len=1,lm=ty.match(/character\*(\d+)/);if(lm){len=+lm[1];ty='character'}
      return {k:'decl',type:ty,len:len,items:splitTop(t.slice(t.length-m[2].length)).map(function(x){var mm=x.trim().match(/^([a-z][a-z0-9_$]*)(?:\s*\*\s*(\d+))?\s*(?:\((.*)\))?$/i);if(!mm)throw ['syntax',x];return {name:mm[1].toLowerCase(),len:mm[2]?+mm[2]:len,dims:mm[3]?splitTop(mm[3]).map(fexpr):null}})};
    }
    if((m=low.match(/^dimension\s+(.*)$/)))return {k:'decl',type:null,items:splitTop(t.slice(9)).map(function(x){var mm=x.trim().match(/^([a-z][a-z0-9_$]*)\s*\((.*)\)$/i);if(!mm)throw ['syntax',x];return {name:mm[1].toLowerCase(),dims:splitTop(mm[2]).map(fexpr)}})};
    if(/^(implicit|common|save|external|intrinsic|program|data)\b/.test(low))return {k:'null'};
    if((m=low.match(/^print\s*(\*|\d+)\s*(?:,(.*))?$/)))return {k:'print',fmt:m[1]==='*'?'*':+m[1],items:m[2]?splitTop(t.slice(t.indexOf(',')+1)).map(fexpr):[]};
    if((m=low.match(/^(write|read)\s*\(\s*([^,)]+)\s*(?:,\s*([^)]*))?\)\s*(.*)$/))){
      var f=m[3]===undefined?'*':m[3].trim().replace(/^fmt\s*=\s*/,'');
      return {k:m[1],unit:m[2],fmt:f==='*'?'*':/^\d+$/.test(f)?+f:f,items:m[4]?splitTop(t.slice(t.length-m[4].length)).map(fexpr):[]};
    }
    if((m=low.match(/^read\s*(\*|\d+)\s*(?:,(.*))?$/)))return {k:'read',fmt:m[1]==='*'?'*':+m[1],items:m[2]?splitTop(t.slice(t.indexOf(',')+1)).map(fexpr):[]};
    if((m=low.match(/^format\s*\((.*)\)\s*$/)))return {k:'format',f:fparse(t.slice(t.indexOf('(')+1,t.lastIndexOf(')')))};
    if((m=low.match(/^do\s*(\d+)?\s*,?\s*([a-z][a-z0-9_$]*)\s*=\s*(.*)$/))){
      var parts=splitTop(m[3]);
      if(parts.length<2)throw ['syntax','end of this statement'];
      return {k:'do',end:m[1]?+m[1]:null,v:m[2],from:fexpr(parts[0]),to:fexpr(parts[1]),by:parts[2]?fexpr(parts[2]):null};
    }
    if(/^do\s+while\s*\(/.test(low)){return {k:'dowhile',c:fexpr(t.slice(t.indexOf('(')))}}
    if(low==='continue')return {k:'null'};
    if((m=low.match(/^go\s*to\s*(\d+)$/)))return {k:'goto',to:+m[1]};
    if((m=low.match(/^(else\s*if)\s*(\(.*\))\s*then$/)))return {k:'elseif',c:fexpr(t.slice(t.indexOf('('),t.toLowerCase().lastIndexOf('then')))};
    if(/^if\s*\(/.test(low)){
      var close=matchParen(t,t.indexOf('('));
      if(close<0)throw ['syntax','end of this statement'];
      var c=fexpr(t.slice(t.indexOf('('),close+1)),rest=t.slice(close+1).trim();
      if(/^then$/i.test(rest))return {k:'ifthen',c:c};
      if(!rest)throw ['syntax','end of this statement'];
      var inner=ftStmt({t:rest,line:s.line},diag);
      return {k:'if',c:c,then:inner};
    }
    if(low==='else')return {k:'else'};
    if(/^end\s*if$/.test(low))return {k:'endif'};
    if(/^end\s*do$/.test(low))return {k:'enddo'};
    if(/^stop\b/.test(low))return {k:'stop'};
    if(/^pause\b/.test(low))return {k:'null'};
    if(low==='end')return {k:'end'};
    if(low==='return')return {k:'stop'};
    if((m=low.match(/^call\s+([a-z][a-z0-9_$]*)\s*(\(.*\))?$/)))return {k:'call',name:m[1],args:m[2]?splitTop(t.slice(t.indexOf('(')+1,t.lastIndexOf(')'))).map(fexpr):[]};
    var w=(low.match(/^[a-z]+/)||[''])[0];
    diag(32,s.line,w||t.split(/\s/)[0]);
    return null;
  }catch(e){
    if(Array.isArray(e)&&e[0]==='syntax'){diag(102,s.line,e[1]);return null}
    throw e;
  }
}
function matchParen(t,i){var d=0,q=null;for(var j=i;j<t.length;j++){var c=t[j];if(q){if(c===q)q=null;continue}if(c==='"'||c==="'"){q=c;continue}if(c==='(')d++;else if(c===')'){d--;if(!d)return j}}return -1}
function splitTop(s){var o=[],cur='',d=0,q=null;for(var i=0;i<s.length;i++){var c=s[i];if(q){cur+=c;if(c===q)q=null;continue}if(c==='"'||c==="'"){q=c;cur+=c;continue}if(c==='(')d++;if(c===')')d--;if(c===','&&!d){o.push(cur);cur='';continue}cur+=c}if(cur.trim()||o.length)o.push(cur);return o.filter(function(x){return x.trim()!==''||o.length===1})}
function fexpr(s){ /* a FORTRAN expression */
  var T=[],i=0,m;
  s=String(s);
  while(i<s.length){
    var c=s[i];
    if(/\s/.test(c)){i++;continue}
    if(c==='"'||c==="'"){var j=i+1,v='';for(;;){if(j>=s.length)throw ['syntax','end of this statement'];if(s[j]===c){if(s[j+1]===c){v+=c;j+=2;continue}break}v+=s[j++]}T.push({t:'str',v:v});i=j+1;continue}
    if((m=s.slice(i).match(/^\.(eq|ne|lt|le|gt|ge|and|or|not|eqv|neqv|true|false)\./i))){var w=m[1].toLowerCase();T.push(w==='true'||w==='false'?{t:'log',v:w==='true'}:{t:'op',v:'.'+w+'.'});i+=m[0].length;continue}
    if((m=s.slice(i).match(/^(\d+\.?\d*|\.\d+)([eEdD][+-]?\d+)?/))){T.push({t:'num',v:parseFloat(m[1]+(m[2]?'e'+m[2].slice(1):'')),real:/[.eEdD]/.test(m[0]),dp:/[dD]/.test(m[0])});i+=m[0].length;continue}
    if((m=s.slice(i).match(/^[a-z][a-z0-9_$]*/i))){T.push({t:'id',v:m[0].toLowerCase()});i+=m[0].length;continue}
    if((m=s.slice(i).match(/^(\*\*|\/\/|==|\/=|<=|>=|[-+*\/(),<>])/))){T.push({t:'op',v:m[0]});i+=m[0].length;continue}
    throw ['syntax','the characters '+c];
  }
  var p=0;
  function peek(v){return T[p]&&T[p].t==='op'&&T[p].v===v}
  function need(v){if(peek(v)){p++;return}throw ['syntax',T[p]?T[p].v:'the end of this statement']}
  function prim(){
    var t=T[p++];
    if(!t)throw ['syntax','the end of this statement'];
    if(t.t==='num')return {k:'num',v:t.v,real:t.real,dp:t.dp};
    if(t.t==='str')return {k:'str',v:t.v};
    if(t.t==='log')return {k:'log',v:t.v};
    if(t.t==='op'&&t.v==='('){var e=or();need(')');return e}
    if(t.t==='op'&&(t.v==='-'||t.v==='+')){var a=mul();return {k:'un',op:t.v,a:a}}
    if(t.t==='op'&&t.v==='.not.'){return {k:'un',op:'.not.',a:cmp()}}
    if(t.t==='id'){var r={k:'ref',name:t.v,args:null};if(peek('(')){p++;r.args=[];if(!peek(')'))do{r.args.push(or())}while(peek(',')&&++p);need(')')}return r}
    throw ['syntax',t.v];
  }
  function pw(){var a=prim();if(peek('**')){p++;return {k:'bin',op:'**',a:a,b:un()}}return a}
  function un(){if(peek('-')||peek('+')){var o=T[p++].v;return {k:'un',op:o,a:pw()}}return pw()}
  function mul(){var a=un();while(peek('*')||peek('/')){var o=T[p++].v;a={k:'bin',op:o,a:a,b:un()}}return a}
  function add(){var a=mul();while(peek('+')||peek('-')){var o=T[p++].v;a={k:'bin',op:o,a:a,b:mul()}}return a}
  function cat(){var a=add();while(peek('//')){p++;a={k:'bin',op:'//',a:a,b:add()}}return a}
  var REL={'.eq.':'==','.ne.':'/=','.lt.':'<','.le.':'<=','.gt.':'>','.ge.':'>=','==':'==','/=':'/=','<':'<','<=':'<=','>':'>','>=':'>='};
  function cmp(){var a=cat();var t=T[p];if(t&&t.t==='op'&&REL[t.v]){p++;a={k:'bin',op:REL[t.v],a:a,b:cat()}}return a}
  function not(){if(peek('.not.')){p++;return {k:'un',op:'.not.',a:not()}}return cmp()}
  function and(){var a=not();while(peek('.and.')){p++;a={k:'bin',op:'.and.',a:a,b:not()}}return a}
  function or(){var a=and();while(peek('.or.')||peek('.eqv.')||peek('.neqv.')){var o=T[p++].v;a={k:'bin',op:o,a:a,b:and()}}return a}
  var e=or();
  if(p<T.length)throw ['syntax',T[p].v];
  return e;
}
function fparse(s){ /* a format: I F E A X L / and 'text', with counts and groups */
  var o=[],i=0;
  function list(){
    var L=[];
    for(;;){
      while(s[i]===' '||s[i]===',')i++;
      if(i>=s.length||s[i]===')')return L;
      if(s[i]==='/'){L.push({k:'/'});i++;continue}
      if(s[i]==='"'||s[i]==="'"){var q=s[i],v='';i++;while(i<s.length){if(s[i]===q){if(s[i+1]===q){v+=q;i+=2;continue}i++;break}v+=s[i++]}L.push({k:'lit',v:v});continue}
      var m=s.slice(i).match(/^(\d*)\s*([a-zA-Z(])/);
      if(!m)throw ['syntax',s.slice(i,i+1)];
      var rep=m[1]?+m[1]:1;i+=m[0].length;
      var c=m[2].toLowerCase();
      if(c==='('){var g=list();if(s[i]!==')')throw ['syntax','end of this statement'];i++;L.push({k:'group',rep:rep,items:g});continue}
      if(c==='h'){L.push({k:'lit',v:s.substr(i,rep)});i+=rep;continue}
      if(c==='x'){L.push({k:'x',n:rep});continue}
      if(c==='t'){var tm=s.slice(i).match(/^\d+/);i+=tm?tm[0].length:0;L.push({k:'t',n:tm?+tm[0]:1});continue}
      var wm=s.slice(i).match(/^(\d+)(?:\.(\d+))?(?:[eE](\d+))?/);
      if(wm)i+=wm[0].length;
      for(var r=0;r<rep;r++)L.push({k:c,w:wm?+wm[1]:null,d:wm&&wm[2]!==undefined?+wm[2]:null});
    }
  }
  o=list();
  return o;
}
M.fortran=function(a){
  var paths=[];
  for(var i=0;i<a.length;i++){
    var x=a[i];
    if(x.charAt(0)==='-'){
      if(/^-(table|tb|brief_table|bftb|list|ls|map|brief|bf|card|free|optimize|ot|subscriptrange|subrg|stringrange|strg|time|tm|ansi66|ansi77|check|ck|debug|db|round|truncate|tc|line_numbers|lnb|profile|pf|severity[1-4]|sv[1-4])$/.test(x))continue;
      M.err('fortran: Specified control argument is not accepted. "'+x+'"');return;
    }
    paths.push(x);
  }
  if(!paths.length){M.err('fortran: Usage: fortran source_path {-control_args}');return}
  var src=paths[0],r=M.path(/\.fortran$/.test(src)?src:src+'.fortran');
  if(r.err){M.bad('fortran',r.err,r.shown);return}
  if(!r.n){M.bad('fortran','Entry not found.',src);return}
  if(!M.can(r.n,'r')||r.n.type==='d'){M.bad('fortran','Incorrect access on entry.',src);return}
  M.charge(4);
  var lines=P.text(r.n),C=ftCompile(lines,r.name.replace(/\.fortran$/,''));
  var worst=0;
  C.D.sort(function(x,y){return (x.late?1:0)-(y.late?1:0)||x.line-y.line});
  C.D.forEach(function(d){
    var m=FMSG[d.n]||[3,''],sev=m[0];worst=Math.max(worst,sev);
    M.out('');
    M.out((sev===1?'WARNING ':'ERROR ')+d.n+', severity '+sev+(d.line?' on line '+d.line:''));
    var k=0,args=[d.a,d.b];
    wrap(m[1].replace(/\^a/g,function(){var v=args[k++];return v===undefined?'':v}),79).forEach(function(l){M.out(l)});
  });
  if(worst>=3||!C.prog){M.err('fortran: Translation failed. '+r.name);return}
  objectFor(r.n,r.name,'fortran',C.prog);
};
function* ftRun(prog,st,where){
  var V={},steps=0,S2=prog.stmts,inbuf=[];
  function decl(s){
    s.items.forEach(function(it){
      var ty=s.type||(V[it.name]&&V[it.name].type)||implicitType(it.name);
      var v={type:ty,len:it.len||1};
      if(it.dims){v.dims=it.dims.map(function(e){return Math.trunc(num(ev(e)))});var n=v.dims.reduce(function(a,b){return a*b},1);v.a=[];for(var i=0;i<n;i++)v.a.push(zero(v))}
      else v.v=zero(v);
      V[it.name]=v;
    });
  }
  function implicitType(n){return /^[i-n]/.test(n)?'integer':'real'}
  function zero(v){return v.type==='character'?' '.repeat(v.len):v.type==='logical'?false:0}
  function vr(n){if(!V[n])V[n]={type:implicitType(n),v:0};return V[n]}
  function num(x){if(typeof x==='number')return x;if(typeof x==='boolean')return x?1:0;if(x&&typeof x==='object')return x.n;var f=parseFloat(x);return isNaN(f)?0:f}
  function I(x){return {n:x,i:true}}
  function R(x,dp){return dp?{n:x,i:false,dp:true}:{n:x,i:false}}
  function isDp(x){return !!(x&&typeof x==='object'&&x.dp)}
  function isInt(x){return x&&typeof x==='object'&&x.i}
  function store(v,x){
    if(v.type==='integer')return Math.trunc(num(x));
    if(v.type==='character'){var s=typeof x==='string'?x:String(num(x));return (s+' '.repeat(v.len)).slice(0,v.len)}
    if(v.type==='logical')return typeof x==='boolean'?x:!!num(x);
    return num(x);
  }
  function wrapv(v,x){if(v.type==='integer')return I(x);if(v.type==='character'||v.type==='logical')return x;return R(x,v.type==='doubleprecision')}
  function idx(v,args){
    var subs=args.map(function(a){return Math.trunc(num(ev(a)))}),k=0,m=1;
    for(var i=0;i<subs.length;i++){if(subs[i]<1||subs[i]>v.dims[i])throw new RunErr('subscriptrange');k+=(subs[i]-1)*m;m*=v.dims[i]}
    return k;
  }
  function intr(n,A){
    var a=A.map(ev),x=a[0];
    switch(n){
      case 'mod':{var b=num(a[1]);if(b===0)throw new RunErr('zerodivide');var r=num(x)%b;return isInt(x)&&isInt(a[1])?I(r):R(r)}
      case 'abs':case 'iabs':return isInt(x)?I(Math.abs(num(x))):R(Math.abs(num(x)));
      case 'sqrt':{if(num(x)<0)throw new RunErr('error',['sqrt: argument is negative']);return R(Math.sqrt(num(x)))}
      case 'sin':return R(Math.sin(num(x)));case 'cos':return R(Math.cos(num(x)));case 'tan':return R(Math.tan(num(x)));
      case 'atan':return R(Math.atan(num(x)));case 'exp':return R(Math.exp(num(x)));
      case 'alog':case 'log':return R(Math.log(num(x)));case 'alog10':case 'log10':return R(Math.log10(num(x)));
      case 'int':case 'ifix':return I(Math.trunc(num(x)));case 'nint':return I(Math.round(num(x)));
      case 'real':case 'float':return R(num(x));
      case 'max':case 'max0':case 'amax1':{var m=Math.max.apply(null,a.map(num));return a.every(isInt)?I(m):R(m)}
      case 'min':case 'min0':case 'amin1':{var m2=Math.min.apply(null,a.map(num));return a.every(isInt)?I(m2):R(m2)}
      case 'len':return I(String(x).length);
      case 'index':return I(String(x).indexOf(String(a[1]))+1);
      case 'char':return String.fromCharCode(num(x));case 'ichar':return I(String(x).charCodeAt(0)||0);
    }
    return undefined;
  }
  function ev(e){
    switch(e.k){
      case 'num':return e.real?R(e.v,e.dp):I(e.v);
      case 'str':return e.v;
      case 'log':return e.v;
      case 'un':{var a=ev(e.a);if(e.op==='.not.')return !truth(a);return e.op==='-'?(isInt(a)?I(-num(a)):R(-num(a),isDp(a))):a}
      case 'bin':{
        var x=ev(e.a),y=ev(e.b);
        if(e.op==='//')return String(x)+String(y);
        if(e.op==='.and.')return truth(x)&&truth(y);if(e.op==='.or.')return truth(x)||truth(y);
        if(e.op==='.eqv.')return truth(x)===truth(y);if(e.op==='.neqv.')return truth(x)!==truth(y);
        if(/^(==|\/=|<|<=|>|>=)$/.test(e.op)){
          var p=typeof x==='string'?x:num(x),q=typeof y==='string'?y:num(y);
          return {'==':p===q,'/=':p!==q,'<':p<q,'<=':p<=q,'>':p>q,'>=':p>=q}[e.op];
        }
        var ii=isInt(x)&&isInt(y),u=num(x),w=num(y),r;
        switch(e.op){
          case '+':r=u+w;break;case '-':r=u-w;break;case '*':r=u*w;break;
          case '/':if(w===0)throw new RunErr(ii?'zerodivide':'zerodivide');r=ii?Math.trunc(u/w):u/w;break;
          case '**':r=Math.pow(u,w);if(ii)r=Math.trunc(r);break;
        }
        if(ii&&Math.abs(r)>34359738367)throw new RunErr('fixedoverflow');
        return ii?I(r):R(r,isDp(x)||isDp(y));
      }
      case 'ref':{
        var v=V[e.name];
        if(e.args&&(!v||!v.a)){var f=intr(e.name,e.args);if(f!==undefined)return f;throw new RunErr('Linkage error',['referencing '+e.name+'|'+e.name,'Segment not found.'])}
        v=vr(e.name);
        var x2=v.a?v.a[idx(v,e.args||[])]:v.v;
        return wrapv(v,x2);
      }
    }
  }
  function truth(x){return typeof x==='boolean'?x:!!num(x)}
  function assign(lhs,x){var v=vr(lhs.name);if(v.a)v.a[idx(v,lhs.args||[])]=store(v,x);else v.v=store(v,x)}
  /* list-directed and formatted output */
  function listItem(x){
    if(typeof x==='string')return x;
    if(typeof x==='boolean')return x?' T':' F';
    if(isInt(x))return String(x.n).padStart(FTLIST_I);
    return isDp(x)?ftDouble(x.n):ftReal(x.n);
  }
  function fmtOut(F,items,cc){ /* cc: write's records, whose first character is carriage control and is not printed
      (MR12.8: write with ("ab", 1x, "cd") prints "b cd"; print with the same format prints all of it) */
    var line='',k=0;
    function out(){st.put((cc?line.slice(1):line)+'\n');line=''}
    function run(L){
      for(var i=0;i<L.length;i++){
        var f=L[i];
        if(f.k==='group'){for(var r=0;r<f.rep;r++)if(run(f.items)===false)return false;continue}
        if(f.k==='lit'){line+=f.v;continue}
        if(f.k==='x'){line+=' '.repeat(f.n);continue}
        if(f.k==='t'){line=(line+' '.repeat(f.n)).slice(0,f.n-1);continue}
        if(f.k==='/'){out();continue}
        if(k>=items.length)return false;
        var x=items[k++],w=f.w,s;
        if(f.k==='i'){s=String(Math.trunc(num(x)));if(w===null)w=s.length;s=s.length>w?'*'.repeat(w):s.padStart(w)}
        else if(f.k==='f'){var d=f.d===null?0:f.d;s=num(x).toFixed(d);if(d===0)s+='.';if(s.charAt(0)==='0'&&w!==null&&s.length>w)s=s.slice(1);if(w===null)w=s.length;s=s.length>w?'*'.repeat(w):s.padStart(w)}
        else if(f.k==='e'||f.k==='d'||f.k==='g'){var dd=f.d===null?6:f.d,m=num(x);var ex=m===0?0:Math.floor(Math.log10(Math.abs(m)))+1,mant=m===0?0:m/Math.pow(10,ex);s=(mant<0?'-':'')+'0.'+Math.abs(mant).toFixed(dd).slice(2)+'E'+(ex<0?'-':'+')+String(Math.abs(ex)).padStart(2,'0');if(w===null)w=s.length;s=s.length>w?'*'.repeat(w):s.padStart(w)}
        else if(f.k==='a'){s=typeof x==='string'?x:String(listItem(x));if(w!==null)s=s.length>w?s.slice(0,w):s.padStart(w)}
        else if(f.k==='l'){s=truth(x)?'T':'F';if(w)s=s.padStart(w)}
        else s=String(listItem(x));
        line+=s;
      }
      return true;
    }
    var guard=0;
    for(;;){
      var r=run(F);
      if(k>=items.length||r===false||!items.length||++guard>1000)break;
      out(); /* the format starts again on a new record */
    }
    out();
  }
  function fmtOf(s){return s.fmt==='*'?'*':typeof s.fmt==='number'?prog.fmts[s.fmt]:fparse(String(s.fmt).replace(/^['"(]+|['")]+$/g,''))}
  function* exec(){
    var pc=0,doStack=[];
    while(pc<S2.length){
      if(++steps%2000===0)yield {};
      var s=S2[pc];
      try{
        var r=yield* step(s,pc);
        if(r==='stop')return;
        pc=r===undefined?pc+1:r;
      }catch(e){if(e instanceof RunErr&&!e.line)e.line=s.line;throw e}
    }
    function* step(s,pc){
      switch(s.k){
        case 'null':case 'format':case 'else':case 'endif':break;
        case 'decl':decl(s);break;
        case 'assign':assign(s.lhs,ev(s.rhs));break;
        case 'end':case 'stop':return 'stop';
        case 'goto':return prog.labels[s.to];
        case 'if':if(truth(ev(s.c))){var r=yield* step(s.then,pc);return r}break;
        case 'ifthen':case 'elseif':{
          if(s.k==='elseif'){return s.arms[s.arms.length-1]+1} /* reached by falling out of an arm */
          var arms=s.arms;
          if(truth(ev(s.c)))break;
          for(var a=1;a<arms.length;a++){
            var t=S2[arms[a]];
            if(t.k==='elseif'){if(truth(ev(t.c)))return arms[a]+1;continue}
            if(t.k==='else')return arms[a]+1;
            if(t.k==='endif')return arms[a]+1;
          }
          break;
        }
        case 'do':{
          var v=vr(s.v),from=ev(s.from),to=num(ev(s.to)),by=s.by?num(ev(s.by)):1;
          if(by===0)throw new RunErr('error',['do loop increment is zero']);
          v.v=store(v,from);
          var count=Math.max(0,Math.floor((to-num(from)+by)/by));
          s.count=count;
          if(count===0)return s.endAt+1;
          doStack.push(s);
          break;
        }
        case 'enddo':{var d=S2[s.start];var vv=vr(d.v);d.count--;if(d.count>0){vv.v=store(vv,num(vv.v)+(d.by?num(ev(d.by)):1));return s.start+1}break}
        case 'dowhile':break;
        case 'print':case 'write':{
          var items=[];s.items.forEach(function(e){var x=ev(e.k==='ref'&&!e.args&&V[e.name]&&V[e.name].a?{k:'ref',name:e.name,args:null}:e);items.push(x)});
          if(s.items.length===1&&s.items[0].k==='ref'&&V[s.items[0].name]&&V[s.items[0].name].a&&!s.items[0].args)items=V[s.items[0].name].a.map(function(x){return wrapv(V[s.items[0].name],x)});
          var F=fmtOf(s);
          if(F==='*'){st.put(items.map(listItem).join('')+'\n')} /* each item right after the last: text with no blank before it */
          else{
            fmtOut(F,items,s.k==='write');
          }
          break;
        }
        case 'read':{
          for(var k=0;k<s.items.length;k++){
            if(!inbuf.length){var l=yield {read:true};inbuf=String(l||'').split(/[\s,]+/).filter(function(x){return x})}
            if(!inbuf.length){k--;continue}
            var tok=inbuf.shift(),it=s.items[k],vv2=vr(it.name);
            var val=vv2.type==='character'?tok.replace(/^['"]|['"]$/g,''):vv2.type==='logical'?/^\.?t/i.test(tok):parseFloat(tok)||0;
            assign(it,vv2.type==='integer'?I(val):val);
          }
          break;
        }
        case 'call':{
          var r2=M.path(s.name);
          throw new RunErr('Linkage error',['referencing '+s.name+'|'+s.name,'Segment not found.']);
        }
      }
      /* the end of a labelled do loop */
      if(s.label!==null){
        for(var j=doStack.length-1;j>=0;j--){
          var dd=doStack[j];
          if(dd.end===s.label){
            var w2=vr(dd.v);dd.count--;
            if(dd.count>0){w2.v=store(w2,num(w2.v)+(dd.by?num(ev(dd.by)):1));doStack.length=j+1;return S2.indexOf(dd)+1}
            w2.v=store(w2,num(w2.v)+(dd.by?num(ev(dd.by)):1));
            doStack.splice(j,1);
          }
        }
      }
      return undefined;
    }
  }
  try{yield* exec()}
  catch(e){
    if(e instanceof RunErr&&e.name==='Linkage error'){
      st.flush();S.level++;
      M.err('Error:  Linkage error by '+where+'|'+((e.line*7+13)&511).toString(8)+' (line '+e.line+')');
      e.extra.forEach(function(x){M.err(x)});
      return;
    }
    throw e;
  }
}
var FTLIST_I=16; /* list-directed output: an integer right-justified in sixteen columns */
function ftReal(n){ /* a real in list-directed output: always in E-form, .xxxxxxxxE+yy in sixteen columns, the value
   first cut to the 27 bits of a single-precision mantissa (2.0/3.0 prints .66666666E+00) */
  if(n===0)return '.00000000E+00'.padStart(16);
  var a=Math.abs(n),e2=Math.floor(Math.log2(a))+1,m=a/Math.pow(2,e2);
  m=Math.floor(m*134217728)/134217728;a=m*Math.pow(2,e2);
  var ex=Math.floor(Math.log10(a))+1,f=a/Math.pow(10,ex),d=Math.round(f*1e8);
  if(d>=1e8){d=Math.round(d/10);ex++}
  if(d<1e7){d*=10;ex--}
  return ((n<0?'-':'')+'.'+String(d)+'E'+(ex<0?'-':'+')+String(Math.abs(ex)).padStart(2,'0')).padStart(16);
}

function ftDouble(n){ /* double precision in list-directed output: .xxxxxxxxxxxxxxxxxxD+yy, eighteen digits, in twenty-six
   columns. The machine's 63-bit mantissa gives eighteen good digits; here the last two are 0 (MR12.8 prints 2.0d0/3.0d0
   as .666666666666666667D+00, this .666666666666666700D+00) */
  if(n===0)return '.000000000000000000D+00'.padStart(26);
  var m=Math.abs(n).toExponential(15).split('e'),d=(m[0].replace('.','')+'00'),ex=+m[1]+1;
  return ((n<0?'-':'')+'.'+d+'D'+(ex<0?'-':'+')+String(Math.abs(ex)).padStart(2,'0')).padStart(26);
}

/* ---------- the commands ---------- */
M.compile=function(which,a){if(which==='pl1')M.pl1(a);else M.fortran(a)};
});
