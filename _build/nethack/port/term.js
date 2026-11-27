/* vt100 subset for the fixed termcap in fakecap.c: what NetHack's tty port sends. */
function $vt(cols,rows){
  var T={cols:cols,rows:rows,x:0,y:0,wrap:false,g:false,st:0,par:'',scr:[]};
  var DEC={'`':'◆',a:'▒',f:'°',g:'±',j:'┘',k:'┐',l:'┌',m:'└',n:'┼',
    o:'⎺',p:'⎻',q:'─',r:'⎼',s:'⎽',t:'├',u:'┤',v:'┴',w:'┬',x:'│',
    y:'≤',z:'≥','{':'π','|':'≠','}':'£','~':'·'};
  function blank(){return new Array(cols).fill(' ')}
  for(var i=0;i<rows;i++)T.scr.push(blank());
  function scroll(){T.scr.shift();T.scr.push(blank())}
  function lf(){if(T.y===rows-1)scroll();else T.y++}
  function csi(f){
    var p=T.par.replace(/^\?/,'').split(';').map(function(v){return v===''?0:+v}),n=p[0]||1,i;
    T.wrap=false;
    if(T.par.charAt(0)==='?')return;
    switch(f){
    case 'H':case 'f':T.y=Math.min(rows-1,Math.max(0,(p[0]||1)-1));T.x=Math.min(cols-1,Math.max(0,(p[1]||1)-1));break;
    case 'A':T.y=Math.max(0,T.y-n);break;
    case 'B':T.y=Math.min(rows-1,T.y+n);break;
    case 'C':T.x=Math.min(cols-1,T.x+n);break;
    case 'D':T.x=Math.max(0,T.x-n);break;
    case 'K':
      if(p[0]===0)for(i=T.x;i<cols;i++)T.scr[T.y][i]=' ';
      else if(p[0]===1)for(i=0;i<=T.x;i++)T.scr[T.y][i]=' ';
      else T.scr[T.y]=blank();
      break;
    case 'J':
      if(p[0]===0){for(i=T.x;i<cols;i++)T.scr[T.y][i]=' ';for(i=T.y+1;i<rows;i++)T.scr[i]=blank()}
      else if(p[0]===1){for(i=0;i<T.y;i++)T.scr[i]=blank();for(i=0;i<=T.x;i++)T.scr[T.y][i]=' '}
      else for(i=0;i<rows;i++)T.scr[i]=blank();
      break;
    }
  }
  T.put=function(c){ /* one byte */
    if(T.st===1){ /* after ESC */
      if(c===91){T.st=2;T.par='';return}
      T.st=c===40||c===41?3:0;return;
    }
    if(T.st===2){
      if(c>=0x40&&c<=0x7e){T.st=0;csi(String.fromCharCode(c))}
      else T.par+=String.fromCharCode(c);
      return;
    }
    if(T.st===3){T.st=0;return}
    switch(c){
    case 27:T.st=1;return;
    case 13:T.x=0;T.wrap=false;return;
    case 10:lf();T.x=0;T.wrap=false;return; /* the tty adds the CR (onlcr) */
    case 8:if(T.x>0)T.x--;T.wrap=false;return;
    case 9:T.x=Math.min(cols-1,(T.x+8)&~7);T.wrap=false;return;
    case 14:T.g=true;return;
    case 15:T.g=false;return;
    case 7:case 0:return;
    }
    if(c<32||c===127)return;
    if(T.wrap){T.x=0;lf();T.wrap=false}
    var ch=String.fromCharCode(c);
    if(T.g&&DEC[ch])ch=DEC[ch];
    T.scr[T.y][T.x]=ch;
    if(T.x===cols-1)T.wrap=true;else T.x++;
  };
  T.write=function(b){for(var i=0;i<b.length;i++)T.put(b[i])};
  T.lines=function(){return T.scr.map(function(r){return r.join('').replace(/ +$/,'')})};
  return T;
}
if(typeof module!=='undefined')module.exports=$vt;
