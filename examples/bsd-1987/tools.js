/* PHOSPHOR-9 terminal: machine "bsd-1987", the writing tools explain, diction and style, and systat and window, loaded the first
   time one runs (later.js). Each follows its 4.3BSD source routine by routine: usr.bin/diction (explain.sh; diction.sh and diction.c;
   style.sh with nwords.l, nhash.c, dict.c, ydict.c, abbrev.c, end.l, ehash.c, edict.c, part.l, pscan.c and outp.c), ucb/systat and
   ucb/window. explain and diction read /usr/lib/explain.d and /usr/lib/dict.d from the file system, and diction and style run
   deroff (roff.js) as their scripts do.
   Copyright (C) 2026 Gaijin Systems. GNU AGPL v3 or later; see LICENSE.

   explain, diction and style, and style's dictionaries below (the words of dict.c, ydict.c, abbrev.c and edict.c, with the sizes of
   nhash.c's and ehash.c's tables), came to 4.3BSD from AT&T's UNIX, under this notice:

Copyright(C) Caldera International Inc. 2001-2002. All rights reserved.

Redistribution and use in source and binary forms, with or without modification, are permitted provided that the
following conditions are met:

Redistributions of source code and documentation must retain the above copyright notice, this list of conditions and the
following disclaimer. Redistributions in binary form must reproduce the above copyright notice, this list of conditions
and the following disclaimer in the documentation and/or other materials provided with the distribution.

All advertising materials mentioning features or use of this software must display the following acknowledgement:

This product includes software developed or owned by Caldera International, Inc.

Neither the name of Caldera International, Inc. nor the names of other contributors may be used to endorse or promote
products derived from this software without specific prior written permission.

USE OF THE SOFTWARE PROVIDED FOR UNDER THIS LICENSE BY CALDERA INTERNATIONAL, INC.
AND CONTRIBUTORS ``AS IS'' AND ANY EXPRESS OR IMPLIED WARRANTIES, INCLUDING, BUT NOT
LIMITED TO, THE IMPLIED WARRANTIES OF MERCHANTABILITY AND FITNESS FOR A PARTICULAR
PURPOSE ARE DISCLAIMED. IN NO EVENT SHALL CALDERA INTERNATIONAL, INC. BE LIABLE FOR
ANY DIRECT, INDIRECT INCIDENTAL, SPECIAL, EXEMPLARY, OR CONSEQUENTIAL DAMAGES
(INCLUDING, BUT NOT LIMITED TO, PROCUREMENT OF SUBSTITUTE GOODS OR SERVICES; LOSS OF
USE, DATA, OR PROFITS; OR BUSINESS INTERRUPTION) HOWEVER CAUSED AND ON ANY THEORY OF
LIABILITY, WHETHER IN CONTRACT, STRICT LIABILITY, OR TORT (INCLUDING NEGLIGENCE OR
OTHERWISE) ARISING IN ANY WAY OUT OF THE USE OF THIS SOFTWARE, EVEN IF ADVISED OF THE
POSSIBILITY OF SUCH DAMAGE.

   systat and window, and their words, are 4.3BSD's, under the Regents' licence:

   Copyright (c) 1980, 1983 The Regents of the University of California. All rights reserved.

   Redistribution and use in source and binary forms, with or without modification, are permitted provided that the
   following conditions are met:
   1. Redistributions of source code must retain the above copyright notice, this list of conditions and the following
      disclaimer.
   2. Redistributions in binary form must reproduce the above copyright notice, this list of conditions and the following
      disclaimer in the documentation and/or other materials provided with the distribution.
   3. Neither the name of the University nor the names of its contributors may be used to endorse or promote products
      derived from this software without specific prior written permission.

   THIS SOFTWARE IS PROVIDED BY THE REGENTS AND CONTRIBUTORS ``AS IS'' AND ANY EXPRESS OR IMPLIED WARRANTIES, INCLUDING, BUT NOT
   LIMITED TO, THE IMPLIED WARRANTIES OF MERCHANTABILITY AND FITNESS FOR A PARTICULAR PURPOSE ARE DISCLAIMED. IN NO EVENT SHALL
   THE REGENTS OR CONTRIBUTORS BE LIABLE FOR ANY DIRECT, INDIRECT, INCIDENTAL, SPECIAL, EXEMPLARY, OR CONSEQUENTIAL DAMAGES
   (INCLUDING, BUT NOT LIMITED TO, PROCUREMENT OF SUBSTITUTE GOODS OR SERVICES; LOSS OF USE, DATA, OR PROFITS; OR BUSINESS
   INTERRUPTION) HOWEVER CAUSED AND ON ANY THEORY OF LIABILITY, WHETHER IN CONTRACT, STRICT LIABILITY, OR TORT (INCLUDING
   NEGLIGENCE OR OTHERWISE) ARISING IN ANY WAY OUT OF THE USE OF THIS SOFTWARE, EVEN IF ADVISED OF THE POSSIBILITY OF SUCH
   DAMAGE.
*/
(function(P){
'use strict';
function cmd(name,path,run){P.command({names:[name],path:path,noHelpFlag:true,run:run})}
function err(t){P.typeLine(t,'err')}
function open(t){return Object.assign([t],{open:true})} /* text with no newline after it: a prompt */
function readable(f){var n=P.named(f),r=n&&P.unread(n);return n&&r&&!r.prot?n:null}
function reader(){ /* a line at a time from the pipe or the file given with <, else from the keyboard; null at the end or an interrupt */
  var S=P.stdin();
  return function(prompt,then){
    if(!S){P.ask(prompt,function(l){then(l===P.INT?null:l)});return}
    if(prompt)P.say(open(prompt));
    var l=S.length?S.shift():null;P.queue(function(){then(l)});
  };
}
/* ---------- the writing tools: explain, diction and style (usr.bin/diction). Each is the shell script 4.3BSD installs, and the
   programs it runs: deroff (roff.js) through P.capture, then dprog (diction.c), or style1, style2 and style3 (nwords.l with
   nhash.c, dict.c, ydict.c and abbrev.c; end.l with ehash.c and edict.c; part.l with pscan.c and outp.c), each ported routine by
   routine, with lex's rules (the longest match, the first rule of those as long) worked by lexer() below ---------- */
function isupper(c){return c>='A'&&c<='Z'}
function islower(c){return c>='a'&&c<='z'}
function isalnum(c){return /^[A-Za-z0-9]$/.test(c)}
function isspace(c){return c===' '||c==='\t'||c==='\n'||c==='\r'||c==='\f'||c==='\v'}
function rev(s){return s.split('').reverse().join('')}
function libText(f){ /* a file of /usr/lib as the file system has it now; null if it cannot be read */
  var n=readable(f);if(!n)return null;var L=P.text(n);return L.join('\n')+(L.length&&!L.open?'\n':'');
}
/* sh's echo, as the scripts use it: -n first leaves out the newline */
function shEcho(a){if(a[0]==='-n')return open(a.slice(1).join(' '));return [a.join(' ')]}
/* deroff with these arguments, reading the files it names or else the input: then(its output as one string) */
function deroff(args,then){
  var files=args.filter(function(x){return x.charAt(0)!=='-'}),line='deroff'+args.map(function(x){return ' '+P.shQuote(x)}).join('');
  function run(input){P.capture(line,input,function(L){L=L.slice();var t=L.join('\n');then(t===''?'':t+(L.open?'':'\n'))})}
  if(files.length)P.queue(function(){run(null)});
  else P.input([],function(L){run(L)});
}
function sayText(t){ /* printed text: whole lines, and the last one open if it has no newline */
  if(t==='')return;var L=t.split('\n');if(L[L.length-1]==='')L.pop();else L.open=true;P.say(L);
}

/* explain: explain.sh. "phrase?", and sed prints each line of /usr/lib/explain.d the phrase (a pattern) matches before its tab */
cmd('explain','/usr/bin',function(){
  var rd=reader();
  (function loop(){
    P.say(['phrase?']);
    rd('',function(l){
      if(l===null){P.status(0);return}
      var x=l.replace(/^[ \t]+|[ \t]+$/g,''),out=[];
      if(/^[a-z]/.test(x)){
        var t=libText('/usr/lib/explain.d'),re=null;
        try{re=new RegExp(P.bre(x)+'.*\t')}catch(e){}
        if(t===null)P.typeLine("sed: can't read /usr/lib/explain.d: No such file or directory",'err'); /* unverified */
        else if(re&&x.indexOf('/')<0)t.split('\n').forEach(function(s){var m;if(re.test(s)&&(m=/^(.*)\t(.*)$/.exec(s)))out.push('use "'+m[2]+'" for "'+m[1]+'"')});
      }
      if(out.length)P.say(out);
      loop();
    });
  })();
});

/* ---------- dprog: diction.c. A dictionary machine of the phrases (Aho and Corasick's) runs over the text, and each sentence with
   a phrase in it is printed with the phrases in *[ ]* ---------- */
var DTABLE=(function(){ /* diction.c's table: what each character counts as */
  var t=[],i;for(i=0;i<128;i++)t.push(0);
  t[10]=32;for(i=32;i<127;i++)t[i]=32;t[33]=46;t[46]=46;t[63]=46;
  for(i=48;i<58;i++)t[i]=i;for(i=65;i<91;i++){t[i]=i+32;t[i+32]=i+32}
  return t;
})();
function dprog(text,pats,lineno){
  var MAXSIZ=6500,w=[],smax=0,o='';
  function node(){return {inp:0,out:0,nst:null,link:null,fail:null}}
  for(var k=0;k<MAXSIZ;k++)w.push(null);
  function W(k){if(!w[k])w[k]=node();return w[k]}
  function ch(c){return c<0||c>127?0:c}
  /* cgotofn: the goto function, from the phrases, one a line; ~ before one makes it one not to report */
  var ai=0;
  function getargc(){return ai<pats.length?pats.charCodeAt(ai++):-1}
  function overflo(){throw 'wordlist too large'}
  (function cgotofn(){
    var c,s=0,ct=0,neg=0;
    smax=0;W(0);
    for(;;){
      c=getargc();
      if(c===126){neg++;c=getargc()}
      if(c===-1)return;
      if(c===10){W(s).out=neg?-1:(ct-1<<24>>24);neg=ct=0;s=0;continue}
      for(;;){
        if(W(s).inp===c){s=W(s).nst;ct++;break}
        if(W(s).inp===0){ /* enter */
          do{
            W(s).inp=c;ct++;
            if(smax>=MAXSIZ-1)overflo();
            W(s).nst=++smax;W(smax);s=smax;
          }while((c=getargc())!==10&&c!==-1);
          W(smax).out=neg?-1:(ct-1<<24>>24);neg=ct=0;s=0;
          if(c===-1)return;
          break;
        }
        if(W(s).link===null){
          if(smax>=MAXSIZ-1)overflo();
          W(s).link=++smax;W(smax);s=smax;
          continue; /* goes on to enter */
        }
        s=W(s).link;
      }
    }
  })();
  /* cfail: the failure function, breadth first */
  (function cfail(){
    var queue=[],s=0,state,bstart,c,q;
    do{if(W(s).inp!==0)queue.push(W(s).nst)}while((s=W(s).link)!==null);
    while(queue.length){
      s=queue.shift();
      do{
        if((c=W(s).inp)!==0){
          bstart=0;queue.push(q=W(s).nst);
          state=W(s).fail;
          for(;;){
            if(state===null){state=0;bstart=1}
            if(W(state).inp===c){
              do{
                W(q).fail=W(state).nst;
                if(W(W(state).nst).out!==0&&W(q).out===0)W(q).out=W(W(state).nst).out;
              }while((q=W(q).link)!==null);
              break;
            }
            else if((state=W(state).link)!==null)continue;
            else if(bstart===0){state=null;continue}
            break;
          }
        }
      }while((s=W(s).link)!==null);
    }
  })();
  var nsent=0,nhits=0,nsucc=0,lcount=1,olcount=1,linemsg=1;
  /* execute: diction.c's buffer of 1024, read 512 at a time and round again; what lies past what was read is what it held before */
  var data=[],fo=0,BUF=[],q;
  for(q=0;q<text.length;q++)data.push(text.charCodeAt(q));
  for(q=0;q<1025;q++)BUF.push(0);
  function read(at,n){var k=0;while(k<n&&fo<data.length)BUF[at+k++]=data[fo++];return k}
  function at(k){return ch(BUF[k]||0)}
  var p=0,c=0,nlp=0,begp=-1,endp=-1,oct=0,hit=0,savc=null,savp=null,savct=0,ccount=0;
  function outc(addr){
    if(lineno&&linemsg){o+='beginning line '+olcount+'\n';linemsg=0}
    while(nlp<addr){
      var x=at(nlp);
      if(oct>60&&DTABLE[x]===32&&nlp!==begp&&nlp!==endp){oct=0;o+='\n'}
      if(nlp===begp){
        if(oct>45){o+='\n';oct=0}
        if(oct===0||DTABLE[x]!==32){o+='*[';oct+=2}
        else{o+=' *[';oct+=3}
      }
      if(x===10){BUF[nlp]=32;x=32}
      if(x===32&&oct===0);
      else{o+=String.fromCharCode(x);oct++}
      if(nlp===endp){
        if(x!==32){o+=']*';oct+=2}
        else{o+=']* ';oct+=3}
        if(oct>60){o+='\n';oct=0}
      }
      nlp++;
    }
  }
  function refill(){ /* the read when the count runs out: false at the end */
    if(p===1024)p=0;
    ccount=p>512?read(p,1024-p):read(p,512);
    return ccount>0;
  }
  function upto(){if(p<=nlp){outc(1024);nlp=0}outc(p)} /* the sentence so far, round the end of the buffer if need be */
  var renter=false;
  main:for(;;){
    if(!renter){
      if(--ccount<=0&&!refill())break;
      if(p===1024)p=0;
    }
    renter=false;
    var cur=DTABLE[at(p)],restored=false;
    for(;;){ /* nstate */
      if(W(c).inp===cur){c=W(c).nst;break}
      if(W(c).link!==null){c=W(c).link;continue}
      if(savp!==null){c=savc;p=savp;if(ccount>savct)ccount+=savct;else ccount=savct;savc=savp=null;restored=true;break}
      c=W(c).fail;
      if(c!==null)continue;
      c=0;
      for(;;){ /* istate */
        if(W(c).inp===cur){c=W(c).nst;break}
        if(W(c).link!==null){c=W(c).link;continue}
        break;
      }
      break;
    }
    if(c===null)c=0;
    if(restored||W(c).out){
      var save=false;
      if(!restored){
        var nx=DTABLE[at(p+1)];
        if(W(c).inp===nx&&W(c).nst!==null)save=true;
        else if(W(c).link!==null)for(var sc=W(c).link;sc!==null;sc=W(sc).link)if(W(sc).inp===nx){save=true;break}
        if(save){savp=p;savc=c;savct=ccount}
      }
      if(!save){ /* hadone */
        savc=savp=null;
        if(W(c).out===-1){c=0;renter=true;continue main} /* a ~ phrase: not one to report; this character again from the start */
        begp=p-W(c).out;if(begp<0)begp+=1024;endp=p;
        hit=1;nhits++;
        if(at(p)===10)lcount++;
        if(DTABLE[at(p++)]===46){
          linemsg=1;
          if(--ccount<=0&&!refill())break;
        }
        nsucc=1;upto();
        nlp=p;c=0;begp=endp=-1;
        continue;
      }
    }
    /* cont */
    if(at(p)===10)lcount++;
    if(DTABLE[at(p++)]===46){
      if(hit){upto();o+='\n\n'}
      linemsg=1;
      olcount=at(p)===10?lcount+1:lcount;
      hit=0;oct=0;nlp=p;c=0;begp=endp=-1;nsent++;
    }
  }
  return {out:o,nsent:nsent,nhits:nhits,nsucc:nsucc,lcount:lcount};
}
/* diction: diction.sh. deroff, and dprog -d with -n (none of the default phrases) and -f file (its phrases too) */
cmd('diction','/usr/bin',function(a){
  P.say(shEcho(a));
  var A=a.slice(),flag='',nflag=false,kflag=false,mflag='-me',lflag='-ml',file=null,rest=[];
  for(var k=0;k<a.length&&A.length;k++){
    var x=a[k];
    if(x==='-f'){flag='-f';A.shift();file=A.length?A.shift():null;continue}
    if(x==='-n'){nflag=true;A.shift();continue}
    if(x==='-k'){kflag=true;A.shift();continue}
    if(/^-m[msea]$/.test(x)){mflag=x;A.shift();continue}
    if(x==='-ml'){lflag=x;A.shift();continue}
    rest=A.slice();break;
  }
  deroff((kflag?['-k']:[]).concat([lflag,mflag],rest),function(t){
    var pats='';
    if(!nflag){
      var d=libText('/usr/lib/dict.d');
      if(d===null){err("diction: can't open default dictionary");P.status(2);return}
      pats=d;
    }
    if(flag&&file!==null){
      var f=readable(file);
      if(!f||P.find(file).type==='d'){err("diction: can't open "+file);P.status(2);return}
      pats+=P.text(f).join('\n')+'\n';
    }
    var r;
    try{r=dprog(t,pats)}catch(e){if(typeof e!=='string')throw e;err(e);P.status(2);return}
    sayText(r.out+'number of sentences '+r.nsent+' number of phrases found '+r.nhits+'\n');
    P.status(r.nsucc===0?1:0);
  });
});

/* style's dictionaries: [table size, its two primes, "word" and its part of speech, ...] for nhash.c (D1) and ehash.c (D2) */
var D1={"lookup":[499,487,491,"aA anA theA canx cannotx couldx didx doz doesy hade haveg hasf mayX mightX mustX shallX shouldX willX wouldX toF ownJ amc beenB areb beB beingB isc wasc wereb andC butC orC norC yetD noJ notD hisO herO itsO myO ourO theirO yourO aboveP aboardP acrossP afterp againstP alongP amidP amongP aroundP asp atP beforep beneathP behindP belowP besidep besidesP betweenP beyondP byP downP duringP exceptP forp fromP inP insideP intoP ontoP likep nearP ofP offP onP outsideP overP pastJ perP throughP tillP towardP towardsP underP untilp upP uponP viaP withP withinP withoutP IK heK itK meR usR himR themR hersR theirsR mineR noneR onea oursR sheK thereR theseW theyR thisa thoseW weR whow whoeverw whomS whoseR youR yoursR anyoneK everyoneK someoneK anybodyK everybodyK somebodyK nobodyK anythingK nothingK somethingK everythingK everywhereL anywhereK nowhereL somewhereL someplaceK noplaceK anyplaceK everyplaceK enoughW fewW lessW muchW moreW mostW othera othersW anothera someW eithera neithera severalW allW bothW eacha manyW myselfR yourselfR himselfR herselfR itselfR yourselvesR themselvesR althoughS becauseS howeverS ifS onceS sincep soD thoughS unlessS whenS wheneverS whateverS whileS whereS whyS howS whatT inasmuchS whereasS whereverS wherebyS thatT whichT moreoverS furthermoreS thereforeS henceS neverthelessS otherwiseS afterwardsS thanS stillS alsoD thusD sometimesD sometimeD somedayD alreadyD alrightD tooD ableJ suchJ sameG singleJ littleG anyG halfG doubleY everyJ almostD aboutp thenD soonD fastG wellG oftenD hereD nowD alwaysD neverD maybeD perhapsD veryG quiteD ratherD justG evenG leastG firstG longG backG nextG farG lastG elsewhereD throughoutp awayG somewhatD todayL tomorrowL creptd keptd leaptd sleptd sweptd weptd maded wond sangd heardd droved wroted builtd dealtd feltd stungd clungd flungd hungd rungd strungd swungd wrungd spund roded rangd swamd sprangd sawd satd rosed gaved grewd drankd boughtd foughtd broughtd caughtd soughtd taughtd thoughtd sungd drivend writtend riddend swumd seend risend drunkd oughtV agoG outG againD begand begund bentd boundd bitd bittend blewd blownd broked brokend chosed camed dugd drewd drawnd ated eatend felld fallend fedd foundd flewd flownd forgotd forgottend frozed frozend gotd gottend givend wentd goned grownd hidd hiddend heldd beheldd kneltd knewd knownd laidd ledd lentd layd laind litd lostd meantd metd mistookd mistakend paidd rand saidv soldd sentd shookd shakend shoned shownd shrankd shrunkd sankd sunkd slidd slungd spoked spokend spentd stoodd spreadd stoled stolend stuckd struckd swored swornd swollend tookd takend tored tornd toldv threwd thrownd understoodd wored wornd woved wovend woundd rund gasU whetherS doned becamed chosend comed becomed childrenn peoplen everD accordingP unpaidd interwovend colorZ togetherD leftd setd bornd cutd putd sentd altogetherD unchangedJ forthD upheldd therewithD insteadD ahi ahai ayi bahi booi ehi geei hai heyi hii hoi hurrahi ohi ouchi rahi shi ughi wheei woei wowi readyJ deepJ aloneJ oldJ aheadD betterG overlaidd laterG abroadD furtherG heavyJ majorU seriesN greatJ overseasG afterwardS awardZ cowardN forwardU stewardZ wardZ xN"],"ary":[113,107,109,"auxiliY beneficiY binY capillY catenY constabulY contemporY contrY corollY coronY dietY dignitY documentY formulY honorY incendiY intermediY itinerY judiciY lapidY legionY luminY maxillY mercenY militY millenY missionY mortuY obituY officiY ordinY penitentiY pensionY plenipotentiY preliminY primY proprietY reactionY revolutionY rotY secondY semidocumentY solitY statuY subsidiY summY tributY usufructuY veterinY visionY actuN adversN angN anniversN antiphonN antiquN apiN apothecN aviN beggN boundN burglN bursN calvN canN capitulN commentN commissN depositN diN dictionN dispensN distributN dromedN emissN estuN functionN glossN granN infirmN librN mandatN ossuN ostiN ovN parcenN piscN plagiN quandN questionN rosN rosemN salN sanctuN secretN seminN syllabN undersecretN vagN vocabulN centenY counterrevolutionY insurrectionY vV overweH weH"],"cy":[13,7,1,"fanU merY regenY bounJ chanJ fleeJ iJ juiJ laJ raJ sauJ spiJ"],"ery":[59,47,43,"fiJ quZ beJ blistJ blubbJ blustJ briJ cheJ cindJ clattJ clustJ coppJ feathJ flickJ flowJ fluttJ gingJ glittJ heathJ jaspJ jittJ lathJ leathJ leJ littJ lowJ ornJ papJ peppJ plastJ powdJ puckJ quavJ rubbJ shimmJ shivJ showJ shuddJ silvJ slippJ slithJ slobbJ slumbJ smothJ spidJ splintJ summJ totJ twittJ watJ whiskJ whispJ bowY buttY livY trumpY"],"fy":[23,17,19,"jifN tafN beeJ comJ dafJ dandrufJ flufJ gooJ gulJ hufJ ifJ leaJ pufJ scrufJ scurJ snifJ snufJ spifJ stufJ turJ"],"gy":[29,19,23,"allerN anthropophaN bacteriophaN bibliopeN chemurN clerN cosmoloN cytophaN dramaturN effiN electrometallurN eleN enerN letharN liturN metallurN orN porN prodiN strateN synerN syzyN thaumaturN zymurN bugY dogY"],"ity":[11,5,7,"utilY fruJ rabbJ whJ uppJ pZ"],"ly":[281,271,277,"beastJ blackguardG bodiG cleanG courtG cowardG deadG earG easterG fatherJ friendG ghastG ghostJ gingerG godJ heavenJ hourG kindG kingG knightG laggardG leisureG likeG liveG loathG lordG loverG lowG manG mannerG masterG minuteG nightG northeasterG northwesterG onG poorG princeG rascalG seemG sightG sisterG slatternG slovenG soldierG southeasterG southerG southwesterG stateG surG timeG uncleanG unkindG unmannerG unseemG untimeG weakG westerU womanG yearG bubbY famiY liY melanchoY woolY daiG alZ belN dolZ gulZ jelZ oversuppZ pZ ralZ repZ salZ sulZ suppZ talZ bastardJ beggarJ brambJ bristJ brotherJ burJ butcherJ childJ chilG churchJ citizenJ colonialJ comeJ costJ crackJ crawJ creatureJ crinkJ crumbJ cuddJ curJ dastardJ dimpJ drizzJ earthJ eeJ elderJ flannelJ fleshJ friarJ frilJ frizzJ gainJ gangJ gentlemanJ giggJ gnarJ goggJ goodJ gravelJ grisJ gristJ grizzJ grumbJ hackJ hazelJ hilJ hoJ homeJ iridescentJ jewelJ jiggJ jingJ jowJ jungJ kinestheticalJ knurJ lairdJ lavishJ loneJ maidenJ marbJ marJ matronJ meaJ measJ miserJ mizzJ motherJ neighborJ nubbJ oiJ otherworldJ painterJ palJ paJ pearJ pebbJ pimpJ portJ prickJ priestJ rattJ roiJ rubbJ ruffianJ ruffJ rumbJ rumpJ saintJ scaJ scholarJ scoundrelJ scrabbJ scraggJ scrawJ seamanJ shapeJ shelJ shingJ silJ sluggardJ sJ smelJ snarJ southernJ spindJ sportsmanJ sprightJ squalJ squirrelJ statesmanJ steeJ straggJ stubbJ swirJ tangJ thegnJ thistJ tinkJ tinselJ treacJ trembJ twinkJ twirJ ugJ unearthJ unfriendJ ungainJ ungodJ unhoJ unlikeJ unloveJ unmanJ unruJ unsightJ unworldJ veaJ waggJ walJ weatherJ wifeJ wiggJ wiJ winterJ wizardJ wobbJ worldJ wriggJ wrinkJ anomaN assembN bibliophiN bilN brachycephaN butterfN contumeN dilN doiN duopoN filN firefN folN hillbilN holN homiN hurN lolN monopoN northerU philateN potbelN telN appV compV dalV dillydalV impV misappV overfV reV bulU fU multipU fortnightG jolG loveG monthG bimonthG orderY disorderJ quarterG sickG semiweekG weekG biweekG"],"ory":[59,47,43,"accessY advisY ambulatY crematY depilatY directY interrogatY lavatY mandatY reformatY refractY repositY salutatY signatY valedictY allegN armN categN chicN conservatN cosignatN depositN dispensatN dormitN dN emunctN factN glZ hickN histN inventZ ivN judicatN laboratN lN manufactN memN observatN offertN oratN pillZ prehistN priN protectN purgatN rectN repertN stZ succN suppositN territN theN trajectN vainglN victN vomitN consummatD preparatG"],"ry":[59,47,53,"dH faiY luxuY tawdJ aiJ angJ blurJ burJ countY firJ fleuJ flouJ furJ glaiJ haiJ hungJ merJ miJ paltJ scarJ sorJ spiJ spJ starJ sultJ sundJ wintJ wiJ berZ carZ cZ descV ferZ flurZ fZ hurZ parZ pZ quarZ scurZ tarH tZ worZ buV curZ decV harV intermarV marV miscarV serV whirV wH awD"],"ty":[127,109,113,"jetU pretU catY dainY hearY nifY parY pasY penalY plenY potY socieY trusY admiralN anxieN beauN booN bounN casualN certainN champerN commonalN contrarieN counN cruelN depuN difficulN dishonesN disloyalN ditN dubieN duN dynasN entireN entreaN faculN frailN gaieN honesN immodesN impieN improprieN indigestibilN inebrieN kitN liberN loyalN majesN mayoralN modesN moieN naiveN niceN nimieN notorieN novelN patN pederasN peripeN personalN pieN pigsN poverN properN proprieN puberN punN realN royalN sacrisN satieN sergeanN severalN shanN shelN shrievalN smarN sobrieN sofN sovereignN specialN spiritualN subcontrarieN subtilN subtleN sureN treaN tutN uncertainN unsafeN varieN viceroyalN viscounN warranN zloN amnesZ dirH empH guaranZ jutZ putZ safeZ sZ travesZ mighG twisD eighY fifY forY nineY sevenY sixY thirY twenY"],"abbrev":[71,61,67,"StN DrN DrsN MrN MrsN MsN RevN NoY NosY NOY NOsY noY FigY FigsY DeptY DeptsY deptY deptsY EqY EqsY eqY eqsY dBY vsP inY ftY yrY cktsY miY JrJ jrJ ChY chY RefY RefsY refY refsY IncJ CoN CorpN JanN FebN MarN AprN JunN AugN SeptN OctN NovN DecN SenY SensY RepY HonY GovY LtY ColY ComdrY CmdrY CaptY CalifN KyN VaN"]};
var D2={"able":[43,37,41,"noihsafY mmalfY ronohY rucniY nifedniY tonY vresboY hsirepY tropY topY ciderpY sY icosY risednuY yolpmenuY noitnemnuY hcuotnuY iravY tegevY tsU cZ fZ llysZ tZ egnahcG sidV neV tsnocN gN llysonomN rapN llysylopN temitN llysirtN tnrutN covN tkrowN"],"ace":[11,5,7,"lpnommocY frusU frusrednuY lpynaD paD lpemosD"],"age":[61,53,59,"revaU dnabZ rrabZ cZ lfuomacZ madZ rofZ gZ ragZ hrromehZ namZ ssamZ tnomZ gtromZ rtuoZ kcapZ pZ ssapZ mirglipZ llipZ rZ pmarZ varZ mmurZ tobasZ vlasZ vasU mmircsZ tsZ yovZ wZ tspuU tsnwodY revoY sY tnivY ussaV ruocsidV gnesidV rapsidV ruocneV gneV rneV sivneV namsimV kcaperV mmurcsV vartsV"],"ance":[37,29,31,"iffaZ wollaZ labZ netnuocZ labretnuocZ dZ netnuocsidZ tsidZ rtneZ nifZ lgZ lZ labrevoZ nepZ rpZ vdaU hcU morU rtZ hneV tsidtuoV niferV labnuV ksaD hcrepD velerN tropmiN tsniN cifingisniN tsbusN nimulN cifingisN iravniN velerriN"],"ant":[31,23,29,"llagU hcremU dromU lsU urtU cedV hcnesidV lpsidV hcneV lpxeV villagV lpretniV velV cerV lperV lppusV hcZ nevocZ csedZ rgZ lpmiZ pZ lpZ rZ netZ lpsnartZ wZ rrawZ csU"],"cal":[19,13,17,"ofibY imehcY irelcY olY isumY idoirepY idarY sarY orpicerY itrevY edN ajN semN odepN imehcortepN itN nitN"],"cle":[13,7,11,"itraZ ycibZ inorhcZ ricZ ycZ anamZ ycrotomZ sumZ annipZ anrebatZ ricneV"],"ee":[31,23,29,"rcedZ cmeZ rgilifZ ssacirfZ hsinragZ tnaraugZ nkZ velZ rupZ referZ sZ ravihsZ geeuqsZ tZ rtZ tsurtZ rgaV rgasidV lfV serofV rfH srevoV tnesbaY lY rhtY laJ rferacJ wJ"],"ence":[31,23,29,"reffidZ irepxeZ fZ inevnocniZ ulfniZ referZ reverZ tnesZ uqesZ lisZ mmocV hD htD hwD lavN uqesnocN diveN iduaN inevnocN sseN icsN lupoN itapN rehocN irepxeniN tsixenonN cselosboN serpN"],"ess":[47,41,43,"rddaZ rggaZ ssaV rttubZ racZ rpmocZ fnocV rpmocedV rpedV rgidV ssopsidV rtsidU rdU rgeZ rpxeU rtrofZ ugZ rpmiZ mZ sboV rppoV ugtuoV ssopV cerpV ssoperpV rpZ rtserpV corpU forpV rgorpZ cerZ rderZ rgerZ ssoperV rperV rgorterV rtsZ rppusV rgsnartV rdnuV cxeY cnirpY"],"est":[67,59,61,"htrafG rmraN rkcabN hebN uqebN hcN uqnocN rtoofN rdaehN cniN uqniN pN irpN terN fgnosN rnuN ebedliwN gnuoyY zN ttaV gnocV tedV vedV vidV geV fniV gniV vniV lomV roferV vnierV ggusV rraZ tnocZ rcZ gidZ retnisidZ rofZ ugZ vrahZ rpmiZ retniZ jZ nZ terpZ torpZ uqZ uqerZ rZ pmetZ tZ vZ rwZ bG nraeY finamU wdimU whtronU whtuosU wU nohG htrufD"],"ful":[43,37,41,"daerdY htiafY epohY deenY mraN gabN lerrabN elttobN pucN raeN eyeN krofN ssalgN dnahN esuohN rajN gujN palN htuomN liapN epipN etalpN tekcopN topN moorN kcasN poocsN levohsN niksN edapsN noopsN kcitsN noopselbatN pucaetN noopsaetN elbmihtN waG"],"ible":[19,13,17,"tsubmocY trevnocY giridY gileY gileniY gnatniY sivniY sreverY snesY srembusY gnatY dnevY tsubmocniY bN curcN ofN dnamN ruhtN"],"ic":[151,139,149,"medacaY lyrcaY tsongaY lohoclaY tehtsenaY toibitnaY tpesitnaY temhtiraY nesraN tirhtraY tecsaY tamotuaY sabY tsiretcarahcY hcY norhcY ssalcY retcamilcY locY mocY temsocY tircY tebaidY rtceleidY tsemodY rtnecceY tcelceY tpilceY rtnecogeY tsaleY tilcneY peY medipeY tpelipeY tcetueY tanafY lorfZ nomrahY tsiruehY mredopyhY tanulY gamY nahcemN rtemY mimU tsanomY asomY tsymY tocranY toruenY napU tetapirepY nomrahlihpY tsalpY melopY nhcetylopY tsongorpY hcyspY tamosohcyspY lbupY tardauqY tnamorY tamehcsY tsalohcsY tatsY otsY tehtnysY tcatY nhcetN tsalpomrehtY notY portY nahcemoreaN bmelaN tcraY psaN ttaN rdlabN rpohsibN locubY rbmacN tcarporihcN relcN nilcN nycN tcelaidY teruidN tsaiselcceN ripmeY hteN rbafN lragN terehN tircrepyhN golliN golN demN sumN rygenapN rogerapN ncipZ lraglipN nilcilopN nilcylopN lerN lbuperN rotehrN ssalcimesN tpeksN tsitatsN notbusN notrepusN dnysN tN potN ffartZ nutN remrutN syhpV"],"ice":[11,5,7,"ohcY fforetniJ nG vresU rhtK wtG"],"ion":[89,79,83,"llibY tatimiY llimY tavresboY sicerpY llirdauqY llitniuqY llirtY nuY droccaY ralcY nunonJ tcuaZ tiduaZ tpacZ tuacZ ssimmocZ tidnocZ hsucZ sullisidZ hsafZ tcnufZ tcnuflamZ tnemZ tomZ saccoZ titrapZ snepZ titepZ nipZ tropZ tisopZ tidnocerpZ ssecorpZ troporpZ tisoporpZ tseuqZ tarZ tisoperZ tisiuqerZ tcnasZ tcesZ tatsZ tacavZ sivZ troppaV pmahcZ sivneV ssapmiV tidnocerV hsaferV ssimU tamrofniN tacolN tauqeN retircN gerN srevN tarudN tnevnocN taroprocN snemidN tcarfN tiutniN tatonN tonN tpoN ssapN ssesN tisnartN tilaocN tcnujnocN tpecxeN tnettaniN tceridniN taercerN tatuperN tacitsihposN tisnartN"],"ional":[13,7,11,"tidnocY ssefnocY tutitsnocY tovedY tanY ssecorpY sseforpY ssecerY tcesY sseforpimesY tarriY tarN"],"is":[11,5,7,"targD mirpmiD oegruobY trofJ nelJ"],"ish":[71,61,67,"dnarbZ vredN lgneY tefN nifZ ruolfZ nragZ rebbigN hsahN daresrohN ddakN rapN darN bburN wsU valH ugnaZ melbZ nrubZ dZ lersidZ fZ lopZ lerZ mriksZ fraepsZ uqsZ nratZ nravZ hwZ wZ lobaV lpmoccaV nomdaV notsaV nabV dnalbV rehcV lomedV nimidV lbatsesidV nrufsidV ugnitsidV llebmeV lbatseV ugnitxeV brufV nrufV revopmiV ugnalV ruonV repV nalpV lbupV nupV varV niferV bruferV uqnilerV nelperV lbuperV navV uqnavV"],"ist":[151,139,149,"latipacY nummocY bucY noisnapxeY laredefY latnemadnufY laediY gamiY lairepmiY laudividniY latnemurtsniY lanoitanY larutanY lihinY lanimonY mrofnocnonY mitpoY ficapY noitcetorpY lanoitarY vidicerY noituloverY layorY ralucesY tarapesY laicosY laicepsY tatsY lobmysY ruotY noitilobaY tulosbaY noitcartsbaY vitcaY mralaY roivahebY lartnecY vitcellocY lainolocY lanummocY vitcurtsnocY razcY taefedY nimretedY noisividY tileY pacseY laitnesseY noituloveY noisserpxeY mertxeY csafY nimefY lamrofY laudargY namuhY noisserpmiY noitalfniY lanoitanretniY noitnevretniY noitcepsortniY noitiutniY lanoitarriY noitalosiY tfelY mitigelY larebilY lairetamY litnacremY nredomY hcranomY ssicranY vitanY noitnevretninonY nutroppoY lanretapY noitcefrepY tamgarpY vitimirpY libaborpY vissergorpY dnagaporpY laerY lanoigerY noitcirtserY noisiverY thgirY dasY larutanrepusY laerrusY rorretY lanoitidartY latnednecsnartY lanoitanartluY lasrevinuY revY ssaZ lkcalbZ ehZ wtretniZ lZ mZ serZ wtZ hwU taroprocJ niwradJ tnattelidJ tateJ omJ omimesJ xeocV snocV sedV lneV xeV ofV ohV sniV srepV xeerpV sbusV wtnuV"],"ite":[79,71,73,"sopmocY leY siuqxeJ rovafY nifY nifedniY nifniY soppoY siuqererpY siuqerY lletasY lihpoxotY soppaJ trapibJ rtnocJ nifedJ dureJ lopmiJ soppaniJ dnocniJ trapitlumJ trapJ tepJ lopJ trapirdauqJ dnocerJ soppobusJ nifsnartJ tsevsnartY trapirtJ rtJ bZ psedP manydZ btsorfZ vniZ kZ pserZ rwerZ sZ psZ nuZ wZ bkcabV cV nusidV cxeV depxeV dartxeV rwtsohgV rwdnahV ngiV cniV dniV rwsimV rwrevoV cerV uqerV nuerV rwyksV msV rwepytV rwrednuV rwV hwY usneD uqD"],"ive":[151,139,149,"tacirffaN hcraN hcN snefforetnuocN dneN ssimY goN rdrevoN tagorerpN taccisY sarbaY tasuccaY tiddaY sehdaY tcejdaY tamriffaY tanretlaY talleppaY tisoppaY heebN tpacY tcellocY taromemmocY tcennocY tavresnocY tarepoocY sorrocY snefedY taviredY tcetedY tanimretedY tunimidY tceridY tanodY tceleY sulcxeY tucexeY telpxeY solpxeY tcartxeY fY taxifY tacirfY tigufY tarepmiY tnecniY tinifniY taitiniY tagorretniY tcevniY taxalY talsigelY tomocolY tarranY tanY tanimonY tcejboY sneffoY loY tarepoY tcepsrepY tisopY ssessopY taraperpY tavreserpY tneverpY timirpY ssergorpY tacovorpY ssecerY taticerY talerY tatneserperY tadesY tnatsbusY talrepusY lH dZ rdU gZ hZ jZ tomU tagenU ecreppaV rraV ecnocV nnocV rtnocV ecedV rpedV redV grofV ecnocsimV gsimV desonV ltuoV ecrepV ecnocerpV ecerV lerV verV rtsV vrusV rhtV ecednuV lnuV awV"],"ize":[11,5,7,"ssaN amN stuoY srevoJ rpU sU"],"lar":[37,29,31,"uconibY ucricY ucinufY ugerriY omY ucivanY ucoY ucrepoY ucitrapY ucidneprepY omerpY ugerY acsY upacsY ucesY ucatcepsY utitY ucanrevY hsaN grubN lipretacN lecN lodN pmexeN demN popN lectlasN ohcsN lipZ locZ"],"less":[11,5,7,"tbuodD dragerriD ehtrevenD ehtenonD dragerG bV eriwY"],"man":[11,5,7,"riahcZ revoV erV nuV regY uhY uharfniY uhniJ uhotorpJ uhbusY"],"ment":[37,29,31,"ilaZ guaZ ecZ mocZ elpmocZ ilpmocZ ucodZ irepxeZ refV ofV garfZ ragZ elpmiZ urtsniZ alZ anroZ gipZ igerZ gesZ elppusZ rotZ elcJ elcniJ ehevJ llatsniY norivneN omN irtedN eleN nrevogN trapedN ercniZ eganamN"],"ness":[11,5,7,"ilohY rahZ rahnuV"],"ous":[11,5,7,"nN igilerY icsnocbusY icsnocnuY llacU vzednerZ iverpG"],"ship":[11,5,7,"wollefZ erV snartV nuV rowZ"],"ss":[61,53,59,"orcaG imaG orcssircU orcU apmocU obU arcJ orgU amZ imerJ olgimesJ abY algruohY algU amaV alcedV uagedV ucsidV arrabmesidV imsidV arrabmeV obmeV apmocneV orgneV arahV alctuoV ucrepV aperV aprusV orcnuV urtnuV orckcabZ apybZ avnacZ alcZ ucZ odZ ufZ olgZ argZ ihZ orcretniZ ikZ imZ omZ umZ orctuoZ aprevoZ apZ asZ uhcsZ otZ apsertZ urtZ aldniwZ"],"ure":[89,79,83,"tnevdaZ llaZ tpacZ taciracZ snecZ solcZ tolcZ ffiocZ tcejnocZ tlucZ cZ taefZ gifZ ssifZ tcarfZ tsegZ hcahZ tnedniZ tcelZ lZ cinamZ tcafunamZ namZ saemZ trunZ csboU trevoZ tsapZ tcipZ saelpZ tsopZ sserpZ tcnupZ tparZ tpacerZ tpurZ tplucsZ tcurtsZ tusZ txetZ tcnitZ snotZ trotZ saertZ tnevZ tsevZ jbaV jdaV saemdaV ssaV sniocV jnocV tanedV tcipedV taefsidV gifsidV dneV tparneV sneV mmiV jniV sniV niV tamH mV jrepV giferpV corpV ssaerV snierV cesH gifsnartV sG skcocJ medJ pmiJ cesniJ pJ tanimbusJ zaY tufY tammiY sielY taenimY tamerpJ"],"us":[19,13,17,"gobJ tiremeJ nimP binmoY lpP vividerJ lprusY glavJ bZ llacZ cuacZ snecZ rohcZ cofZ cohZ lpnonZ losD htD"],"ing":[23,17,19,"rbV lcV dV lfV sV lsnuV rtsnuV rwV rZ lsZ tsZ rtsZ wsZ wZ rtsmahZ pZ tZ kN nthgilZ rpsU lddimG"],"ed":[47,41,43,"rflaY elbV bmeV ecxeV ecorpV eccusV tY wV bZ lsbobZ erbZ edZ efZ ehZ enZ esZ hsZ rhsZ lsZ epsZ ewZ erZ ercsZ edniD rY volebY rdnuhY rarfniY rdnikY ewtY tsrowY pibN ercN elgN ergN rtahN emN edsimN pipelellarapN etsN rcasJ"]};
var D2ORDER=["able","ace","age","ance","ant","cal","cle","ee","ence","ess","est","ful","ible","ic","ice","ion","ional","is","ish","ist","ite","ive","ize","lar","less","man","ment","ness","ous","ship","ss","ure","us","ing","ed"];
/* lex: rules [bol, pattern, action]; the longest match wins, and of those as long the first rule. input() and unput() as lex's.
   Text no rule matches goes to L.emit (lex's ECHO) */
function lexer(rules){
  var R=rules.map(function(r){return {bol:r[0],re:new RegExp(r[1],'y'),f:r[2]}});
  return function(text,L){
    var S=text,p=0;
    L.input=function(){return p<S.length?S.charAt(p++):''};
    L.unput=function(c){if(!c)return;if(p>0&&S.charAt(p-1)===c)p--;else S=S.slice(0,p)+c+S.slice(p)};
    while(p<S.length){
      var bol=p===0||S.charAt(p-1)==='\n',best=null,len=0;
      for(var i=0;i<R.length;i++){
        if(R[i].bol&&!bol)continue;
        R[i].re.lastIndex=p;var m=R[i].re.exec(S);
        if(m&&m[0].length>len){best=R[i];len=m[0].length}
      }
      if(!best){L.emit(S.charAt(p++));continue}
      var t=S.substr(p,len);p+=len;best.f(t);
    }
  };
}
/* the hash tables of nhash.c and ehash.c: entries go in as aahash puts them, the first of a word staying; a word looked for in a
   table with no room left ends the program */
function FULL(m){this.msg=m}
function htable(spec,full){
  var T=spec[0],A=spec[1],B=spec[2],keys=[],vals=[];
  for(var i=0;i<T;i++)keys.push(null);
  function h(s,ex,v){
    var key=0,k;
    for(k=0;k<s.length;k++)key=(key+(key<<5)+s.charCodeAt(k))|0;
    key&=32767;
    var p1=key%A,p2=key%B;if(p2===0)p2=17;
    for(k=0;k<T;k++){
      if(keys[p1]===null){if(!ex){keys[p1]=s;vals[p1]=v;return v}return 0}
      if(keys[p1]===s)return vals[p1];
      p1=(p1+p2)%T;
    }
    throw new FULL(full);
  }
  spec[3].split(' ').forEach(function(e){if(e)h(e.slice(0,-1),0,e.slice(-1))});
  return function(s){return h(s,1)};
}
var N1=null,N2=null;
function tables(){
  if(N1)return;N1={};N2={};
  Object.keys(D1).forEach(function(k){N1[k]=htable(D1[k],'hash table full:size '+D1[k][0])});
  D2ORDER.forEach(function(k){N2[k]=htable(D2[k],'hash table full')});
}
/* names.h */
var ART='A',PREP='P',PREP_ADV='p',CONJ='C',BE='B',PRONP='R',PRONS='K',PRONP_ADJ='W',PRONS_ADJ='a',THAT='T',AUX='X',AUXV='x',AUXP='y',AUXS='z',
  BEP='c',BES='b',POS='O',SUBCONJ='S',NOUN='N',NOM='m',VERB='V',ADJ='J',ADV='D',END='E',ING='I',ED='d',NOUN_ADJ='Y',NOUN_VERB='Z',TO='F',UNK='U',
  ADJ_ADV='G',VERB_ADJ='H',NOUN_ADV='L',VERB_ADV='M',WHO='w',HAS='f',HAD='e',HAVE='g',AUXX='Q',NV_PL='n',INTER='i',PNOUN='s',MVERB='v',PLURAL=1,SING=2;

/* ---------- style1: nwords.l. A word to a line, with its part of speech when the dictionaries know it ("N:word"), else spelt
   backwards for style2 to look at its ending ---------- */
function style1(text){
  tables();
  var lookup=N1.lookup,abbrev=N1.abbrev,nt='D:n\'t',qs='c:\'s',fin='E:.',dot=0,first=1,qflg=0,nflg=0,cap=0,o=':\n',L={emit:function(c){o+=c}};
  function OUT1(c,t){o+=c+':'+t+'\n'}
  function OUTN(s){o+=s+'\n'}
  function OUT(t){o+=rev(t)+'\n'}
  function up1(t){return t.charAt(0).toUpperCase()+t.slice(1)}
  function look(f,n,cc,t){var nn=N1[f](t.slice(0,n));OUT1(nn||cc,t)}
  function wd(t){
    var j=lookup(t);
    if(j){
      first=0;
      if(cap){t=up1(t);cap=0;if(dot)OUTN(fin)}
      dot=0;OUT1(j,t);
      if(nflg===1){nflg=0;OUTN(nt)}
      return;
    }
    first=dot=0;
    var n=t.length;
    if(t.charAt(n-1)==='y'&&cap===0){
      switch(n>=2?t.charAt(n-2):''){
      case 'c':look('cy',n-2,NOUN,t);break;
      case 'f':look('fy',n-2,VERB,t);break;
      case 'l':look('ly',n-2,ADV,t);break;
      case 'g':if(n>=3&&t.charAt(n-3)==='o'){OUT1(NOUN,t);break}look('gy',n-2,ADJ,t);break;
      case 'r':
        switch(n>=3?t.charAt(n-3):''){
        case 'a':look('ary',n-3,ADJ,t);break;
        case 'o':look('ory',n-3,ADJ,t);break;
        case 'e':look('ery',n-3,NOUN,t);break;
        default:look('ry',n-2,NOUN,t);
        }
        break;
      case 't':if(n>=3&&t.charAt(n-3)==='i')look('ity',n-3,NOUN,t);else look('ty',n-2,ADJ,t);break;
      default:OUT(t);
      }
    }
    else if(cap){t=up1(t);cap=0;OUT1(NOUN_ADJ,t)}
    else OUT(t);
  }
  function ahead(t){ /* a word that goes on after its dot: the dot and what follows up to a space (but the letter after the dot) */
    var c=L.input();
    if(isalnum(c)){
      t+='.';
      while((c=L.input())!==''&&!isspace(c))t+=c;
      L.unput(c);
      return {t:t,r:1};
    }
    L.unput(c);L.unput('.');
    return {t:t,r:0};
  }
  function pos(flg,t){
    if(flg===1)t=t.charAt(0).toLowerCase()+t.slice(1);
    var ii=t.lastIndexOf('\''),j=lookup(t.slice(0,ii));
    if(j){OUT1(j,t.slice(0,ii));OUTN(qs)}
    else{if(flg===1)t=up1(t);OUT1(POS,t)}
  }
  var lc=function(t){return t.toLowerCase()};
  var run=lexer([
    [1,'[.!].+\\n',function(t){if(dot){OUTN(fin);dot=0;first=1}o+=':'+t}],
    [0,'May',function(t){if(first===0)OUT1(NOUN,t);else{first=0;cap=1;wd('may')}}],
    [0,'U\\.S\\.',function(t){OUT1(NOUN,t)}],
    [0,'[A-Z][a-z]*\'s',function(t){pos(1,t);if(first===1)first=0}],
    [0,'[A-Z]+\'s',function(t){OUT1(POS,t)}],
    [0,'[a-zA-Z0-9]+(-[a-zA-Z0-9]+)+',function(t){OUT1(NOUN_ADJ,t)}],
    [0,'[A-Z][A-Z]+',function(t){var c=L.input();if(c==='s')OUT1(PNOUN,t+'s');else{L.unput(c);wd(lc(t))}}],
    [0,'[LD]\'[A-Z][a-z]*',function(t){OUT1(NOUN_ADJ,t)}],
    [0,'[A-Z][a-z]*',function(t){
      if(first===1)first=0;else cap=1;
      if(t==='I'){cap=0;wd(t);return}
      wd(lc(t.charAt(0))+t.slice(1));
    }],
    [0,'[0-9]:[0-9][0-9]',function(t){OUT1(NOUN_ADJ,t)}],
    [0,'([0-9]*,)*([0-9]+\\.)+[ \\t\\n]+[A-Z]',function(t){L.unput(t.charAt(t.length-1));OUT1(NOUN_ADJ,t.slice(0,t.lastIndexOf('.')));OUTN(fin);first=1}],
    [0,'([hH]e\\/[sS]he)|([sS]he\\/[hH]e)',function(t){OUT1(PRONS,t)}],
    [0,'([hH]is\\/[hH]er)|([hH]er\\/[hH]is)',function(t){OUT1(POS,t)}],
    [0,'[ \\t`]*[a-zA-Z0-9.]*(\\/[a-zA-Z0-9.]+)+\'*',function(t){if(t.charAt(t.length-1)==='.'){var a=ahead(t);t=a.t;if(a.r===0)dot=1}OUT1(NOUN_ADJ,t)}],
    [0,'[0-9]+(,[0-9]+)*(\\.[0-9]+)*\'*s*',function(t){OUT1(NOUN_ADJ,t)}],
    [0,'[0-9]*(,[0-9]+)*(\\.[0-9]+)+\'*s*',function(t){OUT1(NOUN_ADJ,t)}],
    [0,'[0-9]+(,[0-9]+)*(\\.[0-9]*)*\'*s*',function(t){if(t.charAt(t.length-1)==='.')dot=1;OUT1(NOUN_ADJ,t)}],
    [0,'([a-zA-Z]*[0-9]+[a-zA-Z]*)+',function(t){if(L.input()==='.')t=ahead(t).t;OUT1(NOUN_ADJ,t)}],
    [0,'[0-9]+%',function(t){OUT1(NOUN_ADJ,t)}],
    [0,'\\$[0-9]+(,[0-9]+)*(\\.[0-9]*)*',function(t){if(t.charAt(t.length-1)==='.')dot=1;OUT1(NOUN,t)}],
    [0,'[Aa]\\.[ ]*[Mm]\\.',function(t){OUT1(ADJ_ADV,t)}],
    [0,'[Pp]\\.[ ]*[Mm]\\.',function(t){OUT1(ADJ_ADV,t)}],
    [0,'a\\.[ ]*d\\.',function(t){OUT1(ADJ_ADV,t)}],
    [0,'b\\.[ ]*c\\.',function(t){OUT1(ADJ_ADV,t)}],
    [0,'i\\.[ ]*e\\.',function(t){OUT1(PREP,t)}],
    [0,'e\\.[ ]*g\\.',function(t){OUT1(PREP,t)}],
    [0,'etc\\.[ \\n]*[,)]*',function(t){
      OUT1(NOUN,t.slice(0,4));
      var c=t.charAt(t.length-1);
      if(c===','||c===')')OUT1(',',c);else{OUTN(fin);first=1}
    }],
    [0,'et al\\.',function(t){OUT1(NOUN,t)}],
    [0,'in\\.[ \\n]*[A-Z]',function(t){L.unput(t.charAt(t.length-1));OUT1(PREP,'in');OUTN(fin);first=1}],
    [0,'Ph\\.[ ]*[Dd]\\.',function(t){OUT1(ADJ,t)}],
    [0,'[A-Z]\\.',function(t){dot=1;OUT1(NOUN,t)}],
    [0,'can\'t',function(){nflg=1;wd('can')}],
    [0,'won\'t',function(t){OUT1('X',t)}],
    [0,'ain\'t',function(t){OUT1('g',t)}],
    [0,'[a-z]+n\'t',function(t){nflg=1;wd(t.slice(0,-3))}],
    [0,'[A-Z][a-z]+n\'t',function(t){nflg=1;wd(lc(t.charAt(0))+t.slice(1,-3))}],
    [0,'o\'clock',function(t){OUT1(ADV,t)}],
    [0,'[a-z]+\'s',function(t){pos(0,t)}],
    [0,'\'ll',function(t){OUT1(lookup('will'),t)}],
    [0,'\'ve',function(t){OUT1(lookup('have'),t)}],
    [0,'\'re',function(t){OUT1(lookup('are'),t)}],
    [0,'\'d',function(t){OUT1(lookup('had'),t)}],
    [0,'\'m',function(t){OUT1(lookup('am'),t)}],
    [0,'\'ld',function(t){OUT1(lookup('would'),t)}],
    [0,'[a-z]+',function(t){wd(t)}],
    [0,'\\n',function(){}],
    [0,'[ ]+',function(){}],
    [0,'\\t+',function(){}],
    [0,';',function(t){OUT1(';',t);first=1}],
    [0,'("|`|\')+',function(t){
      if(dot){OUTN(fin);dot=0}
      if(qflg===1){qflg=0;OUT1('"',t)}
      else{qflg=1;first=1;OUT1('"',t)}
    }],
    [0,'\\."',function(t){qflg=0;first=1;OUT1(END,t)}],
    [0,'\\.\\.\\.',function(t){OUT1(',',t)}],
    [0,'\\/\\.',function(t){first=1;OUT1(END,t)}],
    [0,'[a-zA-Z][a-zA-Z]+\\.',function(t){
      var w=t.slice(0,-1),j=abbrev(w);
      if(j){if(isupper(w.charAt(0))&&first===1)first=0;OUT1(j,t);return}
      var a=ahead(w+'\u0000'),x=a.r===0?w:a.t,y='';
      for(var i=0;i<x.length;i++){var c=x.charAt(i);if(isupper(c)){c=c.toLowerCase();cap=i===0?1:0}y+=c}
      if(a.r===0){wd(y);return}
      OUT1(NOUN_ADJ,y.split('\u0000')[0]);
    }],
    [0,'\\.',function(t){first=1;OUT1(END,t)}],
    [0,'!"',function(t){qflg=0;first=1;OUT1(END,t)}],
    [0,'!',function(t){first=1;OUT1(END,t)}],
    [0,'\\?"',function(t){qflg=0;first=1;OUT1(END,t)}],
    [0,'\\?',function(t){first=1;OUT1(END,t)}],
    [0,':',function(t){OUT1(',',t);first=1}],
    [0,'-+',function(t){OUT1(',',t);first=1}],
    [0,',',function(t){OUT1(',',t)}],
    [0,'[\\[({\\])}]',function(t){OUT1(',',t)}],
    [0,'.',function(){}]
  ]);
  run(text,L);
  OUTN(fin);
  return o;
}

/* ---------- style2: end.l. The words spelt backwards get their part of speech from their endings, less the exceptions of
   edict.c; it counts the nominalizations (-ence, -ance, -ion, -ment) ---------- */
function style2(text){
  tables();
  var nomin=0,o='',L={emit:function(c){o+=c}},E=N2;
  function OUT1(c,t){o+=c+':'+rev(t)}
  function look(f,n,nc,t){
    var inn=0,sch=t.charAt(t.length-1),u=t,nn,ret;
    if(isupper(sch)){u=t.slice(0,-1)+sch.toLowerCase();inn=1}
    var v=E[f](u.slice(n));
    if(v){nn=v;if(nc===PNOUN&&nn===NOUN_VERB)nn=inn===1?PNOUN:NV_PL;ret=0}
    else{nn=nc;ret=1}
    if(inn===1&&nn===NOUN_VERB)nn=NOUN;
    OUT1(nn,t);
    return ret;
  }
  function lk(f,n,nc,count){return function(t){if(look(f,n,nc,t)&&count)nomin++}}
  var run=lexer([
    [1,'[A-Z0-9a-z",;]:.+',function(t){o+=t}],
    [1,'ci.+',lk('ic',2,ADJ)],
    [1,'de.+',lk('ed',2,ED)],
    [1,'draw.+',function(t){if(t.charAt(5)==='E')OUT1(NOUN_ADJ,t);OUT1(ADJ_ADV,t)}],
    [1,'eca.+',lk('ace',3,NOUN_VERB)],
    [1,'eci.+',lk('ice',3,NOUN_VERB)],
    [1,'ecne.+',lk('ence',4,NOM,1)],
    [1,'ecna.+',lk('ance',4,NOM,1)],
    [1,'ee.+',lk('ee',2,NOUN)],
    [1,'ega.+',lk('age',3,NOUN)],
    [1,'elba.+',lk('able',4,ADJ)],
    [1,'elbi.+',lk('ible',4,ADJ)],
    [1,'elc.+',lk('cle',3,NOUN)],
    [1,'eru.+',lk('ure',3,NOUN)],
    [1,'eti.+',lk('ite',3,NOUN)],
    [1,'evi.+',lk('ive',3,ADJ)],
    [1,'ezi.+',lk('ize',3,VERB)],
    [1,'gni.+',lk('ing',3,ING)],
    [1,'hsi.+',lk('ish',3,ADJ)],
    [1,'lac.+',lk('cal',3,ADJ)],
    [1,'lanoi.+',lk('ional',5,ADJ)],
    [1,'luf.+',lk('ful',3,ADJ)],
    [1,'msi.+',function(t){OUT1(NOUN,t)}],
    [1,'nam.*',lk('man',3,NOUN)],
    [1,'nem.*',function(t){OUT1(NV_PL,t)}],
    [1,'noi.+',lk('ion',3,NOM,1)],
    [1,'pihs.+',lk('ship',4,NOUN)],
    [1,'ral.+',lk('lar',3,ADJ)],
    [1,'ronoh',function(t){OUT1(NOUN_VERB,t)}],
    [1,'ro.+',function(t){OUT1(NOUN,t)}],
    [1,'si.+',lk('is',2,NOUN)],
    [1,'ssel.+',lk('less',4,ADJ)],
    [1,'ssen.+',lk('ness',4,NOUN)],
    [1,'sse.+',lk('ess',3,NOUN)],
    [1,'ss.+',lk('ss',2,NOUN)],
    [1,'suo.+',lk('ous',3,ADJ)],
    [1,'su.+',lk('us',2,NOUN)],
    [1,'snoi.+',lk('ion',4,PNOUN,1)],
    [1,'stnem.+',lk('ment',5,PNOUN,1)],
    [1,'secne.+',lk('ence',5,PNOUN,1)],
    [1,'secna.+',lk('ance',5,PNOUN,1)],
    [1,'s.+',function(t){OUT1(isupper(t.charAt(t.length-1))?PNOUN:NV_PL,t)}],
    [1,'tna.+',lk('ant',3,NOUN_ADJ)],
    [1,'tnem.+',lk('ment',4,NOM,1)],
    [1,'tse.+',lk('est',3,ADJ)],
    [1,'tsi.+',lk('ist',3,NOUN)],
    [0,'[,\\n]',function(t){o+=t}],
    [0,'[a-zA-Z-]+',function(t){
      if(isupper(t.charAt(t.length-1)))OUT1((t.charAt(0)==='n'||t.charAt(0)==='l')&&t.charAt(1)==='a'?NOUN_ADJ:NOUN,t);
      else OUT1(UNK,t);
    }],
    [1,':\\n',function(){}],
    [1,':.+\\n',function(t){o+=t}]
  ]);
  run(text,L);
  return o+';'+nomin+'\n';
}

/* ---------- style3: part.l, pscan.c and outp.c. Each sentence's words are given their parts of speech in context (scan, getv,
   getnoun, who), then counted (outp); at the end the figures (part.l's yywrap) ---------- */
function style3(text,args){
  var o='',SLENG=250,SCHAR=1500;
  var part=0,style=1,pastyle=0,pstyle=0,lstyle=0,rstyle=0,estyle=0,nstyle=0,Nstyle=0,lthresh=0,rthresh=0,barebones=0,topic=0;
  for(var a=0;a<args.length;a++){
    var x=args[a];if(x.charAt(0)!=='-')break;
    switch(x.charAt(1)){
    case 'd':continue;
    case 's':style=1;continue;
    case 'p':pastyle=style=1;continue;
    case 'a':pstyle=style=1;continue;
    case 'e':estyle=style=1;continue;
    case 'n':nstyle=style=1;continue;
    case 'N':Nstyle=style=1;continue;
    case 'l':style=lstyle=1;lthresh=parseInt(args[++a],10)||0;continue;
    case 'r':style=rstyle=1;rthresh=parseInt(args[++a],10)||0;continue;
    case 'P':part=1;style=0;continue;
    case 'b':barebones=1;style=0;continue;
    case 'T':style=0;topic=1;continue;
    default:return {out:'',errs:['unknown flag to part '+x]};
    }
  }
  var errs=[];
  /* part.l's sentence: the words, each {sp: the word, ic: its part of speech as it came, cc: as worked out, leng}. What lies past
     its END is what the sentences before left there */
  var sent=[],DUMMY={sp:'',ic:'\0',cc:'\0',leng:0},sentp=0,schar=0,i,j,k;
  for(i=0;i<SLENG;i++)sent.push({sp:'',ic:'\0',cc:'\0',leng:0});
  function S(n){return n>=0&&n<SLENG?sent[n]:DUMMY}
  var numsent=0,qcount=0,icount=0,vowel=0,numwds=0,twds=0,numnonf=0,letnonf=0,maxsent=0,maxindex=0,minsent=30,minindex=0,
    simple=0,compound=0,compdx=0,prepc=0,conjc=0,complex=0,tobe=0,adj=0,infin=0,pron=0,passive=0,aux=0,adv=0,verbc=0,tverbc=0,noun=0,
    numlet=0,beg=[0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],sleng=[],nsleng=0,comma=0,cflg=0,question=0,quote=0,over=1,nroff=0,nrofflg=0,
    leng=[],sentno=0,nomin=0,MAXPAR=20;
  for(i=0;i<50;i++)sleng.push(0);
  /* conp.h and pscan.c's own */
  var must=0,be=0,sav=0,prep=0,aflg=0,bflg=0,subty=0,verb=0,verbty=0,hflg=0,iverb=0,pverb=0,done=0,lastc='\0',nextc='\0',savsub=0;
  function isadv(c){return c===ADV||c===ADJ_ADV}
  function isadj(c){return c===ADJ||c===NOUN_ADJ||c===ADJ_ADV||c===UNK}
  function notnoun(c){return c!==NOUN&&c!==UNK&&c!==NOUN_VERB&&c!==NV_PL&&c!==PNOUN}
  function issing(c){return c===UNK||c===NOUN_VERB||c===NOUN||c===NOM||c===NOUN_ADJ}
  function isnoun(c){return c===NOUN||c===NOUN_VERB||c===NV_PL||c===UNK||c===PNOUN}
  function nounnom(c){return c===NOUN||c===NOM}
  function oct(c){return c.charCodeAt(0).toString(8)}

  function scan(si,ce,command){ /* a phrase from si up to ce */
    var savi,c;
    i=si;
    subty=command===1?PLURAL:0;
    if(S(i).cc===ADJ_ADV&&S(i+1).cc!==NOUN&&S(i+1).cc!==UNK&&S(i+1).cc!==ADJ)S(i++).cc=ADV;
    done=0;verb=0;
    verb=getv(i,ce);
    if(command===0)j=getnoun(i,ce);
    else j=si;
    if(i!==j||(i===j&&S(i).cc===NOUN))i=j+1;
    function subc(){
      savi=i;
      if(nextc===END||(lastc===','&&nextc===',')){S(i).cc=ADV;return}
      subty=0;ce=',';
      verb=getv(++i,ce);
      if(S(savi+1).cc===VERB||S(savi+1).cc===AUXX)
        if(S(savi).cc===SUBCONJ)S(savi).cc=ADV;
      i=getnoun(i,ce);
    }
    loop:for(;((c=S(i).cc)!==ce)&&c!==END&&c!=='\0';i++){
      nextc=S(i+1).cc;
      if(i>0){
        lastc=S(i-1).cc;
        if(lastc===BE)be=1;
        else if(lastc!==ADV)be=0;
      }
      else lastc='\0';
      if(verb===1)question=0;
      switch(c){
      case '"':
        if(nextc===ED||nextc===MVERB){verb=1;S(++i).cc=VERB;subty=SING;continue loop}
        subty=0;
        verb=getv(++i,ce);
        i=getnoun(i,ce);
        continue loop;
      case MVERB:
        S(i).cc=VERB;
        if(i<nsleng*.5){verb=getv(++i,ce);i=getnoun(i,ce);continue loop}
        continue loop;
      case ART:case ADJ:case POS:case ING:
        aflg=1;i=getnoun(i,ce);aflg=0;
        continue loop;
      case PREP:
        if(nextc===ce){S(i).cc=ADV;break loop}
        prep=1;i=getnoun(++i,ce);prep=0;
        continue loop;
      case VERB_ADJ:
        if(verb===0){S(i).cc=VERB;verb=1;continue loop}
        /* falls through */
      case NOUN_ADJ:
        if(be===1){S(i).cc=ADJ;continue loop}
        /* falls through */
      case PRONP_ADJ:case PRONS_ADJ:
        i=getnoun(i,ce);
        continue loop;
      case NOUN_ADV:
        if(verb===1&&iverb===i+1)S(i).cc=NOUN;
        else S(i).cc=ADV;
        continue loop;
      case ADJ_ADV:
        if(be===1){
          if(isadj(nextc)){S(i).cc=ADV;continue loop}
          if(nextc===','&&isadv(S(i+2).cc)){S(i++).cc=ADV;S(++i).cc=ADV;comma--;continue loop}
          S(i).cc=ADJ;continue loop;
        }
        if(lastc===NOUN&&(nextc===','||nextc===END)){S(i).cc=ADJ;continue loop}
        if(notnoun(nextc)){S(i).cc=ADV;continue loop}
        S(i).cc=ADJ;
        continue loop;
      case WHO:
        i=who(i,ce);continue loop;
      case PRONP:
        subty=PLURAL;continue loop;
      case NOUN:
        if(nextc===NOUN){S(i).cc=ADJ;continue loop}
        /* falls through */
      case PRONS:
        subty=SING;continue loop;
      case PNOUN:
        S(i).cc=NOUN;
        if(subty===0)subty=PLURAL;
        continue loop;
      case CONJ:
        if(nextc===UNK||nextc===NOUN_VERB||nextc===NV_PL){
          if(lastc===ADJ)S(++i).cc=ADJ;
          else S(++i).cc=VERB;
        }
        if(nextc===ED)S(++i).cc=VERB;
        continue loop;
      case AUXP:case AUXS:case BES:case BEP:case AUXV:case AUX:case HAS:case HAVE:case HAD:
        verb=getv(i,ce);continue loop;
      case ADV:case AUXX:case VERB:case BE:case INTER:
        continue loop;
      case THAT:
        if(nextc===SUBCONJ){S(i).cc=PRONP;subc();continue loop}
        verb=getv(i+1,ce);
        j=i+1;
        while(isadv(S(j).cc))j++;
        nextc=S(j).cc;
        if((verb===1&&iverb===j)||nextc===ED||nextc===VERB_ADJ){
          S(i).cc=PRONP;
          while(i+1<j)S(++i).cc=ADV;
        }
        else if(verb===0&&nextc===NV_PL&&((lastc===NOUN&&issing(S(i-1).ic))||lastc===',')){
          S(i).cc=PRONP;subty=SING;
          while(i+1<j)S(++i).cc=ADV;
        }
        else if(verb===0&&(nextc===UNK||nextc===NOUN_VERB)&&(lastc===NOUN&&S(i-1).ic===NV_PL)){
          subty=PLURAL;S(i).cc=PRONP;
          while(i+1<j)S(++i).cc=ADV;
        }
        else{
          if(i===0)S(i).cc=ADJ;
          else S(i).cc=SUBCONJ;
          j=i;subty=0;
          i=getnoun(i+1,ce);
          if(done)S(j).cc=ADJ;
        }
        continue loop;
      case ',':
        if(nextc!==CONJ)continue loop; /* parenthetical */
        i++;comma--;
        if(S(i+1).cc===ED||S(i+1).cc===MVERB){S(++i).cc=VERB;continue loop}
        if(command===1){verb=getv(++i,ce);continue loop}
        subc();continue loop;
      case SUBCONJ:
        subc();continue loop;
      case PREP_ADV:
        if(S(i+2).cc===PREP_ADV&&(S(i+1).cc!==NOUN&&S(i+1).cc!==NOUN_VERB&&S(i+1).cc!==NV_PL&&S(i+1).cc!==PNOUN)){
          S(i).cc=ADV;S(i+2).cc=CONJ;continue loop;
        }
        sav=i++;savsub=subty;
        pverb=getv(i,ce);
        if((pverb===1&&iverb===i)||S(i).cc===ED){S(sav).cc=PRONP;S(i).cc=VERB;continue loop}
        i=getnoun(i,ce);
        if(done===1){S(sav).cc=ADV;break loop}
        if(pverb===1&&iverb===i+1){S(sav).cc=SUBCONJ;ce=',';continue loop}
        switch(S(i+1).cc){
        case UNK:case NV_PL:case NOUN_VERB:case ED:
          S(sav).cc=SUBCONJ;verb=0;ce=',';continue loop;
        default:
          S(sav).cc=PREP;subty=savsub;continue loop;
        }
      case TO:
        savi=i;
        S(i++).cc=VERB;
        for(;;){ /* sw */
          switch(nextc){
          case UNK:case AUXS:case VERB_ADJ:case NOUN_VERB:case VERB:case MVERB:
            S(i).cc=VERB;continue loop;
          case HAVE:
            S(i).cc=VERB;
            if(S(i+1).cc===ED){S(++i).cc=VERB;continue loop}
            if(S(i+1).cc===ADV)i++;
            if(S(i+1).cc!==BE)continue loop;
            i++;
            /* falls through */
          case BE:
            S(i).cc=VERB;
            if(S(i+1).cc===ADV)i++;
            if(S(i+1).cc===ED||S(i+1).cc===ING)S(++i).cc=VERB;
            else if(S(i+1).cc===UNK)S(++i).cc=ADJ;
            continue loop;
          case ADV:
            nextc=S(++i).cc;continue;
          default:
            S(savi).cc=PREP;prep=1;i=getnoun(i,ce);prep=0;
            continue loop;
          }
        }
      case NV_PL:
        if(subty===0){i=getnoun(i,ce);subty=PLURAL}
        else if(verb===0){S(i).cc=VERB;verb=1} /* need verb */
        else i=getnoun(i,ce);
        continue loop;
      case UNK:case NOUN_VERB:
        if(verb===1){
          if(be===1&&nextc!==WHO){S(i).cc=ADJ;continue loop}
          i=getnoun(i,ce);
        }
        else if(nextc===NV_PL&&isnoun(S(i+2).cc)){
          S(i).cc=NOUN;
          if(S(i-1).cc===NOUN)S(i-1).cc=ADJ;
          subty=SING;continue loop;
        }
        else if(subty===0){i=getnoun(i,ce);continue loop}
        else{S(i).cc=VERB;verb=1} /* desparation */
        continue loop;
      case ED:
        if(verb===0){S(i).cc=VERB;verb=1}
        else if(S(i-1).cc===BE)S(i).cc=VERB;
        else i=getnoun(i,ce);
        continue loop;
      default:
        o+='got a '+S(i).cc+' '+oct(S(i).cc)+' on '+S(i).sp+'at '+i+'\n';
      }
    }
    /* sdone */
    if(S(i).cc===END&&S(i).ic!==';')return -1;
    if(S(i).ic===';')S(i).cc=';';
    else comma--;
    return i;
  }
  function getv(si,ce){
    var conj,c,ik;
    must=0;bflg=0;hflg=0;verbty=0;
    for(j=si;((c=S(j).cc)!==ce)&&c!==END;j++){
      iverb=j;
      var nxt=false;
      switch(c){
      case ED:continue;
      case HAS:hflg=1;verbty=SING;S(j).cc=AUXX;nxt=true;break;
      case HAVE:
        if(S(j-1).cc===TO)continue;
        /* falls through */
      case HAD:hflg=1;verbty=PLURAL;S(j).cc=AUXX;nxt=true;break;
      case BE:
        if(S(j).ic!==BE)return 1;
        continue;
      case VERB:
        if(S(j-1).cc===TO)continue;
        return 1;
      case AUXX:return 1;
      case AUXP:must=1;verbty=PLURAL;S(j).cc=AUXX;nxt=true;break;
      case AUXS:
        if(S(j-1).cc===TO)continue;
        verbty=SING;S(j).cc=AUXX;nxt=true;break;
      case AUX:case AUXV:must=1;S(j).cc=AUXX;nxt=true;break;
      case BES:verbty=SING;bflg=1;S(j).cc=BE;nxt=true;break;
      case BEP:verbty=PLURAL;bflg=1;S(j).cc=BE;nxt=true;break;
      case SUBCONJ:
        if(S(j-1).cc===','&&S(j+1).cc===',')continue;
        return 0;
      case THAT:case WHO:return 0;
      case ',':
        if(comma===1&&S(j+1).cc===CONJ)return 0;
      }
      if(!nxt)continue;
      /* next */
      if(S(j-1).cc===CONJ&&verb===0)conj=0;
      else conj=1;
      if(question===1){j=getnoun(j+1,ce);question=0}
      getv2(ce);
      if(S(j).cc===AUXX)S(j).cc=VERB;
      if((S(j).cc!==VERB&&S(j).cc!==BE)&&S(iverb).cc===AUXX){
        S(iverb).cc=VERB;
        for(ik=iverb+1;ik<=j;ik++){
          if(S(ik).ic===NOM)S(ik).cc=NOUN;
          else S(ik).cc=S(ik).ic;
        }
      }
      return conj;
    }
    return 0;
  }
  function getv2(ce){
    var vflg=0,c;
    while(((c=S(++j).cc)!==ce)&&c!==END){
      switch(c){
      case NOUN_ADV:case ADJ_ADV:
        if(bflg===0||S(j+1).cc===ED||S(j+1).cc===ING)S(j).cc=ADV;
        else{j-=1;return}
        /* falls through */
      case ADV:continue;
      case SUBCONJ:
        if(S(j+1).cc===ED||S(j+1).cc===ING||S(j+1).cc===ADV||S(j+1).cc===ADJ_ADV)S(j).cc=ADV;
        else return;
        continue;
      case VERB:return;
      case VERB_ADJ:case ED:S(j).cc=VERB;return;
      case BE:must=0;bflg=1;continue;
      case ING:
        if(bflg===1)S(j).cc=VERB;
        else j-=1;
        return;
      case NOUN_VERB:case UNK:
        if(bflg===1||vflg===1||hflg===1){j-=1;return}
        S(j).cc=VERB;return;
      case PRONP_ADJ:case PRONS_ADJ:
        c=S(j+1).cc;
        if(c===ED||c===ING||c===BE||must===1)S(j).cc=ADV;
        else{j-=1;return}
        continue;
      case AUXV:case AUX:case AUXP:case AUXS:case HAD:case HAVE:case HAS:
        must=0;vflg=1;S(j).cc=AUXX;continue;
      default:j-=1;return;
      }
    }
    j-=1;
  }
  function getnoun(kk,ce){
    var c,st=kk,t,t1,tt,rep=0,nextst;
    for(;;){ /* b */
      nextst=S(st+1).cc;
      sw:switch(S(st).cc){
      case END:done=1;break;
      case ',':
        if(ce===','){done=1;break}
        break;
      case '"':
        if(aflg===1){st++;continue}
        break;
      case NOUN:
        var nn=false;
        switch(nextst){
        case UNK:case NOUN_VERB:if(verb===1||subty!==PLURAL)nn=true;break;
        case NV_PL:if(verb===1||subty===PLURAL)nn=true;break;
        case PNOUN:case NOUN_ADJ:case POS:case NOUN:nn=true;
        }
        if(nn){S(st).cc=ADJ;continue}
        if(prep===0)subty=SING;
        break;
      case PNOUN:
        S(st).cc=NOUN;
        if(prep===0)subty=PLURAL;
        break;
      case ADV:st++;continue;
      case WHO:st=who(st,ce);st++;continue;
      case ADJ_ADV:case VERB_ADJ:case ED:S(st++).cc=ADJ;continue;
      case ING:
        if(isnoun(nextst)){S(st++).cc=ADJ;continue}
        S(st).cc=NOUN;
        if(prep===0)subty=SING;
        break;
      case ART:case POS:
        if(st!==kk)break;
        st++;continue;
      case ADJ:st++;continue;
      case PRONP:if(prep===0)subty=PLURAL;break;
      case PRONS:if(prep===0)subty=SING;break;
      case NOUN_VERB:
        if((nextst===NOUN||nextst===PNOUN)||(verb===1&&(nextst===NV_PL||nextst===NOUN_VERB))){S(st).cc=ADJ;continue}
        /* falls through */
      case NV_PL:
        S(st).cc=NOUN;
        if(prep===0){
          if(S(st).ic===NV_PL)subty=PLURAL;
          else subty=SING;
        }
        if(S(st-1).cc===NOUN&&nounnom(S(st-1).ic))S(st-1).cc=ADJ;
        break;
      case PRONP_ADJ:
        switch(nextst){
        case PNOUN:case NOUN_ADJ:case NV_PL:case ADJ_ADV:case PRONS_ADJ:case ADJ:case ING:
          S(st++).cc=ADJ;continue;
        case NOUN_VERB:case UNK:case ED:
          if(verb!==0){S(st++).cc=ADJ;continue}
          S(st).cc=PRONP;if(prep===0)subty=PLURAL; /* def */
          break sw;
        case NOUN:
          S(st++).cc=ADJ;
          if(prep===0)subty=SING;
          break sw;
        case SUBCONJ: /* more than .. */
          S(st++).cc=PRONP;S(st++).cc=CONJ;
          if(verb===0)verb=getv(st,ce);
          continue;
        case '"':S(st++).cc=ADJ;st++;continue;
        default:
          S(st).cc=PRONP;if(prep===0)subty=PLURAL;
          break sw;
        }
      case PRONS_ADJ:
        if(aflg===1&&nextst!==END&&nextst!==ART){S(st++).cc=ADJ;continue}
        switch(nextst){
        case '"':S(st++).cc=ADJ;st++;continue;
        case PNOUN:case ING:case UNK:case NOUN_VERB:case NOUN_ADJ:case ADJ_ADV:case ADJ:
          S(st++).cc=ADJ;continue;
        case NOUN:
          S(st++).cc=ADJ;if(prep===0)subty=SING;break sw;
        case PRONS_ADJ:
          S(st++).cc=ADJ;S(st).cc=PRONP;if(prep===0)subty=SING;break sw;
        case NV_PL:
          if(verb===1){S(st++).cc=ADJ;S(st).cc=NOUN;if(prep===0)subty=PLURAL;break sw}
          S(st).cc=PRONP;if(prep===0)subty=SING;break sw;
        default:
          S(st).cc=PRONP;if(prep===0)subty=SING;break sw;
        }
      case NOUN_ADJ:
        if(nextst===NOUN||nextst===ADJ||nextst===NOUN_ADJ||nextst===PRONS_ADJ||nextst===PRONP_ADJ||nextst===PNOUN){S(st++).cc=ADJ;continue}
        if(nextst!==UNK&&nextst!==NOUN_VERB&&nextst!==NV_PL){S(st).cc=NOUN;if(prep===0)subty=SING;break}
        if(verb===1||S(st+2).cc===ED){S(st++).cc=ADJ;continue}
        S(st).cc=NOUN;
        if(prep===0)subty=SING;
        break;
      case UNK:
        if(nextst!==UNK){
          if(nextst===','&&rep===0){
            c=S(st+2).cc;
            if((c===UNK||c===ADJ||c===NOUN_ADJ||c===ING)&&isnoun(S(st+3).cc)){
              comma--;
              S(st).cc=ADJ;S(st+2).cc=ADJ;S(st+3).cc=NOUN;
              if(prep===0){
                if(S(st+3).ic===NV_PL)subty=PLURAL;
                else subty=SING;
              }
              return st+3;
            }
            S(st).cc=NOUN;
            if(prep===0)subty=SING;
            break;
          }
          if(nextst===NOUN||nextst===ING||nextst===NOUN_ADJ||S(st-1).cc===ADV||nextst===ADJ||nextst===PNOUN){S(st++).cc=ADJ;continue}
          if((nextst===NV_PL||nextst===NOUN_VERB)&&(verb===1||(verb===0&&(S(st+2).cc===UNK||S(st+2).cc===NOUN_VERB||S(st+2).cc===ED||S(st+2).cc===VERB_ADJ)))){
            S(st++).cc=ADJ;S(st).cc=NOUN;
            if(prep===0)subty=PLURAL;
            break;
          }
          if(nextst===CONJ&&isadv(S(st+2).cc)){S(st).cc=ADJ;continue}
          S(st).cc=NOUN;
          if(prep===0)subty=SING;
          break;
        }
        for(t=st+1;S(t).cc===UNK;t++);
        if(verb===0&&prep===0){ /* UUU. */
          if(prep===0)subty=SING;
          if(S(t).cc===NV_PL||S(t).cc===PNOUN){ /* UUZ. */
            if(S(t+1).cc===UNK||S(t+1).cc===NOUN_VERB){S(t+1).cc=VERB;verb=1;S(t).cc=NOUN;t1=t} /* UUZU */
            else if(S(t).cc===NV_PL){S(t).cc=VERB;verb=1;S(t-1).cc=NOUN;t1=t-1}
            else{S(t).cc=NOUN;t1=t}
          }
          else{ /* UU. */
            if(S(t).cc!==ED){S(t-1).cc=VERB;verb=1;S(t-2).cc=NOUN;t1=t-2;t--}
            else{S(--t).cc=NOUN;t1=t}
          }
        }
        else{
          if(S(t).cc===NOUN_VERB||S(t).cc===NOUN||S(t).cc===NV_PL||S(t).cc===PNOUN){
            S(t).cc=NOUN;
            if(prep===0)subty=PLURAL;
            t1=t;
          }
          else{
            S(--t).cc=NOUN;
            if(prep===0)subty=SING;
            t1=t;
          }
        }
        for(tt=st;tt<t1;tt++)S(tt).cc=ADJ;
        st=t;
        break;
      }
      /* getdef */
      if(S(st).cc===CONJ&&S(st-1).cc===ADJ){st++;continue}
      if(S(st-1).cc===PREP&&(S(st).cc===THAT||S(st).cc===SUBCONJ)){prep=0;return --st}
      if(S(st).cc!==NOUN&&S(st).cc!==PRONP&&S(st).cc!==PRONS){
        st--;
        if(S(st).cc===ADJ&&S(st).ic===ING){S(st).cc=NOUN;if(prep===0)subty=SING}
        else if(S(st).cc===PREP)S(st).cc=ADV;
        prep=0;
        return st;
      }
      if(done===1){prep=0;return st}
      if(S(st+1).cc===','){
        if(S(st+2).cc===CONJ){
          if(rep===0){prep=0;return st}
          st+=3;comma--;
          if(prep===0)subty=PLURAL;
          prep=1;continue;
        }
        if(comma===1){prep=0;return st}
        switch(S(st+2).cc){
        case PREP:case SUBCONJ:case PRONS:case PRONP:
          prep=0;return st;
        default:
          rep++;comma--;st+=2;
          if(prep===0)subty=PLURAL;
          prep=1;continue;
        }
      }
      if(S(st+1).cc===CONJ&&S(st+2).cc!==ED){
        st+=2;
        if(prep===0)subty=PLURAL;
        prep=1;continue;
      }
      prep=0;
      return st;
    }
  }
  function who(kk,ce){
    var c;
    S(kk).cc=PRONP;
    c=S(kk+1).cc;
    while(isadv(c)){S(++kk).cc=ADV;c=S(kk+1).cc}
    if(c===UNK||c===NOUN_VERB||c===VERB_ADJ||c===ED||c===NV_PL||c===MVERB){
      S(++kk).cc=VERB;
      if(verb===0)verb=getv(kk+1,ce);
      return kk;
    }
    for(;;){
      switch(S(++kk).cc){
      case AUXX:case ADV:case BE:case VERB:continue;
      default:
        verb=getv(kk,ce);
        return --kk;
      }
    }
  }
  var names=['noun','verb','interjection','adjective','adverb','conjunction','possessive','pronoun','article','preposition','auxiliary','tobe','','subordinate conjunction','expletive'];
  function fr(x){return Math.fround(x)}
  function f(x,w,p){var s=x.toFixed(p);while(s.length<w)s=' '+s;return s}
  function outp(){
    var st,ssp,spart,ff,index,lverbc,nn,sc,fl,kk,comp,begsc,conjf,verbf,lpas,bflg,lexp,olvb,nom,infinf,ovflg,lvowel,nlet,imper,rd=0;
    if(barebones){
      for(sentp=0;S(sentp).cc!==END;sentp++)o+=S(sentp).sp+' '+S(sentp).ic+' '+S(sentp).cc+'\n';
      o+=S(sentp).sp+' '+S(sentp).ic+' '+S(sentp).cc+'\n';
      return;
    }
    if(topic){
      for(sentp=0;S(sentp).cc!==END;sentp++){
        if(S(sentp).cc===ADJ&&S(sentp+1).cc===NOUN){o+=S(sentp).sp+' ';sentp++;o+=S(sentp).sp+'\n'}
        else if(S(sentp).cc===NOUN)o+=S(sentp).sp+'\n';
      }
      return;
    }
    if(style){
      nn=kk=0;
      for(sentp=0;S(sentp).cc!==END;sentp++){
        if(S(sentp).cc!==','&&S(sentp).cc!=='"')nn++;
        if(S(sentp).cc===VERB||S(sentp).cc===BE||S(sentp).cc===AUX)kk++;
      }
      if(nn<4&&kk===0)return;
    }
    imper=lexp=lpas=index=lverbc=nom=0;
    conjf=verbf=kk=nn=sc=comp=begsc=0;
    bflg=olvb=infinf=ovflg=0;
    nlet=0;fl=1;
    sentp=0;
    while(S(sentp).cc!==END){
      var w=S(sentp);
      if(w.cc===';')comp++;
      else if(w.cc!==','&&w.cc!=='"'){
        if(w.sp.charAt(0)!=='x'){nn++;nlet+=w.leng}
        kk++;
      }
      switch(w.cc){
      case NOUN:
        spart='noun';
        if(fl)index=0;
        if(w.ic===NOM||(w.ic===PNOUN&&islower(w.sp.charAt(0)))){w.ic=NOM;nom++}
        if(w.sp.charAt(0)!=='x'){noun++;numnonf++;letnonf+=w.leng}
        bflg=infinf=ovflg=0;
        break;
      case VERB:
        spart='verb';
        if(fl)index=1;
        if(w.ic===TO){infin++;infinf=1;lverbc++}
        else{
          if(fl)imper=1;
          if(ovflg===0&&infinf===0){ovflg=1;lverbc++;olvb++}
          numnonf++;letnonf+=w.leng;
          if(infinf===0){
            if(verbf===0)verbf++;
            else if(conjf)comp++;
          }
          if(bflg&&w.ic===ED){lpas++;++passive}
        }
        break;
      case INTER:
        spart='interj';
        if(fl)index=2;
        bflg=infinf=ovflg=0;
        break;
      case ADJ:
        spart='adj';
        if(fl)index=3;
        adj++;numnonf++;
        if(w.ic===NOM)nom++;
        letnonf+=w.leng;
        bflg=infinf=ovflg=0;
        break;
      case ADV:
        spart='adv';
        if(fl)index=4;
        adv++;numnonf++;letnonf+=w.leng;
        break;
      case CONJ:
        spart='conj';
        conjc++;
        if(fl)index=5;
        if(infinf&&S(sentp+1).cc===VERB);
        else{if(verbf)conjf++;bflg=infinf=ovflg=0}
        break;
      case POS:
        spart='pos';
        if(fl)index=6;
        bflg=infinf=ovflg=0;
        break;
      case PRONS:case PRONP:
        spart='pron';
        pron++;
        if(fl){
          index=7;
          if(S(sentp+1).cc===BE){
            if(w.leng===5&&w.sp.charAt(0)==='t'&&w.sp.charAt(3)==='r'){index=14;lexp=1}
            else if(w.leng===2&&w.sp.charAt(0)==='i'){index=14;lexp=1}
          }
        }
        bflg=infinf=ovflg=0;
        if(w.ic===THAT||w.ic===WHO)sc++;
        break;
      case ART:
        spart='art';
        if(fl)index=8;
        bflg=infinf=ovflg=0;
        break;
      case PREP:
        spart='prep';
        if(fl)index=9;
        prepc++;
        bflg=infinf=ovflg=0;
        break;
      case AUXX:
        spart='aux';
        if(ovflg===0&&infinf===0){ovflg=1;lverbc++;olvb++;aux++}
        if(fl)index=10;
        break;
      case BE:
        if(ovflg===0&&infinf===0){ovflg=1;lverbc++;olvb++}
        spart='be';
        if(fl)index=11;
        tobe++;bflg=1;
        if(verbf===0)verbf++;
        else if(conjf)comp++;
        break;
      case SUBCONJ:
        spart='subcj';
        if(fl){index=13;begsc++}
        sc++;
        if(S(sentp-1).cc!==CONJ)verbf=conjf=0;
        bflg=infinf=ovflg=0;
        break;
      default:
        if(w.cc===','&&begsc)conjf=verbf=0;
        spart=w.sp;
      }
      if(part)o+=spart+'\t'+w.sp+'\n';
      if(style){
        ssp=w.sp;lvowel=0;
        for(var q=0;q<ssp.length;q++){
          var ch=ssp.charAt(q);
          if(ch>='0'&&ch<='9'){lvowel=0;break}
          if('aeiouyAEIOUY'.indexOf(ch)>=0)lvowel++;
        }
        if(lvowel!==0){vowel+=lvowel;twds++}
      }
      if(fl){ff=w.cc;fl=0}
      sentp++;
    }
    if(part){
      o+='.\t'+S(sentp).sp+'\n';
      if(sentno<MAXPAR&&nn>0)leng[sentno++]=nn;
    }
    if(nn===0)return;
    numsent++;numlet+=nlet;tverbc+=lverbc;verbc+=olvb;
    var e=S(sentp).sp.charAt(0);
    if(e==='?'){if(sc>0)sc-=1;qcount++}
    else if(e==='/')icount++;
    else if(imper)icount++;
    if(rstyle||pstyle)rd=fr(4.71*(nlet/nn)+.5*nn-21.43);
    if(pstyle||(rstyle&&rd>=rthresh)||(lstyle&&nn>=lthresh)||(pastyle&&lpas)||(estyle&&lexp)||(nstyle&&(nom>1||(nom&&lpas)))||(Nstyle&&nom)){
      if(!part){
        for(st=0,kk=0;S(st).cc!==END;st++){
          if(S(st).ic===NOM)o+='*'+S(st).sp+'* ';
          else o+=S(st).sp+' ';
          if(kk++>=15){kk=0;o+='\n'}
        }
      }
      kk=1;
    }
    else kk=0;
    if(pstyle||kk){
      if(!part)o+=S(sentp).sp+'\n';
      o+=' sentence length: '+nn+' ';
      if(sc===0)o+=comp===0?'SIMPLE ':'COMPOUND ';
      else o+=comp===0?'COMPLEX ':'COMPOUND-COMPLEX ';
      if(index===14)o+=':expletive:';
      if(lpas)o+=':passive:';
      if(rstyle||pstyle)o+=' readability '+f(rd,4,2)+' ';
      o+=': begins with '+names[index]+'\n\n';
    }
    if(index<15)beg[index]++;
    if(nn>maxsent){maxsent=nn;maxindex=numsent}
    if(nn<minsent){minsent=nn;minindex=numsent}
    numwds+=nn;
    if(nn>49)nn=49;
    sleng[nn]++;
    if(sc===0){if(comp===0)simple++;else compound++}
    else if(comp===0)complex++;
    else compdx++;
  }
  function SL(){o+='.SL "';for(var q=0;q<sentno;q++)o+=' '+leng[q];o+='"\n';sentno=0}
  function collect(t){
    var w=S(sentp);
    w.cc=w.ic=t.charAt(0);
    if(w.cc===NOM)w.cc=NOUN;
    collect1(t);
  }
  function collect1(t){
    nsleng++;
    var w=S(sentp);
    w.leng=t.length-2;
    sentp++;
    if(sentp>=SLENG-1){
      if(over)errs.push('sentence '+(numsent+2)+' too many words');
      over=0;sentp--;
    }
    if(schar+t.length>=SCHAR-1){
      if(over)errs.push('sentence '+(numsent+2)+' too many characters');
      over=0;w.sp='';
    }
    else{w.sp=t.slice(2);schar+=t.length-1}
  }
  function fragment(){
    var jj=0;
    if(quote===1&&S(jj).cc===ED){S(jj).cc=VERB;quote=0}
    if(S(jj).cc==='"')jj++;
    if(S(jj).cc===SUBCONJ){
      if(S(jj+1).cc===','){S(jj).cc=ADV;jj+=2;comma--}
      else{jj=scan(1,',',0);if(jj!==-1)jj++;comma--}
    }
    if(jj!==-1){
      if(S(jj).cc===CONJ||S(jj).cc==='"')jj++;
      while((jj=scan(jj,END,cflg))!==-1){
        jj++;
        if(S(jj).cc===SUBCONJ&&S(jj+1).cc===','){S(jj).cc=ADV;jj+=2;comma--}
      }
    }
    var st=S(i).sp||'';
    if(st.charAt(1)==='"'&&(st.charAt(0)==='?'||st.charAt(0)==='!'))quote=1;
    outp();
    nsleng=0;
  }
  function sdone(t){
    over=1;
    var w=S(sentp);
    w.cc=w.ic=END;sentp++;
    w.sp=t.slice(2);schar+=t.length-1;i=t.length;
    question=t.charAt(2)==='?'?1:0;
    fragment();
    if(nroff){
      if(sentno>0)SL();
      o+=t.slice(1);
      nroff=0;
    }
    schar=0;sentp=0;comma=0;
  }
  var L={};
  var run=lexer([
    [1,'[A-DF-Za-z]:.+',function(t){collect(t)}],
    [1,';:.+',function(t){var w=S(sentp);w.cc=END;w.ic=';';collect1(t)}],
    [1,',:.+',function(t){comma++;collect(t)}],
    [1,',:[:,-]+',function(t){comma++;collect(t)}],
    [0,'\\n',function(){}],
    [1,'":.+',function(t){collect(t)}],
    [1,'E:\\/\\.',function(t){cflg=1;sdone(t)}],
    [1,'E:.+',function(t){cflg=0;sdone(t)}],
    [0,';.+',function(t){if(style)nomin=parseInt(t.slice(1),10)||0}],
    [1,':.+\\n',function(t){
      nrofflg=1;
      if(sentp!==0){
        var w=S(sentp);w.cc=w.ic=END;w.sp='.';sentp++;schar+=2;
        over=1;nroff=1;
        fragment();
        if(nroff){if(sentno>0)SL();o+=t.slice(1);nroff=0}
        schar=0;sentp=0;comma=0;
        return;
      }
      if(sentno>0)SL();
      o+=t.slice(1);
    }]
  ]);
  L.emit=function(c){o+=c};
  run(text,L);
  /* yywrap: the figures; with no sentence it exits there */
  if(style&&(numwds===0||numsent===0))return {out:o,errs:errs};
  if(style){
    var avw=fr(numwds/numsent),avl=fr(numlet/numwds),aindex=fr(4.71*avl+.5*avw-21.43),syl=fr(.9981*vowel-.3432*twds),avsy=fr(syl/twds),
      kindex=fr(11.8*avsy+.39*avw-15.59),findex=fr(206.835-84.6*avsy-1.015*avw),fgrad,adjs,cindex,snonf=0,ii,ml,mg,lsum,gsum;
    if(findex<30)fgrad=17;
    else if(findex>100)fgrad=4;
    else if(findex>70)fgrad=fr((100-findex)/10+5);
    else if(findex>60)fgrad=fr((70-findex)/10+8);
    else if(findex>50)fgrad=fr((60-findex)/5+10);
    else fgrad=fr((50-findex)/6.66+13);
    adjs=fr(100*numsent/numwds);
    cindex=fr(5.89*avl-.3*adjs-15.8);
    function wperc(x){return fr(x*100/numwds)}
    function sperc(x){return fr(x*100/numsent)}
    function vperc(x){return tverbc===0?0:fr(x*100/tverbc)}
    o+='readability grades:\n\t(Kincaid) '+f(kindex,4,1)+'  (auto) '+f(aindex,4,1)+'  (Coleman-Liau) '+f(cindex,4,1)+'  (Flesch) '+f(fgrad,4,1)+' ('+f(findex,4,1)+')\n';
    o+='sentence info:\n';
    o+='\tno. sent '+numsent+' no. wds '+numwds+'\n';
    o+='\tav sent leng '+f(avw,4,1)+' av word leng '+f(avl,4,2)+'\n';
    o+='\tno. questions '+qcount+' no. imperatives '+icount+'\n';
    if(numnonf!==0)snonf=fr(letnonf/numnonf);
    o+='\tno. nonfunc wds '+numnonf+'  '+f(numnonf*100/numwds,4,1)+'%   av leng '+f(snonf,4,2)+'\n';
    mg=Math.trunc(avw+10.5);if(mg>49)mg=49;
    ml=Math.trunc(avw-4.5);if(ml<=0)ml=1;else if(ml>49)ml=48;
    gsum=lsum=0;
    for(ii=0;ii<50;ii++){if(ii<ml)lsum+=sleng[ii];else if(ii>mg)gsum+=sleng[ii]}
    o+='\tshort sent (<'+ml+')'+f(sperc(lsum),3,0)+'% ('+lsum+') long sent (>'+mg+') '+f(sperc(gsum),3,0)+'% ('+gsum+')\n';
    o+='\tlongest sent '+maxsent+' wds at sent '+maxindex+'; shortest sent '+minsent+' wds at sent '+minindex+'\n';
    o+='sentence types:\n';
    o+='\tsimple '+f(sperc(simple),3,0)+'% ('+simple+') complex '+f(sperc(complex),3,0)+'% ('+complex+')\n';
    o+='\tcompound '+f(sperc(compound),3,0)+'% ('+compound+') compound-complex '+f(sperc(compdx),3,0)+'% ('+compdx+')\n';
    o+='word usage:\n';
    o+='\tverb types as % of total verbs\n';
    o+='\ttobe '+f(vperc(tobe),3,0)+'% ('+tobe+') aux '+f(vperc(aux),3,0)+'% ('+aux+') inf '+f(vperc(infin),3,0)+'% ('+infin+')\n';
    adjs=verbc!==0?fr(passive*100/verbc):0;
    o+='\tpassives as % of non-inf verbs '+f(adjs,3,0)+'% ('+passive+')\n';
    o+='\ttypes as % of total\n';
    o+='\tprep '+f(wperc(prepc),3,1)+'% ('+prepc+') conj '+f(wperc(conjc),3,1)+'% ('+conjc+') adv '+f(wperc(adv),3,1)+'% ('+adv+')\n';
    o+='\tnoun '+f(wperc(noun),3,1)+'% ('+noun+') adj '+f(wperc(adj),3,1)+'% ('+adj+') pron '+f(wperc(pron),3,1)+'% ('+pron+')\n';
    o+='\tnominalizations '+f(wperc(nomin),3,0)+' % ('+nomin+')\n';
    o+='sentence beginnings:\n';
    ii=beg[0]+beg[7]+beg[6]+beg[3]+beg[8];
    o+='\tsubject opener: noun ('+beg[0]+') pron ('+beg[7]+') pos ('+beg[6]+') adj ('+beg[3]+') art ('+beg[8]+') tot '+f(sperc(ii),3,0)+'%\n';
    o+='\tprep '+f(sperc(beg[9]),3,0)+'% ('+beg[9]+') adv '+f(sperc(beg[4]),3,0)+'% ('+beg[4]+') \n';
    o+='\tverb '+f(sperc(beg[1]+beg[10]+beg[11]),3,0)+'% ('+(beg[1]+beg[10]+beg[11])+') ';
    o+=' sub_conj '+f(sperc(beg[13]),3,0)+'% ('+beg[13]+') conj '+f(sperc(beg[5]),3,0)+'% ('+beg[5]+')\n';
    o+='\texpletives '+f(sperc(beg[14]),3,0)+'% ('+beg[14]+')\n';
  }
  if(nrofflg&&sentno>0)SL();
  return {out:o,errs:errs};
}

/* style: style.sh. deroff, style1, style2 and style3 with the options for it */
cmd('style','/usr/bin',function(a){
  P.say([[' '].concat(a).join(' ')]);
  var A=a.slice(),sflag='-s',eflag='',Pflag='',nflag='',lflag='',lcon='',rflag='',rcon='',mflag='-me',mlflag='-ml',kflag='';
  scan:for(var k=0;k<a.length;k++){ /* for i in $*: the words as they were, each case shifting what is left */
    var x=a[k];
    switch(x){
    case '-r':rflag='-r';A.shift();rcon=A.length?A.shift():'';continue;
    case '-l':lflag='-l';A.shift();lcon=A.length?A.shift():'';continue;
    case '-mm':case '-ms':case '-me':case '-ma':mflag=x;A.shift();continue;
    case '-li':case '-ml':mlflag='-ml';A.shift();continue;
    case '+li':case '-tt':mlflag='';A.shift();continue;
    case '-p':case '-a':sflag=x;A.shift();continue;
    case '-e':eflag=x;A.shift();continue;
    case '-P':Pflag=x;A.shift();continue;
    case '-n':case '-N':nflag=x;A.shift();continue;
    case '-k':kflag=x;A.shift();continue;
    case '-flags':P.say(['/usr/bin/style [-flags] [-r num] [-l num] [-e] [-p] [-n] [-N] [-a] [-P] [-mm|-ms] [-li|+li] [file ...]']);P.status(0);return;
    default:
      if(x.charAt(0)==='-'){P.say(['unknown style flag '+x]);P.status(0);return}
      break scan;
    }
  }
  deroff([kflag,mflag,mlflag].filter(Boolean).concat(A),function(t){
    var r;
    try{r=style3(style2(style1(t)),[rflag,rcon,lflag,lcon,sflag,nflag,eflag,Pflag].filter(Boolean))}
    catch(e){if(!(e instanceof FULL))throw e;err(e.msg);P.status(1);return}
    r.errs.forEach(err);
    sayText(r.out);
    P.status(0);
  });
});

/* ---------- the terminal: the glass is a vt100 (and TERM p9 names it). termcap's unknown and dumb have no cursor motion ---------- */
function termKind(){
  var t=P.env.TERM||'';
  if(/^(p9|vt100|vt100-am|vt100am|vt100-nam|vt102|vt125|vt132|vt220|vt200|d0|dec vt100)$/.test(t))return 'vt100';
  if(/^(unknown|dumb|un|su|dialup|network|arpanet|plugboard|switch|patch)$/.test(t))return 'dumb';
  return 'none';
}
/* a screen of 24 lines of 80, written as curses writes it */
function Screen(){
  var L=[],i;for(i=0;i<24;i++)L.push('');
  var o={L:L,rev:{}, /* rev[row]: [from,to) in reverse video */
    put:function(y,x,s){if(y<0||y>23)return;var t=L[y];while(t.length<x)t+=' ';t=t.slice(0,x)+s+t.slice(x+s.length);L[y]=t.slice(0,80)},
    eol:function(y,x){if(y>=0&&y<24&&L[y].length>x)L[y]=L[y].slice(0,x)},
    clear:function(from,to){for(var y=from||0;y<(to==null?24:to);y++){L[y]='';delete o.rev[y]}}
  };
  return o;
}
function show(S,scr,r,c){ /* the screen on the glass, and its reverse video as the engine draws a cursor (as rogue.js does) */
  S.draw(scr.L.map(function(l){return l.replace(/ +$/,'')}),r,c);
  if(typeof document==='undefined')return;
  var el=document.getElementById('full');if(!el)return;
  Object.keys(scr.rev).forEach(function(y){
    var d=el.children[+y],R=scr.rev[y];if(!d)return;
    var t=scr.L[y].padEnd(80),a=R[0],b=Math.min(R[1],80),k;
    d.textContent='';
    function txt(s){if(s)d.appendChild(document.createTextNode(s))}
    function inv(s){if(!s)return;var sp=document.createElement('span');sp.className='fcur';sp.textContent=s;d.appendChild(sp)}
    txt(t.slice(0,a));
    if(+y===r&&c>=a&&c<b){inv(t.slice(a,c));txt(t.charAt(c));inv(t.slice(c+1,b))}else inv(t.slice(a,b));
    k=t.slice(b).replace(/ +$/,'');
    if(+y===r&&c>=b){var u=t.slice(b).padEnd(c-b+1);txt(u.slice(0,c-b));inv(u.charAt(c-b));txt(u.slice(c-b+1).replace(/ +$/,''))}else txt(k);
  });
}

/* ---------- systat: ucb/systat (main.c, keyboard.c, cmds.c, cmdtab.c, pigs.c, swap.c, mbufs.c, iostat.c, vmstat.c, netstat.c).
   Its displays as it lays them out, with this machine's figures: an idle VAX with one user. The command line is the last line,
   a : starts one; :q ends it ---------- */
var SYSTAT=['pigs','swap','mbufs','iostat','vmstat','netstat'];
function sLookup(name){ /* cmds.c's lookup: the display named, or one it begins; else -1, which it calls ambiguous */
  var longest=0,n=0,found=-1;
  for(var i=0;i<SYSTAT.length;i++){
    var p=SYSTAT[i];
    if(p===name)return i;
    if(p.indexOf(name)===0){if(name.length>longest){longest=name.length;n=1;found=i}else if(name.length===longest)n++}
  }
  return n>1?-1:found;
}
cmd('systat','/usr/ucb',function(a){
  var cur=0,nap=5;
  for(var k=0;k<a.length;k++){
    if(a[k].charAt(0)==='-'){
      var p=sLookup(a[k].slice(1));
      if(p===-1){err(a[k].slice(1)+': unknown request');P.status(1);return}
      cur=p;
    }
    else{nap=parseInt(a[k+1],10)||0;if(nap<5)nap=5} /* main.c takes the number after it (atoi(argv[1])), and no less than 5 */
  }
  if(termKind()!=='vt100'){dumbSystat();return}
  P.program(function(S,done){
    var scr=Screen(),line='',col=0,timer=null,ticks=0,known=[],dellave=0,lave=[0.04,0.02,0.01],over=false,rnd=1;
    function ran(n){rnd=(Math.imul(rnd,1103515245)+12345)&0x7fffffff;return rnd%n}
    var CMDLINE=23;
    function msg(t){scr.put(CMDLINE,0,t);scr.eol(CMDLINE,t.length)}
    function status(){msg('Showing '+SYSTAT[cur]+', refresh every '+nap+' seconds.')}
    function loadav(){return cur!==4}
    function labels(){
      if(loadav()){scr.put(2,20,'/0   /1   /2   /3   /4   /5   /6   /7   /8   /9   /10');scr.put(3,5,'Load Average')}
      LABEL[cur]();
    }
    function hist(y,x,val,width,scale){ /* iostat.c's histogram */
      var v=Math.trunc(val*scale),k=Math.min(v,width),s='';
      if(v>width){var b=val.toFixed(1).padStart(4);s='X'.repeat(Math.max(0,k-b.length))+b}
      else s='X'.repeat(k);
      scr.put(y,x,s);scr.eol(y,x+s.length);
    }
    function cpu(){ /* this tick's share of the processor: user, nice, system, idle (the real idle machine: no user time, 4 to 7% system) */
      var s=(40+ran(25))/10;return [0,0,s,100-s];
    }
    var LABEL=[
      function(){scr.eol(5,0);scr.put(5,20,'/0   /10  /20  /30  /40  /50  /60  /70  /80  /90  /100')},
      function(){
        scr.put(5,41,'ra0');
        ['     /0   /5   /10  /15  /20  /25  /30  /35  /40  /45  /50  /55  /60  /65','  32|','  64|',' 128|',' 256|',' 512|','1024|'].forEach(function(t,i){scr.put(6+i,0,t);scr.put(13+i,0,t)});
      },
      function(){scr.put(5,10,'/0   /5   /10  /15  /20  /25  /30  /35  /40  /45  /50  /55  /60')},
      function(){
        var r=5;
        scr.put(r++,10,'/0   /10  /20  /30  /40  /50  /60  /70  /80  /90  /100');
        ['cpu  user|','     nice|','   system|','     idle|'].forEach(function(t){scr.put(r++,0,t)});
        r++;scr.put(r++,10,'/0   /5   /10  /15  /20  /25  /30  /35  /40  /45  /50');
        ['rk0','rk1','rk2','rk3'].forEach(function(d){scr.put(r++,0,d+'   bps|');scr.put(r++,0,'      tps|')});
      },
      function(){ /* vmstat.c's labelkre: the whole screen */
        scr.clear(0,23);
        [[0,6,'users    Load'],[2,0,'Mem     REAL     VIRTUAL'],[3,0,'      Tot Text   Tot Text'],[4,0,'Act'],[5,0,'All'],[3,28,'Free'],
         [2,36,'        PAGING    SWAPING '],[3,36,'        in  out   in  out '],[4,36,'count'],[5,36,'pages'],[2,63,' Interrupts'],[3,72,'total'],
         [14,59,'Csw'],[15,59,'Trp'],[16,59,'Sys'],[17,59,'Int'],[18,59,'Pdm'],[19,59,'Flt'],[20,59,'Scn'],[21,59,'Rev'],
         [7,36,'Rec It F/S F/F RFL Fre SFr'],[10,45,' zf'],[11,45,'nzf'],[12,45,'%zf'],[10,59,' xf'],[11,59,'nxf'],[12,59,'%xf'],
         [16,0,'    . % Sys    . % User    . % Nice    . % Idle'],[13,0,'Procs  r  p  d  s  w'],[17,0,'|    |    |    |    |    |    |    |    |    |    |'],
         [20,0,'Namei         Sys-cache     Proc-cache'],[21,0,'    Calls     hits    %     hits     %'],
         [7,0,'Discs'],[8,0,'seeks'],[9,0,'xfers'],[10,0,' blks'],[11,0,' msps'],[7,5,'  rk0  rk1  rk2  rk3'],
         [4,72,'clock'],[5,72,'cnr'],[6,72,'cnx'],[7,72,'ud0']].forEach(function(x){scr.put(x[0],x[1],x[2])});
      },
      function(){scr.put(5,0,'Local Address          Foreign Address        Proto Recv-Q Send-Q (state)')}
    ];
    function n(v,w){return String(v).padStart(w)}
    var SHOW=[
      function(){ /* pigs: the processes by their share of the processor, the idle time as <idle> */
        /* the real idle 780: 95 to 96% idle, and no process above the 1% pigs.c shows (systat itself stays below it) */
        var idle=(95+ran(2))/100,total=idle,factor=Math.trunc(50/(total<1?1:total)),P_=[{u:'',c:'<idle>',p:idle}];
        P_.sort(function(x,y){return y.p-x.p});
        var y=6;
        P_.forEach(function(q){scr.eol(y,0);scr.put(y,0,q.u);scr.put(y,9,('          '+q.c).slice(-10));scr.put(y,20,'X'.repeat(Math.trunc(q.p*factor+.5)));y++});
        scr.clear(y,23);
      },
      function(){ /* swap: the space on ra0's swap, by block size: the texts', then the processes' data and stack (swap.c vsacct). Each
           process of a job running beside it has a data and a stack map of one 32-block piece each: two more in the first row (the
           real 4.3BSD, sleep or yes running in the background) */
        var pr=[38,10,3,1,0,0];pr[0]+=2*(P.jobs?P.jobs().length:0);
        function row(y,v){var s=v>75?'X'.repeat(Math.max(0,75-(' '+v).length))+' '+v:'X'.repeat(v);scr.put(y,5,s);scr.eol(y,5+s.length)} /* swapdisplay: past the column's width, the count */
        [72,10,3,3,0,0].forEach(function(v,i){row(7+i,v)});
        pr.forEach(function(v,i){row(14+i,v)});
      },
      function(){ /* mbufs: the network's buffers by type */
        [['pcbs',38],['sockets',25],['free',20],['routes',2],['socknames',2],['ifaddrs',1]].forEach(function(m,i){scr.put(6+i,0,(m[0]+'          ').slice(0,10)+'X'.repeat(m[1]))});
      },
      function(){ /* iostat: the processor's states, then each disc's transfers */
        var c=cpu();for(var i=0;i<4;i++)hist(6+i,10,c[i],50,.5);
        for(i=0;i<8;i++)hist(12+i,10,0,50,1);
      },
      function(){ /* vmstat.c's showkre */
        var c=cpu(),d=P.ctime?P.ctime(P.now?P.now():new Date()):new Date().toString();
        function put(v,y,x,w){scr.put(y,x,v?n(v,w):' '.repeat(w))}
        function putf(v,y,x,w,dp){scr.put(y,x,n(v.toFixed(dp),w))}
        put(1,0,2,3);putf(lave[0],0,19,6,2);putf(lave[1],0,25,6,2);putf(lave[2],0,31,6,2);scr.put(0,55,d.slice(0,16));
        put(413+ran(90),4,4,5);put(181+ran(30),4,9,5);put(494+ran(110),4,14,6);put(208+ran(30),4,20,5);put(6020+ran(30),4,27,5);
        put(822+ran(40),5,4,5);put(331+ran(4),5,9,5);put(1502+ran(40),5,14,6);put(875,5,20,5);
        var cnx=100+ran(150);put(200+cnx,3,63,8);put(100,4,63,8);put(0,5,63,8);put(cnx,6,63,8);put(0,7,63,8);
        put(0,14,5,3);put(0,14,8,3);put(0,14,11,3);put(4+ran(10),14,14,3);put(0,14,17,3);
        put(ran(3),14,51,7);put(3+ran(4),15,51,7);put(250+ran(60),16,51,7);put(160+ran(100),17,51,7);put(0,18,51,7);put(3+ran(4),19,51,7);put(0,20,51,7);put(0,21,51,7);
        put(ran(3),8,36,3);put(0,8,40,2);put(ran(2),8,43,3);put(0,8,47,3);put(0,8,51,3);put(0,8,55,3);put(0,8,59,3);
        var zf=5+ran(3),nzf=zf+ran(7);put(zf,10,36,8);put(nzf,11,36,8);putf(nzf?100*zf/nzf:0,12,36,8,2);
        var f2=0,psiz=0,ord=[2,0,1,3],ch='=>- '; /* vmstat.c draws the bars over the row: the Pdm label after them stays */
        for(var q=0;q<4;q++){
          var f1=c[ord[q]];f2+=f1;var l=Math.trunc((f2+1)/2)-psiz;
          putf(f1,16,q===0?1:12*q,5,1);
          scr.put(18,psiz,ch.charAt(q).repeat(Math.max(0,l)));psiz+=l;
        }
        if(ticks){var calls=20+ran(40),hits=Math.trunc(calls*.8);put(calls,22,0,9);put(hits,22,9,9);putf(hits*100/calls,22,19,4,0);put(0,22,23,9);putf(0,22,34,4,0)}
      },
      function(){} /* netstat: no connections, the machine is on no network */
    ];
    function display(){
      if(loadav()){
        var j=Math.trunc(5*lave[0]+.5),c;dellave=Math.trunc(dellave-lave[0]); /* main.c's dellave is an int */
        if(dellave>=0)c='<';else{c='>';dellave=-dellave}
        if(dellave<0.1)c='|';
        dellave=Math.trunc(lave[0]);
        scr.eol(3,20);scr.put(3,20,c.repeat(Math.min(j,50))+(j>50?' '+lave[0].toFixed(1).padStart(4):''));
      }
      SHOW[cur]();ticks++;
      lave=lave.map(function(v,i){return Math.max(0,v+(ran(5)-2)/(100*(i+1)))});
      arm();draw();
    }
    function arm(){if(timer)S.cancel(timer);timer=S.after(nap*1000,display)}
    function draw(){show(S,scr,CMDLINE,col)}
    function command(c){ /* cmds.c */
      var m=/^(\S*)\s*(.*)$/.exec(c),name=m[1],rest=m[2];
      if(name==='')return;
      if(name==='quit'||name==='q'){quit();return}
      if(name==='load'){msg(lave.map(function(v){return v.toFixed(1).padStart(4)}).join(' '));return}
      if(name==='stop'){if(timer){S.cancel(timer);timer=null}msg('Refresh disabled.');return}
      if(name==='help'){msg(SYSTAT.join(' '));return}
      var iv=parseInt(name,10)||0;
      if(iv<=0&&(name==='start'||name==='interval')){
        iv=rest?parseInt(rest,10)||0:nap;
        if(iv<=0){msg(iv+': bad interval.');return}
      }
      if(iv>0){nap=iv;display();status();return}
      var p=sLookup(name);
      if(p===-1){msg(name+': Ambiguous command.');return}
      if(p===cur)return;
      if(timer){S.cancel(timer);timer=null}
      if(cur===4)scr.clear(0,23);else scr.clear(5,23); /* the display's own window cleared */
      cur=p;labels();display();status();
    }
    function quit(){over=true;S.close();P.status(0);done()}
    function feed(k){ /* keyboard.c: a : starts a command, ^L redraws, ^G shows the status */
      if(over)return;
      if(k==='C-c'||k==='C-\\'){quit();return}
      var ch=k==='Enter'?'\r':k==='Backspace'||k==='Delete'?'\x7f':k==='Tab'?'\t':k==='Escape'?'\x1b':k.length===1?k:/^C-[a-z]$/.test(k)?String.fromCharCode(k.charCodeAt(2)-96):null;
      if(ch===null)return;
      if(ch>='A'&&ch<='Z')ch=ch.toLowerCase();
      if(col===0){
        if(ch==='\x0c'){draw();return}
        if(ch==='\x07'){status();draw();return}
        if(ch!==':')return;
        scr.eol(CMDLINE,0);
      }
      if((ch==='\x7f'||ch==='\b')&&col>0){
        if(col===1&&line.charAt(0)===':')return;
        col--;line=line.slice(0,col);scr.eol(CMDLINE,col);draw();return;
      }
      if(ch==='\x17'&&col>0){
        while(--col>=0&&/\s/.test(line.charAt(col)));
        col++;
        while(--col>=0&&!/\s/.test(line.charAt(col)))if(col===0&&line.charAt(0)===':')break;
        col++;line=line.slice(0,col);scr.eol(CMDLINE,col);draw();return;
      }
      if(ch==='\x15'&&col>0){col=line.charAt(0)===':'?1:0;line=line.slice(0,col);scr.eol(CMDLINE,col);draw();return}
      if(ch>=' '&&ch<='~'){line=line.slice(0,col)+ch;scr.put(CMDLINE,col,ch);col++;draw();return}
      if((ch==='\r'||ch==='\n')&&col>0){var c=line.slice(1);line='';col=0;command(c);if(!over)draw()}
    }
    labels();display();
    return {feed:feed,draw:draw};
  },{tty:'systat',fit:[80,24]});
});
/* systat on a terminal termcap gives no cursor motion: curses writes each change on a line of its own */
function dumbSystat(){
  var L=['','','','                    /0   /1   /2   /3   /4   /5   /6   /7   /8   /9   /10','     Load Average','','                    /0   /10  /20  /30  /40  /50  /60  /70  /80  /90  /100                    '];
  for(var i=0;i<19;i++)L.push('');
  L.push('                    ','','','             <idle> XXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXX');
  P.say(L);
  var rd=reader();(function loop(){rd('',function(l){if(l===null||/^:\s*q(uit)?\s*$/.test(l||'')){P.status(0);return}loop()})})();
}

/* ---------- window: ucb/window (main.c, mloop.c, cmd.c to cmd7.c, win.c, error.c, startup.c, lcmd.c, lcmd1.c, lcmd2.c, the parser and
   the ww package as far as they show). Each window has a pseudo-terminal, and this machine's /dev has none (MAKEDEV made none), so
   as on the real one every window it opens fails ("Out of pseudo-terminals") and it stays in command mode: the command line in
   reverse video at the top, ? and its help, w and the corners, the long commands after :, their information windows, q ---------- */
cmd('window','/usr/ucb',function(a){
  var usage='Usage: window [-e escape-char] [-c command] [-t] [-f] [-d]',fflag=0,dflag=0,tflag=0,lcmd=null,esc=16;
  function setescape(e){if(e.charAt(0)==='^')return e.length>1?e.charCodeAt(1)&31:94;return e.charCodeAt(0)}
  for(var k=0;k<a.length;k++){
    var x=a[k];
    if(x.charAt(0)!=='-'){err(usage);P.status(1);return}
    var f=x.charAt(1),rest=x.slice(2);
    function next(){if(rest)return rest;if(k+1<a.length)return a[++k];return null}
    if(f==='f')fflag++;
    else if(f==='c'){if(lcmd!==null){err('Only one -c allowed.');err(usage);P.status(1);return}lcmd=next();if(lcmd===null){err(usage);P.status(1);return}}
    else if(f==='e'){var e=next();if(e===null){err(usage);P.status(1);return}esc=setescape(e)}
    else if(f==='t')tflag++;
    else if(f==='d')dflag++;
    else if(f!=='D'&&f!=='x'){err(usage);P.status(1);return}
  }
  var kind=termKind();
  if(kind==='none'){err('Unknown terminal type.');P.status(1);return}
  if(kind==='dumb'){err('Can\'t run window on this terminal.');P.status(1);return}
  P.program(function(S,done){
    var NROW=24,NCOL=80,start=Date.now(),nkeys=0,nout=0;
    var cmdtext='',cmdcur=0,incmd=false,terse=false,quit=false,iwins=[],box=null,cursor=[0,0],bells=0;
    var aliases={},vars={},nbufline=48,shellfile=P.env.SHELL||'/bin/csh',shell=[shellfile.replace(/.*\//,'')];
    var selwin=null,lastselwin=null;
    vars.nrow=NROW;vars.ncol=NCOL;vars.baud=9600;vars.m_rev=1;vars.m_blk=2;vars.m_ul=4;vars.m_grp=8;vars.term=P.env.TERM||'vt100';vars.modes=5;
    function unctrl(c){var n=c.charCodeAt(0);return n<32?'^'+String.fromCharCode(n+64):n===127?'^?':c}
    /* the command window: one line; a newline starts it again */
    function cputs(s){for(var i=0;i<s.length;i++){var c=s.charAt(i);if(c==='\n'){cmdtext='';cmdcur=0}else if(c==='\b'){if(cmdcur>0)cmdcur--}else{cmdtext=(cmdtext.padEnd(cmdcur)).slice(0,cmdcur)+c+cmdtext.slice(cmdcur+1);cmdcur++;if(cmdcur>=NCOL){cmdtext='';cmdcur=0}}}nout+=s.length}
    function error(m){if(terse){bells++;return}cputs(m+'  ')} /* error.c, at the terminal */
    function curcmd(){cursor=terse?[0,0]:[0,cmdcur]}
    /* an information window (openiwin): its lines, framed, the label centred in the frame */
    function openiwin(nrow,label){var w={t:2,nr:nrow,label:label,L:[],r:0,c:0,prompt:null};iwins.push(w);return w}
    function closeiwin(w){iwins.splice(iwins.indexOf(w),1)}
    function wputs(w,s){
      for(var i=0;i<s.length;i++){
        var c=s.charAt(i);
        if(c==='\n'){w.r++;w.c=0;continue}
        if(c==='\t'){var n=8-w.c%8;while(n--)wputs(w,' ');continue}
        if(w.r>=w.nr){w.L.shift();w.r=w.nr-1}
        var l=(w.L[w.r]||'').padEnd(w.c);w.L[w.r]=l.slice(0,w.c)+c+l.slice(w.c+1);w.c++;
        if(w.c>=NCOL){w.r++;w.c=0}
      }
    }
    function* waitnl1(w,prompt){w.prompt=prompt;cursor=[w.t+w.nr-1,prompt.length+1];draw();var c=yield;w.prompt=null;return c}
    function* waitnl(w){yield* waitnl1(w,'[Type any key to continue]')}
    function* more(w,always){
      if(!always&&w.r<w.nr-2)return 0;
      var c=yield* waitnl1(w,'[Type escape to abort, any other key to continue]');
      w.L=[];w.r=w.c=0;
      return c===27?2:1;
    }
    function render(){
      var R=[],rev={},y;
      for(y=0;y<NROW;y++)R.push('');
      function put(y,x,s){if(y<0||y>=NROW)return;for(var i=0;i<s.length;i++){var X=x+i;if(X<0||X>=NCOL)continue;var l=R[y].padEnd(X);R[y]=l.slice(0,X)+s.charAt(i)+l.slice(X+1)}}
      if(box){ /* wwbox: the corners +, the sides | and - */
        var b=box,t=b.r,l=b.c,nr=b.nr,nc=b.nc;
        put(t,l,'+'+'-'.repeat(Math.max(0,nc-2))+'+');put(t+nr-1,l,'+'+'-'.repeat(Math.max(0,nc-2))+'+');
        for(y=t+1;y<t+nr-1;y++){put(y,l,'|');put(y,l+nc-1,'|')}
      }
      iwins.forEach(function(w){
        for(var y=w.t-1;y<=w.t+w.nr;y++)R[y]='';
        var top='-'.repeat(NCOL),lab=w.label,at=Math.trunc((NCOL-lab.length)/2);
        put(w.t-1,0,top);put(w.t-1,at,lab);
        put(w.t+w.nr,0,'-'.repeat(w.t+w.nr===NROW-1?NCOL-1:NCOL));
        for(var i=0;i<w.nr;i++)if(w.L[i])put(w.t+i,0,w.L[i]);
        if(w.prompt){var py=w.t+w.nr-1;R[py]='';put(py,0,w.prompt+' ');rev[py]=[0,w.prompt.length]}
      });
      if(incmd&&!terse){R[0]=cmdtext;rev[0]=[0,NCOL]}
      return {L:R,rev:rev};
    }
    function draw(){show(S,render(),cursor[0],cursor[1])}
    /* the long commands (lcmd.c), their arguments (lcmd_arg: name, shortest, type) */
    var NUM=1,STR=2,ANY=3,LIST=8;
    var LC=[['alias',1,[['',0,STR],['',0,STR|LIST]]],['close',2,[['window',1,ANY|LIST]]],['cursormodes',2,[['modes',1,NUM]]],['debug',1,[['flag',1,ANY]]],
      ['echo',2,[['window',1,NUM],['',0,ANY|LIST]]],['escape',2,[['escapec',1,STR]]],['foreground',1,[['window',1,NUM],['flag',1,ANY]]],['iostat',1,[]],
      ['label',2,[['window',1,NUM],['label',1,STR]]],['list',2,[]],['nlines',1,[['nlines',1,NUM]]],['select',2,[['window',1,NUM]]],['shell',2,[['',0,ANY|LIST]]],
      ['source',2,[['filename',1,STR]]],['terse',2,[['flag',1,ANY]]],['time',2,[['who',1,STR]]],['unalias',3,[['alias',1,STR]]],['unset',3,[['variable',1,ANY]]],
      ['variable',1,[]],['window',2,[['row',1,NUM],['column',1,NUM],['nrows',2,NUM],['ncols',2,NUM],['nlines',2,NUM],['label',1,STR],['pty',1,ANY],['frame',1,ANY],['mapnl',1,ANY],['shell',1,STR|LIST]]],
      ['write',2,[['window',1,NUM],['',0,ANY|LIST]]]];
    function strMatch(s,p,min){var i=0;while(i<s.length&&i<p.length&&s.charAt(i)===p.charAt(i)){i++;min--}return (i===s.length&&i===p.length)||(i===s.length&&min<=0)}
    function lookup(n){for(var i=0;i<LC.length;i++)if(strMatch(n,LC[i][0],LC[i][1]))return LC[i];return null}
    function tokens(s){ /* scanner.c, as far as the commands go: words, numbers, strings, , ; = and $variables; anything else is an operator */
      var T=[],i=0,m;
      while(i<s.length){
        var c=s.charAt(i);
        if(c===' '||c==='\t'){i++;continue}
        if(c==='#')break;
        if(c===';'||c==='\n'){T.push({t:'eol'});i++;continue}
        if(c===','){T.push({t:','});i++;continue}
        if(c==='='&&s.charAt(i+1)!=='='){T.push({t:'='});i++;continue}
        if((m=/^[A-Za-z_.][A-Za-z0-9_.]*/.exec(s.slice(i)))){T.push({t:'v',v:{s:m[0]}});i+=m[0].length;continue}
        if((m=/^(0[xX][0-9a-fA-F]+|0[0-7]*|[1-9][0-9]*)/.exec(s.slice(i)))){T.push({t:'v',v:{n:parseInt(m[0],/^0[xX]/.test(m[0])?16:/^0./.test(m[0])?8:10)}});i+=m[0].length;continue}
        if(c==='"'||c==='\''){
          var q=c,str='';i++;
          while(i<s.length&&s.charAt(i)!==q){var d=s.charAt(i++);if(d==='\\'&&i<s.length){d=s.charAt(i++);d={n:'\n',t:'\t',r:'\r',b:'\b',e:'\x1b'}[d]||d}str+=d}
          i++;T.push({t:'v',v:{s:str}});continue;
        }
        if(c==='$'&&(m=/^\$([A-Za-z_][A-Za-z0-9_]*)/.exec(s.slice(i)))){T.push({t:'$',name:m[1]});i+=m[0].length;continue}
        T.push({t:'op',c:c});i++;
      }
      T.push({t:'eol'});
      return T;
    }
    function vtowin(v,dflt){ /* lcmd1.c */
      if(!v)return dflt||(error('No window specified.'),null);
      if(v.s!=null){error(v.s+': No such window.');return null}
      error(v.n+': No such window.');return null; /* none is open */
    }
    function vtobool(v,def,errv){
      if(!v)return def;
      if(v.n!=null)return v.n!==0?1:0;
      if(strMatch(v.s,'true',1)||strMatch(v.s,'on',2)||strMatch(v.s,'yes',1))return 1;
      if(strMatch(v.s,'false',1)||strMatch(v.s,'off',2)||strMatch(v.s,'no',1))return 0;
      error(v.s+': Illegal boolean value.');return errv;
    }
    function* dolongcmd(buf){ /* dolongcmd: each statement, a command or alias and its arguments, or name = value */
      var T=tokens(buf),p=0;
      while(T[p]){
        if(T[p].t==='eol'){p++;if(p>=T.length)break;continue}
        var erred=false;
        function perr(m){if(!erred){erred=true;error(m)}}
        function val(){
          var t=T[p];
          if(t.t==='v'){p++;return t.v}
          if(t.t==='$'){p++;if(!(t.name in vars)){perr(t.name+': Undefined variable.');return {s:''}}var x=vars[t.name];return typeof x==='number'?{n:x}:{s:x}}
          if(t.t==='op'&&t.c==='-'&&T[p+1].t==='v'&&T[p+1].v.n!=null){p+=2;return {n:-T[p-1].v.n}}
          return null;
        }
        var head=val();
        if(!head){perr('Syntax error.');while(T[p].t!=='eol')p++;continue}
        if(T[p].t==='='){
          p++;var v=val();
          if(!v||T[p].t!=='eol'){perr('Syntax error.');while(T[p].t!=='eol')p++;continue}
          vars[head.s!=null?head.s:String(head.n)]=v.n!=null?v.n:v.s;
          continue;
        }
        var name=head.s!=null?head.s:String(head.n),c=lookup(name),al=null;
        if(c)name=c[0];
        else if(aliases[name]!=null)al=aliases[name];
        else perr(name+': No such command or alias.');
        var args=[],i=0,list=null,bad=false;
        if(T[p].t==='op'&&T[p].c==='(')p++;
        for(;;){
          var v;
          if(T[p].t===','){p++;i++;continue}
          if(T[p].t==='eol'||(T[p].t==='op'&&T[p].c===')'))break;
          v=val();
          if(!v){bad=true;break}
          var ap=null;
          if(c){ap=list||c[2][i];if(!ap){perr(name+': Too many arguments.');i++;continue}}
          else if(!al){i++;continue}
          if(ap&&(ap[2]&LIST))list=ap;
          if(ap&&(((ap[2]&3)===NUM&&v.n==null)||((ap[2]&3)===STR&&v.s==null))){
            perr(name+': Argument '+(i+1)+(ap[0]?' ('+ap[0]+')':'')+' type mismatch.');i++;continue;
          }
          args[i++]=v;
        }
        if(T[p].t==='op'&&T[p].c===')')p++;
        if(bad||T[p].t!=='eol'){perr('Syntax error.');while(T[p].t!=='eol')p++;continue}
        if(erred)continue;
        if(al!==null){yield* dolongcmd(al);continue}
        yield* LCMD[name](args);
      }
    }
    function str(v){return v.s!=null?v.s:String(v.n)}
    var LCMD={
      alias:function*(A){
        if(!A[0]){
          var w=openiwin(NROW-3,'Aliases'),aborted=false;
          for(var n of Object.keys(aliases).sort()){if((yield* more(w,0))===2){aborted=true;break}wputs(w,n.padStart(16)+'    '+aliases[n]+'\n')}
          if(!aborted)yield* waitnl(w);
          closeiwin(w);return;
        }
        if(A.length>1)aliases[str(A[0])]=A.slice(1).map(str).join(' ');
      },
      close:function*(A){if(A[0]&&A[0].s!=null&&strMatch(A[0].s,'all',3))return;A.forEach(function(v){if(v)vtowin(v,null)})},
      cursormodes:function*(){},
      debug:function*(){},
      echo:function*(A){vtowin(A[0],selwin)},
      escape:function*(A){if(A[0])esc=setescape(A[0].s)},
      foreground:function*(A){vtowin(A[0],selwin)},
      iostat:function*(){
        var w=openiwin(14,'IO Statistics');
        wputs(w,'ttflush\twrite\terror\tzero\tchar\n'+nkeys+'\t'+nkeys+'\t0\t0\t'+nout*4+'\n');
        wputs(w,'wwwrite\tattempt\tchar\n'+(nkeys+40)+'\t'+nout+'\t'+nout+'\n');
        wputs(w,'wwupdat\tline\tmiss\tmajor\tmiss\n'+nkeys+'\t'+nkeys*2+'\t'+nkeys+'\t'+nkeys+'\t'+nkeys+'\n');
        wputs(w,'select\terror\tzero\n'+nkeys+'\t0\t0\n');
        wputs(w,'read\terror\tzero\tchar\n'+nkeys+'\t1\t0\t'+nkeys+'\n');
        wputs(w,'ptyread\terror\tzero\tcontrol\tdata\tchar\n0\t0\t0\t0\t0\t0\n');
        yield* waitnl(w);closeiwin(w);
      },
      label:function*(A){vtowin(A[0],selwin)},
      list:function*(){error('No windows.')},
      nlines:function*(A){if(A[0])nbufline=A[0].n},
      select:function*(A){if(A[0])vtowin(A[0],null)},
      shell:function*(A){if(A.length){shell=A.map(str);shellfile=shell[0];shell[0]=shellfile.replace(/.*\//,'')}},
      source:function*(A){if(A[0]&&!(yield* dosource(A[0].s)))error('Can\'t open '+A[0].s+'.')},
      terse:function*(A){setterse(vtobool(A[0],terse?1:0,terse?1:0))},
      time:function*(){
        var w=openiwin(6,'Timing and Resource Usage'),t=(Date.now()-start)/1000;
        function st(s){var o='',fill=0;s=Math.round(s*100)/100;if(s>3600){o+=Math.trunc(s/3600)+':';s%=3600;fill++}if(s>60){var m=Math.trunc(s/60);o+=(fill?String(m).padStart(2,'0'):m)+':';s%=60;fill++}var sec=Math.trunc(s);o+=(fill?String(sec).padStart(2,'0'):sec)+'.'+String(Math.round((s-sec)*100)%100).padStart(2,'0');return o}
        wputs(w,'time\t\tutime\t\tstime\t\tmaxrss\tixrss\tidrss\tisrss\n');
        wputs(w,st(t).padEnd(16)+st(.08+nkeys/500).padEnd(16)+st(.05+nkeys/800).padEnd(16)+'260\t1768\t1370\t0\n');
        wputs(w,'minflt\tmajflt\tnswap\tinblk\toublk\tmsgsnd\tmsgrcv\tnsigs\tnvcsw\tnivcsw\n');
        wputs(w,'56\t10\t0\t1\t0\t0\t0\t'+nkeys+'\t'+(nkeys+7)+'\t2\n');
        yield* waitnl(w);closeiwin(w);
      },
      unalias:function*(A){if(A[0])delete aliases[A[0].s]},
      unset:function*(A){if(A[0])delete vars[str(A[0])]},
      variable:function*(){
        var w=openiwin(NROW-3,'Variables'),aborted=false;
        for(var n of Object.keys(vars).sort()){
          if((yield* more(w,0))===2){aborted=true;break}
          var v=vars[n];wputs(w,n.padStart(16)+'    '+(typeof v==='number'?v:v)+'\n');
        }
        if(!aborted)yield* waitnl(w);
        closeiwin(w);
      },
      window:function*(A){
        var row=A[0]?A[0].n:1,col=A[1]?A[1].n:0,nrow=A[2]?A[2].n:NROW-row,ncol=A[3]?A[3].n:NCOL-col;
        var pty=vtobool(A[6],1,-1);if(pty<0)return;
        if(vtobool(A[7],1,-1)<0)return;
        if(vtobool(A[8],pty?0:1,-1)<0)return;
        openwin(row,col,nrow,ncol,pty,A[9]?str(A[9]):shellfile);
      },
      write:function*(A){vtowin(A[0],selwin)}
    };
    function openwin(row,col,nrow,ncol,pty,shf){ /* win.c: the position, then the window: a pseudo-terminal, or a socket that the shell cannot start on */
      if(row+nrow<=0||row>NROW-1||col+ncol<=0||col>NCOL-1){error('Illegal window position.');return}
      if(pty)error('Can\'t open window: Out of pseudo-terminals.');
      else error('Can\'t execute '+shf+': No such file or directory.');
    }
    function* dosource(f){
      var n=readable(f);if(!n||P.find(f).type==='d')return false;
      yield* dolongcmd(P.text(n).join('\n'));
      return true;
    }
    function setterse(t){terse=!!t}
    function* getwin(){
      if(!terse)cputs('Which window? ');
      curcmd();draw();
      var c=yield;
      bells++;
      if(!terse)cputs('\n');
      return null; /* there are none */
    }
    function* getpos(pos,minrow,mincol,maxrow,maxcol){ /* cmd1.c: hjkl HJKL with a count; return, escape */
      var count=0,scount=0,c,o=[pos.r,pos.c];
      for(;;){
        c=yield;
        if(c>=48&&c<=57){scount=scount*10+c-48;continue}
        count=scount||1;scount=0;
        switch(String.fromCharCode(c)){
        case 'h':if((pos.c-=count)<mincol)pos.c=mincol;break;
        case 'H':pos.c=mincol;break;
        case 'l':if((pos.c+=count)>maxcol)pos.c=maxcol;break;
        case 'L':pos.c=maxcol;break;
        case 'j':if((pos.r+=count)>maxrow)pos.r=maxrow;break;
        case 'J':pos.r=maxrow;break;
        case 'k':if((pos.r-=count)<minrow)pos.r=minrow;break;
        case 'K':pos.r=minrow;break;
        case '\x1b':if(!terse)cputs('\nCanceled.  ');return 3;
        case '\r':return 2;
        default:if(!terse)cputs('\nType [hjklHJKL] to move, return to enter position, escape to cancel.');bells++;
        }
        return o[0]!==pos.r||o[1]!==pos.c?1:0;
      }
    }
    function* c_window(){
      if(!terse)cputs('New window (upper left corner): ');
      var p={r:1,c:0},q,res;
      for(;;){
        box={r:p.r-1,c:p.c-1,nr:3,nc:3};cursor=[p.r,p.c];draw();
        res=yield* getpos(p,p.r>1?1:0,0,NROW-1,NCOL-1); /* getpos(&row, &col, row > 1, 0, ...) */
        if(res===3){box=null;return}
        if(res===2)break;
      }
      if(!terse)cputs('\nNew window (lower right corner): ');
      q={r:p.r,c:p.c};
      for(;;){
        box={r:p.r-1,c:p.c-1,nr:q.r-p.r+3,nc:q.c-p.c+3};cursor=[q.r,q.c];draw();
        res=yield* getpos(q,p.r,p.c,NROW-1,NCOL-1);
        if(res===3){box=null;return}
        if(res===2)break;
      }
      box=null;
      if(!terse)cputs('\n');
      openwin(p.r,p.c,q.r-p.r+1,q.c-p.c+1,1,shellfile);
    }
    function* c_help(){
      var w=openiwin(NROW-3,'Help');
      wputs(w,'The escape character is '+unctrl(String.fromCharCode(esc))+'.\n(# represents one of the digits from 1 to 9.)\n\n');
      if((yield* helpPrint(w,'Short commands',HELP_SHORT))>=0)yield* helpPrint(w,'Long commands',HELP_LONG);
      closeiwin(w);
    }
    function* helpPrint(w,name,list){
      wputs(w,name+':\n\n');
      for(var i=0;i<list.length;){
        var m=yield* more(w,0);
        if(m===0){wputs(w,list[i++]+'\n')}
        else if(m===1)wputs(w,name+': (continued)\n\n');
        else return -1;
      }
      return (yield* more(w,1))===2?-1:0;
    }
    function* c_quit(){
      var old=terse;setterse(0);
      cputs('Really quit [yn]? ');curcmd();draw();
      var c=yield;
      if(c===121){cputs('Yes');quit=true}else cputs('\n');
      setterse(!quit&&old);
    }
    function* c_colon(){
      var old=terse,buf='';setterse(0);
      cputs(':');
      for(;;){ /* wwgets: erase, kill, word erase */
        curcmd();draw();
        var c=yield;
        if(c===127||c===8){if(buf){cputs('\b \b'.repeat(unctrl(buf.slice(-1)).length));buf=buf.slice(0,-1)}}
        else if(c===21){while(buf){cputs('\b \b'.repeat(unctrl(buf.slice(-1)).length));buf=buf.slice(0,-1)}}
        else if(c===23){while(/[ \t]$/.test(buf)){cputs('\b \b');buf=buf.slice(0,-1)}while(buf&&!/[ \t]$/.test(buf)){cputs('\b \b'.repeat(unctrl(buf.slice(-1)).length));buf=buf.slice(0,-1)}}
        else if(c===13||c===10)break;
        else if(buf.length>=NCOL-4)bells++;
        else{buf+=String.fromCharCode(c);cputs(unctrl(String.fromCharCode(c)))}
      }
      cputs('\n');setterse(old);
      yield* dolongcmd(buf);
    }
    function* docmd(){
      for(;;){
        var c=yield; /* wwgetc */
        if(!terse)cputs('\n');
        var ch=String.fromCharCode(c);
        if(c===esc||'hjkl'.indexOf(ch)>=0||[25,5,21,4,2,6,19,17,27].indexOf(c)>=0){error('No window.');}
        else if(c>=49&&c<=57)error(ch+': No such window.');
        else if(ch==='%'||ch==='c'||ch==='m'||ch==='M'||ch==='s'||ch==='S')yield* getwin();
        else if(c===30)error('No previous window.');
        else if(ch==='w')yield* c_window();
        else if(ch===':')yield* c_colon();
        else if(c===12)draw();
        else if(ch==='?')yield* c_help();
        else if(c===26){} /* ^Z: it would stop, and the shell take the terminal back */
        else if(ch==='q')yield* c_quit();
        else{if(!terse)bells++;error('Type ? for help.')}
        if(quit)return;
        if(terse)cursor=[0,0];
        else{cputs('Command: ');curcmd()}
        draw();
      }
    }
    function* main(){
      incmd=true;terse=!!tflag;
      if(lcmd!==null)yield* dolongcmd(lcmd);
      if(!fflag){
        var rc=(P.env.HOME||'.')+'/.windowrc';
        if(dflag||!(yield* dosource(rc)))openwin(Math.trunc(NROW/2)+1,0,NROW-Math.trunc(NROW/2)-1,NCOL,1,shellfile); /* dodefault: the lower window first, and it fails */
      }
      if(terse)cursor=[0,0];else{cputs('Command: ');curcmd()}
      draw();
      yield* docmd();
    }
    var HELP_SHORT=['#       Select window # and return to conversation mode','%#      Select window # but stay in command mode',
      'escape  Return to conversation mode without changing window','^^      Return to conversation mode and change to previous window',
      'c#      Close window #','w       Open a new window','m#      Move window #','M#      Move window # to its previous position',
      's#      Change the size of window #','S#      Change window # to its previous size','^Y      Scroll up one line','^E      Scroll down one line',
      '^U      Scroll up half a window','^D      Scroll down half a window','^B      Scroll up a full window','^F      Scroll down a full window',
      'h       Move cursor left','j       Move cursor down','k       Move cursor up','l       Move cursor right','^S      Stop output in current window',
      '^Q      Restart output in current window','^L      Redraw screen','^Z      Suspend','q       Quit',':       Enter a long command'];
    var HELP_LONG=[':alias name string ...  Make `name\' an alias for `string ...\'',':alias                  Show all aliases',
      ':close # ...            Close windows',':close all              Close all windows',':cursor modes           Set the cursor modes',
      ':echo # string ...      Print `string ...\' in window #',':escape c               Set escape character to `c\'',
      ':foreground # flag      Make # a foreground window, if `flag\' is true',':label # string         Set label of window # to `string\'',
      ':list                   List all open windows',':nline lines            Set default window buffer size to `lines\'',
      ':select #               Select window #',':shell string ...       Set default shell program to `string ...\'',
      ':source filename        Execute commands in `filename\'',':terse flag             Set terse mode',':unalias name           Undefine `name\' as an alias',
      ':unset variable         Deallocate `variable\'',':variable               List all variables',':window row col nrow ncol [nline label pty frame shell]',
      '                        Open a window at `row\', `col\' of size `nrow\', `ncol\',','                        with `nline\' lines in the buffer, and `label\'',
      ':write # string ...     Write `string ...\' to window # as input'];
    var gen=main(),over=false;gen.next();
    function finish(){over=true;S.close();P.status(0);done()}
    return {
      feed:function(k){
        if(over)return;
        var c=k==='Enter'?13:k==='Backspace'?127:k==='Delete'?127:k==='Tab'?9:k==='Escape'?27:k.length===1?k.charCodeAt(0):/^C-[a-z]$/.test(k)?k.charCodeAt(2)-96:k==='C-^'||k==='C-6'?30:k==='C-['?27:-1;
        if(c<0)return;
        nkeys++;
        var r=gen.next(c);
        if(r.done||quit)finish();
      },
      draw:draw
    };
  },{tty:'window',fit:[80,24]});
});
})(window.Phosphor);
