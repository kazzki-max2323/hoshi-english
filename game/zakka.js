/* ながれぎ雑貨店: 浜辺の 右はしに ひっそり ある 小さな 雑貨屋。店主の ノラさん（👩‍🦳）と オウムの ピップ（🦜）。
   - 浜辺の 小屋（#window の 中の 小さな 絵）を タップすると ひらく。景色に なじむように 小さく、夜は 窓に あかりが ともる
   - たなの 品物を タップ → 英語で 買いもの 会話（値段・色・サイズ・試着・ねぎる・プレゼント包装・はらい方・レシート・ふくろ）
     ほかに おすすめを きく / 売りに 来た（からの びん・絵本）/ 返品・交換（レシートが あるかで 分かれる）
   - 会話は 答えで 分かれ、エンドが いくつも ある。まちがえた 答えでも 話は すすむ（ピップが まねを する）
   - 品物は ここでしか 買えない: 絵本・絵はがき・おみくじ・プレゼント・フレーズ手帳（game/zakka-data.js）
   - 言った フレーズは 記録され、📒 フレーズ手帳で 見かえせて、クイズも できる
   - むかしの ショップも ここに ひっこした: 📻 ラジオ（いつも ある）・🎵 レコード・🎆 イベント（日替わり＋浜辺の 時間帯で 入れかわる）。
     どの 品物にも 小・中・高の マークが あり、その レベルの 英語で 買う（game/zakka-goods.js・game/zakka-goods-talk.js）
   中身: game/zakka-data.js（品物）と game/zakka-talk.js（会話）。ミナ先生の セリフは この ファイルの さいごに ある */
