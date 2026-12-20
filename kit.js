/* 공통 도구: 화면, 소리, 움직임, 파편, 직접 그린 건물 */
const cv=document.getElementById('c');let g=cv.getContext('2d');
let VW=390,VH=780,SC=1,OX=0;
/* 광고 자리: 화면 아래 띠. 광고를 붙일 때 #ad 안에 넣는다. 자리를 없애려면 AD_H=0 */
const AD_H=0; // 광고를 붙일 때 56
if(AD_H){const a=document.createElement('div');a.id='ad';a.textContent='광고 자리';a.style.cssText=`position:fixed;left:0;right:0;bottom:0;height:${AD_H}px;z-index:4;display:flex;align-items:center;justify-content:center;background:#0b1420;color:#5d7186;border-top:1px solid #ffffff14;font:600 12px system-ui,sans-serif`;document.body.appendChild(a);}
function fit(){
  const dpr=Math.min(2,window.devicePixelRatio||1),w=innerWidth||390,h=(innerHeight||780)-AD_H;
  cv.width=w*dpr;cv.height=h*dpr;cv.style.width=w+'px';cv.style.height=h+'px';
  SC=Math.min(w/390,h/720);VW=390;VH=h/SC;OX=(w-390*SC)/2;
  g.setTransform(dpr*SC,0,0,dpr*SC,dpr*OX,0);
}
addEventListener('resize',fit);fit();
function pos(e){const r=cv.getBoundingClientRect();return {x:(e.clientX-r.left-OX)/SC,y:(e.clientY-r.top)/SC};}

let AC=null,MUTE=false;
function tone(f,d=.1,type='triangle',vol=.12,slide=0,delay=0){
  if(MUTE)return;
  try{AC=AC||new (window.AudioContext||window.webkitAudioContext)();if(AC.state==='suspended')AC.resume();
    const t=AC.currentTime+delay,o=AC.createOscillator(),a=AC.createGain();o.type=type;o.frequency.setValueAtTime(f,t);
    if(slide)o.frequency.exponentialRampToValueAtTime(Math.max(30,f+slide),t+d);
    a.gain.setValueAtTime(vol,t);a.gain.exponentialRampToValueAtTime(.001,t+d);
    o.connect(a).connect(AC.destination);o.start(t);o.stop(t+d);}catch(e){}
}
const note=n=>262*Math.pow(2,[0,2,4,7,9][n%5]/12+Math.floor(n/5));
const fanfare=()=>[0,2,3,5].forEach((n,i)=>tone(note(n+3),.22,'triangle',.14,0,i*.08));
const buzz=p=>{try{if(navigator.userActivation&&navigator.userActivation.hasBeenActive)navigator.vibrate(p)}catch(e){}};
const store={get(k,d){try{const v=localStorage.getItem(k);return v===null?d:JSON.parse(v)}catch(e){return d}},set(k,v){try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}}};

const rand=(a,b)=>a+Math.random()*(b-a);
const clamp=(v,a,b)=>v<a?a:v>b?b:v;
const lerp=(a,b,t)=>a+(b-a)*t;
const easeOut=t=>1-Math.pow(1-t,3);
const back=t=>{const s=2.2;t-=1;return t*t*((s+1)*t+s)+1;};

/* 파편·글자·흔들림 */
let FX=[],TXT=[],shake=0;
function burst(x,y,color,n=14,sp=150){for(let i=0;i<n;i++){const a=rand(0,6.28),v=rand(.3,1)*sp;FX.push({x,y,vx:Math.cos(a)*v,vy:Math.sin(a)*v-70,life:1,r:rand(2,5),color});}}
function pop(x,y,text,size=18,color='#fff'){TXT.push({x,y,text,size,color,t:0});}
function drawFX(dt){
  FX=FX.filter(p=>(p.life-=dt*1.6)>0);
  for(const p of FX){p.x+=p.vx*dt;p.y+=p.vy*dt;p.vy+=380*dt;g.globalAlpha=Math.min(1,p.life*1.6);g.fillStyle=p.color;g.beginPath();g.arc(p.x,p.y,p.r*p.life+.6,0,6.28);g.fill();}
  g.globalAlpha=1;
  TXT=TXT.filter(t=>(t.t+=dt)<1.15);
  g.textAlign='center';g.textBaseline='middle';
  for(const t of TXT){
    const s=t.t<.25?back(t.t/.25):1;g.globalAlpha=t.t>.8?Math.max(0,(1.15-t.t)/.35):1;
    g.font=`900 ${t.size*s}px system-ui,"Malgun Gothic",sans-serif`;g.lineWidth=5;g.lineJoin='round';g.strokeStyle='#1b2b3acc';
    const y=t.y-easeOut(Math.min(1,t.t))*34;g.strokeText(t.text,t.x,y);g.fillStyle=t.color;g.fillText(t.text,t.x,y);
  }
  g.globalAlpha=1;
}

