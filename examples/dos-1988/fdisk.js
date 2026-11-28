/* PHOSPHOR-9 terminal: machine "dos-1988", FDISK, the fixed disk setup program of MS-DOS 3.30.
   Copyright (C) 2026 Gaijin Systems. GNU AGPL v3 or later; see LICENSE.
   One fixed disk of 614 cylinders (the AT's type 2 drive, 615, less the last, which the BIOS keeps for its tests), all
   of it the primary DOS partition, C:, active. FDISK 3.30 counts in cylinders. Its screens are MS-DOS 3.30's own, as its
   FDISK.COM draws them: every line from the left edge, the program's name and copyright only on the first screen, each
   question's answer in brackets with the cursor on it, what was wrong on line 23, and ESC on line 24. Logical drives are
   made only straight after an Extended DOS partition (3.30's menu has no choice for them), and deleted from the delete
   menu while there are some. What it changes is written when it ends (and kept, as the disk keeps it), and then it
   restarts the machine. Once the primary DOS partition has gone, C:'s files have gone with it, and a partition made
   where it was has no file system until FORMAT (commands.js, newTable) */
Phosphor.setup(function(P){
'use strict';
var CYLS=614;
P.dos.fdisk=function(){
  var D=P.dos.table(),changed=false,first=true; /* parts: in the table's order, 1 to 4 */
  P.program(function(S,done){
    var V=null; /* the screen up now: {lines, field:{row,col,val,len,ok,enter}, esc} */
    function size(p){return p.end-p.start+1}
    function c4(n){return String(n).padStart(4)}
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
      var L=['Partition Status   Type  Start  End Size'];
      D.parts.forEach(function(p,i){
        L.push((p.type==='PRI'?' C: ':'    ')+(i+1)+'        '+(p.active?'A':' ')+'   '+(p.type==='PRI'?'PRI DOS':'EXT DOS')+
          String(p.start).padStart(6)+String(p.end).padStart(5)+String(size(p)).padStart(5));
      });
      return L;
    }
    function drives(gone){ /* the logical drives, D: on; those in gone shown as deleted, until the screen is left */
      var L=['Drv Start End  Size'];
      D.logical.forEach(function(d,i){L.push(' '+String.fromCharCode(68+i)+':'+(gone&&gone.indexOf(d)>=0?' drive deleted':String(d.start).padStart(5)+String(d.end).padStart(6)+String(size(d)).padStart(5)))});
      return L;
    }
    function screen(title,rows,foot,field,esc){ /* rows: [row, text] or [row, [lines]]; the title on line 4, or on 0 for the logical drives' screens */
      var L=[];for(var i=0;i<25;i++)L.push('');
      if(first){L[1]='Fixed Disk Setup Program Version 3.30';L[2]='(C)Copyright Microsoft Corp. 1987';first=false}
      if(title)L[/Logical DOS Drive/.test(title)?0:4]=title;
      rows.forEach(function(r){[].concat(r[1]).forEach(function(t,i){L[r[0]+i]=t})});
      L[24]=foot||'Press ESC to return to FDISK Options';
      V={title:title,rows:rows,foot:foot,lines:L,field:field||null,esc:esc||menu};
      draw();
    }
    function draw(){
      var L=V.lines.slice(),f=V.field;
      if(f){L[f.row]=L[f.row].slice(0,f.col).padEnd(f.col)+'['+(f.right?f.val.padStart(f.len):f.val.padEnd(f.len))+']'}
      S.draw(L,f?f.row:24,f?f.col+f.len:39); /* the cursor on the answer's last place; with no question, after ESC's line */
    }
    function ask(row,col,len,def,ok,enter,right){return {row:row,col:col,len:len,val:def,def:def,ok:ok,enter:enter,right:right,fresh:true}}
    function yn(row,col,def,then){return ask(row,col,1,def,/^[YyNn]$/,function(v){then(v.toUpperCase()==='Y')})}
    function wrong(a,b){ /* the same question again, with what was wrong: one line on 23, or two on 22 and 23 */
      screen(V.title,V.rows,V.foot,V.field,V.esc);
      if(b===undefined){V.lines[23]=a}else{V.lines[22]=a;V.lines[23]=b}
      draw();
    }
    function say(title,rows,msg,then){screen(title,rows.concat(msg?[[22,msg]]:[]),null,null,then||menu)} /* a message, and ESC goes on */
    var CUR=[6,'Current Fixed Disk Drive: 1'];
    function choice(n,go){ /* a menu's answer: one of 1 to n, a number that is none of them, or something else */
      return function(v,f){
        if(!/^\d$/.test(v)){wrong('Invalid entry, please enter 1-'+n+'.');return}
        if(+v<1||+v>n){wrong(v+' is not a choice. Please enter 1-'+n+'.');return}
        go[+v-1]();
      };
    }

    function menu(){
      var rows=[CUR,[8,'Choose one of the following:'],
        [10,['    1. Create DOS partition','    2. Change Active Partition','    3. Delete DOS partition','    4. Display Partition Information']],[18,'Enter choice: ']];
      if(D.parts.length&&!D.parts.some(function(p){return p.active}))rows.push([22,'WARNING! No partitions marked active']);
      screen('FDISK Options',rows,'Press ESC to return to DOS',ask(18,14,1,'1',/^\S$/,choice(4,[create,active,del,display])),leave);
    }
    function create(){
      screen('Create DOS Partition',[CUR,[10,['    1. Create Primary DOS partition','    2. Create Extended DOS partition']],[18,'Enter choice: ']],null,
        ask(18,14,1,'1',/^\S$/,choice(2,[createPri,createExt])));
    }
    function sized(t,room,rows,then){ /* how many cylinders, the most there is room for offered */
      var max=room.end-room.start+1;
      screen(t,rows.concat([[14,['Total disk space is '+c4(CYLS)+' cylinders.','Maximum space available for partition','is '+c4(max)+' cylinders.']],
        [18,'Enter partition size...........: ']]),null,
        ask(18,33,4,String(max),/^\d$/,function(v){
          var n=parseInt(v,10);
          if(!n){wrong('Can not create a zero cylinder partition','');return}
          if(n>max){wrong('Requested partition size exceeds the','maximum available space.');return}
          then(n);
        },true));
    }
    function createPri(){
      var t='Create Primary DOS Partition';
      if(pri()){say(t,[CUR,[18,'Primary DOS partition already exists.']]);return}
      var room=free(0,CYLS-1,D.parts);
      if(!room||D.parts.length>=4){say(t,[CUR,[8,table()],[18,'No space to create a DOS partition.']]);return} /* as for an Extended DOS partition */
      screen(t,[CUR,[8,['Do you wish to use the maximum size','for a DOS partition and make the DOS','partition active (Y/N).........? ']]],null,
        yn(10,33,'Y',function(y){
          if(y){D.parts.forEach(function(p){p.active=false});D.parts.push({type:'PRI',start:room.start,end:room.end,active:true});sort();changed=true;restart();return}
          sized(t,room,[CUR].concat(D.parts.length?[[8,table()]]:[[22,'No partitions defined']]),function(n){
            D.parts.push({type:'PRI',start:room.start,end:room.start+n-1,active:false});sort();changed=true;
            say(t,[CUR,[8,table()]],'Primary DOS partition created');
          });
        }));
    }
    function createExt(){
      var t='Create Extended DOS Partition';
      if(!pri()){say(t,[CUR,[22,['Can not create Extended DOS partition','without Primary DOS partition on disk 1.']]]);return}
      if(ext()){say(t,[CUR,[8,table()],[18,'Extended DOS partition already exists.']]);return}
      var room=free(0,CYLS-1,D.parts);
      if(!room||D.parts.length>=4){say(t,[CUR,[8,table()],[18,'No space to create a DOS partition.']]);return}
      sized(t,room,[CUR,[8,table()]],function(n){
        D.parts.push({type:'EXT',start:room.start,end:room.start+n-1,active:false});sort();changed=true;
        say(t,[CUR,[8,table()]],'Extended DOS partition created',createLog);
      });
    }
    function createLog(made){ /* straight after the Extended DOS partition: its logical drives, one after another */
      var t='Create Logical DOS Drive(s)',e=ext(),room=free(e.start,e.end,D.logical),
        rows=[D.logical.length?[2,drives()]:[10,'No logical drives defined']].concat(made?[[22,['Logical DOS drive created, drive letters','changed or added']]]:[]);
      if(!room||D.logical.length>=23){say(t,rows.concat([[18,['All available space in the Extended DOS','partition is assigned to logical drives.']]]));return}
      var max=room.end-room.start+1;
      screen(t,rows.concat([[15,'Total partition size is '+c4(size(e))+' cylinders.'],[17,['Maximum space available for logical','drive is '+c4(max)+' cylinders.']],
        [20,'Enter logical drive size........: ']]),null,ask(20,34,4,String(max),/^\d$/,function(v){
        var n=parseInt(v,10); /* the refusals in 3.30's FDISK.COM: the zero-cylinder one as for a partition, and the logical drive's own */
        if(!n){wrong('Can not create a zero cylinder partition','');return}
        if(n>max){wrong('Requested logical drive size exceeds','the maximum available space.');return}
        D.logical.push({start:room.start,end:room.start+n-1});D.logical.sort(function(a,b){return a.start-b.start});changed=true;
        createLog(true);
      },true));
    }
    function active(){
      var t='Change Active Partition',n=D.parts.length,p=pri();
      if(!n){say(t,[CUR],'No partitions to make active.');return}
      var rows=function(){return [CUR,[8,table()],[14,'Total disk space is '+c4(CYLS)+' cylinders.']]};
      if(p&&p.active&&n===1){say(t,[CUR,[8,table()],[22,['The only bootable partition on Drive 1','is already marked active.']]]);return}
      screen(t,rows().concat([[16,['Enter the number of the partition you','want to make active...............: ']]]),null,ask(17,36,1,' ',/^\S$/,function(v){
        var x=/^\d$/.test(v)&&D.parts[+v-1];
        if(!x){wrong('Invalid entry, please enter 1-'+n+'.');return}
        if(x.type!=='PRI'){wrong('Partition selected ('+v+') is not bootable,','active partition not changed.');return}
        D.parts.forEach(function(y){y.active=y===x});changed=true;
        say(t,rows(),'Partition '+v+' made active');
      }));
    }
    function del(){
      var t='Delete DOS Partition',lg=!!ext()&&D.logical.length>0;
      if(!D.parts.length){say(t,[CUR],'No partitions to delete.');return}
      screen(t,[CUR,[8,'Choose one of the following:'],[10,['    1.  Delete Primary DOS partition','    2.  Delete Extended DOS partition'].concat(lg?['    3.  Delete logical DOS drive(s) in','        the Extended DOS Partition']:[])],
        [18,'Enter choice: ']],null,ask(18,14,1,' ',/^\S$/,choice(lg?3:2,[delPri,delExt,delLog])));
    }
    function warn(t,what,gone,then){ /* the partition table, the warning, and Y to go on */
      screen(t,[CUR,[8,table()],[18,['Warning! Data in the '+what+' DOS','partition will be lost. Do you wish','to continue.......................? ']]],null,yn(20,36,'N',function(y){
        if(!y){menu();return}
        then();changed=true;
        say(t,[CUR].concat(D.parts.length?[[8,table()]]:[]),gone);
      }));
    }
    function delPri(){
      var t='Delete Primary DOS Partition',p=pri();
      if(!p){say(t,[CUR,[8,table()],[18,'No Primary DOS partition to delete.']]);return} /* on line 18, as 3.30's FDISK.COM puts it */
      if(ext()){say(t,[CUR,[8,table()],[18,['Can not delete Primary DOS partition on','drive 1 when Extended partition exists']]]);return}
      warn(t,'Primary','Primary DOS partition deleted',function(){D.parts.splice(D.parts.indexOf(p),1);D.lost=true});
    }
    function delExt(){
      var t='Delete Extended DOS Partition',e=ext();
      if(!e){say(t,[CUR,[8,table()],[18,'No Extended DOS partition to delete.']]);return}
      if(D.logical.length){say(t,[CUR,[8,table()],[22,['Can not delete Extended DOS partition','while logical drives exist.']]]);return}
      warn(t,'Extended','Extended DOS partition deleted',function(){D.parts.splice(D.parts.indexOf(e),1)});
    }
    function delLog(){ /* a drive at a time, each shown as deleted until the screen is left; then the letters as they are now */
      var t='Delete Logical DOS Drive',e=ext(),gone=[];
      function left(){
        if(!gone.length){menu();return}
        D.logical=D.logical.filter(function(d){return gone.indexOf(d)<0});changed=true;
        say(t,[D.logical.length?[2,drives()]:[10,'No logical drives defined'],[15,'Total partition size is '+c4(size(e))+' cylinders.'],[18,['Drive letters have been changed','or deleted']]]);
      }
      (function which(){
        var base=[[2,drives(gone)],[15,'Total partition size is '+c4(size(e))+' cylinders.']],
          q=[17,['Warning! Data in the logical DOS drive','will be lost. What drive do you wish','to delete.........................? ']];
        if(gone.length===D.logical.length){say(t,[[2,drives(gone)],[15,base[1][1]],[16,['All logical drives deleted in the','Extended DOS partition']]],null,left);return}
        var hi=String.fromCharCode(67+D.logical.length);
        screen(t,base.concat([q]),null,ask(19,36,1,' ',/^\S$/,function(v){
          var d=/^[a-z]$/i.test(v)?D.logical[v.toUpperCase().charCodeAt(0)-68]:null;
          if(!/^[a-z]$/i.test(v)){wrong('Invalid entry, please enter D-'+hi+'.');return}
          if(!d||gone.indexOf(d)>=0){wrong(v.toUpperCase()+' is not a choice. Please enter D-'+hi+'.');return}
          screen(t,base.concat([[17,q[1].slice(0,2).concat([q[1][2]+'['+v+']'])],[21,'Are you sure......................? ']]),null,yn(21,36,'N',function(y){
            if(y)gone.push(d);
            which();
          }),left);
        }),left);
      })();
    }
    function display(){
      var t='Display Partition Information';
      if(!D.parts.length){say(t,[CUR],'No partitions defined');return}
      var rows=[CUR,[8,table()],[14,'Total disk space is '+c4(CYLS)+' cylinders.']];
      if(ext()&&D.logical.length){
        screen(t,rows.concat([[18,['The Extended DOS partition contains','logical DOS drives. Do you want to','display logical drive information?  ']]]),null,yn(20,36,'Y',function(y){
          if(!y){menu();return}
          say('Display Logical DOS Drive Information',[[2,drives()]]);
        }));
        return;
      }
      say(t,rows);
    }
    function sort(){D.parts.sort(function(a,b){return a.start-b.start})}
    function leave(){
      if(!changed){S.close();done();return}
      restart();
    }
    function restart(){ /* what changed is written, and the machine starts again: FDISK asks for the DOS diskette, which nobody puts in A:, so it starts from C: */
      if(P.dos.locked()){ /* destroy: no (commands.js, locked): the master boot record will not be written. FDISK clears
        the screen, says so on line 22 (MS-DOS 4.0's INT13.C, write_boot_record, and FDISK.SKL's "Error writing fixed
        disk", which 3.30's FDISK.COM has too, on line 22) and ends, the table on the disk as it was */
        S.close();P.typeLine('');P.typeLine('Error writing fixed disk.');done();return;
      }
      V={lines:['','','','','','','','','','','','','','','','','','','','','','','','',''],field:null,esc:null,any:true};
      V.lines[13]='System will now restart';V.lines[15]='Insert DOS diskette in drive A:';V.lines[16]='Press any key when ready . . .';
      S.draw(V.lines,16,30);
    }
    function finish(){
      P.dos.newTable(D);
      S.close();done();
      P.queue(function(){P.dos.restart()});
    }
    menu();
    return {draw:function(){if(V.any)S.draw(V.lines,16,30);else draw()},feed:function(k){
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
        if(f.val.length<f.len)f.val+=k;
        draw();
      }
    }};
  },{fit:[80,25]});
};
});
