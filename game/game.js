'use strict';
/* The Cartographer's Last Light — a one-room escape game.
   One frame, three locks: a keypad, three symbol dials, a brass key.
   Every clue is in plain sight: the chart, the book spines, the rug. */
const cv=document.getElementById('c'),x=cv.getContext('2d');
const W=1280,H=720,shot=new URLSearchParams(location.search).get('shot');
let mouse={x:0,y:0},hover=null,panel=null,started=false,escaped=false,startT=0,elapsed=0,hints=0,muted=false;
let msg='The storm cut the lamp. Three locks hold the door — find your way out before dawn.';
let inv=[],sel=null;
const S={rug:false,drawer:false,chart:false,books:false,clock:false,keypad:false,dial:false,brass:false};
const keypad={entry:'',shake:0},dial={v:[0,0,0]}; // symbols: 0 sun 1 moon 2 wave 3 star ; answer sun,moon,wave
const SYM=['☀','☾','≈','★'],SYMN=['sun','moon','wave','star'];
let AC=null;function beep(f,d=.09,type='sine',g=.05){if(muted)return;try{AC=AC||new(window.AudioContext||window.webkitAudioContext)();const o=AC.createOscillator(),gn=AC.createGain();o.type=type;o.frequency.value=f;gn.gain.setValueAtTime(g,AC.currentTime);gn.gain.exponentialRampToValueAtTime(.0001,AC.currentTime+d);o.connect(gn).connect(AC.destination);o.start();o.stop(AC.currentTime+d);}catch(e){}}
const snd={click:()=>beep(660,.05,'triangle'),pick:()=>{beep(880,.08);setTimeout(()=>beep(1320,.1),70)},unlock:()=>{[523,784,1046].forEach((f,i)=>setTimeout(()=>beep(f,.14,'triangle',.07),i*90))},bad:()=>beep(160,.18,'sawtooth',.04),creak:()=>beep(110,.35,'sawtooth',.03)};
function rr(a,b,w,h,r){x.beginPath();x.roundRect(a,b,w,h,r)}
function rect(a,b,w,h,c){x.fillStyle=c;x.fillRect(a,b,w,h)}
function txt(s,a,b,size=20,c='#f3e9d2',align='left',bold=false,font='Georgia'){x.fillStyle=c;x.font=(bold?'bold ':'')+size+'px '+font+',serif';x.textAlign=align;x.textBaseline='middle';x.fillText(s,a,b)}
function line(a,b,c,d,col,w=2){x.strokeStyle=col;x.lineWidth=w;x.beginPath();x.moveTo(a,b);x.lineTo(c,d);x.stroke()}
function circ(a,b,r,c){x.fillStyle=c;x.beginPath();x.arc(a,b,r,0,7);x.fill()}
function grad(a,b,c,d,stops){const g=x.createLinearGradient(a,b,c,d);stops.forEach(s=>g.addColorStop(s[0],s[1]));return g}
const hot=[
 {id:'chart',x:118,y:118,w:300,h:208,label:'Nautical chart'},
 {id:'shelf',x:452,y:128,w:196,h:250,label:'Bookshelf'},
 {id:'clock',x:690,y:104,w:118,h:210,label:'Wall clock'},
 {id:'desk',x:150,y:428,w:330,h:150,label:'Cartographer’s desk'},
 {id:'rug',x:470,y:560,w:330,h:74,label:'Woven rug'},
 {id:'door',x:958,y:150,w:238,h:430,label:'Locked door · Lock 3'},
 {id:'keypad',x:966,y:296,w:86,h:112,label:'Lock 1 · Keypad'},
 {id:'dial',x:1062,y:296,w:126,h:112,label:'Lock 2 · Symbol dials'},
 {id:'window',x:36,y:120,w:64,h:250,label:'Storm window'},
];
function has(id){return inv.some(i=>i.id===id)}
function give(id,name,icon){if(!has(id)){inv.push({id,name,icon});snd.pick()}}
function locksDone(){return (S.keypad?1:0)+(S.dial?1:0)+(S.brass?1:0)}
function say(s){msg=s}
function tryEscape(){if(locksDone()===3&&!escaped){escaped=true;elapsed=(performance.now()-startT)/1000;panel=null;snd.creak();setTimeout(snd.unlock,250);say('Dawn breaks over the harbour. You are out — the lamp can be lit again.');}}
function act(id){
 if(!started||escaped)return;
 snd.click();
 if(id==='rug'){if(!S.rug){S.rug=true;give('smallkey','Small key','🗝');say('Under the rug: a small iron key, hidden where anyone might look. Added to inventory.');}else say('Only dust and a faded compass rose woven into the rug.');}
 else if(id==='desk'){if(!S.drawer){if(has('smallkey')){S.drawer=true;inv=inv.filter(i=>i.id!=='smallkey');give('crank','Brass crank','⚙');say('The small key opens the desk drawer: a brass crank and a note — “The chart remembers the numbers.”');}else say('The desk drawer is locked. A small keyhole glints in the lamplight.');}else say('Ink, dividers, and charts of a coastline that no longer exists.');}
 else if(id==='chart'){S.chart=true;say('The chart, in plain sight: lighthouse bearings “47 — 29”, circled twice in red ink.');}
 else if(id==='shelf'){S.books=true;say('Three book spines are gilded, left to right: ☀ sun · ☾ moon · ≈ wave. The rest are plain.');}
 else if(id==='clock'){if(!S.clock){if(has('crank')){S.clock=true;inv=inv.filter(i=>i.id!=='crank');give('brasskey','Brass key','🔑');say('The crank winds the clock. As it chimes, a brass key drops from behind the case!');}else say('The clock stopped at midnight. Its winding square is empty — something crank-shaped fits.');}else say('The clock ticks again, steady as a heartbeat.');}
 else if(id==='window'){say('Rain needles the glass. The harbour lamp is dark. Dawn is your deadline.');}
 else if(id==='keypad'){if(S.keypad)say('Lock 1 is open. The keypad glows green.');else panel='keypad';}
 else if(id==='dial'){if(S.dial)say('Lock 2 is open: sun, moon, wave.');else panel='dial';}
 else if(id==='door'){if(!S.brass){if(has('brasskey')){S.brass=true;inv=inv.filter(i=>i.id!=='brasskey');snd.unlock();say('The brass key turns with a deep clunk. Lock 3 is open.');tryEscape();}else say('Lock 3 is a heavy brass keyhole. You need its key.');}else tryEscape();}
}
function keypadPress(k){
 if(k==='C'){keypad.entry='';snd.click();return}
 if(k==='⌫'){keypad.entry=keypad.entry.slice(0,-1);snd.click();return}
 if(keypad.entry.length>=4)return;
 keypad.entry+=k;beep(500+ +k*40,.06,'triangle');
 if(keypad.entry.length===4){
   if(keypad.entry==='4729'){S.keypad=true;panel=null;snd.unlock();say('4-7-2-9. Lock 1 clicks open — the chart told the truth.');tryEscape();}
   else{keypad.shake=14;snd.bad();say('Wrong code. The keypad buzzes. A clue in this room knows the numbers…');keypad.entry='';}
 }
}
function dialTurn(i){dial.v[i]=(dial.v[i]+1)%4;beep(420+i*120,.07,'triangle');
 if(dial.v.join()=== '0,1,2'){S.dial=true;panel=null;snd.unlock();say('Sun, moon, wave — the gilded spines were right. Lock 2 springs open.');tryEscape();}}
