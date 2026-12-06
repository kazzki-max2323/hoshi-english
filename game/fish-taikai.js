/* 🏆 浜辺の 釣り大会（12/6 釣り 第4弾）
   - 浜辺の 日が 3の 倍数の 日に 1回。 釣具屋の メニューから。 えさは 大会の サービス（へらない）
   - 5回 なげて、 つれた 魚の 長さ（cm）の 合計で きそう。 にげても ごみでも 0cm で 1回へる だけ
   - あいては リク・ミオ・マルコ・ノラ。 負けなし: 何位でも 賞品（1位 🪙800〜 参加賞 🪙200）＋ いちばん 大きな 魚の 賞
   - 司会は ゲンじい（英語＋和訳）。 fishing.js の cast/land/escape/after/open から FTAIKAI を よぶ */
(()=>{
const {S:ST,sfx:SFX}=BEACH;
const H=HE,esc=H.esc,$=id=>document.getElementById(id),pickL=a=>a[Math.random()*a.length|0];
const sf=k=>{try{SFX[k]&&SFX[k]()}catch(e){}};
const ML=(k,v)=>{try{return MINA.line(k,v||{})}catch(e){return ['smile','']}};
const minaBox=(k,v)=>{const [ex,tx]=ML(k,v);return tx?`<div class="kmina"><span class="lface">${MINA.face('m',ex)}</span><p>${tx}</p></div>`:''};
const sv=()=>{try{save()}catch(e){}};
const F=()=>window.FISH;
const gday=()=>ST.gday||0;
const CASTS=5,EVERY=3;
const RIVALS=[{id:'riku',ico:'🧒',ja:'リク',en:'Riku',lo:40,hi:120},{id:'mio',ico:'👩',ja:'ミオ',en:'Mio',lo:60,hi:150},{id:'marco',ico:'👨‍🍳',ja:'マルコさん',en:'Marco',lo:70,hi:170},{id:'nora',ico:'👩‍🦳',ja:'ノラさん',en:'Nora',lo:50,hi:160}];
const PRIZE=[800,500,350,250,200];
const rec=()=>{const r=F().rec();if(!r.tai)r.tai={n:0,win:0,best:0,day:-1};return r.tai};
const isDay=()=>gday()%EVERY===0;
const daysTo=()=>{const m=gday()%EVERY;return m===0?0:EVERY-m};
const canJoin=()=>isDay()&&rec().day!==gday();
const genBox=(en,ja)=>`<div class="gnbox"><span class="gnface"><img src="assets/fishshop/gen.png" alt="ゲンじい" onerror="this.parentNode.innerHTML=GEN_SVG"></span><p><span class="en">${esc(en)}</span><small>${esc(ja)}</small></p></div>`;

let T=null;   /* 大会中: {spot, left, list:[[id,cm]], day} */
const active=()=>T&&T.day===gday()?T:null;
function start(spot){const t=rec();t.day=gday();t.n++;sv();T={spot,left:CASTS,list:[],day:gday()};const r=F().rec();r.spot=spot;sv();
  try{RECENT.add('taikai',{spot})}catch(e){}F().open(()=>FSHOP.open())}
function use(){if(!active())return false;T.left--;return true}
function add(x,cm){if(!active())return;T.list.push([x?x.id:null,x&&!x.junk?cm:0])}
const total=()=>T?T.list.reduce((a,c)=>a+c[1],0):0;
const banner=()=>active()?`<p class="ftk">🏆 釣り大会 <b>のこり ${T.left}回</b> ・ 合計 <b>${total()}cm</b></p>`:'';

/* 釣具屋の ボタン */
const btn=()=>canJoin()?`<button id="fspt" class="big ftkb">🏆 釣り大会に 出る <small>きょうは 大会の日！</small></button>`:
  `<button id="fspt" ${isDay()?'':'disabled'}>🏆 釣り大会 <small>${isDay()?'きょうは 出たよ':`つぎは ${daysTo()}日 あと`}</small></button>`;
function bind(){const b=$('fspt');if(b)b.onclick=()=>{if(!canJoin())return;sf('tap');entry()}}

function entry(){const S=FISH_SPOTS.filter(s=>!s.boat&&(!s.need||(F().rec().n||0)>=s.need));
  H.show('fshop',`<section class="pnl fsp">
    <div class="qtop"><button class="x" id="ftx" aria-label="もどる">←</button><b>🏆 浜辺の 釣り大会</b><span class="qn"></span></div>
    ${genBox("Welcome to the Beach Fishing Contest! Five casts. The longest total wins!","浜辺の 釣り大会へ ようこそ！ なげるのは 5回。 長さの 合計が いちばんの 人が 優勝だ！")}
    <p class="note">えさは 大会の サービス（へらないよ）。 あいては 🧒リク・👩ミオ・👨‍🍳マルコさん・👩‍🦳ノラさん。 何位でも 賞品が あるよ</p>
    <p class="note">どこで つる？</p>
    <div class="fsplv">${S.map(s=>`<button data-sp="${s.id}">${s.ico} ${esc(s.ja)}</button>`).join('')}</div>
    ${minaBox('tk_entry',{})}
    <button id="ftbk" class="sub" data-back>もどる</button></section>`);
  $('ftx').onclick=$('ftbk').onclick=()=>{sf('back');FSHOP.open()};
  H.panel.querySelectorAll('[data-sp]').forEach(b=>b.onclick=()=>{sf('open');start(b.dataset.sp)})}

function result(){if(!T)return F().open();const me=total(),big=T.list.reduce((a,c)=>c[1]>a[1]?c:a,[null,0]);
  const riv=RIVALS.map(v=>({...v,cm:Math.round(v.lo+Math.random()*(v.hi-v.lo)),big:0})).map(v=>({...v,big:Math.round(v.cm*(.35+Math.random()*.3))}));
  const all=[{id:'me',ico:'🙋',ja:'あなた',en:'You',cm:me,big:big[1]},...riv].sort((a,b)=>b.cm-a.cm||(a.id==='me'?-1:1));
  const rank=all.findIndex(v=>v.id==='me')+1,prize=PRIZE[rank-1],bigWin=big[1]>0&&riv.every(v=>v.big<big[1]);
  const t=rec();if(rank===1)t.win++;if(me>t.best)t.best=me;T=null;sv();
  H.addCoins(prize+(bigWin?200:0));sf(rank===1?'done':'coinIn');try{if(rank===1&&SFX.fanfare)SFX.fanfare(2)}catch(e){}
  const bx=big[0]&&F().info(big[0]);
  const ANN=rank===1?["And the winner is... you! Congratulations!","優勝は… きみだ！ おめでとう！"]:rank===2?["Second place! So close! Great job!","2位！ おしかった！ よくやった！"]:rank===3?["Third place! Nice fishing!","3位！ いい つりだったぞ！"]:["Thanks for joining! You did your best!","参加 ありがとう！ よく がんばったな！"];
  H.show('fish',`<section class="pnl fshp ftkr">
    <div class="qtop"><button class="x" id="ftx" aria-label="もどる">←</button><b>🏆 けっか 発表</b><span class="qn"></span></div>
    ${genBox(ANN[0],ANN[1])}
    <ol class="ftkrank">${all.map((v,i)=>`<li class="${v.id==='me'?'me':''}"><span>${['🥇','🥈','🥉','4','5'][i]}</span><b>${v.ico} ${esc(v.ja)}</b><i>${v.cm}cm</i></li>`).join('')}</ol>
    <p class="zkres">🎁 ${rank}位の 賞品 🪙${prize}${bigWin&&bx?`<br>🐟 いちばん 大きな 魚の 賞（${esc(bx.ja)} ${big[1]}cm）🪙200`:''}</p>
    ${minaBox(rank===1?'tk_win':rank<=3?'tk_good':'tk_join',{n:rank})}
    <button id="ftbk" class="big">🏪 釣具屋へ</button></section>`);
  $('ftx').onclick=$('ftbk').onclick=()=>{sf('back');FSHOP.open()}}

Object.assign(MINA_LINES,{
 tk_entry:[['happy','大会だ！ 5回で 長さの 合計を きそうの。 大きな 影を ねらうと いいかもね'],['point','contest は「大会・コンテスト」。 longest は long の いちばん 形だよ']],
 tk_win:[['wow','優勝！！ 「Congratulations!」は おめでとう。 さいごの s を わすれずに！'],['happy','1位だ〜！ the winner は「勝った 人」。 win（勝つ）＋ er だよ']],
 tk_good:[['happy','{n}位！ すごいよ。 「So close!」は「おしい！」って いみ'],['smile','{n}位、 りっぱ！ place は 順位の ことも いうの。 first place, second place…']],
 tk_join:[['smile','たのしかったね！ 「You did your best!」＝ ベストを つくしたね'],['point','大会は 3日に 1回。 つぎは 大物を ねらおう！']]});
if(window.MINA_SENSE&&MINA_SENSE._rules)MINA_SENSE._rules.push(
 ['x_taikai',2,()=>{const r=F()&&F().rec();return r&&(r.n||0)>=5&&canJoin()?{}:null},()=>['🏆 釣具屋へ',()=>FSHOP.open(()=>H.home())]]);
Object.assign(MINA_LINES,{x_taikai:[['happy','きょうは 浜辺の 釣り大会の 日だって！ 釣具屋さんで 出られるよ'],['point','釣り大会は 負けても 賞品が もらえるの。 気楽に 出てみよう']]});

window.FTAIKAI={active,use,add,banner,btn,bind,result,canJoin,CASTS};
})();
