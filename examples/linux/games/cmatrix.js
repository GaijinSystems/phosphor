/* PHOSPHOR-9 terminal: cmatrix, columns of characters falling down the glass, as the program of that name draws
   them. Written for this terminal; its usage and version texts are CMatrix 2.0's (Chris Allegretta and Abishek V Ashok, GNU GPL v3).
   Copyright (C) 2026 Gaijin Systems. GNU AGPL v3 or later; see LICENSE. */
(function(P){
'use strict';
function glyph(){return String.fromCharCode(33+Math.floor(Math.random()*94))}
P.command({names:['cmatrix'],run:function(a,raw,w){
  var args=w.slice(1),saver=false,delay=4;
  function usage(){P.say([' Usage: cmatrix -[abBcfhlsmVx] [-u delay] [-C color]',' -a: Asynchronous scroll',' -b: Bold characters on',' -B: All bold characters (overrides -b)',
    ' -c: Use Japanese characters as seen in the original matrix. Requires appropriate fonts',' -f: Force the linux $TERM type to be on',' -l: Linux mode (uses matrix console font)',
    ' -L: Lock mode (can be closed from another terminal)',' -o: Use old-style scrolling',' -h: Print usage and exit',' -n: No bold characters (overrides -b and -B, default)',
    ' -s: "Screensaver" mode, exits on first keystroke',' -x: X window mode, use if your xterm is using mtx.pcf',' -V: Print version information and exit',
    ' -u delay (0 - 10, default 4): Screen update delay',' -C [color]: Use this color for matrix (default green)',' -r: rainbow mode',' -m: lambda mode'])}
  for(var i=0;i<args.length;i++){ /* getopt over "abBcfhlLnrosmxkVM:u:C:t:" (cmatrix 2.0): -h, and any letter it does not know, print the usage; -V the version */
    var x=args[i];
    if(!/^-./.test(x))continue;
    for(var j=1;j<x.length;j++){
      var c=x.charAt(j),v;
      if('MuCt'.indexOf(c)>=0){v=j+1<x.length?x.slice(j+1):args[++i];
        if(c==='u'){var d=parseInt(v,10);if(!(d>=0&&d<=10)){P.typeLine(' Argument for -u must be between 0 and 10','err');return}delay=d}
        if(c==='C'&&!/^(green|red|blue|white|yellow|cyan|magenta|black)$/i.test(v||'')){P.say([' Invalid color selection',' Valid colors are green, red, blue, white, yellow, cyan, magenta and black.']);P.status(1);return}
        break}
      if(c==='V'){P.say([' CMatrix version 2.0 (compiled 11:42:14, Sep  8 2023)','Email: abishekvashok@gmail.com','Web: https://github.com/abishekvashok/cmatrix']);return}
      if(c==='s')saver=true;
      if('abBcfhlLnrosmxk'.indexOf(c)<0||c==='h'){usage();return}
    }
  }
  P.program(function(S,done){
    var drops=[],cells=[],over=false;
    function reset(){
      drops=[];cells=S.grid();
      for(var c=0;c<S.cols;c+=2)drops.push(fresh(c,true));
    }
    function fresh(c,first){return {c:c,y:first?-Math.floor(Math.random()*S.rows):-1-Math.floor(Math.random()*S.rows/2),len:3+Math.floor(Math.random()*(S.rows*.6)),slow:Math.random()<.4,tick:0}}
    function step(){
      drops.forEach(function(d,n){
        if(d.slow&&(d.tick++)%2)return;
        d.y++;
        if(d.y>=0&&d.y<S.rows)cells[d.y][d.c]=glyph();
        var tail=d.y-d.len;
        if(tail>=0&&tail<S.rows)cells[tail][d.c]=' ';
        if(tail>=S.rows)drops[n]=fresh(d.c,false);
        if(Math.random()<.04&&d.y>0&&d.y-1<S.rows&&d.y-1>tail)cells[d.y-1][d.c]=glyph(); /* a character in the trail changes its mind */
      });
      draw();
    }
    function draw(){S.drawGrid(cells,-1,0)}
    function stop(){if(over)return;over=true;S.close();done()}
    reset();
    S.every(Math.max(10,delay*10+10),step);
    draw();
    return {feed:function(k){if(saver||k==='q'||k==='Q'||k==='C-c'||k==='Escape')stop()},draw:draw,resize:function(){reset();draw()}};
  },{tty:'cmatrix'});
}});
})(window.Phosphor);