/* ---------- drawing the room ---------- */
function drawRoom(t){
 rect(0,0,W,H,grad(0,0,0,H,[[0,'#16283f'],[.62,'#1d3448'],[1,'#0d1622']]));
 // wall panels + wainscot
 for(let i=0;i<9;i++){x.strokeStyle='rgba(255,255,255,.045)';x.lineWidth=2;x.strokeRect(24+i*140,54,124,470)}
 rect(0,520,W,10,'#3a2a1c');rect(0,530,W,190,grad(0,530,0,H,[[0,'#4a3320'],[1,'#2b1d11']]));
 for(let i=0;i<14;i++)line(i*96,530,i*96-40,H,'rgba(0,0,0,.35)',3);
 // lamp glow
 const g=x.createRadialGradient(640,300,60,640,300,720);g.addColorStop(0,'rgba(255,190,90,.20)');g.addColorStop(1,'rgba(0,0,0,0)');rect(0,0,W,H,g);
 drawWindow(t);drawChart();drawShelf();drawClock(t);drawDesk();drawRug();drawDoor(t);
 // hanging lamp
 line(640,0,640,66,'#111',4);circ(640,84,20,'#f7c873');circ(640,84,11,'#ffe9b0');
 x.beginPath();x.moveTo(606,72);x.lineTo(674,72);x.lineTo(656,44);x.lineTo(624,44);x.closePath();x.fillStyle='#274b63';x.fill();
}
function drawWindow(t){
 rr(36,120,64,250,30);x.fillStyle=grad(0,120,0,370,[[0,'#0a1a30'],[1,'#1d3d5c']]);x.fill();x.strokeStyle='#5b4326';x.lineWidth=6;x.stroke();
 circ(78,168,17,'#e8eef2');circ(70,162,15,'#12283f');
 for(let i=0;i<26;i++){const px=44+(i*37)%48,py=130+((i*53+t*90)%230);line(px,py,px-5,py+16,'rgba(170,210,240,.55)',2)}
 line(68,120,68,370,'#5b4326',5);line(36,245,100,245,'#5b4326',5);
 txt('STORM',68,392,13,'#9fc3dd','center',true);
}
function drawChart(){
 rr(112,112,312,220,6);x.fillStyle='#6b4a26';x.fill();rr(122,122,292,200,4);x.fillStyle='#e9dcc0';x.fill();
 // coastline + sea
 x.fillStyle='#bcd3d8';x.fillRect(122,122,292,200);
 x.beginPath();x.moveTo(122,300);x.bezierCurveTo(200,240,230,300,300,235);x.bezierCurveTo(350,190,390,220,414,180);x.lineTo(414,322);x.lineTo(122,322);x.closePath();x.fillStyle='#e3d3a8';x.fill();
 x.strokeStyle='rgba(90,120,140,.5)';for(let i=0;i<5;i++){x.beginPath();x.arc(180+i*48,190+((i*29)%50),16,0,7);x.stroke()}
 // lighthouse + beams + bearings (the clue, plain sight)
 rect(330,196,16,52,'#8c3b2e');rect(330,210,16,9,'#f3e9d2');rect(330,228,16,9,'#f3e9d2');circ(338,190,8,'#f7c873');
 x.fillStyle='rgba(247,200,115,.35)';x.beginPath();x.moveTo(338,190);x.lineTo(200,150);x.lineTo(210,182);x.closePath();x.fill();
 x.setLineDash([6,5]);line(338,190,205,262,'#b03a2e',2);line(338,190,300,300,'#b03a2e',2);x.setLineDash([]);
 circ(205,262,5,'#b03a2e');circ(300,300,5,'#b03a2e');
 txt('47',196,244,26,'#b03a2e','center',true);txt('29',316,286,26,'#b03a2e','center',true);
 x.strokeStyle='#b03a2e';x.lineWidth=2.5;x.beginPath();x.ellipse(196,244,30,20,-.2,0,7);x.stroke();x.beginPath();x.ellipse(316,286,30,20,-.2,0,7);x.stroke();
 txt('HARBOUR CHART',268,142,17,'#4a3a22','center',true);
 txt('✦ clue in plain sight',268,350,15,'#ffd98a','center',true);
}
function drawShelf(){
 rect(448,124,204,262,'#4a3220');rect(458,134,184,242,'#2e2013');
 const cols=['#7a3b2e','#2e5a6b','#3f6b3a','#6b5a2e','#54406e','#7a5a2e','#39506e','#6e3946'];
 for(let r=0;r<3;r++){const y0=146+r*80;let px=466;
   for(let i=0;i<8;i++){const w=17+((i*7+r*3)%8),h=58-((i*5+r)%9);
     const gild=(r===0&&i>=2&&i<=4);
     rect(px,y0+62-h,w,h,gild?['#c9972f','#8fa3b8','#2e7d86'][i-2]:cols[(i+r*3)%8]);
     if(gild)txt(SYM[i-2],px+w/2,y0+62-h/2,17,'#fff3d6','center',true);
     px+=w+3;}
   rect(458,y0+62,184,7,'#5b4326');}
 txt('☀ ☾ ≈',550,404,19,'#ffd98a','center',true);
}
function drawClock(t){
 rr(688,100,122,216,12);x.fillStyle='#54381f';x.fill();x.strokeStyle='#2e2013';x.lineWidth=4;x.stroke();
 circ(749,168,50,'#efe3c8');x.strokeStyle='#8a6a34';x.lineWidth=5;x.beginPath();x.arc(749,168,50,0,7);x.stroke();
 for(let i=0;i<12;i++){const a=i*Math.PI/6;line(749+Math.sin(a)*42,168-Math.cos(a)*42,749+Math.sin(a)*48,168-Math.cos(a)*48,'#4a3a22',3)}
 const mins=S.clock?(t*6)%60:0,hrs=S.clock?5+t/600:0;
 line(749,168,749+Math.sin(mins/60*6.283)*40,168-Math.cos(mins/60*6.283)*40,'#333',4);
 line(749,168,749+Math.sin(hrs/12*6.283)*27,168-Math.cos(hrs/12*6.283)*27,'#333',6);
 circ(749,168,6,'#8a6a34');
 // pendulum window + winding square
 rr(721,232,56,66,8);x.fillStyle='#1c130b';x.fill();
 const sw=S.clock?Math.sin(t*3.2)*14:0;line(749,238,749+sw,282,'#c9972f',3);circ(749+sw,288,10,'#c9972f');
 rect(741,302,16,16,S.clock?'#2e7d4f':'#c9a24a');txt(S.clock?'ticking':'stopped',749,334,14,S.clock?'#8fe3ae':'#ffb59a','center',true);
}
function drawDesk(){
 rect(146,470,338,16,'#6b4a26');rect(160,486,22,92,'#4a3220');rect(448,486,22,92,'#4a3220');
 // papers, ink, dividers, lamp
 x.save();x.translate(240,458);x.rotate(-.06);rect(-44,-10,88,20,'#e9dcc0');x.restore();
 x.save();x.translate(330,460);x.rotate(.1);rect(-36,-9,72,18,'#dccdaa');x.restore();
 circ(196,452,11,'#22303f');txt('✒',196,452,16,'#cfe0ee','center');
 line(392,438,420,466,'#c9a24a',3);line(420,438,392,466,'#c9a24a',3);circ(406,436,6,'#c9a24a');
 rect(150,404,10,66,'#333');x.beginPath();x.moveTo(128,406);x.lineTo(182,406);x.lineTo(168,378);x.lineTo(142,378);x.closePath();x.fillStyle='#2e7d6b';x.fill();circ(155,412,9,'#ffe9b0');
 // drawer
 rr(252,494,150,58,6);x.fillStyle=S.drawer?'#7d5a30':'#5b4326';x.fill();x.strokeStyle='#2e2013';x.lineWidth=3;x.stroke();
 if(S.drawer){rect(262,502,130,16,'#3a2a1c');txt('⚙ crank taken',327,536,15,'#ffe9b0','center',true);}
 else{circ(327,523,12,'#c9a24a');rect(323,523,8,13,'#3a2a1c');txt('locked drawer',327,566,14,'#d8c49a','center');}
 txt('DESK',315,606,14,'#cbb98f','center',true);
}
function drawRug(){
 x.save();x.translate(635,596);x.transform(1,0,-.18,.42,0,0);
 rr(-180,-86,360,172,18);x.fillStyle='#6e2f35';x.fill();x.strokeStyle='#c9972f';x.lineWidth=6;x.stroke();
 rr(-150,-62,300,124,14);x.strokeStyle='#2e7d86';x.lineWidth=5;x.stroke();
 x.strokeStyle='#e9dcc0';x.lineWidth=3;x.beginPath();
 for(let i=0;i<8;i++){const a=i*Math.PI/4;x.moveTo(0,0);x.lineTo(Math.cos(a)*72,Math.sin(a)*72)}x.stroke();
 circ(0,0,20,'#c9972f');txt('✦',0,1,26,'#5b2a1c','center',true);
 if(S.rug){x.restore();x.save();x.translate(500,566);x.rotate(-.5);rr(-52,-16,104,34,8);x.fillStyle='#8a3b42';x.fill();x.strokeStyle='#c9972f';x.stroke();x.restore();txt('rug lifted',500,612,14,'#ffd98a','center',true);return}
 x.restore();
}
function lockBadge(cx,cy,open,label){
 circ(cx,cy,17,open?'#2e9d5f':'#b03a2e');x.strokeStyle='#f3e9d2';x.lineWidth=3;x.beginPath();x.arc(cx,cy,17,0,7);x.stroke();
 txt(open?'✓':'🔒',cx,cy+1,17,'#fff','center',true);txt(label,cx,cy+34,13,'#f3e9d2','center',true);
}
function drawDoor(t){
 const open=escaped?1:0;
 rr(950,142,254,446,10);x.fillStyle='#3a2a1c';x.fill();
 if(escaped){const g=grad(958,150,958,580,[[0,'#ffd98a'],[.5,'#ff9d6b'],[1,'#7fb2d9']]);rr(958,150,238,430,8);x.fillStyle=g;x.fill();
   circ(1077,300,52,'#fff3c8');rect(958,470,238,110,'#2e6b7d');
   x.fillStyle='#17303f';x.beginPath();x.moveTo(958,470);x.lineTo(1030,420);x.lineTo(1100,455);x.lineTo(1196,430);x.lineTo(1196,470);x.closePath();x.fill();
   txt('DAWN',1077,205,30,'#7a3b1c','center',true);}
 // door slab (slides when escaped)
 const dx=escaped?-190:0;x.save();x.translate(dx,0);
 rr(958,150,238,430,8);x.fillStyle=grad(958,150,1196,150,[[0,'#5d4023'],[.5,'#75522c'],[1,'#4c3419']]);x.fill();x.strokeStyle='#2e2013';x.lineWidth=4;x.stroke();
 for(let i=0;i<5;i++)line(1002+i*44,156,1002+i*44,574,'rgba(0,0,0,.28)',3);
 rr(982,176,190,110,8);x.strokeStyle='rgba(0,0,0,.4)';x.lineWidth=4;x.stroke();
 txt('⚓',1077,222,42,'#e9dcc0','center');txt('KEEPER’S DOOR',1077,262,17,'#f3e9d2','center',true);
 circ(1172,430,13,'#c9a24a');circ(1172,430,6,'#8a6a34');
 x.restore();
 // three locks, always visible
 rr(966,296,86,112,10);x.fillStyle='#1d2b3a';x.fill();x.strokeStyle=S.keypad?'#2e9d5f':'#c9a24a';x.lineWidth=3;x.stroke();
 txt('KEYPAD',1009,314,13,'#ffd98a','center',true);
 for(let r=0;r<3;r++)for(let c=0;c<3;c++){rr(978+c*24,328+r*24,18,18,4);x.fillStyle='#2c4258';x.fill();txt(String(r*3+c+1),987+c*24,338+r*24,12,'#cfe0ee','center',true)}
 lockBadge(1009,430,S.keypad,'LOCK 1');
 rr(1062,296,126,112,10);x.fillStyle='#1d2b3a';x.fill();x.strokeStyle=S.dial?'#2e9d5f':'#c9a24a';x.lineWidth=3;x.stroke();
 txt('DIALS',1125,314,13,'#ffd98a','center',true);
 for(let i=0;i<3;i++){const cx=1086+i*39;circ(cx,356,17,'#e9dcc0');x.strokeStyle='#8a6a34';x.lineWidth=3;x.beginPath();x.arc(cx,356,17,0,7);x.stroke();txt(SYM[dial.v[i]],cx,357,19,'#4a3a22','center',true);txt('▲',cx,330,11,'#ffd98a','center')}
 lockBadge(1125,430,S.dial,'LOCK 2');
 lockBadge(1077,512,S.brass,'LOCK 3 · BRASS KEY');
 txt(locksDone()+' / 3 LOCKS OPEN',1077,612,17,locksDone()===3?'#8fe3ae':'#ffd98a','center',true);
}
/* ---------- HUD ---------- */
function drawHUD(t){
 rect(0,0,W,52,'rgba(8,14,24,.88)');
 txt('🗝 THE CARTOGRAPHER’S LAST LIGHT',22,27,21,'#ffd98a','left',true);
 const secs=escaped?elapsed:(started?(performance.now()-startT)/1000:0);
 txt('⏱ '+String(Math.floor(secs/60)).padStart(2,'0')+':'+String(Math.floor(secs%60)).padStart(2,'0'),880,27,20,'#cfe0ee','center',true);
 txt('🔒 '+locksDone()+'/3',990,27,20,'#cfe0ee','center',true);
 txt('[H] hint   [M] '+(muted?'unmute':'mute')+'   [R] restart',1256,27,15,'#9fc3dd','right');
 // objectives
 rr(330,58,620,36,10);x.fillStyle='rgba(8,14,24,.78)';x.fill();x.strokeStyle='rgba(201,162,74,.6)';x.stroke();
 txt('ESCAPE PLAN',348,77,14,'#ffd98a','left',true);
 const ob=[[S.keypad,'Keypad·chart'],[S.dial,'Dials·spines'],[S.brass,'Brass key·clock']];
 ob.forEach((o,i)=>txt((o[0]?'✓ ':'○ ')+o[1],478+i*158,77,15,o[0]?'#8fe3ae':'#e9e2d0'));
 // message bar
 rr(18,626,880,80,12);x.fillStyle='rgba(8,14,24,.86)';x.fill();x.strokeStyle='rgba(201,162,74,.7)';x.lineWidth=2;x.stroke();
 wrap(msg,38,648,840,19,'#f3e9d2');
 // inventory
 rr(912,626,350,80,12);x.fillStyle='rgba(8,14,24,.86)';x.fill();x.strokeStyle='rgba(201,162,74,.7)';x.stroke();
 txt('INVENTORY',930,644,14,'#ffd98a','left',true);
 if(!inv.length)txt('— empty —  click the room to search',930,678,16,'#9fc3dd');
 inv.forEach((it,i)=>{const bx=930+i*104;rr(bx,656,94,42,8);x.fillStyle=sel===it.id?'#7d5a30':'#22364c';x.fill();x.strokeStyle='#c9a24a';x.stroke();txt(it.icon+' '+it.name,bx+47,678,14,'#fff3d6','center',true)});
 if(hover&&started&&!panel&&!escaped){const h=hot.find(o=>o.id===hover);if(h){x.strokeStyle='rgba(255,217,138,.9)';x.lineWidth=3;rr(h.x,h.y,h.w,h.h,10);x.stroke();
   const label=h.label;rr(mouse.x+14,mouse.y-34,16+label.length*8.4,28,8);x.fillStyle='rgba(8,14,24,.92)';x.fill();txt(label,mouse.x+22,mouse.y-19,16,'#ffe9b0');}}
}
function wrap(s,a,b,max,size,c){x.font=size+'px Georgia,serif';const words=s.split(' ');let ln='',yy=b;
 for(const w of words){if(x.measureText(ln+w).width>max){txt(ln,a,yy,size,c);ln='';yy+=24}ln+=w+' '}txt(ln,a,yy,size,c)}
