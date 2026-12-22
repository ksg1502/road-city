/* 두 게임 공용: 시작 화면, 별, 영구 강화, 1회용 도움, 업적, 기록, 오늘의 도전, 내 왕국, 출석 */
const PREVIEW=location.search.includes('pv');
/* 방문·플레이 횟수만 센다 (외부 무료 카운터 abacus). 주소 뒤에 ?me=1 을 한 번 붙이면 이 기기는 안 센다 */
if(location.search.includes('me=1'))store.set('nocount',1);
const track=name=>{if(PREVIEW||!location.hostname.endsWith('github.io')||store.get('nocount',0))return;try{fetch('https://abacus.jasoncameron.dev/hit/hpe620bd0905ec/'+name,{referrerPolicy:'no-referrer'}).catch(()=>{});}catch(e){}};
const today=()=>{const d=new Date(Date.now()+9*3600e3);return d.toISOString().slice(0,10);}; // 한국 날짜
/* 이어 하기에서도 같은 순서가 나오는 정해진 난수 (오늘의 도전용) */
const seeded=h=>()=>{let t=(h.seed+(h.calls++)*0x6D2B79F5)|0;t=Math.imul(t^(t>>>15),t|1);t^=t+Math.imul(t^(t>>>7),t|61);return((t^(t>>>14))>>>0)/4294967296;};
const dayHash=(key)=>[...(today()+key)].reduce((a,c)=>(Math.imul(a,31)+c.charCodeAt(0))|0,7);

