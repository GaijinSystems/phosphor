/* PHOSPHOR-9 terminal: machine "linux", zstd 1.5.7's compressor (libzstd), so that the zstd here writes what trixie's does,
   byte for byte: the frame as the zstd program builds it (one pass for a file up to 128 KiB, 128 KiB pieces up to
   512 KiB, larger files and pipes through the multithreaded encoder's 512 KiB pieces), the fast, double-fast, row-hash
   lazy, binary-tree lazy and optimal (btultra2) match finders, the 1.5.7 block pre-splitter and the btultra2 block
   splitter, Huffman literals and FSE sequence tables with their cost choices, and the XXH64 content checksum.
   A port of the C source: Copyright (c) Meta Platforms, Inc. and affiliates. All rights reserved.
   Redistribution and use in source and binary forms, with or without modification, are permitted provided that the
   following conditions are met: * Redistributions of source code must retain the above copyright notice, this list of
   conditions and the following disclaimer. * Redistributions in binary form must reproduce the above copyright notice,
   this list of conditions and the following disclaimer in the documentation and/or other materials provided with the
   distribution. * Neither the name Facebook, nor Meta, nor the names of its contributors may be used to endorse or
   promote products derived from this software without specific prior written permission.
   THIS SOFTWARE IS PROVIDED BY THE COPYRIGHT HOLDERS AND CONTRIBUTORS "AS IS" AND ANY EXPRESS OR IMPLIED WARRANTIES,
   INCLUDING, BUT NOT LIMITED TO, THE IMPLIED WARRANTIES OF MERCHANTABILITY AND FITNESS FOR A PARTICULAR PURPOSE ARE
   DISCLAIMED. IN NO EVENT SHALL THE COPYRIGHT HOLDER OR CONTRIBUTORS BE LIABLE FOR ANY DIRECT, INDIRECT, INCIDENTAL,
   SPECIAL, EXEMPLARY, OR CONSEQUENTIAL DAMAGES (INCLUDING, BUT NOT LIMITED TO, PROCUREMENT OF SUBSTITUTE GOODS OR
   SERVICES; LOSS OF USE, DATA, OR PROFITS; OR BUSINESS INTERRUPTION) HOWEVER CAUSED AND ON ANY THEORY OF LIABILITY,
   WHETHER IN CONTRACT, STRICT LIABILITY, OR TORT (INCLUDING NEGLIGENCE OR OTHERWISE) ARISING IN ANY WAY OUT OF THE USE
   OF THIS SOFTWARE, EVEN IF ADVISED OF THE POSSIBILITY OF SUCH DAMAGE.
   The port: Copyright (C) 2026 Gaijin Systems. GNU AGPL v3 or later; see LICENSE. */