(()=>{
const {S:ST,sfx:SFX}=BEACH;
const H=HE,esc=H.esc,$=id=>document.getElementById(id);
/* 恋人むけの 品（love: n）は ミナ先生との 段階が n に なったら ならぶ（game/love-more.js） */
const loveOk=i=>(!i.hid||i.hid())&&(!i.love||(window.LOVE&&(LOVE.lvl?LOVE.lvl():LOVE.rec().st)>=i.love&&!(i.id==='g_ring'&&window.WED&&WED.who()==='mio'))||(i.id==='g_ring'&&window.MIOL&&MIOL.ringFor()));
const IT=ZAKKA_ITEMS,PCS=ZAKKA_CARDS,FTS=ZAKKA_FORTUNES,PH=ZAKKA_PHRASES,PHK=Object.keys(PH);
const item=id=>IT.find(i=>i.id===id);
const pickL=a=>a[Math.random()*a.length|0];
const val=(x,c)=>typeof x==='function'?x(c):x;
const LV=['es','jh','hs','adv'];
const NORA={n:'ノラさん',ico:'👩‍🦳',p:1.05,r:.92},PIP={ico:'🦜',p:1.9,r:1.15};

/* ---------- the record ---------- */
const ZD=(()=>{try{const s=JSON.parse(localStorage.getItem(SAVE_KEY)||'{}').zakka;if(s&&s.own)return s}catch(e){}
  return {v:0,own:{},pc:[],fort:[],fortN:0,gift:[],ph:{},end:{},rcpt:{},paid:{},hold:null,bsold:0,gave:{},read:{},quiz:{n:0,best:0},talks:0,ja:0,said:0}})();
_saveHooks.push(()=>{const s=JSON.parse(localStorage.getItem(SAVE_KEY)||'{}');s.zakka=ZD;localStorage.setItem(SAVE_KEY,JSON.stringify(s))});

const myLv=()=>{try{return MINA.level()}catch(e){return 'es'}};
const jaOn=()=>myLv()==='es'||!!ZD.ja;
const books=()=>IT.filter(i=>i.k==='book');
const ownBooks=()=>books().filter(b=>ZD.own[b.id]);
const pcDone=()=>ZD.pc.length>=PCS.length;
const bottles=()=>{try{return Math.max(0,(BOTTLE.rec().n||0)-(ZD.bsold||0))}catch(e){return 0}};
const half=it=>Math.floor(it.p/2);
const paid=id=>ZD.paid[id]||item(id).p;
const UNIQ=['book','note','crystal','map','ring'];
const sellable=()=>IT.filter(i=>(i.k==='book'||i.k==='note')&&ZD.own[i.id]);

/* ---------- 📻🎵🎆 the goods that used to be in the shop (game/zakka-goods.js) ---------- */
const GD=ZAKKA_GOODS,GLV={es:'小',jh:'中',hs:'高'},SCN={es:'gEs',jh:'gJh',hs:'gHs'};
const trackShort=id=>{const n=(typeof TRACKS!=='undefined'&&TRACKS[id]||{}).name||id,m=n.match(/「(.+)」/);return m?m[1]:n};
function good(kind,id){const g=GD[kind]&&GD[kind][id];if(!g)return null;
  if(kind==='radio'){const L=LEVELS[id];return L?Object.assign({kind,id,ico:'📻',n:L.name+'ラジオ',p:L.price||0},g):null}
  if(kind==='music'){const m=CATALOG.music.find(x=>x[0]===id);return m&&typeof TRACKS!=='undefined'&&TRACKS[id]?Object.assign({kind,id,ico:m[2],n:trackShort(id),p:m[1]},g):null}
  if(kind==='food'||kind==='tool')return Object.assign({kind,id},g);   // ⛏️ 鉱山の 道具（game/mine-items.js）   // 🥪 持ち帰りの 食べ物（game/food-data.js）
  const e=CATALOG.event.find(x=>x.id===id);return e?Object.assign({kind,id,ico:e.ico,n:e.n,p:e.p,t:e.t,sec:e.sec,k:e.k},g):null}
const gOwned=it=>it.kind==='radio'?ST.radios.some(r=>r.lv===it.id):it.kind==='music'?ST.music.includes(it.id):false;
const gScene=it=>gOwned(it)?'gOwn':SCN[it.lv]||'gEs';
/* the shelf: the radios are always there. Records and events change every day, and again with the beach's time of day
   (the same day and time of day always shows the same shelf). Each kind shows something of every level (小・中・高) */
const shelfDay=()=>{const d=new Date();return d.getFullYear()+'-'+(d.getMonth()+1)+'-'+d.getDate()};
function rnd(seed){let h=2166136261;for(const ch of seed)h=Math.imul(h^ch.charCodeAt(0),16777619);h=Math.imul(h^h>>>15,h|1);h^=h+Math.imul(h^h>>>7,h|61);return ((h^h>>>14)>>>0)/4294967296}
const phNow=()=>{try{return phaseOf(GH())[1]}catch(e){return 'noon'}};
function pickShelf(list,n,score){const sc=list.map(it=>[it,score(it)]).sort((a,b)=>b[1]-a[1]).map(x=>x[0]),out=[];
  ['es','jh','hs'].forEach(lv=>{const it=sc.find(x=>x.lv===lv&&!out.includes(x));if(it&&out.length<n)out.push(it)});
  sc.forEach(it=>{if(out.length<n&&!out.includes(it))out.push(it)});return out.sort((a,b)=>a.p-b.p)}
function lineup(){const ph=phNow(),dk=shelfDay()+':'+ph;
  const radio=[...H.LV_ORDER,'star'].map(k=>good('radio',k)).filter(Boolean);
  const music=pickShelf(Object.keys(GD.music).map(id=>good('music',id)).filter(it=>it&&!gOwned(it)),4,it=>rnd(dk+it.id)+(it.t&&it.t.includes(ph)?.6:0));
  const event=pickShelf(Object.keys(GD.event).map(id=>good('event',id)).filter(it=>it&&H.onSale(it)),6,it=>rnd(dk+it.id)+(it.t?.3:0));
  /* 🥪 食べ物は 日替わり（8品）。 おにぎりは いつも ある */
  const fd=Object.keys(GD.food||{}).map(id=>good('food',id)).filter(Boolean),fdk='f:'+shelfDay();
  const food=[...fd.filter(it=>it.always),...pickShelf(fd.filter(it=>!it.always),8,it=>rnd(fdk+it.id))];
  /* 12/5 ⛏️ 鉱山の たなは なくした（いまの 鉱山では つかわない）。 🌙 夜の 道具（お守り・ろうそく・カメラ）だけ 🧺雑貨の たなの 下に のこす */
  const tool=Object.keys(GD.tool||{}).map(id=>good('tool',id)).filter(it=>it&&it.hr).sort((a,b)=>a.p-b.p);
  return {radio,music,event,food,tool,ph}}
/* real minutes until the shelf changes (one beach day = three real hours) */
function nextMin(){let h=12;try{h=GH()}catch(e){}let best=24;PHASES.forEach(p=>{const d=(p[0]-h+24)%24;if(d>0&&d<best)best=d});return Math.max(1,Math.ceil(best*7.5))}
/* 🧺 the 雑貨 shelf changes every day (game/zakka-more.js): 6 things from the pool, sometimes one ✨ rare thing.
   Always there: postcards, fortune cookies, the notebook, the things for Mina's sweetheart (love), and what Nora keeps for you */
const STAPLE=['pc','fortune','note'],DAYN=6;
function today(){const dk='zk:'+shelfDay(),hold=ZD.hold&&item(ZD.hold);
  const fixed=IT.filter(i=>!i.lux&&loveOk(i)&&(STAPLE.includes(i.id)||i.love||i===hold));
  const pool=IT.filter(i=>!i.lux&&!i.rare&&loveOk(i)&&!fixed.includes(i)&&!(UNIQ.includes(i.k)&&ZD.own[i.id])).sort((a,b)=>rnd(dk+b.id)-rnd(dk+a.id));
  const day=[],bk=pool.find(i=>i.k==='book');if(bk)day.push(bk);
  pool.forEach(i=>{if(day.length<DAYN&&!day.includes(i))day.push(i)});
  const rs=IT.filter(i=>i.rare&&loveOk(i)&&!fixed.includes(i)&&!(UNIQ.includes(i.k)&&ZD.own[i.id]));
  let rare=rs.length&&rnd(dk+':rare')<.3?rs[rnd(dk+':which')*rs.length|0]:null;
  /* ✨ there is only one: once bought it is gone for the day (ZD.rareBuy = {d:that day, id}) */
  const rb=ZD.rareBuy,sold=rb&&rb.d===dk?item(rb.id):null;if(sold)rare=null;
  return {day:day.sort((a,b)=>a.p-b.p),fixed,rare,sold,all:[...(rare?[rare]:[]),...day,...fixed]}}
const rareAll=()=>IT.filter(i=>i.rare);
/* listening before buying: the record plays, and if it isn't bought the old music comes back */
let PV=null;
function pvDone(bought){if(!PV)return;PV=null;if(bought)return;try{H.stopMusic();H.musAt()}catch(e){}}
/* 🎶 お店の BGM: 毎日・浜辺の 時間帯ごとに ノラさんが 1曲 えらぶ（その 時間に あう 曲が 出やすい）。 音は 40%。
   もっていない 曲も ながれる。 レコードの タブの 「いま ながれている 曲」から ノラさんと 話して 買える（game/zakka-now.js） */
function bgmSong(){const ph=phNow(),dk=shelfDay()+':'+ph+':bgm';
  const a=Object.keys(GD.music).filter(id=>typeof TRACKS!=='undefined'&&TRACKS[id]&&CATALOG.music.some(x=>x[0]===id));if(!a.length)return null;
  return a.map(id=>[id,rnd(dk+id)+(GD.music[id].t&&GD.music[id].t.includes(ph)?.7:0)]).sort((x,y)=>y[1]-x[1])[0][0]}
if(H.placeBgm)H.placeBgm('zakka',{id:bgmSong,v:.4});
/* events bought here start when you go back to the beach */
const pendEv=[];
H.on('home',()=>{if(!pendEv.length)return;let t=400;pendEv.splice(0).forEach(it=>{setTimeout(()=>H.goods.event(it),t);t+=Math.min(30,it.sec||12)*1000})});

/* the tools the talks use (game/zakka-talk.js) */
const Z={good,lineup,gOwned,gScene,phNow,
  alt:c=>{const L=lineup()[c.it.kind]||[];return L.filter(x=>x.id!==c.it.id&&x.p>0&&x.p<c.it.p&&!gOwned(x)).sort((a,b)=>b.p-a.p)[0]||null},
  preview:c=>{c.pv=1;if(!ST.sound){H.toast('🔇 音を オンにすると 聞けるよ');return}if(!PV)PV={prev:H.playing};H.playTrack(c.it.id)},
  ownGoods:seed=>{const a=[...ST.radios.map(r=>good('radio',r.lv)),...ST.music.map(id=>good('music',id))].filter(Boolean);const k=a.length?(seed||0)%a.length:0;return a.slice(k).concat(a.slice(0,k))},
item,coins:()=>ST.coins,visits:()=>ZD.v||0,tgs:()=>{try{return window.TUTOR?TUTOR.sellable():[]}catch(e){return []}},held:()=>ZD.hold,own:id=>!!ZD.own[id],pcDone,bottles,half,paid,sellable,returnable:sellable,
  price:c=>c.it.p>0?Math.max(1,Math.round(c.it.p*(1-(c.disc||0)))):0,  // むりょうの 品は 0まい（1まい 取らない）
  part:()=>{const h=(typeof GH==='function'?GH():new Date().getHours());return h>=5&&h<12?'morning':h>=12&&h<18?'afternoon':'evening'},
  partJ:()=>{const h=(typeof GH==='function'?GH():new Date().getHours());return h>=5&&h<12?'おはよう':h>=12&&h<18?'こんにちは':'こんばんは'},
  recBook:()=>{const i=LV.indexOf(myLv()),a=books().filter(b=>!ZD.own[b.id]);return a.find(b=>LV.indexOf(b.lv)===i)||a.find(b=>LV.indexOf(b.lv)<i)||a[0]||null},
  altGift:id=>{const t=today().all.filter(i=>i.k==='gift'),g=t.length>1?t:IT.filter(i=>i.k==='gift'&&loveOk(i)&&!i.rare);return g[(g.findIndex(i=>i.id===id)+1)%g.length]},
  bonusW:()=>pcDone()?'fortune cookie':'postcard',bonusJ:()=>pcDone()?'おみくじ クッキー':'絵はがき',
  rcpt:id=>!!ZD.rcpt[id],
  /* お会計の 聞き方: 同じ ものが つづけて 出ないように、 前回の ものを おぼえておく */
  pickV:(k,a)=>{const m=ZD.ck=ZD.ck||{},p=a.length>1?a.filter(x=>x!==m[k]):a,x=p[Math.random()*p.length|0];m[k]=x;return x},
  sameShape:(k,ks)=>{const m=ZD.ck=ZD.ck||{},s=ks.slice().sort().join(',');if(m['sh_'+k]===s)return true;m['sh_'+k]=s;return false},
  exList:c=>books().filter(b=>!ZD.own[b.id]&&b.id!==c.it.id),
  diff:c=>Math.max(0,c.to2.p-paid(c.it.id))};
const SC=Object.assign(ZAKKA_TALK(Z),typeof ZAKKA_GOODS_TALK==='function'?ZAKKA_GOODS_TALK(Z):{},typeof ZAKKA_NOW_TALK==='function'?ZAKKA_NOW_TALK(Z):{});

/* ---------- voice: the device's reader (Nora a little low and slow, Pip high and quick) ---------- */
let enVoice=null;
function pickVoice(){if(!window.speechSynthesis)return;const vs=speechSynthesis.getVoices().filter(v=>/^en[-_]/i.test(v.lang));
  enVoice=vs.find(v=>/en[-_]US/i.test(v.lang)&&/Samantha|Google|Natural/i.test(v.name))||vs.find(v=>/en[-_]US/i.test(v.lang))||vs[0]||null}
if(window.speechSynthesis){pickVoice();speechSynthesis.addEventListener&&speechSynthesis.addEventListener('voiceschanged',pickVoice)}
let talkOn=false,talkId=0,talkMax=0;
function talk(en,c){if(!ST.sound||!window.speechSynthesis)return;
  try{speechSynthesis.cancel();const u=new SpeechSynthesisUtterance(sayNames(en).replace(/\.\.\.\s*/g,' '));u.lang='en-US';if(enVoice)u.voice=enVoice;
    u.pitch=c?c.p:1;u.rate=(ST.slow?.72:.92)*(c?c.r:1);u.volume=Math.min(1,(ST.vol&&ST.vol.voice!=null)?ST.vol.voice:1);
    const id=++talkId;talkOn=true;talkMax=Date.now()+3000+String(en).length*(ST.slow?140:100)/(c?c.r:1);u.onend=u.onerror=()=>{if(id===talkId)talkOn=false};speechSynthesis.speak(u)}catch(e){talkOn=false}}
const hush=()=>{try{speechSynthesis.cancel()}catch(e){}};

/* ---------- Mina ---------- */
const mline=(k,v)=>MINA.line(k,v||{});
const minaBox=(k,v)=>{const [ex,tx]=mline(k,v);return `<div class="kmina"><span class="lface">${MINA.face('m',ex)}</span><p>${tx}</p></div>`};

/* ================================================================ the hut on the beach */
const HUT=`<svg viewBox="0 0 64 56" aria-hidden="true">
  <ellipse cx="32" cy="53.4" rx="31" ry="2.6" fill="rgba(0,0,0,.28)"/>
  <path d="M6 49 L58 49 L59 52 L5 52 Z" fill="#b8956a" stroke="#6e5238" stroke-width=".6"/><path d="M18 49 L17.6 52 M30 49 L30.4 52 M44 49 L43.6 52" stroke="#8a6a4a" stroke-width=".5"/>
  <path d="M10.0 24 Q30.7 23.5 51.4 24.3 L51.0 29 Q30.7 29.4 10.6 29 Z" fill="#9c7a56" stroke="#5e4630" stroke-width=".5"/><ellipse cx="14" cy="26.5" rx="1" ry=".6" fill="#6e5238" opacity=".7"/><path d="M8.8 29 Q29.4 28.5 50.0 29.3 L49.6 34 Q29.4 34.4 9.4 34 Z" fill="#8a6a4a" stroke="#5e4630" stroke-width=".5"/><ellipse cx="23" cy="31.5" rx="1" ry=".6" fill="#6e5238" opacity=".7"/><path d="M10.0 34 Q30.7 33.5 51.4 34.3 L51.0 39 Q30.7 39.4 10.6 39 Z" fill="#a8865e" stroke="#5e4630" stroke-width=".5"/><ellipse cx="32" cy="36.5" rx="1" ry=".6" fill="#6e5238" opacity=".7"/><path d="M8.8 39 Q29.4 38.5 50.0 39.3 L49.6 44 Q29.4 44.4 9.4 44 Z" fill="#94704e" stroke="#5e4630" stroke-width=".5"/><ellipse cx="41" cy="41.5" rx="1" ry=".6" fill="#6e5238" opacity=".7"/><path d="M10.0 44 Q30.7 43.5 51.4 44.3 L51.0 49 Q30.7 49.4 10.6 49 Z" fill="#9c7a56" stroke="#5e4630" stroke-width=".5"/><ellipse cx="18" cy="46.5" rx="1" ry=".6" fill="#6e5238" opacity=".7"/>
  <path d="M3 26 L4.8 29.6 L6.6 26 L8.4 28.4 L10.2 26 L12.0 29.6 L13.8 26 L15.6 28.4 L17.4 26 L19.2 29.6 L21.0 26 L22.8 28.4 L24.6 26 L26.4 29.6 L28.2 26 L30.0 28.4 L31.8 26 L33.6 29.6 L35.4 26 L37.2 28.4 L39.0 26 L40.8 29.6 L42.6 26 L44.4 28.4 L46.2 26 L48.0 29.6 L49.8 26 L51.6 28.4 L53.4 26 L55.2 29.6 L57.0 26 L58.8 28.4 L60.6 26 L60.8 29.6 L61.0 26 L32 6 Z" fill="#d6b56a"/>
  <path d="M3 26 L32 6 L61 26" fill="none" stroke="#9c7a3a" stroke-width="1.2" stroke-linejoin="round"/>
  <path d="M12 20 L14 26 M20 14.6 L22 25 M28 9 L29 25 M36 9 L35 25 M44 14.6 L42 25 M52 20 L50 26" stroke="#b08a44" stroke-width=".6"/>
  <path d="M3 26 L4.8 29.6 L6.6 26 L8.4 28.4 L10.2 26 L12.0 29.6 L13.8 26 L15.6 28.4 L17.4 26 L19.2 29.6 L21.0 26 L22.8 28.4 L24.6 26 L26.4 29.6 L28.2 26 L30.0 28.4 L31.8 26 L33.6 29.6 L35.4 26 L37.2 28.4 L39.0 26 L40.8 29.6 L42.6 26 L44.4 28.4 L46.2 26 L48.0 29.6 L49.8 26 L51.6 28.4 L53.4 26 L55.2 29.6 L57.0 26 L58.8 28.4 L60.6 26 L60.8 29.6 L61.0 26" fill="none" stroke="#9c7a3a" stroke-width=".6"/>
  <path d="M26 6.4 Q32 3.6 38 6.4" stroke="#7a5a2a" stroke-width="1.4" fill="none" stroke-linecap="round"/>
  <g class="zkPip"><path d="M51.4 21.4 Q49.6 17 52 14.6 Q55 13.6 55.6 16.6 Q55.8 20 53.6 22 Z" fill="#3fbf6a"/><path d="M52 14.8 Q53.4 12.6 55.2 14.2 Q54.2 15.4 53 15.6 Z" fill="#e8463e"/>
   <path d="M55.4 15.4 L57.2 16.2 L55.4 17 Z" fill="#ffcf4a"/><circle cx="54.2" cy="15.6" r=".5" fill="#1a1a1a"/><path d="M52.6 21.6 L51.6 24.6 L53.6 22.4 Z" fill="#2f8fe0"/><path d="M50.6 18.6 Q50 21 51.6 22" stroke="#2fa75a" stroke-width=".7" fill="none"/></g>
  <rect x="13" y="30" width="13" height="10" rx="1" fill="#3a2f2a" stroke="#5e4630" stroke-width=".8"/>
  <rect class="zkWin" x="14" y="31" width="11" height="8" rx=".6" fill="#2b2a3a"/><path d="M19.5 31 V39 M14 35 H25" stroke="#5e4630" stroke-width=".7"/>
  <path d="M10.4 30 L13 30 L13 40 L10.4 40 Z M26 30 L28.6 30 L28.6 40 L26 40 Z" fill="#7fb6c4" stroke="#4e7f8c" stroke-width=".5"/>
  <path d="M11.7 31 V39 M27.3 31 V39" stroke="#5e95a4" stroke-width=".4"/>
  <rect x="12.6" y="40" width="14" height="1.6" rx=".5" fill="#c49462"/>
  <circle cx="16" cy="38.6" r="1.4" fill="#7fd0e8" opacity=".9"/><path d="M21 39.8 L21 36.6 L22.4 36.6 L22.4 39.8 Z" fill="#6fbf7a"/><circle cx="23.6" cy="39" r=".9" fill="#ff9ab0"/>
  <rect x="33" y="30" width="12" height="19" rx="1" fill="#6e5238" stroke="#4a3624" stroke-width=".7"/><path d="M37 30 V49 M41 30 V49" stroke="#5a4330" stroke-width=".5"/><circle cx="43" cy="40" r=".8" fill="#d8b878"/>
  <path d="M39 35 L39.6 36.6 L41.3 36.7 L40 37.8 L40.4 39.4 L39 38.5 L37.6 39.4 L38 37.8 L36.7 36.7 L38.4 36.6 Z" fill="#ff9a6a"/>
  <path d="M34 26.6 L35 28.4 M44 26.6 L43 28.4" stroke="#6e5238" stroke-width=".4"/>
  <path d="M32 28.2 Q39 27.2 46 28.6 L45.6 32 Q39 31 32.4 31.8 Z" fill="#c9b08a" stroke="#6e5238" stroke-width=".5" transform="rotate(-3 39 30)"/>
  <text x="39" y="30.9" font-size="3.2" text-anchor="middle" fill="#5a4330" font-family="Georgia,serif" font-weight="bold" transform="rotate(-3 39 30)">SHOP</text>
  <path d="M8 27 Q12 30 16 27.6 M24 27.4 Q28 30.4 31 27.6" stroke="#e9dcc0" stroke-width=".4" fill="none"/>
  <circle cx="10" cy="28.6" r=".9" fill="#fff4e6"/><circle cx="13.6" cy="29.4" r=".8" fill="#ffd1dc"/><circle cx="26.6" cy="29.2" r=".8" fill="#fff4e6"/><circle cx="29.6" cy="28.8" r=".9" fill="#cdeaff"/>
  <g class="zkNet"><path d="M47 24 Q52 30 50.6 42 L48 45" fill="none" stroke="#e4d8bc" stroke-width=".5"/><path d="M48 26 L51 36 M50 26 Q48 34 49.4 42" stroke="#e4d8bc" stroke-width=".35" fill="none"/>
   <circle cx="51" cy="38" r="2.6" fill="#5fb0e0" stroke="#e4d8bc" stroke-width=".4"/><circle cx="50.2" cy="37.2" r=".8" fill="#fff" opacity=".7"/></g>
  <g class="zkBarrel"><path d="M54 40 Q53 44.6 54 49 L61 49 Q62 44.6 61 40 Z" fill="#9c6b3d" stroke="#5e4630" stroke-width=".5"/><path d="M53.6 42.6 H61.4 M53.6 46.6 H61.4" stroke="#5e4630" stroke-width=".7"/>
   <path d="M55 40 L55.6 35.6 M57.4 40 L57.4 34.6 M59.6 40 L59.2 36" stroke="#6fbf7a" stroke-width="1.2" stroke-linecap="round"/><circle cx="57.4" cy="34.4" r="1" fill="#ffcf4a"/></g>
  <g class="zkCrate"><rect x="3" y="43" width="7" height="6" fill="#c49462" stroke="#6e5238" stroke-width=".5"/><path d="M3 43 L10 49 M10 43 L3 49" stroke="#8a6a4a" stroke-width=".4"/>
   <path d="M5 43 L5 39.6 Q5 38.6 5.6 38.6 Q6.2 38.6 6.2 39.6 L6.2 43 Z" fill="#7fd0c0" opacity=".9"/><path d="M7.4 43 L7.4 40.6 Q7.4 39.8 8 39.8 Q8.6 39.8 8.6 40.6 L8.6 43 Z" fill="#a8c8ff" opacity=".9"/></g>
  <path d="M30.6 29 L30.6 32" stroke="#4a3a2a" stroke-width=".5"/>
  <path d="M29.2 32 L32 32 L31.6 36 L29.6 36 Z" fill="#4a3a2a"/><rect class="zkWin" x="29.8" y="32.6" width="1.6" height="2.8" fill="#2b2a3a"/>
</svg>`;
/* the night light: drawn on top of the hut, outside its darkening filter, so a soft warm window and lamp show at night (opacity follows --dk) */
const GLOW=`<svg viewBox="0 0 64 56" aria-hidden="true">
  <defs><radialGradient id="zkg"><stop offset="0" stop-color="rgba(255,206,130,.75)"/><stop offset="1" stop-color="rgba(255,206,130,0)"/></radialGradient></defs>
  <ellipse cx="30" cy="52" rx="26" ry="4" fill="url(#zkg)" opacity=".45"/>
  <ellipse cx="19.5" cy="35.5" rx="14" ry="11" fill="url(#zkg)" opacity=".8"/>
  <rect x="14" y="31" width="11" height="8" rx=".6" fill="#ffd690" opacity=".95"/><path d="M19.5 31 V39 M14 35 H25" stroke="#6e5238" stroke-width=".7"/>
  <g class="zkLamp"><circle cx="30.6" cy="34.2" r="8" fill="url(#zkg)"/><rect x="29.8" y="32.6" width="1.6" height="2.8" fill="#fff0c0"/></g>
</svg>`;
function hut(){let b=$('zkHut');const w=$('window');if(!w)return;
  if(!b){b=document.createElement('button');b.id='zkHut';b.setAttribute('aria-label','浜辺の 雑貨屋');b.innerHTML=`<span class="zkBody">${HUT}</span><span class="zkGlow">${GLOW}</span>`;w.appendChild(b);
    b.onclick=e=>{e.stopPropagation();if(H.screen!=='home')return;SFX.shop();open()}}
  let d;try{d=SCENE.dbg()}catch(e){return}
  /* game.js sandSpots() and cg.js hut() use this size and place too: change them together */
  const k=d.k,wd=Math.round(50*k);b.style.width=wd+'px';
  b.style.left=Math.round(d.WW*.9-wd/2)+'px';b.style.top=Math.round(d.shore-d.WT+36*k-wd*53.4/64)+'px';
  const dk=Math.max(0,Math.min(1,d.dark||0));b.style.setProperty('--dk',dk.toFixed(2));
  b.classList.toggle('off',H.screen!=='home')}
setTimeout(hut,500);addEventListener('resize',()=>setTimeout(hut,200));setInterval(hut,2500);
H.on('home',()=>setTimeout(hut,50));

/* ================================================================ the shop */
function greet(){
  const g=[["Welcome to Driftwood Goods! Take a look around.","ながれぎ雑貨店へ ようこそ！ ゆっくり 見ていってね。"],
    ["Hello again! Everything on this shelf has a story.","また 来てくれたのね！ この たなの ものには みんな 物語が あるの。"],
    [`Good ${Z.part()}! Pip has been waiting for you.`,`${Z.partJ()}！ ピップが 待ってたわよ。`],
    ["Tap anything on the shelf. Then let's talk in English!","たなの ものを タップしてね。 そしたら 英語で 話しましょう！"]];
  if(ZD.hold&&item(ZD.hold))g.push([`I'm still keeping the ${item(ZD.hold).w} for you.`,`${item(ZD.hold).n}、 まだ とっておいてるわよ。`]);
  {const lx=IT.filter(i=>i.lux&&loveOk(i)&&!ZD.own[i.id]&&ST.coins>=i.p);if(lx.length){const x=pickL(lx);g.push([`Would you like to see the glass case? The ${x.w} is something special.`,`ガラスケース、 見てみる？ ${x.n}は とくべつよ。`])}}
  {const L=lineup();if(L.music.length)g.push([`The records change every day. Today's records are here until the ${({dawn:'morning',morning:'afternoon',noon:'evening',evening:'sunset',sunset:'night',night:'dawn'})[L.ph]}.`,`レコードは 毎日 入れかわるの。 いまの たなは あと ${nextMin()}分くらいよ。`]);
   const e=L.event[L.event.length-1];if(e)g.push([`Want to see the ${e.en}? Donate at the festival board on the beach. I'm the chair of the committee!`,`${e.n}を 見たい？ 浜辺の お祭りの 掲示板で 寄付してね。 わたし、 実行委員長 なのよ！`]);
   if(!ST.radios.length)g.push(["Look at the radios! The little one is free. Take it home!","ラジオを 見て！ 小さいのは ただよ。 もっていってね！"])}
  {const T=today();if(T.rare){const r=[`You're lucky today! I have a ${T.rare.w}. It doesn't come in often.`,`きょうは ついてるわね！ ${T.rare.n}が あるの。 めったに 入らないのよ。`];g.push(r,r,r)}
   if(T.sold){const w=T.sold.w,n=T.sold.n;g.push(
     [`The ${w} found a good home with you. Take good care of it!`,`${n}、 いい 人の ところへ 行ったわね。 だいじに してね！`],
     [`The special spot is empty now. You got the only ${w}!`,`とくべつの たなは もう からっぽ。 たった 1つの ${n}は あなたの ものよ！`],
     [`I'll keep my eyes open for the next special thing. Come back in a few days!`,`つぎの めずらしい 品も さがしておくわね。 また 数日したら 来てね！`])}
   g.push(["The shelf is different every day. Let's see what came in today!","たなは 毎日 ちがうの。 きょうは なにが 入ったかしら！"]);
   if(window.DUNGEON)g.push(["Going down to the mine? Take some food with you. An empty stomach is a miner's worst enemy.","鉱山に 行くの？ 食べ物を もっていってね。 からっぽの おなかは 鉱夫の いちばんの 敵よ。"]);
   {const f=(lineup().food||[]).filter(x=>!x.always);if(f.length){const x=pickL(f);g.push([`Hungry? The food shelf has ${/s$/.test(x.en)?'some':/^[aeiou]/i.test(x.en)?'an':'a'} ${x.en} today. Take it home for later!`,`おなか すいてる？ きょうは 食べ物の たなに ${x.n}が あるわ。 持ち帰って あとで どうぞ！`])}}
   const d=T.day.filter(i=>i.k==='gift');if(d.length){const x=pickL(d);g.push([`A ${x.w} came in today. Someone on the beach might like it.`,`きょうは ${x.n}が 入ったの。 浜辺の だれかが よろこぶかも。`])}}
  if(ZD.gift.length)g.push(["Did you give your present yet? I'm sure they'll love it.","プレゼント、 もう わたした？ きっと よろこぶわ。"]);
  if(Z.tgs().length)g.push(["Did Riku give you something nice? I'd love to see it.","リクから なにか すてきな もの もらった？ 見てみたいわ。"]);
  if(bottles()>0)g.push(["If you find empty bottles, bring them to me. I buy them!","からの びんが あったら もってきてね。 買いとるわよ！"]);
  if(ST.music.some(id=>GD.music[id]))g.push(["Tired of a record? I buy records, too. Tap \"Sell\" and pick one.","あきちゃった レコード ある？ レコードも 買いとるわよ。 「売る」から えらんでね。"]);
  {const nid=bgmSong(),ng=nid&&good('music',nid);if(ng&&ST.sound){const ph=phNow(),fit=ng.t&&ng.t.includes(ph),PJ={dawn:'夜明け',morning:'朝',noon:'お昼',evening:'夕方',sunset:'夕暮れ',night:'夜'},PE={dawn:'dawn',morning:'the morning',noon:'noon',evening:'the evening',sunset:'sunset',night:'the night'};
    g.push(fit?[`Do you hear the music? It's "${ng.en}." It's perfect for ${PE[ph]}.`,`音楽、 聞こえる？ 「${ng.n}」よ。 ${PJ[ph]}に ぴったりなの。`]:[`Today's song is "${ng.en}." Pip picked it!`,`きょうの 曲は 「${ng.n}」。 ピップが えらんだのよ！`],
      gOwned(ng)?[`Oh, you have "${ng.en}," too, don't you? We have the same taste.`,`「${ng.n}」、 あなたも もってるわよね？ 好みが にてるわ。`]:[`Do you like this song? Look at the records shelf. You can ask me about it.`,`この 曲、 気に入った？ レコードの たなを 見てね。 曲の こと、 聞いてくれて いいのよ。`])}}
  if((h=>h>=21||h<5)((typeof GH==='function'?GH():new Date().getHours())))g.push(["It's late! I'm almost closing, but come in.","おそい 時間ね！ もうすぐ 閉店だけど、 どうぞ。"]);
  /* 💰 11/23 値上げ: さいしょの 1回だけ ノラさんが わけを 話す */
  if(ZD.met&&!ZD.priceNora){ZD.priceNora=1;save();return pickL([
    ["I've been finding better things lately, so the prices went up a little. Good things are worth saving for!","さいきん いい 品物が 入るように なってね、 値段も 少し 上がったの。 いい ものは ためて 買う かちが あるわよ！"],
    ["Everything on the shelf is handpicked now. It costs more, but I promise it's worth it.","たなの 品物は ぜんぶ わたしが えらびぬいたの。 少し 高いけど、 その ぶん いい ものよ。"]])}
  return pickL(g)}
function noraLine(en,ja){const on=jaOn();
  return `<div class="lsay kth zkhi"><span class="lface kf">${NORA.ico}</span><div class="lbody"><p class="ken">${esc(en)}<button class="ksay" data-say="${esc(en)}" aria-label="もう一度 きく">🔊</button></p><small class="kja ${on?'on':''}">${esc(ja)}</small>${on?'':'<button class="kjab">訳を 見る</button>'}</div></div>`}
function bindLine(root){root.querySelectorAll('[data-say]').forEach(b=>b.onclick=e=>{e.stopPropagation();talk(b.dataset.say,NORA)});
  root.querySelectorAll('.kjab').forEach(b=>b.onclick=()=>{SFX.pop();const j=b.parentNode.querySelector('.kja');if(j)j.classList.add('on');b.remove()})}
const endsAll=()=>Object.values(SC).reduce((a,s)=>a+Object.values(s.nodes).filter(n=>n.end).length,0);
const endsN=()=>Object.keys(ZD.end).length;
const phN=()=>Object.keys(ZD.ph).filter(k=>PH[k]).length;
const bagN=()=>(window.FOOD?FOOD.count():0)+ownBooks().length+ZD.pc.length+ZD.fortN+ZD.gift.length+(ZD.own.note?1:0)+(ZD.own.crystal?1:0)+(ZD.own.moonmap?1:0)+(ZD.own.g_ring?1:0)+(window.ADV&&ADV.has()?1:0)+(window.MINE?MINE.toolList().filter(t=>t.hr).reduce((a,t)=>a+MINE.toolN(t.id),0):0);

function open(tab){if(tab==='tool'){tab='zakka';nightOpen=true}if(!ZD.v){ZD.v=1;save();if(tab)tabNow=tab;return play('hello')}
  ZD.v++;save();shop(tab)}
let tabNow='zakka',jukeOpen=false,nightOpen=false;
const TABS=[['zakka','🧺','雑貨'],['food','🥪','食べ物'],['radio','📻','ラジオ'],['music','🎵','レコード']];  /* 🎆 イベントは お祭りの 掲示板の 寄付に うつした（game/fest.js） */
/* 📻 / 🎵 / 🎆 tabs: the goods, each with its 小・中・高 mark */
function goodsShelf(kind){const L=lineup(),list=L[kind]||[];
  const tile=it=>{const own=gOwned(it),fn=it.kind==='food'&&window.FOOD?(FOOD.rec().bag[it.id]||0):it.kind==='tool'&&window.MINE?MINE.toolN(it.id):0;return `<button class="zkit zkg ${own?'own':''}" data-g="${it.kind}:${it.id}"><i class="zlv zlv-${it.lv}">${GLV[it.lv]}</i>${fn?`<i class="zkfn">🎒${fn}</i>`:''}<span class="zi">${it.ico}</span><span class="zn">${esc(it.n)}</span><span class="zp">${own?'✓ もってる':it.p?'🪙'+it.p.toLocaleString():'むりょう'}</span>${it.kind==='food'&&window.FOOD?`<span class="zkhp">${FOOD.fxTxt(it)}</span>`:''}${it.kind==='tool'?`<span class="zkhp zktl">${esc(it.s)}</span>`:''}</button>`};
  let h=list.length?`<div class="zkshelf zkgs zkgs-${kind}">${list.map(tile).join('')}</div>`:`<p class="note">${kind==='music'?'🎵 レコードは ぜんぶ もってるよ！':'いまは なにも ないみたい'}</p>`;
  if(kind==='food')h+=`<p class="note zkrot">🔄 食べ物は 毎日 入れかわるよ ・ 持ち帰り用。 🍙 おなかが もどる${window.FOOD?`（いま ${FOOD.hp()}/${FOOD.MAX}）`:''}<br>⛏️ 鉱山には 3つまで もっていける。 あまい物・くだものは 鉱山で ❤HPも もどる</p>`;
  else if(kind==='tool')h+=`<p class="note zkrot">🌙 深夜（0〜4時）の お店の ふしぎな できごとに つかう 品だよ</p>`;
  else if(kind!=='radio')h+=`<p class="note zkrot">🔄 あと やく${nextMin()}分で たなが 入れかわるよ</p>`;
  if(kind==='music'){const mine=ST.music.filter(id=>typeof TRACKS!=='undefined'&&TRACKS[id]);
    {const nid=bgmSong(),ng=nid&&good('music',nid);if(ng){const own=gOwned(ng),pv=H.playing&&H.playing!==H.bgmOn;
      h=`<button class="zknow ${own?'own':''}" id="zknow"><span class="zkeq" aria-hidden="true"><i></i><i></i><i></i></span><span class="zknt"><small>🎶 いま お店で ながれている 曲${!ST.sound?' ・ 🔇 音が オフ':pv?' ・ いまは 試聴中':''}</small><b>${ng.ico} ${esc(ng.n)}</b></span><span class="zknp"><i class="zlv zlv-${ng.lv}">${GLV[ng.lv]}</i>${own?'✓ 購入ずみ':'🪙'+ng.p.toLocaleString()}<small>💬 話す${own?'':'・買う'}</small></span></button>`+h}}
    if(mine.length)h+=`<details class="mfold zkjuke" ${jukeOpen?'open':''}><summary>🎵 もってる 曲 ${mine.length}</summary><p class="note">試聴できるよ。 カードショップの BGMにも なるよ</p><div class="zkbag">${mine.map(id=>{const m=CATALOG.music.find(x=>x[0]===id)||[id,0,'🎵'],on=H.playing===id&&H.bgmOn!==id;
      return `<div class="ritem zkbi ${on?'has':''}"><span class="ri">${m[2]}</span><span class="rn"><b>${esc(trackShort(id))}</b>${on?'<small>🎵 試聴中</small>':''}</span><span class="rbtn"><button class="play ${on?'on':''}" data-pl="${id}">${on?'■ とめる':'▶ 試聴'}</button>${GD.music[id]?`<button class="sub" data-sm="${id}">売る</button>`:''}</span></div>`}).join('')}</div></details>`}
  return h}
function shop(tab){hush();pvDone(false);if(tab==='tool'){tab='zakka';nightOpen=true}if(typeof tab==='string'&&TABS.some(t=>t[0]===tab))tabNow=tab;const [en,ja]=greet(),TD=today();
  if(TD.rare&&tabNow==='zakka'&&!(ZD.rareSeen||{})[TD.rare.id]){ZD.rareSeen=Object.assign(ZD.rareSeen||{},{[TD.rare.id]:1});save()}
  const tile=it=>{const own=UNIQ.includes(it.k)?ZD.own[it.id]:0,out=it.k==='pc'&&pcDone(),held=ZD.hold===it.id;
    return `<button class="zkit ${own?'own':''} ${out?'out':''}" data-i="${it.id}"><span class="zi">${it.ico}</span><span class="zn">${esc(it.n.replace(/^絵本/,''))}</span><span class="zp">${own?'✓ もってる':out?'うりきれ':held?'🔖 とりおき':'🪙'+it.p}</span></button>`};
  H.show('zakka',`<section class="pnl zk">
    <div class="qtop"><button class="x" id="zkx" aria-label="もどる">←</button><b>🏚️ ながれぎ雑貨店</b>${window.GIFT?GIFT.btn('nora','zkgv'):'<span class="qn"></span>'}</div>
    <div id="zkhi">${noraLine(en,ja)}</div>
    <div class="seg tabs zktabs">${TABS.map(([k,i,n])=>`<button data-zt="${k}" class="${tabNow===k?'on':''}"><span>${i}</span>${n}</button>`).join('')}</div>
    ${tabNow==='zakka'?`${TD.rare?`<div class="zkrare"><small>✨ きょうだけの めずらしい 品</small><div>${tile(TD.rare)}</div></div>`:TD.sold?`<div class="zkrare sold"><small>✨ きょうだけの めずらしい 品 ・ あなたが 買ったよ</small><div><span class="zkit out"><span class="zi">${TD.sold.ico}</span><span class="zn">${esc(TD.sold.n.replace(/^(幻の )?絵本/,''))}</span><span class="zp">うりきれ</span></span></div></div>`:''}<div class="zkshelf">${[...TD.day,...TD.fixed].map(tile).join('')}</div>
    <p class="note zkrot">🔄 あしたは べつの 品物が ならぶよ${ownBooks().length?'　<small>📖 買った 絵本は 🎒 もちもの に あるよ</small>':''}</p>
    <div class="zkcase"><small>🔒 ガラスケース</small><div>${IT.filter(i=>i.lux&&loveOk(i)).map(tile).join('')}</div></div>
    ${lineup().tool.length?`<details class="mfold zknight" ${nightOpen?'open':''}><summary>🌙 夜の 道具</summary>${goodsShelf('tool')}</details>`:''}`:goodsShelf(tabNow)}
    <div class="row zkrow"><button id="zkrec" class="sub">💬 おすすめ</button><button id="zksell" class="sub">💰 売る</button><button id="zkret" class="sub" ${sellable().length?'':'disabled'}>↩️ 返品</button></div>
    <div class="row zkrow"><button id="zkbag" class="sub">🎒 もちもの ${bagN()?`<small>${bagN()}</small>`:''}</button>${ZD.own.note?'<button id="zknote" class="sub">📒 フレーズ手帳</button>':''}${window.UNK?'<button id="zkunk" class="sub">📜 うんちく</button>':''}</div>
    <details class="mfold"><summary>📊 きろく</summary><div class="zkrec"><span>🏁 見つけた エンド <b>${endsN()}/${endsAll()}</b></span><span>📒 言えた フレーズ <b>${phN()}/${PHK.length}</b></span><span>📮 絵はがき <b>${ZD.pc.length}/${PCS.length}</b></span><span>✨ 会えた めずらしい 品 <b>${Object.keys(ZD.rareSeen||{}).length}/${rareAll().length}</b></span>
      <label class="kjat"><input type="checkbox" id="zkja" ${ZD.ja?'checked':''}> 日本語訳を いつも 出す</label></div></details>
  </section>`);
  bindLine($('zkhi'));talk(en,NORA);
  $('zkx').onclick=()=>{SFX.back();hush();H.home()};
  H.panel.querySelectorAll('[data-zt]').forEach(b=>b.onclick=()=>{SFX.pop();tabNow=b.dataset.zt;shop()});
  H.panel.querySelectorAll('[data-g]').forEach(b=>b.onclick=()=>{const [k,id]=b.dataset.g.split(':'),it=good(k,id);if(!it)return;SFX.pop();buyTap(gScene(it),{it})});
  H.panel.querySelectorAll('[data-pl]').forEach(b=>b.onclick=()=>{const id=b.dataset.pl;if(H.playing===id&&H.bgmOn!==id){H.stopMusic();H.musAt()}else H.playTrack(id);SFX.pop();setTimeout(()=>shop(),80)});
  {const nb=$('zknow');if(nb)nb.onclick=()=>{const it=good('music',bgmSong());if(!it)return;SFX.talk();play('gNow',{it,now:1})}}
  H.panel.querySelectorAll('[data-sm]').forEach(b=>b.onclick=()=>{const it=good('music',b.dataset.sm);if(!it)return;SFX.talk();play('sell',{at:'p0',from:'list',pk:'g',it,bgm:H.shopSongId===it.id?1:0})});
  {const jk=H.panel.querySelector('.zkjuke');if(jk)jk.ontoggle=()=>{jukeOpen=jk.open}}
  H.panel.querySelectorAll('[data-i]').forEach(b=>b.onclick=()=>{const it=item(b.dataset.i);
    if(ZD.own[it.id]&&it.k==='book'){SFX.book();return reader(it.id,shop)}
    if(ZD.own[it.id]&&it.k==='note'){SFX.book();return notebook(shop)}
    if(ZD.own[it.id]&&it.k==='crystal'){return crystal(shop)}
    if(ZD.own[it.id]&&it.k==='map'){SFX.talk();return play('moon')}
    if(ZD.own[it.id]&&it.k==='ring'){SFX.pop();return H.toast('💍 指輪は もう もっているよ <small>大事な 日の ために…</small>')}
    if(it.k==='pc'&&pcDone()){SFX.wrong();return H.toast('📮 絵はがきは ぜんぶ そろったよ！ <small>🎒 もちもの から 見られるよ</small>')}
    SFX.pop();buyTap('buy',{it})});
  $('zkrec').onclick=()=>{SFX.talk();play('rec')};
  $('zksell').onclick=()=>{SFX.open();sellList()};
  $('zkret').onclick=()=>{SFX.talk();play('ret')};
  $('zkbag').onclick=()=>{SFX.open();bag()};
  if(window.GIFT)GIFT.bindBtn('nora','zkgv',()=>shop());
  const nb=$('zknote');if(nb)nb.onclick=()=>{SFX.book();notebook(shop)};
  const ub=$('zkunk');if(ub)ub.onclick=()=>{SFX.book();hush();UNK.list('zakka',shop)};
  $('zkja').onchange=e=>{ZD.ja=e.target.checked?1:0;save()}}

/* ================================================================ 💰 売る ものを 一覧から えらぶ
   もっている ものを ぜんぶ ならべて、 タップした ものを ノラさんに 英語で 売る（会話は zakka-talk.js の sell:p0 から）。
   🎵 宝の地図の ごほうびの 曲（雑貨屋の たなに 出ない 曲）は 買いもどせないので 売れない */
let sellTab='all';
const SELL_TABS=[['all','🎒','ぜんぶ'],['zakka','🧺','雑貨'],['mine','⛏️','鉱山'],['radio','📻','ラジオ'],['music','🎵','レコード']];
function sellItems(){const L=[],yen=n=>'🪙'+n.toLocaleString();
  ownBooks().forEach(b=>L.push({cat:'zakka',pk:'bk',it:b,ico:b.ico,n:b.title,sub:b.n,paid:paid(b.id),get:half(b)}));
  if(ZD.own.note){const it=item('note');L.push({cat:'zakka',pk:'bk',it,ico:it.ico,n:it.n,sub:'言えた フレーズの 記録も 手ばなすよ',paid:paid('note'),get:half(it)})}
  ZD.gift.forEach((g,i)=>{const it=item(g.id);if(it)L.push({cat:'zakka',pk:'gf',gi:i,it,ico:it.ico,n:it.n+(g.w?' 🎀':''),sub:'プレゼント',paid:it.p,get:half(it)})});
  Z.tgs().forEach(it=>L.push({cat:'zakka',pk:'tg',it,ico:it.ico,n:it.n,sub:'リクからの お礼',get:it.p}));
  {const n=bottles();if(n)L.push({cat:'zakka',pk:'bot',ico:'🍾',n:`からの びん ${n}本`,sub:'1本 2まい',get:n*2})}
  /* 11/23 ⛏️ 鉱山だけの アイテムも 売れる（✨とくべつな 品は 高く 買いとり）。 ねだんは DUNGEON.sellP */
  if(window.DUNGEON){const DI=DUNGEON.items;Object.keys(DI).filter(k=>DUNGEON.itN(k)>0).sort((a,b)=>DUNGEON.sellP(b)-DUNGEON.sellP(a)).forEach(k=>{const t=DI[k],sp=DUNGEON.isSp(k);
    L.push({cat:'mine',pk:'dg',dg:k,ico:t.ico,n:(sp?'✨ ':'')+t.n+(DUNGEON.itN(k)>1?` ×${DUNGEON.itN(k)}`:''),sub:sp?'鉱山の とくべつな 品（1つ 売る）':'鉱山の アイテム（1つ 売る）',get:DUNGEON.sellP(k),sp})})}
  ST.radios.forEach(r=>{const it=good('radio',r.lv);if(it)L.push({cat:'radio',pk:'g',it,ico:it.ico,n:it.n,sub:it.p?'':'むりょうで もらった ラジオ',paid:it.p,get:half(it)})});
  ST.music.forEach(id=>{if(typeof TRACKS==='undefined'||!TRACKS[id])return;const it=good('music',id),bgm=H.shopSongId===id;
    if(it)L.push({cat:'music',pk:'g',it,ico:it.ico,n:it.n,sub:bgm?'🎵 お店で ながしている 曲':'',paid:it.p,get:half(it),bgm});
    else{const m=CATALOG.music.find(x=>x[0]===id)||[id,0,'🎵'];L.push({cat:'music',lock:1,ico:m[2],n:trackShort(id),sub:'🔒 ごほうびの 曲は 売れないよ（もう 手に 入らないから）'})}});
  L.forEach(x=>{if(x.lock)return;x.line=x.paid?`買った ねだん ${yen(x.paid)}`:'';x.btn=x.get?`売る <b>${yen(x.get)}</b>`:'ひきとり'});
  return L}
const SELL_HI=[["What would you like to sell, dear? Show me.","なにを 売りたいの？ 見せてちょうだい。"],
  ["Cleaning out your bag? Let's see what you have.","かばんの 整理？ なにが あるか 見せて。"],
  ["I buy used things, too. Pick one, and let's talk.","中古の ものも 買いとるわよ。 1つ えらんで、 話しましょ。"],
  ["Records, radios, books… I'll take a look at anything.","レコード、 ラジオ、 本… なんでも 見るわよ。"]];
function sellList(tab){hush();pvDone(false);if(tab)sellTab=tab;const all=sellItems(),cnt=k=>all.filter(x=>!x.lock&&(k==='all'||x.cat===k)).length;
  if(sellTab!=='all'&&!all.some(x=>x.cat===sellTab))sellTab='all';
  const [en,ja]=Z.pickV('sellHi',SELL_HI),list=all.filter(x=>sellTab==='all'||x.cat===sellTab);
  const row=(x,i)=>`<div class="ritem zkbi zksl ${x.lock?'off':''} ${x.bgm?'has':''}" data-dt="${all.indexOf(x)}" role="button" tabindex="0"><span class="ri">${x.ico}</span><span class="rn"><b>${esc(x.n)}</b>${x.sub?`<small>${esc(x.sub)}</small>`:''}${x.line?`<small class="zkslp">${x.line}</small>`:''}<small class="zkdth">ⓘ タップで くわしく</small></span><span class="rbtn">${x.lock?'':`<button data-sl="${all.indexOf(x)}">${x.btn}</button>`}</span></div>`;
  H.show('zakka',`<section class="pnl zk">
    <div class="qtop"><button class="x" id="zkx" aria-label="もどる">←</button><b>💰 売る ものを えらぶ</b><span class="qn"></span></div>
    <div id="zkhi">${noraLine(en,ja)}</div>
    <div class="seg tabs zktabs">${SELL_TABS.filter(([k])=>k==='all'||all.some(x=>x.cat===k)).map(([k,i,n])=>`<button data-st="${k}" class="${sellTab===k?'on':''}">${i?`<span>${i}</span>`:''}${n} <small>${cnt(k)}</small></button>`).join('')}</div>
    <div class="zkbag">${list.map(row).join('')||'<p class="note">売れる ものが まだ ないよ。 雑貨屋で 買った ものや、 からの びんを 売れるよ</p>'}</div>
    <p class="note zkrot">売った ものは、 たなに ならんだら また 買えるよ</p>
  </section>`);
  bindLine($('zkhi'));talk(en,NORA);
  $('zkx').onclick=()=>{SFX.back();hush();shop()};
  H.panel.querySelectorAll('[data-st]').forEach(b=>b.onclick=()=>{SFX.pop();sellList(b.dataset.st)});
  H.panel.querySelectorAll('[data-sl]').forEach(b=>b.onclick=e=>{e.stopPropagation();const x=all[+b.dataset.sl];if(!x)return;SFX.pop();sellTap(x)});
  H.panel.querySelectorAll('[data-dt]').forEach(r=>r.onclick=()=>{const x=all[+r.dataset.dt];if(!x)return;SFX.pop();sellDetail(x)})}
/* 11/23 ユーザー「タップで 詳細 みたい」: 売る 一覧の 行を タップすると 品物の せつめい（売る ボタンとは べつ） */
function sellDetail(x){let body='',kind='';const it=x.it;
  if(x.pk==='dg'&&window.DUNGEON){const t=DUNGEON.items[x.dg]||{},r=t.r||1;kind=['','⛏️ 鉱山の アイテム（よく 出る）','⛏️ 鉱山の アイテム（ときどき 出る）','⛏️ 鉱山の アイテム（めずらしい）','✨ 鉱山の とくべつな 品（ごくまれ）'][r];
    body=`<p class="zkdtu"><b>つかうと</b>${esc(t.s||'')}</p><p class="note">鉱山の 中で 🎒アイテム から つかえるよ。 いま ${DUNGEON.itN(x.dg)}こ もっている</p>`}
  else if(x.pk==='bot'){kind='🍾 からの びん';body='<p>ボトルメールの 手紙を 読んだ あとの びん。 ノラさんが 花びんに つかうので 1本 2まいで 買いとってくれる</p>'}
  else if(it){const d=it.d||it.a;kind={bk:'📚 本・手帳',gf:'🎁 プレゼント',tg:'🧒 リクからの お礼',g:it.kind==='radio'?'📻 ラジオ':it.kind==='music'?'🎵 レコード':'🧺 雑貨'}[x.pk]||'';
    body=(it.en||it.w?`<p class="en">${esc(it.title||it.en||it.w)}</p>`:'')+(d&&d[1]?`<p>${esc(d[1])}</p>`:'')+(x.sub?`<p class="note">${esc(x.sub)}</p>`:'')}
  else body=x.sub?`<p>${esc(x.sub)}</p>`:'';
  const o=CG.ov(`<div class="zkdt"><div class="zkdti">${x.ico}</div><b>${esc(x.n)}</b>${kind?`<small class="zkdtk">${kind}</small>`:''}<div class="zkdtb">${body}</div>
    ${x.paid?`<p class="note">買った ねだん 🪙${x.paid.toLocaleString()}</p>`:''}
    <div class="row">${x.lock?'':`<button id="zkdts">${x.get?`売る 🪙${x.get.toLocaleString()}`:'ひきとって もらう'}</button>`}<button id="zkdtx" class="sub">とじる</button></div></div>`,'zkdtov');
  o.querySelector('#zkdtx').onclick=()=>{SFX.back();CG.closeOv()};
  const sb=o.querySelector('#zkdts');if(sb)sb.onclick=()=>{CG.closeOv();SFX.pop();sellTap(x)}}

/* ================================================================ 💨 さらっと お会計（2026-11-20 ユーザー「会計は 疲れる。 5回に1回に」）
   ふだんは ボタンだけで 買う・売る（ノラさんは ひとこと だけ）。 5回に 1回 くらい いつもの 英語の 会話に なる。
   「💬 英語で」を おせば いつでも 会話に できる。 ガラスケースの 高い 品・返品・おすすめ・いま 流れている 曲は いつも 会話 */
const talkTurn=()=>{ZD.ckn=(ZD.ckn||0)+1;save();return ZD.ckn%5===0};
const Q_HI={buy:[["Good choice, dear.","いい えらびね。"],["Oh, I like that one, too.","あら、 それ わたしも 好きよ。"],["That one? Lovely.","それ？ すてきね。"],["Ready when you are.","いつでも どうぞ。"]],
  sell:[["Let me see… That's a fair price.","どれどれ… この ねだんで どう？"],["I'll take it, dear.","ひきとるわよ。"],["Oh, this one. OK.","あら、 これね。 いいわよ。"]],
  done:[["Thank you, dear!","ありがとうね！"],["Enjoy it!","たのしんでね！"],["Come again!","また 来てね！"],["Thanks! See you soon.","ありがとう！ またね。"]],
  sold:[["Thank you! Here are your coins.","ありがとう！ はい、 コイン。"],["Pleasure doing business, dear.","いい 取り引きだったわ。"]]};
/* the sale itself, without a talk: a small stand-in for P so deal() works */
function deal1(act,init){P={sid:'quick',s:{nodes:{}},at:'',c:Object.assign({seed:Math.random()*1e6|0},init),newPh:[],usedPh:[],typed:0};const R=deal({act});P=null;return R}
function buyTap(sid,init){const it=init.it;if(it.lux||!it.p||sid==='gOwn')return play(sid,init);if(talkTurn()){SFX.talk();return play(sid,init)}quick('buy',sid,init)}
function sellTap(x){const init={at:'p0',from:'list',pk:x.pk,it:x.it||null,gi:x.gi,bgm:x.bgm?1:0,dg:x.dg};if(x.pk==='dg')return quick('sell','sell',init,x);if(talkTurn()){SFX.talk();return play('sell',init)}quick('sell','sell',init,x)}
function quick(kind,sid,init,x){hush();const it=init.it,buy=kind==='buy',p=buy?it.p:(x.get||0);
  const [en,ja]=Z.pickV('q_'+kind,Q_HI[kind]),ico=x?x.ico:it.ico,nm=x?x.n:it.n;
  H.show('zakka',`<section class="pnl zk zkq">
    <div class="qtop"><button class="x" id="zkx" aria-label="もどる">←</button><b>${buy?'🛍️ お会計':'💰 売る'}</b><span class="qn">🪙${ST.coins.toLocaleString()}</span></div>
    <div id="zkhi">${noraLine(en,ja)}</div>
    <div class="zkqit"><span class="zi">${ico}</span><b>${esc(nm)}</b><span class="zp">${buy?`🪙${p.toLocaleString()}`:p?`もらえる 🪙${p.toLocaleString()}`:'ひきとり'}</span></div>
    <div class="row"><button id="zkqok">${buy?`🪙${p.toLocaleString()}で 買う`:p?`🪙${p.toLocaleString()}で 売る`:'ひきとって もらう'}</button><button id="zkqno" class="sub">やめる</button></div>
    ${init.pk==='dg'?`<p class="note">${x&&x.sp?'✨ とくべつな 品は ノラさんも ほしがる 高い 品。 売ると もう もどらないよ':'⛏️ 鉱山の アイテムは また 鉱山で 見つかるよ'}</p>`:`<p class="note zkqtalk"><button id="zkqtalk" class="sub">💬 ノラさんと 英語で ${buy?'買う':'売る'}</button></p>`}
  </section>`);
  bindLine($('zkhi'));talk(en,NORA);
  const back=()=>buy?shop():sellList();
  $('zkx').onclick=()=>{SFX.back();hush();back()};$('zkqno').onclick=()=>{SFX.back();hush();back()};
  const qt=$('zkqtalk');if(qt)qt.onclick=()=>{SFX.talk();play(sid,init)};
  $('zkqok').onclick=()=>{if(buy&&ST.coins<p){SFX.wrong();H.toast(`🪙 コインが たりないよ <small>あと ${p-ST.coins}まい</small>`);return}
    const act=buy?(it.kind?'gbuy':'buy'):({bot:'sellBottles',tg:'sellTg',gf:'sellGift',bk:'sell',g:'gsell',dg:'sellDg'})[init.pk];
    const R=deal1(act,Object.assign({},init,buy?{rcpt:1}:{sellP:p}));pvDone(!!(R.good&&R.good.kind==='music'));ZD.last=Date.now();save();quickDone(R,buy)}}
const DG_SOLD=[["Oh, a mine item! The miners in town will want this.","あら、 鉱山の 品ね！ 町の 鉱夫さんたちが ほしがるわ。"],["Straight from the deep mine? Thank you, dear.","深い 鉱山から とってきたの？ ありがとう。"],["I'll find a good home for this. Here are your coins.","いい 引きとり手を さがすわね。 はい、 コイン。"]];
const DG_SOLD_SP=[["Oh my… Is this real? I've never seen one! Thank you!","まあ… これ 本物？ はじめて 見たわ！ ありがとう！"],["A legendary item! This goes in my glass case. Here, take these coins.","伝説の 品！ これは ガラスケース行きね。 はい、 コインを どうぞ。"],["Pip, look! A real treasure! …Don't touch it, Pip.","ピップ、 見て！ 本物の お宝よ！ …さわっちゃ だめ、 ピップ。"]];
function quickDone(R,buy){const [en,ja]=R.dg?pickL(R.sp?DG_SOLD_SP:DG_SOLD):Z.pickV(buy?'q_done':'q_sold',Q_HI[buy?'done':'sold']),[res,more]=resOf(R,null),x=R.it||R.good;
  const uk=window.UNK&&R.dg?'dg:'+R.dg:window.UNK&&x&&buy?(R.it?R.it.id:({food:'f:',event:'ev:',music:'mu:',tool:'to:'}[R.good.kind]||'x:')+R.good.id):null,ut=uk&&UNK.get('zakka',uk),unew=!!ut&&UNK.hear('zakka',uk);
  let k=buy?'zk_qBuy':'zk_qSell',v={t:x?x.n:(R.sold||'').replace(/^\S+\s/,'')};
  if(R.good)k={radio:'zk_endRadio',music:'zk_qSong',food:'zk_endFood',tool:'zk_endTool',event:'zk_qEvent'}[R.good.kind]||k;
  if(R.good&&R.good.kind==='radio')v.lv=GLV[R.good.lv];
  if(R.dg)k=R.sp?'zk_qDgSp':'zk_qDg';
  if(unew&&Math.random()<.5)k='zk_qUnchiku';
  if(!ZD.qn){ZD.qn=1;k='zk_qFirst'}
  H.show('zakka',`<section class="pnl zk zkq">
    <div class="qtop"><button class="x" id="zkx" aria-label="もどる">←</button><b>${buy?'🛍️ お会計':'💰 売る'}</b><span class="qn">🪙${ST.coins.toLocaleString()}</span></div>
    <div id="zkhi">${noraLine(en,ja)}</div>
    ${res?`<p class="zkres">${res}</p>`:''}
    ${more?`<div class="row zkmore">${more}</div>`:''}
    ${ut?UNK.box('zakka',uk,{title:'ノラさんの うんちく',isNew:unew}):''}
    ${minaBox(k,v)}
    <div class="row">${buy?'':'<button id="zkqmore" class="sub">💰 ほかの ものも 売る</button>'}<button id="zkback">🏚️ お店に もどる</button></div>
  </section>`);
  bindLine($('zkhi'));talk(en,NORA);if(ut)UNK.bind(H.panel);
  if(R.short){SFX.wrong()}else{SFX.done();if(R.got)addCoins(R.got)}
  goMore(H.panel,R);
  $('zkx').onclick=$('zkback').onclick=()=>{SFX.back();hush();shop()};
  const m=$('zkqmore');if(m)m.onclick=()=>{SFX.open();hush();sellList()}}

/* ================================================================ one talk */
let P=null;
const live=()=>P&&$('zklog');
function play(sid,init){const s=SC[sid];if(!s)return shop();
  P={sid,s,at:(init&&init.at&&s.nodes[init.at])?init.at:s.start,step:0,c:Object.assign({seed:Math.random()*1e6|0},init||{}),fun:0,newPh:[],usedPh:[],typed:0};
  H.show('zakka',`<section class="pnl lsn kw zk" data-stay>
    <div class="qtop"><button class="x" id="zkx" aria-label="会話を やめる">←</button><b>${NORA.ico} ノラさんの お店</b><span class="qn" id="zkq"></span></div>
    <div class="lslog kwlog" id="zklog"></div>
    <div id="zkans" class="kans"></div>
  </section>`);
  $('zkx').onclick=()=>{SFX.back();hush();P=null;shop()};   // shop() puts back the music after a preview
  ZD.talks++;save();setTimeout(turn,250)}
function scrollLog(){const l=$('zklog');if(l)l.scrollTo({top:l.scrollHeight,behavior:'smooth'})}
function them(en,ja,fx,cls='',who=NORA){if(!live())return;const d=document.createElement('div'),on=jaOn();d.className='lsay kth '+cls+(who===PIP?' zkpip':'');
  d.innerHTML=`<span class="lface kf">${who.ico}${fx?`<i class="kfx">${fx}</i>`:''}</span><div class="lbody"><p class="ken">${esc(en)}<button class="ksay" aria-label="もう一度 きく">🔊</button></p>${ja?`<small class="kja ${on?'on':''}">${esc(ja)}</small>${on?'':'<button class="kjab">訳を 見る</button>'}`:''}</div>`;
  $('zklog').appendChild(d);
  d.querySelector('.ksay').onclick=e=>{e.stopPropagation();talk(en,who)};
  const jb=d.querySelector('.kjab');if(jb)jb.onclick=()=>{SFX.pop();jb.remove();d.querySelector('.kja').classList.add('on');scrollLog()};
  talk(en,who);scrollLog()}
function you(en,typed){if(!live())return;const d=document.createElement('div');d.className='lsay by-h kyou-b';
  d.innerHTML=`<span class="lface kf you">⭐</span><div class="lbody"><p>${esc(en)}${typed?'<small class="kty">✍️</small>':''}</p></div>`;$('zklog').appendChild(d);scrollLog()}
function afterTalk(fn,gap=600,minMs=1000){const t0=Date.now();
  const wait=()=>{if(!live())return;const busy=ST.sound&&window.speechSynthesis&&(talkOn||speechSynthesis.speaking||speechSynthesis.pending)&&Date.now()<talkMax;
    if(busy||Date.now()-t0<minMs){setTimeout(wait,150);return}setTimeout(fn,gap)};setTimeout(wait,150)}

/* move to a node (or to another scene with '@scene:node') */
function goTo(nx){if(!nx)return;if(nx[0]==='@'){const [sid,at]=nx.slice(1).split(':');P.sid=sid;P.s=SC[sid];P.at=at||P.s.start}else P.at=nx}
function turn(){if(!live())return;let N=P.s.nodes[P.at],guard=0;
  while(N&&N.go&&guard++<8){goTo(N.go(P.c));N=P.s.nodes[P.at]}
  if(!N)return shop();if(N.enter)N.enter(P.c);if(N.end)return end(N);
  P.step++;P.N=N;$('zkq').textContent=`💬 ${P.step}`;
  P.opts=(val(N.o,P.c)||[]).filter(o=>!o.if||o.if(P.c));
  them(val(N.s,P.c),val(N.j,P.c));
  if(N.pip)setTimeout(()=>{them(N.pip,'',null,'',PIP);setTimeout(answers,500)},900);else setTimeout(answers,350)}
function answers(hint){if(!live())return;const on=jaOn();
  $('zkans').innerHTML=`${hint?`<p class="khint">💡 たとえば：<b>${esc(hint)}</b></p>`:''}
    <div class="lopts kopts zkopts">${P.opts.map((o,i)=>`<button data-o="${i}">${esc(val(o.e,P.c))}${on&&o.j?`<small>${esc(val(o.j,P.c))}</small>`:''}</button>`).join('')}</div>`;
  $('zkans').querySelectorAll('[data-o]').forEach(b=>b.onclick=()=>pick(+b.dataset.o));}
/* what the player wrote: the closest answer (the same reading as 浜辺の 会話), or Nora does not understand */
function typed(v){if(!live())return;const opts=P.opts.map(o=>[val(o.e,P.c),o.ok,0,0,0,null]);const [i]=KAIWA.match(v,opts);
  if(i<0){you(v,true);$('zkans').innerHTML='';
    setTimeout(()=>{const h=pickL([["Sorry? Could you say that again?","ごめんなさい、 もう一度 言って くれる？"],["Hmm, I'm not sure what you mean, dear.","うーん、 どういう いみかしら。"],["Pardon? Pip, did you understand?","なんて？ ピップ、 わかった？"]]);them(h[0],h[1],'❓','k-huh');
      const good=P.opts.filter(o=>o.ok);setTimeout(()=>answers(val(pickL(good.length?good:P.opts).e,P.c)),500)},600);return}
  P.typed++;pick(i,v)}
function pick(i,typedText){if(!live())return;const o=P.opts[i],c=P.c;$('zkans').innerHTML='';
  you(typedText||val(o.e,c),!!typedText);
  if(o.act)o.act(c);
  if(o.ok&&o.ph&&PH[o.ph]){if(!ZD.ph[o.ph])P.newPh.push(o.ph);ZD.ph[o.ph]=(ZD.ph[o.ph]||0)+1;if(!P.usedPh.includes(o.ph))P.usedPh.push(o.ph);save()}
  const nx=val(o.nx,c);
  setTimeout(()=>{if(!live())return;const r=val(o.r,c);
    if(!o.ok){P.fun++;SFX.tease&&SFX.tease()}else SFX.step();
    const next=()=>{goTo(nx);afterTalk(turn)};
    if(r){them(r,val(o.rj,c),o.fx||(o.ok?'😊':'😅'),o.ok?'k-good':'k-oops');
      /* Pip copies a phrase now and then (or after a funny answer) */
      const pip=val(o.pip,c)||(o.ok&&o.ph&&Math.random()<.22?PH[o.ph][0].replace(/[.!?]$/,'')+'! '+PH[o.ph][0].split(' ').slice(-2).join(' '):null);
      if(pip)afterTalk(()=>{them(pip,'',null,'',PIP);next()},300,600);else next()}
    else{const pp=val(o.pip,c);if(pp)them(pp,'',null,'',PIP);next()}},550)}

/* ================================================================ the end of a talk: the deal happens here */
function addCoins(n){if(n<=0)return;const r=$('zkans')&&$('zkans').getBoundingClientRect();if(r)H.coinBurst(r.left+r.width/2,r.top+20,n);else H.addCoins(n)}
function pay(n){ST.coins=Math.max(0,ST.coins-n);save();H.head();try{SFX.buy()}catch(e){}}
function newPc(){const left=PCS.map((x,i)=>i).filter(i=>!ZD.pc.includes(i));if(!left.length)return -1;const i=pickL(left);ZD.pc.push(i);return i}
function deal(N){const c=P.c,it=c.it,R={};
  switch(N.act){
  case 'buy':{const p=Z.price(c);if(ST.coins<p){R.short=1;break}pay(p);R.paid=p;R.it=it;
    if(UNIQ.includes(it.k)){ZD.own[it.id]=1;ZD.paid[it.id]=p;if(c.rcpt)ZD.rcpt[it.id]=1;else delete ZD.rcpt[it.id]}
    else if(it.k==='pc')R.pc=newPc();
    else if(it.k==='fortune')ZD.fortN++;
    else if(it.k==='gift')ZD.gift.push({id:it.id,w:c.wrap||'',r:c.rib?1:0,col:c.color||'',sz:c.size||''});
    if(c.bonus){if(pcDone())ZD.fortN++;else R.bonusPc=newPc()}
    if(it.rare&&(today().rare||{}).id===it.id)ZD.rareBuy={d:'zk:'+shelfDay(),id:it.id};
    if(ZD.hold===it.id)ZD.hold=null;break}
  case 'hold':ZD.hold=it.id;break;
  case 'sellBottles':{const n=bottles(),got=n*(c.per||2);ZD.bsold=(ZD.bsold||0)+n;R.got=got;R.sold=`🍾 からの びん ${n}本`;break}
  case 'sellDg':{const t=window.DUNGEON&&DUNGEON.items[c.dg];if(!t||!DUNGEON.itTake(c.dg)){R.short=1;break}R.got=c.sellP||DUNGEON.sellP(c.dg);R.sold=t.ico+' '+t.n;R.dg=c.dg;R.sp=DUNGEON.isSp(c.dg);break}
  case 'sellTg':{R.got=c.sellP||it.p;R.sold=it.ico+' '+it.n;try{TUTOR.take(it.tg)}catch(e){}break}
  case 'sell':{R.got=c.sellP||half(it);R.sold=it.ico+' '+it.n;forget(it.id);break}
  case 'sellGift':{const i=ZD.gift.findIndex((g,j)=>j===c.gi&&g.id===it.id),k=i>=0?i:ZD.gift.findIndex(g=>g.id===it.id);if(k<0)break;ZD.gift.splice(k,1);R.got=c.sellP||half(it);R.sold=it.ico+' '+it.n;R.gift=it;break}
  case 'refund':{R.got=paid(it.id);R.sold=it.ico+' '+it.n;R.ret=1;forget(it.id);break}
  case 'buyback':{R.got=half(it);R.sold=it.ico+' '+it.n;R.ret=1;forget(it.id);break}
  /* 📻🎵🎆 */
  case 'gbuy':{const p=Z.price(c);if(ST.coins<p){R.short=1;break}pay(p);R.paid=p;R.good=it;R.now=c.now?1:0;if(it.kind==='event')pendEv.push(it);else if(it.kind==='food'){try{FOOD.add(it.id)}catch(e){}}else if(it.kind==='tool'){try{MINE.addTool(it.id);MINE.rec().toolBuy=1}catch(e){}}else H.goods.buy(it);break}
  case 'gsell':{R.got=c.sellP||0;R.sold=it.ico+' '+it.n;R.gsold=it;const was=H.shopSongId;H.goods.sell(it);if(it.kind==='music'&&was===it.id)R.bgm=H.shopSongId||'off';break}
  case 'exch':{const d=Z.diff(c),pd=paid(it.id),rc=ZD.rcpt[it.id];if(d)pay(d);forget(it.id);ZD.own[c.to2.id]=1;ZD.paid[c.to2.id]=pd+d;if(rc)ZD.rcpt[c.to2.id]=1;R.ex=c.to2;break}}
  save();
  try{const x=R.it||R.good;if(x&&R.paid!=null)RECENT.add('zbuy',{id:x.id,en:x.w||x.en||'',ja:x.n||x.name||'',ico:x.ico||'',kind:x.k||x.kind||'',now:R.now||0});else if(R.sold)RECENT.add('zsell',{ja:R.sold,ret:R.ret||0,kind:R.gsold?R.gsold.kind:R.gift?'gift':'',en:R.gsold?(R.gsold.en||''):'',tn:R.gsold?R.gsold.n:''})}catch(e){}
  return R}
function forget(id){if(ZD.rareBuy&&ZD.rareBuy.id===id)delete ZD.rareBuy;delete ZD.own[id];delete ZD.rcpt[id];delete ZD.paid[id];delete ZD.read[id]}

/* what happened, in words, and the buttons that go with it (the talk's end and the quick checkout share them) */
function resOf(R,N){let res='',more='';
  if(R.short)res='🪙 コインが たりなかった…';
  else if(R.it){res=`🛍️ ${R.it.ico} <b>${esc(R.it.n)}</b> を <b>${R.paid}まい</b>で 買った${R.paid<R.it.p?` <small>（${R.it.p-R.paid}まい おトク）</small>`:''}`;
    if(R.it.k==='book')more+=`<button data-go="read">📖 いますぐ 読む</button>`;
    if(R.pc!=null&&R.pc>=0)more+=`<button data-go="pc" data-n="${R.pc}">📮 絵はがきを 見る</button>`;
    if(R.it.k==='fortune')more+=`<button data-go="fort">🥠 わってみる</button>`;
    if(R.it.k==='gift')more+=`<button data-go="give">🎁 いますぐ わたしに 行く</button>`;
    if(R.it.k==='crystal')more+=`<button data-go="crystal">🔮 のぞいてみる</button>`;
    if(R.it.k==='map')more+=`<button data-go="moon">🌕 お話を 聞く</button>`;
    if(R.it.k==='note')more+=`<button data-go="note">📒 ひらいてみる</button>`;
    if(R.bonusPc!=null&&R.bonusPc>=0)more+=`<button data-go="pc" data-n="${R.bonusPc}">📮 おまけの 絵はがき</button>`}
  else if(R.good){res=`🛍️ ${R.good.ico} <b>${esc(R.good.n)}</b> を ${R.paid?`<b>${R.paid.toLocaleString()}まい</b>で 買った${R.paid<R.good.p?` <small>（${R.good.p-R.paid}まい おトク）</small>`:''}`:'もらった'}`;
    if(R.good.kind==='event')more+=`<button data-go="ev">🏖️ 浜辺で 見る</button>`;
    if(R.good.kind==='radio')more+=`<button data-go="beach">🏖️ 浜辺に おいた ラジオを 見る</button>`;
    if(R.good.kind==='food'){more+=`<button data-go="eat">😋 いま 食べる</button>`;if(window.GIFT)more+=`<button data-go="fgive" class="sub">🎁 だれかに あげる</button>`}}
  else if(R.gsold&&!R.got)res=`🤲 ${esc(R.sold)} を ノラさんに かえした`;
  else if(R.got)res=`💰 ${esc(R.sold)} を ${R.ret?'返して':'売って'} <b>${R.got}まい</b> もらった`;
  if(R.bgm)res+=`<br><small>🎵 お店の BGMは ${R.bgm==='off'?'とまったよ（ほかの 曲が ないから）':`「${esc(trackShort(R.bgm))}」に かわったよ`}</small>`;
  else if(R.ex)res=`🔄 ${R.ex.ico} <b>${esc(R.ex.n)}</b> に 交換した`;
  else if(N&&N.act==='hold'&&P)res=`🔖 ${P.c.it.ico} ${esc(P.c.it.n)} を とっておいて もらった`;
  return [res,more]}
function goMore(root,R){root.querySelectorAll('[data-go]').forEach(b=>b.onclick=()=>{const g=b.dataset.go;hush();P=null;
      if(g==='read'){SFX.book();reader(R.it.id,shop)}else if(g==='pc'){SFX.book();postcard(+b.dataset.n,shop)}else if(g==='fort'){fortune(shop)}else if(g==='give'){window.GIFT?GIFT.who('z'+(ZD.gift.length-1),shop):give(ZD.gift.length-1,shop)}else if(g==='note'){SFX.book();notebook(shop)}else if(g==='crystal'){crystal(shop)}else if(g==='moon'){SFX.talk();play('moon')}else if(g==='ev'||g==='beach'){SFX.back();H.home()}else if(g==='eat'){FOOD.eat(R.good.id,shop)}else if(g==='mine'){SFX.open();MINE.goMine()}else if(g==='fgive'){SFX.open();GIFT.who('f:'+R.good.id,shop)}})}

function end(N){if(!live())return;const c=P.c,sid=P.sid,key=sid+':'+P.at,good=!!N.good,newEnd=!ZD.end[key];
  them(val(N.s,c),val(N.j,c),N.fx||(good?'🌟':'😂'),good?'k-good':'k-oops');
  ZD.end[key]=1;const R=N.act?deal(N):{};
  /* 📜 ノラさんの うんちく（買った 品物の 本当の 話。 game/unchiku.js） */
  const uk=window.UNK?(R.it?R.it.id:R.good?({food:'f:',event:'ev:',music:'mu:',tool:'to:'}[R.good.kind]||'x:')+R.good.id:null):null,ut=uk&&UNK.get('zakka',uk),unew=!!ut&&UNK.hear('zakka',uk);
  if(ut)afterTalk(()=>them(pickL(["Oh, here's a little fun fact. ","Did you know? ","Here's a little story, dear. "])+ut[0],ut[1],'💡','',NORA),300,700);pvDone(!!(R.good&&R.good.kind==='music'));if(sid==='hello')ZD.met=1;ZD.last=Date.now();save();
  const E=Object.entries(P.s.nodes).filter(([,n])=>n.end),got=E.filter(([k])=>ZD.end[sid+':'+k]).length;
  /* what happened */
  const [res,more]=resOf(R,N);
  /* Mina */
  let k='zk_endTalk',v={t:N.t};
  if(sid==='hello')k='zk_endHello';
  else if(sid==='moon')k='zk_endMoon';
  else if(R.it&&R.it.lux){k='zk_endLux';v.t=R.it.n}
  else if(R.it&&R.it.rare){k='zk_endRare';v.t=R.it.n}
  else if(R.it)k=c.disc>=.2?'zk_endHaggle':c.disc?'zk_endDeal':R.it.k==='gift'&&c.wrap?'zk_endGift':R.it.k==='book'?'zk_endBook':'zk_endBuy';
  else if(R.got&&R.ret)k='zk_endReturn';else if(R.got)k='zk_endSell';else if(R.ex)k='zk_endReturn';
  else if(N.act==='hold')k='zk_endHold';else if(!good)k='zk_endFun';
  if(N.act==='sellTg'){k='tu_sold';v.g=c.it.n}
  if(R.good||/^g(Es|Jh|Hs)$/.test(sid)){
    if(R.good){k=R.good.kind==='radio'?'zk_endRadio':R.good.kind==='music'?'zk_endSong':R.good.kind==='food'?'zk_endFood':R.good.kind==='tool'?'zk_endTool':'zk_endEvent';v={t:R.good.n,lv:GLV[R.good.lv]}}
    else if(good)k='zk_'+sid;
    if(R.good&&R.now)k='zk_endSongNow';
    if(R.good&&R.paid===0)k='zk_endFree'}
  if(sid==='gNow')k=P.at==='eHave'?'zk_endNowHave':good?'zk_endNow':'zk_endNowFun';
  if(R.gsold){k=R.gsold.kind==='music'?(R.bgm?'zk_endRecSellBgm':'zk_endRecSell'):'zk_endGoodSell';v={t:R.gsold.n}}
  if(R.gift){k='zk_endGiftSell';v={t:R.gift.n}}
  /* 💰 お会計で 出た 言い方の ひとこと（お会計は 毎回 かわる） */
  if((R.it||R.good)&&c.tips&&c.tips.length&&Math.random()<.4){k='zk_endCk';v={tip:pickL(c.tips)}}
  if(P.newPh.length&&Math.random()<.5){k='zk_endPhrase';v.p=PH[P.newPh[0]][0];v.pj=PH[P.newPh[0]][1]}
  if(P.typed>=2)k='zk_endTyped';
  if(unew){k='zk_endUnchiku';v={t:(R.it||R.good).n}}
  const phs=P.usedPh.map(id=>`<button data-ph="${id}" class="${P.newPh.includes(id)?'new':''}">${P.newPh.includes(id)?'<i>NEW</i>':''}${esc(PH[id][0])}<small>${esc(PH[id][1])}</small></button>`).join('');
  setTimeout(()=>{if(!live())return;$('zkq').textContent=good?'★':'🏁';
    $('zkans').innerHTML=`<div class="kres">
      <p class="kend ${good?'good':'fun'}">${good?'★':'😂'} エンド「${esc(N.t)}」${newEnd?' <small>NEW!</small>':''}</p>
      ${res?`<p class="zkres">${res}</p>`:''}
      ${more?`<div class="row zkmore">${more}</div>`:''}
      ${ut?UNK.box('zakka',uk,{title:'ノラさんの うんちく',isNew:unew}):''}
      ${phs?`<details class="mfold zkphf"><summary>📒 言えた フレーズ ${P.usedPh.length}こ${P.newPh.length?` <i class="zknew">NEW ${P.newPh.length}</i>`:''}</summary><div class="kwords zkph"><div>${phs}</div>${ZD.own.note?'':'<p class="zknote">📒 フレーズ手帳を 買うと、 言った フレーズを いつでも 見かえせるよ</p>'}</div></details>`:''}
      <div class="kends">${E.map(([k2,n])=>ZD.end[sid+':'+k2]?`<span class="${n.good?'g':''} ${k2===P.at?'now':''}">${n.good?'★':'😂'} ${esc(n.t)}</span>`:`<span class="no">${n.good?'★':'？'} ？？？</span>`).join('')}</div>
      <p class="kendn">🏁 ${esc(P.s.t)}の エンド ${got}/${E.length}</p>
      ${minaBox(k,v)}
      <div class="row"><button id="zkagain" class="sub">🔁 もう一度</button><button id="zkback">🏚️ お店に もどる</button></div>
    </div>`;
    good?SFX.done():(SFX.tease?SFX.tease():SFX.pop());if(R.got)addCoins(R.got);
    $('zkans').querySelectorAll('[data-ph]').forEach(b=>b.onclick=()=>talk(PH[b.dataset.ph][0],NORA));
    if(ut)UNK.bind($('zkans'));
    goMore($('zkans'),R);
    const sid0=sid==='gNow'?['gNow',{it:c.it,now:1}]:c.it&&c.it.kind?[gScene(c.it),{it:c.it}]:sid==='buy'&&c.it?['buy',{it:c.it}]:[sid==='hello'?'rec':sid==='moon'?'moon':sid];
    if(c.from==='list'){$('zkagain').textContent='💰 ほかの ものも 売る';$('zkagain').onclick=()=>{SFX.open();hush();P=null;sellList()}}else $('zkagain').onclick=()=>{SFX.step();play(...sid0)};
    $('zkback').onclick=()=>{SFX.back();hush();P=null;shop()};
    setTimeout(()=>$('zkans').scrollIntoView({behavior:'smooth',block:'end'}),100)},1500)}

/* ================================================================ もちもの */
function bag(bk){hush();const back=typeof bk==='function'?bk:shop,me=()=>bag(back),GV=window.GIFT&&GIFT.has();const B=ownBooks(),G=ZD.gift,fs=ZD.fort.length;
  const row=(ico,t,sub,btn)=>`<div class="ritem zkbi"><span class="ri">${ico}</span><span class="rn"><b>${t}</b>${sub?`<small>${sub}</small>`:''}</span><span class="rbtn">${btn}</span></div>`;
  const rows=[
    ...B.map(b=>row(b.ico,esc(b.title),esc(b.n)+(ZD.read[b.id]?'・✓ 読んだ':''),`<button data-rd="${b.id}">読む</button>`)),
    ZD.pc.length?row('📮','世界の 絵はがき',`${ZD.pc.length}/${PCS.length}まい`,`<button data-al="1">見る</button>`):'',
    ZD.fortN||fs?row('🥠','英語おみくじ',`まだ わっていない ${ZD.fortN}こ・出た ことば ${new Set(ZD.fort).size}/${FTS.length}`,ZD.fortN?`<button data-ft="1">わる</button>`:`<button data-fl="1" class="sub">見る</button>`):'',
    ...G.map((g,i)=>{const it=item(g.id);return row(it.ico,esc(it.n)+(g.w?' 🎀':''),'プレゼント・だれにでも あげられるよ',`<button data-gv="${i}">あげる</button>`)}),
    ZD.own.crystal?row('🔮','水晶玉',`出た 言いまわし ${idiomSeen().length}/${ZAKKA_IDIOMS.length}`,`<button data-cr="1">${idiomToday()?'見る':'のぞく'}</button>`):'',
    ZD.own.g_ring?row('💍','星の 指輪','プロポーズの ための 指輪',(window.LOVE&&!(window.WED&&WED.who()==='mio')?`<button data-rg="1">💗 ミナ先生へ</button>`:'')+(window.MIOL&&MIOL.ringFor()?`<button data-rgm="1">🙋‍♀️ ミオへ</button>`:'')):'',
    window.ADV&&ADV.has()?row('🗺️','宝の地図',`「${esc(ADV.name())}」・ 宝箱が ねむっている`,`<button data-adv="1">宝探しに 行く</button>`):'',
    ZD.own.moonmap?row('🗺️','月の 市場への 地図','ノラさんの ひみつの お話',`<button data-mm="1">聞く</button>`):'',
    Z.tgs().length?row('👦','リクからの お礼',Z.tgs().map(t=>t.ico).join(' ')+'・あげても 売っても いいよ',`${window.GIFT?'<button data-tgv="1">あげる</button>':''}<button data-tg="1" class="sub">売る</button>`):'',
    ZD.own.note?row('📒','買いもの フレーズ手帳',`言えた フレーズ ${phN()}/${PHK.length}`,`<button data-nt="1">ひらく</button>`):'',
    ...(window.FOOD?FOOD.bagRows(row):[]),
    ...(window.MINE?MINE.bagRows(row):[]),
    ...(window.KAIWA&&KAIWA.bagRows?KAIWA.bagRows(row):[])].filter(Boolean);
  H.show('zakka',`<section class="pnl zk">
    <div class="qtop"><button class="x" id="zkx" aria-label="もどる">←</button><b>🎒 もちもの</b><span class="qn"></span></div>
    ${minaBox(rows.length?'zk_bag':'zk_bagNone',{})}
    ${GV?'<div class="row"><button id="zkgive">🎁 プレゼントする</button></div>':''}
    <div class="zkbag">${rows.join('')||'<p class="note">雑貨屋で 買った ものが ここに ならぶよ</p>'}</div>
  </section>`);
  $('zkx').onclick=()=>{SFX.back();back()};
  const gb=$('zkgive');if(gb)gb.onclick=()=>{SFX.open();GIFT.pick({back:me})};
  H.panel.querySelectorAll('[data-tgv]').forEach(b=>b.onclick=()=>{SFX.open();GIFT.pick({back:me})});
  H.panel.querySelectorAll('[data-rd]').forEach(b=>b.onclick=()=>{SFX.book();reader(b.dataset.rd,me)});
  H.panel.querySelectorAll('[data-al]').forEach(b=>b.onclick=()=>{SFX.book();album(me)});
  H.panel.querySelectorAll('[data-ft]').forEach(b=>b.onclick=()=>fortune(me));
  H.panel.querySelectorAll('[data-fl]').forEach(b=>b.onclick=()=>{SFX.book();fortList(me)});
  H.panel.querySelectorAll('[data-gv]').forEach(b=>b.onclick=()=>{SFX.step();window.GIFT?GIFT.who('z'+b.dataset.gv,me):give(+b.dataset.gv,me)});
  H.panel.querySelectorAll('[data-cr]').forEach(b=>b.onclick=()=>crystal(me));
  H.panel.querySelectorAll('[data-adv]').forEach(b=>b.onclick=()=>{SFX.map();ADV.open()});
  H.panel.querySelectorAll('[data-mine]').forEach(b=>b.onclick=()=>{SFX.open();MINE.goMine()});
  H.panel.querySelectorAll('[data-mm]').forEach(b=>b.onclick=()=>{SFX.talk();play('moon')});
  H.panel.querySelectorAll('[data-rg]').forEach(b=>b.onclick=()=>{SFX.talk();LOVE.open(me)});
  H.panel.querySelectorAll('[data-rgm]').forEach(b=>b.onclick=()=>{SFX.talk();MIOC.open(me)});
  H.panel.querySelectorAll('[data-tg]').forEach(b=>b.onclick=()=>{SFX.talk();play('sell')});
  H.panel.querySelectorAll('[data-nt]').forEach(b=>b.onclick=()=>{SFX.book();notebook(me)});
  H.panel.querySelectorAll('[data-fe]').forEach(b=>b.onclick=()=>FOOD.eat(b.dataset.fe,me));
  H.panel.querySelectorAll('[data-kwr]').forEach(b=>b.onclick=()=>{SFX.book();KAIWA.open(me)})}

/* ---------- 📖 a picture book: line by line, 🔊 and Japanese on a tap ---------- */
function reader(id,back){hush();const b=item(id);if(!b||!ZD.own[id])return back();
  H.show('zakka',`<section class="pnl zk zkbook">
    <div class="qtop"><button class="x" id="zkx" aria-label="もどる">←</button><b>${b.ico} ${esc(b.title)}</b><span class="qn"></span></div>
    <div class="zkpage">${b.lines.map((l,i)=>`<div class="zkl" data-l="${i}"><p>${esc(l[0])}</p><small>${esc(l[1])}</small></div>`).join('')}</div>
    <p class="note">文を タップすると 🔊 と 日本語</p>
    <div class="kwords"><small>この お話の ことば</small><div>${b.words.map(w=>`<button data-w="${esc(w[0])}">${esc(w[0])}<small>${esc(w[1])}</small></button>`).join('')}</div></div>
    <div class="row"><button id="zkall" class="sub">▶ ぜんぶ 聞く</button><button id="zkdone">${ZD.read[id]?'📕 とじる':'✓ 読みおわった'}</button></div>
  </section>`);
  const L=[...H.panel.querySelectorAll('.zkl')];
  L.forEach(d=>d.onclick=()=>{SFX.tap&&SFX.tap();d.classList.add('ja');L.forEach(x=>x.classList.remove('now'));d.classList.add('now');talk(b.lines[+d.dataset.l][0],NORA)});
  H.panel.querySelectorAll('[data-w]').forEach(x=>x.onclick=()=>talk(x.dataset.w,NORA));
  let run=0;$('zkall').onclick=()=>{const my=++run;let i=0;const go=()=>{if(my!==run||!L[i]||!document.body.contains(L[i]))return;L.forEach(x=>x.classList.remove('now'));L[i].classList.add('now');L[i].scrollIntoView({block:'nearest',behavior:'smooth'});talk(b.lines[i][0],NORA);i++;
      const t0=Date.now(),w=()=>{if(my!==run)return;if((talkOn&&Date.now()<talkMax)||Date.now()-t0<900)return setTimeout(w,150);setTimeout(go,500)};setTimeout(w,200)};go()};
  $('zkx').onclick=()=>{run++;SFX.back();hush();back()};
  $('zkdone').onclick=()=>{run++;hush();const first=!ZD.read[id];ZD.read[id]=1;save();
    if(first){SFX.done();const n=Object.keys(ZD.read).length;const [ex,tx]=mline(n===books().length?'zk_readAll':'zk_read',{t:b.title,w:b.words[0][0],wj:b.words[0][1],n});H.toast(`<b>ミナ先生</b> ${tx}`,4600)}else SFX.back();back()}}

/* ---------- 📮 postcards ---------- */
function postcard(i,back){const p=PCS[i];if(!p)return back();
  H.show('zakka',`<section class="pnl zk">
    <div class="qtop"><button class="x" id="zkx" aria-label="もどる">←</button><b>📮 ${esc(p[1])}から</b><span class="qn">${ZD.pc.length}/${PCS.length}</span></div>
    <div class="zkcard"><span class="zcp">${p[0]}</span><p class="bmEn">${esc(p[2])}</p><p class="bmJa" hidden>${esc(p[3])}</p>
      <div class="bmBtns"><button id="zks" class="sub">🔊 きく</button><button id="zkj" class="sub">日本語を 見る</button></div></div>
    ${minaBox('zk_pc',{w:p[4],ja:p[5],pl:p[1]})}
    <div class="row"><button id="zkok">${back===shop?'🏚️ お店に もどる':'もどる'}</button></div>
  </section>`);
  talk(p[2],NORA);$('zks').onclick=()=>talk(p[2],NORA);
  $('zkj').onclick=e=>{SFX.pop();H.panel.querySelector('.bmJa').hidden=false;e.target.remove()};
  $('zkx').onclick=$('zkok').onclick=()=>{SFX.back();hush();back()}}
function album(back){
  H.show('zakka',`<section class="pnl zk">
    <div class="qtop"><button class="x" id="zkx" aria-label="もどる">←</button><b>📮 絵はがき</b><span class="qn">${ZD.pc.length}/${PCS.length}</span></div>
    <div class="zkalb">${PCS.map((p,i)=>ZD.pc.includes(i)?`<button data-p="${i}"><span>${p[0]}</span><small>${esc(p[1])}</small></button>`:`<button class="no" disabled><span>？</span><small>？？？</small></button>`).join('')}</div>
    ${pcDone()?'':'<p class="note">雑貨屋で 1まい 40コイン。 まだ ない 絵はがきが 出るよ</p>'}
  </section>`);
  $('zkx').onclick=()=>{SFX.back();back()};
  H.panel.querySelectorAll('[data-p]').forEach(b=>b.onclick=()=>{SFX.book();postcard(+b.dataset.p,()=>album(back))})}

/* ---------- 🥠 fortune cookies ---------- */
function fortune(back){if(!ZD.fortN)return back();ZD.fortN--;const left=FTS.map((x,i)=>i).filter(i=>!ZD.fort.includes(i)),i=pickL(left.length?left:FTS.map((x,j)=>j)),f=FTS[i];ZD.fort.push(i);save();
  try{SFX.pickup()}catch(e){}
  H.show('zakka',`<section class="pnl zk">
    <div class="qtop"><button class="x" id="zkx" aria-label="もどる">←</button><b>🥠 英語おみくじ</b><span class="qn">${new Set(ZD.fort).size}/${FTS.length}</span></div>
    <div class="zkfort"><span class="zfc">🥠</span><div class="zfs"><p class="bmEn">${esc(f[0])}</p><p class="bmJa" hidden>${esc(f[1])}</p>
      <div class="bmBtns"><button id="zks" class="sub">🔊 きく</button><button id="zkj" class="sub">日本語を 見る</button></div></div></div>
    ${minaBox('zk_fort',{w:f[2],ja:f[3]})}
    <div class="row">${ZD.fortN?`<button id="zkmore" class="sub">🥠 もう1つ わる（のこり ${ZD.fortN}）</button>`:''}<button id="zkok">もどる</button></div>
  </section>`);
  setTimeout(()=>talk(f[0],NORA),700);$('zks').onclick=()=>talk(f[0],NORA);
  $('zkj').onclick=e=>{SFX.pop();H.panel.querySelector('.bmJa').hidden=false;e.target.remove()};
  const m=$('zkmore');if(m)m.onclick=()=>fortune(back);
  $('zkx').onclick=$('zkok').onclick=()=>{SFX.back();hush();back()}}
function fortList(back){const seen=[...new Set(ZD.fort)];
  H.show('zakka',`<section class="pnl zk">
    <div class="qtop"><button class="x" id="zkx" aria-label="もどる">←</button><b>🥠 出た ことば</b><span class="qn">${seen.length}/${FTS.length}</span></div>
    <div class="zkbag">${seen.map(i=>`<button class="zkfl" data-f="${i}"><b>${esc(FTS[i][0])}</b><small>${esc(FTS[i][1])}</small></button>`).join('')}</div>
  </section>`);
  $('zkx').onclick=()=>{SFX.back();back()};
  H.panel.querySelectorAll('[data-f]').forEach(b=>b.onclick=()=>talk(FTS[+b.dataset.f][0],NORA))}

/* ---------- 🎁 give a present: the friend says thank you in English ---------- */
function give(gi,back){const g=ZD.gift[gi];if(!g)return back();const it=item(g.id),to=it.to,T=ZAKKA_THANKS[to],line=pickL(Array.isArray(T)?T:T[g.id]);
  ZD.gift.splice(gi,1);ZD.gave[to]=(ZD.gave[to]||0)+1;
  let who,face;if(to==='mina'){who='ミナ先生';face=MINA.face('m','love')}else{const ch=KAIWA.chars[to];who=ch.n;face=`<span class="zkcf">${ch.ico}</span>`;try{const R=KAIWA.rec();R.heart[to]=(R.heart[to]||0)+1}catch(e){}}
  save();SFX.done();
  const wrapped=g.w?`<p class="zkwr">${g.w==='blue'?'💙 星の 青い 紙':'💗 貝がらの ピンクの 紙'}${g.r?'・🎀 リボン':''}で つつんだ ${it.ico}</p>`:'';
  H.show('zakka',`<section class="pnl zk">
    <div class="qtop"><button class="x" id="zkx" aria-label="もどる">←</button><b>🎁 ${esc(who)}に わたした</b><span class="qn"></span></div>
    ${wrapped}
    <div class="lsay kth k-good"><span class="lface kf">${face}</span><div class="lbody"><p class="ken">${esc(line[0])}${g.w?' The wrapping is beautiful, too!':''}<button class="ksay" aria-label="もう一度 きく">🔊</button></p><small class="kja on">${esc(line[1])}${g.w?' つつみ紙も すてき！':''}</small></div></div>
    ${to!=='mina'?`<p class="zkheart">${KAIWA.chars[to].ico} ${esc(who)}と もっと なかよく なった！ ♥</p>`:''}
    ${minaBox(to==='mina'?'zk_giveMina':'zk_give',{c:who,e:line[0].split(/[.!?]/)[0]})}
    <div class="row"><button id="zkok">もどる</button></div>
  </section>`);
  const say=()=>{const u=line[0]+(g.w?' The wrapping is beautiful, too!':'');if(to==='mina'){talk(u,{p:1.25,r:.95})}else{const ch=KAIWA.chars[to];talk(u,{p:ch.p,r:ch.r})}};
  setTimeout(say,400);H.panel.querySelector('.ksay').onclick=say;
  $('zkx').onclick=$('zkok').onclick=()=>{SFX.back();hush();back()}}

/* ---------- 🔮 the crystal ball: one English expression a day ---------- */
const dayKey=()=>{const d=new Date();return d.getFullYear()*1000+Math.floor((d-new Date(d.getFullYear(),0,0))/864e5)};
const idiomSeen=()=>(ZD.idi&&ZD.idi.seen)||[];
const idiomToday=()=>ZD.idi&&ZD.idi.day===dayKey();
function crystal(back){hush();ZD.idi=ZD.idi||{day:0,i:-1,seen:[]};let fresh=false;
  if(ZD.idi.day!==dayKey()){const left=ZAKKA_IDIOMS.map((x,i)=>i).filter(i=>!ZD.idi.seen.includes(i));ZD.idi.i=pickL(left.length?left:ZAKKA_IDIOMS.map((x,i)=>i));ZD.idi.day=dayKey();if(!ZD.idi.seen.includes(ZD.idi.i))ZD.idi.seen.push(ZD.idi.i);save();fresh=true}
  const d=ZAKKA_IDIOMS[ZD.idi.i];try{fresh?SFX.pickup():SFX.open()}catch(e){}
  H.show('zakka',`<section class="pnl zk">
    <div class="qtop"><button class="x" id="zkx" aria-label="もどる">←</button><b>🔮 水晶玉</b><span class="qn">${idiomSeen().length}/${ZAKKA_IDIOMS.length}</span></div>
    <div class="zkorb ${fresh?'fresh':''}"><span>🔮</span><p class="bmEn">${esc(d[0])}</p><small>${esc(d[1])}</small></div>
    <div class="lsay kth"><span class="lface kf">${NORA.ico}</span><div class="lbody"><p class="ken">${esc(d[2])}<button class="ksay" aria-label="きく">🔊</button></p><small class="kja on">${esc(d[3])}</small></div></div>
    ${minaBox(fresh?'zk_crystal':'zk_crystalAgain',{w:d[0],ja:d[1]})}
    ${idiomSeen().length>1?`<details class="mfold"><summary>📜 これまでの 言いまわし <small>${idiomSeen().length}こ</small></summary><div class="zkbag" style="padding:0 8px 8px">${idiomSeen().map(i=>`<button class="zkfl" data-id="${i}"><b>${esc(ZAKKA_IDIOMS[i][0])}</b><small>${esc(ZAKKA_IDIOMS[i][1])}</small></button>`).join('')}</div></details>`:''}
    <div class="row"><button id="zkok">もどる</button></div>
  </section>`);
  setTimeout(()=>talk(d[2],NORA),500);H.panel.querySelector('.ksay').onclick=()=>talk(d[2],NORA);
  H.panel.querySelectorAll('[data-id]').forEach(b=>b.onclick=()=>talk(ZAKKA_IDIOMS[+b.dataset.id][2],NORA));
  $('zkx').onclick=$('zkok').onclick=()=>{SFX.back();hush();back()}}

/* ---------- 📒 the phrase notebook and its quiz ---------- */
function notebook(back){hush();if(!ZD.own.note)return back();const got=PHK.filter(k=>ZD.ph[k]);
  H.show('zakka',`<section class="pnl zk">
    <div class="qtop"><button class="x" id="zkx" aria-label="もどる">←</button><b>📒 フレーズ手帳</b><span class="qn">${got.length}/${PHK.length}</span></div>
    ${minaBox(got.length>=4?'zk_note':'zk_noteFew',{n:got.length,tot:PHK.length})}
    <div class="zkbag zknb">${PHK.map(k=>ZD.ph[k]?`<button class="zkfl" data-p="${k}"><b>${esc(PH[k][0])}</b><small>${esc(PH[k][1])}　<i>${esc(PH[k][2])}</i></small></button>`:`<div class="zkfl no"><b>？？？</b><small>${esc(PH[k][2])}</small></div>`).join('')}</div>
    <div class="row"><button id="zkq5" ${got.length>=4?'':'disabled'}>🎯 フレーズ クイズ 5問</button></div>
  </section>`);
  $('zkx').onclick=()=>{SFX.back();back()};
  H.panel.querySelectorAll('[data-p]').forEach(b=>b.onclick=()=>talk(PH[b.dataset.p][0],NORA));
  $('zkq5').onclick=()=>{SFX.lesson?SFX.lesson():SFX.step();quiz(back)}}
function quiz(back){const got=PHK.filter(k=>ZD.ph[k]),Q=H.shuffle(got.slice()).slice(0,5);let qi=0,score=0,coins=0,miss=0;
  const ask=()=>{if(qi>=Q.length)return done();const k=Q[qi],wrong=H.shuffle(PHK.filter(x=>x!==k)).slice(0,2),ch=H.shuffle([k,...wrong]);miss=0;
    H.show('zakka',`<section class="pnl zk">
      <div class="qtop"><button class="x" id="zkx" aria-label="やめる">←</button><b>🎯 フレーズ クイズ</b><span class="qn">${qi+1}/${Q.length}</span></div>
      <div class="zkqq"><small>${esc(PH[k][2])}</small><p>「${esc(PH[k][1])}」</p><small>英語で 言うと？</small></div>
      <div class="lopts kopts zkopts" id="zkqo">${ch.map(x=>`<button data-c="${x}">${esc(PH[x][0])}</button>`).join('')}</div>
      <div id="zkqh"></div>
    </section>`);
    $('zkx').onclick=()=>{SFX.back();notebook(back)};
    H.panel.querySelectorAll('[data-c]').forEach(b=>b.onclick=()=>{if(b.disabled)return;const ok=b.dataset.c===k;
      if(ok){SFX.correct();b.classList.add('ok');talk(PH[k][0],NORA);if(!miss){score++;coins++}
        H.panel.querySelectorAll('[data-c]').forEach(x=>x.disabled=true);
        $('zkqh').innerHTML=`<p class="zkok">⭕ ${miss?'できた！':'せいかい！'} <b>${esc(PH[k][0])}</b></p><div class="row"><button id="zkn">つぎへ ▶</button></div>`;$('zkn').onclick=()=>{qi++;SFX.step();ask()};return}
      SFX.wrong();b.disabled=true;b.classList.add('tried');miss++;
      if(miss===1)$('zkqh').innerHTML=`<p class="khint">💡 ヒント： 「${esc(PH[k][0].split(' ').slice(0,2).join(' '))} …」で はじまるよ</p>`;
      else{H.panel.querySelectorAll('[data-c]').forEach(x=>{x.disabled=true;if(x.dataset.c===k)x.classList.add('ok')});talk(PH[k][0],NORA);
        $('zkqh').innerHTML=`<p class="zkex">📝 <b>${esc(PH[k][0])}</b> ＝ ${esc(PH[k][1])}<br><small>${esc(PH[k][2])}に つかうよ。 「${esc(PH[b.dataset.c][0])}」は 「${esc(PH[b.dataset.c][1])}」の いみ</small></p><div class="row"><button id="zkn">つぎへ ▶</button></div>`;$('zkn').onclick=()=>{qi++;SFX.step();ask()}}})};
  const done=()=>{ZD.quiz.n++;ZD.quiz.best=Math.max(ZD.quiz.best||0,score);save();const star=score>=5?3:score>=3?2:1;
    H.show('zakka',`<section class="pnl zk">
      <div class="qtop"><button class="x" id="zkx" aria-label="もどる">←</button><b>🎯 フレーズ クイズ</b><span class="qn">${'★'.repeat(star)}</span></div>
      <p class="kend good">${'★'.repeat(star)}${'☆'.repeat(3-star)}　${score}/${Q.length} 問 一発で せいかい</p>
      <div class="kwords zkph"><small>きょうの フレーズ（タップで 🔊）</small><div>${Q.map(k=>`<button data-ph="${k}">${esc(PH[k][0])}<small>${esc(PH[k][1])}</small></button>`).join('')}</div></div>
      ${coins?`<p class="kpay">🪙 <b>${coins}まい</b></p>`:''}
      ${minaBox(score>=5?'zk_quizAll':score>=3?'zk_quizGood':'zk_quizLow',{n:score})}
      <div class="row"><button id="zkagain" class="sub">🔁 もう一度</button><button id="zkok">📒 手帳に もどる</button></div>
    </section>`);
    H.panel.querySelectorAll('[data-ph]').forEach(b=>b.onclick=()=>talk(PH[b.dataset.ph][0],NORA));
    if(coins){const r=H.panel.querySelector('.kpay').getBoundingClientRect();H.coinBurst(r.left+r.width/2,r.top,coins)}
    score>=3?SFX.done():SFX.pop();
    $('zkx').onclick=$('zkok').onclick=()=>{SFX.back();notebook(back)};$('zkagain').onclick=()=>{SFX.step();quiz(back)}};
  ask()}

/* ================================================================ Mina */
Object.assign(MINA_LINES,{
 zk_first:[['wow','あれっ、 浜辺の 右はしに 小さな 小屋が できてる。 雑貨屋さん みたい。 タップして のぞいてみて'],['think','ねえ、 浜辺の はっこに あかりの ついた 小屋、 気づいた？ 英語で 買いものが できる お店なんだって']],
 zk_endHello:[['happy','ノラさんと ピップに 会えたね！ たなの 品物を タップすると、 英語で 買いものが できるよ'],['smile','あの お店、 ぜんぶ 英語なんだ。 まずは 「How much is this?」から ためしてみよう']],
 zk_endBuy:[['happy','英語で 買いもの できたね！ お店の 人と 話せるって、 外国でも つかえる 力だよ'],['proud','「I\'ll take it.」が すっと 言えたら、 もう 買いもの 名人だよ'],['smile','いい 買いもの だったね。 レシートを もらっておくと、 返品の ときに こまらないよ']],
 zk_endBook:[['wow','絵本を 買ったんだね！ 1行ずつ 🔊で 聞いて、 まねして 読んでみて'],['happy','英語の お話を 1さつ 読みきると、 すごく 自信が つくよ。 たのしんでね']],
 zk_endGift:[['love','プレゼントを 英語で 買ったの？ すてき。 「It\'s a present for 〜.」は ほんとに よく つかうよ'],['happy','つつんで もらったんだね。 「Could you gift-wrap it?」、 ていねいで いい 言い方だよ']],
 zk_endDeal:[['wow','ねぎれたね！ 「Can you give me a discount?」は ていねいに 言うのが コツだよ'],['smile','おトクに 買えたね。 外国の 市場では ねぎるのも たのしみの ひとつなんだ']],
 zk_endHaggle:[['wow','2わり びき！ 「How about 〜 coins?」で 自分から 値段を 言えたのが すごい'],['proud','ノラさんに 勝っちゃったね。 ねぎりの 英語、 もう ばっちりだよ']],
 zk_endSell:[['happy','売るのも 英語で できたね。 「Could you pay a little more?」は つかえる 言い方だよ'],['smile','「That sounds fair.」は 「それで いいですよ」って いみ。 大人っぽい 言い方だね']],
 zk_endReturn:[['think','返品も 英語で できたね。 「I\'d like to return this.」、 いざと いう ときに 役に 立つよ'],['smile','レシートが あるか ないかで 話が かわったでしょ？ ほんとの お店でも そうなんだ']],
 zk_endHold:[['smile','「Could you put it aside for me?」で とっておいて もらえたね。 コインが たまったら 行こう'],['happy','とりおき、 ちゃんと 英語で たのめたね。 えらい！']],
 zk_endFun:[['happy','ノラさん、 わらってたね。 へんな 答えでも 会話が つづくのが 英語の たのしい ところ'],['think','ピップに まねされちゃったね。 こんどは べつの 答えで ★の エンドを めざそう']],
 zk_endTalk:[['smile','エンド「{t}」だね。 ほかの 答えを えらぶと、 ちがう エンドに 行けるよ'],['happy','ノラさんと たくさん 話せたね。 買いものの 英語って、 パターンを おぼえると ぐっと らくに なるよ']],
 zk_endPhrase:[['proud','「{p}」、 はじめて 言えたね！ 「{pj}」って いみだよ'],['happy','新しい フレーズ 「{p}」 ゲット！ 声に 出して もう一回 言ってみよう']],
 zk_endTyped:[['wow','自分で 英語を 書いて 買いもの したの？ それ、 いちばん 力が つく やり方だよ'],['proud','えらぶ だけじゃなくて 自分で 言えたね。 ほんとの お店でも だいじょうぶ！']],
 zk_endLux:[['wow','ガラスケースの {t}？！ 大きな 買いもの だったね。 「Is it worth it?」って 聞けたかな'],['proud','高い 品物の 英語、 「Can I take a closer look?」「Does it come with a warranty?」も つかえたね'],['love','ごほうびの 買いもの、 たいせつに してね。 英語で 値段の 交渉が できるって すごいことだよ']],
 zk_endMoon:[['wow','ノラさんの ひみつ、 聞いちゃったね… ピップって 月の 市場から 来たんだ！'],['think','「思い出を 1つ」… ノラさん、 どの 答えに なっても やさしかったね。 ほかの 答えも ためしてみて']],
 zk_crystal:[['wow','きょうの 言いまわしは 「{w}」。 「{ja}」って いみだよ。 きょう 1回 つかってみよう'],['smile','「{w}」＝「{ja}」。 ことばの まま 訳すと へんだけど、 ネイティブは よく つかうんだ'],['happy','水晶玉、 毎日 1つずつ。 1年で 365こ ふえるよ']],
 zk_crystalAgain:[['smile','きょうの 「{w}」、 おぼえた？ あしたは 新しいのが 見えるよ'],['think','「{w}」は 「{ja}」。 声に 出して 3回 言ってみよう']],
 zk_bag:[['smile','買った ものは ここに あるよ。 絵本は 毎日 1さつ、 声に 出して 読むと いいよ'],['happy','プレゼントは だれにでも あげられるよ。 人に よって 好きな ものが ちがうんだ'],['smile','リクくんの お礼も 🎁 あげられるよ。 売るか あげるか、 まよっちゃうね']],
 zk_bagNone:[['smile','まだ なにも ないね。 雑貨屋で 気に なる ものを 見つけてみて']],
 zk_read:[['proud','「{t}」を 読みおわったね！ 「{w}」は 「{wj}」って いみだよ'],['happy','英語の 絵本 {n}さつ目 読破！ どんどん 読めるように なってるね']],
 zk_readAll:[['wow','雑貨屋の 絵本、 ぜんぶ 読んだの？！ ほんとに すごい。 英語の 本が 友だちに なったね']],
 zk_pc:[['smile','{pl}からの 絵はがきだね。 「{w}」は 「{ja}」って いみ'],['wow','世界の どこかから 英語の 一言。 「{w}」＝「{ja}」 だよ']],
 zk_fort:[['happy','いい ことばが 出たね。 「{w}」は 「{ja}」だよ'],['smile','おみくじの 英語、 ことわざが 多いんだ。 「{w}」＝「{ja}」 おぼえておこう']],
 zk_giveMina:[['love','わあ、 ほんとに ありがとう！ 「{e}」って 言ったの、 聞きとれた？'],['love','うれしい…！ 英語で お礼を 言われたら 「You\'re welcome.」って かえしてね']],
 zk_give:[['happy','{c}、 とっても よろこんでたね。 「{e}」って 言ってたよ'],['smile','プレゼントって、 英語でも 気持ちが つたわるね。 {c}と もっと なかよく なれたよ']],
 zk_note:[['proud','フレーズ {n}こ あつまったね。 クイズで ためしてみよう'],['smile','手帳の フレーズを 🔊で 聞いて、 まねして 言うと すぐ おぼえられるよ']],
 zk_noteFew:[['smile','フレーズが 4こ たまると クイズが できるよ。 ノラさんと たくさん 話してみて']],
 zk_quizAll:[['wow','5問 ぜんぶ 一発で せいかい！ 買いもの 英語、 かんぺきだね'],['proud','もう どこの 国の お店でも 買いもの できちゃうね！']],
 zk_quizGood:[['happy','{n}問 せいかい！ まちがえた フレーズは お店で 言ってみると おぼえるよ'],['smile','いい 調子。 もう一回 やると もっと のこるよ']],
 zk_quizLow:[['smile','{n}問 せいかい。 だいじょうぶ、 ノラさんと 話すたびに おぼえていくよ'],['think','むずかしかった？ 手帳で 🔊を 聞いてから もう一回 やってみよう']],
 /* 🧺 日替わりの たな・✨ めずらしい 品 */
 zk_endRare:[['wow','{t}？！ めったに 入らない 品だよね。 「Is this the only one?」って 聞けたかな'],['proud','めずらしい 品を 英語で 買えたね。 「I\'m lucky I came today.」は 「きょう 来て よかった」って いみだよ'],['love','{t}、 だいじに してね。 きょう のぞきに 行って よかったね']],
 zk_daily:[['wow','お知らせ！ ノラさんの 雑貨屋、 たなが 日替わりに なったよ。 品物も ふえて、 たまに めずらしい 品も 出るんだって'],['smile','雑貨屋の たな、 毎日 かわるように なったよ。 毎日 のぞくと 新しい 英語に 会えるね']],
 /* ホーム・ミナ先生の ページで（game/mina-sense.js の ルール） */
 x_zkRareGot:[['proud','きょうの めずらしい {t}、 買えたんだね！ たった 1つ だったんだよ'],['love','{t}、 もう ノラさんの たなには ないよ。 世界に 1つの 品、 だいじに してね'],['think','めずらしい 品は 1つ 買ったら おしまい。 つぎは 数日 したら また 出るかも']],
 x_zkRare:[['wow','ねえ、 きょうは ノラさんの お店に めずらしい {t}が 出てるよ。 あしたには もう ないかも'],['think','{t}、 めったに 入らないんだって。 「When will you have more?」って 聞いてみたら？'],['smile','✨ きょうだけの 品が あるよ。 {t}… 気に ならない？']],
 x_zkToday:[['smile','きょうの 雑貨屋には {ico} {t}が ならんでるよ。 英語で 説明を 聞いてみよう'],['happy','雑貨屋の たな、 きょうは {ico} {t}が 入ったんだって。 {who}が よろこびそう'],['think','雑貨屋の たなは 毎日 かわるよ。 きょうは {ico} {t}が あるみたい']],
 x_zkTodayBook:[['wow','きょうの 雑貨屋に 絵本 「{t}」が 出てるよ。 {lv}くらいの 英語だから、 ちょうど いいかも'],['smile','新しい 絵本 「{t}」、 たなに あったよ。 1行ずつ 🔊で 聞けるんだ']],
 x_zkRareAll:[['proud','雑貨屋の めずらしい 品、 {n}こ 見つけたね。 ぜんぶで {tot}こ あるよ'],['think','めずらしい 品は 3日に 1回くらい しか 出ないんだって。 毎日 のぞくと 会えるかも']],
 x_zkNone:[['think','浜辺の 右はしに ある 小さな 小屋、 気づいた？ 英語で 買いものが できる 雑貨屋さん なんだ'],['wow','ねえ、 海の そばの 小屋に あかりが ついてるよ。 タップしてみて']],
 x_zkPhrase:[['smile','雑貨屋で 言った 「{p}」、 おぼえてる？ 「{pj}」って いみだよ'],['happy','「{p}」は 外国の お店でも そのまま つかえるよ。 ほんとに 便利']],
 x_zkBook:[['smile','買った 絵本 「{t}」、 まだ 読みおわって ないよね。 1行ずつで いいから 読んでみよう'],['happy','「{t}」の つづき、 気に ならない？ 🎒 もちもの から 読めるよ']],
 x_zkGift:[['wow','{c}への プレゼント、 まだ もってるよね？ わたしてあげたら よろこぶよ'],['smile','🎁 {c}に わたすと、 英語で お礼を 言ってくれるよ']],
 x_zkBottle:[['think','ボトルメールの からの びん、 {n}本 あるでしょ？ 雑貨屋の ノラさんが 買いとって くれるよ'],['smile','「I\'d like to sell this.」で びんを 売ってみよう。 英語の 練習にも なるよ']],
 x_zkEnds:[['happy','雑貨屋の 会話、 エンドは {n}/{tot} 見つけたね。 ねぎったり、 ピップを からかったりすると…？'],['think','ノラさんとの 会話、 答えを かえると ちがう エンドに なるよ。 いま {n}/{tot}']],
 x_zkPc:[['smile','絵はがき {n}まい 集まったね。 世界中から 英語の 一言が とどくって すてき'],['happy','絵はがきは あと {left}まい。 どんな 国の はがきが 出るかな']],
 x_zkLux:[['wow','コイン、 たくさん たまったね。 雑貨屋の ガラスケースに 「{t}」が あるよ'],['think','ノラさんの ガラスケース、 のぞいてみた？ 「{t}」は とくべつな 品物なんだって']],
 x_zkCrystal:[['smile','水晶玉、 きょうは もう のぞいた？ 新しい 言いまわしが 見えるよ'],['happy','🔮 きょうの 英語の 言いまわし、 まだ 見てないよ']],
 x_zkMoon:[['wow','月の 市場の 地図、 もってるよね？ ノラさんの お話、 ほかの 答えも 聞いてみよう']],
 x_zkHold:[['smile','ノラさんが {t}を とっておいて くれてるよ。 コインは たりてる？']],
 zk_moved:[['wow','お知らせ！ ショップは 浜辺の 右はしの 雑貨屋に ひっこしたよ。 ラジオも 曲も イベントも、 ノラさんと 英語で 買えるんだ'],['smile','ショップの ボタンは なくなって、 ぜんぶ 雑貨屋で 買えるように なったよ。 品物の 小・中・高の マークを 見てね']],
 /* 📻🎵🎆 ラジオ・レコード・イベント（むかしの ショップ）を 雑貨屋で 買ったとき */
 zk_endFree:[['happy','{t}、 ノラさんから プレゼントで もらえたね！ コインは へってないよ'],['smile','「It\'s a present from me.」は 「わたしからの プレゼント」。 もらったら 「Thank you!」で ばっちり'],['wow','{t}、 浜辺に おいたよ！ ただで もらえる ものも、 英語で たのむと うれしいね']],
 zk_endRadio:[['wow','{t}、 浜辺に おいたよ！ さっそく 英語を つぶやきはじめるね'],['proud','ラジオも 英語で 買えたね。 {lv}の マークの 英語、 ばっちりだったよ'],['happy','{t}が ふえると 聞こえる 英語が ふえるよ。 毎日 ちょっとずつ ね']],
 zk_endSong:[['love','「{t}」、 いい 曲だね。 カードショップの BGMに どうぞ'],['happy','レコードを 英語で 買えたね。 先に 聞いてから 買うのは かしこい やり方だよ'],['smile','「{t}」は カードショップの 中で ながれるよ。 お店の 🎵 BGMで えらんでね']],
 zk_endEvent:[['wow','{t}、 浜辺に もどったら はじまるよ！ 見に 行こう'],['happy','イベントも 英語で 買えたね。 {lv}の マークの 会話、 よく できました'],['smile','{t}を 見ながら、 ノラさんの 説明を 思い出してみて']],
 zk_endRecSell:[['smile','{t}を 売ったんだね。 たなに また ならんだら 買いもどせるよ。 「I\'d like to sell it back.」も 覚えておこう'],['think','レコードは record。 「売る」は sell で、 過去形は sold だよ。 「I sold my record.」って 言えるね'],['happy','曲を 入れかえるのも 楽しいよね。 つぎは どんな 曲に しようか']],
 zk_endRecSellBgm:[['smile','お店で ながしていた 曲だったんだね。 BGMは かわったよ。 カウンターの 🎵BGMで いつでも えらびなおせるよ'],['wink','ミオちゃん、 曲が かわったの 気づくかな？ 「Did you change the music?」って 聞かれるかもね']],
 zk_endGiftSell:[['think','{t}、 売っちゃったんだね。 「I changed my mind.」は 「気が かわった」。 よく つかう 言い方だよ'],['smile','プレゼントは また 雑貨屋で 買えるよ。 だれかに あげたく なったら いつでもね']],
 zk_endGoodSell:[['smile','{t}を 売ったんだね。 「I\'d like to sell it back.」は 本当の お店でも つかえるよ'],['think','売るのも 英語で できたね。 半分の 値段に なるのは どこの 中古屋さんでも 同じなんだ']],
 /* 🎶 雑貨屋の BGM（いま ながれている 曲） */
 zk_endSongNow:[['love','お店で ながれてた 「{t}」、 買ったんだね。 気に入った 曲を その場で 買えるって うれしいよね'],['happy','「Can I buy this song?」、 ちゃんと 言えたね。 曲は song、 レコードは record だよ'],['wink','「{t}」、 これからは カードショップでも ながせるよ。 ミオちゃんにも 聞かせてあげて']],
 zk_endNow:[['smile','ノラさんと 曲の 話が できたね。 「Why did you pick this song?」は 理由を 聞く いい 言い方だよ'],['happy','お店で ながれる 曲は 時間帯で かわるんだ。 夜に 行くと また ちがう 曲かも'],['think','「It fits the mood.」は 「ふんいきに あってる」。 曲や 服を ほめる ときにも つかえるよ']],
 zk_endNowHave:[['happy','「{t}」、 もう もってたんだね。 ノラさんと 好みが にてるって'],['smile','「I already have it.」も 覚えておこう。 「もう もってる」って いみだよ']],
 zk_endNowFun:[['laugh','お店で おどっちゃったの？ あはは。 「Can I dance here?」、 聞くだけ えらい'],['wink','ピップも いっしょに 首を ふってたんだって。 音楽って ふしぎだね']],
 x_zkNow:[['smile','雑貨屋では いま 「{song}」が ながれてるよ。 レコードの たなの 🎶ボタンで ノラさんに 曲の ことを 聞けるんだ'],['happy','ノラさんの お店の 曲は 日替わりで、 時間帯でも かわるよ。 いまは 「{song}」だって'],['think','お店で 気に なった 曲は 「What\'s this song?」って 聞いてみよう。 雑貨屋なら そのまま 買えるよ']],
 zk_bgmNew:[['wow','お知らせ！ ノラさんの 雑貨屋でも 音楽が ながれるように なったよ。 曲は 日替わりで、 時間帯でも かわるんだ'],['smile','雑貨屋の 🎵 レコードの タブに 「いま ながれている 曲」の ボタンが あるよ。 ノラさんと 英語で 話せて、 そのまま 買えるよ']],
 zk_endCk:[['smile','{tip}'],['happy','{tip}'],['think','{tip}']],
 /* 💨 さらっと お会計（11/20） */
 zk_qFirst:[['smile','お会計、 ボタンだけで さらっと できるように なったよ。 5回に 1回くらいは ノラさんが 英語で 話しかけて くるから、 そのときは のんびり 話してね'],['happy','つかれてる 日は ボタンで さっと。 英語で 話したい 日は 「💬 ノラさんと 英語で」を おしてね']],
 zk_qBuy:[['happy','{t}、 いい 買いもの！'],['smile','{t}、 買えたね。 さらっと お買いもの'],['smile','つぎの お会計は ノラさんが 英語で 話しかけて くるかも。 たまにね'],['happy','「Thank you, dear!」は ノラさんの 口ぐせ。 dear は 「あなた」くらいの やさしい 呼びかけだよ']],
 zk_qDg:[['smile','{t}を 売ったね。 鉱山の アイテムは また 見つかるから、 いらない ものは コインに しちゃおう'],['point','sell（売る）と buy（買う）。 鉱山で 見つけて、 お店で 売る… りっぱな 商人だね']],
 zk_qDgSp:[['wow','✨ とくべつな 品を 売ったんだね！ すごい コイン… ノラさんも びっくりしてたよ'],['think','とくべつな 品は めったに 見つからないから、 つかうか 売るか よく 考えてね。 でも コインも だいじ！']],
 zk_qSell:[['smile','{t}、 売れたね。 コインは お財布に 入ったよ'],['happy','いらない ものを 売って、 ほしい ものを 買う。 かしこい やりくり！'],['point','売る ときの 英語は 「Would you buy this?」。 ノラさんと 英語で 売る 回に つかってみてね']],
 zk_qSong:[['love','「{t}」、 いい 曲だね。 カードショップの BGMに どうぞ'],['smile','「{t}」は カードショップの 中で ながれるよ。 お店の 🎵 BGMで えらんでね']],
 zk_qEvent:[['wow','{t}、 浜辺に もどったら はじまるよ！ 見に 行こう'],['happy','{t}、 たのしみ！ 浜辺で いっしょに 見ようね']],
 zk_qUnchiku:[['think','ノラさんの うんちく、 読んだ？ 品物の 話を 知ると、 英語の ことばも おぼえやすいよ'],['smile','うんちくは 📜 うんちく図鑑に たまっていくよ']],
 zk_gEs:[['smile','小の 会話、 「Can I listen?」「How much is it?」が 言えたら もう だいじょうぶ'],['happy','みじかい 英語でも お店では ちゃんと つたわるよ']],
 zk_gJh:[['smile','中の 会話は 「Could I 〜?」で ていねいに たのむのが ポイントだよ'],['think','「Do you have anything cheaper?」で 安い ほうを 教えて もらえたかな？']],
 zk_gHs:[['proud','高の 会話、 「I was wondering if 〜」は 大人の ていねいな 言い方だよ'],['think','「I\'m torn between 〜」で まよってる ことを つたえられたら、 もう 上級者だね']],
 /* ホーム・ミナ先生の ページ */
 x_zkShelfSong:[['smile','雑貨屋の たなに 「{song}」が 出てるよ。 {lv}の マークだから {lv}の 英語で 買えるよ'],['happy','きょうの レコードに 「{song}」が あるよ。 先に 聞かせて もらえるんだって'],['think','「{song}」、 {price}まい。 たなが 入れかわる 前に 見に 行く？']],
 x_zkShelfEvent:[['wow','いま 雑貨屋で {ico} {ev}が 買えるよ。 {lv}の 英語で たのんでみよう'],['smile','{ico} {ev}、 {price}まいで 浜辺に よべるよ。 ノラさんに くわしく 聞いてみて']],
 x_zkRotate:[['think','雑貨屋の レコード、 あと {min}分くらいで 入れかわるよ'],['smile','雑貨屋の たなは 日替わりで、 時間帯でも かわるんだ。 のぞくたびに ちがう 品物に 会えるよ']],
 x_zkLvMark:[['smile','雑貨屋の 品物には 小・中・高の マークが あるよ。 マークの レベルの 英語で 話せるんだ'],['think','いまの あなたには {lv}の マークの 品物が ちょうど いいかも。 ノラさんと 話してみて'],['happy','小の マークは みじかい 英語、 高の マークは 大人の ていねいな 英語だよ']],
 x_zkCheckout:[['smile','ノラさんの お会計は ふだん ボタンで さらっと。 5回に 1回くらい 英語で 話しかけて くるよ。 「Cash or card?」「Will that be all?」… なんて 聞かれても あわてないでね'],['happy','雑貨屋の お会計、 英語で 話したい 日は 「💬 ノラさんと 英語で 買う」を おしてね。 いつでも 会話に できるよ'],['think','お会計で 「Do you need a bag?」が 出る ときと 出ない ときが あるよ。 ほんとの お店も そうなんだ'],['happy','「Here\'s your change.」は 「おつりです」。 雑貨屋の お会計で 聞けるかも']],
 /* 💰 11/23 値上げ: ためて 買う */
 zk_priceUp:[['think','お知らせ。 雑貨屋と 食堂の 品物、 値段が 上がったよ。 そのぶん、 コインを ためて 買えた ときは きっと うれしいはず'],['smile','ノラさんの お店も マルコさんの 食堂も、 ちょっと 高く なったよ。 ほしい ものを 決めて、 授業や 鉱山で コツコツ ためよう']],
 x_zkSave:[['think','雑貨屋の {ico} {t}、 あと 🪙{n}まいで 買えるよ。 ためて 買うと うれしさ 倍だね'],['smile','{ico} {t}を ねらってる？ のこり 🪙{n}まい。 授業や 鉱山で ためちゃおう'],['point','{ico} {t}は 🪙{p}まい。 いま {have}まいだから、 あと {n}まい。 いっしょに がんばろう']],
 x_zkJuke:[['smile','もってる 曲は 雑貨屋の 🎵 レコードの たなで 試聴できるよ。 BGMに なるのは カードショップの 中'],['happy','曲を {n}曲 もってるね。 カードショップの BGM、 気分で かえてみよう']],
});
const whoN=to=>((typeof GIFT_PEOPLE!=='undefined'&&GIFT_PEOPLE[to])||(window.KAIWA&&KAIWA.chars[to])||{n:'浜辺の だれか'}).n;
/* the rules Mina reads on the home screen and on her page */
const goShop=()=>['🏚️ 雑貨屋へ',()=>open()];
const goTab=t=>()=>['🏚️ 雑貨屋へ',()=>open(t)];
if(window.MINA_SENSE&&MINA_SENSE._rules)MINA_SENSE._rules.push(
 ['x_zkNone',4,()=>!ZD.met?{}:null,goShop],
 ['x_zkPhrase',2,()=>{const a=PHK.filter(k=>ZD.ph[k]);if(!a.length)return null;const k=pickL(a);return {p:PH[k][0],pj:PH[k][1]}},goShop],
 ['x_zkBook',3,()=>{const b=ownBooks().find(b=>!ZD.read[b.id]);return b?{t:b.title,_id:b.id}:null},v=>['📖 読む',()=>reader(v._id,H.home)]],
 ['x_zkGift',4,()=>{const g=ZD.gift[0];if(!g)return null;const to=item(g.id).to;return {c:to==='mina'?'わたし':whoN(to)}},()=>['🎁 わたす',()=>window.GIFT?GIFT.who('z0',H.home):give(0,H.home)]],
 ['x_zkBottle',2,()=>ZD.met&&bottles()>=2?{n:bottles()}:null,()=>['💰 売りに 行く',()=>play('sell')]],
 ['x_zkEnds',1,()=>ZD.met&&endsN()?{n:endsN(),tot:endsAll()}:null,goShop],
 ['x_zkPc',1,()=>ZD.pc.length?{n:ZD.pc.length,left:PCS.length-ZD.pc.length}:null,()=>['📮 見る',()=>album(H.home)]],
 ['x_zkLux',3,()=>{const a=IT.filter(i=>i.lux&&loveOk(i)&&!ZD.own[i.id]&&ST.coins>=i.p);return a.length?{t:pickL(a).n}:null},goShop],
 ['x_zkCrystal',4,()=>ZD.own.crystal&&!idiomToday()?{}:null,()=>['🔮 のぞく',()=>crystal(H.home)]],
 ['x_zkMoon',1,()=>ZD.own.moonmap&&Object.keys(ZD.end).filter(k=>k.startsWith('moon:')).length<4?{}:null,()=>['🌕 お話を 聞く',()=>play('moon')]],
 ['x_zkRare',5,()=>{if(!ZD.met)return null;const r=today().rare;return r&&!(UNIQ.includes(r.k)&&ZD.own[r.id])?{t:r.n}:null},goShop],
 ['x_zkToday',2,()=>{if(!ZD.met)return null;const a=today().day.filter(i=>i.k==='gift');if(!a.length)return null;const it=pickL(a);return {ico:it.ico,t:it.n,who:it.to==='mina'?'だれか':whoN(it.to)}},goShop],
 ['x_zkTodayBook',2,()=>{if(!ZD.met)return null;const b=today().day.find(i=>i.k==='book');return b?{t:b.title,lv:({es:'小学生',jh:'中学生',hs:'高校生',adv:'大人'})[b.lv]||'中学生'}:null},goShop],
 ['x_zkRareGot',3,()=>{const s=ZD.met&&today().sold;return s?{t:s.n}:null},goShop],
 ['x_zkRareAll',1,()=>{const n=Object.keys(ZD.rareSeen||{}).length;return n?{n,tot:rareAll().length}:null},goShop],
 ['x_zkHold',3,()=>ZD.hold&&item(ZD.hold)?{t:item(ZD.hold).n}:null,goShop],
 /* 📻🎵🎆 */
 ['x_zkShelfSong',2,()=>{if(!ZD.met)return null;const a=lineup().music.filter(it=>it.p<=ST.coins);if(!a.length)return null;const it=pickL(a);return {song:it.n,lv:GLV[it.lv],price:it.p}},goTab('music')],
 ['x_zkRotate',1,()=>ZD.met?{min:nextMin()}:null,goTab('music')],
 ['x_zkLvMark',2,()=>ZD.met?{lv:GLV[{es:'es',jh:'jh',hs:'hs',adv:'hs'}[myLv()]||'es']}:null,goTab('music')],
 ['x_zkCheckout',1,()=>ZD.met&&ZD.ck?{}:null,goShop],
 ['x_zkNow',2,()=>{if(!ZD.met)return null;const id=bgmSong();return id?{song:trackShort(id)}:null},goTab('music')],
 ['x_zkSave',2,()=>{if(!ZD.met)return null;const a=today().day.filter(i=>i.p>ST.coins&&i.p-ST.coins<=ST.coins+300&&!ZD.own[i.id]);if(!a.length)return null;const it=pickL(a);return {ico:it.ico,t:it.n,p:it.p,have:ST.coins,n:it.p-ST.coins}},goShop],
 ['x_zkJuke',1,()=>ST.music.length?{n:ST.music.length}:null,goTab('music')]);
/* the shop button left the home screen (2026-11): Mina tells once that everything moved into the hut */
setTimeout(function moved(){if(ZD.moved)return;const m=window.MINA;if(!m||!m.canAnnounce||!m.canAnnounce())return setTimeout(moved,15000);
  ZD.moved=1;save();if(!ZD.met)return;const [ex,tx]=mline('zk_moved');m.say('m',ex,tx,10000,null,['🏚️ 雑貨屋へ',()=>open('radio')])},12000);
/* the shelf became daily (2026-11): Mina tells once */
setTimeout(function daily(){if(ZD.daily)return;const m=window.MINA;if(!m||!m.canAnnounce||!m.canAnnounce())return setTimeout(daily,15000);
  ZD.daily=1;save();if(!ZD.met)return;const [ex,tx]=mline('zk_daily');m.say('m',ex,tx,10000,null,['🏚️ のぞいてみる',()=>open('zakka')])},20000);
/* the shop got its own music (2026-11): Mina tells once */
setTimeout(function bgmNew(){if(ZD.bgmTold)return;const m=window.MINA;if(!m||!m.canAnnounce||!m.canAnnounce())return setTimeout(bgmNew,15000);
  ZD.bgmTold=1;save();if(!ZD.met)return;const [ex,tx]=mline('zk_bgmNew');m.say('m',ex,tx,10000,null,['🏚️ 聞きに 行く',()=>open('music')])},28000);
/* the prices went up (2026-11-23): Mina tells once */
setTimeout(function priceUp(){if(ZD.priceTold)return;const m=window.MINA;if(!m||!m.canAnnounce||!m.canAnnounce())return setTimeout(priceUp,15000);
  ZD.priceTold=1;save();if(!ZD.met)return;const [ex,tx]=mline('zk_priceUp');m.say('m',ex,tx,10000,null,['🏚️ のぞいてみる',()=>open('zakka')])},34000);
/* the first time: Mina points at the hut once */
setTimeout(function first(){if(ZD.met||ZD.told)return;const m=window.MINA;if(!m||!m.canAnnounce||!m.canAnnounce())return setTimeout(first,20000);
  ZD.told=1;save();const [ex,tx]=mline('zk_first');m.say('m',ex,tx,9000,null,['🏚️ のぞいてみる',open])},45000);

window.ZAKKA={talk:en=>talk(en,NORA),sellList,lineup,today,good,GLV,nextMin,open,shop,play,bag,reader,notebook,rec:()=>ZD,items:IT,scenes:SC,endsN,endsAll,_hut:hut};
})();
