/* PHOSPHOR-9 terminal: machine "dos-1988", FDISK, the fixed disk setup program of MS-DOS 3.30.
   Copyright (C) 2026 Gaijin Systems. GNU AGPL v3 or later; see LICENSE.
   One fixed disk of 615 cylinders, all of it the primary DOS partition, C:, active. FDISK 3.30 counts in cylinders
   (4.0 changed to megabytes). Its screens are laid out as MS-DOS 4.0's FDISK lays them out (its FDISK.MSG, which
   carries the 3.3 changes, with each message's row and column); the words are 4.0's messages (USA-MS.MSG, FDISK), in
   3.30's cylinders. What it changes is written when it ends, and then it restarts the machine; a primary partition
   that is not the one the disk had leaves nothing of C: behind (commands.js, wipe) */
Phosphor.setup(function(P){
'use strict';
var CYLS=615,ORIG={start:0,end:CYLS-1};
P.dos.fdisk=function(){
  var D={parts:[{type:'PRI',start:0,end:CYLS-1,active:true}],logical:[]},changed=false; /* parts: in the table's order, 1 to 4 */
  P.program(function(S,done){
    var V=null; /* the screen up now: {lines, field:{row,col,val,len,ok,enter}, esc} */
    function mid(t){return ' '.repeat(Math.max(0,Math.floor((80-t.length)/2)))+t}
    function size(p){return p.end-p.start+1}
    function pri(){return D.parts.filter(function(p){return p.type==='PRI'})[0]||null}
    function ext(){return D.parts.filter(function(p){return p.type==='EXT'})[0]||null}
    function free(lo,hi,used){ /* the largest run of cylinders from lo to hi that none of used has */
      var best=null,at=lo;
      used.slice().sort(function(a,b){return a.start-b.start}).concat([{start:hi+1,end:hi}]).forEach(function(u){
        if(u.start>at&&(!best||u.start-at>best.end-best.start+1))best={start:at,end:u.start-1};
        at=Math.max(at,u.end+1);
      });
      return best;
    }
    function table(){ /* Partition Status Type Start End Size, a row for each */
      var L=['Partition Status   Type    Start  End  Size'];
      D.parts.forEach(function(p,i){
        L.push('    '+(p.type==='PRI'?'C:':'  ')+' '+(i+1)+'      '+(p.active?'A':' ')+'    '+(p.type==='PRI'?'PRI DOS':'EXT DOS')+
          String(p.start).padStart(6)+String(p.end).padStart(5)+String(size(p)).padStart(6));
      });
      return L;
    }
    function drives(){ /* the logical drives, D: on */
      var L=['Drv Start  End  Size'];
      D.logical.forEach(function(d,i){L.push(String.fromCharCode(68+i)+':'+String(d.start).padStart(7)+String(d.end).padStart(5)+String(size(d)).padStart(6))});
      return L;
    }
    function screen(title,rows,foot,field,esc){ /* rows: [row, text] or [row, [lines]] */
      var L=[];for(var i=0;i<25;i++)L.push('');
      if(title)L[4]=mid(title);
      rows.forEach(function(r){[].concat(r[1]).forEach(function(t,i){L[r[0]+i]=t})});
      L[24]=foot||'Press ESC to return to FDISK Options';
      V={title:title,rows:rows,foot:foot,lines:L,field:field||null,esc:esc||menu};
      draw();
    }
    function draw(){
      var L=V.lines.slice(),f=V.field;
      if(f){L[f.row]=L[f.row].slice(0,f.col).padEnd(f.col)+'['+(f.right?f.val.padStart(f.len):f.val.padEnd(f.len))+']'}
      S.draw(L,f?f.row:24,f?f.col+1+(f.right?f.len:f.val.length):0);
    }
    function ask(row,col,len,def,ok,enter,right){return {row:row,col:col,len:len,val:def,def:def,ok:ok,enter:enter,right:right,fresh:true}}
    function yn(row,col,def,then){return ask(row,col,1,def,/^[YyNn]$/,function(v){then(v.toUpperCase()==='Y')})}
    function say(row,text,then){ /* a message, and ESC goes on */
      screen(V.title,V.rows.concat([[row,text]]),V.foot,null,then||menu);
    }
    var show=screen;
    var CUR=[6,'Current Fixed Disk Drive: 1'];

    function menu(){
      var rows=[[1,mid('Fixed Disk Setup Program Version 3.30')],[2,mid('(C)Copyright Microsoft Corp. 1983 - 1987')],CUR,[8,'Choose one of the following:'],
        [10,['    1. Create DOS partition or Logical DOS Drive','    2. Change Active Partition','    3. Delete DOS partition or Logical DOS Drive','    4. Display Partition Information']],
        [17,'Enter choice: ']];
      if(!D.parts.some(function(p){return p.active}))rows.push([20,['WARNING! No partitions are set active - disk 1 is not startable unless','a partition is set active']]);
      show('FDISK Options',rows,'Press ESC to return to DOS',ask(17,14,1,'1',/^[1-4]$/,function(v){[create,active,del,display][+v-1]()}),leave);
    }
    function choose(title,items,go){ /* a menu of its own: 1 to 3 */
      show(title,[CUR,[8,'Choose one of the following:'],[10,items],[17,'Enter choice: ']],null,ask(17,14,1,' ',/^[1-3]$/,function(v){if(v.trim())go[+v-1]()}),menu);
    }
    function create(){
      choose('Create DOS Partition or Logical DOS Drive',['    1. Create Primary DOS partition','    2. Create Extended DOS partition',
        '    3. Create logical DOS drive(s) in the Extended DOS partition'],[createPri,createExt,createLog]);
    }
    function createPri(){
      var t='Create Primary DOS Partition';
      if(pri()){show(t,[CUR,[9,table()]]);say(22,'Primary DOS partition already exists.');return}
      var room=free(0,CYLS-1,D.parts);
      if(!room){show(t,[CUR]);say(22,'No space to create a DOS partition.');return}
      var q='Partition and make the partition active (Y/N).....................? ';
      show(t,[CUR,[8,['Do you wish to use the maximum available size for a Primary DOS',q]]],null,
        yn(9,q.length,'Y',function(y){
          if(y){D.parts.forEach(function(p){p.active=false});D.parts.push({type:'PRI',start:room.start,end:room.end,active:true});sort();changed=true;restart();return}
          sized(t,room,'Enter partition size............................: ',function(n){
            D.parts.push({type:'PRI',start:room.start,end:room.start+n-1,active:false});sort();changed=true;
            show(t,[CUR,[9,table()]]);say(22,'Primary DOS partition created');
          });
        }));
    }
    function sized(t,room,q,then){ /* how many cylinders, the most there is room for offered */
      var max=room.end-room.start+1,rows=[CUR,[9,table()],[15,['Total disk space is '+String(CYLS).padStart(4)+' cylinders.','Maximum space available for partition is '+String(max).padStart(4)+' cylinders.']],[18,q]];
      (function again(msg){
        show(t,msg?rows.concat([[22,msg]]):rows,null,ask(18,q.length,5,String(max),/^\d$/,function(v){
          var n=parseInt(v,10);
          if(!n){again('Cannot create a zero size partition.');return}
          if(n>max){again('Requested partition size exceeds the maximum available space.');return}
          then(n);
        },true));
      })();
    }
    function createExt(){
      var t='Create Extended DOS Partition';
      if(!pri()){show(t,[CUR]);say(22,['Cannot create Extended DOS partition without','Primary DOS partition on disk 1.']);return}
      if(ext()){show(t,[CUR,[9,table()]]);say(22,'Extended DOS partition already exists.');return}
      var room=free(0,CYLS-1,D.parts);
      if(!room||D.parts.length>=4){show(t,[CUR,[9,table()]]);say(22,'No space to create a DOS partition.');return}
      sized(t,room,'Enter partition size............................: ',function(n){
        D.parts.push({type:'EXT',start:room.start,end:room.start+n-1,active:false});sort();changed=true;
        show(t,[CUR,[9,table()]]);say(22,'Extended DOS partition created',createLog);
      });
    }
    function createLog(){
      var t='Create Logical DOS Drive(s)',e=ext();
      if(!e){show(t,[CUR]);say(22,['Cannot create logical DOS drive without','an Extended DOS partition on the current drive.']);return}
      var room=free(e.start,e.end,D.logical),rows=[[6,D.logical.length?drives():['No logical drives defined']]];
      if(!room||D.logical.length>=23){show(t,rows);say(22,['All available space in the Extended DOS partition','is assigned to logical drives.']);return}
      var max=room.end-room.start+1,q='Enter logical drive size........................: ',all=rows.concat([[17,['Total partition size is '+String(size(e)).padStart(4)+' cylinders.','Maximum space available for logical drive is '+String(max).padStart(4)+' cylinders.']],[20,q]]);
      (function again(msg){
        show(t,msg?all.concat([[22,msg]]):all,null,ask(20,q.length,5,String(max),/^\d$/,function(v){
          var n=parseInt(v,10);
          if(!n){again('Cannot create a zero size partition.');return}
          if(n>max){again('Requested logical drive size exceeds the maximum available space.');return}
          D.logical.push({start:room.start,end:room.start+n-1});D.logical.sort(function(a,b){return a.start-b.start});changed=true;
          createLog2();
        },true));
      })();
      function createLog2(){show(t,[[6,drives()]]);say(22,'Logical DOS drive created, drive letters changed or added',createLog)}
    }
    function active(){
      var t='Change Active Partition',rows=[CUR,[9,table()],[15,'Total disk space is '+String(CYLS).padStart(4)+' cylinders.']];
      if(!D.parts.length){show(t,[CUR]);say(22,'No partitions to make active.');return}
      var p=pri();
      if(p&&p.active&&D.parts.length===1){show(t,rows);say(22,'The only startable partition on Drive 1 is already set active.');return}
      var q='Enter the number of the partition you want to make active.............: ';
      show(t,rows.concat([[18,q]]),null,ask(18,q.length,1,' ',/^[1-4]$/,function(v){
        var i=+v-1,x=D.parts[i];
        if(!x){active();return}
        if(x.type!=='PRI'){show(t,rows);say(22,'Partition selected ('+v+') is not startable, active partition not changed.');return}
        D.parts.forEach(function(y){y.active=y===x});changed=true;
        show(t,[CUR,[9,table()],[15,'Total disk space is '+String(CYLS).padStart(4)+' cylinders.']]);say(22,'Partition '+v+' made active');
      }));
    }
    function del(){
      choose('Delete DOS Partition or Logical DOS Drive',['    1. Delete Primary DOS partition','    2. Delete Extended DOS partition',
        '    3. Delete logical DOS drive(s) in the Extended DOS Partition'],[delPri,delExt,delLog]);
    }
    function warn(t,what,gone,then){ /* the partition table, the warning, and Y to go on */
      var rows=[CUR,[9,table()],[15,'Total disk space is '+String(CYLS).padStart(4)+' cylinders.'],
        [18,['Warning! Data in the '+what+' will be lost. Do you wish to','continue..........................? ']]];
      show(t,rows,null,yn(19,35,'N',function(y){
        if(!y){menu();return}
        then();changed=true;
        show(t,[CUR,[9,table()],[15,'Total disk space is '+String(CYLS).padStart(4)+' cylinders.']]);say(22,gone);
      }));
    }
    function delPri(){
      var t='Delete Primary DOS Partition',p=pri();
      if(!p){show(t,[CUR]);say(22,'No Primary DOS partition to delete.');return}
      if(ext()){show(t,[CUR,[9,table()]]);say(22,['Cannot delete Primary DOS partition on drive 1','when an Extended DOS partition exists.']);return}
      warn(t,'Primary DOS partition','Primary DOS partition deleted',function(){D.parts.splice(D.parts.indexOf(p),1)});
    }
    function delExt(){
      var t='Delete Extended DOS Partition',e=ext();
      if(!e){show(t,[CUR]);say(22,'No Extended DOS partition to delete.');return}
      if(D.logical.length){show(t,[CUR,[9,table()]]);say(22,'Cannot delete Extended DOS partition while logical drives exist.');return}
      warn(t,'Extended DOS partition','Extended DOS partition deleted',function(){D.parts.splice(D.parts.indexOf(e),1)});
    }
    function delLog(){
      var t='Delete Logical DOS Drive';
      if(!ext()||!D.logical.length){show(t,[[6,['No logical drives defined']]]);say(22,'No logical drives to delete.');return}
      var q='What drive do you wish to delete..............................? ',rows=[[6,drives()],[18,['Warning! Data in the logical DOS drive will be lost.',q]]];
      show(t,rows,null,ask(19,q.length,1,' ',/^[A-Za-z]$/,function(v){
        var i=v.toUpperCase().charCodeAt(0)-68;
        if(!D.logical[i]){delLog();return}
        var q2='Are you sure (Y/N)..............................? ';
        show(t,rows.concat([[20,q2]]),null,yn(20,q2.length,'N',function(y){
          if(!y){menu();return}
          D.logical.splice(i,1);changed=true;
          show(t,[[6,D.logical.length?drives():['No logical drives defined']]]);say(22,'Drive deleted',D.logical.length?delLog:menu);
        }));
      }));
    }
    function display(){
      var t='Display Partition Information',rows=[CUR,[9,D.parts.length?table():['No partitions defined']],[15,'Total disk space is '+String(CYLS).padStart(4)+' cylinders.']];
      if(ext()&&D.logical.length){
        var q='Do you want to display logical drive information? ';
        show(t,rows.concat([[17,['The Extended DOS partition contains logical DOS drives.',q]]]),null,yn(18,q.length,'Y',function(y){
          if(!y){menu();return}
          show('Display Logical DOS Drive Information',[[6,drives()]]);
        }));
        return;
      }
      show(t,rows);
    }
    function sort(){D.parts.sort(function(a,b){return a.start-b.start})}
    function leave(){
      if(!changed){S.close();done();return}
      restart();
    }
    function restart(){ /* what changed is written, and the machine starts again from a diskette in A: */
      V={lines:['','','','','','','','','','','','','','','','','','','','','','','','',''],field:null,esc:null,any:true};
      V.lines[10]=mid('System will now restart');V.lines[12]='Insert DOS diskette in drive A:';V.lines[13]='Press any key when ready . . .';
      draw();
    }
    function finish(){
      var p=pri();
      if(!p||p.start!==ORIG.start||p.end!==ORIG.end)P.dos.wipe(); /* not the partition C: was on: nothing of it is found */
      S.close();done();
      P.queue(function(){P.dos.restart()});
    }
    menu();
    return {draw:draw,feed:function(k){
      if(k==='C-c'&&!V.any){S.close();done();return} /* ^C: DOS ends it there, with nothing written */
      if(V.any){if(k.length===1||k==='Enter'||k==='Escape'||k==='C-c')finish();return}
      if(k==='Escape'){if(V.esc)V.esc();return}
      var f=V.field;
      if(!f)return;
      if(k==='Enter'){f.enter(f.val.trim()?f.val.trim():f.def.trim());return}
      if(k==='Backspace'){f.val=f.val.slice(0,-1);f.fresh=false;draw();return}
      if(k.length===1&&f.ok.test(k)){
        if(f.fresh||f.len===1)f.val='';
        f.fresh=false;
        if(f.val.length<f.len)f.val+=k.toUpperCase();
        draw();
      }
    }};
  },{fit:[80,25]});
};
});