/* 그리기 기본 */
function poly(c,...p){g.fillStyle=c;g.beginPath();g.moveTo(p[0],p[1]);for(let i=2;i<p.length;i+=2)g.lineTo(p[i],p[i+1]);g.closePath();g.fill();}
function circ(x,y,r,c){g.fillStyle=c;g.beginPath();g.arc(x,y,r,0,6.28);g.fill();}
function oval(x,y,rx,ry,c){g.fillStyle=c;g.beginPath();g.ellipse(x,y,rx,ry,0,0,6.28);g.fill();}
function round(x,y,w,h,r,c){g.fillStyle=c;g.beginPath();if(g.roundRect)g.roundRect(x,y,w,h,r);else g.rect(x,y,w,h);g.fill();}
function text(s,x,y,size,color='#fff',align='center',weight=800){g.font=`${weight} ${size}px system-ui,"Malgun Gothic",sans-serif`;g.textAlign=align;g.textBaseline='middle';g.fillStyle=color;g.fillText(s,x,y);}
/* 비스듬히 본 상자: (x,y)=바닥 가운데, w=반너비, h=높이 */
function box(x,y,w,h,left,right,top){
  const d=w*.5;
  poly(left,x-w,y-h,x,y-h+d,x,y+d,x-w,y);
  poly(right,x+w,y-h,x,y-h+d,x,y+d,x+w,y);
  poly(top,x,y-h-d,x+w,y-h,x,y-h+d,x-w,y-h);
}
function roof(x,y,w,h,left,right){const d=w*.5;poly(left,x-w,y,x,y+d,x,y-h);poly(right,x+w,y,x,y+d,x,y-h);}
function win(x,y,lit){g.fillStyle=lit?'#ffe27a':'#5b7488';g.fillRect(x-1.8,y-2.6,3.6,5.2);}
function shadow(x,y,w){oval(x+3,y+4,w*1.15,w*.55,'#0003');}

