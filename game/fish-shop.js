/* 🏪 釣具屋さん（12/6 第1弾。 ユーザー「釣具屋さんを たてて」）と 📖 魚図鑑
   - 浜辺の 岩場の 右、 リクと しおかぜ食堂の あいだ（x .265・浜の 線の 上）。 game.js sandSpots() にも 同じ 箱。 位置を かえたら いっしょに
   - 店主は 浜辺の ゲンじい（82さいの 釣りびと。 gift-data/cg-data/kaiwa-story と 同じ 人。 🎁あげる も ここから）。 かんたんな 英語の ひとこと。 絵は あとで Gemini の ドット絵に
   - メニュー: えさを 買う（1パック 5回）・魚を 売る・ことばの むずかしさ（おまかせ/小/中/高/ハイ）・📖図鑑
   - 図鑑: 英語の せつめい（タップで 和訳）・つれる 場所/時間/季節・好きな えさ（つったら わかる）・最大サイズ・魚拓の 英文 */
(()=>{
const {S:ST,sfx:SFX}=BEACH;
const H=HE,esc=H.esc,$=id=>document.getElementById(id),pickL=a=>a[Math.random()*a.length|0];
const sf=k=>{try{SFX[k]&&SFX[k]()}catch(e){}};
const ML=(k,v)=>{try{return MINA.line(k,v||{})}catch(e){return ['smile','']}};
const minaBox=(k,v)=>{const [ex,tx]=ML(k,v);return tx?`<div class="kmina"><span class="lface">${MINA.face('m',ex)}</span><p>${tx}</p></div>`:''};
const sv=()=>{try{save()}catch(e){}};
const F=()=>window.FISH;
const LVN={auto:'おまかせ',es:'小学生',jh:'中学生',hs:'高校生',adv:'ハイレベル'};
const MON=m=>m.length>=12?'1年中':m.length>=6?`${m[0]}〜${m[m.length-1]}月`:m.map(x=>x+'月').join('・');

/* ゲンじいの 顔（かんたんな SVG。 あとで ドット絵に） */
const GEN=window.GEN_SVG=`<svg viewBox="0 0 40 40" aria-hidden="true"><circle cx="20" cy="21" r="14" fill="#e9b98f"/><path d="M6 17 Q20 2 34 17 L34 14 Q20 -2 6 14Z" fill="#2f5d8a"/><rect x="4" y="15" width="32" height="4" rx="2" fill="#24496d"/>
 <path d="M8 24 Q20 42 32 24 Q30 34 20 36 Q10 34 8 24Z" fill="#eee"/><ellipse cx="14.5" cy="22" rx="1.6" ry="1.8" fill="#333"/><ellipse cx="25.5" cy="22" rx="1.6" ry="1.8" fill="#333"/>
 <path d="M11 19.4 h6 M23 19.4 h6" stroke="#ddd" stroke-width="1.6" stroke-linecap="round"/><path d="M16 29 Q20 31.5 24 29" stroke="#a86" stroke-width="1.3" fill="none"/><circle cx="20" cy="26" r="1.6" fill="#d9967a"/></svg>`;
const GEN_HI=[
 ["Morning! The fish are hungry today.","おはよう！ きょうは 魚が はらぺこだぞ。",'m'],
 ["Hey there! Looking for bait?","よう！ えさを さがしてるのかい？"],
 ["Good luck out there!","がんばってこいよ！"],
 ["Big shadow, big fight. Take it easy.","大きな 影は 大きな ファイト。 あせるなよ。"],
 ["Nice weather for fishing, huh?","つり日和だな。"],
 ["Evening! Squid like the night.","こんばんは！ いかは 夜が すきなんだ。",'n'],
 ["Rainy days bring the big ones.","雨の 日は 大物が 来るぞ。",'r'],
 ["Every fish has a story.","どの 魚にも 物語が あるんだよ。"],
 ["Want to sell your catch?","つった 魚、 売っていくかい？"]];
function hi(){const n=F().night(),rn=(()=>{try{return typeof rainKind==='function'&&rainKind()>0}catch(e){return false}})();
  const L=GEN_HI.filter(x=>!x[2]||(x[2]==='n'&&n)||(x[2]==='m'&&!n)||(x[2]==='r'&&rn));return pickL(L)}
const genBox=(en,ja)=>`<div class="gnbox"><span class="gnface"><img src="assets/fishshop/gen.png" alt="ゲンじい" onerror="this.parentNode.innerHTML=GEN_SVG"></span><p><span class="en">${esc(en)}</span><small>${esc(ja)}</small></p></div>`;
function pay(n){if(ST.coins<n){H.toast('🪙 コインが たりないよ');sf('wrong');return false}ST.coins-=n;sv();H.head();try{SFX.buy()}catch(e){sf('tap')}return true}

let back=null;
function open(bk){back=bk||back||(()=>H.home());const r=F().rec(),[en,ja]=hi(),L=F().rawList();
  const sell=L.filter(x=>x.p>0).reduce((a,x)=>a+x.p*x.n,0);
  H.show('fshop',`<section class="pnl fsp">
    <div class="qtop"><button class="x" id="fspx" aria-label="もどる">←</button><b>🏪 ゲンじいの 釣具屋</b>${window.GIFT?GIFT.btn('gen','fspgv'):'<span class="qn"></span>'}</div>
    ${genBox(en,ja)}
    <div class="fspmenu">
      <button id="fspbait" class="big">🪱 えさを 買う</button>
      <button id="fspsell" ${L.length?'':'disabled'}>🪣 魚を 売る${sell?` <small>🪙${sell}</small>`:''}</button>
      <button id="fsplv">🎚️ ことばの むずかしさ <small>${LVN[r.lv]||'おまかせ'}</small></button>
      ${window.FTAIKAI?FTAIKAI.btn():''}
      ${window.FQUEST?FQUEST.btn():''}
      ${window.FTANK?FTANK.btn():''}
      <button id="fspzk">📖 魚図鑑 <small>${Object.keys(r.got).length}/${F().LIST.length}</small></button>
      <button id="fspgo" class="big">🎣 つりへ</button></div>
    ${minaBox(!r.shopSeen?'fp_first':'fp_open',{})}
    <button id="fspbk" class="sub">🏖️ 浜辺へ もどる</button></section>`);
  if(!r.shopSeen){r.shopSeen=1;sv()}
  if(window.GIFT)GIFT.bindBtn('gen','fspgv',()=>open());
  $('fspx').onclick=$('fspbk').onclick=()=>{sf('back');H.home()};
  $('fspbait').onclick=()=>{sf('tap');baits()};
  $('fspsell').onclick=()=>{if(!L.length)return;sf('tap');sellFish()};
  $('fsplv').onclick=()=>{sf('tap');level()};
  $('fspzk').onclick=()=>{sf('tap');zukan(()=>open())};
  if(window.FQUEST)FQUEST.bind(()=>open());
  if(window.FTAIKAI)FTAIKAI.bind();
  if(window.FTANK)FTANK.bind(()=>open());
  $('fspgo').onclick=()=>{sf('tap');F().open(()=>H.home())}}
function baits(msg){const B=F().BAIT;
  H.show('fshop',`<section class="pnl fsp">
    <div class="qtop"><button class="x" id="fspx" aria-label="もどる">←</button><b>🪱 えさ</b><span class="qn">🪙${ST.coins}</span></div>
    ${msg||genBox('Pick your bait. Each one brings different words.','えさを えらびな。 えさごとに 出る ことばが ちがうぞ。')}
    <div class="fsplist">${FISH_BAITS.map(b=>`<div class="fspit"><span class="fspi">${b.ico}</span><span class="fspn"><b>${esc(b.ja)} <small class="en">${esc(b.en)}</small></b><small>${esc(b.g)}の ことば・${b.n}回 ぶん${b.free?`（毎日 ${b.free}回 むりょう）`:''}</small><small>もっている: ${F().baitN(b.id)}</small></span>
      <button class="fspbuy" data-b="${b.id}" data-notap>🪙${b.p}</button></div>`).join('')}</div>
    <button id="fspbk" class="sub" data-back>もどる</button></section>`);
  $('fspx').onclick=$('fspbk').onclick=()=>{sf('back');open()};
  H.panel.querySelectorAll('.fspbuy').forEach(x=>x.onclick=()=>{const b=B[x.dataset.b];if(!pay(b.p))return;F().addBait(b.id,b.n);
    try{RECENT.add('fshopBuy',{id:b.id,ja:b.ja})}catch(e){}
    baits(genBox(pickL([["Thanks! Good luck!","まいど！ がんばれよ！"],["Here you go.","はいよ。"],["Nice choice!","いい えらびだ！"]])[0],`${b.ja}を ${b.n}回 ぶん。 `+pickL(['まいど！','はいよ！','いい えらびだ！'])))})}
function sellFish(){const L=F().rawList().filter(x=>x.p>0);
  if(!L.length)return open();
  H.show('fshop',`<section class="pnl fsp">
    <div class="qtop"><button class="x" id="fspx" aria-label="もどる">←</button><b>🪣 魚を 売る</b><span class="qn">🪙${ST.coins}</span></div>
    ${genBox("Let me see your catch.","どれ、 見せてみな。")}
    <div class="fsplist">${L.map(x=>`<div class="fspit"><span class="fspi">${F().pic(x)}</span><span class="fspn"><b>${esc(x.ja)} <small>×${x.n}</small></b><small class="en">${esc(x.en)}</small></span>
      <button class="fspsl" data-id="${x.id}" data-notap>🪙${x.p}</button></div>`).join('')}</div>
    <button id="fspall" class="big">ぜんぶ 売る 🪙${L.reduce((a,x)=>a+x.p*x.n,0)}</button>
    <p class="note">焼いて 食べたい 魚は のこしておこう</p>
    <button id="fspbk" class="sub" data-back>もどる</button></section>`);
  $('fspx').onclick=$('fspbk').onclick=()=>{sf('back');open()};
  const sell=(id,all)=>{const x=F().info(id);let n=0;while(F().takeRaw(id)){n++;if(!all)break}if(!n)return 0;H.addCoins(x.p*n);return x.p*n};
  H.panel.querySelectorAll('.fspsl').forEach(b=>b.onclick=()=>{const g=sell(b.dataset.id);if(g)sf('coinIn');sellFish()});
  $('fspall').onclick=()=>{let g=0;L.forEach(x=>g+=sell(x.id,true));if(g){sf('coinIn');H.toast(`🪙 ${g}まい！`)}open()}}
function level(){const r=F().rec(),now=F().baseLv(),acc=F().accNow();
  H.show('fshop',`<section class="pnl fsp">
    <div class="qtop"><button class="x" id="fspx" aria-label="もどる">←</button><b>🎚️ ことばの むずかしさ</b><span class="qn"></span></div>
    <p class="note">ふだんは <b>おまかせ</b> が おすすめ。 ミナ先生が 見ている いまの 力から はじめて、 つりで よく 正解すると 少し むずかしく、 まちがいが 多いと 少し やさしく なるよ</p>
    <div class="fsplv">${Object.keys(LVN).map(k=>`<button class="${r.lv===k?'on':''}" data-lv="${k}">${LVN[k]}${k==='auto'?` <small>（いま ${LVN[now]}）</small>`:''}</button>`).join('')}</div>
    <details class="mfold"><summary>くわしく</summary><p class="note">つりの さいきんの 正解: ${acc==null?'まだ 少ない':Math.round(acc*100)+'%'}</p></details>
    <button id="fspbk" class="sub" data-back>もどる</button></section>`);
  $('fspx').onclick=$('fspbk').onclick=()=>{sf('back');open()};
  H.panel.querySelectorAll('.fsplv button').forEach(b=>b.onclick=()=>{sf('tap');r.lv=b.dataset.lv;sv();level()})}

/* ================================================================ 📖 魚図鑑 */
let zback=null;
function zukan(bk){zback=bk||zback||(()=>H.home());const r=F().rec(),L=F().LIST,got=Object.keys(r.got).length;
  const ms=[10,20,30,40,50,60,70,80,90,100,125,150,175,200,250,300,350,400,450,500,550,600].filter(n=>got>=n&&!(r.zm||{})[n]);let mk=null;if(ms.length){r.zm=r.zm||{};ms.forEach(n=>r.zm[n]=1);mk='fz_'+ms[ms.length-1];sv()}
  H.show('fzk',`<section class="pnl fzp">
    <div class="qtop"><button class="x" id="fzx" aria-label="もどる">←</button><b>📖 魚図鑑</b><span class="qn">${got}/${L.length}</span></div>
    ${(()=>{const mo=F().month(),S=L.filter(x=>x.mo&&(x.mo.length<=4||x.ev)&&x.mo.includes(mo)&&!x.junk);return S.length?`<h4 class="fzh">📅 ${mo}月の 季節の 生きもの</h4><div class="fzgrid">${S.map(x=>cell(x,r)).join('')}</div>`:''})()}
    ${FISH_SPOTS.map(s=>`<h4 class="fzh">${s.ico} ${esc(s.ja)}</h4><div class="fzgrid">${L.filter(x=>x.sp[0]===s.id&&!x.junk&&x.c!=='x').map(x=>cell(x,r)).join('')}</div>`).join('')}
    <h4 class="fzh">👑 ヌシ</h4><div class="fzgrid">${L.filter(x=>x.c==='x').map(x=>cell(x,r)).join('')}</div>
    <h4 class="fzh">💎 お宝</h4><div class="fzgrid">${L.filter(x=>x.gold).map(x=>cell(x,r)).join('')}</div>
    <h4 class="fzh">🗑️ ハズレ</h4><div class="fzgrid">${L.filter(x=>x.junk&&!x.gold).map(x=>cell(x,r)).join('')}</div>
    ${minaBox(mk||(got?'fz_open':'fz_none'),{n:got})}
    <button id="fzbk" class="sub" data-back>もどる</button></section>`);
  $('fzx').onclick=$('fzbk').onclick=()=>{sf('back');(zback||(()=>H.home()))()};
  H.panel.querySelectorAll('.fzc').forEach(b=>b.onclick=()=>{sf('tap');detail(b.dataset.id)})}
const cell=(x,r)=>r.got[x.id]?`<button class="fzc got ${x.r>=4?'rare':''}" data-id="${x.id}"><span>${F().pic(x)}</span><small class="en">${esc(x.en)}</small></button>`
  :`<button class="fzc" data-id="${x.id}"><span>？</span><small>${'★'.repeat(x.r)}</small></button>`;
function detail(id){const x=F().info(id),r=F().rec(),got=r.got[id],tk=r.tk[id];
  const when=x.c==='x'?['👑 '+x.hint]:[x.t==='n'?'🌙 夜に 多い':x.t==='d'?'☀️ 昼に 多い':'🕒 いつでも',x.mo?(x.ev?'🎉 季節イベント ':'')+'📅 '+MON(x.mo)+(x.mo.includes(F().month())?'（いまが 季節！）':''):'📅 1年中',x.rain?'🌧️ 雨の日に 多い':''].filter(Boolean);
  const where=x.sp.map(s=>F().SPOT[s].ico+' '+F().SPOT[s].ja).join('・');
  const bt=x.bt&&F().BAIT[x.bt];
  H.show('fzk',`<section class="pnl fzp">
    <div class="qtop"><button class="x" id="fzx" aria-label="もどる">←</button><b>📖 ${got?esc(x.ja):'？？？'}</b><span class="qn">${'★'.repeat(x.r)}</span></div>
    <p class="fzbig ${got?'':'unk'}">${got?F().pic(x):'？'}</p>
    ${got?`<p class="fzname"><button class="fzsay en" data-notap>${esc(x.en)} 🔊</button><small>${esc(x.ja)}</small></p>`:`<p class="note">まだ 見たことが ない 生きもの</p>`}
    <div class="fzinfo"><span>📍 ${where}</span>${when.map(w=>`<span>${w}</span>`).join('')}${got&&bt?`<span>${bt.ico} ${esc(bt.ja)}が すき</span>`:''}</div>
    ${got?`<div class="fzbox fzd"><b>📖 英語の せつめい</b><p class="en">${esc(x.d)}</p><p class="fzdj" hidden>${esc(x.dj)}</p><small class="fztap">タップで 和訳</small></div>`:''}
    ${got&&!x.junk?`<div class="fzbox"><b>🖼️ 魚拓</b>${tk?`<p class="en">"I caught ${/^[aeiou]/.test(x.en)?'an':'a'} ${tk.cm} cm ${esc(x.en)} at ${esc(F().SPOT[tk.sp].en)}!"</p><small>${esc(tk.d)}・${esc(F().SPOT[tk.sp].ja)}・📏 ${tk.cm} cm・つった数 ${r.cnt[id]||1}</small>`:'<small>まだ ない</small>'}</div>`:''}
    ${got&&r.mioc&&r.mioc.c[id]?`<p class="note fzmio">🎣 ミオも ${r.mioc.c[id]}回 つった</p>`:''}
    ${got&&x.m?minaBox('fz_note',{m:x.m}):''}
    <button id="fzbk" class="sub" data-back>図鑑へ もどる</button></section>`);
  $('fzx').onclick=$('fzbk').onclick=()=>{sf('back');zukan()};
  const sb=H.panel.querySelector('.fzsay');if(sb)sb.onclick=()=>{try{H.say('es',x.en)}catch(e){}};
  const d=H.panel.querySelector('.fzd');if(d)d.onclick=e=>{if(e.target.closest('.en')&&window.getSelection&&String(getSelection()).length)return;const j=d.querySelector('.fzdj');j.hidden=!j.hidden;d.querySelector('.fztap').hidden=!j.hidden}}

/* ================================================================ 浜辺の お店の 絵 */
const HUT=`<svg viewBox="0 0 64 60" aria-hidden="true">
  <ellipse cx="32" cy="57.4" rx="30" ry="2.6" fill="rgba(0,0,0,.26)"/>
  <rect x="7" y="22" width="44" height="34" fill="#9a6a44" stroke="#4e3220" stroke-width="1"/>
  <g stroke="#6e4a2e" stroke-width=".7"><path d="M7 29h44M7 36h44M7 43h44M7 50h44"/></g>
  <rect x="12" y="31" width="13" height="11" fill="var(--win,#3d4a6b)" stroke="#4e3220" stroke-width="1"/><path d="M18.5 31v11M12 36.5h13" stroke="#4e3220" stroke-width=".8"/>
  <rect x="31" y="34" width="12" height="22" fill="#5a3a24" stroke="#3a2414" stroke-width="1"/><circle cx="40.5" cy="45" r=".9" fill="#e6c36a"/>
  <path d="M3 22 L55 22 L51 13 L7 13Z" fill="#fff"/><g fill="#3b7fc4"><path d="M7 13h6.5l-1.3 9H3.6Z"/><path d="M20 13h6.5l-.4 9h-7.3Z"/><path d="M33 13h6.5l.6 9h-7.3Z"/><path d="M46 13h5l3 9h-7.6Z"/></g>
  <path d="M3 22 q3.25 3 6.5 0 q3.25 3 6.5 0 q3.25 3 6.5 0 q3.25 3 6.5 0 q3.25 3 6.5 0 q3.25 3 6.5 0 q3.25 3 6.5 0 q3.25 3 6.5 0" fill="#fff" stroke="#3b7fc4" stroke-width=".6"/>
  <rect x="15" y="2" width="30" height="10" rx="2" fill="#f3e2b8" stroke="#6e4a2e" stroke-width="1"/>
  <path d="M21 7 q5 -4 10 0 q-5 4 -10 0Z M31 7 l4 -3 v6Z" fill="#3b7fc4"/><circle cx="23.5" cy="6.4" r=".7" fill="#fff"/>
  <path d="M38 5 v4 M40 4 v6" stroke="#c0503a" stroke-width="1.2"/>
  <g stroke-linecap="round"><path d="M54 56 L60 20" stroke="#6b4a2a" stroke-width="1.4"/><path d="M57 56 L63 26" stroke="#2f5d8a" stroke-width="1.2"/><path d="M60 20 q2 10 -1 18" stroke="#ddd" stroke-width=".4" fill="none"/></g>
  <rect x="51" y="49" width="7" height="7" rx="1" fill="#4a7fa8" stroke="#2c4e6a" stroke-width=".8"/>
  <circle cx="5" cy="52" r="3.2" fill="#e0543c" stroke="#8a2a1c" stroke-width=".7"/><path d="M1.8 52h6.4" stroke="#fff" stroke-width="1"/></svg>`;
const GLOW=`<svg viewBox="0 0 64 60" aria-hidden="true"><defs><radialGradient id="fspgl"><stop offset="0" stop-color="#ffd27a" stop-opacity=".7"/><stop offset="1" stop-color="#ffd27a" stop-opacity="0"/></radialGradient></defs>
  <ellipse cx="18.5" cy="37" rx="15" ry="11" fill="url(#fspgl)"/><rect x="12" y="31" width="13" height="11" fill="#ffd98a" opacity=".55"/></svg>`;
function hut(){let b=$('fspHut');const w=$('window');if(!w)return;
  if(!b){b=document.createElement('button');b.id='fspHut';b.setAttribute('aria-label','釣具屋');b.innerHTML=`<span class="fspBody">${HUT}</span><span class="fspGlow">${GLOW}</span>`;w.appendChild(b);
    b.onclick=e=>{e.stopPropagation();if(H.screen!=='home')return;try{SFX.shop?SFX.shop():sf('open')}catch(e){}open(()=>H.home())}}
  /* 12/6 Gemini の 外の 絵（assets/fishshop/day・night.png 256x261）。 読めたら 入れかえ・夜は 灯りの 絵を 重ねる */
  if(!b.dataset.art){b.dataset.art='1';const im=new Image();im.onload=()=>{b.classList.add('art');b.innerHTML='<span class="fspBody"><img src="assets/fishshop/day.png" alt=""></span><span class="fspGlow"><img src="assets/fishshop/night.png" alt=""></span>'};im.src='assets/fishshop/day.png'}
  let d;try{d=SCENE.dbg()}catch(e){return}
  /* リク(.11)と しおかぜ食堂(.4)の あいだ。 game.js sandSpots() にも 同じ 箱（はば 50k・高さ 50k*224/256） */
  const k=d.k,wd=Math.round(54*k);b.style.width=wd+'px';
  /* 12/6 新しい 絵 256x261（水色の 板壁・赤い 屋根・木の 魚の 看板）。 足もとは 前と 同じ 線 */
  b.style.left=Math.round(d.WW*.265-wd/2)+'px';b.style.top=Math.round(d.shore-d.WT+36*k-wd*261/256)+'px';
  const dk=Math.max(0,Math.min(1,d.dark||0));b.style.setProperty('--dk',dk.toFixed(2));
  b.classList.toggle('off',H.screen!=='home')}
setTimeout(hut,660);addEventListener('resize',()=>setTimeout(hut,200));setInterval(hut,2500);
H.on&&H.on('home',()=>setTimeout(hut,75));

/* ================================================================ ミナ先生 */
Object.assign(MINA_LINES,{
 fp_first:[['happy','岩場の そばに 釣具屋さんが できたよ！ 店主は ゲンじい！ 82さいの 釣りの 名人で、 ときどき 英語で 話しかけて くれるの'],['point','えさで 出る ことばの ジャンルが かわるよ。 オキアミは 食べもの、 ミノーは 動き（動詞）だよ']],
 fp_open:[['smile','bait は 「えさ」。 「What bait do you use?」＝ どの えさを 使ってる？'],['think','tackle は 「釣り道具」。 tackle shop で 釣具屋さん だよ'],['point','つった 魚は 売っても いいし、 たき火で 焼いても いいよ']],
 fz_none:[['smile','まだ からっぽの 図鑑。 1ぴき めは 何かな？']],
 fz_open:[['smile','{n}しゅるい 見つけたね。 名前を タップすると 英語の 音が 聞けるよ'],['point','？の 魚も 場所や 季節の ヒントは 見られるよ'],['happy','いちばん 上は 今月の 季節の 生きもの。 「in season」＝ 季節の・しゅんの って 意味だよ'],['think','英語の せつめいは タップで 和訳。 まずは 英語だけで 読んでみてね']],
 fz_10:[['wow','10しゅるい！ 魚の 英語の 名前、 もう 10こも 知ってるんだね']],
 fz_20:[['happy','20しゅるい！ 季節や 時間を かえると まだまだ いるよ']],
 fz_30:[['wow','30しゅるい！ ほとんど 名人だね。 光る 影の 魚も さがしてみて']],
 fz_40:[['happy','40しゅるい…！ 図鑑 名人！ 「You\'re a master angler!」＝ つりの 名人だね']],
 fz_50:[['wow','50しゅるい！ 砂浜と 河口の 魚も ふえてきたね']],
 fz_60:[['happy','60しゅるい！ ここまで 来たら ぜんぶ 見たく なるね。 季節を かえて さがしてみて']],
 fz_70:[['wow','70しゅるい…！ のこりは めずらしい 子ばかり。 ✨きらきらの えさも ためしてみて']],
 fz_80:[['wow','80しゅるい！ 沖や 入り江の 魚も ふえたね']],
 fz_90:[['happy','90しゅるい…！ のこりは まぼろしの 子たち。 季節と 時間を ていねいに さがそう']],
 fz_100:[['wow','100しゅるい！！ 「You\'re a legend!」＝ 伝説の 釣り人だね！']],
 fz_125:[['happy','125しゅるい！ 渓流も 深海も 回ってるね。 「well-traveled」＝ いろんな 所を 旅した 人']],
 fz_150:[['wow','150しゅるい！ 「a walking encyclopedia」＝ 歩く 百科事典だよ！']],
 fz_175:[['wow','175しゅるい…！ 「almost there」＝ あと 少し…って 言いたいけど、 海は まだまだ 広いよ']],
 fz_200:[['wow','200しゅるい！ 「two hundred」。 hundred は「100」だよ']],
 fz_250:[['wow','250しゅるい！ 図鑑が ずっしり 重いね。 heavy は「重い」']],
 fz_300:[['wow','300しゅるい…！ 「You are a fish master!」 もう 名人だね']],
 fz_350:[['love','350しゅるい！ ゲンじいも びっくりしてたよ。 「amazing」＝ すごい！']],
 fz_400:[['love','400しゅるい いじょう！ 「I am proud of you.」＝ ほこりに 思うよ']],
 fz_450:[['wow','450しゅるい！ 浜辺の 博士だね。 「expert」＝ 名人']],
 fz_500:[['love','500しゅるい！ すごすぎる…。 「unbelievable」＝ 信じられない！']],
 fz_550:[['happy','550しゅるい！ 図鑑が ずっしり 重く なったね。 「heavy」＝ 重い']],
 fz_600:[['love','600しゅるい いじょう！ ほとんど ぜんぶ だよ。 「You did it!」＝ やりとげたね！']],
 fz_note:[['smile','{m}']]});
if(window.MINA_SENSE&&MINA_SENSE._rules)MINA_SENSE._rules.push(
 ['x_fshopNew',2,()=>{const r=F()&&F().rec();return r&&!r.shopSeen&&(r.n||0)>=1?{}:null},()=>['🏪 釣具屋へ',()=>open(()=>H.home())]]);
Object.assign(MINA_LINES,{x_fshopNew:[['happy','岩場の そばに 釣具屋さんが できたよ。 いろんな えさが 買えるの'],['point','釣具屋さんで えさを 買うと、 つりで 出る ことばの ジャンルが かわるよ']]});

window.FSHOP={open,zukan,detail};
})();
