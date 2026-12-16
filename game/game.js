/* 浜辺の英語: 浜辺でめくる単語帳と、つぶやくラジオ。
   ラジオの問題に正解するとコインがもらえ、コインでラジオや音楽、イベントを買う。 */
/* names read the English way sound wrong (Gen = "jen", Mina = "my-na", Pochi = "pah-chai"): spelled for the voice only */
const SAY_NAMES={Gen:'Ghen',Tome:'Toh-meh',Mina:'Meena',Hana:'Hahna',Pochi:'Poh-chee',Kanio:'Kah-nee-oh',Kamekichi:'Kah-meh-kee-chee',Hamako:'Hah-mah-ko',Riku:'Reeku',Mimi:'Meemee',Nora:'Norah'};
const sayNames=t=>String(t).replace(new RegExp('\\b('+Object.keys(SAY_NAMES).join('|')+')\\b','g'),m=>SAY_NAMES[m]);
/* a lone "a" (the article card, "1つの・ある → a") is read as the letter name "ei" by every device voice: say "uh" instead.
   all the speakers in the app make a SpeechSynthesisUtterance, so it is fixed once here */
(()=>{const S=window.SpeechSynthesisUtterance;if(!S)return;const fix=t=>/^\s*a\s*[.!?]?\s*$/i.test(t)?'uh':t;
  const U=function(t){return new S(fix(String(t??'')))};U.prototype=S.prototype;window.SpeechSynthesisUtterance=U})();