function drawPanel(){
 rect(0,0,W,H,'rgba(4,8,16,.55)');
 if(panel==='keypad'){const sh=keypad.shake?Math.sin(performance.now()/28)*7:0;if(keypad.shake)keypad.shake--;
  rr(470+sh,120,340,470,18);x.fillStyle='#16283f';x.fill();x.strokeStyle='#c9a24a';x.lineWidth=3;x.stroke();
  txt('LOCK 1 · KEYPAD',640+sh,158,24,'#ffd98a','center',true);
  txt('Four digits. The chart remembers.',640+sh,190,16,'#9fc3dd','center');
  rr(530+sh,212,220,54,10);x.fillStyle='#0b1a12';x.fill();x.strokeStyle='#2e9d5f';x.stroke();
  txt((keypad.entry+'____').slice(0,4).split('').join(' '),640+sh,240,34,'#8fe3ae','center',true,'monospace');
  const keys=['1','2','3','4','5','6','7','8','9','C','0','⌫'];
  keys.forEach((k,i)=>{const bx=530+(i%3)*76+sh,by=284+Math.floor(i/3)*66;rr(bx,by,64,54,10);x.fillStyle='#2c4258';x.fill();x.strokeStyle='#7fa3bd';x.stroke();txt(k,bx+32,by+28,24,'#fff','center',true)});
  txt('click keys · Esc to step back',640+sh,562,15,'#9fc3dd','center');}
 if(panel==='dial'){rr(400,150,480,400,18);x.fillStyle='#16283f';x.fill();x.strokeStyle='#c9a24a';x.lineWidth=3;x.stroke();
  txt('LOCK 2 · SYMBOL DIALS',640,192,24,'#ffd98a','center',true);
  txt('Click a dial to turn it. The gilded spines know the order.',640,224,16,'#9fc3dd','center');
  for(let i=0;i<3;i++){const cx=510+i*130;circ(cx,340,56,'#e9dcc0');x.strokeStyle='#c9972f';x.lineWidth=6;x.beginPath();x.arc(cx,340,56,0,7);x.stroke();
   for(let k=0;k<4;k++){const a=k*Math.PI/2-Math.PI/2;txt(SYM[k],cx+Math.cos(a)*38,340+Math.sin(a)*38,20,k===dial.v[i]?'#b03a2e':'#8a7a5a','center',true)}
   txt(SYM[dial.v[i]],cx,342,44,'#4a3a22','center',true);txt(SYMN[dial.v[i]],cx,428,17,'#ffd98a','center',true);txt('▲ click',cx,262,15,'#9fc3dd','center')}
  txt('☀ sun · ☾ moon · ≈ wave · ★ star      Esc to step back',640,506,16,'#9fc3dd','center');}
}
function drawTitle(){
 rect(0,0,W,H,'rgba(5,10,20,.45)');
 rr(290,150,700,400,22);x.fillStyle='rgba(13,26,42,.94)';x.fill();x.strokeStyle='#c9a24a';x.lineWidth=3;x.stroke();
 txt('🗝',640,212,52,'#ffd98a','center');
 txt('THE CARTOGRAPHER’S',640,272,40,'#f3e9d2','center',true);
 txt('LAST LIGHT',640,320,40,'#ffd98a','center',true);
 txt('One room. Three locks. Every clue in plain sight.',640,368,20,'#cfe0ee','center');
 txt('Keypad · symbol dials · brass key — search, collect, escape before dawn.',640,400,17,'#9fc3dd','center');
 rr(500,436,280,62,14);x.fillStyle='#c9972f';x.fill();txt('▶  ENTER THE ROOM',640,468,22,'#241806','center',true);
 txt('Mouse to search & use · H hint · M mute · R restart',640,526,15,'#9fc3dd','center');
}
function drawEscaped(){
 rr(330,120,620,300,22);x.fillStyle='rgba(13,26,42,.92)';x.fill();x.strokeStyle='#2e9d5f';x.lineWidth=3;x.stroke();
 txt('🌅 YOU ESCAPED!',640,182,42,'#8fe3ae','center',true);
 txt('All three locks open — keypad, dials and brass key.',640,232,20,'#f3e9d2','center');
 const mm=String(Math.floor(elapsed/60)).padStart(2,'0'),ss=String(Math.floor(elapsed%60)).padStart(2,'0');
 txt('Time '+mm+':'+ss+'   ·   Hints used '+hints,640,276,21,'#ffd98a','center',true);
 txt(elapsed<180?'A keeper worthy of the light. ★★★':elapsed<360?'Out with time to spare. ★★':'Dawn nearly caught you. ★',640,318,19,'#cfe0ee','center');
 rr(510,348,260,52,12);x.fillStyle='#2e9d5f';x.fill();txt('↻  PLAY AGAIN (R)',640,375,19,'#fff','center',true);
}
/* ---------- input ---------- */
function pos(e){const r=cv.getBoundingClientRect();return{x:(e.clientX-r.left)*W/r.width,y:(e.clientY-r.top)*H/r.height}}
cv.addEventListener('mousemove',e=>{mouse=pos(e);hover=null;
 for(const h of [...hot].reverse())if(mouse.x>=h.x&&mouse.x<=h.x+h.w&&mouse.y>=h.y&&mouse.y<=h.y+h.h){hover=h.id;break}
 cv.style.cursor=hover||panel||!started?'pointer':'default';});