/* 단계별 건물 (lv 1~8). s=크기 배율, t=시간(초) */
const NAMES=['','새싹','나무','천막','오두막','기와집','시계탑','성','하늘성'];
function building(lv,x,y,s=1,t=0){
  g.save();g.translate(x,y);g.scale(s,s);
  if(lv<8)shadow(0,0,lv<3?9:lv<5?14:18);
  if(lv===1){
    g.strokeStyle='#2f7d3a';g.lineWidth=3;g.lineCap='round';g.beginPath();g.moveTo(0,3);g.lineTo(0,-8);g.stroke();
    const w=Math.sin(t*3+x)*.15;g.save();g.translate(0,-8);g.rotate(w);oval(-6,-3,7,4,'#7ed957');oval(6,-5,7,4,'#5cc245');g.restore();
  }else if(lv===2){
    g.fillStyle='#7a5230';g.fillRect(-3,-10,6,14);
    const w=Math.sin(t*2+x*.1)*1.2;
    circ(w-7,-18,10,'#2f8f4e');circ(w+8,-19,10,'#2f8f4e');circ(w,-27,13,'#43ad5d');circ(w-4,-31,6,'#6fd07c');
    circ(w+6,-22,2.6,'#ff6b5e');circ(w-8,-20,2.6,'#ff6b5e');
  }else if(lv===3){
    poly('#f0a34a',-17,0,0,8,0,-26);poly('#d9822f',17,0,0,8,0,-26);poly('#5a3418',-5,5.5,0,8,0,-10);
    g.strokeStyle='#6b4423';g.lineWidth=2;g.beginPath();g.moveTo(0,-26);g.lineTo(0,-34);g.stroke();poly('#ff5d5d',0,-34,11,-31,0,-28);
  }else if(lv===4){
    box(0,0,15,15,'#e8d3a8','#cdb385','#e8d3a8');roof(0,-15,19,18,'#c8553d','#a63f2c');
    poly('#7a4a26',-9,-3,-4,-.5,-4,7,-9,4.5);win(8,-3,true);
  }else if(lv===5){
    box(0,0,19,17,'#f6efe0','#d9cfba','#f6efe0');
    for(const k of [-13,-6])win(k,-5+(k+19)*.25,true);win(8,-4,true);win(14,-7,true);
    poly('#33536e',-25,-16,0,-4,0,-34,-14,-31);poly('#24405a',25,-16,0,-4,0,-34,14,-31);
    poly('#4a7396',-14,-31,0,-34,14,-31,0,-27);
  }else if(lv===6){
    box(0,0,16,12,'#b9a58c','#9d8a72','#cdbb9f');box(0,-12,11,34,'#e9ddc6','#c9bca3','#e9ddc6');
    roof(0,-46,15,20,'#2f9e8f','#227568');circ(-5.5,-33,5,'#fff');
    g.strokeStyle='#333';g.lineWidth=1.2;g.beginPath();g.moveTo(-5.5,-33);g.lineTo(-5.5+Math.cos(t)*3,-33+Math.sin(t)*3);g.stroke();
    win(5,-24,true);win(5,-12,true);circ(0,-67,2.5,'#ffd54a');
  }else if(lv===7){
    box(0,2,22,16,'#cfd3dc','#a9aebb','#dfe2ea');
    for(const [dx,dy] of [[-18,-3],[18,-3],[0,7]]){box(dx,dy,6.5,32,'#e6e9f0','#bfc4d0','#e6e9f0');roof(dx,dy-32,9,16,'#7b4fd0','#5d38a8');g.strokeStyle='#444';g.lineWidth=1;g.beginPath();g.moveTo(dx,dy-48);g.lineTo(dx,dy-55);g.stroke();poly('#ffd54a',dx,dy-55,dx+8+Math.sin(t*5+dx),dy-53,dx,dy-50);win(dx+3,dy-18,true);}
    box(0,-12,9,22,'#f2f4f8','#cdd1dc','#f2f4f8');roof(0,-34,12,22,'#e0465a','#b32f42');poly('#4a2c6b',-13,1,-7,4,-7,13,-13,10);
  }else{
    const f=Math.sin(t*1.6)*4-14;shadow(0,0,20);
    g.translate(0,f);
    poly('#8a6a4f',-28,-4,0,10,28,-4,8,24,-6,18);
    for(let i=0;i<5;i++){circ(Math.cos(t*1.3+i*1.26)*34,-20+Math.sin(t*1.3+i*1.26)*12,2.2,'#fff6a8');}
    oval(0,-4,28,13,'#6fd07c');
    box(0,-6,13,20,'#fff3c4','#e6cf8a','#fff3c4');roof(0,-26,17,26,'#ffb52e','#e58f0b');
    for(const dx of [-18,18]){box(dx,-5,5,18,'#fff3c4','#e6cf8a','#fff3c4');roof(dx,-23,7,13,'#4fc3ff','#2b97d4');}
    win(-6,-13,true);win(6,-13,true);circ(0,-54,3.5,'#fff');
  }
  g.restore();
}