(()=>{
const {scene:SC,sfx:SFX,S:ST}=BEACH;
const panel=$('panel');
const START_COINS=150;
/* listeners for what the player does (answers, grammar quizzes, learned marks, home shown); the tutor in game/mina.js listens */
const hooks={},emit=(n,...a)=>(hooks[n]||[]).forEach(f=>{try{f(...a)}catch(e){}});

/* ---------- save ---------- */
const GAP0=15;
try{const s=JSON.parse(localStorage.getItem(SAVE_KEY)||'{}');ST.radios=oneRadioEach(s.radios||[]);ST.radioGap=s.gapV>=3?s.radioGap:GAP0;ST.bookPos=s.bookPos||{};ST.music=s.music||[];ST.shopSong=s.shopSong||null;ST.shopLast=s.shopLast||null;ST.learned=s.learned||{};ST.slow=!!s.slow;ST.flipCoin=s.flipCoin||{d:'',n:0};ST.autoSay=s.autoSay!==false;ST.cheer=s.cheer!==false;ST.gram=Object.assign({owned:[],cleared:[]},s.gram||{});ST.rh=s.rh||{};ST.cheerBag=s.cheerBag||[];ST.cheerLast=s.cheerLast??-1;decoRefund(s.deco);
  if(!s.started)ST.coins=Math.max(ST.coins,START_COINS);ST.started=1}catch(e){ST.radios=[];ST.radioGap=GAP0;ST.bookPos={};ST.music=[];ST.learned={};ST.slow=false;ST.autoSay=true;ST.cheer=true;ST.gram={owned:[],cleared:[]};ST.rh={};ST.cheerBag=[];ST.cheerLast=-1;ST.started=1}
ST.vol=Object.assign({se:1,wave:1,mus:1,voice:1},ST.vol||{});
_saveHooks.push(()=>{const s=JSON.parse(localStorage.getItem(SAVE_KEY)||'{}');delete s.deco;delete s.rareBack;Object.assign(s,{gram:ST.gram,learned:ST.learned,slow:ST.slow,flipCoin:ST.flipCoin,autoSay:ST.autoSay,cheer:ST.cheer,music:ST.music,radios:ST.radios,radioGap:ST.radioGap,rh:ST.rh,cheerBag:ST.cheerBag,cheerLast:ST.cheerLast,shopSong:ST.shopSong||null,shopLast:ST.shopLast||null,gapV:3,bookPos:ST.bookPos,started:1});localStorage.setItem(SAVE_KEY,JSON.stringify(s))});

/* the beach decorations were taken out of the game: whatever was on the beach is sold back for half its price, like selling it in the shop */
function decoRefund(deco){const names=Object.keys(deco||{});if(!names.length)return;
  const PRICE={'ランタン':20,'ビーチボール':25,'スイカ':30,'ロッキングチェア':40,'浮き輪':45,'砂の城':50,'ふきながし':60,'キャンドル':70,'ヤシの木':80,'イルカの浮き輪':90,'ふうりん':100,'テント':110,
    'かき氷の屋台':120,'ホタルの小びん':130,'シャボン玉マシン':140,'ちょうちん':150,'ライトのガーランド':170,'カイト':190,'ビーチチェア':200,'流木アート':220,'浮き玉ランプ':240,'ブランコ':260,'ヨット':280,'小舟':300,
    'ドリームキャッチャー':330,'カヌー':360,'ハンモック':400,'サーフボード':450,'ビーチパラソル':500,'石灯籠':550,'天体望遠鏡':600,'ビーチハウス':700,'星のプロジェクター':800,'ミラーボール':900,'気球':1200,'豪華クルーザー':1600,'星の門':2500};
  const back=names.reduce((a,n)=>a+((PRICE[n]||0)/2|0),0);ST.coins+=back;
  setTimeout(()=>{save();head();SC.update(ST.coins);toast(`🏖️ 浜辺の かざりは なくなったよ${back?`<small>うって ${back}まい もどしたよ</small>`:''}`,3600)},1500)}

const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const shuffle=a=>{a=a.slice();for(let i=a.length-1;i>0;i--){const j=Math.random()*(i+1)|0;[a[i],a[j]]=[a[j],a[i]]}return a};
const allWords=lv=>LEVELS[lv].books.flatMap(b=>b.w);

/* ---------- voice ----------
   every word and line is pre-recorded (tools/make_audio.py). audio/<lv>.json = {line:[start,len]} and the sound itself is cut into
   ~20s pieces in audio/parts/ (tools/split_audio.py, index.json = {lv:[[start,file],...]}). Only the piece that holds the line is
   fetched and decoded, so the first word plays fast (before: a whole 2〜3MB mp3 had to arrive and be decoded first).
   played through Web Audio so it also works inside app web views without speech synthesis */
const AUD={};
/* which sprite holds which line: every sprite's small .json index is read up front */
const SPRITES=['trim','fix','basic','basic2','phrase','v_es','v_jh','v_hs','v_adv','v_cards','v_season','v_star','v_jh2a','v_jh2b','v_jh2c','v_jh2d','v_hs2a','v_hs2b','v_hs2c','v_hs2d','v_adv2a','v_adv2b','v_adv2c','v_adv2d','es','jh','hs','adv','suika','pop','season','star','folk','gram','jh2a','jh2b','jh2c','jh2d','hs2a','hs2b','hs2c','hs2d','adv2a','adv2b','adv2c','adv2d','cheer','cards','talk2es','talk2jh','talk2hs','talk2adv'],IDX={};
let PARTS={};const partsP=fetch('audio/parts/index.json').then(r=>r.json()).then(m=>{PARTS=m}).catch(()=>{});
const idxP=Promise.all(SPRITES.map(k=>fetch(`audio/${k}.json`).then(r=>r.json()).then(m=>{AUD[k]=AUD[k]||{};AUD[k].map=m;AUD[k].p=Promise.resolve();for(const t in m)if(!(t in IDX))IDX[t]=k}).catch(()=>{})).concat(partsP));let idxOk=false;idxP.then(()=>{idxOk=true});
function loadAud(lv){if(AUD[lv]&&AUD[lv].p)return AUD[lv].p;const a=AUD[lv]=AUD[lv]||{};
  a.p=fetch(`audio/${lv}.json`).then(r=>r.json()).then(m=>{a.map=m}).catch(e=>{a.err=e});return a.p}
/* pieces: the mp3 bytes stay (small), decoded sound is kept for the last few pieces only (decoded audio is big) */
const PCS={},RAW={},PLRU=[];
function piece(fn){if(PCS[fn])return PCS[fn];
  const raw=RAW[fn]||(RAW[fn]=fetch('audio/parts/'+fn).then(r=>{if(!r.ok)throw r.status;return r.arrayBuffer()}));raw.catch(()=>{delete RAW[fn]});
  const p=PCS[fn]=raw.then(ab=>new Promise((res,rej)=>A().decodeAudioData(ab.slice(0),res,rej)));
  p.catch(()=>{delete PCS[fn]});const i=PLRU.indexOf(fn);if(i>=0)PLRU.splice(i,1);PLRU.push(fn);while(PLRU.length>12)delete PCS[PLRU.shift()];return p}
function pieceOf(lv,st){const L=PARTS[lv];if(!L||!L.length)return null;let i=0;for(let j=1;j<L.length;j++){if(L[j][0]<=st)i=j;else break}return L[i]}
/* get ready to say these lines soon (e.g. the next cards) */
function preSay(lv,ts){idxP.then(()=>{(ts||[]).forEach(t=>{const k=(AUD[lv]&&AUD[lv].map&&AUD[lv].map[t])?lv:IDX[t],seg=k&&AUD[k]&&AUD[k].map&&AUD[k].map[t],pc=seg&&pieceOf(k,seg[0]);if(pc)piece(pc[1]).catch(()=>{})})})}
let voiceOut=null,clip=null,sayN=0;
function stopClip(){if(clip){try{clip.onended=null;clip.stop()}catch(e){}clip=null}window.speechSynthesis&&speechSynthesis.cancel()}
function say(lv,t,done){let fin=false;const end=()=>{if(!fin){fin=true;done&&done()}};
  if(!ST.sound){setTimeout(end,1500);return}
  const my=++sayN;
  if(!idxOk){idxP.then(()=>{if(my===sayN)say(lv,t,done);else end()});return}
  if(!(AUD[lv]&&AUD[lv].map&&AUD[lv].map[t])&&IDX[t])lv=IDX[t];
  const a=AUD[lv];
  if(!a||(!a.map&&!a.err)){loadAud(lv).then(()=>{if(my===sayN)say(lv,t,done);else end()});return}
  const seg=a.map&&a.map[t],pc=seg&&pieceOf(lv,seg[0]);if(!pc){speak(t,{done:end});return}
  /* the sound arrives late (slow net): after 2.5s the device voice says it instead, so nobody waits */
  let gone=false;const slow=setTimeout(()=>{if(my===sayN&&!gone){gone=true;speak(t,{done:end})}},2500);
  piece(pc[1]).then(buf=>{clearTimeout(slow);if(gone)return;gone=true;if(my!==sayN||!ST.sound){end();return}
    A();if(ac.state==='suspended')ac.resume();if(!voiceOut){voiceOut=ac.createGain();voiceOut.connect(master)}voiceOut.gain.value=1.5*ST.vol.voice;
    stopClip();duck(true);const s=ac.createBufferSource();s.buffer=buf;s.playbackRate.value=ST.slow?.8:1;s.connect(voiceOut);s.onended=()=>{if(clip===s)clip=null;duck(false);end()};
    const off=Math.max(0,seg[0]-pc[0]-.04);s.start(0,off,Math.min(buf.duration-off,seg[1]+.08));clip=s})
   .catch(()=>{clearTimeout(slow);if(gone)return;gone=true;if(my===sayN)speak(t,{done:end});else end()})}
document.addEventListener('pointerdown',()=>{try{A()}catch(e){}},{once:true});
/* music steps back while someone speaks */
function duck(on){try{if(musOut)musOut.gain.setTargetAtTime(ST.vol.mus*(on?.3:1),ac.currentTime,on?.08:.4)}catch(e){}}
let voice=null;
function pickVoice(){const vs=speechSynthesis.getVoices().filter(v=>/^en[-_]/i.test(v.lang));voice=vs.find(v=>/en[-_]US/i.test(v.lang)&&/Samantha|Google|Natural/i.test(v.name))||vs.find(v=>/en[-_]US/i.test(v.lang))||vs[0]||null}
if(window.speechSynthesis){pickVoice();speechSynthesis.onvoiceschanged=pickVoice}
/* speaks and calls done() once the line has finished (or right away when it can't speak) */
function speak(t,{done}={}){let fin=false;const end=()=>{if(!fin){fin=true;done&&done()}};
  if(!window.speechSynthesis||!ST.sound){setTimeout(end,1200);return}
  try{speechSynthesis.cancel();const u=new SpeechSynthesisUtterance(sayNames(t));u.lang='en-US';if(voice)u.voice=voice;u.rate=ST.slow?.65:.85;u.onend=end;u.onerror=end;speechSynthesis.speak(u);setTimeout(end,600+t.length*160)}catch(e){end()}}

/* ---------- toast ---------- */
function toast(html,ms=2600){const el=$('toast');el.innerHTML=html;el.classList.add('on');clearTimeout(el._t);el._t=setTimeout(()=>el.classList.remove('on'),ms)}
BEACH.on('toast',h=>toast(h));
$('toast').addEventListener('click',()=>$('toast').classList.remove('on'));

/* ---------- header ---------- */
function head(){$('coins').textContent=ST.coins.toLocaleString();const ph=phaseOf(GH());$('clock').textContent=ph[2]+' '+clockStr();$('snd').textContent=ST.sound?'🔊':'🔇'}
setInterval(head,1000);
$('gear').onclick=()=>{SFX.pop();screen==='settings'?home():settings()};
$('snd').onclick=()=>{ST.sound=!ST.sound;ST.waves=ST.sound;ambient();if(!ST.sound){try{stopMusic(true)}catch(e){}stopClip()}else{SFX.snd();musAt()}save();head()};
function addCoins(n){ST.coins+=n;save();head();const c=document.querySelector('.coin');c.classList.remove('bump');void c.offsetWidth;c.classList.add('bump')}
function flyCoin(x,y,n,quick){const d=document.createElement('div');d.className='fly'+(quick?' quick':'');d.innerHTML=(quick?'<small>はやい！</small>':'')+'+'+n;d.style.left=x+'px';d.style.top=y+'px';document.body.appendChild(d);setTimeout(()=>d.remove(),1000)}

/* ---------- screens ---------- */
let screen='home';
function show(name,html){screen=name;panel.innerHTML=html;panel.scrollTop=0;if(name!=='home'&&!radioHere())radioQuiet();musAt()}
/* 12/6 ユーザー「釣りの 最中に ラジオ 聞きたい」→ 釣りの 画面（ファイト中 いがい）でも 浜辺の ラジオが しゃべる */
const radioHere=()=>screen==='fish'&&!!(window.FISH&&FISH.radioOk&&FISH.radioOk());
/* the beach reaches down to the top of the home panel (a little gap), so the campfire and the shops sit lower on the sand.
   --dock only grows while the screen size stays the same (no jumping when Mina's line gets longer or shorter); it never goes past 250px */
const DOCK={w:0,h:0,v:0};
function fitDock(){if(screen!=='home')return;const wn=$('window'),pr=panel.getBoundingClientRect();if(!wn||!pr.height)return;
  if(DOCK.w!==innerWidth||DOCK.h!==innerHeight){DOCK.w=innerWidth;DOCK.h=innerHeight;DOCK.v=0}
  const cur=parseFloat(getComputedStyle(wn).marginBottom)||250,want=Math.round(Math.min(250,Math.max(120,cur+wn.getBoundingClientRect().bottom-(pr.top-10))));
  const v=Math.max(DOCK.v,want);if(Math.abs(v-cur)>=2){DOCK.v=v;document.documentElement.style.setProperty('--dock',v+'px')}else DOCK.v=Math.max(DOCK.v,cur)}
if(window.ResizeObserver)new ResizeObserver(()=>fitDock()).observe(panel);
addEventListener('resize',()=>setTimeout(fitDock,80));
/* 🎵 レコードは カードショップ「しおさい」の 中だけで ながれる（店の BGM = ST.shopSong）。
   鉱山に 出ると とまり、 お店に もどると また ながれる。 雑貨屋の 試聴や 先生の リクエストは その 画面に いる あいだだけ */
let musWhere=null;   // 'shop' = お店の BGM ／ ほかは その曲を かけた 画面の 名前
/* お店の 中＝カードショップの 画面（鉱山と、 ホームから 開いた カードブック .cbout は のぞく） */
const inShop=()=>screen==='cg'&&!panel.querySelector('.mnp,.cbout,.dgp');   // 11/23 鉱山(.dgp)は 鉱山の BGM（dungeon.js）
const songOk=id=>!!id&&typeof TRACKS!=='undefined'&&!!TRACKS[id]&&ST.music.includes(id);
/* 🎶 その 場所の BGM（いまは 雑貨屋だけ）: placeBgm[画面名] = {id:()=>曲, v:音量(0〜1)}。 曲は もっていなくても ながれる。
   試聴（その 画面で かけた 曲）が 先。 とめると BGMに もどる */
const placeBgm={};
const bgmNow=()=>{const pb=!inShop()&&placeBgm[screen];if(!pb||!ST.sound)return null;try{const id=pb.id();return id&&typeof TRACKS!=='undefined'&&TRACKS[id]?id:null}catch(e){return null}};
function musLv(v){try{const g=MUS.bus.gain,t=ac.currentTime;g.cancelScheduledValues(t);g.setValueAtTime(.0001,t);g.exponentialRampToValueAtTime(Math.max(.001,.85*v),t+1.5)}catch(e){}}
function musAt(){const shopNow=inShop(),pid=bgmNow();
  if(MUS.on){const keep=shopNow?musWhere==='shop':musWhere===screen||(!!pid&&musWhere==='bgm:'+screen&&MUS.id===pid);if(!keep){try{stopMusic(true)}catch(e){}musWhere=null}}
  if(shopNow&&ST.sound&&songOk(ST.shopSong)&&!(MUS.on&&MUS.id===ST.shopSong)){try{startMusic(ST.shopSong,36000);musWhere='shop'}catch(e){}}
  else if(!shopNow&&pid&&!MUS.on){try{startMusic(pid,36000);musLv(placeBgm[screen].v);musWhere='bgm:'+screen}catch(e){}}}
/* お店の BGMを えらぶ（null で とめる） */
function shopSong(id){ST.shopSong=songOk(id)?id:null;if(ST.shopSong)ST.shopLast=ST.shopSong;save();if(MUS.on&&musWhere==='shop'){try{stopMusic(true)}catch(e){}musWhere=null}musAt()}

function home(){const back=screen!=='home';   // coming back from a word book, the shop, settings…
  show('home',`<section class="pnl home">
    <div class="mrow"><button id="minaFace" class="mface" aria-label="ミナ先生と 話す"></button><div class="mbub"><p id="minaSay" hidden></p><p id="rq" class="note"></p></div><span id="hamaFace" class="mface hama" hidden></span></div>
    <div class="row">
      <button id="bookOpen" class="sub"><span>📕</span>単語帳</button>
      <button id="bagOpen" class="sub"><span>🎒</span>もちもの</button>
    </div>
    ${ST.radios.length?`<label class="gap"><span>📻 つぶやき</span><input id="gapR" type="range" min="3" max="30" step="1" value="${ST.radioGap}"><output id="gapV">${ST.radioGap}秒ごと</output></label>`:''}
  </section>`);
  /* 単語帳は 1つの ボタン。ひらくと 小学生〜ハイレベルを 上の タブで えらぶ（さいごに 見た レベルから） */
  $('bookOpen').onclick=()=>{SFX.book();books()};
  $('bagOpen').onclick=()=>{SFX.open();window.ZAKKA&&ZAKKA.bag(home)};
  const g=$('gapR');if(g)g.oninput=()=>{ST.radioGap=+g.value;$('gapV').textContent=g.value+'秒ごと';save();if(nextAt>performance.now()+ST.radioGap*1000)nextAt=performance.now()+ST.radioGap*1000};
  rqIdle();emit('home',back);if(back)nextAt=Math.max(nextAt,performance.now()+RADIO_REST);else radioWake();
}

/* ---------- word books ---------- */
/* the seasonal book (game/extras/season.js) sits at the top of every level's shelf while its season lasts */
function getBook(lv,bi){if(bi==='season'){const sn=seasonNow();return sn&&{t:`${sn[1].name}の たんごちょう`,ico:sn[1].ico,w:sn[1].w}}return LEVELS[lv].books[bi]}
const lkey=(lv,bi,w)=>(bi==='season'?'season':lv)+':'+w[0];
const isLearned=(lv,bi,w)=>!!ST.learned[lkey(lv,bi,w)];
let bookLv=null;
function books(lv){
  lv=lv||bookLv||(window.MINA?MINA.level():'es');if(!LEVELS[lv])lv='es';bookLv=lv;
  const L=LEVELS[lv],sn=seasonNow();
  const tile=(bi,num)=>{const b=getBook(lv,bi),p=ST.bookPos[lv+':'+bi]||0,n=b.w.filter(w=>isLearned(lv,bi,w)).length;
    return `<button class="book ${bi==='season'?'season':''} ${n===b.w.length?'mastered':''}" data-i="${bi}"><span class="bn">${num}</span><span class="bt">${esc(b.t)}</span><span class="bp">${n?`✓ ${n}/${b.w.length}`:p?`${p+1} / ${b.w.length}`:`${b.w.length}ご`}</span><i class="lbar" style="width:${n/b.w.length*100}%"></i></button>`};
  const all=L.books.flatMap((b,i)=>b.w.map(w=>[i,w])),got=all.filter(([i,w])=>isLearned(lv,i,w)).length;
  show('books',`<section class="pnl books">
    <div class="qtop"><button class="x" id="bx" aria-label="もどる">←</button><b>${L.ico} ${L.name}の たんごちょう</b><span class="qn">✓ ${got}/${all.length}</span></div>
    <div class="seg lvseg">${LV_ORDER.map(k=>`<button data-bl="${k}" class="lv-${k} ${k===lv?'on':''}">${LEVELS[k].ico} ${LEVELS[k].name}</button>`).join('')}</div>
    <div class="shelf">${sn?tile('season',sn[1].ico):''}${L.books.map((b,i)=>tile(i,i+1)).join('')}</div>
    ${sn?`<p class="note">${sn[1].ico} いまだけ「${sn[1].name}の たんごちょう」が あるよ</p>`:''}
  </section>`);
  $('bx').onclick=()=>{SFX.back();home()};
  panel.querySelectorAll('.book').forEach(b=>b.onclick=()=>{SFX.flip();const v=b.dataset.i;cards(lv,v==='season'?v:+v)});
  panel.querySelectorAll('[data-bl]').forEach(b=>b.onclick=()=>{SFX.pop();books(b.dataset.bl)});
}

function cards(lv,bi,onlyLeft=false){
  const L=LEVELS[lv],B=getBook(lv,bi),key=lv+':'+bi;if(!B)return books(lv);
  const left=()=>B.w.map((w,j)=>j).filter(j=>!isLearned(lv,bi,B.w[j]));
  let i=Math.min(ST.bookPos[key]||0,B.w.length-1);if(onlyLeft&&isLearned(lv,bi,B.w[i]))i=left()[0]??0;
  show('cards',`<section class="pnl wb">
    <div class="qtop"><button class="x" id="cx" aria-label="たんごちょうを とじる">←</button><b>${bi==='season'?B.ico:bi+1+'.'} ${esc(B.t)}</b><span class="qn" id="cn"></span></div>
    <div class="seg only"><button data-o="0" class="${onlyLeft?'':'on'}">ぜんぶ</button><button data-o="1" class="${onlyLeft?'on':''}">のこりだけ（<span id="ln"></span>）</button></div>
    <div class="deck" id="deck"><div class="fc" id="fc" tabindex="0" role="button" aria-label="カードを めくる"><div class="cface cfront" id="ff"></div><div class="cface cback" id="fb"></div></div></div>
    <div class="ctl"><button id="cp" aria-label="まえの カード">◀</button><button id="cs" class="say" aria-label="はつおんを きく">🔊</button><button id="ck" class="mark" aria-label="おぼえた">✓</button><button id="cnx" aria-label="つぎの カード">▶</button></div>
    <p class="note">タップで うら・おもて　よこに スワイプで めくる　うえに スワイプで「おぼえた」</p>
  </section>`);
  const fc=$('fc');
  function draw(){const w=B.w[i],lr=isLearned(lv,bi,w);fc.classList.remove('flip');fc.classList.toggle('learned',lr);
    $('ff').innerHTML=`${lr?'<em class="lmark">✓ おぼえた</em>':''}${w[2]?`<span class="ce">${w[2]}</span>`:''}<span class="cw">${esc(w[0])}</span>`;
    const ab=window.ABBR&&ABBR.html(w[0]);$('fb').innerHTML=`<span class="cj">${esc(w[1])}</span>${ab?`<span class="cab">${ab}</span>`:''}<span class="cw2">${esc(w[0])}</span>`;
    $('cn').textContent=`${i+1} / ${B.w.length}`;$('ln').textContent=left().length;$('ck').classList.toggle('on',lr);ST.bookPos[key]=i;save();emit('cardShow',lv,bi,w)}
  /* read the card aloud as it appears (after its sound file loads, and only if it is still the card on screen) */
  function autoSay(){if(!ST.autoSay)return;const t=B.w[i][0];idxP.then(()=>loadAud(IDX[t]||lv)).then(()=>{if(screen==='cards'&&B.w[i]&&B.w[i][0]===t&&fc.isConnected)say(lv,t)});preSay(lv,[1,2,-1].map(d=>B.w[i+d]&&B.w[i+d][0]).filter(Boolean))}
  /* the next card in direction d (skipping learned ones in のこりだけ); -1 when there is none */
  const nextIdx=d=>{let n=i+d;while(n>=0&&n<B.w.length&&onlyLeft&&isLearned(lv,bi,B.w[n]))n+=d;return n};
  /* now and then a card gives a coin as it turns (about 1 in 12 cards, up to 30 coins a day) */
  function flipCoin(){const d=new Date().toDateString(),F=ST.flipCoin=ST.flipCoin&&ST.flipCoin.d===d?ST.flipCoin:{d,n:0};
    if(F.n>=30||Math.random()>1/12)return;F.n++;const r=fc.getBoundingClientRect();setTimeout(()=>coinBurst(r.left+r.width*.8,r.top+r.height*.2,1),250)}
  let sliding=false,pend=0;  // a turn asked for while a card is still flying waits for it, so quick taps neither get lost nor replay the same card
  function slide(n,dir,up){if(sliding)return;sliding=true;fc.style.transition='transform .18s ease-in,opacity .18s';fc.style.transform=up?'translateY(-130%) rotate(-4deg)':`translateX(${dir>0?-120:120}%) rotate(${dir>0?-8:8}deg)`;fc.style.opacity='0';SFX.flip();
    setTimeout(()=>{i=n;draw();autoSay();flipCoin();fc.style.transition='none';fc.style.transform=up?'translateY(40%)':`translateX(${dir>0?120:-120}%)`;void fc.offsetWidth;fc.style.transition='transform .2s ease-out,opacity .2s';fc.style.transform='';fc.style.opacity='1';sliding=false;if(pend){const d=pend;pend=0;go(d)}},180)}
  function go(d){if(sliding){pend=d;return}const n=nextIdx(d);
    if(n<0){fc.classList.add('nudge');setTimeout(()=>fc.classList.remove('nudge'),250);return}
    if(n>=B.w.length){done();return}
    slide(n,d)}
  /* mark the card learned (or not) and move on */
  /* a soft two-note bell for "learned" (much quieter than the coin chime) */
  const learnSnd=()=>{try{bell(1319,.012,0,.45);bell(1760,.008,.07,.5)}catch(e){}};
  function mark(){if(sliding)return;const w=B.w[i],k=lkey(lv,bi,w);if(ST.learned[k]){delete ST.learned[k];save();draw();SFX.pop();return}
    ST.learned[k]=1;save();learnSnd();emit('learned',lv,bi,w);const r=fc.getBoundingClientRect();FX.ring(r.left+r.width/2,r.top+r.height/2,'#55e0b4');
    if(onlyLeft&&!left().length){draw();done();return}
    const n=nextIdx(1);if(n>=B.w.length){draw();done();return}slide(n,1,true)}
  function done(){ST.bookPos[key]=0;save();SFX.done();const r=$('deck').getBoundingClientRect();FX.firework(r.left+r.width/2,r.top+r.height/2);
    const nx=typeof bi==='number'&&bi+1<L.books.length,rest=left().length;
    $('deck').innerHTML=`<div class="fin"><b>${rest?`🎉 さいごまで めくったよ！<small>のこり ${rest}ご</small>`:'🌟 ぜんぶ おぼえた！'}</b><div class="row">${rest?'<button id="leftB" class="sub">のこりだけ もういちど</button>':'<button id="again" class="sub">もういちど</button>'}${nx?'<button id="nextB">つぎの たんごちょう ▶</button>':''}</div></div>`;
    panel.querySelector('.ctl').style.visibility='hidden';panel.querySelector('.wb .note').style.visibility='hidden';
    const a=$('again');if(a)a.onclick=()=>cards(lv,bi);const lb=$('leftB');if(lb)lb.onclick=()=>{ST.bookPos[key]=0;cards(lv,bi,true)};if(nx)$('nextB').onclick=()=>{SFX.flip();cards(lv,bi+1)}}
  /* swipe: sideways turns the page, up marks it learned; a short tap flips it */
  let sx=null,sy=0,dx=0,dy=0;
  fc.addEventListener('pointerdown',e=>{sx=e.clientX;sy=e.clientY;dx=dy=0;fc.setPointerCapture(e.pointerId);fc.style.transition='none'});
  fc.addEventListener('pointermove',e=>{if(sx==null)return;dx=e.clientX-sx;dy=e.clientY-sy;
    if(Math.abs(dy)>Math.abs(dx)&&dy<-6)fc.style.transform=`translateY(${dy}px)`;else if(Math.abs(dx)>6)fc.style.transform=`translateX(${dx}px) rotate(${dx/30}deg)`});
  const up=()=>{if(sx==null)return;const ax=Math.abs(dx),ay=Math.abs(dy);sx=null;fc.style.transition='transform .2s';
    if(dy<-60&&ay>ax){fc.style.transform='';mark()}else if(ax>60&&ax>ay)go(dx<0?1:-1);else{fc.style.transform='';if(ax<20&&ay<20){fc.classList.toggle('flip');SFX.pop()}}};
  fc.addEventListener('pointerup',up);fc.addEventListener('pointercancel',()=>{sx=null;fc.style.transform=''});
  fc.addEventListener('keydown',e=>{if(e.key===' '||e.key==='Enter'){e.preventDefault();fc.classList.toggle('flip')}});
  $('cp').onclick=()=>go(-1);$('cnx').onclick=()=>go(1);$('ck').onclick=mark;
  $('cs').onclick=e=>{e.stopPropagation();say(lv,B.w[i][0])};
  panel.querySelectorAll('[data-o]').forEach(b=>b.onclick=()=>{const o=b.dataset.o==='1';if(o&&!left().length){toast('🌟 この たんごちょうは ぜんぶ おぼえたよ');return}SFX.pop();cards(lv,bi,o)});
  loadAud(bi==='season'?'season':lv);
  $('cx').onclick=()=>{SFX.back();books(lv)};
  cardKeys=e=>{if(e.key==='ArrowRight')go(1);if(e.key==='ArrowLeft')go(-1);if(e.key==='ArrowUp')mark()};
  emit('cardsOpen',lv,bi);draw();autoSay();
}
let cardKeys=null;
/* ---------- settings: volumes and voice speed ---------- */
function settings(){
  const S_=[['se','🔔','効果音'],['wave','🌊','波の音'],['mus','🎵','BGM'],['voice','🗣️','英語の 発音']];
  show('settings',`<section class="pnl settings">
    <div class="qtop"><button class="x" id="gx" aria-label="設定を とじる">←</button><b>⚙️ 設定</b><span></span></div>
    ${S_.map(([k,i,n])=>`<label class="vol"><span>${i} ${n}</span><input type="range" id="v_${k}" min="0" max="100" step="5" value="${Math.round(ST.vol[k]*100)}"><output id="o_${k}">${Math.round(ST.vol[k]*100)}%</output></label>`).join('')}
    <div class="vol"><span>🐢 発音の 速さ</span><div class="seg spd"><button data-sp="0" class="${ST.slow?'':'on'}">ふつう</button><button data-sp="1" class="${ST.slow?'on':''}">ゆっくり</button></div></div>
    <div class="vol"><span>📖 カードを 出したら 読みあげ</span><div class="seg spd"><button data-as="1" class="${ST.autoSay?'on':''}">オン</button><button data-as="0" class="${ST.autoSay?'':'on'}">オフ</button></div></div>
    <div class="vol"><span>💪 おうえん メッセージ</span><div class="seg spd"><button data-ch="1" class="${ST.cheer?'on':''}">オン</button><button data-ch="0" class="${ST.cheer?'':'on'}">オフ</button></div></div>
    <button id="vtest" class="sub">🔊 ためしに きく（hello）</button>
    <div class="reset" id="rst"><button id="rs0" class="sub">🗑️ 全て リセット</button></div>
    <p class="note">枠の 外を タップすると とじるよ</p>
  </section>`);
  $('gx').onclick=()=>{SFX.back();home()};
  resetSteps();
  S_.forEach(([k])=>{const r=$('v_'+k);r.oninput=()=>{ST.vol[k]=r.value/100;$('o_'+k).textContent=r.value+'%';try{applyVol()}catch(e){}if(voiceOut)voiceOut.gain.value=1.5*ST.vol.voice;save()};
    r.onchange=()=>{if(k==='se')SFX.correct();if(k==='voice')say('es','hello')}});
  panel.querySelectorAll('[data-ch]').forEach(b=>b.onclick=()=>{ST.cheer=b.dataset.ch==='1';save();SFX.pop();settings()});
  panel.querySelectorAll('[data-as]').forEach(b=>b.onclick=()=>{ST.autoSay=b.dataset.as==='1';save();SFX.pop();settings()});
  panel.querySelectorAll('[data-sp]').forEach(b=>b.onclick=()=>{ST.slow=b.dataset.sp==='1';save();say('es','hello');settings()});
  $('vtest').onclick=()=>say('es','hello')}
/* "reset everything": two confirmations, then the save is wiped and the page reloads fresh.
   Only this app's own keys are removed (other apps may share the same site's storage). */
function resetSteps(){const box=$('rst');if(!box)return;
  const step=(html,on)=>{box.innerHTML=html;on()};
  const s0=()=>step(`<button id="rs0" class="sub">🗑️ 全て リセット</button>`,()=>{$('rs0').onclick=()=>{SFX.pop();s1()}});
  const s1=()=>step(`<p>コイン・覚えた 単語・カード・授業の ✔・ラジオ など、<b>セーブデータが 全部 消えるよ</b>。いい？</p>
    <div class="seg"><button id="rsn">やめる</button><button id="rsy" class="warn">リセットする</button></div>`,()=>{$('rsn').onclick=()=>{SFX.pop();s0()};$('rsy').onclick=()=>{SFX.pop();s2()}});
  const s2=()=>step(`<p><b>本当に いい？</b> 消したら もとに もどせないよ。</p>
    <div class="seg"><button id="rsn">やめる</button><button id="rsy" class="warn">消して 最初から</button></div>`,()=>{$('rsn').onclick=()=>{SFX.pop();s0()};$('rsy').onclick=wipeAll});
  s0()}
function wipeAll(){
  try{Storage.prototype.setItem=function(){}}catch(e){}   // nothing may write the old save back before the reload
  /* この アプリの キーは みんな hoshi で はじまる（hoshienglish・hoshiEco・hoshi_unit_*・hoshi_plan など）。 授業の ✔ も ここで 消える（11/22） */
  try{const ks=[];for(let i=0;i<localStorage.length;i++){const k=localStorage.key(i);if(k&&/^hoshi/.test(k))ks.push(k)}
    ks.concat([SAVE_KEY]).forEach(k=>localStorage.removeItem(k))}catch(e){}
  location.reload()}
/* tapping anywhere outside the panel works like its ← button (and that tap does nothing else).
   Result screens without ← mark their "back" button with data-back. Mini games have neither, so they ignore it.
   A running long talk / the novel (data-stay) ignores it too, so a stray tap can't end it; once its ending shows (.kend/.kends) it closes like the rest */
document.addEventListener('pointerdown',e=>{if(screen==='home'||(screen==='fish'&&e.target.closest('.bubble,.radio'))||e.target.closest('#panel,#toast,header,#nowplay,#cheerBox,#cardOv,#cardTop,.cgdvback,#meteor,#bbadge,#minaPop,#dpov,#prteach,#backFab,#bmPop,.ttov,#mamePop,#kataPop'))return;
  if(panel.querySelector('[data-stay]')&&!panel.querySelector('.kend,.kends'))return;
  const x=panel.querySelector('.qtop .x')||panel.querySelector('[data-back]');if(!x)return;
  e.preventDefault();e.stopPropagation();x.click();
  const eat=ev=>{ev.stopPropagation();ev.preventDefault()};document.addEventListener('click',eat,{capture:true,once:true});setTimeout(()=>document.removeEventListener('click',eat,true),400)},true);
/* a round ← at the bottom right on every screen but home: it works like the screen's ← (or its data-back button).
   Hidden where the outside tap is off too: mini games (no ← at all) and a running long talk / novel (data-stay) */
const fab=document.createElement('button');fab.id='backFab';fab.className='backfab';fab.textContent='←';fab.setAttribute('aria-label','もどる');fab.hidden=true;document.body.appendChild(fab);
const fabTarget=()=>{/* 🤔 教えて（#prteach）が 開いていれば それを とじる */const pt=$('prteach');if(pt&&!$('cardOv')&&!$('cardTop'))return pt.querySelector('.qtop .x');
  /* 授業・特別練習などの 重ね（#dpov）: その 重ねの ← / ✕ と 同じ（💡くわしく が 開いていれば そっちを とじる）11/20 */
  const ov=$('dpov');if(ov&&!$('cardOv')&&!$('cardTop')&&!$('bmPop')&&!document.querySelector('.ttov')){const d=ov.querySelector('.kddet');return (d&&d.querySelector('.qtop .x'))||ov.querySelector('.qtop .x')}
  if(screen==='home'||$('cardOv')||$('cardTop')||$('dpov')||$('bmPop')||document.querySelector('.ttov'))return null;   // popups over the panel have their own ✕
  if(panel.querySelector('[data-stay]')&&!panel.querySelector('.kend,.kends'))return null;
  return panel.querySelector('.qtop .x')||panel.querySelector('[data-back]')};
fab.onclick=e=>{e.stopPropagation();const x=fabTarget();if(x)x.click()};
let fabQ=0;const fabUpd=()=>{fabQ=0;const on=!!fabTarget();fab.hidden=!on;document.body.classList.toggle('fab-on',on);document.body.classList.toggle('fab-ov',on&&!!$('dpov'))};
const fabKick=()=>{if(!fabQ)fabQ=requestAnimationFrame(fabUpd)};
new MutationObserver(fabKick).observe(panel,{childList:true,subtree:true,attributes:true,attributeFilter:['data-stay','class']});new MutationObserver(fabKick).observe(document.body,{childList:true});
/* moving things (answer bubbles, residents, mini-game targets) answer the moment a finger touches them.
   A normal click needs the finger to go down and up on the same element, which fails when it drifts away in between. */
const FAST='.ab.opt,.ab.line,#ar .shell,#ar .st,#ar .crab,#ar .tile,#ar [data-d]';let eatUntil=0;
/* 🪨 原石の 作業台（と 鉱山の ならべかえ）も 押した 瞬間に 反応。 ボタンの 長押しで カードが 開かないよう ここで とめる */
const FAST_ORE='#oreq button,.orear button,.orear .oreslot,.fopts .fopt';
document.addEventListener('pointerdown',e=>{if(e.button>0)return;let t=e.target.closest(FAST),ore=0;if(!t){t=e.target.closest(FAST_ORE);ore=1}if(!t)return;
  e.preventDefault();if(ore)e.stopImmediatePropagation();t.click();eatUntil=performance.now()+5000},true);
/* 長く 押していても あとから くる click を 食べる（指を はなした 直後まで のばす） */
['pointerup','pointercancel'].forEach(k=>document.addEventListener(k,()=>{if(performance.now()<eatUntil)eatUntil=performance.now()+400},true));
document.addEventListener('click',e=>{if(e.isTrusted&&performance.now()<eatUntil){eatUntil=0;e.stopPropagation();e.preventDefault()}},true);
document.addEventListener('keydown',e=>{if(screen==='cards'&&cardKeys&&!document.querySelector('.ttov'))cardKeys(e)});

/* ---------- beach shows on their own: about every 8 minutes of play, a random show that fits the time of day ----------
   fireworks (the poker's v306 engine, several programmes) and drones are the most likely at night */
const BG_GAP=()=>(6+Math.random()*4)*60000,FW_IDS=['fireworks','fw_sea','fw_yanagi','fw_cute','fw_jp','fw_odama'];
let bgAt=0,bgNext=BG_GAP(),bgLast=performance.now();
function bgPick(){const night=SC.dbg().dark>.6,pool=[];
  if(night)pool.push([{k:'show',id:pick(FW_IDS),sec:60,ico:'🎆',n:'花火'},4]);
  CATALOG.event.filter(it=>onSale(it)&&it.id!=='suika'&&it.id!=='fireworks').forEach(it=>pool.push([it,it.id==='drones'?3:it.k==='show'?1.2:.8]));
  let r=Math.random()*pool.reduce((a,b)=>a+b[1],0);for(const [it,w] of pool){r-=w;if(r<0)return it}return pool[0]&&pool[0][0]}
setInterval(()=>{const now=performance.now(),dt=now-bgLast;bgLast=now;if(document.hidden)return;bgAt+=dt;
  if(bgAt<bgNext||$('ar')||cheerOn)return;bgAt=0;bgNext=BG_GAP();const it=bgPick();if(!it)return;
  toast(`${it.ico} ${it.n}`,2200);try{it.k==='show'?SC.show(it.id,it.sec):SC.play(it.id)}catch(e){}},2000);

/* ---------- shooting stars at night: tap one to catch coins (now and then a golden one). Every 6-15 minutes (was 2-5: too often) ---------- */
let metAt=performance.now()+(3+Math.random()*6)*60000;
setInterval(()=>{if(document.hidden||$('meteor'))return;const now=performance.now();if(now<metAt)return;
  let night=false;try{night=SC.dbg().dark>.6}catch(e){}if(!night||$('ar')){metAt=now+30000;return}
  metAt=now+(6+Math.random()*9)*60000;spawnMeteor(Math.random()<.08)},2000);
function spawnMeteor(gold){const W=$('window').getBoundingClientRect(),b=document.createElement('button');b.id='meteor';if(gold)b.className='rare';
  b.setAttribute('aria-label','流れ星');b.innerHTML='<b></b><i></i>'+(gold?'<em></em>':'');document.body.appendChild(b);
  const ltr=Math.random()<.5,x0=W.left+(ltr?.05+Math.random()*.25:.7+Math.random()*.25)*W.width,y0=W.top+(.06+Math.random()*.12)*W.height,
    dx=(ltr?1:-1)*(.45+Math.random()*.2)*W.width,dy=(.12+Math.random()*.12)*W.height,dur=2600+Math.random()*900,a=Math.atan2(dy,dx)*180/Math.PI+180,t0=performance.now();
  b.style.setProperty('--a',a+'deg');let done=false;
  const fly=()=>{if(done||!b.isConnected)return;const q=(performance.now()-t0)/dur;if(q>=1){b.classList.add('gone');setTimeout(()=>b.remove(),400);return}
    b.style.transform=`translate(${x0+dx*q}px,${y0+dy*q}px)`;b.style.opacity=q<.1?q*10:q>.8?(1-q)*5:1;requestAnimationFrame(fly)};fly();
  b.addEventListener('pointerdown',e=>{e.preventDefault();e.stopPropagation();if(done)return;done=true;b.classList.add('caught');
    const r=b.getBoundingClientRect(),cx=r.left+r.width/2,cy=r.top+r.height/2,amt=gold?50:5+(Math.random()*6|0);try{RECENT.add('meteor',{gold:!!gold,coins:amt})}catch(e){}
    FX.ring(cx,cy,gold?'#ffd23f':'#cfe3ff');FX.firework(cx,cy);SFX.chime();coinBurst(cx,cy,amt,gold);
    toast(gold?`🌟 金の 流れ星を つかまえた！ <b>+${amt}</b>`:`🌠 流れ星を つかまえた！ <b>+${amt}</b>`,2200);setTimeout(()=>b.remove(),600)})}
/* the beach sends its own shooting star too (every 15 minutes at night, and when a treasure chest opens).
   It was only painted on the effects canvas, which ignores taps, so it looked catchable but did nothing: send a catchable one instead */
FX.meteor=()=>{let night=false;try{night=SC.dbg().dark>.6}catch(e){}if(night&&!$('meteor'))spawnMeteor(Math.random()<.08)};

/* when the app goes to the background (another app, the lock screen, another tab) every sound stops, and comes back when it returns */
/* 隠れているあいだは だれも 音を 起こせない：浜辺の 音（波・雨・音楽・住人）は タイマーで 動きつづけていて、
   音を 鳴らすたびに AudioContext を resume していたので、止めても すぐ また 鳴りだしていた。読み上げ（speechSynthesis）も 同じ */
/* 11/20 ユーザー「スマホを スリープにしても 動いてる、音鳴ってる」: スリープ（画面オフ）で visibilitychange が 来ない 端末が ある。
   画面が 描かれなく なった（requestAnimationFrame が 3びょう 止まった）ら 隠れたのと 同じに する。 document.hidden も その間は true を
   返すので、 隠れている間は 止まる しくみ（浜辺の タイマー・音・読み上げ・会話）が ぜんぶ そのまま 止まる。 画面が もどったら 再開 */
{let asleep=false,lastF=performance.now(),lastC=performance.now();
 const D=Object.getOwnPropertyDescriptor(Document.prototype,'hidden'),real=()=>!!(D&&D.get&&D.get.call(document));
 try{if(D&&D.get)Object.defineProperty(document,'hidden',{configurable:true,get:()=>real()||asleep})}catch(e){}
 const set=v=>{if(asleep===v)return;asleep=v;try{document.dispatchEvent(new Event('visibilitychange'))}catch(e){}};
 const frame=()=>{lastF=performance.now();if(asleep)set(false);requestAnimationFrame(frame)};requestAnimationFrame(frame);
 /* タイマー自体が おくれた ときは 重い 処理で 止まっていただけ（スリープでは ない）なので 見おくる */
 setInterval(()=>{const now=performance.now(),late=now-lastC>2000;lastC=now;
   if(!late&&!asleep&&!real()&&now-lastF>3000)set(true)},1000);
 /* ページが 凍結される ときも 止める */
 document.addEventListener('freeze',()=>set(true))}
{const off=()=>document.hidden;
 [window.AudioContext,window.webkitAudioContext].forEach(C=>{const P=C&&C.prototype;if(!P||!P.resume||P.resume._bg)return;const r=P.resume;
   P.resume=function(){if(off()){try{this.state==='running'&&this.suspend()}catch(e){}return Promise.resolve()}return r.apply(this,arguments)};P.resume._bg=1});
 if(window.speechSynthesis&&speechSynthesis.speak){const sp=speechSynthesis.speak.bind(speechSynthesis);
   speechSynthesis.speak=u=>{if(off()){try{u&&u.onend&&setTimeout(()=>u.onend(),0)}catch(e){}return}
     /* 英語の 声で 読む ときは 日本語の ところ（「あれは 新しい カードです」など）を 読まない */
     try{if(u&&(!u.lang||/^en/i.test(u.lang))&&JPC.test(u.text)){const t=enOnly(u.text);if(!t){u.onend&&setTimeout(()=>u.onend(),0);return}u.text=t}}catch(e){}
     /* いま 読んでいる ことを おぼえる（HE.afterTalk が 読みおわりを まつ） */
     try{const id=++SPK.id;SPK.on=true;SPK.max=Date.now()+2500+String(u.text||'').length*(ST.slow?150:110)/Math.max(.5,u.rate||1);
       const done=()=>{if(id===SPK.id)SPK.on=false};u.addEventListener('end',done);u.addEventListener('error',done)}catch(e){}
     return sp(u)}}}
/* 会話の つぎの セリフは 前の セリフを 読みおわってから（音が オフなら すぐ）。 alive() が false に なったら 何もしない */
var SPK={on:false,id:0,max:0};
function talkBusy(){if(document.querySelector('#cardTop.wtcard'))return true;if(document.getElementById('kataPop'))return true;/* 🧩 型カード（kata.js） */if(document.querySelector('#mamePop.open'))return true;/* 💡まめちしきを 読んでいる 間も（mame.js） *//* 英単語タップの カードを 見ている 間は 会話を 進めない（wordtap.js） */
  if(!ST.sound)return false;if(clip)return true;const ss=window.speechSynthesis;
  return !!ss&&(SPK.on||ss.speaking||ss.pending)&&Date.now()<SPK.max}
function afterTalk(fn,gap=500,minMs=700,alive){const t0=Date.now();
  const wait=()=>{if(alive&&!alive())return;if(talkBusy()||Date.now()-t0<minMs){setTimeout(wait,150);return}
    setTimeout(()=>{if(!alive||alive())fn()},gap)};setTimeout(wait,150)}
/* 日本語の 文字 */
const JPC=/[\u3040-\u30ff\u3400-\u9fff\uff01-\uff9f\u3000-\u303f]/;
/* 英文から 日本語の ところを 取る: 日本語の 入った かっこ・引用は まるごと、 のこった 日本語の 文字も けす */
function enOnly(t){return String(t)
  .replace(/[「『（(“"][^「」『』（）()“”"]*[\u3040-\u30ff\u3400-\u9fff][^「」『』（）()“”"]*[」』）)”"]/g,' ')
  .replace(/[\u3040-\u30ff\u3400-\u9fff\uff01-\uff9f\u3000-\u303f]+/g,' ')
  .replace(/[(（]\s*[)）]/g,' ').replace(/\s+([.,!?;:])/g,'$1').replace(/([.,!?;:])\1+/g,'$1').replace(/\s{2,}/g,' ').replace(/^[\s.,!?;:]+/,'').trim().replace(/^[^A-Za-z0-9]*$/,'')}
function bgSound(){const hide=document.hidden;try{if(ac){if(hide)ac.suspend();else if(ST.sound)ac.resume()}}catch(e){}
  if(hide){try{speechSynthesis.cancel()}catch(e){}}}
document.addEventListener('visibilitychange',bgSound);addEventListener('pagehide',()=>{try{ac&&ac.suspend()}catch(e){}try{speechSynthesis.cancel()}catch(e){}});
addEventListener('pageshow',()=>{if(!document.hidden)bgSound()});

/* ---------- cheer: a few warm words in the sky after every 10 minutes of play (11/20 ユーザー「10分に1回」) (paused while the app is hidden or a mini game runs) ----------
   It takes turns with the other things on the beach: it waits until no radio or resident is talking, no fresh question is waiting
   and no message is up; while it shows, radios and residents stay quiet, and they come back 10 seconds after it goes. */
const CHEER_EVERY=10*60*1000,CHEER_REST=10000;let cheerAt=0,cheerLast=performance.now(),cheerOn=false,cheerWait=0;
const cheerDue=()=>ST.cheer&&cheerAt>=CHEER_EVERY;   // once due, radios and residents hold their next turn so it can come in
const beachBusy=()=>talking||folkNow||(cur&&!cur.done&&performance.now()-cur.t0<7000)||document.querySelector('#toast.on');
const cheerEl=document.createElement('div');cheerEl.id='cheerBox';cheerEl.hidden=true;$('window').appendChild(cheerEl);
/* the cheer bag is kept in the save, so every line comes once before any comes again, even across visits */
function cheerNext(){let b=ST.cheerBag.filter(i=>i<CHEER.length);
  if(!b.length){b=shuffle(CHEER.map((c,i)=>i));const n=b.length-1;if(n>0&&b[n]===ST.cheerLast)[b[0],b[n]]=[b[n],b[0]]}   // a new round never opens with the line just shown
  const i=b.pop();ST.cheerBag=b;ST.cheerLast=i;save();return CHEER[i]}
function cheerShow(){const [en,ja,who]=cheerNext();
  cheerEl.innerHTML=`${en?`<p class="che">${esc(en)} <i>🔊</i></p>`:''}<p class="chj">${esc(ja)}</p>${who?`<small>— ${esc(who)}</small>`:''}`;
  cheerOn=true;if(cur&&!cur.done)radioQuiet();cheerEl.hidden=false;cheerEl.classList.remove('on','bye');void cheerEl.offsetWidth;cheerEl.classList.add('on');SFX.hey();
  /* 1st tap reads the English aloud (it stays up while reading, then 8s more); 2nd tap closes. Japanese-only lines close on the 1st tap */
  let read=false;cheerEl.onclick=e=>{e.stopPropagation();if(!en||read){if(read)stopClip();cheerHide();return}
    read=true;clearTimeout(cheerEl._t);say('cheer',en,()=>{if(cheerOn){clearTimeout(cheerEl._t);cheerEl._t=setTimeout(cheerHide,8000)}})};
  clearTimeout(cheerEl._t);cheerEl._t=setTimeout(cheerHide,en?12000:9000)}
function cheerHide(){if(cheerEl.hidden)return;cheerOn=false;const t=performance.now()+CHEER_REST;nextAt=Math.max(nextAt,t);folkNext=Math.max(folkNext,t);cheerEl.classList.add('bye');setTimeout(()=>{cheerEl.hidden=true;cheerEl.classList.remove('on','bye')},400)}
setInterval(()=>{const now=performance.now(),dt=now-cheerLast;cheerLast=now;if(document.hidden||!ST.cheer)return;cheerAt+=dt;
  if(cheerAt<CHEER_EVERY||cheerOn){cheerWait=0;return}
  if(!$('ar')&&!beachBusy()){cheerAt=0;cheerWait=0;cheerShow();return}
  /* still busy after 20 seconds: skip this one, so the radio is never held for long */
  cheerWait=cheerWait||now;if(now-cheerWait>20000){cheerAt=0;cheerWait=0}},2000);

/* ---------- radios on the beach ---------- */
/* one radio of each kind: extra copies from older saves are sold back for half price */
function oneRadioEach(list){const RETIRED={it:100};   // radios taken out of the game, with the price they were bought for
  const old=list.filter(r=>!LEVELS[r.lv]);list=list.filter(r=>LEVELS[r.lv]);
  const out=list.filter((r,i)=>list.findIndex(x=>x.lv===r.lv)===i),gone=list.filter(r=>!out.includes(r));
  if(gone.length){const back=gone.reduce((a,r)=>a+((LEVELS[r.lv]&&LEVELS[r.lv].price||0)/2|0),0);ST.coins+=back;
    setTimeout(()=>{save();head();toast(`📻 おなじ ラジオは 1台まで に なったよ<small>2台目からを うって ${back}まい もどしたよ</small>`,3600)},1500)}
  if(old.length){const back=old.reduce((a,r)=>a+((RETIRED[r.lv]||0)/2|0),0);ST.coins+=back;
    setTimeout(()=>{save();head();toast(`📻 ITラジオは なくなったよ${back?`<small>うって ${back}まい もどしたよ</small>`:''}`,3600)},1500)}
  return out}
const layer=document.createElement('div');layer.id='radios';$('window').appendChild(layer);
const bub=document.createElement('div');bub.id='abubs';$('window').appendChild(bub);
/* 12/6 ラジオの 置き場所は ぜんぶ ピクセルで きめる（前は 画面の 割合で、 せまい 画面だと 置ける 所が 0 → 全部 同じ 所に かさなった）。
   よける 物: 浜辺の 小屋・目じるし（sandSpots）・季節の かざり（SCENE.decoBox）・たき火。 置ける たて: 浜の 線の すぐ下 〜 パネルの 上 */
function winPx(){const w=$('window');return [w.clientWidth||360,w.clientHeight||640]}
/* the things that stand on the sand (Riku's parasol, the card shop, the zakka hut, ...), as boxes [x,y,half-w,half-h] in fractions of the beach window.
   The same sizes and places as spot() in tutor.js, hut() in cg.js and hut() in zakka.js: change them together */
function sandSpots(){try{const d=SC.dbg(),k=d.k,F=(px,top,w,h)=>[px/d.WW,(top+h/2)/d.WH,w/2/d.WW,h/2/d.WH];
  const tw=60*k,cw=54*k,hw=50*k,fw=52*k,cx=Math.min(d.WW*.74,d.WW*.9-hw/2-cw/2-4);
  /* リク・カードショップ・雑貨屋・しおかぜ食堂（game/food.js hut()、 .4） */
  return [F(Math.max(d.WW*.11,tw/2+4),d.shore-d.WT+62*k-tw*57.4/72,tw,tw*60/72),F(cx,d.shore-d.WT+42*k-cw*60.6/72,cw,cw*64/72),F(d.WW*.9,d.shore-d.WT+36*k-hw*53.4/64,hw,hw*56/64),F(d.WW*.4,d.shore-d.WT+40*k-fw*60.6/72,fw,fw*64/72),...(()=>{/* 🏠 浜辺の 家（game/house.js BOX） */const uw=60*k;const bw=34*k;/* 🏮 お祭りの 掲示板（game/fest.js BOX） */return [F(d.WW*.22,d.shore-d.WT+96*k-uw*60/72,uw,uw*60/72),F(d.WW*.8,d.shore-d.WT+92*k-bw*50/48,bw,bw*50/48),/* 🏪 釣具屋（game/fish-shop.js hut()） */F(d.WW*.265,d.shore-d.WT+36*k-54*k*261/256,54*k,54*k*261/256),/* 🎣 岩場の 目じるし（game/fishing.js spot()） */F(d.WW*.14,d.shore-d.WT-38*k*.95,38*k,38*k)]})()]}
  catch(e){return [[.11,.66,.075,.06],[.74,.64,.07,.055],[.9,.62,.06,.05],[.4,.64,.065,.055],[.22,.72,.08,.07],[.8,.72,.05,.05]]}}
/* 物の 箱を ピクセルに [cx,cy,hw,hh]。 たき火は 炎の 上まで ふくめる */
function blockPx(){const [W,H]=winPx(),bx=sandSpots().map(([x,y,hw,hh])=>[x*W,y*H,hw*W,hh*H]);
  try{const b=SC.decoBox();if(b)bx.push([b[0]*W,b[1]*H,b[2]*W,b[3]*H])}catch(e){}
  try{const d=SC.dbg(),k=d.k,[fx,fy]=d.fire;bx.push([fx-d.WL,fy-d.WT-14*k,36*k,32*k])}catch(e){bx.push([W*.42,H*.78,40,34])}
  return bx}
/* radios keep clear of each other in pixels, not fractions: on a narrow phone two radios 10% apart would sit on top of each other */
const RAD_W=46,RAD_H=42;   // a radio button with its level badge and glow, in px
const RHW=22,RHH=19;       // half of a radio as drawn (📻 + the level badge)
/* where a radio's centre may stand, in px of the beach window: below the shore line, above Mina's panel */
function radArea(){const [W,H]=winPx();let top=H*.6,bot=H*.86;
  try{const d=SC.dbg();top=d.shore-d.WT+RHH+6}catch(e){}
  try{const wr=$('window').getBoundingClientRect(),pr=panel.getBoundingClientRect();if(pr.height)bot=Math.min(H,pr.top-wr.top)-RHH-4}catch(e){}
  return {W,H,x0:RHW+6,x1:W-RHW-6,y0:top,y1:Math.max(top,bot)}}
/* how far a radio at (px,py) is from the nearest thing on the sand: 1 or more = it does not touch (m = the extra px of room around it) */
function blockGap(px,py,bx,m){let g=9;for(const [cx,cy,hw,hh] of bx){g=Math.min(g,Math.max(Math.abs(px-cx)/(hw+RHW+m),Math.abs(py-cy)/(hh+RHH+m)))}return g}
function okSpot(x,y){const A=radArea(),px=x*A.W,py=y*A.H;return px>=A.x0-1&&px<=A.x1+1&&py>=A.y0-1&&py<=A.y1+1&&blockGap(px,py,blockPx(),4)>=1}
function radioGap(x,y,o){const [W,H]=winPx();return Math.max(Math.abs(x-o.x)*W/RAD_W,Math.abs(y-o.y)*H/RAD_H)}   // 1 or more = they don't touch
/* the free spot farthest from trouble: first with room around the huts, then closer, and only if the sand is really full, the least crowded spot */
function freeSpot(skip){const others=ST.radios.filter(r=>r!==skip&&r.x!=null&&r.y!=null),A=radArea(),bx=blockPx(),c=[];
  for(let py=A.y0;py<=A.y1;py+=5)for(let px=A.x0;px<=A.x1;px+=5){const x=px/A.W,y=py/A.H;
    c.push([x,y,others.length?Math.min(...others.map(o=>radioGap(x,y,o))):9,blockGap(px,py,bx,4)])}
  if(!c.length)return [.3+Math.random()*.25,.7];
  for(const [rg,bg] of [[1.25,1],[1,1],[1,.85]]){const pool=c.filter(q=>q[2]>=rg&&q[3]>=bg);if(pool.length){const q=pool[Math.random()*pool.length|0];return [q[0],q[1]]}}
  const q=c.reduce((a,q)=>Math.min(q[2],q[3]*1.2)>Math.min(a[2],a[3]*1.2)?q:a);return [q[0],q[1]]}
/* a radio is moved when it stands on the fire, a hut or another radio (checked again when the screen size changes) */
function placeRadios(){let moved=false;ST.radios.forEach((r,i)=>{const before=ST.radios.slice(0,i).filter(o=>o.x!=null&&o.y!=null);
  if(r.x==null||r.y==null||!okSpot(r.x,r.y)||before.some(o=>radioGap(r.x,r.y,o)<1)){const [x,y]=freeSpot(r);if(x!==r.x||y!==r.y){r.x=x;r.y=y;moved=true}}});return moved}
let rzT=0;addEventListener('resize',()=>{clearTimeout(rzT);rzT=setTimeout(()=>{if(placeRadios()){save();drawRadios()}},400)});
const isNight=()=>phaseOf(GH())[1]==='night';
const asleep=r=>LEVELS[r.lv].nightOnly&&!isNight();
function drawRadios(){layer.innerHTML=ST.radios.map((r,i)=>`<button class="radio ${r.on?'on':''} ${asleep(r)?'sleep':''}" data-i="${i}" style="left:${r.x*100}%;top:${r.y*100}%" aria-label="${LEVELS[r.lv].name}ラジオ ${r.on?'オン':'オフ'}"><span class="rb">📻</span><b class="lv-${r.lv}">${LEVELS[r.lv].short}</b>${asleep(r)?'<i class="zz">💤</i>':''}</button>`).join('');
  layer.querySelectorAll('.radio').forEach(b=>b.onclick=()=>{const r=ST.radios[+b.dataset.i];r.on=!r.on;save();drawRadios();SFX.beep(r.on?880:440);toast(`📻 ${LEVELS[r.lv].name}ラジオ <b>${r.on?'オン':'オフ'}</b>${asleep(r)?'<small>夜に なると しゃべるよ 💤</small>':''}`,1600);if(screen==='home'){rqIdle();radioWake()}})}

let nextAt=0,talking=false,lastRadio=-1,cur=null;
function clearBubbles(){bub.querySelectorAll('.bubble').forEach(b=>{b.classList.add('gone');setTimeout(()=>b.remove(),260)})}
function radioQuiet(){talking=false;cur=null;stopClip();clearBubbles();layer.querySelectorAll('.talk').forEach(b=>b.classList.remove('talk'))}
const RADIO_REST=10000;  // after closing a panel, the radios wait this long before talking again
function radioWake(){nextAt=Math.min(nextAt||Infinity,performance.now()+1500)}
function rqIdle(){const el=$('rq');if(!el)return;const on=ST.radios.filter(r=>r.on).length;
  el.textContent=!ST.radios.length?'📻 浜辺の 右はしの 雑貨屋で 小学生ラジオを もらおう（むりょう）。浜辺で 英語を つぶやくよ':on?'📻 ラジオの こたえが 浜辺に うかぶよ。タップすると コイン。聞きながすだけでも だいじょうぶ（何も カウントしないよ）':'📻 ラジオが ぜんぶ オフだよ。浜辺の ラジオを タップすると オンになるよ'}
/* distractors must not share a meaning with the answer (e.g. 提案 / 提案する) */
const overlap=(a,b)=>{a=a.replace(/[〜（）・、。？！ ]/g,'');b=b.replace(/[〜（）・、。？！ ]/g,'');for(let i=0;i<a.length-1;i++)if(b.includes(a.slice(i,i+2)))return true;return false};
/* a radio line: a word, a sentence, a character / trend line, or (in season) a seasonal line */
/* what a radio says: words 45%, character/trend lines 15%, sentences the rest (seasonal lines join them in season) */
/* in season, a third of the words come from the season's book (ハロウィンなら pumpkin, ghost …) */
/* no repeats too soon: each pool (level × words / season words / pop / sentences) remembers its last lines
   (70% of the pool, up to 150) and picks from the rest. The memory is in the save, so it carries over to the next visit */
function fresh(key,pool){const h=ST.rh[key]=ST.rh[key]||[],W=Math.min(150,pool.length*.7|0);while(h.length>W)h.shift();
  const seen=new Set(h),c=pool.filter(o=>!seen.has(o[0])),o=pick(c.length?c:pool);if(W)h.push(o[0]);return o}
function makeLine(lv){const L=LEVELS[lv],r=Math.random(),sn=seasonNow(),inSn=sn&&!L.nightOnly&&!L.noSeason,sw=inSn&&sn[1].w;
  /* now and then the tutor slips in a word the player keeps missing (復習) */
  /* it can be a word or a sentence (missed, or left unanswered). Not if it came in the last 30 of its kind, so one weak line does not keep coming back */
  const rv=window.MINA&&MINA.reviewPick(lv),words=allWords(lv),talkAll=[...L.talk,...(L.pop||[]),...(inSn?sn[1].talk:[])],
    rsrc=rv&&[words,sw||[],talkAll].find(a=>a.some(w=>w[0]===rv)),rw0=rsrc&&rsrc.find(w=>w[0]===rv),
    recent=k=>(ST.rh[lv+':'+k]||[]).slice(-30),rw=rw0&&!['w','sw','pop','talk'].some(k=>recent(k).includes(rw0[0]))?rw0:null;
  const pool=rw?(rsrc===talkAll?(L.talk.length?talkAll:words):rsrc===sw?sw:words):r<.45?(sw&&r<.15?sw:words):L.pop&&r<.6?L.pop:inSn&&r<.7?[...sn[1].talk,...L.talk]:L.talk.length?L.talk:words;
  const key=lv+':'+(pool===words?'w':pool===sw?'sw':pool===L.pop?'pop':'talk');
  if(rw)(ST.rh[key]=ST.rh[key]||[]).push(rw[0]);const ans=rw||fresh(key,pool),n=L.choices;save();
  const others=shuffle(pool.filter(o=>o!==ans&&o[0]!==ans[0]&&o[1]!==ans[1]&&!overlap(o[1],ans[1]))).slice(0,n-1);
  return {lv,en:ans[0],ja:ans[1],kind:pool===words||pool===sw?'w':'s',review:!!rw,sea:pool===sw&&sn[1],opts:shuffle([ans[1],...others.map(o=>o[1])])}}
function tick(){
  if((screen!=='home'&&!radioHere())||talking||cheerOn||cheerDue()||document.hidden||$('dpov')||performance.now()<nextAt||(window.MINA&&MINA.busy()))return;
  if(cur&&cur.src==='folk'&&!cur.done)return;                // a resident is talking
  const on=ST.radios.map((r,i)=>[r,i]).filter(([r])=>r.on&&!asleep(r));if(!on.length)return;
  let pickd=pick(on);if(on.length>1)while(pickd[1]===lastRadio)pickd=pick(on);
  if(cur&&!cur.done)drift(cur);
  const [r,ri]=pickd;lastRadio=ri;cur=makeLine(r.lv);cur.ri=ri;cur.t0=performance.now();talking=true;
  const btn=layer.querySelector(`[data-i="${ri}"]`);btn&&btn.classList.add('talk');
  SFX.tick();drawLine(r);
  const c=cur;setTimeout(()=>{if(cur!==c){talking=false;return}say(c.lv,c.en,()=>{talking=false;btn&&btn.classList.remove('talk');nextAt=performance.now()+ST.radioGap*1000})},250);
}
setInterval(tick,250);
/* wake the star radios at nightfall (and put them to sleep at dawn) */
let wasNight=isNight();setInterval(()=>{const n=isNight();if(n!==wasNight){wasNight=n;drawRadios();if(n&&ST.radios.some(r=>r.on&&LEVELS[r.lv].nightOnly))toast('🌙 星空ラジオが 目を さました')}},2000);
const BC=['#ffe066','#ff9ec4','#8ff0c8','#9fd3ff','#d4b8ff','#ffc078'];
const RISE=9,FAST_MS=5000;
/* the radio's line pops up above it; the answers rise from the sand one by one, like the poker mumbles */
function bubbleEl(html,cls){const b=document.createElement('div');b.className='bubble ab '+cls;
  b.innerHTML=`<span class="in" style="--bc:${pick(BC)};--tilt:${(Math.random()*8-4).toFixed(1)}deg">${html}${Math.random()<.35?'<i class="sp a">✦</i><i class="sp b">✦</i>':''}</span>`;bub.appendChild(b);return b}
function clampX(b,W){const w=b.offsetWidth,l=parseFloat(b.style.left);b.style.left=Math.max(6,Math.min(W.width-6-w,l))+'px'}
function drawLine(r){const c=cur;clearBubbles();const W=bub.getBoundingClientRect();
  /* the radio's English line sits at the top of the sky, in front of everything, so answers never cover it */
  const line=bubbleEl(c.src==='folk'?`${c.ico}<b class="lvt folkt">${esc(c.who)}</b> ${esc(c.en)} <i class="again">🔁</i>`:`📻<b class="lvt lv-${c.lv}">${LEVELS[c.lv].short}</b>${c.review?'<b class="lvt revt">ふくしゅう</b>':''}${c.sea?`<b class="lvt seat">${c.sea.ico} ${esc(c.sea.name)}</b>`:''} ${esc(c.en)} <i class="again">🔁</i>`,'line');
  line.style.left=(W.width/2-line.offsetWidth/2)+'px';line.style.top='10px';clampX(line,W);
  line.onclick=()=>say(c.lv,c.en);
  /* answers are born on the sand and float up like balloons until they press against the line */
  const lw=line.offsetWidth,lh=line.offsetHeight,lx=parseFloat(line.style.left)+lw/2,ly=10+lh/2;
  const room={w:W.width,floor:W.height*.86,fixed:[{x:lx,y:ly,r:lh/2,a:Math.max(0,lw/2-lh/2),im:0,vx:0,vy:0}]};
  shuffle(c.opts.map((o,i)=>i)).forEach((i,k)=>setTimeout(()=>{if(cur!==c)return;
    const b=bubbleEl(esc(c.opts[i]),'opt');b.dataset.o=i;b.onclick=()=>answer(c,i,b);
    const w=b.offsetWidth,h=b.offsetHeight,x=w/2+8+Math.random()*(room.w-w-16);
    addBody({el:b,w,h,x,y:room.floor-h/2,vx:Math.random()*30-15,vy:-40-Math.random()*30,born:performance.now(),room,c});SFX.pop()},350+k*520));
  /* nobody answered: the question drifts away with its bubbles */
  setTimeout(()=>drift(c),350+c.opts.length*520+RISE*1000)}
/* a radio line that went by without an answer just drifts away: nothing is counted (not weak, not a miss),
   so the radio can be listened to at your own pace (2026-11-21) */
function drift(c){if(cur!==c||c.done)return;cur=null}
/* ---------- bubble physics ----------
   each bubble is a horizontal capsule (a pill: segment of half-length a, radius r) with mass from its area.
   Buoyancy lifts it, air drag slows it, and contacts are solved with impulses (restitution + friction).
   The hit also feeds a spring that squashes the bubble along the contact normal, so it wobbles back. */
const BUOY=230,DRAG=1.7,REST=.45,FRIC=.25,SQ_K=380,SQ_C=11,SUB=3;
let bodies=[],phys=0,lastT=0;
function addBody(o){Object.assign(o,{r:o.h/2,a:Math.max(0,o.w/2-o.h/2),d:0,dv:0,nx:0,ny:1,tilt:0});o.im=1/(o.w*o.h/1000);
  o.el.style.left='0';o.el.style.top='0';bodies.push(o);place(o);if(!phys){lastT=performance.now();phys=requestAnimationFrame(step)}}
function place(o){const th=Math.atan2(o.ny,o.nx),d=Math.max(-.16,Math.min(.22,o.d));
  o.el.style.transform=`translate(${(o.x-o.w/2).toFixed(1)}px,${(o.y-o.h/2).toFixed(1)}px) rotate(${o.tilt.toFixed(2)}deg) rotate(${th}rad) scale(${(1-d).toFixed(3)},${(1+d*.8).toFixed(3)}) rotate(${-th}rad)`}
/* a hit squashes the bubble along the normal; harder hits squash more */
function squash(o,nx,ny,dv){if(!o.el||o.frozen)return;const k=Math.min(.9,dv*.0045);if(k<.02)return;
  if(Math.abs(o.d)<.03){o.nx=nx;o.ny=ny}o.dv+=k*6}
/* closest approach of two horizontal capsules */
function contact(A,B){const dx=B.x-A.x,gap=Math.abs(dx)-(A.a+B.a),cx=gap>0?Math.sign(dx)*gap:0,cy=B.y-A.y;
  let len=Math.hypot(cx,cy);const pen=A.r+B.r+3-len;if(pen<=0)return null;
  if(len<1e-3)return {nx:0,ny:-1,pen};return {nx:cx/len,ny:cy/len,pen}}
function solve(A,B){const n=contact(A,B);if(!n)return;const ia=A.frozen?0:A.im,ib=B.frozen?0:B.im,is=ia+ib;if(!is)return;
  const rvx=B.vx-A.vx,rvy=B.vy-A.vy,vn=rvx*n.nx+rvy*n.ny;
  if(vn<0){const j=-(1+REST)*vn/is;A.vx-=j*ia*n.nx;A.vy-=j*ia*n.ny;B.vx+=j*ib*n.nx;B.vy+=j*ib*n.ny;
    const tx=-n.ny,ty=n.nx,vt=rvx*tx+rvy*ty,jt=Math.max(-FRIC*j,Math.min(FRIC*j,-vt/is));A.vx-=jt*ia*tx;A.vy-=jt*ia*ty;B.vx+=jt*ib*tx;B.vy+=jt*ib*ty;
    squash(A,n.nx,n.ny,-vn*ia/is*2);squash(B,n.nx,n.ny,-vn*ib/is*2)}
  const corr=Math.max(0,n.pen-.5)*.6/is;A.x-=n.nx*corr*ia;A.y-=n.ny*corr*ia;B.x+=n.nx*corr*ib;B.y+=n.ny*corr*ib}
function walls(o){const R=o.room,L=o.a+o.r;
  if(o.x-L<6){o.x=6+L;if(o.vx<0){squash(o,1,0,-o.vx);o.vx=-o.vx*REST}}
  if(o.x+L>R.w-6){o.x=R.w-6-L;if(o.vx>0){squash(o,-1,0,o.vx);o.vx=-o.vx*REST}}
  if(o.y-o.r<4){o.y=4+o.r;if(o.vy<0){squash(o,0,1,-o.vy);o.vy=-o.vy*REST}}}
function step(now){const DT=Math.min(.05,(now-lastT)/1000);lastT=now;const dt=DT/SUB;
  for(let s=0;s<SUB;s++){
    for(const o of bodies){if(o.frozen||o.fading)continue;
      o.vy-=BUOY*dt;o.vx+=Math.sin(now/900+o.born)*10*dt;                 // buoyancy and a light breeze
      const drag=Math.exp(-DRAG*dt);o.vx*=drag;o.vy*=drag;o.x+=o.vx*dt;o.y+=o.vy*dt}
    const live=bodies.filter(o=>!o.fading);
    for(let i=0;i<live.length;i++){for(let j=i+1;j<live.length;j++)solve(live[i],live[j]);for(const f of live[i].room.fixed)solve(f,live[i])}
    live.forEach(o=>{if(!o.frozen)walls(o)})}
  for(const o of bodies){
    o.dv+=(-SQ_K*o.d-SQ_C*o.dv)*DT;o.d+=o.dv*DT;                             // squash spring
    o.tilt+=((Math.max(-9,Math.min(9,o.vx*.06)))-o.tilt)*Math.min(1,DT*5);
    if(now-o.born>RISE*1000&&!o.fading){o.fading=1;o.el.classList.add('gone')}}
  bodies=bodies.filter(o=>{if(o.fading&&now-o.born>RISE*1000+400){o.el.remove();return false}return o.el.isConnected});
  bodies.forEach(place);
  phys=bodies.length?requestAnimationFrame(step):0}
/* keep the line bubble inside the beach window when the screen size changes */
function fitBubbles(){const W=bub.getBoundingClientRect();bub.querySelectorAll('.bubble.line').forEach(b=>clampX(b,W));bodies.forEach(o=>o.room.w=W.width)}
function answer(c,i,b){if(c!==cur||c.done)return;c.done=1;const ok=c.opts[i]===c.ja,L=LEVELS[c.lv];if(c.src!=='folk')emit('answer',c,ok,performance.now()-c.t0);
  bodies.forEach(o=>{if(o.c===c){o.frozen=1;o.vx=o.vy=0}});
  bub.querySelectorAll('.opt').forEach(x=>{if(c.opts[+x.dataset.o]===c.ja)x.classList.add('right');else if(x!==b)x.classList.add('gone')});
  const rc=b.getBoundingClientRect(),cx=rc.left+rc.width/2,cy=rc.top+rc.height/2;
  /* a quick answer (within FAST_MS of the line starting) earns the level's fast reward */
  const quick=L&&L.fast&&performance.now()-c.t0<=FAST_MS,amt=c.reward||(quick?L.fast:L.reward);
  if(ok){coinBurst(cx,cy,amt,quick);FX.ring(cx,cy,'#ffd23f');FX.firework(cx,cy-10);SFX.correct()}
  else{b.classList.add('wrong');SFX.wrong()}
  if(c.src==='folk')folkDone(ok);
  setTimeout(()=>{if(cur===c){cur=null;clearBubbles()}},ok?1500:2400)}
/* coins burst out of the bubble and fly into the coin counter, ringing as each one lands */
function coinBurst(x,y,amt,quick){const tg=document.querySelector('.coin i').getBoundingClientRect(),tx=tg.left+tg.width/2,ty=tg.top+tg.height/2;
  const n=Math.min(12,Math.max(3,amt*2));let left=amt;flyCoin(x,y-18,amt,quick);
  for(let k=0;k<n;k++){const share=k===n-1?left:Math.floor(amt/n);left-=share;
    const d=document.createElement('i');d.className='cfly';document.body.appendChild(d);
    const a=Math.random()*Math.PI*2,sp=36+Math.random()*46,mx=x+Math.cos(a)*sp,my=y+Math.sin(a)*sp-24;
    const an=d.animate([{transform:`translate(${x}px,${y}px) scale(.3)`,opacity:1},{transform:`translate(${mx}px,${my}px) scale(1.15)`,opacity:1,offset:.32},{transform:`translate(${tx}px,${ty}px) scale(.6)`,opacity:.9}],
      {duration:760+k*70,easing:'cubic-bezier(.45,0,.55,1)',fill:'forwards'});
    an.onfinish=()=>{d.remove();if(share)addCoins(share);SFX.coin()}}}

/* 浜辺の 住人が ときどき 歩いてくる イベントは やめた（浜辺に 店や 人が ふえて こみあうので）。台本は game/extras/folk.js に のこしてある */
let folkNow=null,folkNext=0;const folkDone=()=>{};

/* ---------- grammar notes (game/grammar/*.js): all open from the start (no buying), read and practised here.
   ST.gram.owned is the old shop data: kept in the save as it was, but no longer used to lock anything ---------- */
const GLV=['es','jh','hs'];
const gCleared=id=>ST.gram.cleared.includes(id);
let gBack=null;   // where ← goes: home, or Mina's page when opened there
function gramList(lv='es',back){if(back!==undefined)gBack=back;
  const G=GRAMMAR[lv],clr=G.notes.filter(n=>gCleared(n.id)).length;
  show('gram',`<section class="pnl gram">
    <div class="qtop"><button class="x" id="gx" aria-label="もどる">←</button><b>📚 文法ノート</b><span></span></div>
    <div class="seg">${GLV.map(k=>`<button data-gl="${k}" class="${lv===k?'on':''}">${GRAMMAR[k].ico} ${GRAMMAR[k].name}</button>`).join('')}</div>
    <div class="rlist glist">${G.notes.map((n,i)=>{const c=gCleared(n.id);
      return `<button class="gnote ${c?'clear':''}" data-gn="${i}"><span class="gi">${c?'✅':'📘'}</span><span class="gt">${i+1}. ${esc(n.t)}</span><small>${c?'クリア':'よめるよ'}</small></button>`}).join('')}</div>
  </section>`);
  $('gx').onclick=()=>{SFX.back();(gBack||home)()};
  panel.querySelectorAll('[data-gl]').forEach(b=>b.onclick=()=>{SFX.pop();gramList(b.dataset.gl)});
  panel.querySelectorAll('[data-gn]').forEach(b=>b.onclick=()=>{SFX.flip();gramNote(lv,+b.dataset.gn)})}
/* 文法ノート: さいしょは 1行＋例文 1つ。 「もっと 知りたい ▸」で ルール → なんで？ → 気をつけて → うんちく と だんだん くわしく */
function gramNote(lv,i){const G=GRAMMAR[lv],n=G.notes[i];loadAud('gram');emit('gramView',lv,i,n);
  const D=typeof DEEP_DATA!=='undefined'?DEEP_DATA[n.id]:null,exb=(e,j)=>`<button class="gexr" data-ex="${j}"><span class="ge">🔊 ${esc(e[0])}</span><small>${esc(e[1])}</small></button>`;
  const MORE=[
    ['📌 ルール',`<ul class="grules">${n.r.map(r=>`<li>${esc(r)}</li>`).join('')}</ul>${n.ex.length>1?`<div class="gex">${n.ex.slice(1).map((e,j)=>exb(e,j+1)).join('')}</div>`:''}`],
    D&&(D.why||D.fig)?['🤔 なんで そうなるの？',`${D.why?`<p class="gwhy">${D.why}</p>`:''}${D.fig?`<div class="fz">${D.fig}</div>`:''}`]:null,
    D&&(D.vs||(D.qa&&D.qa[0]))?['⚠️ 気をつけて',`${D.vs?`<p class="gwhy">${D.vs[1]}</p>${D.vs[2]?`<div class="fz">${D.vs[2]}</div>`:''}`:''}${D.qa&&D.qa[0]?`<p class="gqa"><b>Q. ${D.qa[0][0]}</b>${D.qa[0][1]}</p>`:''}`]:null,
    D&&(D.tip||(D.qa&&D.qa.length>1))?['💡 覚え方・うんちく',`${D&&D.tip?`<p class="gwhy">${D.tip}</p>`:''}${D&&D.qa?D.qa.slice(1).map(x=>`<p class="gqa"><b>Q. ${x[0]}</b>${x[1]}</p>`).join(''):''}`]:null].filter(Boolean);
  show('gram',`<section class="pnl gram gview">
    <div class="qtop"><button class="x" id="gx" aria-label="ノートの 一覧に もどる">←</button><b>${esc(n.t)}</b><span class="qn">${G.ico}</span></div>
    <div class="gbody">
      <p class="gone">${D&&D.one?D.one:esc(n.r[0])}</p>
      <div class="gex">${exb(n.ex[0],0)}</div>
      <div id="gmore"></div>
      <button id="gmb" class="sub gmb">もっと 知りたい ▸ <small>${MORE[0][0]}</small></button>
    </div>
    <div class="row"><button id="gq">✏️ れんしゅう ${gCleared(n.id)?'（クリアずみ）':`（クリアで 🪙${G.reward}）`}</button></div>
  </section>`);
  let m=0;const bindEx=()=>{panel.querySelectorAll('[data-ex]').forEach(b=>b.onclick=()=>say('gram',n.ex[+b.dataset.ex][0]))};
  $('gmb').onclick=()=>{SFX.flip();const [h,body]=MORE[m++],d=document.createElement('div');d.className='gstep';d.innerHTML=`<h4>${h}</h4>${body}`;$('gmore').appendChild(d);bindEx();
    if(m>=MORE.length)$('gmb').remove();else $('gmb').querySelector('small').textContent=MORE[m][0];d.scrollIntoView({block:'start',behavior:'smooth'})};
  $('gx').onclick=()=>{SFX.back();gramList(lv)};
  bindEx();
  $('gq').onclick=()=>{SFX.deal();gramQuiz(lv,i)}}
function gramQuiz(lv,i){const G=GRAMMAR[lv],n=G.notes[i];let k=0,miss=0;
  const ask=()=>{const q=n.q[k],[before,after]=q[0].split('___');
    show('gram',`<section class="pnl gram quizg">
      <div class="qtop"><button class="x" id="gx" aria-label="ノートに もどる">←</button><b>✏️ ${esc(n.t)}</b><span class="qn">${k+1}/${n.q.length}</span></div>
      <p class="gsent">${esc(before)}<span class="blank" id="bl">？</span>${esc(after)}</p>
      <p class="note">${esc(q[3])}</p>
      <div class="gopts">${q[1].map((o,j)=>`<button data-go="${j}">${esc(o)}</button>`).join('')}</div>
    </section>`);
    $('gx').onclick=()=>{SFX.back();gramNote(lv,i)};
    panel.querySelectorAll('[data-go]').forEach(b=>b.onclick=()=>{const j=+b.dataset.go,ok=j===q[2];panel.querySelectorAll('[data-go]').forEach(x=>x.disabled=true);
      const right=panel.querySelector(`[data-go="${q[2]}"]`);right.classList.add('right');$('bl').textContent=q[1][q[2]];$('bl').classList.add(ok?'ok':'ng');
      emit('gram',lv,i,n,ok);if(ok)SFX.correct();else{miss++;b.classList.add('wrong');SFX.wrong()}
      const nx=()=>{k++;k<n.q.length?ask():finish()};
      /* まちがえたら 「それは 〜と 思ったからかな？」（game/study.js）を 見てから つぎへ */
      const wb=!ok&&window.STUDY?STUDY.whyBox(q[0],q[1][j],q[1][q[2]],{}):'';
      if(wb){const d=document.createElement('div');d.className='gwhyb';d.innerHTML=wb+'<div class="row"><button id="gnx">つぎへ ▶</button></div>';panel.querySelector('.quizg').appendChild(d);$('gnx').onclick=()=>{SFX.pop();nx()};d.scrollIntoView({block:'nearest',behavior:'smooth'})}
      else setTimeout(nx,ok?800:1600)})};
  const finish=()=>{const first=!miss&&!gCleared(n.id);if(!miss&&!gCleared(n.id)){ST.gram.cleared.push(n.id);save()}
    try{RECENT.add('gram',{id:n.id,ok:!miss,miss})}catch(e){}
    /* ミナ先生が この文法の 授業を すすめる（game/gram-link.js） */
    let lk=null;try{lk=window.GRAMLINK&&GRAMLINK.afterTest(lv,i,miss,()=>gramNote(lv,i))}catch(e){console.error(e)}
    show('gram',`<section class="pnl gram chest">
      <div class="box">${miss?'📝':'💯'}</div><b class="ct">${miss?`${n.q.length-miss}/${n.q.length} せいかい`:'ぜんもん せいかい！'}</b>
      <p class="note">${miss?'ルールを 見なおして もう一度 ちょうせんしよう':first?`「${esc(n.t)}」を クリア！`:'クリアずみの ノートだよ'}</p>
      ${lk?lk.html:''}
      <div class="row">${miss?'<button id="gr">もう一度</button>':''}<button id="gb" class="sub" data-back>ノートに もどる</button></div>
    </section>`);if(lk)lk.bind();
    if(!miss){SFX.done();if(first){const r=panel.getBoundingClientRect();coinBurst(r.left+r.width/2,r.top+60,G.reward)}}
    const gr=$('gr');if(gr)gr.onclick=()=>gramQuiz(lv,i);$('gb').onclick=()=>gramNote(lv,i)};
  ask()}

/* おためしは なくなった（文法は ぜんぶ ひらいている）。むかしの よびだし H.gramTry(lv,i) は ノートを ひらくだけ */
function gramTry(lv,i){gramNote(lv,i)}

/* ---------- shop ---------- */
const nowPh=()=>phaseOf(GH())[1];
const onSale=it=>!it.t||it.t.includes(nowPh());
/* "🌙 夜専用" etc. for events that only happen at some times of day */
function timeBadge(t){const k=t.join(',');return ({'night':'🌙 夜専用','sunset,night':'🌙 夕暮れ・夜専用','sunset,night,dawn':'🌙 夕暮れ〜夜明け専用','dawn,morning':'🌅 朝専用','noon':'☀️ 昼専用','morning,noon,evening':'☀️ 昼間専用','noon,evening':'☀️ 昼〜夕方専用','sunset':'🌇 夕暮れ専用','morning,noon,evening,sunset':'☀️ 朝〜夕暮れ専用','noon,evening,sunset,night':'🎪 昼〜夜専用'})[k]||t.map(x=>PH_LABEL[x]).join('・')+'専用'}
/* ---------- the shop: moved into ながれぎ雑貨店 (game/zakka.js). What the shop used to do on the beach happens here ---------- */
const goods={
  buy(it){if(it.kind==='radio'){if(ST.radios.some(r=>r.lv===it.id))return;const [x,y]=freeSpot();ST.radios.push({lv:it.id,on:true,x,y});save();drawRadios()}
    else if(it.kind==='music'){if(!ST.music.includes(it.id))ST.music.push(it.id);if(!songOk(ST.shopSong))ST.shopSong=it.id;save();if(!(MUS.on&&MUS.id===it.id))playTrack(it.id)}},
  sell(it){if(it.kind==='radio'){let idx=-1;ST.radios.forEach((r,i)=>{if(r.lv===it.id)idx=i});if(idx>=0)ST.radios.splice(idx,1);save();drawRadios()}
    else if(it.kind==='music'){if(MUS.on&&MUS.id===it.id&&!/^bgm:/.test(musWhere||''))stopMusic(true);ST.music=ST.music.filter(m=>m!==it.id);
      /* 売った 曲が お店の BGMなら、 のこっている ほかの 曲に かわる（なければ とまる） */
      const nx=()=>ST.music.find(m=>songOk(m))||null;if(ST.shopSong===it.id)ST.shopSong=nx();if(ST.shopLast===it.id)ST.shopLast=ST.shopSong||nx();save()}},
  /* an event plays on the beach (the radio keeps going while it plays) */
  event(it){radioWake();toast(`${it.ico} <b>${it.n}</b>`,2200);setTimeout(()=>{try{it.k==='show'?SC.show(it.id,it.sec):SC.play(it.id)}catch(e){}},500)}};
/* old callers (H.shop / H.gramShop) open the shop on the beach now */
function shop(tab,glv='es'){if(tab==='gram'){gramList(glv);return}if(window.ZAKKA)ZAKKA.open(tab)}
/* その場で 1曲 ながす。 お店の 中なら お店の BGMに なる。 ほかの 画面では その 画面を 出ると とまる */
function playTrack(id){if(inShop()&&songOk(id)){ST.shopSong=id;save()}
  if(!ST.sound){toast('🔇 音を オンにすると きこえるよ');return}try{startMusic(id,inShop()?36000:3600);musWhere=inShop()?'shop':screen}catch(e){}toast(`🎵 ${TRACKS[id].name}`,1800)}

/* what the treasure map (game/adventure.js) needs from here */
window.HE={radioQuiet,okSpot,afterTalk,talkBusy,goods,stopMusic:()=>stopMusic(true),books,gramFrom:(lv,back)=>gramList(lv,back||null),book:(lv,bi,onlyLeft)=>cards(lv,bi,onlyLeft),shop,gramList,isLearned,getBook,get playing(){return MUS.on?MUS.id:null},get bgmOn(){return MUS.on&&/^bgm:/.test(musWhere||'')?MUS.id:null},placeBgm:(name,o)=>{placeBgm[name]=o},musAt,shopSong,get shopSongId(){return songOk(ST.shopSong)?ST.shopSong:null},on:(n,f)=>{(hooks[n]=hooks[n]||[]).push(f)},rest:ms=>{nextAt=Math.max(nextAt,performance.now()+ms)},LV_ORDER,allWords,gramNote,gramQuiz,gramTry,gramShop:lv=>shop('gram',lv),onSale,timeBadge,panel,show,home,say,preSay,loadAud,addCoins,toast,coinBurst,flyCoin,head,esc,shuffle,allWords,playTrack,radioWake,cheerSoon:()=>{cheerAt=CHEER_EVERY},bgSoon:()=>{bgAt=bgNext},meteorSoon:g=>{metAt=0;if(g)spawnMeteor(true)},folkSoon:()=>{folkNext=0},get screen(){return screen},get stage(){return {nextIn:Math.round(nextAt-performance.now()),talking,question:!!(cur&&!cur.done),cheer:cheerOn,folk:!!folkNow}}};
save();head();setTimeout(()=>{placeRadios();save();drawRadios()},300);home();SC.update(ST.coins);
addEventListener('resize',()=>{if(cur)fitBubbles()});
})();