cv.addEventListener('click',e=>{const p=pos(e);mouse=p;
 if(!started){started=true;startT=performance.now();snd.click();return}
 if(escaped){if(p.x>510&&p.x<770&&p.y>348&&p.y<400)restart();return}
 if(panel==='keypad'){const keys=['1','2','3','4','5','6','7','8','9','C','0','⌫'];
   keys.forEach((k,i)=>{const bx=530+(i%3)*76,by=284+Math.floor(i/3)*66;if(p.x>=bx&&p.x<=bx+64&&p.y>=by&&p.y<=by+54)keypadPress(k)});return}
 if(panel==='dial'){for(let i=0;i<3;i++){const cx=510+i*130;if(Math.hypot(p.x-cx,p.y-340)<62)dialTurn(i)}return}
 // inventory select
 for(let i=0;i<inv.length;i++){const bx=930+i*104;if(p.x>=bx&&p.x<=bx+94&&p.y>=656&&p.y<=698){sel=sel===inv[i].id?null:inv[i].id;say(sel?inv[i].icon+' '+inv[i].name+' in hand. Now click where it belongs.':'Put away.');snd.click();return}}
 for(const h of [...hot].reverse())if(p.x>=h.x&&p.x<=h.x+h.w&&p.y>=h.y&&p.y<=h.y+h.h){act(h.id);return}
});
addEventListener('keydown',e=>{const k=e.key.toLowerCase();
 if(k==='escape')panel=null;
 if(panel==='keypad'&&/^[0-9]$/.test(k))keypadPress(k);
 if(k==='m')muted=!muted;
 if(k==='r')restart();
 if(k==='h'&&started&&!escaped){hints++;say(!S.rug?'Hint: search low — what is under the rug?':!S.drawer?'Hint: the small key fits the desk drawer.':!S.keypad?'Hint: read the chart — two circled bearings make four digits.':!S.clock?'Hint: the crank belongs to the stopped clock.':!S.dial?'Hint: gilded spines, left to right — sun, moon, wave.':'Hint: the brass key turns Lock 3 on the door.');}
 if((k===' '||k==='enter')&&!started){started=true;startT=performance.now()}
});
function restart(){inv=[];sel=null;panel=null;escaped=false;started=true;startT=performance.now();hints=0;keypad.entry='';dial.v=[0,0,0];
 Object.keys(S).forEach(k=>S[k]=false);say('The storm cut the lamp. Three locks hold the door — find your way out before dawn.');}
/* screenshot scenes: real states of the same game */
if(shot){started=true;startT=performance.now()-(shot==='1'?4000:95000);
 if(shot==='2'){S.rug=S.drawer=S.chart=true;inv=[{id:'crank',name:'Brass crank',icon:'⚙'}];panel='keypad';keypad.entry='47';say('The chart’s bearings: 47 — 29. Enter the four digits.');}
 if(shot==='3'){S.rug=S.drawer=S.chart=S.books=S.keypad=S.clock=true;dial.v=[0,1,3];inv=[{id:'brasskey',name:'Brass key',icon:'🔑'}];panel='dial';say('Lock 1 open. Gilded spines: sun, moon, wave — turn the last dial.');}
 if(shot==='4'){S.rug=S.drawer=S.chart=S.books=S.keypad=S.dial=S.clock=S.brass=true;dial.v=[0,1,2];escaped=true;elapsed=214;say('Dawn breaks over the harbour. You are out — the lamp can be lit again.');}
}
function frame(){const t=performance.now()/1000;drawRoom(t);drawHUD(t);if(panel)drawPanel();if(!started)drawTitle();if(escaped)drawEscaped();requestAnimationFrame(frame)}
frame();