(function(EXP){
'use strict';
/* ---------- tables and small helpers ---------- */
var KB=1024,BLOCKSIZE_MAX=131072,MaxLL=35,MaxML=52,MaxOff=31,DefaultMaxOff=28,LLFSELog=9,MLFSELog=9,OffFSELog=8,
  LL_bits=[0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,1,1,1,1,2,2,3,3,4,6,7,8,9,10,11,12,13,14,15,16],
  ML_bits=[0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,1,1,1,1,2,2,3,3,4,4,5,7,8,9,10,11,12,13,14,15,16],
  LL_norm=[4,3,2,2,2,2,2,2,2,2,2,2,2,1,1,1,2,2,2,2,2,2,2,2,2,3,2,1,1,1,1,1,-1,-1,-1,-1],
  ML_norm=[1,4,3,2,2,2,2,2,2,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,-1,-1,-1,-1,-1,-1,-1],
  OF_norm=[1,1,1,1,1,1,2,2,2,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,-1,-1,-1,-1,-1],
  LL_Code=[0,1,2,3,4,5,6,7,8,9,10,11,12,13,14,15,16,16,17,17,18,18,19,19,20,20,20,20,21,21,21,21,22,22,22,22,22,22,22,22,23,23,23,23,23,23,23,23,24,24,24,24,24,24,24,24,24,24,24,24,24,24,24,24],
  ML_Code=[0,1,2,3,4,5,6,7,8,9,10,11,12,13,14,15,16,17,18,19,20,21,22,23,24,25,26,27,28,29,30,31,32,32,33,33,34,34,35,35,36,36,36,36,37,37,37,37,38,38,38,38,38,38,38,38,39,39,39,39,39,39,39,39,
    40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,41,41,41,41,41,41,41,41,41,41,41,41,41,41,41,41,42,42,42,42,42,42,42,42,42,42,42,42,42,42,42,42,42,42,42,42,42,42,42,42,42,42,42,42,42,42,42,42],
  kInvLog=[0,2048,1792,1642,1536,1453,1386,1329,1280,1236,1197,1162,1130,1100,1073,1047,1024,1001,980,960,941,923,906,889,874,859,844,830,817,804,791,779,768,756,745,734,724,714,704,694,685,676,667,658,650,642,633,626,
    618,610,603,595,588,581,574,567,561,554,548,542,535,529,523,517,512,506,500,495,489,484,478,473,468,463,458,453,448,443,438,434,429,424,420,415,411,407,402,398,394,390,386,382,377,373,370,366,362,358,354,350,347,343,339,336,332,329,325,322,
    318,315,311,308,305,302,298,295,292,289,286,282,279,276,273,270,267,264,261,258,256,253,250,247,244,241,239,236,233,230,228,225,222,220,217,215,212,209,207,204,202,199,197,194,192,190,187,185,182,180,178,175,173,171,168,166,164,162,159,157,
    155,153,151,149,146,144,142,140,138,136,134,132,130,128,126,123,121,119,117,115,114,112,110,108,106,104,102,100,98,96,94,93,91,89,87,85,83,82,80,78,76,74,73,71,69,67,66,64,62,61,59,57,55,54,52,50,49,47,46,44,
    42,41,39,37,36,34,33,31,30,28,26,25,23,22,20,19,17,16,14,13,11,10,8,7,5,4,2,1],
  /* the compression levels: windowLog, chainLog, hashLog, searchLog, minMatch, targetLength, strategy
     (1 fast, 2 dfast, 3 greedy, 4 lazy, 5 lazy2, 6 btlazy2, 7 btopt, 8 btultra, 9 btultra2), for any size,
     up to 256 KiB, up to 128 KiB and up to 16 KiB */
  CLEVELS=[
    [[19,12,13,1,6,1,1],[19,13,14,1,7,0,1],[20,15,16,1,6,0,1],[21,16,17,1,5,0,2],[21,18,18,1,5,0,2],[21,18,19,3,5,2,3],[21,18,19,3,5,4,4],[21,19,20,4,5,8,4],[21,19,20,4,5,16,5],[22,20,21,4,5,16,5],[22,21,22,5,5,16,5],[22,21,22,6,5,16,5],
     [22,22,23,6,5,32,5],[22,22,22,4,5,32,6],[22,22,23,5,5,32,6],[22,23,23,6,5,32,6],[22,22,22,5,5,48,7],[23,23,22,5,4,64,7],[23,23,22,6,3,64,8],[23,24,22,7,3,256,9],[25,25,23,7,3,256,9],[26,26,24,7,3,512,9],[27,27,25,9,3,999,9]],
    [[18,12,13,1,5,1,1],[18,13,14,1,6,0,1],[18,14,14,1,5,0,2],[18,16,16,1,4,0,2],[18,16,17,3,5,2,3],[18,17,18,5,5,2,3],[18,18,19,3,5,4,4],[18,18,19,4,4,4,4],[18,18,19,4,4,8,5],[18,18,19,5,4,8,5],[18,18,19,6,4,8,5],[18,18,19,5,4,12,6],
     [18,19,19,7,4,12,6],[18,18,19,4,4,16,7],[18,18,19,4,3,32,7],[18,18,19,6,3,128,7],[18,19,19,6,3,128,8],[18,19,19,8,3,256,8],[18,19,19,6,3,128,9],[18,19,19,8,3,256,9],[18,19,19,10,3,512,9],[18,19,19,12,3,512,9],[18,19,19,13,3,999,9]],
    [[17,12,12,1,5,1,1],[17,12,13,1,6,0,1],[17,13,15,1,5,0,1],[17,15,16,2,5,0,2],[17,17,17,2,4,0,2],[17,16,17,3,4,2,3],[17,16,17,3,4,4,4],[17,16,17,3,4,8,5],[17,16,17,4,4,8,5],[17,16,17,5,4,8,5],[17,16,17,6,4,8,5],[17,17,17,5,4,8,6],
     [17,18,17,7,4,12,6],[17,18,17,3,4,12,7],[17,18,17,4,3,32,7],[17,18,17,6,3,256,7],[17,18,17,6,3,128,8],[17,18,17,8,3,256,8],[17,18,17,10,3,512,8],[17,18,17,5,3,256,9],[17,18,17,7,3,512,9],[17,18,17,9,3,512,9],[17,18,17,11,3,999,9]],
    [[14,12,13,1,5,1,1],[14,14,15,1,5,0,1],[14,14,15,1,4,0,1],[14,14,15,2,4,0,2],[14,14,14,4,4,2,3],[14,14,14,3,4,4,4],[14,14,14,4,4,8,5],[14,14,14,6,4,8,5],[14,14,14,8,4,8,5],[14,15,14,5,4,8,6],[14,15,14,9,4,8,6],[14,15,14,3,4,12,7],
     [14,15,14,4,3,24,7],[14,15,14,5,3,32,8],[14,15,15,6,3,64,8],[14,15,15,7,3,256,8],[14,15,15,5,3,48,9],[14,15,15,6,3,128,9],[14,15,15,7,3,256,9],[14,15,15,8,3,256,9],[14,15,15,8,3,512,9],[14,15,15,9,3,512,9],[14,15,15,10,3,999,9]]];
function hb(v){return 31-Math.clz32(v)}
function LLcode(l){return l>63?hb(l)+19:LL_Code[l]}
function MLcode(m){return m>127?hb(m)+36:ML_Code[m]}
/* 64-bit multiplications for the 5- to 8-byte hashes: the top 32 bits of the low 64 bits of a*b */
function mulHi(ahi,alo,bhi,blo){
  var a0=alo&0xffff,a1=alo>>>16,b0=blo&0xffff,b1=blo>>>16,mid=a0*b1+a1*b0,lo=a0*b0+(mid%65536)*65536;
  return (a1*b1+Math.floor(mid/65536)+Math.floor(lo/4294967296)+Math.imul(ahi,blo)+Math.imul(alo,bhi))>>>0;
}
function split64(b){return [Number(b>>32n),Number(b&0xFFFFFFFFn)]}
var P5=split64(889523592379n),P6=split64(227718039650203n),P7=split64(58295818150454627n),P8=split64(0xCF1BBCDCB7A56463n);
var W=null; /* the window's bytes: the whole input, with zeros after it */
function r32(p){return (W[p]|W[p+1]<<8|W[p+2]<<16|W[p+3]<<24)>>>0}
/* ZSTD_hashPtrSalted(): sHi:sLo is the salt (0 when unsalted) */
function hashP(p,h,mls,sHi,sLo){
  var lo=r32(p),hi,P;
  switch(mls){
    case 5:hi=(r32(p+4)<<24|lo>>>8)>>>0;lo=(lo<<24)>>>0;P=P5;break;
    case 6:hi=(r32(p+4)<<16|lo>>>16)>>>0;lo=(lo<<16)>>>0;P=P6;break;
    case 7:hi=(r32(p+4)<<8|lo>>>24)>>>0;lo=(lo<<8)>>>0;P=P7;break;
    case 8:hi=r32(p+4);P=P8;break;
    default:return ((Math.imul(lo,-1640531535)^sLo)>>>(32-h))>>>0;
  }
  return ((mulHi(hi,lo,P[0],P[1])^sHi)>>>(32-h))>>>0;
}
function hash3(p,h){return (Math.imul(r32(p)<<8,506832829)>>>(32-h))>>>0}
function count(a,b,lim){var s=a;while(a<lim&&W[a]===W[b]){a++;b++}return a-s}

/* ---------- histograms ---------- */
var histMax=0;
function histCount(cnt,maxSV,A,s,e){ /* HIST_count_simple: largest count; histMax the largest symbol present */
  for(var i=0;i<=maxSV;i++)cnt[i]=0;
  if(e<=s){histMax=0;return 0}
  for(i=s;i<e;i++)cnt[A[i]]++;
  while(!cnt[maxSV])maxSV--;histMax=maxSV;
  var l=0;for(i=0;i<=maxSV;i++)if(cnt[i]>l)l=cnt[i];return l;
}

/* ---------- FSE ---------- */
function minTableLog(srcSize,maxSV){var a=hb(srcSize)+1,b=hb(maxSV)+2;return a<b?a:b}
function optTableLogI(maxTableLog,srcSize,maxSV,minus){
  var maxBitsSrc=(hb(srcSize-1)-minus)>>>0,t=maxTableLog,minBits=minTableLog(srcSize,maxSV);
  if(t===0)t=11;if(maxBitsSrc<t)t=maxBitsSrc;if(minBits>t)t=minBits;if(t<5)t=5;if(t>12)t=12;return t;
}
function optTableLog(m,s,v){return optTableLogI(m,s,v,2)}
var RTB=[0,473195,504333,520860,550000,700000,750000,830000];
function normalizeM2(norm,tableLog,cnt,total,maxSV,lowProb){
  var NYA=-2,s,distributed=0,lowThreshold=Math.floor(total/2**tableLog),lowOne=Math.floor(total*3/2**(tableLog+1)),toDist;
  for(s=0;s<=maxSV;s++){
    if(cnt[s]===0){norm[s]=0;continue}
    if(cnt[s]<=lowThreshold){norm[s]=lowProb;distributed++;total-=cnt[s];continue}
    if(cnt[s]<=lowOne){norm[s]=1;distributed++;total-=cnt[s];continue}
    norm[s]=NYA;
  }
  toDist=(1<<tableLog)-distributed;
  if(toDist===0)return 0;
  if(Math.floor(total/toDist)>lowOne){
    lowOne=Math.floor(total*3/(toDist*2));
    for(s=0;s<=maxSV;s++)if(norm[s]===NYA&&cnt[s]<=lowOne){norm[s]=1;distributed++;total-=cnt[s]}
    toDist=(1<<tableLog)-distributed;
  }
  if(distributed===maxSV+1){var maxV=0,maxC=0;for(s=0;s<=maxSV;s++)if(cnt[s]>maxC){maxV=s;maxC=cnt[s]}norm[maxV]+=toDist;return 0}
  if(total===0){for(s=0;toDist>0;s=(s+1)%(maxSV+1))if(norm[s]>0){toDist--;norm[s]++}return 0}
  var vStepLog=BigInt(62-tableLog),mid=(1n<<(vStepLog-1n))-1n,rStep=(((1n<<vStepLog)*BigInt(toDist))+mid)/BigInt(total),tmp=mid;
  for(s=0;s<=maxSV;s++)if(norm[s]===NYA){
    var end=tmp+BigInt(cnt[s])*rStep,w=Number(end>>vStepLog)-Number(tmp>>vStepLog);
    if(w<1)return -1;norm[s]=w;tmp=end;
  }
  return 0;
}
function normalizeCount(norm,tableLog,cnt,total,maxSV,useLowProb){ /* FSE_normalizeCount: -1 on error */
  if(tableLog===0)tableLog=11;
  if(tableLog<5||tableLog>12||tableLog<minTableLog(total,maxSV))return -1;
  var lowProb=useLowProb?-1:1,scale=BigInt(62-tableLog),step=(1n<<62n)/BigInt(total),vStep=1n<<(scale-20n),still=1<<tableLog,largest=0,largestP=0,lowThreshold=Math.floor(total/2**tableLog),s;
  for(s=0;s<=maxSV;s++){
    if(cnt[s]===total)return 0;
    if(cnt[s]===0){norm[s]=0;continue}
    if(cnt[s]<=lowThreshold){norm[s]=lowProb;still--}
    else{
      var cs=BigInt(cnt[s])*step,proba=Number(cs>>scale);
      if(proba<8){var rtb=vStep*BigInt(RTB[proba]);if(cs-(BigInt(proba)<<scale)>rtb)proba++}
      if(proba>largestP){largestP=proba;largest=s}
      norm[s]=proba;still-=proba;
    }
  }
  if(-still>=(norm[largest]>>1)){if(normalizeM2(norm,tableLog,cnt,total,maxSV,lowProb)<0)return -1}
  else norm[largest]+=still;
  return tableLog;
}
function writeNCount(out,norm,maxSV,tableLog){ /* FSE_writeNCount: appends to out, returns the size or -1 */
  var start=out.length,tableSize=1<<tableLog,bs=0,bc=0,sym=0,alpha=maxSV+1,prev0=0,remaining=tableSize+1,threshold=tableSize,nbBits=tableLog+1;
  function put2(){out.push(bs&255,(bs>>>8)&255);bs=Math.floor(bs/65536)}
  bs+=(tableLog-5);bc+=4;
  while(sym<alpha&&remaining>1){
    if(prev0){
      var st=sym;while(sym<alpha&&!norm[sym])sym++;
      if(sym===alpha)break;
      while(sym>=st+24){st+=24;bs+=0xFFFF*2**bc;put2()}
      while(sym>=st+3){st+=3;bs+=3*2**bc;bc+=2}
      bs+=(sym-st)*2**bc;bc+=2;
      if(bc>16){put2();bc-=16}
    }
    var c=norm[sym++],max=(2*threshold-1)-remaining;
    remaining-=c<0?-c:c;c++;
    if(c>=threshold)c+=max;
    bs+=c*2**bc;bc+=nbBits;bc-=(c<max)?1:0;prev0=(c===1);
    if(remaining<1)return -1;
    while(remaining<threshold){nbBits--;threshold>>=1}
    if(bc>16){put2();bc-=16}
  }
  if(remaining!==1)return -1;
  out.push(bs&255,(bs>>>8)&255);out.length-=2-((bc+7)>>3);
  return out.length-start;
}
function buildCTable(norm,maxSV,tableLog){ /* FSE_buildCTable_wksp */
  var tableSize=1<<tableLog,mask=tableSize-1,step=(tableSize>>1)+(tableSize>>3)+3,cumul=new Int32Array(maxSV+2),ts=new Uint8Array(tableSize),high=tableSize-1,u,s;
  for(u=1;u<=maxSV+1;u++){if(norm[u-1]===-1){cumul[u]=cumul[u-1]+1;ts[high--]=u-1}else cumul[u]=cumul[u-1]+norm[u-1]}
  cumul[maxSV+1]=tableSize+1;
  var pos=0;
  for(s=0;s<=maxSV;s++)for(var k=0;k<norm[s];k++){ts[pos]=s;pos=(pos+step)&mask;while(pos>high)pos=(pos+step)&mask}
  var st=new Uint16Array(tableSize);for(u=0;u<tableSize;u++){s=ts[u];st[cumul[s]++]=tableSize+u}
  var dnb=new Int32Array(maxSV+1),dfs=new Int32Array(maxSV+1),total=0;
  for(s=0;s<=maxSV;s++){var n=norm[s];
    if(n===0)dnb[s]=((tableLog+1)<<16)-(1<<tableLog);
    else if(n===-1||n===1){dnb[s]=(tableLog<<16)-(1<<tableLog);dfs[s]=total-1;total++}
    else{var mbo=tableLog-hb(n-1),msp=n<<mbo;dnb[s]=(mbo<<16)-msp;dfs[s]=total-n;total+=n}}
  return {log:tableLog,maxSV:maxSV,st:st,dnb:dnb,dfs:dfs};
}
function rleCTable(sym){var dnb=new Int32Array(sym+1),dfs=new Int32Array(sym+1);return {log:0,maxSV:sym,st:new Uint16Array(2),dnb:dnb,dfs:dfs}}
function bitCost(ct,s){
  var tl=ct.log,d=ct.dnb[s],minNb=d>>16,th=(minNb+1)<<16,delta=th-(d+(1<<tl)),nd=(delta<<8)>>tl;
  return (minNb+1)*256-nd;
}
/* the bit stream: bits added low first, written out a byte at a time */
function BitW(){this.b=[];this.acc=0;this.n=0}
BitW.prototype.add=function(v,nb){
  if(nb>16){this.add(v&0xFFFF,16);v=Math.floor(v/65536);nb-=16}
  if(!nb)return;
  this.acc+=(v&((1<<nb)-1))*2**this.n;this.n+=nb;
  while(this.n>=8){this.b.push(this.acc&255);this.acc=Math.floor(this.acc/256);this.n-=8}
};
BitW.prototype.close=function(){this.add(1,1);if(this.n>0)this.b.push(this.acc&255);return this.b};
function fseInit(ct){return ct?{v:1<<ct.log,ct:ct}:null}
function fseInit2(ct,s){var d=ct.dnb[s],nb=(d+32768)>>16,v=(nb<<16)-d;return {v:ct.st[(v>>nb)+ct.dfs[s]],ct:ct}}
function fseEnc(bw,S,s){var ct=S.ct,nb=(S.v+ct.dnb[s])>>16;bw.add(S.v,nb);S.v=ct.st[(S.v>>nb)+ct.dfs[s]]}
function fseFlush(bw,S){bw.add(S.v,S.ct.log)}

/* ---------- Huffman (huf_compress.c) ---------- */
function hufSort(nc,nb,cnt,maxSV){ /* HUF_sort: node i is at i+1 in nc/nb, symbols in nb */
  var rb=new Int32Array(192),rc=new Int32Array(192),n;
  function idx(c){return c<166?c:hb(c)+158}
  for(n=0;n<=maxSV;n++)rb[idx(cnt[n])]++;
  for(n=191;n>0;n--){rb[n-1]+=rb[n];rc[n-1]=rb[n-1]}
  for(n=0;n<=maxSV;n++){var c=cnt[n],r=idx(c)+1,p=rc[r]++;nc[p+1]=c;nb[p+1]=n}
  for(n=166;n<191;n++){var sz=rc[n]-rb[n],st=rb[n];if(sz>1)qsort(nc,nb,st+1,0,sz-1)}
}
function qsort(nc,nb,o,low,high){
  function sw(a,b){var t=nc[o+a];nc[o+a]=nc[o+b];nc[o+b]=t;t=nb[o+a];nb[o+a]=nb[o+b];nb[o+b]=t}
  if(high-low<8){ /* insertion sort, descending */
    for(var i=low+1;i<=high;i++){var kc=nc[o+i],kb=nb[o+i],j=i-1;while(j>=low&&nc[o+j]<kc){nc[o+j+1]=nc[o+j];nb[o+j+1]=nb[o+j];j--}nc[o+j+1]=kc;nb[o+j+1]=kb}
    return;
  }
  while(low<high){
    var pv=nc[o+high],ii=low-1;for(var jj=low;jj<high;jj++)if(nc[o+jj]>pv){ii++;sw(ii,jj)}sw(ii+1,high);var id=ii+1;
    if(id-low<high-id){qsort(nc,nb,o,low,id-1);low=id+1}else{qsort(nc,nb,o,id+1,high);high=id-1}
  }
}
function hufBuild(cnt,maxSV,maxNbBits){ /* HUF_buildCTable_wksp: the table, and its depth in .log */
  if(maxNbBits===0)maxNbBits=11;
  var N=513,nc=new Float64Array(N),by=new Int32Array(N),par=new Int32Array(N),bits=new Int32Array(N),n;
  hufSort(nc,by,cnt,maxSV);
  /* HUF_buildTree: huffNode[i] is index i+1 */
  var nonNull=maxSV;while(nc[nonNull+1]===0)nonNull--;
  var lowS=nonNull,nodeNb=256,nodeRoot=nodeNb+lowS-1,lowN=nodeNb;
  nc[nodeNb+1]=nc[lowS+1]+nc[lowS];par[lowS+1]=par[lowS]=nodeNb;nodeNb++;lowS-=2;
  for(n=nodeNb;n<=nodeRoot;n++)nc[n+1]=1<<30;
  nc[0]=2**31;
  while(nodeNb<=nodeRoot){
    var n1=(nc[lowS+1]<nc[lowN+1])?lowS--:lowN++,n2=(nc[lowS+1]<nc[lowN+1])?lowS--:lowN++;
    nc[nodeNb+1]=nc[n1+1]+nc[n2+1];par[n1+1]=par[n2+1]=nodeNb;nodeNb++;
  }
  bits[nodeRoot+1]=0;
  for(n=nodeRoot-1;n>=256;n--)bits[n+1]=bits[par[n+1]+1]+1;
  for(n=0;n<=nonNull;n++)bits[n+1]=bits[par[n+1]+1]+1;
  maxNbBits=setMaxHeight(nc,bits,nonNull,maxNbBits);
  if(maxNbBits>12)return null;
  /* HUF_buildCTableFromTree */
  var nbPer=new Uint16Array(13),valPer=new Uint16Array(13),ct={nb:new Uint8Array(256),val:new Uint16Array(256),log:maxNbBits,maxSV:maxSV};
  for(n=0;n<=nonNull;n++)nbPer[bits[n+1]]++;
  var min=0;for(n=maxNbBits;n>0;n--){valPer[n]=min;min+=nbPer[n];min>>=1}
  for(n=0;n<=maxSV;n++)ct.nb[by[n+1]]=bits[n+1];
  for(n=0;n<=maxSV;n++){var b=ct.nb[n];if(b)ct.val[n]=valPer[b]++;else valPer[0]++}
  return ct;
}
function setMaxHeight(nc,bits,lastNonNull,target){
  var largest=bits[lastNonNull+1];
  if(largest<=target)return largest;
  var totalCost=0,baseCost=1<<(largest-target),n=lastNonNull;
  while(bits[n+1]>target){totalCost+=baseCost-(1<<(largest-bits[n+1]));bits[n+1]=target;n--}
  while(bits[n+1]===target)--n;
  totalCost>>=(largest-target);
  var NOS=0xF0F0F0F0,rankLast=new Array(14).fill(NOS),cur=target,pos;
  for(pos=n;pos>=0;pos--){if(bits[pos+1]>=cur)continue;cur=bits[pos+1];rankLast[target-cur]=pos}
  while(totalCost>0){
    var nbd=hb(totalCost)+1;
    for(;nbd>1;nbd--){var hp=rankLast[nbd],lp=rankLast[nbd-1];if(hp===NOS)continue;if(lp===NOS)break;if(nc[hp+1]<=2*nc[lp+1])break}
    while(nbd<=12&&rankLast[nbd]===NOS)nbd++;
    totalCost-=1<<(nbd-1);
    bits[rankLast[nbd]+1]++;
    if(rankLast[nbd-1]===NOS)rankLast[nbd-1]=rankLast[nbd];
    if(rankLast[nbd]===0)rankLast[nbd]=NOS;
    else{rankLast[nbd]--;if(bits[rankLast[nbd]+1]!==target-nbd)rankLast[nbd]=NOS}
  }
  while(totalCost<0){
    if(rankLast[1]===NOS){while(bits[n+1]===target)n--;bits[n+2]--;rankLast[1]=n+1;totalCost++;continue}
    bits[rankLast[1]+2]--;rankLast[1]++;totalCost++;
  }
  return target;
}
function fseCompress(A,ct){ /* FSE_compress_usingCTable: 0 when too small */
  var n=A.length;if(n<=2)return null;
  var bw=new BitW(),i=n,S1,S2;
  if(n&1){S1=fseInit2(ct,A[--i]);S2=fseInit2(ct,A[--i]);fseEnc(bw,S1,A[--i])}
  else{S2=fseInit2(ct,A[--i]);S1=fseInit2(ct,A[--i])}
  var t=0;while(i>0){fseEnc(bw,t?S1:S2,A[--i]);t^=1}
  fseFlush(bw,S2);fseFlush(bw,S1);
  return bw.close();
}
function hufCompressWeights(wt){ /* HUF_compressWeights: bytes, or 0 / 1 */
  var n=wt.length;if(n<=1)return 0;
  var cnt=new Uint32Array(13),mc=histCount(cnt,12,wt,0,n),maxSV=histMax;
  if(mc===n)return 1;if(mc===1)return 0;
  var tl=optTableLog(6,n,maxSV),norm=new Int16Array(13);
  if(normalizeCount(norm,tl,cnt,n,maxSV,0)<0)return -1;
  var out=[];if(writeNCount(out,norm,maxSV,tl)<0)return -1;
  var c=fseCompress(wt,buildCTable(norm,maxSV,tl));if(!c)return 0;
  return out.concat(c);
}
function hufWriteCTable(ct,maxSV,huffLog){ /* HUF_writeCTable_wksp: bytes, or null */
  var b2w=[0],n,wt=new Uint8Array(maxSV);
  for(n=1;n<huffLog+1;n++)b2w[n]=huffLog+1-n;
  for(n=0;n<maxSV;n++)wt[n]=b2w[ct.nb[n]];
  var h=hufCompressWeights(wt);
  if(h===-1)return null;
  if(h!==0&&h!==1&&h.length>1&&h.length<(maxSV>>1))return [h.length].concat(h);
  if(maxSV>128)return null;
  var o=[128+(maxSV-1)];for(n=0;n<maxSV;n+=2)o.push((wt[n]<<4)+(n+1<maxSV?wt[n+1]:0));
  return o;
}
function hufEstimate(ct,cnt,maxSV){var b=0;for(var s=0;s<=maxSV;s++)b+=ct.nb[s]*cnt[s];return Math.floor(b/8)}
function hufValidate(ct,cnt,maxSV){if(ct.maxSV<maxSV)return false;for(var s=0;s<=maxSV;s++)if(cnt[s]&&!ct.nb[s])return false;return true}
function hufOptLog(maxLog,srcSize,maxSV,cnt,optDepth){
  if(!optDepth)return optTableLogI(maxLog,srcSize,maxSV,1);
  var card=0;for(var i=0;i<=maxSV;i++)if(cnt[i])card++;
  var minLog=hb(card)+1,optSize=Infinity,optLog=maxLog;
  for(var g=minLog;g<=maxLog;g++){
    var ct=hufBuild(cnt,maxSV,g);if(!ct)continue;
    if(ct.log<g&&g>minLog)break;
    var h=hufWriteCTable(ct,maxSV,ct.log);if(!h)continue;
    var ns=hufEstimate(ct,cnt,maxSV)+h.length;
    if(ns>optSize+1)break;
    if(ns<optSize){optSize=ns;optLog=g}
  }
  return optLog;
}
function huf1X(A,s,e,ct){var bw=new BitW();for(var i=e-1;i>=s;i--)bw.add(ct.val[A[i]],ct.nb[A[i]]);return bw.close()}
function huf4X(A,s,e,ct){
  var n=e-s;if(n<12)return null;
  var seg=Math.floor((n+3)/4),o=[0,0,0,0,0,0];
  for(var k=0;k<4;k++){var a=s+k*seg,b=k<3?a+seg:e,c=huf1X(A,a,b,ct);if(c.length===0||c.length>65535)return null;if(k<3){o[2*k]=c.length&255;o[2*k+1]=c.length>>8}for(var j=0;j<c.length;j++)o.push(c[j])}
  return o;
}
var REP_NONE=0,REP_CHECK=1,REP_VALID=2,litOff=false;
/* HUF_compress_internal: {out: bytes (with the table), or null for raw, or 'rle'}; R.repeat updated; R.ct the table to keep */
function hufCompress(A,s,e,four,R,flags){
  var n=e-s,cnt=new Uint32Array(256),maxSV=255;
  function usingCT(ct,head){var c=four?huf4X(A,s,e,ct):huf1X(A,s,e,ct);if(!c||!c.length)return null;var tot=head.length+c.length;if(tot>=n-1)return null;return head.concat(c)}
  if(!n)return null;
  if(flags.preferRepeat&&R.repeat===REP_VALID)return usingCT(R.old,[]);
  if(flags.suspect&&n>=40960){
    var c1=new Uint32Array(256),l1=histCount(c1,255,A,s,s+4096),l2=histCount(c1,255,A,e-4096,e);
    if(l1+l2<=((2*4096)>>7)+4)return null;
  }
  var largest=histCount(cnt,255,A,s,e);maxSV=histMax;
  if(largest===n)return 'rle';
  if(largest<=(n>>7)+4)return null;
  if(R.repeat===REP_CHECK&&!hufValidate(R.old,cnt,maxSV))R.repeat=REP_NONE;
  if(flags.preferRepeat&&R.repeat!==REP_NONE)return usingCT(R.old,[]);
  var log=hufOptLog(11,n,maxSV,cnt,flags.optDepth),ct=hufBuild(cnt,maxSV,log);
  if(!ct)return -1;
  var h=hufWriteCTable(ct,maxSV,ct.log);if(!h)return -1;
  if(R.repeat!==REP_NONE){
    var oldS=hufEstimate(R.old,cnt,maxSV),newS=hufEstimate(ct,cnt,maxSV);
    if(oldS<=h.length+newS||h.length+12>=n)return usingCT(R.old,[]);
  }
  if(h.length+12>=n)return null;
  R.repeat=REP_NONE;R.newCT=ct;
  return usingCT(ct,h);
}

/* ---------- literals (zstd_compress_literals.c) ---------- */
function minGain(n,strat){var ml=strat>=8?strat-1:6;return (n>>>ml)+2}
function rawLits(out,A,s,n){
  if(n<=31)out.push(n<<3);else if(n<=4095)out.push((1<<2)+((n<<4)&255),n>>4);else out.push((3<<2)+((n<<4)&255),(n>>4)&255,n>>12);
  for(var i=0;i<n;i++)out.push(A[s+i]);
}
function rleLits(out,b,n){
  if(n<=31)out.push(1+(n<<3));else if(n<=4095)out.push(1+(1<<2)+((n<<4)&255),n>>4);else out.push(1+(3<<2)+((n<<4)&255),(n>>4)&255,n>>12);
  out.push(b);
}
function compressLiterals(out,A,s,n,prev,next,strat,suspect){
  var lhSize=3+(n>=1024?1:0)+(n>=16384?1:0),single=n<256,hType=2;
  next.ct=prev.ct;next.repeat=prev.repeat;
  if(litOff){rawLits(out,A,s,n);return} /* the negative levels keep their literals as they are */
  var minLit=prev.repeat===REP_VALID?6:(8<<Math.min(9-strat,3));
  if(n<minLit){rawLits(out,A,s,n);return}
  var R={repeat:prev.repeat,old:prev.ct,newCT:null};
  if(R.repeat===REP_VALID&&lhSize===3)single=true;
  var flags={preferRepeat:strat<4&&n<=1024,optDepth:strat>=8,suspect:suspect};
  var c=hufCompress(A,s,s+n,!single,R,flags);
  if(R.repeat!==REP_NONE&&c!=='rle')hType=3;
  var clen=c==='rle'?1:c&&c!==-1?c.length:0;
  if(!clen||clen>=n-minGain(n,strat)){next.ct=prev.ct;next.repeat=prev.repeat;rawLits(out,A,s,n);return}
  if(clen===1){var same=true;for(var i=1;i<n;i++)if(A[s+i]!==A[s])same=false;if(n>=8||same){next.ct=prev.ct;next.repeat=prev.repeat;rleLits(out,A[s],n);return}}
  if(hType===2){next.ct=R.newCT;next.repeat=REP_CHECK}
  var cl=c.length,lhc;
  if(lhSize===3){lhc=hType+((single?0:1)<<2)+(n<<4)+cl*16384;out.push(lhc&255,(lhc>>>8)&255,Math.floor(lhc/65536)&255)}
  else if(lhSize===4){lhc=hType+(2<<2)+(n<<4)+cl*262144;out.push(lhc&255,(lhc>>>8)&255,Math.floor(lhc/65536)&255,Math.floor(lhc/16777216)&255)}
  else{lhc=hType+(3<<2)+(n<<4)+cl*4194304;out.push(lhc&255,Math.floor(lhc/256)&255,Math.floor(lhc/65536)&255,Math.floor(lhc/16777216)&255,(cl>>10)&255)}
  for(i=0;i<cl;i++)out.push(c[i]);
}

/* ---------- sequences (zstd_compress_sequences.c) ---------- */
function entropyCost(cnt,max,total){var c=0;for(var s=0;s<=max;s++){var nm=Math.floor(256*cnt[s]/total);if(cnt[s]&&!nm)nm=1;c+=cnt[s]*kInvLog[nm]}return Math.floor(c/256)}
function crossEntropyCost(norm,accLog,cnt,max){var sh=8-accLog,c=0;for(var s=0;s<=max;s++){var na=norm[s]!==-1?norm[s]:1;c+=cnt[s]*kInvLog[na<<sh]}return Math.floor(c/256)}
function fseBitCost(ct,cnt,max){
  if(!ct||ct.maxSV<max)return Infinity;
  var c=0,bad=(ct.log+1)<<8;
  for(var s=0;s<=max;s++){if(!cnt[s])continue;var b=bitCost(ct,s);if(b>=bad)return Infinity;c+=cnt[s]*b}
  return Math.floor(c/256);
}
function nCountCost(cnt,max,nbSeq,fseLog){
  var tl=optTableLog(fseLog,nbSeq,max),norm=new Int16Array(max+1);
  if(normalizeCount(norm,tl,cnt,nbSeq,max,nbSeq>=2048)<0)return Infinity;
  var r=writeNCount([],norm,max,tl);return r<0?Infinity:r;
}
/* ZSTD_selectEncodingType: 0 basic, 1 rle, 2 compressed, 3 repeat; T.repeat is updated */
function selectType(T,cnt,max,mostFreq,nbSeq,fseLog,prevCT,dNorm,dLog,dAllowed,strat){
  if(mostFreq===nbSeq){T.repeat=REP_NONE;if(dAllowed&&nbSeq<=2)return 0;return 1}
  if(strat<4){
    if(dAllowed){
      var mult=10-strat,dynMin=((1<<dLog)*mult)>>3;
      if(T.repeat===REP_VALID&&nbSeq<1000)return 3;
      if(nbSeq<dynMin||mostFreq<(nbSeq>>(dLog-1))){T.repeat=REP_NONE;return 0}
    }
  }else{
    var basic=dAllowed?crossEntropyCost(dNorm,dLog,cnt,max):Infinity,rep=T.repeat!==REP_NONE?fseBitCost(prevCT,cnt,max):Infinity,
      comp=nCountCost(cnt,max,nbSeq,fseLog)*8+entropyCost(cnt,max,nbSeq);
    if(basic<=rep&&basic<=comp){T.repeat=REP_NONE;return 0}
    if(rep<=comp)return 3;
  }
  T.repeat=REP_CHECK;return 2;
}
/* ZSTD_buildCTable: the table into T.ct, the header bytes onto out */
function buildSeqCTable(out,T,fseLog,type,cnt,max,codes,cs,nbSeq,dNorm,dLog,dMax,prevCT){
  if(type===1){T.ct=rleCTable(max);out.push(codes[cs]);return 1}
  if(type===3){T.ct=prevCT;return 0}
  if(type===0){T.ct=buildCTable(dNorm,dMax,dLog);return 0}
  var nb1=nbSeq,tl=optTableLog(fseLog,nbSeq,max),last=codes[cs+nbSeq-1];
  if(cnt[last]>1){cnt[last]--;nb1--}
  var norm=new Int16Array(max+1);
  if(normalizeCount(norm,tl,cnt,nb1,max,nb1>=2048)<0)return -1;
  var r=writeNCount(out,norm,max,tl);if(r<0)return -1;
  T.ct=buildCTable(norm,max,tl);return r;
}
function histCodes(cnt,max,codes,s,n){return histCount(cnt,max,codes,s,s+n)}

/* ---------- the sequence store ---------- */
function SeqStore(cap){
  this.lit=new Uint8Array(BLOCKSIZE_MAX+32);this.nLit=0;
  this.ll=new Int32Array(cap);this.ml=new Int32Array(cap);this.of=new Int32Array(cap);this.n=0;
  this.llC=new Uint8Array(cap);this.mlC=new Uint8Array(cap);this.ofC=new Uint8Array(cap);
}
SeqStore.prototype.reset=function(){this.nLit=0;this.n=0};
SeqStore.prototype.store=function(litLen,litPos,offBase,mLen){
  for(var i=0;i<litLen;i++)this.lit[this.nLit+i]=W[litPos+i];
  this.nLit+=litLen;
  this.ll[this.n]=litLen;this.ml[this.n]=mLen-3;this.of[this.n]=offBase;this.n++;
};
function seqToCodes(ss,s,e){for(var u=s;u<e;u++){ss.llC[u]=LLcode(ss.ll[u]);ss.ofC[u]=hb(ss.of[u]);ss.mlC[u]=MLcode(ss.ml[u])}}
/* a chunk of the store: sequences s..e, literals ls..le */
function Chunk(s,e,ls,le){this.s=s;this.e=e;this.ls=ls;this.le=le}
function updateRep(rep,offBase,ll0){
  if(offBase>3){rep[2]=rep[1];rep[1]=rep[0];rep[0]=offBase-3}
  else{var rc=offBase-1+ll0;if(rc>0){var cur=rc===3?rep[0]-1:rep[rc];rep[2]=rc>=2?rep[1]:rep[2];rep[1]=rep[0];rep[0]=cur}}
}

/* ZSTD_buildSequencesStatistics: types and tables; header bytes onto out */
function seqStats(out,ss,ch,prevF,nextF,strat){
  var nbSeq=ch.e-ch.s,cnt=new Uint32Array(64),st={ll:0,of:0,ml:0,lastCount:0},mf,max,r;
  seqToCodes(ss,ch.s,ch.e);
  mf=histCodes(cnt,MaxLL,ss.llC,ch.s,nbSeq);max=histMax;
  nextF.ll.repeat=prevF.ll.repeat;
  st.ll=selectType(nextF.ll,cnt,max,mf,nbSeq,LLFSELog,prevF.ll.ct,LL_norm,6,true,strat);
  r=buildSeqCTable(out,nextF.ll,LLFSELog,st.ll,cnt,max,ss.llC,ch.s,nbSeq,LL_norm,6,MaxLL,prevF.ll.ct);if(r<0)return null;if(st.ll===2)st.lastCount=r;
  mf=histCodes(cnt,MaxOff,ss.ofC,ch.s,nbSeq);max=histMax;
  nextF.of.repeat=prevF.of.repeat;
  var dA=max<=DefaultMaxOff;
  st.of=selectType(nextF.of,cnt,max,mf,nbSeq,OffFSELog,prevF.of.ct,OF_norm,5,dA,strat);
  r=buildSeqCTable(out,nextF.of,OffFSELog,st.of,cnt,max,ss.ofC,ch.s,nbSeq,OF_norm,5,DefaultMaxOff,prevF.of.ct);if(r<0)return null;if(st.of===2)st.lastCount=r;
  mf=histCodes(cnt,MaxML,ss.mlC,ch.s,nbSeq);max=histMax;
  nextF.ml.repeat=prevF.ml.repeat;
  st.ml=selectType(nextF.ml,cnt,max,mf,nbSeq,MLFSELog,prevF.ml.ct,ML_norm,6,true,strat);
  r=buildSeqCTable(out,nextF.ml,MLFSELog,st.ml,cnt,max,ss.mlC,ch.s,nbSeq,ML_norm,6,MaxML,prevF.ml.ct);if(r<0)return null;if(st.ml===2)st.lastCount=r;
  return st;
}
function encodeSeqs(ss,ch,F){
  var bw=new BitW(),s=ch.s,n=ch.e-ch.s,L=n-1+s;
  var SM=fseInit2(F.ml.ct,ss.mlC[L]),SO=fseInit2(F.of.ct,ss.ofC[L]),SL=fseInit2(F.ll.ct,ss.llC[L]);
  bw.add(ss.ll[L],LL_bits[ss.llC[L]]);bw.add(ss.ml[L],ML_bits[ss.mlC[L]]);bw.add(ss.of[L],ss.ofC[L]);
  for(var i=L-1;i>=s;i--){
    fseEnc(bw,SO,ss.ofC[i]);fseEnc(bw,SM,ss.mlC[i]);fseEnc(bw,SL,ss.llC[i]);
    bw.add(ss.ll[i],LL_bits[ss.llC[i]]);bw.add(ss.ml[i],ML_bits[ss.mlC[i]]);bw.add(ss.of[i],ss.ofC[i]);
  }
  fseFlush(bw,SM);fseFlush(bw,SO);fseFlush(bw,SL);
  return bw.close();
}
function copyEntropy(E){return {huf:{ct:E.huf.ct,repeat:E.huf.repeat},fse:{ll:{ct:E.fse.ll.ct,repeat:E.fse.ll.repeat},of:{ct:E.fse.of.ct,repeat:E.fse.of.repeat},ml:{ct:E.fse.ml.ct,repeat:E.fse.ml.repeat}},rep:E.rep.slice()}}
/* ZSTD_entropyCompressSeqStore: the block's content, or 0 when it would not be smaller */
function entropyCompress(ss,ch,prev,next,strat,blockSize){
  var out=[],nbSeq=ch.e-ch.s,litSize=ch.le-ch.ls;
  var suspect=nbSeq===0||Math.floor(litSize/nbSeq)>=20;
  compressLiterals(out,ss.lit,ch.ls,litSize,prev.huf,next.huf,strat,suspect);
  if(nbSeq<128)out.push(nbSeq);else if(nbSeq<0x7F00)out.push((nbSeq>>8)+0x80,nbSeq&255);else out.push(255,(nbSeq-0x7F00)&255,(nbSeq-0x7F00)>>8);
  if(nbSeq===0){next.fse={ll:{ct:prev.fse.ll.ct,repeat:prev.fse.ll.repeat},of:{ct:prev.fse.of.ct,repeat:prev.fse.of.repeat},ml:{ct:prev.fse.ml.ct,repeat:prev.fse.ml.repeat}}}
  else{
    var hp=out.length;out.push(0);
    var st=seqStats(out,ss,ch,prev.fse,next.fse,strat);if(!st)return -1;
    out[hp]=(st.ll<<6)+(st.of<<4)+(st.ml<<2);
    var bs=encodeSeqs(ss,ch,next.fse);
    if(st.lastCount&&st.lastCount+bs.length<4)return 0;
    for(var i=0;i<bs.length;i++)out.push(bs[i]);
  }
  if(out.length>=blockSize-minGain(blockSize,strat))return 0;
  return out;
}

/* ---------- the match state ---------- */
function MatchState(cp,rowMF){
  this.cp=cp;this.base=-2;this.dictLimit=2;this.lowLimit=2;this.nextToUpdate=2;
  this.ht=new Uint32Array(1<<cp.hashLog);
  var s=cp.strategy;
  if(s!==1&&!rowMF)this.ct=new Uint32Array(1<<cp.chainLog);
  if(rowMF){this.tag=new Uint8Array(1<<cp.hashLog);this.rowLog=Math.max(4,Math.min(cp.searchLog,6));this.rowHashLog=cp.hashLog-this.rowLog;this.cache=new Uint32Array(8);
    /* ZSTD_advanceHashSalt() on a new context: bitmix(0,8) ^ bitmix(0,4) */
    var bm=function(v,len){var M=(1n<<64n)-1n,K=0x9FB21C651E98DF25n;v^=((v>>49n)|(v<<15n))&M^((v>>24n)|(v<<40n))&M;v=(v*K)&M;v^=(v>>35n)+len;v=(v*K)&M;return v^(v>>28n)},salt=bm(0n,8n)^bm(0n,4n);
    this.saltHi=Number(salt>>32n)>>>0;this.saltLo=Number(salt&0xFFFFFFFFn)>>>0;this.lazySkipping=0;}
  if(s>=7){
    this.hashLog3=cp.minMatch===3?Math.min(17,cp.windowLog):0;if(this.hashLog3)this.ht3=new Uint32Array(1<<this.hashLog3);
    this.litFreq=new Uint32Array(256);this.llFreq=new Uint32Array(MaxLL+1);this.mlFreq=new Uint32Array(MaxML+1);this.ofFreq=new Uint32Array(MaxOff+1);
    this.litSum=0;this.llSum=0;this.mlSum=0;this.ofSum=0;this.priceType=0;
    var N=4096+3;this.oPrice=new Float64Array(N);this.oOff=new Int32Array(N);this.oMl=new Int32Array(N);this.oLl=new Int32Array(N);this.oR0=new Int32Array(N);this.oR1=new Int32Array(N);this.oR2=new Int32Array(N);
    this.mOff=new Int32Array(N);this.mLen=new Int32Array(N);
  }
}
function lowestPrefix(ms,curr){var md=2**ms.cp.windowLog,lv=ms.dictLimit;return (curr-lv>md)?curr-md:lv}
function lowestMatch(ms,curr){var md=2**ms.cp.windowLog,lv=ms.lowLimit;return (curr-lv>md)?curr-md:lv}

/* ZSTD_compressBlock_fast (no dictionary) */
function blockFast(ms,ss,rep,istart,srcSize){
  var cp=ms.cp,ht=ms.ht,hlog=cp.hashLog,mls=cp.minMatch<4||cp.minMatch>7?(cp.minMatch>7?7:4):cp.minMatch,
    stepSize=cp.targetLength+(cp.targetLength?0:1)+1,base=ms.base,endIndex=istart-base+srcSize,
    prefixStartIndex=lowestPrefix(ms,endIndex),prefixStart=base+prefixStartIndex,iend=istart+srcSize,ilimit=iend-8,
    anchor=istart,ip0=istart,ip1,ip2,ip3,cur0=0,r1=rep[0],r2=rep[1],sv1=0,sv2=0,h0,h1,mIdx,off,m0,mLen,step,nextStep,kInc=128;
  function H(p){return hashP(p,hlog,mls,0,0)}
  function found(p,idx){return idx>=prefixStartIndex&&r32(p)===r32(base+idx)}
  ip0+=(ip0===prefixStart)?1:0;
  {var c=ip0-base,wl=lowestPrefix(ms,c),maxRep=c-wl;if(r2>maxRep){sv2=r2;r2=0}if(r1>maxRep){sv1=r1;r1=0}}
  for(;;){
    step=stepSize;nextStep=ip0+kInc;ip1=ip0+1;ip2=ip0+step;ip3=ip2+1;
    if(ip3>=ilimit)break;
    h0=H(ip0);h1=H(ip1);mIdx=ht[h0];
    var f=0;
    do{
      var rval=r32(ip2-r1);cur0=ip0-base;ht[h0]=cur0;
      if(r32(ip2)===rval&&r1>0){ip0=ip2;m0=ip0-r1;mLen=W[ip0-1]===W[m0-1]?1:0;ip0-=mLen;m0-=mLen;off=1;mLen+=4;ht[h1]=ip1-base;f=1;break}
      if(found(ip0,mIdx)){ht[h1]=ip1-base;f=2;break}
      mIdx=ht[h1];h0=h1;h1=H(ip2);ip0=ip1;ip1=ip2;ip2=ip3;
      cur0=ip0-base;ht[h0]=cur0;
      if(found(ip0,mIdx)){if(step<=4)ht[h1]=ip1-base;f=2;break}
      mIdx=ht[h1];h0=h1;h1=H(ip2);ip0=ip1;ip1=ip2;ip2=ip0+step;ip3=ip1+step;
      if(ip2>=nextStep){step++;nextStep+=kInc}
    }while(ip3<ilimit);
    if(!f)break;
    if(f===2){m0=base+mIdx;r2=r1;r1=ip0-m0;off=r1+3;mLen=4;while(ip0>anchor&&m0>prefixStart&&W[ip0-1]===W[m0-1]){ip0--;m0--;mLen++}}
    mLen+=count(ip0+mLen,m0+mLen,iend);
    ss.store(ip0-anchor,anchor,off,mLen);
    ip0+=mLen;anchor=ip0;
    if(ip0<=ilimit){
      ht[H(base+cur0+2)]=cur0+2;ht[H(ip0-2)]=ip0-2-base;
      if(r2>0)while(ip0<=ilimit&&r32(ip0)===r32(ip0-r2)){
        var rl=count(ip0+4,ip0+4-r2,iend)+4,t=r2;r2=r1;r1=t;ht[H(ip0)]=ip0-base;ip0+=rl;ss.store(0,anchor,1,rl);anchor=ip0;
      }
    }
  }
  sv2=(sv1!==0&&r1!==0)?sv1:sv2;rep[0]=r1?r1:sv1;rep[1]=r2?r2:sv2;
  return iend-anchor;
}
/* ZSTD_compressBlock_doubleFast (no dictionary) */
function blockDfast(ms,ss,rep,istart,srcSize){
  var cp=ms.cp,hL=ms.ht,hBL=cp.hashLog,hS=ms.ct,hBS=cp.chainLog,mls=cp.minMatch<4||cp.minMatch>7?(cp.minMatch>7?7:4):cp.minMatch,
    base=ms.base,anchor=istart,endIndex=istart-base+srcSize,pLI=lowestPrefix(ms,endIndex),pL=base+pLI,iend=istart+srcSize,ilimit=iend-8,
    o1=rep[0],o2=rep[1],sv1=0,sv2=0,mLen,offset,curr=0,kInc=256,nextStep,step,hl0,hl1,idxl0,idxl1,ml0,ms0,ml1,ip=istart,ip1;
  function HL(p){return hashP(p,hBL,8,0,0)}function HS(p){return hashP(p,hBS,mls,0,0)}
  function r64eq(a,b){return r32(a)===r32(b)&&r32(a+4)===r32(b+4)}
  ip+=(ip-pL===0)?1:0;
  {var c=ip-base,wl=lowestPrefix(ms,c),maxRep=c-wl;if(o2>maxRep){sv2=o2;o2=0}if(o1>maxRep){sv1=o1;o1=0}}
  for(;;){
    step=1;nextStep=ip+kInc;ip1=ip+step;
    if(ip1>ilimit)break;
    hl0=HL(ip);idxl0=hL[hl0];ml0=base+idxl0;
    var how=0;
    do{
      var hs0=HS(ip),idxs0=hS[hs0];curr=ip-base;ms0=base+idxs0;hL[hl0]=hS[hs0]=curr;
      if(o1>0&&r32(ip+1-o1)===r32(ip+1)){mLen=count(ip+1+4,ip+1+4-o1,iend)+4;ip++;ss.store(ip-anchor,anchor,1,mLen);how=1;break}
      hl1=HL(ip1);
      if(idxl0>=pLI&&r64eq(ml0,ip)){mLen=count(ip+8,ml0+8,iend)+8;offset=ip-ml0;while(ip>anchor&&ml0>pL&&W[ip-1]===W[ml0-1]){ip--;ml0--;mLen++}how=2;break}
      idxl1=hL[hl1];ml1=base+idxl1;
      if(idxs0>=pLI&&r32(ms0)===r32(ip)){how=3;break}
      if(ip1>=nextStep){step++;nextStep+=kInc}
      ip=ip1;ip1+=step;hl0=hl1;idxl0=idxl1;ml0=ml1;
    }while(ip1<=ilimit);
    if(!how)break;
    if(how===3){
      mLen=count(ip+4,ms0+4,iend)+4;offset=ip-ms0;
      if(idxl1>pLI&&r64eq(ml1,ip1)){var l1=count(ip1+8,ml1+8,iend)+8;if(l1>mLen){ip=ip1;mLen=l1;offset=ip-ml1;ms0=ml1}}
      while(ip>anchor&&ms0>pL&&W[ip-1]===W[ms0-1]){ip--;ms0--;mLen++}
      how=2;
    }
    if(how===2){o2=o1;o1=offset;if(step<4)hL[hl1]=ip1-base;ss.store(ip-anchor,anchor,offset+3,mLen)}
    ip+=mLen;anchor=ip;
    if(ip<=ilimit){
      var ins=curr+2;hL[HL(base+ins)]=ins;hL[HL(ip-2)]=ip-2-base;hS[HS(base+ins)]=ins;hS[HS(ip-1)]=ip-1-base;
      while(ip<=ilimit&&o2>0&&r32(ip)===r32(ip-o2)){
        var rl=count(ip+4,ip+4-o2,iend)+4,t=o2;o2=o1;o1=t;hS[HS(ip)]=ip-base;hL[HL(ip)]=ip-base;ss.store(0,anchor,1,rl);ip+=rl;anchor=ip;
      }
    }
  }
  sv2=(sv1!==0&&o1!==0)?sv1:sv2;rep[0]=o1?o1:sv1;rep[1]=o2?o2:sv2;
  return iend-anchor;
}

/* ---------- lazy parsers: the row-hash and the binary-tree match finders (zstd_lazy.c) ---------- */
var gOff=0; /* the offBase a search found */
function rowHash(ms,p,mls){return hashP(p,ms.rowHashLog+8,mls,ms.saltHi,ms.saltLo)}
function rowNextIndex(tag,row,mask){var n=(tag[row]-1)&mask;if(n===0)n=mask;tag[row]=n;return n}
function rowFill(ms,mls,idx,iLimit){
  var base=ms.base,maxE=(base+idx)>iLimit?0:iLimit-(base+idx)+1,lim=idx+Math.min(8,maxE);
  for(;idx<lim;++idx)ms.cache[idx&7]=rowHash(ms,base+idx,mls);
}
function rowNextCached(ms,idx,mls){var nh=rowHash(ms,ms.base+idx+8,mls),h=ms.cache[idx&7];ms.cache[idx&7]=nh;return h}
function rowUpdImpl(ms,s,e,mls,useCache){
  var mask=(1<<ms.rowLog)-1;
  for(;s<e;++s){
    var h=useCache?rowNextCached(ms,s,mls):rowHash(ms,ms.base+s,mls),rel=(h>>>8)<<ms.rowLog,pos=rowNextIndex(ms.tag,rel,mask);
    ms.tag[rel+pos]=h&255;ms.ht[rel+pos]=s;
  }
}
function rowUpdate(ms,ip,mls){
  var idx=ms.nextToUpdate,target=ip-ms.base;
  if(target-idx>384){rowUpdImpl(ms,idx,idx+96,mls,1);idx=target-32;rowFill(ms,mls,idx,ip+1)}
  rowUpdImpl(ms,idx,target,mls,1);ms.nextToUpdate=target;
}
function rowFind(ms,ip,iLimit,mls){ /* ZSTD_RowFindBestMatch */
  var cp=ms.cp,base=ms.base,curr=ip-base,maxD=2**cp.windowLog,lowLimit=(curr-ms.lowLimit>maxD)?curr-maxD:ms.lowLimit,
    rowLog=ms.rowLog,rowE=1<<rowLog,mask=rowE-1,nbAtt=1<<Math.min(cp.searchLog,rowLog),ml=3,h;
  if(!ms.lazySkipping){rowUpdate(ms,ip,mls);h=rowNextCached(ms,curr,mls)}
  else{h=rowHash(ms,ip,mls);ms.nextToUpdate=curr}
  var rel=(h>>>8)<<rowLog,tag=h&255,tg=ms.tag,ht=ms.ht,head=tg[rel]&mask,buf=[];
  for(var k=0;k<rowE&&nbAtt>0;k++){
    var pos=(head+k)&mask;if(tg[rel+pos]!==tag)continue;
    if(pos===0)continue;
    var mi=ht[rel+pos];if(mi<lowLimit)break;
    buf.push(mi);--nbAtt;
  }
  var np=rowNextIndex(tg,rel,mask);tg[rel+np]=tag;ht[rel+np]=ms.nextToUpdate++;
  for(k=0;k<buf.length;k++){
    var m=base+buf[k],cm=0;
    if(r32(m+ml-3)===r32(ip+ml-3))cm=count(ip,m,iLimit);
    if(cm>ml){ml=cm;gOff=curr-buf[k]+3;if(ip+cm===iLimit)break}
  }
  return ml;
}
function dubtUpdate(ms,ip,mls){
  var cp=ms.cp,ht=ms.ht,hl=cp.hashLog,bt=ms.ct,btMask=(1<<(cp.chainLog-1))-1,base=ms.base,target=ip-base,idx=ms.nextToUpdate;
  for(;idx<target;idx++){var h=hashP(base+idx,hl,mls,0,0),mi=ht[h];ht[h]=idx;bt[2*(idx&btMask)]=mi;bt[2*(idx&btMask)+1]=1}
  ms.nextToUpdate=target;
}
function dubtInsert1(ms,curr,iend,nbCompares,btLow){
  var cp=ms.cp,bt=ms.ct,btMask=(1<<(cp.chainLog-1))-1,base=ms.base,ip=base+curr,cls=0,cll=0,
    sp=2*(curr&btMask),lp=sp+1,mi=bt[sp],DUMMY=-1,wv=ms.lowLimit,maxD=2**cp.windowLog,wl=(curr-wv>maxD)?curr-maxD:wv;
  for(;nbCompares&&mi>wl;--nbCompares){
    var np=2*(mi&btMask),mlen=Math.min(cls,cll),m=base+mi;
    mlen+=count(ip+mlen,m+mlen,iend);
    if(ip+mlen===iend)break;
    if(W[m+mlen]<W[ip+mlen]){if(sp>=0)bt[sp]=mi;cls=mlen;if(mi<=btLow){sp=DUMMY;break}sp=np+1;mi=bt[np+1]}
    else{if(lp>=0)bt[lp]=mi;cll=mlen;if(mi<=btLow){lp=DUMMY;break}lp=np;mi=bt[np]}
  }
  if(sp>=0)bt[sp]=0;if(lp>=0)bt[lp]=0;
}
function dubtFind(ms,ip,iend,mls){
  var cp=ms.cp,ht=ms.ht,hl=cp.hashLog,h=hashP(ip,hl,mls,0,0),mi=ht[h],base=ms.base,curr=ip-base,wl=lowestMatch(ms,curr),
    bt=ms.ct,btMask=(1<<(cp.chainLog-1))-1,btLow=(btMask>=curr)?0:curr-btMask,unsortLimit=Math.max(btLow,wl),
    nc=2*(mi&btMask),um=nc+1,nbCompares=1<<cp.searchLog,nbCand=nbCompares,prev=0;
  while(mi>unsortLimit&&bt[um]===1&&nbCand>1){bt[um]=prev;prev=mi;mi=bt[nc];nc=2*(mi&btMask);um=nc+1;nbCand--}
  if(mi>unsortLimit&&bt[um]===1){bt[nc]=bt[um]=0}
  mi=prev;
  while(mi){var nci=bt[2*(mi&btMask)+1];dubtInsert1(ms,mi,iend,nbCand,unsortLimit);mi=nci;nbCand++}
  var cls=0,cll=0,sp=2*(curr&btMask),lp=sp+1,mEnd=curr+9,best=0;
  mi=ht[h];ht[h]=curr;
  for(;nbCompares&&mi>wl;--nbCompares){
    var np=2*(mi&btMask),mlen=Math.min(cls,cll),m=base+mi;
    mlen+=count(ip+mlen,m+mlen,iend);
    if(mlen>best){
      if(mlen>mEnd-mi)mEnd=mi+mlen;
      if(4*(mlen-best)>(hb(curr-mi+1)-hb(gOff))){best=mlen;gOff=curr-mi+3}
      if(ip+mlen===iend)break;
    }
    if(W[m+mlen]<W[ip+mlen]){if(sp>=0)bt[sp]=mi;cls=mlen;if(mi<=btLow){sp=-1;break}sp=np+1;mi=bt[np+1]}
    else{if(lp>=0)bt[lp]=mi;cll=mlen;if(mi<=btLow){lp=-1;break}lp=np;mi=bt[np]}
  }
  if(sp>=0)bt[sp]=0;if(lp>=0)bt[lp]=0;
  ms.nextToUpdate=mEnd-8;
  return best;
}
function hcFind(ms,ip,iLimit,mls){ /* ZSTD_HcFindBestMatch */
  var cp=ms.cp,ct=ms.ct,chainSize=1<<cp.chainLog,cm=chainSize-1,base=ms.base,curr=ip-base,maxD=2**cp.windowLog,
    lowLimit=(curr-ms.lowLimit>maxD)?curr-maxD:ms.lowLimit,minChain=curr>chainSize?curr-chainSize:0,nbAtt=1<<cp.searchLog,ml=3,ht=ms.ht,hl=cp.hashLog,
    target=curr,idx=ms.nextToUpdate;
  while(idx<target){var h=hashP(base+idx,hl,mls,0,0);ct[idx&cm]=ht[h];ht[h]=idx;idx++;if(ms.lazySkipping)break}
  ms.nextToUpdate=target;
  var mi=ht[hashP(ip,hl,mls,0,0)];
  for(;mi>=lowLimit&&nbAtt>0;nbAtt--){
    var m=base+mi,cml=0;
    if(r32(m+ml-3)===r32(ip+ml-3))cml=count(ip,m,iLimit);
    if(cml>ml){ml=cml;gOff=curr-mi+3;if(ip+cml===iLimit)break}
    if(mi<=minChain)break;
    mi=ct[mi&cm];
  }
  return ml;
}
function btFind(ms,ip,iend,mls){if(ip<ms.base+ms.nextToUpdate)return 0;dubtUpdate(ms,ip,mls);return dubtFind(ms,ip,iend,mls)}
/* ZSTD_compressBlock_lazy_generic, no dictionary: depth 0 greedy, 1 lazy, 2 lazy2; row: the row-hash finder, else the tree */
function blockLazy(ms,ss,rep,istart,srcSize,depth,method){
  var row=method==='row';
  var ip=istart,anchor=istart,iend=istart+srcSize,ilimit=row?iend-16:iend-8,base=ms.base,pLI=ms.dictLimit,pL=base+pLI,
    mls=Math.max(4,Math.min(ms.cp.minMatch,6)),o1=rep[0],o2=rep[1],sv1=0,sv2=0;
  function search(p){gOff=999999999;return row?rowFind(ms,p,iend,mls):method==='hc'?hcFind(ms,p,iend,mls):btFind(ms,p,iend,mls)}
  ip+=(ip-pL===0)?1:0;
  {var c=ip-base,wl=lowestPrefix(ms,c),maxRep=c-wl;if(o2>maxRep){sv2=o2;o2=0}if(o1>maxRep){sv1=o1;o1=0}}
  ms.lazySkipping=0;if(row)rowFill(ms,mls,ms.nextToUpdate,ilimit);
  while(ip<ilimit){
    var mLen=0,offBase=1,start=ip+1;
    if(o1>0&&r32(ip+1-o1)===r32(ip+1)){mLen=count(ip+1+4,ip+1+4-o1,iend)+4;if(depth===0){store();continue}}
    {var ml2=search(ip);if(ml2>mLen){mLen=ml2;start=ip;offBase=gOff}}
    if(mLen<4){var step=((ip-anchor)>>8)+1;ip+=step;ms.lazySkipping=step>8?1:0;continue}
    if(depth>=1)while(ip<ilimit){
      ip++;
      if(offBase&&o1>0&&r32(ip)===r32(ip-o1)){var mr=count(ip+4,ip+4-o1,iend)+4,g2=mr*3,g1=mLen*3-hb(offBase)+1;if(mr>=4&&g2>g1){mLen=mr;offBase=1;start=ip}}
      {var m2=search(ip),gg2=m2*4-hb(gOff),gg1=mLen*4-hb(offBase)+4;if(m2>=4&&gg2>gg1){mLen=m2;offBase=gOff;start=ip;continue}}
      if(depth===2&&ip<ilimit){
        ip++;
        if(offBase&&o1>0&&r32(ip)===r32(ip-o1)){var mr2=count(ip+4,ip+4-o1,iend)+4,h2=mr2*4,h1=mLen*4-hb(offBase)+1;if(mr2>=4&&h2>h1){mLen=mr2;offBase=1;start=ip}}
        {var m3=search(ip),k2=m3*4-hb(gOff),k1=mLen*4-hb(offBase)+7;if(m3>=4&&k2>k1){mLen=m3;offBase=gOff;start=ip;continue}}
      }
      break;
    }
    if(offBase>3){
      var od=offBase-3;
      while(start>anchor&&start-od>pL&&W[start-1]===W[start-od-1]){start--;mLen++}
      o2=o1;o1=od;
    }
    store();
  }
  function store(){
    ss.store(start-anchor,anchor,offBase,mLen);anchor=ip=start+mLen;
    if(ms.lazySkipping){if(row)rowFill(ms,mls,ms.nextToUpdate,ilimit);ms.lazySkipping=0}
    while(ip<=ilimit&&o2>0&&r32(ip)===r32(ip-o2)){
      mLen=count(ip+4,ip+4-o2,iend)+4;offBase=o2;o2=o1;o1=offBase;ss.store(0,anchor,1,mLen);ip+=mLen;anchor=ip;
    }
  }
  sv2=(sv1!==0&&o1!==0)?sv1:sv2;rep[0]=o1?o1:sv1;rep[1]=o2?o2:sv2;
  return iend-anchor;
}

/* ---------- the optimal parser (zstd_opt.c), btultra2 ---------- */
function fracW(raw){var s=raw+1,h=hb(s);return h*256+Math.floor((s*256)/2**h)}
function bitW(s){return hb(s+1)*256}
function setBasePrices(ms,lvl){var W_=lvl?fracW:bitW;ms.litSumBP=W_(ms.litSum);ms.llSumBP=W_(ms.llSum);ms.mlSumBP=W_(ms.mlSum);ms.ofSumBP=W_(ms.ofSum)}
function downscale(t,last,shift,base1){var s,sum=0;for(s=0;s<=last;s++){var b=base1?1:(t[s]>0?1:0),ns=b+(t[s]>>>shift);sum+=ns;t[s]=ns}return sum}
function scaleStats(t,last,logT){var p=0;for(var i=0;i<=last;i++)p+=t[i];var f=p>>>logT;if(f<=1)return p;return downscale(t,last,hb(f),1)}
var BASE_LL=[4,2,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1],BASE_OF=[6,2,1,1,2,3,4,4,4,3,2,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1];
function rescaleFreqs(ms,src,srcSize,lvl){
  ms.priceType=0;
  if(ms.llSum===0){
    if(srcSize<=8)ms.priceType=1;
    histCount(ms.litFreq,255,W,src,src+srcSize);ms.litSum=downscale(ms.litFreq,255,8,0);
    for(var i=0;i<=MaxLL;i++)ms.llFreq[i]=BASE_LL[i];ms.llSum=BASE_LL.reduce(function(a,b){return a+b},0);
    for(i=0;i<=MaxML;i++)ms.mlFreq[i]=1;ms.mlSum=MaxML+1;
    for(i=0;i<=MaxOff;i++)ms.ofFreq[i]=BASE_OF[i];ms.ofSum=BASE_OF.reduce(function(a,b){return a+b},0);
  }else{
    ms.litSum=scaleStats(ms.litFreq,255,12);ms.llSum=scaleStats(ms.llFreq,MaxLL,11);ms.mlSum=scaleStats(ms.mlFreq,MaxML,11);ms.ofSum=scaleStats(ms.ofFreq,MaxOff,11);
  }
  setBasePrices(ms,lvl);
}
function litPrice(ms,p,lvl){
  if(ms.priceType===1)return 6*256;
  var lp=(lvl?fracW:bitW)(ms.litFreq[W[p]]),mx=ms.litSumBP-256;if(lp>mx)lp=mx;return ms.litSumBP-lp;
}
function llPrice(ms,ll,lvl){
  var W_=lvl?fracW:bitW;
  if(ms.priceType===1)return W_(ll);
  if(ll===BLOCKSIZE_MAX)return 256+llPrice(ms,BLOCKSIZE_MAX-1,lvl);
  var c=LLcode(ll);return LL_bits[c]*256+ms.llSumBP-W_(ms.llFreq[c]);
}
function matchPrice(ms,offBase,mlen,lvl){
  var W_=lvl?fracW:bitW,oc=hb(offBase),mlb=mlen-3;
  if(ms.priceType===1)return W_(mlb)+(16+oc)*256;
  var p=oc*256+(ms.ofSumBP-W_(ms.ofFreq[oc]));
  if(lvl<2&&oc>=20)p+=(oc-19)*2*256;
  var mc=MLcode(mlb);p+=ML_bits[mc]*256+(ms.mlSumBP-W_(ms.mlFreq[mc]));
  return p+51;
}
function updateStats(ms,ll,lit,offBase,mlen){
  for(var u=0;u<ll;u++)ms.litFreq[W[lit+u]]+=2;ms.litSum+=ll*2;
  ms.llFreq[LLcode(ll)]++;ms.llSum++;ms.ofFreq[hb(offBase)]++;ms.ofSum++;ms.mlFreq[MLcode(mlen-3)]++;ms.mlSum++;
}
function insertBt1(ms,ip,iend,target,mls){
  var cp=ms.cp,ht=ms.ht,h=hashP(ip,cp.hashLog,mls,0,0),bt=ms.ct,btMask=(1<<(cp.chainLog-1))-1,mi=ht[h],cls=0,cll=0,base=ms.base,
    curr=ip-base,btLow=btMask>=curr?0:curr-btMask,sp=2*(curr&btMask),lp=sp+1,wl=lowestMatch(ms,target),mEnd=curr+9,best=8,nbC=1<<cp.searchLog;
  ht[h]=curr;
  for(;nbC&&mi>=wl;--nbC){
    var np=2*(mi&btMask),mlen=Math.min(cls,cll),m=base+mi;
    mlen+=count(ip+mlen,m+mlen,iend);
    if(mlen>best){best=mlen;if(mlen>mEnd-mi)mEnd=mi+mlen}
    if(ip+mlen===iend)break;
    if(W[m+mlen]<W[ip+mlen]){if(sp>=0)bt[sp]=mi;cls=mlen;if(mi<=btLow){sp=-1;break}sp=np+1;mi=bt[np+1]}
    else{if(lp>=0)bt[lp]=mi;cll=mlen;if(mi<=btLow){lp=-1;break}lp=np;mi=bt[np]}
  }
  if(sp>=0)bt[sp]=0;if(lp>=0)bt[lp]=0;
  var pos=0;if(best>384)pos=Math.min(192,best-384);
  return Math.max(pos,mEnd-(curr+8));
}
function updateTree(ms,ip,iend,mls){var base=ms.base,target=ip-base,idx=ms.nextToUpdate;while(idx<target)idx+=insertBt1(ms,base+idx,iend,target,mls);ms.nextToUpdate=target}
var nextToUpdate3=0;
function getAllMatches(ms,ip,iLimit,rep,ll0,lengthToBeat,mls){
  if(ip<ms.base+ms.nextToUpdate)return 0;
  updateTree(ms,ip,iLimit,mls);
  var cp=ms.cp,suff=Math.min(cp.targetLength,4095),base=ms.base,curr=ip-base,minMatch=mls===3?3:4,ht=ms.ht,h=hashP(ip,cp.hashLog,mls,0,0),mi=ht[h],
    bt=ms.ct,btMask=(1<<(cp.chainLog-1))-1,cls=0,cll=0,dictLimit=ms.dictLimit,btLow=btMask>=curr?0:curr-btMask,wl=lowestMatch(ms,curr),mLow=wl?wl:1,
    sp=2*(curr&btMask),lp=sp+1,mEnd=curr+9,mnum=0,nbC=1<<cp.searchLog,best=lengthToBeat-1,MO=ms.mOff,ML=ms.mLen;
  var lastR=3+ll0;
  for(var rc=ll0;rc<lastR;rc++){
    var ro=rc===3?rep[0]-1:rep[rc],ri=curr-ro,rl=0;
    if(((ro-1)>>>0)<((curr-dictLimit)>>>0)){
      if(ri>=wl&&(minMatch===3?((r32(ip)^r32(ip-ro))&0xFFFFFF)===0:r32(ip)===r32(ip-ro)))rl=count(ip+minMatch,ip+minMatch-ro,iLimit)+minMatch;
    }
    if(rl>best){best=rl;MO[mnum]=rc-ll0+1;ML[mnum]=rl;mnum++;if(rl>suff||ip+rl===iLimit)return mnum}
  }
  if(mls===3&&best<3){
    var ht3=ms.ht3,hl3=ms.hashLog3,idx=nextToUpdate3,tg=curr,h3=hash3(ip,hl3);
    while(idx<tg){ht3[hash3(base+idx,hl3)]=idx;idx++}
    nextToUpdate3=tg;var mi3=ht3[h3];
    if(mi3>=mLow&&curr-mi3<(1<<18)){
      var ml3=count(ip,base+mi3,iLimit);
      if(ml3>=3){best=ml3;MO[0]=curr-mi3+3;ML[0]=ml3;mnum=1;if(ml3>suff||ip+ml3===iLimit){ms.nextToUpdate=curr+1;return 1}}
    }
  }
  ht[h]=curr;
  for(;nbC&&mi>=mLow;--nbC){
    var np=2*(mi&btMask),m=base+mi,mlen=Math.min(cls,cll);
    mlen+=count(ip+mlen,m+mlen,iLimit);
    if(mlen>best){
      if(mlen>mEnd-mi)mEnd=mi+mlen;
      best=mlen;MO[mnum]=curr-mi+3;ML[mnum]=mlen;mnum++;
      if(mlen>4096||ip+mlen===iLimit)break;
    }
    if(W[m+mlen]<W[ip+mlen]){if(sp>=0)bt[sp]=mi;cls=mlen;if(mi<=btLow){sp=-1;break}sp=np+1;mi=bt[np+1]}
    else{if(lp>=0)bt[lp]=mi;cll=mlen;if(mi<=btLow){lp=-1;break}lp=np;mi=bt[np]}
  }
  if(sp>=0)bt[sp]=0;if(lp>=0)bt[lp]=0;
  ms.nextToUpdate=mEnd-8;
  return mnum;
}
function blockOpt(ms,ss,rep,istart,srcSize,lvl){ /* ZSTD_compressBlock_opt_generic, no dictionary */
  var ip=istart,anchor=istart,iend=istart+srcSize,ilimit=iend-8,base=ms.base,pS=base+ms.dictLimit,cp=ms.cp,
    suff=Math.min(cp.targetLength,4095),minMatch=cp.minMatch===3?3:4,mls=Math.max(3,Math.min(cp.minMatch,6)),
    P=ms.oPrice,OF=ms.oOff,MLn=ms.oMl,LL=ms.oLl,R0=ms.oR0,R1=ms.oR1,R2=ms.oR2,MO=ms.mOff,MLt=ms.mLen,MAXP=1<<30,
    ls={price:0,off:0,mlen:0,litlen:0,r:[0,0,0]};
  nextToUpdate3=ms.nextToUpdate;
  var oL=ms.ldm?{seq:ms.ldm.seq,size:ms.ldm.size,pos:ms.ldm.pos,pis:ms.ldm.pis,st:0,en:0,off:0}:null;
  if(oL)ldmNext(oL,0,srcSize);
  rescaleFreqs(ms,istart,srcSize,lvl);
  ip+=(ip===pS)?1:0;
  function LLP(l){return llPrice(ms,l,lvl)}
  function cpy(d,s){P[d]=P[s];OF[d]=OF[s];MLn[d]=MLn[s];LL[d]=LL[s];R0[d]=R0[s];R1[d]=R1[s];R2[d]=R2[s]}
  var nr=[0,0,0];
  function newRep(prev,offBase,ll0){nr[0]=R0[prev];nr[1]=R1[prev];nr[2]=R2[prev];updateRep(nr,offBase,ll0);return nr}
  while(ip<ilimit){
    var cur,last=0;
    {
      var litlen=ip-anchor,ll0=litlen?0:1,nbM=getAllMatches(ms,ip,iend,rep,ll0,minMatch,mls);
      if(oL)nbM=ldmCandidate(oL,MO,MLt,nbM,ip-istart,iend-ip,minMatch);
      if(!nbM){ip++;continue}
      MLn[0]=0;LL[0]=litlen;P[0]=LLP(litlen);R0[0]=rep[0];R1[0]=rep[1];R2[0]=rep[2];
      var maxML=MLt[nbM-1],maxOB=MO[nbM-1];
      if(maxML>suff){ls.litlen=0;ls.mlen=maxML;ls.off=maxOB;cur=0;last=maxML}
      else{
        var pos;
        for(pos=1;pos<minMatch;pos++){P[pos]=MAXP;MLn[pos]=0;LL[pos]=litlen+pos}
        for(var mn=0;mn<nbM;mn++){var ob=MO[mn],end=MLt[mn];for(;pos<=end;pos++){var sp=P[0]+matchPrice(ms,ob,pos,lvl);MLn[pos]=pos;OF[pos]=ob;LL[pos]=0;P[pos]=sp+LLP(0)}}
        last=pos-1;P[pos]=MAXP;
        cur=-1;
      }
    }
    if(cur===-1){
      var shortcut=false;
      for(cur=1;cur<=last;cur++){
        var inr=ip+cur;
        {
          var ll=LL[cur-1]+1,price=P[cur-1]+litPrice(ms,ip+cur-1,lvl)+(LLP(ll)-LLP(ll-1));
          if(price<=P[cur]){
            var pmP=P[cur],pmOff=OF[cur],pmMl=MLn[cur],pmLl=LL[cur],pR0=R0[cur],pR1=R1[cur],pR2=R2[cur];
            cpy(cur,cur-1);LL[cur]=ll;P[cur]=price;
            if(lvl>=1&&pmLl===0&&(LLP(1)-LLP(0))<0&&ip+cur<iend){
              var w1=pmP+litPrice(ms,ip+cur,lvl)+(LLP(1)-LLP(0)),wm=price+litPrice(ms,ip+cur,lvl)+(LLP(ll+1)-LLP(ll));
              if(w1<wm&&w1<P[cur+1]){
                var prv=cur-pmMl,nrp=newRep(prv,pmOff,LL[prv]===0?1:0);
                P[cur+1]=pmP;OF[cur+1]=pmOff;MLn[cur+1]=pmMl;LL[cur+1]=pmLl;R0[cur+1]=nrp[0];R1[cur+1]=nrp[1];R2[cur+1]=nrp[2];
                LL[cur+1]=1;P[cur+1]=w1;if(last<cur+1)last=cur+1;
              }
            }
          }
        }
        if(LL[cur]===0){var pv=cur-MLn[cur],q=newRep(pv,OF[cur],LL[pv]===0?1:0);R0[cur]=q[0];R1[cur]=q[1];R2[cur]=q[2]}
        if(inr>ilimit)continue;
        if(cur===last)break;
        if(lvl===0&&P[cur+1]<=P[cur]+128)continue;
        {
          var l0=LL[cur]===0?1:0,basePrice=P[cur]+LLP(0),rr=[R0[cur],R1[cur],R2[cur]],nb=getAllMatches(ms,inr,iend,rr,l0,minMatch,mls);
          if(oL)nb=ldmCandidate(oL,MO,MLt,nb,inr-istart,iend-inr,minMatch);
          if(!nb)continue;
          var lml=MLt[nb-1];
          if(lml>suff||cur+lml>=4096||ip+cur+lml>=iend){ls.mlen=lml;ls.off=MO[nb-1];ls.litlen=0;last=cur+lml;shortcut=true;break}
          for(var k=0;k<nb;k++){
            var off=MO[k],lastML=MLt[k],startML=k>0?MLt[k-1]+1:minMatch;
            for(var ml=lastML;ml>=startML;ml--){
              var p2=cur+ml,pr=basePrice+matchPrice(ms,off,ml,lvl);
              if(p2>last||pr<P[p2]){
                while(last<p2){last++;P[last]=MAXP;LL[last]=1}
                MLn[p2]=ml;OF[p2]=off;LL[p2]=0;P[p2]=pr;
              }else if(lvl===0)break;
            }
          }
        }
        P[last+1]=MAXP;
      }
      if(!shortcut){
        ls.price=P[last];ls.off=OF[last];ls.mlen=MLn[last];ls.litlen=LL[last];ls.r=[R0[last],R1[last],R2[last]];
        cur=last-ls.mlen;
      }
    }
    /* _shortestPath */
    if(ls.mlen===0){ip+=last;continue}
    if(ls.litlen===0){var rp=newRep(cur,ls.off,LL[cur]===0?1:0);rep[0]=rp[0];rep[1]=rp[1];rep[2]=rp[2]}
    else{rep[0]=ls.r[0];rep[1]=ls.r[1];rep[2]=ls.r[2];cur-=ls.litlen}
    {
      var storeEnd=cur+2,storeStart,stretchPos=cur;
      function putLs(d){P[d]=ls.price;OF[d]=ls.off;MLn[d]=ls.mlen;LL[d]=ls.litlen;R0[d]=ls.r[0];R1[d]=ls.r[1];R2[d]=ls.r[2]}
      if(ls.litlen>0){LL[storeEnd]=ls.litlen;MLn[storeEnd]=0;storeStart=storeEnd-1;putLs(storeStart)}
      putLs(storeEnd);storeStart=storeEnd;
      for(;;){
        var nsP=P[stretchPos],nsO=OF[stretchPos],nsM=MLn[stretchPos],nsL=LL[stretchPos],n0=R0[stretchPos],n1=R1[stretchPos],n2=R2[stretchPos];
        LL[storeStart]=nsL;
        if(nsM===0)break;
        storeStart--;
        P[storeStart]=nsP;OF[storeStart]=nsO;MLn[storeStart]=nsM;LL[storeStart]=nsL;R0[storeStart]=n0;R1[storeStart]=n1;R2[storeStart]=n2;
        stretchPos-=nsL+nsM;
      }
      for(var s=storeStart;s<=storeEnd;s++){
        var llen=LL[s],mlen=MLn[s],ob2=OF[s],adv=llen+mlen;
        if(mlen===0){ip=anchor+llen;continue}
        updateStats(ms,llen,anchor,ob2,mlen);
        ss.store(llen,anchor,ob2,mlen);
        anchor+=adv;ip=anchor;
      }
      setBasePrices(ms,lvl);
    }
  }
  return iend-anchor;
}
function blockBtultra2(ms,ss,rep,istart,srcSize){
  var curr=istart-ms.base;
  if(ms.llSum===0&&ss.n===0&&ms.dictLimit===ms.lowLimit&&curr===ms.dictLimit&&srcSize>8){
    var tmp=rep.slice();blockOpt(ms,ss,tmp,istart,srcSize,2);
    ss.reset();ms.base-=srcSize;ms.dictLimit+=srcSize;ms.lowLimit=ms.dictLimit;ms.nextToUpdate=ms.dictLimit;
  }
  return blockOpt(ms,ss,rep,istart,srcSize,2);
}

/* ---------- long-distance matching (zstd_ldm.c), on when the strategy is btopt or above and the window 128 MiB
   (level 22 of input of unknown size, as from a pipe): the multithreaded encoder finds the long matches of the
   whole job first, and the optimal parser takes them as candidates ---------- */
var GEAR=[0x5f77775c,0x6b7ac412,0xca730ccc,0x114fb1de,0x8c3a9fd0,0x6ae26b05,0xbc99a604,0x22c4044f,0x8524259e,0x5badeaca,0xe2097529,0xa375d889,0x39a5ebe6,0x3883e639,0x1722e69e,0x8620b628,0x5d88caf5,0xe6958140,0xfc605c1f,0x68bd3a20,0xc625179e,0x8a3daf1b,0xb05646b2,0xb2d1cc5f,0x159154bc,0xabbd4003,0xecb97391,0xed80302e,0xcee03547,0xdaa1d210,0x8c7f96cc,0x055723dd,0x44cd94be,0x3700b12b,0xedbdf182,0xfd64767a,0xd82efa7c,0x5ebbba2e,0x05e6822b,0x739d03a0,0xb69b5a03,0xd79b82f4,0x8749c161,0x6185d225,0x94bbe9bb,0x720959f1,0xba6b26ba,0x39e02312,0x6078d508,0x72ed17be,0x9a430b01,0xe3af80ee,0x9c8cf75b,0xd19a4dbc,0xf53f5d72,0x40a85506,0x9c310967,0xb59b14a0,0x3b388577,0xd45cb553,0x2492ba86,0x9e229659,0x46870b6f,0xe9099412,0x598522c1,0x666624f2,0x503b7837,0x78563d09,0xacfc289d,0xc65224f1,0x41e967d7,0xcad9a49a,0x6e29186b,0x7ac06e50,0xc23abb74,0x1f54aade,0x037d1009,0x1f0b25f3,0xee4f823b,0x9580c2f7,0xbcb4e1e1,0x3dbb010a,0x4f3dd267,0x6257c57b,0x8b5e1442,0x11c13d4b,0xa34c5568,0xc262f05d,0xaa75fbb7,0xd172bb2a,0xb7449a97,0xc15d037c,0x1d92e0f1,0x07a0b79b,0x62c9abb9,0xd3cb7ad9,0x44624d21,0x9c74ddd7,0xa7c37463,0x465a3eca,0x3b05d5ca,0x2b5472ba,0x29d183cd,0x8ef5a2df,0xe2456eb9,0xbee34634,0x819d98c3,0xd4599d61,0x79c453e3,0x9192b4b9,0x1782dbec,0x588e9aaa,0x51bc9fb3,0xd3f0e5d6,0x704b70ba,0xf7622ada,0xe0b9c0ab,0x323552f6,0xacee98bb,0x637a69d5,0xb6f2255e,0x8799b598,0xaa7f3b59,0x42fca3fd,0x36a2674b,0x792389e7,0x4e9dd32d,0x71e6c0a6,0x5e91e8cc,0xde8f38d1,0x01672606,0x872317fb,0xd1c92864,0xe58b669c,0xc61417be,0x6011ea0c,0xb6fe7eae,0xf6237312,0x83a3e96c,0x8424f7b8,0xf4e4acc1,0xbde64486,0x5bbb7639,0x44dc35dc,0xfdf1196c,0xed4c82f1,0xc5053d9d,0x9ccc9202,0x7aacfb51,0x6a143445,0xe20b348e,0xb83d46dc,0xa1efe11c,0x1bdc42aa,0xce70e032,0x8f2939d5,0xd90db9d3,0xc50f7a9b,0x05c6dfa5,0x46d0a6fa,0x47b56749,0xaddbef28,0xab7d0bf4,0xeb666e49,0x3534cd6a,0x42ef5b6e,0xd35539a6,0x8f8e1ea9,0x3dc0d572,0xbf86fbf5,0x66219f15,0xbdc4fb83,0x35f2a8e9,0xb7c1baef,0xd26d8996,0xc8de1ba3,0x9fa3aff2,0x5fd508d8,0xfbaf3385,0x1d3ef375,0xb83faec1,0xbf016379,0x67408ae3,0xbdc0096d,0x33bcec65,0x2c8ad595,0x6cf46d28,0xa1c2da72,0x1cfa5389,0xa3fbc530,0x288b997e,0xa83d05c4,0x4c5b5ed7,0x0da43911,0x24686756,0xb7a9b3a1,0xa143791d,0x3da7cddc,0xe529b1cc,0xdbe74ff9,0xa839df45,0x3fbe52de,0xcf7a8177,0xd89ef2ea,0x4a6e3e9b,0x2c3295e7,0x4c78662f,0x474c68c4,0xa5ed8b0b,0xd636b7fc,0xd9b0d2da,0x608a64a1,0x5ff9570c,0x18ced4ee,0xb004b34a,0x5d4b2f5a,0xa28e42d2,0x9739cd98,0x85e4ce17,0xf9a8d1e7,0x07560ebf,0xf2cc9db3,0x77d83a16,0x7d2bbcc4,0xe02c41f4,0x7eccf94d,0xcb3c8a05,0xf45c4f91,0xf4488863,0x575ea568,0xb48eaa40,0x8eff527f,0x8cc5a214,0x4cfe7741,0x0fcf52af,0x65626212,0x7adabe2f,0xa6aea433,0x324ca798,0x245528a4,0x6d68aec3,0x2f49bb28,0x2e3d8aad,0xe1ea8283,0x31b02bf3,0x338a7047,0xa27c0656,0xc0db96e7,0x4e85a5b2,0x4ba6409d,0x1fa9dfd9,0xad7d791e,0xa65e3e58,0x14e08580,0x7ecdab2b,0x2613d8f4]; /* ZSTD_ldm_gearTab, the low 32 bits: the stop mask only looks at bits below 32 */
function ldmParams(cp){ /* ZSTD_ldm_adjustParameters */
  var rate=7-Math.floor(cp.strategy/3),hl=Math.max(6,Math.min(cp.windowLog-rate,30)),mm=cp.strategy>=8?32:64,
    bl=Math.min(Math.max(4,Math.min(cp.strategy,8)),hl),mb=Math.min(mm,64);
  return {rate:rate,hashLog:hl,minMatch:mm,bucketLog:bl,stop:(rate>0&&rate<=mb?(((1<<rate)-1)<<(mb-rate)):((1<<rate)-1))>>>0};
}
function xxh64s(p,n){ /* XXH64 of W[p..p+n), seed 0, n a multiple of 32: [high 32 bits, low 32 bits] */
  var M=(1n<<64n)-1n,P1=11400714785074694791n,P2=14029467366897019727n,P3=1609587929392839161n,P4=9650029242287828579n,P5=2870177450012600261n;
  function rl(x,r){return ((x<<BigInt(r))|(x>>BigInt(64-r)))&M}
  function rd(q){return BigInt(r32(q))|(BigInt(r32(q+4))<<32n)}
  function rnd(a,x){a=(a+x*P2)&M;a=rl(a,31);return (a*P1)&M}
  function mrg(a,v){v=rnd(0n,v);a^=v;return (a*P1+P4)&M}
  var v1=(P1+P2)&M,v2=P2,v3=0n,v4=(M+1n-P1)&M,e=p+n;
  for(;p<e;p+=32){v1=rnd(v1,rd(p));v2=rnd(v2,rd(p+8));v3=rnd(v3,rd(p+16));v4=rnd(v4,rd(p+24))}
  var h=(rl(v1,1)+rl(v2,7)+rl(v3,12)+rl(v4,18))&M;h=mrg(h,v1);h=mrg(h,v2);h=mrg(h,v3);h=mrg(h,v4);
  h=(h+BigInt(n))&M;
  h^=h>>33n;h=(h*P2)&M;h^=h>>29n;h=(h*P3)&M;h^=h>>32n;
  return [Number(h>>32n),Number(h&0xFFFFFFFFn)>>>0];
}
/* the hash table: 2^(hashLog-bucketLog) buckets of 2^bucketLog entries, each filled in turn and then overwritten
   from its first entry; a bucket here grows as entries come, which reads the same as the zeroed table */
function ldmInsert(T,h,off,chk,bl){
  var b=T.b.get(h);if(!b){b={o:[],c:[],n:0};T.b.set(h,b)}
  b.o[b.n]=off;b.c[b.n]=chk;b.n=(b.n+1)&((1<<bl)-1);
}
/* ZSTD_ldm_generateSequences over W[src..src+n): the raw sequences {ll, ml, off}, in pieces of 1 MiB */
function ldmGenerate(lp,src,n){
  var T={b:new Map()},seqs=[],leftover=0,CH=1<<20,idx0=2-src; /* window index = position + 2 */
  for(var cs=src;cs<src+n;cs+=CH){
    var ce=Math.min(cs+CH,src+n),prev=seqs.length,nl=ldmChunk(lp,T,seqs,cs,ce-cs,idx0,src);
    if(prev<seqs.length){seqs[prev].ll+=leftover;leftover=nl}else leftover+=ce-cs;
  }
  return {seq:seqs,size:seqs.length,pos:0,pis:0};
}
function ldmChunk(lp,T,seqs,istart,n,idx0,lo){ /* ZSTD_ldm_generateSequences_internal, no dictionary */
  var mm=lp.minMatch,ents=1<<lp.bucketLog,hBits=lp.hashLog-lp.bucketLog,lowest=2,iend=istart+n,ilimit=iend-8,anchor=istart,ip=istart,
    stop=lp.stop,rolling,splits=new Int32Array(64),cand=[],i;
  if(n<mm)return iend-anchor;
  rolling=0xFFFFFFFF;
  for(i=0;i<mm;i++)rolling=((rolling<<1)+GEAR[W[ip+i]])>>>0;
  ip+=mm;
  while(ip<ilimit){
    var ns=0,k=0,lim=ilimit-ip,h=rolling;
    while(k<lim){h=((h<<1)+GEAR[W[ip+k]])>>>0;k++;if((h&stop)===0){splits[ns++]=k;if(ns===64)break}}
    rolling=h;var hashed=k;
    for(i=0;i<ns;i++){var sp=ip+splits[i]-mm,x=xxh64s(sp,mm);cand[i]={sp:sp,h:x[1]&((1<<hBits)-1),chk:x[0]>>>0}}
    for(i=0;i<ns;i++){
      var c=cand[i],sp2=c.sp,noff=sp2+idx0;
      if(sp2<anchor){ldmInsert(T,c.h,noff,c.chk,lp.bucketLog);continue}
      var b=T.b.get(c.h),best=0,fwd=0,bwd=0,bestO=-1;
      if(b)for(var e=0;e<ents&&e<b.o.length;e++){
        if(b.c[e]!==c.chk||b.o[e]<=lowest)continue;
        var pm=b.o[e]-idx0,f=count(sp2,pm,iend);
        if(f<mm)continue;
        var bw=0;while(sp2-bw>anchor&&pm-bw>lo&&W[sp2-bw-1]===W[pm-bw-1])bw++;
        if(f+bw>best){best=f+bw;fwd=f;bwd=bw;bestO=b.o[e]}
      }
      if(bestO<0){ldmInsert(T,c.h,noff,c.chk,lp.bucketLog);continue}
      seqs.push({ll:sp2-bwd-anchor,ml:fwd+bwd,off:noff-bestO});
      ldmInsert(T,c.h,noff,c.chk,lp.bucketLog);
      anchor=sp2+fwd;
      if(anchor>ip+hashed){
        rolling=0xFFFFFFFF;for(var q=0;q<mm;q++)rolling=((rolling<<1)+GEAR[W[anchor-mm+q]])>>>0;
        ip=anchor-hashed;break;
      }
    }
    ip+=hashed;
  }
  return iend-anchor;
}
function ldmSkip(S,nb){ /* ZSTD_ldm_skipRawSeqStoreBytes */
  var cp=S.pis+nb;
  while(cp&&S.pos<S.size){var q=S.seq[S.pos];if(cp>=q.ll+q.ml){cp-=q.ll+q.ml;S.pos++}else{S.pis=cp;break}}
  if(cp===0||S.pos===S.size)S.pis=0;
}
function ldmNext(L,cur,rem){ /* ZSTD_opt_getNextMatchAndUpdateSeqStore */
  var X=4294967295;
  if(L.size===0||L.pos>=L.size){L.st=L.en=X;return}
  var q=L.seq[L.pos],endB=cur+rem,litR=L.pis<q.ll?q.ll-L.pis:0,mR=litR===0?q.ml-(L.pis-q.ll):q.ml;
  if(litR>=rem){L.st=L.en=X;ldmSkip(L,rem);return}
  L.st=cur+litR;L.en=L.st+mR;L.off=q.off;
  if(L.en>endB){L.en=endB;ldmSkip(L,endB-cur)}else ldmSkip(L,litR+mR);
}
function ldmCandidate(L,MO,MLt,nb,cur,rem,minMatch){ /* ZSTD_optLdm_processMatchCandidate: the new number of matches */
  if(L.size===0||L.pos>=L.size)return nb;
  if(cur>=L.en){if(cur>L.en)ldmSkip(L,cur-L.en);ldmNext(L,cur,rem)}
  var len=L.en-L.st-(cur-L.st);
  if(cur<L.st||cur>=L.en||len<minMatch)return nb;
  if(nb===0||(len>MLt[nb-1]&&nb<4096)){MLt[nb]=len;MO[nb]=L.off+3;nb++}
  return nb;
}
/* ---------- the btultra2 block splitter: entropy estimates (zstd_compress.c) ---------- */
function estimateLitStats(ss,ch,prevH,nextH,strat){ /* ZSTD_buildBlockEntropyStats_literals: {type,desSize} */
  var n=ch.le-ch.ls;nextH.ct=prevH.ct;nextH.repeat=prevH.repeat;
  var minLit=prevH.repeat===REP_VALID?6:63;if(n<=minLit)return {type:0,des:0};
  var cnt=new Uint32Array(256),largest=histCount(cnt,255,ss.lit,ch.ls,ch.le),maxSV=histMax,rep=prevH.repeat;
  if(largest===n)return {type:1,des:0};
  if(largest<=(n>>7)+4)return {type:0,des:0};
  if(rep===REP_CHECK&&!hufValidate(prevH.ct,cnt,maxSV))rep=REP_NONE;
  var log=hufOptLog(11,n,maxSV,cnt,strat>=8),ct=hufBuild(cnt,maxSV,log);
  nextH.ct=ct;
  var newS=hufEstimate(ct,cnt,maxSV),h=hufWriteCTable(ct,maxSV,ct.log),hs=h?h.length:0;
  if(rep!==REP_NONE){var oldS=hufEstimate(prevH.ct,cnt,maxSV);if(oldS<n&&(oldS<=hs+newS||hs+12>=n)){nextH.ct=prevH.ct;nextH.repeat=prevH.repeat;return {type:3,des:0}}}
  if(newS+hs>=n){nextH.ct=prevH.ct;nextH.repeat=prevH.repeat;return {type:0,des:0}}
  nextH.repeat=REP_CHECK;return {type:2,des:hs};
}
function estSymType(type,codes,s,nbSeq,maxCode,ct,addBits,dNorm,dLog){
  var cnt=new Uint32Array(64),bits=0;histCodes(cnt,maxCode,codes,s,nbSeq);var max=histMax;
  if(type===0)bits=crossEntropyCost(dNorm,dLog,cnt,max);else if(type===1)bits=0;else bits=fseBitCost(ct,cnt,max);
  if(bits===Infinity)return nbSeq*10;
  for(var i=s;i<s+nbSeq;i++)bits+=addBits?addBits[codes[i]]:codes[i];
  return Math.floor(bits/8);
}
function estimateSubBlock(ss,ch,z){ /* ZSTD_buildEntropyStatisticsAndEstimateSubBlockSize */
  var prev=z.prev,next=z.next,strat=z.cp.strategy,lit=estimateLitStats(ss,ch,prev.huf,next.huf,strat),nbSeq=ch.e-ch.s,tb=[],st;
  if(nbSeq){st=seqStats(tb,ss,ch,prev.fse,next.fse,strat);if(!st)return -1}
  else{st={ll:0,of:0,ml:0};next.fse.ll.repeat=next.fse.of.repeat=next.fse.ml.repeat=REP_NONE}
  /* ZSTD_estimateBlockSize */
  var n=ch.le-ch.ls,litEst;
  if(lit.type===0)litEst=n;else if(lit.type===1)litEst=1;
  else{var cnt=new Uint32Array(256);histCount(cnt,255,ss.lit,ch.ls,ch.le);litEst=hufEstimate(next.huf.ct,cnt,histMax)+(lit.type===2?lit.des:0)+(n<256?0:6)+3+(n>=1024?1:0)+(n>=16384?1:0)}
  var seqEst=estSymType(st.of,ss.ofC,ch.s,nbSeq,MaxOff,next.fse.of.ct,null,OF_norm,5)+estSymType(st.ll,ss.llC,ch.s,nbSeq,MaxLL,next.fse.ll.ct,LL_bits,LL_norm,6)
    +estSymType(st.ml,ss.mlC,ch.s,nbSeq,MaxML,next.fse.ml.ct,ML_bits,ML_norm,6)+tb.length+1+1+(nbSeq>=128?1:0)+(nbSeq>=0x7F00?1:0);
  return seqEst+litEst+3;
}
function chunkOf(ss,s,e){ /* ZSTD_deriveSeqStoreChunk */
  var ls=0,i;for(i=0;i<s;i++)ls+=ss.ll[i];
  var le;if(e===ss.n)le=ss.nLit;else{le=ls;for(i=s;i<e;i++)le+=ss.ll[i]}
  return new Chunk(s,e,ls,le);
}
function deriveSplits(z,ss,parts,s,e){
  if(e-s<300||parts.length>=196)return;
  var mid=Math.floor((s+e)/2),full=chunkOf(ss,s,e),a=chunkOf(ss,s,mid),b=chunkOf(ss,mid,e);
  var eo=estimateSubBlock(ss,full,z),ea=estimateSubBlock(ss,a,z),eb=estimateSubBlock(ss,b,z);
  if(eo<0||ea<0||eb<0)return;
  if(ea+eb<eo){deriveSplits(z,ss,parts,s,mid);parts.push(mid);deriveSplits(z,ss,parts,mid,e)}
}
function isRLE(s,n){for(var i=1;i<n;i++)if(W[s+i]!==W[s])return false;return true}
function resolveRawOffset(rep,offBase,ll0){var a=offBase-1+ll0;return a===3?rep[0]-1:rep[a]}
function singleBlock(z,ss,ch,dRep,cRep,src,srcSize,last,isPart,out){ /* ZSTD_compressSeqStore_singleBlock */
  var dOrig=dRep.slice();
  if(isPart){
    for(var i=ch.s;i<ch.e;i++){
      var ll0=ss.ll[i]===0?1:0,ob=ss.of[i];
      if(ob<=3){var dr=resolveRawOffset(dRep,ob,ll0),cr=resolveRawOffset(cRep,ob,ll0);if(dr!==cr)ss.of[i]=cr+3}
      updateRep(dRep,ss.of[i],ll0);updateRep(cRep,ob,ll0);
    }
  }
  var c=entropyCompress(ss,ch,z.prev,z.next,z.cp.strategy,srcSize),cs=c===0||c===-1?0:c.length;
  if(!z.isFirstBlock&&cs<25&&isRLE(src,srcSize))cs=1;
  var size;
  if(cs===0){putRaw(out,src,srcSize,last);for(i=0;i<3;i++)dRep[i]=dOrig[i];size=srcSize+3}
  else if(cs===1){putHdr(out,last+(1<<1)+srcSize*8);out.push(W[src]);for(i=0;i<3;i++)dRep[i]=dOrig[i];size=4}
  else{confirm(z);putHdr(out,last+(2<<1)+cs*8);for(i=0;i<cs;i++)out.push(c[i]);size=cs+3}
  if(z.prev.fse.of.repeat===REP_VALID)z.prev.fse.of.repeat=REP_CHECK;
  return size;
}
function putHdr(out,h){out.push(h&255,Math.floor(h/256)&255,Math.floor(h/65536)&255)}
function putRaw(out,src,n,last){putHdr(out,last+n*8);for(var i=0;i<n;i++)out.push(W[src+i])}
function confirm(z){var t=z.prev;z.prev=z.next;z.next=t}
function splitBlock(z,src,srcSize,last,out){ /* ZSTD_compressBlock_splitBlock */
  if(!buildSeqStore(z,src,srcSize)){if(z.prev.fse.of.repeat===REP_VALID)z.prev.fse.of.repeat=REP_CHECK;putRaw(out,src,srcSize,last);return srcSize+3}
  var ss=z.ss,nbSeq=ss.n,parts=[],dRep=z.prev.rep.slice(),cRep=z.prev.rep.slice();
  /* the match finder's new repcodes are those of the block as a whole */
  if(nbSeq>4){deriveSplits(z,ss,parts,0,nbSeq)}
  parts.push(nbSeq);
  var numSplits=parts.length-1;
  if(numSplits===0){
    return singleBlock(z,ss,new Chunk(0,nbSeq,0,ss.nLit),dRep,cRep,src,srcSize,last,0,out);
  }
  var cSize=0,ip=src,tot=0,cur=chunkOf(ss,0,parts[0]);
  for(var i=0;i<=numSplits;i++){
    var lastP=i===numSplits,lastAll=0,sb=0,k;
    for(k=cur.s;k<cur.e;k++)sb+=ss.ll[k]+ss.ml[k]+3;
    tot+=sb;
    var nxt=null;
    if(lastP){sb+=srcSize-tot;lastAll=last}else nxt=chunkOf(ss,parts[i],parts[i+1]);
    cSize+=singleBlock(z,ss,cur,dRep,cRep,ip,sb,lastAll,1,out);
    ip+=sb;cur=nxt;
  }
  z.prev.rep=dRep.slice();
  return cSize;
}

/* ---------- blocks and frames (zstd_compress.c) ---------- */
function buildSeqStore(z,src,srcSize){ /* false: too small to compress */
  var ms=z.ms;
  if(srcSize<7){if(z.ldm&&ms.cp.strategy>=7)ldmSkip(z.ldm,srcSize);return false}
  z.ss.reset();
  var curr=src-ms.base;
  if(curr>ms.nextToUpdate+384)ms.nextToUpdate=curr-Math.min(192,curr-ms.nextToUpdate-384);
  z.next=copyEntropy(z.prev);
  var rep=z.next.rep,s=z.cp.strategy,ll,useL=z.ldm&&z.ldm.pos<z.ldm.size;
  ms.ldm=useL?z.ldm:null; /* the long matches as the optimal parser's candidates (ZSTD_ldm_blockCompress) */
  if(s===1)ll=blockFast(ms,z.ss,rep,src,srcSize);
  else if(s===2)ll=blockDfast(ms,z.ss,rep,src,srcSize);
  else if(s<=5)ll=blockLazy(ms,z.ss,rep,src,srcSize,s===3?0:s===4?1:2,z.rowMF?'row':'hc');
  else if(s===6)ll=blockLazy(ms,z.ss,rep,src,srcSize,2,'bt');
  else if(s===7)ll=blockOpt(ms,z.ss,rep,src,srcSize,0);
  else if(s===8)ll=blockOpt(ms,z.ss,rep,src,srcSize,2);
  else ll=blockBtultra2(ms,z.ss,rep,src,srcSize);
  if(useL)ldmSkip(z.ldm,srcSize);
  var ls=src+srcSize-ll;for(var i=0;i<ll;i++)z.ss.lit[z.ss.nLit+i]=W[ls+i];z.ss.nLit+=ll;
  return true;
}
function compressBlockInternal(z,src,srcSize){ /* 0 raw, 1 rle, else the bytes */
  if(!buildSeqStore(z,src,srcSize))return 0;
  var ss=z.ss,c=entropyCompress(ss,new Chunk(0,ss.n,0,ss.nLit),z.prev,z.next,z.cp.strategy,srcSize);
  if(c===-1)c=0;
  var cs=c?c.length:0;
  if(!z.isFirstBlock&&cs<25&&isRLE(src,srcSize))c=1;
  if(c&&c!==1&&c.length>1)confirm(z);
  if(z.prev.fse.of.repeat===REP_VALID)z.prev.fse.of.repeat=REP_CHECK;
  return c;
}
/* the 1.5.7 pre-splitter (zstd_preSplit.c) */
function fpRecord(ev,p,n,rate,hl){
  ev.fill(0);var lim=n-1,k;
  for(k=0;k<lim;k+=rate){var h=hl===8?W[p+k]:(Math.imul(W[p+k]|W[p+k+1]<<8,0x9e3779b9|0)>>>(32-hl));ev[h]++}
  return Math.floor(lim/rate);
}
function fpDist(a,an,b,bn,hl){var d=0;for(var i=0;i<(1<<hl);i++)d+=Math.abs(a[i]*bn-b[i]*an);return d}
function fpDiffer(a,an,b,bn,pen,hl){var p50=an*bn,dev=fpDist(a,an,b,bn,hl),th=Math.floor(p50*(14+pen)/16);return dev>=th}
function splitByChunks(p,size,level){
  var rates=[43,11,5,1],hls=[8,9,10,10],rate=rates[level],hl=hls[level],past=new Float64Array(1024),nw=new Float64Array(1024),pen=3,pn,nn;
  pn=fpRecord(past,p,8192,rate,hl);
  for(var pos=8192;pos<=size-8192;pos+=8192){
    nn=fpRecord(nw,p+pos,8192,rate,hl);
    if(fpDiffer(past,pn,nw,nn,pen,hl))return pos;
    for(var i=0;i<1024;i++)past[i]+=nw[i];pn+=nn;if(pen>0)pen--;
  }
  return size;
}
function splitFromBorders(p,size){
  var a=new Float64Array(256),b=new Float64Array(256),m=new Float64Array(256),i;
  for(i=0;i<512;i++){a[W[p+i]]++;b[W[p+size-512+i]]++}
  if(!fpDiffer(a,512,b,512,0,8))return size;
  for(i=0;i<512;i++)m[W[p+(size>>1)-256+i]]++;
  var dB=fpDist(a,512,m,512,8),dE=fpDist(b,512,m,512,8);
  if(Math.abs(dB-dE)<Math.floor(512*512/3))return 64*KB;
  return dB>dE?32*KB:96*KB;
}
function optimalBlockSize(z,p,rem,savings){
  var bsm=z.blockSizeMax;
  if(rem<128*KB||bsm<128*KB)return Math.min(rem,bsm);
  if(savings<3)return 128*KB;
  var lvl=[0,0,1,2,2,3,3,4,4,4][z.cp.strategy];
  return lvl===0?splitFromBorders(p,bsm):splitByChunks(p,bsm,lvl-1);
}
function frameChunk(z,src,srcSize,lastChunk,out){ /* ZSTD_compress_frameChunk */
  var rem=srcSize,ip=src,ms=z.ms,maxDist=2**z.cp.windowLog,savings=z.consumed-z.produced,start=out.length;
  while(rem){
    var bs=optimalBlockSize(z,ip,rem,savings),last=(lastChunk&&bs===rem)?1:0,cSize;
    /* ZSTD_window_enforceMaxDist */
    var bei=ip-ms.base;if(bei>maxDist){var nl=bei-maxDist;if(ms.lowLimit<nl)ms.lowLimit=nl;if(ms.dictLimit<ms.lowLimit)ms.dictLimit=ms.lowLimit}
    if(ms.nextToUpdate<ms.lowLimit)ms.nextToUpdate=ms.lowLimit;
    if(z.postSplit)cSize=splitBlock(z,ip,bs,last,out);
    else{
      var c=compressBlockInternal(z,ip,bs);
      if(c===0){putRaw(out,ip,bs,last);cSize=bs+3}
      else if(c===1){putHdr(out,last+(1<<1)+bs*8);out.push(W[ip]);cSize=4}
      else{putHdr(out,last+(2<<1)+c.length*8);for(var i=0;i<c.length;i++)out.push(c[i]);cSize=c.length+3}
    }
    savings+=bs-cSize;ip+=bs;rem-=bs;z.isFirstBlock=0;
  }
  if(lastChunk&&out.length>start)z.ending=true;
  return out.length-start;
}
function frameHeader(z,out){
  var wl=z.cp.windowLog,ws=2**wl,ps=z.pledged,known=ps>=0,single=known&&ws>=ps,fcs=known?(ps>=256?1:0)+(ps>=65792?1:0)+(ps>=0xFFFFFFFF?1:0):0;
  out.push(0x28,0xB5,0x2F,0xFD,(4)+(single?32:0)+(fcs<<6));
  if(!single)out.push((wl-10)<<3);
  if(fcs===0){if(single)out.push(ps)}
  else if(fcs===1)out.push((ps-256)&255,((ps-256)>>8)&255);
  else if(fcs===2)out.push(ps&255,(ps>>>8)&255,(ps>>>16)&255,(ps>>>24)&255);
  else{for(var k=0;k<8;k++)out.push(Math.floor(ps/2**(8*k))&255)}
}
function compressContinue(z,src,n,last,out){ /* ZSTD_compressContinue / ZSTD_compressEnd on one piece */
  var fh=0,s=out.length;
  if(!z.started){frameHeader(z,out);fh=out.length-s;z.started=true}
  if(n){var c=frameChunk(z,src,n,last,out);z.consumed+=n;z.produced+=c+fh}
  if(last){
    if(!z.ending)putHdr(out,1);
    var x=xxh64(z.data);out.push(x[0],x[1],x[2],x[3]);
  }
}
/* ZSTD_getCParams + ZSTD_adjustCParams_internal; size -1 when not known */
function getCParams(level,size){
  var unknown=size<0,t=unknown?0:(size<=256*KB?1:0)+(size<=128*KB?1:0)+(size<=16*KB?1:0),row=level>22?22:level<1?0:level,c=CLEVELS[t][row];
  var cp={windowLog:c[0],chainLog:c[1],hashLog:c[2],searchLog:c[3],minMatch:c[4],targetLength:c[5],strategy:c[6]};
  if(level<0)cp.targetLength=Math.min(-level,131072); /* the negative levels: the fast strategy's acceleration */
  adjust(cp,size);adjust(cp,size);return cp;
}
function adjust(cp,size){
  if(size>=0&&size<=2**30){
    var srcLog=size<64?6:hb(size-1)+1;if(cp.windowLog>srcLog)cp.windowLog=srcLog;
  }
  if(size>=0){
    var dwl=cp.windowLog,cyc=cp.chainLog-(cp.strategy>=6?1:0);
    if(cp.hashLog>dwl+1)cp.hashLog=dwl+1;
    if(cyc>dwl)cp.chainLog-=cyc-dwl;
  }
  if(cp.windowLog<10)cp.windowLog=10;
  if(cp.strategy>=3&&cp.strategy<=5){var rl=Math.max(4,Math.min(cp.searchLog,6)),mx=24+rl;if(cp.hashLog>mx)cp.hashLog=mx}
}
function newCtx(cp,data,pledged){
  var z={cp:cp,data:data,pledged:pledged,consumed:0,produced:0,started:false,ending:false,isFirstBlock:1};
  z.rowMF=cp.strategy>=3&&cp.strategy<=5&&cp.windowLog>14;
  z.postSplit=cp.strategy>=7&&cp.windowLog>=17;
  var ws=Math.max(1,Math.min(2**cp.windowLog,pledged<0?Infinity:pledged));
  z.blockSizeMax=Math.min(BLOCKSIZE_MAX,ws);
  z.ms=new MatchState(cp,z.rowMF);
  z.ss=new SeqStore(Math.floor(z.blockSizeMax/3)+8);
  var E={huf:{ct:null,repeat:REP_NONE},fse:{ll:{ct:null,repeat:REP_NONE},of:{ct:null,repeat:REP_NONE},ml:{ct:null,repeat:REP_NONE}},rep:[1,4,8]};
  z.prev=E;z.next=copyEntropy(E);
  return z;
}
/* the frame the zstd program writes: u the bytes, level 1-22, piped true when they come from the standard input */
function zstdFrame(u,level,piped){
  var n=u.length,pledged=piped&&n?-1:n,cp=getCParams(level,pledged),out=[];
  W=new Uint8Array(n+32);W.set(u);
  var z=newCtx(cp,u,pledged),mt=pledged<0||n>512*KB;
  litOff=cp.strategy===1&&cp.targetLength>0;
  if(!mt){
    /* single-threaded: all at once up to 128 KiB, else pieces of a block */
    if(n<=BLOCKSIZE_MAX)compressContinue(z,0,n,1,out);
    else{var bs=z.blockSizeMax;for(var a=0;a<n;a+=bs){var m=Math.min(bs,n-a);compressContinue(z,a,m,a+m>=n?1:0,out)}}
  }else{
    /* the multithreaded encoder: one job, compressed in pieces of 512 KiB */
    var cs=4*BLOCKSIZE_MAX,nb=Math.ceil(n/cs);
    /* ZSTD_resolveEnableLdm: long-distance matching for btopt and above with a window of 128 MiB or more */
    if(cp.strategy>=7&&cp.windowLog>=27)z.ldm=ldmGenerate(ldmParams(cp),0,n);
    if(nb===0)compressContinue(z,0,0,1,out);
    for(var k=0;k<nb;k++){var st=k*cs,ln=Math.min(cs,n-st);compressContinue(z,st,ln,k===nb-1?1:0,out)}
  }
  W=null;
  return new Uint8Array(out);
}
function xxh64(u){ /* XXH64, seed 0: its low four bytes */
  var M=(1n<<64n)-1n,P1=11400714785074694791n,P2=14029467366897019727n,P3=1609587929392839161n,P4=9650029242287828579n,P5=2870177450012600261n;
  function rl(x,r){return ((x<<BigInt(r))|(x>>BigInt(64-r)))&M}
  function r64(i){return BigInt((u[i]|u[i+1]<<8|u[i+2]<<16|u[i+3]<<24)>>>0)|(BigInt((u[i+4]|u[i+5]<<8|u[i+6]<<16|u[i+7]<<24)>>>0)<<32n)}
  function round(a,x){a=(a+x*P2)&M;a=rl(a,31);return (a*P1)&M}
  function merge(a,v){v=round(0n,v);a^=v;return (a*P1+P4)&M}
  var n=u.length,i=0,h;
  if(n>=32){var v1=(P1+P2)&M,v2=P2,v3=0n,v4=(0n-P1)&M;
    for(;i+32<=n;i+=32){v1=round(v1,r64(i));v2=round(v2,r64(i+8));v3=round(v3,r64(i+16));v4=round(v4,r64(i+24))}
    h=(rl(v1,1)+rl(v2,7)+rl(v3,12)+rl(v4,18))&M;h=merge(h,v1);h=merge(h,v2);h=merge(h,v3);h=merge(h,v4);
  }else h=P5;
  h=(h+BigInt(n))&M;
  for(;i+8<=n;i+=8){h^=round(0n,r64(i));h=(rl(h,27)*P1+P4)&M}
  if(i+4<=n){h^=(BigInt((u[i]|u[i+1]<<8|u[i+2]<<16|u[i+3]<<24)>>>0)*P1)&M;h=(rl(h,23)*P2+P3)&M;i+=4}
  for(;i<n;i++){h^=(BigInt(u[i])*P5)&M;h=(rl(h,11)*P1)&M}
  h^=h>>33n;h=(h*P2)&M;h^=h>>29n;h=(h*P3)&M;h^=h>>32n;
  var lo=Number(h&0xFFFFFFFFn);return [lo&255,(lo>>>8)&255,(lo>>>16)&255,(lo>>>24)&255];
}

/* ---------- the decoder (RFC 8878): any frame zstd writes, skippable frames, frames one after another ---------- */
function BitR(b,s,e){ /* a backward bit stream over b[s..e) */
  var last=b[e-1];if(!last)throw 'data';
  this.b=b;this.s=s;this.pos=(e-1-s)*8+hb(last);
}
BitR.prototype.read=function(nb){var v=0;for(var q=nb-1;q>=0;q--){this.pos--;var bit=this.pos<0?0:(this.b[this.s+(this.pos>>3)]>>(this.pos&7))&1;v+=bit*2**q}return v};
function readNCount(b,i,maxSV){ /* FSE_readNCount: {norm, log, size} */
  var bitPos=0;function bits(n){var v=0;for(var q=0;q<n;q++){v|=((b[i+((bitPos+q)>>3)]>>((bitPos+q)&7))&1)<<q}return v}
  var log=bits(4)+5;bitPos=4;if(log>15)throw 'data';
  var rem=(1<<log)+1,th=1<<log,nb=log+1,sym=0,prev0=false,norm=[];
  while(rem>1&&sym<=maxSV){
    if(prev0){var rep;do{rep=bits(2);bitPos+=2;for(var k=0;k<rep;k++)norm[sym++]=0}while(rep===3);}
    var max=(2*th-1)-rem,low=bits(nb-1),c;
    if(low<max){c=low;bitPos+=nb-1}else{c=bits(nb);if(c>=th)c-=max;bitPos+=nb}
    c--;rem-=c<0?-c:c;norm[sym++]=c;prev0=c===0;
    while(rem<th){nb--;th>>=1}
  }
  if(rem!==1)throw 'data';
  while(sym<=maxSV)norm[sym++]=0;
  return {norm:norm,log:log,size:(bitPos+7)>>3};
}
function fseDTable(norm,log){
  var size=1<<log,sym=new Int32Array(size),hi=size-1,next=[];
  norm.forEach(function(c,s){if(c===-1){sym[hi--]=s;next[s]=1}else next[s]=c});
  var step=(size>>1)+(size>>3)+3,pos=0;
  norm.forEach(function(c,s){for(var k=0;k<c;k++){sym[pos]=s;do pos=(pos+step)&(size-1);while(pos>hi)}});
  var T={s:new Int32Array(size),nb:new Int32Array(size),base:new Int32Array(size),log:log};
  for(var u=0;u<size;u++){var s=sym[u],n=next[s]++,nb=log-hb(n);T.s[u]=s;T.nb[u]=nb;T.base[u]=(n<<nb)-size}
  return T;
}
var DT=null;function dTables(){if(!DT)DT={ll:fseDTable(LL_norm,6),of:fseDTable(OF_norm,5),ml:fseDTable(ML_norm,6)};return DT}
var LL_base=[0,1,2,3,4,5,6,7,8,9,10,11,12,13,14,15,16,18,20,22,24,28,32,40,48,64,128,256,512,1024,2048,4096,8192,16384,32768,65536],
  ML_base=[3,4,5,6,7,8,9,10,11,12,13,14,15,16,17,18,19,20,21,22,23,24,25,26,27,28,29,30,31,32,33,34,35,37,39,41,43,47,51,59,67,83,99,131,259,515,1027,2051,4099,8195,16387,32771,65539];
function hufDTable(b,i){ /* the Huffman tree description: {tab, size} */
  var hdr=b[i],w=[],size;
  if(hdr<128){
    var nc=readNCount(b,i+1,12),T=fseDTable(nc.norm,nc.log),s=i+1+nc.size,e=i+1+hdr,br=new BitR(b,s,e),s1=br.read(T.log),s2=br.read(T.log);
    for(;;){
      w.push(T.s[s1]);s1=T.base[s1]+br.read(T.nb[s1]);if(br.pos<0){w.push(T.s[s2]);break}
      w.push(T.s[s2]);s2=T.base[s2]+br.read(T.nb[s2]);if(br.pos<0){w.push(T.s[s1]);break}
      if(w.length>255)throw 'data';
    }
    size=1+hdr;
  }else{var n=hdr-127;for(var k=0;k<n;k++)w.push(k&1?b[i+1+(k>>1)]&15:b[i+1+(k>>1)]>>4);size=1+((n+1)>>1)}
  var tot=0;w.forEach(function(x){if(x)tot+=1<<(x-1)});
  if(!tot)throw 'data';
  var maxB=hb(tot)+1,left=(1<<maxB)-tot;if(left&(left-1))throw 'data';
  w.push(hb(left)+1);
  var nbits=w.map(function(x){return x?maxB+1-x:0}),tab={sym:new Uint8Array(1<<maxB),nb:new Uint8Array(1<<maxB),max:maxB},code=0;
  /* canonical codes, longest first */
  for(var L=maxB;L>=1;L--)for(var s3=0;s3<nbits.length;s3++)if(nbits[s3]===L){var span=1<<(maxB-L);for(var q=0;q<span;q++){tab.sym[code+q]=s3;tab.nb[code+q]=L}code+=span}
  return {tab:tab,size:size};
}
function hufStream(b,s,e,tab,out,n){var br=new BitR(b,s,e);for(var k=0;k<n;k++){var save=br.pos,v=br.read(tab.max),sy=tab.sym[v];out.push(sy);br.pos=save-tab.nb[v]}}
/* The output, as it grows: a byte array doubled as it fills. Past OUTMAX it is an allocation error, where the real program would go on */
var OUTMAX=128<<20;
function OutBuf(){this.b=new Uint8Array(65536);this.length=0}
OutBuf.prototype.push=function(v){if(this.length===this.b.length){if(this.length>=OUTMAX)throw 'mem';var n=new Uint8Array(this.b.length*2);n.set(this.b);this.b=n}this.b[this.length++]=v};
OutBuf.prototype.slice=function(s,e){return this.b.slice(s,e===undefined?this.length:e)};
function unzstd(u){
  var out=new OutBuf(),i=0;
  try{
    while(i<u.length){
      if(u.length-i<4)throw 'data';
      var mg=(u[i]|u[i+1]<<8|u[i+2]<<16|u[i+3]<<24)>>>0;
      if((mg&0xFFFFFFF0)>>>0===0x184D2A50){var fs=(u[i+4]|u[i+5]<<8|u[i+6]<<16|u[i+7]<<24)>>>0;i+=8+fs;if(i>u.length)throw 'data';continue}
      if(mg!==0xFD2FB528){if(i===0)return {bad:'magic'};throw 'data'}
      var fd=u[i+4],j=i+5,single=fd&0x20,fcsf=fd>>6,did=fd&3,ck=fd&4,start=out.length,st={huf:null,ll:null,of:null,ml:null,rep:[1,4,8]};
      if(fd&8)throw 'data';
      var win=0,fcs=Infinity;
      if(!single){var wd=u[j++],wb=Math.pow(2,10+(wd>>3));win=wb+wb/8*(wd&7)}
      j+=[0,1,2,4][did];
      var fn=[single?1:0,2,4,8][fcsf];if(fn){fcs=0;for(var q=fn-1;q>=0;q--)fcs=fcs*256+u[j+q];if(fn===2)fcs+=256}j+=fn;
      if(single)win=fcs;
      /* Block_Maximum_Size: no block makes more than the window, or 128 KiB; one larger than the stream's buffer (the window and two
         blocks) is too big for it, a smaller one is corrupt (ZSTD_decompressContinue, zstd 1.5.7) */
      var bmax=Math.min(win,131072),room=Math.min(fcs,win+2*bmax+64);
      for(;;){
        if(j+3>u.length)throw 'data';
        var hd=u[j]|u[j+1]<<8|u[j+2]<<16,last=hd&1,type=(hd>>1)&3,sz=hd>>3;j+=3;
        if(type<2&&sz>bmax)throw sz>room?'dst':'data';
        if(type===0){if(j+sz>u.length)throw 'data';for(var k=0;k<sz;k++)out.push(u[j+k]);j+=sz}
        else if(type===1){if(j>=u.length)throw 'data';for(k=0;k<sz;k++)out.push(u[j]);j+=1}
        else if(type===2){if(j+sz>u.length||sz>bmax)throw 'data';decBlock(u,j,j+sz,out,st,start,bmax);j+=sz}
        else throw 'data';
        if(last)break;
      }
      if(ck){
        if(j+4>u.length)throw 'data';
        var x=xxh64(out.slice(start));
        if(x[0]!==u[j]||x[1]!==u[j+1]||x[2]!==u[j+2]||x[3]!==u[j+3])return {bad:'checksum'};
        j+=4;
      }
      i=j;
    }
  }catch(e){if(typeof e!=='string')throw e;return {bad:e==='dst'||e==='mem'?e:'data'}}
  return {data:out.slice(0)};
}
function decBlock(b,i,e,out,st,start,bmax){
  var b0=out.length;
  var lt=b[i]&3,sf=(b[i]>>2)&3,n,L,cs,h=b[i]|b[i+1]<<8|b[i+2]<<16;
  if(lt<2){
    if(sf===0||sf===2){n=b[i]>>3;i+=1}else if(sf===1){n=(b[i]>>4)+(b[i+1]<<4);i+=2}else{n=(b[i]>>4)+(b[i+1]<<4)+(b[i+2]<<12);i+=3}
    if(lt===0){L=b.subarray(i,i+n);i+=n}else{L=new Uint8Array(n).fill(b[i]);i+=1}
  }else{
    var four=sf!==0;
    if(sf<2){n=(h>>4)&1023;cs=(h>>14)&1023;i+=3}
    else if(sf===2){h=h+b[i+3]*16777216;n=(h>>>4)&16383;cs=Math.floor(h/262144)&16383;i+=4}
    else{h=h+b[i+3]*16777216;n=(h>>>4)&262143;cs=Math.floor(h/4194304)+b[i+4]*1024;i+=5}
    var cend=i+cs,tab;
    if(lt===2){var ht=hufDTable(b,i);tab=st.huf=ht.tab;i+=ht.size}else{tab=st.huf;if(!tab)throw 'data'}
    var lits=[];
    if(!four)hufStream(b,i,cend,tab,lits,n);
    else{var s1=b[i]|b[i+1]<<8,s2=b[i+2]|b[i+3]<<8,s3=b[i+4]|b[i+5]<<8,seg=Math.floor((n+3)/4),p=i+6;
      hufStream(b,p,p+s1,tab,lits,seg);p+=s1;hufStream(b,p,p+s2,tab,lits,seg);p+=s2;hufStream(b,p,p+s3,tab,lits,seg);p+=s3;hufStream(b,p,cend,tab,lits,n-3*seg)}
    L=lits;i=cend;
  }
  if(n>bmax)throw 'data'; /* more literals than a block holds */
  var ns=b[i++];
  if(ns>=128){if(ns<255){ns=((ns-0x80)<<8)+b[i++]}else{ns=b[i]+(b[i+1]<<8)+0x7F00;i+=2}}
  var li=0;
  if(ns){
    var modes=b[i++],D0=dTables(),spec=[['ll',modes>>6&3,D0.ll,MaxLL],['of',modes>>4&3,D0.of,MaxOff],['ml',modes>>2&3,D0.ml,MaxML]];
    spec.forEach(function(m){
      if(m[1]===0)st[m[0]]=m[2];
      else if(m[1]===1){var sy=b[i++];st[m[0]]={s:new Int32Array([sy]),nb:new Int32Array(1),base:new Int32Array(1),log:0}}
      else if(m[1]===2){var nc=readNCount(b,i,m[3]);st[m[0]]=fseDTable(nc.norm,nc.log);i+=nc.size}
      else if(!st[m[0]])throw 'data';
    });
    var br=new BitR(b,i,e),TL=st.ll,TO=st.of,TM=st.ml,sL=br.read(TL.log),sO=br.read(TO.log),sM=br.read(TM.log),rep=st.rep;
    for(var s=0;s<ns;s++){
      var llc=TL.s[sL],oc=TO.s[sO],mlc=TM.s[sM];
      var ov=2**oc+br.read(oc),ml=ML_base[mlc]+br.read(ML_bits[mlc]),ll=LL_base[llc]+br.read(LL_bits[llc]),off;
      if(ov>3){off=ov-3;rep[2]=rep[1];rep[1]=rep[0];rep[0]=off}
      else{var r=ll===0?ov:ov-1;if(r===0)off=rep[0];else{off=r===3?rep[0]-1:rep[r];if(r>1)rep[2]=rep[1];rep[1]=rep[0];rep[0]=off}}
      if(li+ll>L.length)throw 'data';
      if(out.length-b0+ll+ml>bmax)throw 'dst';
      for(var q=0;q<ll;q++)out.push(L[li++]);
      if(!off||off>out.length-start)throw 'data';
      var from=out.length-off;for(q=0;q<ml;q++)out.push(out.b[from+q]);
      if(s<ns-1){sL=TL.base[sL]+br.read(TL.nb[sL]);sM=TM.base[sM]+br.read(TM.nb[sM]);sO=TO.base[sO]+br.read(TO.nb[sO])}
    }
  }
  while(li<L.length)out.push(L[li++]);
}
EXP.zstdFrame=zstdFrame;EXP.unzstd=unzstd;
})(typeof module!=='undefined'?module.exports:(function(){var E={};window.Phosphor.setup(function(P){P.debian.zstdFrame=E.zstdFrame;P.debian.unzstd=E.unzstd});return E})());