const META=(()=>{
  let cfg,me,box,shareBtn;
  const wallet=()=>store.get('wallet',{star:20,last:'',streak:0,town:Array(12).fill(0)});
  const putW=w=>store.set('wallet',w);
  const load=()=>Object.assign({perk:{},item:{},got:[],top:[],daily:{},runs:0},store.get(cfg.key+'-meta',{}));
  const save=()=>store.set(cfg.key+'-meta',me);
  const el=(tag,cls,html)=>{const e=document.createElement(tag);if(cls)e.className=cls;if(html!==undefined)e.innerHTML=html;return e;};

  function css(){
    document.head.appendChild(el('style','',`
#meta{position:fixed;inset:0 0 ${AD_H}px 0;z-index:6;background:linear-gradient(#10263cf7,#0a1524fa);color:#fff;font-family:system-ui,"Malgun Gothic",sans-serif;overflow:auto;touch-action:pan-y;display:none}
#meta .in{max-width:400px;margin:0 auto;padding:18px 16px 30px}
#meta h1{margin:0;font-size:27px}#meta h2{font-size:18px;margin:4px 0 12px}#meta p{margin:4px 0;font-size:13px;color:#a9c8de;line-height:1.5}
#meta button{font:inherit;color:#fff;border:0;border-radius:14px;cursor:pointer;background:#22405e;padding:13px;width:100%;margin-top:9px;font-size:16px;font-weight:800;text-align:center}
#meta button.go{background:#2f8f5b;font-size:19px;padding:16px}#meta button.gold{background:#8a6d12}#meta button:disabled{opacity:.42}
#meta .two{display:flex;gap:9px}#meta .row{display:flex;align-items:center;gap:10px;background:#ffffff12;border-radius:14px;padding:10px 12px;margin-top:8px}
#meta .row div{flex:1;font-size:12px;color:#bcd4e6;line-height:1.45}#meta .row b{display:block;color:#fff;font-size:15px}
#meta .row button{width:auto;margin:0;padding:9px 12px;font-size:14px;white-space:nowrap}
#meta .star{float:right;background:#0007;border-radius:12px;padding:6px 11px;font-weight:800;color:#ffe066;font-size:15px}
#meta canvas{width:100%;border-radius:16px;margin-top:6px}
#meta.home .in{padding:0 14px 14px;text-align:center}
#meta .hero{position:relative;margin:0 -14px}
#meta .hero canvas{display:block;width:100%;border-radius:0 0 28px 28px;margin:0}
#meta .hero .star{position:absolute;right:10px;top:10px;float:none;border:2px solid #ffe066}
#meta button{box-shadow:0 5px 0 #0009;text-shadow:0 2px 0 #0006;margin-top:12px}
#meta button:active{transform:translateY(4px);box-shadow:0 1px 0 #0009}
#meta button.go{background:linear-gradient(#5fd07f,#2b8c52);border:2px solid #bdf5c8;border-radius:20px}
#meta button.gold{background:linear-gradient(#e0ae2b,#94690c);border:2px solid #ffe59a;border-radius:18px}
#meta.home button.go{font-size:25px;padding:17px;margin-top:-22px;position:relative;animation:beat 1.4s ease-in-out infinite}
@keyframes beat{50%{scale:1.04}}
#meta .dock{display:grid;grid-template-columns:repeat(4,1fr);gap:9px;margin-top:6px}
#meta .dock button{padding:10px 0 8px;font-size:12px;background:linear-gradient(#3b6a94,#20405f);border:2px solid #7fb0d8}
#meta .dock i{display:block;font-style:normal;font-size:27px;line-height:1.3}
#meta .mini{display:flex;justify-content:center;gap:16px;margin-top:16px;font-size:12px}
#meta .mini button{width:auto;margin:0;padding:6px 12px;font-size:12px;background:#ffffff18;box-shadow:none}
#meta .mini a{color:#7fa3bd;align-self:center}
.mbtn{position:fixed;z-index:3;border:0;border-radius:10px;background:#000a;color:#fff;font:800 13px system-ui,sans-serif;padding:6px 11px;cursor:pointer}
`));
  }
  function show(html){box.classList.remove('home');box.style.display='block';box.firstChild.innerHTML=html;box.scrollTop=0;}
  const hide=()=>{box.style.display='none';};
  const head=t=>`<span class="star">★ ${wallet().star}</span><h2>${t}</h2>`;
  function bind(map){for(const b of box.querySelectorAll('[data-a]'))b.onclick=()=>{tone(520,.05);const [a,v]=b.dataset.a.split(':');map[a]&&map[a](v,b);};}

  /* 시작 화면 그림: 게임 속 그리기 도구(kit.js)로 움직이는 풍경과 제목을 그린다 */
  function hero(c){
    const x=c.getContext('2d'),war=cfg.key==='conquer';
    const draw=ms=>{
      if(!c.isConnected||box.style.display==='none')return;
      const t=ms/1000,old=g;g=x;x.save();x.setTransform(2,0,0,2,0,0);
      const sky=x.createLinearGradient(0,0,0,270);sky.addColorStop(0,war?'#3b2b6b':'#3f9be0');sky.addColorStop(1,war?'#f08a5d':'#bfe9ff');x.fillStyle=sky;x.fillRect(0,0,360,270);
      cloud((t*9)%460-50,104,.8,.8);cloud((t*5+230)%460-50,128,.55,.6);birds(t,96,3);
      oval(70,300,190,112,war?'#5a4a7c':'#6fbf73');oval(300,312,200,116,war?'#4c3f70':'#5fae68');oval(180,338,250,112,war?'#6d8f4e':'#8fd07a');
      if(war){
        building(7,180,222,1.5,t);building(5,66,236,1.05,t);building(5,298,234,1.05,t);
        pine(24,252,1.1);pine(338,250,1.2);pine(118,246,.8);
        [[122,0,'#e5484d'],[240,2,'#3b82f6']].forEach(([px,o,col])=>{const y=228-Math.abs(Math.sin(t*2.4+o))*16;x.save();x.translate(px,y);x.rotate(Math.sin(t*2.4+o)*.35);round(-15,-15,30,30,7,'#fff');[[-7,-7],[0,0],[7,7]].forEach(p=>circ(p[0],p[1],3,col));x.restore();});
      }else{
        x.lineCap='round';x.strokeStyle='#7b7f86';x.lineWidth=18;x.beginPath();x.moveTo(-10,250);x.bezierCurveTo(100,214,230,270,370,232);x.stroke();
        x.strokeStyle='#ffe27a';x.lineWidth=2;x.setLineDash([8,9]);x.lineDashOffset=-t*20;x.stroke();x.setLineDash([]);
        building(3,48,218,1.05,t);building(5,118,206,1.15,t);building(6,192,214,1.3,t);building(4,272,210,1.1,t);mill(330,222,1.1,t);
        tree(20,254,1,t);tree(150,252,.9,t);tree(246,262,1.05,t);tree(344,258,.8,t);
        const u=(t*.14)%1,v=1-u,cx=v*v*v*-10+3*v*v*u*100+3*v*u*u*230+u*u*u*370,cy=v*v*v*250+3*v*v*u*214+3*v*u*u*270+u*u*u*232;
        round(cx-11,cy-11,22,12,4,'#ff5d5d');round(cx-5,cy-17,12,8,3,'#ffd3d3');circ(cx-6,cy+2,3.4,'#222');circ(cx+6,cy+2,3.4,'#222');
      }
      x.font='900 44px system-ui,"Malgun Gothic",sans-serif';x.textAlign='center';x.lineJoin='round';x.textBaseline='alphabetic';
      const ty=84+Math.sin(t*2)*2.5;x.strokeStyle=war?'#2a1240':'#123b63';x.lineWidth=10;x.strokeText(cfg.title,180,ty);x.fillStyle='#ffe98a';x.fillText(cfg.title,180,ty);
      x.restore();g=old;requestAnimationFrame(draw);
    };
    draw(performance.now());
  }

  function home(){
    const has=cfg.has();
    show(`<div class="hero"><canvas width="720" height="540" aria-label="${cfg.title}"></canvas><span class="star">★ ${wallet().star}</span></div>
      ${has?'<button class="go" data-a="cont">▶ 이어하기</button>':''}
      <button class="${has?'':'go'}" data-a="new">${has?'새 판 시작':'▶ 시작하기'}</button>
      <button class="gold" data-a="daily">📅 오늘의 도전 ${me.daily[today()]?'· 내 기록 '+me.daily[today()]:'· 첫 도전 ★15'}</button>
      <p style="margin-top:14px">${cfg.sub}</p>
      <div class="dock"><button data-a="town"><i>🏰</i>내 왕국</button><button data-a="shop"><i>⬆️</i>강화</button><button data-a="ach"><i>🏅</i>업적 ${me.got.length}/${cfg.achievements.length}</button><button data-a="top"><i>📊</i>내 기록</button></div>
      <div class="mini"><button data-a="help">❔ 하는 법</button><a href="privacy.html">개인정보 처리 안내</a></div>`);
    box.classList.add('home');hero(box.querySelector('canvas'));
    let sure=0;
    bind({cont:hide,
      new:(v,b)=>{if(has&&Date.now()-sure>2500){sure=Date.now();b.textContent='한 번 더 누르면 하던 판이 지워집니다';return;}hide();track(cfg.key+(me.runs?'-again':'-first'));cfg.start(false);},
      daily:(v,b)=>{if(has&&Date.now()-sure>2500){sure=Date.now();b.textContent='한 번 더 누르면 하던 판 대신 시작';return;}hide();track(cfg.key+'-daily');cfg.start(true);},
      town,shop,ach,top,help,games:()=>{location.href='index.html';}});
  }
  function help(){show(`${head('하는 법')}${cfg.help.map((t,i)=>`<div class="row"><div><b>${i+1}. ${t[0]}</b>${t[1]}</div></div>`).join('')}<button class="go" data-a="back">알겠어요</button>`);bind({back:home});}
  function shop(){
    const w=wallet();
    show(`${head('강화 (계속 남음)')}${cfg.perks.map(p=>{const l=me.perk[p.id]||0,c=p.cost*(l+1);return `<div class="row"><div><b>${p.n} ${'●'.repeat(l)}${'○'.repeat(p.max-l)}</b>${p.d}</div><button data-a="buy:${p.id}" ${l>=p.max||w.star<c?'disabled':''}>${l>=p.max?'끝':'★'+c}</button></div>`;}).join('')}
      <h2 style="margin-top:18px">1회용 도움 (다음 새 판)</h2>${cfg.items.map(p=>`<div class="row"><div><b>${p.n} · ${me.item[p.id]||0}개</b>${p.d}</div><button data-a="item:${p.id}" ${w.star<p.cost?'disabled':''}>★${p.cost}</button></div>`).join('')}
      <p>오늘의 도전에서는 강화와 도움이 꺼집니다 (모두 같은 조건).</p><button data-a="back">← 돌아가기</button>`);
    const pay=c=>{const w2=wallet();if(w2.star<c)return false;w2.star-=c;putW(w2);fanfare();return true;};
    bind({back:home,
      buy:id=>{const p=cfg.perks.find(x=>x.id===id),l=me.perk[id]||0;if(l<p.max&&pay(p.cost*(l+1))){me.perk[id]=l+1;save();shop();}},
      item:id=>{const p=cfg.items.find(x=>x.id===id);if(pay(p.cost)){me.item[id]=(me.item[id]||0)+1;save();shop();}}});
  }
  function ach(){show(`${head('업적')}${cfg.achievements.map(a=>`<div class="row" style="opacity:${me.got.includes(a.id)?1:.55}"><div><b>${me.got.includes(a.id)?'🏅':'🔒'} ${a.n}</b>${a.d}</div><span style="color:#ffe066;font-weight:800">★${a.star}</span></div>`).join('')}<button data-a="back">← 돌아가기</button>`);bind({back:home});}
  function top(){show(`${head('내 기록 (이 기기)')}${me.top.length?me.top.map((t,i)=>`<div class="row"><div><b>${i+1}위 · ${t.score.toLocaleString()}점</b>${t.info} · ${t.d}</div></div>`).join(''):'<p>아직 끝낸 판이 없어요.</p>'}<button data-a="back">← 돌아가기</button>`);bind({back:home});}

  /* 내 왕국: 두 게임에서 번 별로 짓고 키운다. 건물 5단계마다 출석 별 +1 */
  const townSum=w=>w.town.reduce((a,b)=>a+b,0);
  function town(){
    const w=wallet();
    show(`${head('내 왕국')}<p>땅을 눌러 짓고 키우세요. 건물 단계 합 <b>${townSum(w)}</b> · 매일 첫 접속 별 +${Math.floor(townSum(w)/5)} 추가</p><canvas width="720" height="620"></canvas><p class="tip"></p><button data-a="back">← 돌아가기</button>`);
    const c=box.querySelector('canvas'),tip=box.querySelector('.tip'),x=c.getContext('2d');
    const at=i=>({x:60+(i%3)*120+((i/3|0)%2?18:-6),y:80+(i/3|0)*68});
    const cost=l=>8*(l+1);
    function draw(){
      const main=g;g=x;const ww=wallet();
      x.setTransform(2,0,0,2,0,0);x.fillStyle='#8fd0ff';x.fillRect(0,0,360,310);x.fillStyle='#86c46a';x.fillRect(0,38,360,272);
      ww.town.forEach((l,i)=>{const p=at(i);oval(p.x,p.y+6,44,18,'#a9d98a');
        if(l)building(l,p.x,p.y+6,1.05,1);else text('＋',p.x,p.y+4,24,'#ffffffcc');
        const n=l>=8?'최고':'★'+cost(l);round(p.x-24,p.y+17,48,15,7,l<8&&ww.star>=cost(l)?'#1b5a34':'#0007');text(n,p.x,p.y+25,11,'#ffe9a8');});
      g=main;
    }
    draw();
    c.onclick=e=>{const r=c.getBoundingClientRect(),px=(e.clientX-r.left)*360/r.width,py=(e.clientY-r.top)*310/r.height;
      let i=-1,bd=52;for(let k=0;k<12;k++){const p=at(k),d=Math.hypot(px-p.x,py-p.y);if(d<bd){bd=d;i=k;}}
      if(i<0)return;const ww=wallet(),l=ww.town[i];if(l>=8){tip.textContent=NAMES[8]+'은 가장 높은 단계예요';return;}
      if(ww.star<cost(l)){tip.textContent=`별이 ${cost(l)-ww.star}개 모자라요. 판을 하면 모입니다.`;tone(120,.08,'square',.06);return;}
      ww.star-=cost(l);ww.town[i]++;putW(ww);fanfare();town();box.querySelector('.tip').textContent=`${NAMES[l+1]}(으)로 올렸어요!`;};
    bind({back:home});
  }
  /* 출석: 하루 첫 접속 */
  function attend(){
    const w=wallet(),d=today();if(w.last===d)return false;
    const y=new Date(Date.parse(d)-864e5).toISOString().slice(0,10);
    if(w.last)setTimeout(()=>track(cfg.key+'-return'),3000);w.streak=w.last===y?w.streak+1:1;w.last=d;
    const got=5+Math.min(5,w.streak-1)+Math.floor(townSum(w)/5);w.star+=got;putW(w);if(w.streak===1&&!me.runs&&w.star===20+got)return false;
    show(`<h1>★ +${got}</h1><p>${w.streak}일째 접속. 매일 오면 조금씩 늘고, 내 왕국이 클수록 더 받습니다.</p><button class="go" data-a="back">받기</button>`);
    bind({back:home});return true;
  }
  /* 화면 위 작은 단추 (게임 좌표로 자리 잡음) */
  function pin(btn,x,y){const f=()=>{btn.style.left=OX+x*SC+'px';btn.style.top=y*SC+'px';};addEventListener('resize',f);f();document.body.appendChild(btn);}

  return {
    setup(c){
      cfg=c;me=load();css();
      box=el('div','','<div class="in"></div>');box.id='meta';document.body.appendChild(box);
      box.addEventListener('pointerdown',e=>e.stopPropagation());
      if(PREVIEW)return;
      track(cfg.key+'-visit');
      const m=el('button','mbtn','☰ 메뉴');m.onclick=()=>{shareBtn.style.display='none';home();};pin(m,10,66);
      shareBtn=el('button','mbtn','📋 결과 복사');shareBtn.style.display='none';pin(shareBtn,139,66);
      if(!attend())home();
    },
    open:()=>!!box&&box.style.display==='block',
    home,
    hideShare:()=>{if(shareBtn)shareBtn.style.display='none';},
    perk:(id,daily)=>daily?0:(me.perk[id]||0),
    use(id,daily){if(daily||!me.item[id])return false;me.item[id]--;save();return true;},
    /* 판이 끝났을 때: 별·업적·기록. 화면에 적을 글을 돌려준다 */
    end(r){
      track(cfg.key+'-end');
      const w=wallet();let star=r.stars;me.runs++;
      if(r.daily){if(!me.daily[today()])star+=15;me.daily={[today()]:Math.max(me.daily[today()]||0,r.score)};}
      const fresh=cfg.achievements.filter(a=>!me.got.includes(a.id)&&a.ok(r,me));
      for(const a of fresh){me.got.push(a.id);star+=a.star;}
      if(r.score>0){me.top.push({score:r.score,info:(r.daily?'오늘의 도전 · ':'')+r.info,d:today().slice(5)});me.top.sort((a,b)=>b.score-a.score);me.top.length=Math.min(5,me.top.length);}
      w.star+=star;putW(w);save();
      if(shareBtn){shareBtn.style.display='block';shareBtn.textContent='📋 결과 복사';
        const msg=`[${cfg.title}] ${r.daily?today()+' 오늘의 도전 ':''}${r.score.toLocaleString()}점 · ${r.info}\n이 기록 넘을 수 있어?\n${location.href.split('?')[0]}`;
        shareBtn.onclick=()=>{navigator.clipboard&&navigator.clipboard.writeText(msg).then(()=>shareBtn.textContent='복사됨!',()=>shareBtn.textContent='복사 못 함');};}
      return `★ +${star}`+(fresh.length?` · 🏅 ${fresh[0].n}${fresh.length>1?' 외 '+(fresh.length-1):''}`:'');
    },
  };
})();