/* 풍경: 나무·새·구름·풍차·배 */
function tree(x,y,s=1,t=0,c='#3f9e57'){g.save();g.translate(x,y);g.scale(s,s);oval(2,2,9,4,'#0002');g.fillStyle='#7a5230';g.fillRect(-2,-8,4,10);const w=Math.sin(t*1.7+x)*1.2;circ(w,-14,9,c);circ(w-3,-17,5,'#ffffff30');g.restore();}
function pine(x,y,s=1,c='#2f6b4f'){g.save();g.translate(x,y);g.scale(s,s);g.fillStyle='#6b4a2a';g.fillRect(-2,-4,4,7);poly(c,-10,-3,0,-18,10,-3);poly(c,-8,-11,0,-25,8,-11);g.restore();}
function birds(t,y,n=4,c='#ffffffcc'){g.strokeStyle=c;g.lineWidth=2;g.lineCap='round';for(let k=0;k<n;k++){const x=((t*28+k*26)%520)-60,yy=y+k%3*9+Math.sin(t*2+k)*4,f=Math.sin(t*9+k)*3;g.beginPath();g.moveTo(x-6,yy-f);g.quadraticCurveTo(x-2,yy-3,x,yy);g.quadraticCurveTo(x+2,yy-3,x+6,yy-f);g.stroke();}}
function cloud(x,y,s=1,a=.85){g.globalAlpha=a;oval(x,y,34*s,11*s,'#fff');oval(x+18*s,y-8*s,20*s,13*s,'#fff');oval(x-14*s,y-5*s,16*s,10*s,'#fff');g.globalAlpha=1;}
function mill(x,y,s=1,t=0){g.save();g.translate(x,y);g.scale(s,s);oval(3,2,13,5,'#0002');poly('#efe4cc',-10,0,10,0,6,-30,-6,-30);roof(0,-30,9,10,'#c8553d','#a63f2c');g.translate(0,-28);g.rotate(t*1.4);for(let k=0;k<4;k++){g.rotate(1.5708);round(-2,4,4,22,2,'#fff');g.fillStyle='#d8c7a0';g.fillRect(1,8,5,17);}circ(0,0,3,'#7a5230');g.restore();}
function boat(x,y,s=1,t=0,c='#ff6b6b'){g.save();g.translate(x,y+Math.sin(t*2+x*.05)*2);g.scale(s,s);oval(0,8,22,4,'#ffffff55');poly('#8a4f2a',-18,0,18,0,11,9,-11,9);g.fillStyle='#5a3418';g.fillRect(-1,-26,2,27);poly('#fff8e7',2,-25,17,-4,2,-2);poly(c,-2,-20,-13,-3,-2,-3);g.restore();}

/* 이어하기 저장: 이 화면을 직접 만진 뒤에만 저장한다 (목록의 미리보기가 덮어쓰지 않게).
   snap()이 undefined면 지금은 저장 안 함, null이면 판이 끝남 */
let TOUCHED=false;addEventListener('pointerdown',()=>TOUCHED=true,true);
function autosave(key,snap){
  const run=()=>{if(!TOUCHED)return;const v=snap();if(v!==undefined)store.set('save-'+key,v);};
  setInterval(run,500);addEventListener('pagehide',run);
}
const saved=key=>store.get('save-'+key,null);

/* 잔잔한 배경음악: 코드로 만드는 5음 가락. 첫 손길 뒤 시작, 소리 단추로 함께 꺼짐 */
function music(tempo,base,prog){
  let started=false,step=0;
  addEventListener('pointerdown',()=>{if(started)return;started=true;
    setInterval(()=>{
      if(MUTE||document.hidden)return;
      const root=base*Math.pow(2,prog[(step>>3)%prog.length]/12),sc=[0,4,7,12,14,16,19],k=step%8;
      if(k===0){tone(root/2,1.5,'sine',.05);tone(root,1.3,'sine',.018);}
      if(k%2===0||Math.random()<.25)tone(root*Math.pow(2,sc[(k*3+(step>>5))%sc.length]/12),.35,'sine',.028);
      step++;
    },tempo);
  },true);
}

/* 휴대폰: 길게 눌러 생기는 메뉴·선택 막기, 다른 앱으로 가면 소리 멈춤, 눕히면 안내 */
(()=>{
  const st=document.createElement('style');
  st.textContent='html,body,canvas{-webkit-user-select:none;-webkit-touch-callout:none;-webkit-tap-highlight-color:transparent;overscroll-behavior:none}'+
    '#turn{position:fixed;inset:0;display:none;align-items:center;justify-content:center;background:#0b1d2e;color:#fff;font:800 18px system-ui,sans-serif;z-index:9}'+
    '@media (orientation:landscape) and (max-height:500px) and (pointer:coarse){#turn{display:flex}}';
  document.head.appendChild(st);
  const d=document.createElement('div');d.id='turn';d.textContent='📱 휴대폰을 세워 주세요';document.body.appendChild(d);
  addEventListener('contextmenu',e=>e.preventDefault());
  addEventListener('touchend',()=>{if(AC&&AC.state!=='running')AC.resume();});
  document.addEventListener('visibilitychange',()=>{if(!AC)return;if(document.hidden)AC.suspend();else AC.resume();});
})();
