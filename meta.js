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
.mbtn{position:fixed;z-index:3;border:0;border-radius:10px;background:#000a;color:#fff;font:800 13px system-ui,sans-serif;padding:6px 11px;cursor:pointer}
`));
  }
  function show(html){box.style.display='block';box.firstChild.innerHTML=html;box.scrollTop=0;}
  const hide=()=>{box.style.display='none';};
  const head=t=>`<span class="star">★ ${wallet().star}</span><h2>${t}</h2>`;
  function bind(map){for(const b of box.querySelectorAll('[data-a]'))b.onclick=()=>{tone(520,.05);const [a,v]=b.dataset.a.split(':');map[a]&&map[a](v,b);};}

  function home(){
    const has=cfg.has();
    show(`<span class="star">★ ${wallet().star}</span><h1>${cfg.title}</h1><p>${cfg.sub}</p>
      ${has?'<button class="go" data-a="cont">▶ 이어하기</button>':''}
      <button class="${has?'':'go'}" data-a="new">${has?'새 판 시작':'▶ 시작하기'}</button>
      <button class="gold" data-a="daily">📅 오늘의 도전 ${me.daily[today()]?'· 내 기록 '+me.daily[today()]:'· 첫 도전 ★15'}</button>
      <div class="two"><button data-a="town">🏰 내 왕국</button><button data-a="shop">⬆ 강화</button></div>
      <div class="two"><button data-a="ach">🏅 업적 ${me.got.length}/${cfg.achievements.length}</button><button data-a="top">📊 내 기록</button></div>
      <button data-a="help">❔ 하는 법</button><p style="text-align:center;margin-top:14px"><a href="privacy.html" style="color:#7fa3bd">개인정보 처리 안내</a></p>`);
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
