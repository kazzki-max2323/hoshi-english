/* 🍙 おなか の つづき（12/5 ユーザー「おなかに まとめて。 時間とともに へって、 何か 食べないと たおれちゃう。 たおれたら ベッドで 目が さめる」）
   おなかの 数字そのものは game/food.js（FOOD.hp・浜辺の 時計で へる）。 ここは
   - 😵 たおれる: おなか0で 浜辺（ホーム）に いると たおれて、 ベッドで 朝7時に 目が さめる。 なにも なくさない（失敗なし・責めない）
       ベッド: 🏠 浜辺の 家に ベッド・ソファを おいていれば そこ ／ なければ ミオの 2階の となりの へや ／ ミオに まだ 会っていなければ しおかぜ食堂の おくの へや
       鉱山で おなか0（へとへと）の ときも 帰りに ここへ（dungeon.js finish）
   - ⚠️ ぺこぺこ: 20を 切ったら ミナ先生が 1回 ひとこと（30いじょうに もどったら また 言える）
   - 🔥 たき火で 焼く（ユーザーが えらんだ 閉店後の 食べ方）: 浜辺の たき火を タップ。 そばに 流れついた・おいてある 食べ物が 3つ（浜辺の 1時間ごとに 入れかわる）。
       英語の 名前を あてると おまけ（まちがえても 焼ける）→ 焼いて 食べる。 むりょう・いつでも。 grill / roast / bake / toast の ちがいも ひとこと
   記録は FOOD.rec() の  fz:{n:たおれた 回数, last:場所}, camp:{h:浜辺の 時間の 通し番号, ate:{id:1}, n:食べた 回数, seen:{id:1}}, lowT */
(()=>{
const {S:ST,sfx:SFX}=BEACH;
const H=HE,esc=H.esc,$=id=>document.getElementById(id),pickL=a=>a[Math.random()*a.length|0];
const sf=k=>{try{SFX[k]&&SFX[k]()}catch(e){}};
const ML=(k,v)=>{try{return MINA.line(k,v||{})}catch(e){return ['smile','']}};
const FD=()=>FOOD.rec();
const sv=()=>{try{save()}catch(e){}};
const inMine=()=>{try{return !!(window.DUNGEON&&DUNGEON._k.D())}catch(e){return false}};
const mina=(k,p,v)=>{try{if(window.MINA&&MINA.canAnnounce&&MINA.canAnnounce()&&Math.random()<p){const [ex,tx]=ML(k,v);if(tx)setTimeout(()=>MINA.say('m',ex,tx,6500),1400)}}catch(e){}};
const minaBox=(k,v)=>{const [ex,tx]=ML(k,v);return tx?`<div class="kmina"><span class="lface">${MINA.face('m',ex)}</span><p>${tx}</p></div>`:''};
const gtot=()=>(ST.gday||0)*1440+(ST.gameMin||0);

/* ================================================================ 😵 たおれる → ベッドで 目が さめる */
function bed(){
  try{if(HOUSE.built()){const p=HOUSE.rec().put||{};if(p.bed)return 'house'}}catch(e){}
  try{if(SHOP.rec().met)return 'mio'}catch(e){}
  return 'diner'}
const WAKE={
 house:{t:'🏠 自分の 家の ベッド',ico:'🛏️',who:'ミオ',L:[["Boss! You're awake! I found you on the beach last night and brought you home.","店長！ 起きた！ きのうの 夜、 浜辺で たおれてたから 家まで つれてきたよ。"],["Good morning, sleepyhead! You fell asleep on the sand. Eat breakfast, OK?","おはよう、 ねぼすけさん！ 砂の 上で ねちゃってたよ。 朝ごはん 食べてね？"],["You were so hungry you fainted! I left a rice ball on your table.","おなかが すきすぎて たおれてたよ！ テーブルに おにぎり おいといたからね。"]]},
 mio:{t:'🃏 ミオの 2階の となりの へや',ico:'🛏️',who:'ミオ',L:[["Boss! You're awake! I found you on the beach and carried you upstairs.","店長！ 目が さめた！ 浜辺で たおれてたから 2階まで はこんだよ。"],["Good morning! You were too hungry and fell down. Here, eat this rice ball.","おはよう！ おなかが すきすぎて たおれちゃったんだよ。 はい、 この おにぎり 食べて。"],["You scared me, boss! Next time, eat something before you get that hungry.","びっくりしたよ、 店長！ つぎは そんなに おなか すく まえに 何か 食べてね。"]]},
 diner:{t:'🍽️ しおかぜ食堂の おくの へや',ico:'🛏️',who:'マルコさん',L:[["Ahoy! You're awake! I found you by the fire. Hungry sailors always faint. Eat this!","おーい、 起きたか！ たき火の そばで たおれてたぞ。 はらぺこの 船乗りは みんな たおれるんだ。 これを 食え！"],["Good morning, my friend! An empty stomach is the worst storm. Here's some soup.","おはよう、 友よ！ からっぽの おなかは いちばんの 嵐だ。 ほら、 スープだ。"]]}};
const UP=30;   // 目が さめたら おなか 30
let busy=false;
function faint(from){if(busy)return;busy=true;const F=FD();F.fz=F.fz||{n:0};F.fz.n++;
  try{const p=$('hpPop');if(p)p.remove()}catch(e){}
  sf('step');
  H.show('faint',`<section class="pnl fzp" data-stay>
    <div class="fzdark"><p class="fzt">${from==='mine'?'へとへとで 鉱山から 出たら…':'おなかが ぺこぺこで…'}</p><p class="fzt2">ふらふら… 目の前が まっくらに なった</p><p class="fzz">💫</p></div>
    <button id="fzgo" class="big">… … …</button></section>`);
  $('fzgo').onclick=()=>{sf('tap');wake(from)}}
function wake(from){const b=bed(),W=WAKE[b],L=pickL(W.L);
  /* 朝 7時に なる（日を またいだら 日づけを すすめる。 ミオの 2階に 泊まる のと 同じ） */
  try{const g=ST.gameMin||0;if(g>=7*60)ST.gday=(ST.gday||0)+1;ST.gameMin=7*60;H.head&&H.head()}catch(e){}
  try{FOOD.setHp(UP)}catch(e){}
  const F=FD();F.fz.last=b;F.lowT=0;sv();
  try{RECENT.add('faint',{ti:W.t,bed:b})}catch(e){}
  const face=b==='diner'?'<span class="cgnf">👨‍🍳</span>':`<span class="cgnf cgm">${(()=>{try{return MIO.face('smile','wave')}catch(e){return '🙂'}})()}</span>`;
  H.show('faint',`<section class="pnl fzp fzm" data-stay>
    <div class="qtop"><span></span><b>☀️ 目が さめた</b><span class="qn">07:00</span></div>
    <p class="fzbed">${W.ico}</p><p class="note" style="text-align:center">${esc(W.t)}で ねていた</p>
    <div class="cgnagi shm" data-en="${esc(L[0])}">${face}<div class="cgnb"><b>${esc(W.who)}</b><p class="en">${esc(L[0])}</p><p class="ja">${esc(L[1])}</p></div></div>
    <p class="note">🍙 おなか <b>${UP}</b> ・ なくした ものは ないよ</p>
    ${minaBox(F.fz.n===1?'fz_first':'fz_wake',{n:F.fz.n})}
    <button id="fzok" class="big">🏖️ 浜辺へ</button></section>`);
  try{b==='diner'?H.say('es',L[0]):MIO.say(L[0])}catch(e){}
  sf('chime');$('fzok').onclick=()=>{sf('step');busy=false;H.home()}}
/* 浜辺（ホーム）に いる ときだけ たおれる。 授業や 会話の とちゅうでは たおれない */
setInterval(()=>{try{if(busy||H.screen!=='home'||document.hidden||inMine())return;
  const h=FOOD.hp(),F=FD();
  if(h<=0){if(H.talkBusy&&H.talkBusy())return;return faint('beach')}
  if(h<20&&!F.lowT){F.lowT=1;sv();mina('fz_low',1,{h})}
  else if(h>=30&&F.lowT){F.lowT=0;sv()}}catch(e){}},2500);

/* ================================================================ 🔥 たき火で 焼く */
/* v: 焼き方の 動詞（grill=あみで 焼く・roast=火で じっくり・bake=灰の 中で むし焼き・toast=こんがり） */
const CAMP=[
 {id:'corn',ico:'🌽',en:'corn',ja:'とうもろこし',v:'grilled',hp:18,from:'漁師の ゲンさんが おいていった'},
 {id:'squid',ico:'🦑',en:'squid',ja:'いか',v:'grilled',hp:22,from:'あみに かかっていた'},
 {id:'fish',ico:'🐟',en:'fish',ja:'魚',v:'grilled',hp:22,from:'波うちぎわで はねていた'},
 {id:'shrimp',ico:'🦐',en:'shrimp',ja:'えび',v:'grilled',hp:16,from:'岩の かげに いた'},
 {id:'crab',ico:'🦀',en:'crab',ja:'かに',v:'grilled',hp:18,from:'砂の 上を 歩いていた'},
 {id:'oyster',ico:'🦪',en:'oyster',ja:'かき（貝）',v:'grilled',hp:16,from:'岩に くっついていた'},
 {id:'potato',ico:'🍠',en:'sweet potato',ja:'さつまいも',v:'baked',hp:25,from:'たき火の そばに ころがっていた'},
 {id:'chestnut',ico:'🌰',en:'chestnuts',ja:'くり',v:'roasted',hp:14,from:'ミオが ふくろに 入れて おいていった'},
 {id:'mushroom',ico:'🍄',en:'mushroom',ja:'きのこ',v:'grilled',hp:12,from:'流木の 下に はえていた'},
 {id:'bread',ico:'🍞',en:'bread',ja:'パン',v:'toasted',hp:15,from:'ピクニックの のこり'},
 {id:'sausage',ico:'🌭',en:'sausage',ja:'ソーセージ',v:'grilled',hp:20,from:'マルコさんの さしいれ'},
 {id:'marsh',ico:'🍡',en:'marshmallow',ja:'マシュマロ',v:'toasted',hp:10,from:'リクが わすれていった'},
 {id:'onigiri',ico:'🍙',en:'rice ball',ja:'おにぎり',v:'grilled',hp:24,from:'だれかの おべんとうの のこり'},
 {id:'egg',ico:'🥚',en:'egg',ja:'たまご',v:'roasted',hp:12,from:'かごに 1こ 入っていた'}];
const BONUS=5;
const C=()=>{const F=FD();if(!F.camp||typeof F.camp!=='object')F.camp={n:0,seen:{}};F.camp.seen=F.camp.seen||{};return F.camp};
/* 浜辺の 1時間ごとに そばの 3つが 入れかわる */
const hourNo=()=>Math.floor(gtot()/60);
function rnd(seed){let x=seed*9301+49297;return ()=>{x=(x*9301+49297)%233280;return x/233280}}
function near(){const c=C(),h=hourNo();if(c.h!==h){c.h=h;c.ate={}}
  const r=rnd(h+7),a=CAMP.slice();for(let i=a.length-1;i>0;i--){const j=Math.floor(r()*(i+1));[a[i],a[j]]=[a[j],a[i]]}
  return a.slice(0,3)}
const nextMin=()=>Math.max(1,Math.ceil((60-(gtot()%60))*7.5/60));
const fireOn=()=>!ST.fireOff;
function open(){const c=C(),L=near(),h=FOOD.hp(),left=L.filter(x=>!c.ate[x.id]);
  H.show('camp',`<section class="pnl cmpp">
    <div class="qtop"><button class="x" id="cmpx" aria-label="もどる">←</button><b>🔥 たき火</b><span class="qn">🍙${h}</span></div>
    <div class="cmpfire ${fireOn()?'':'out'}"><span class="cmpf">🔥</span><span class="cmpw">🪵</span></div>
    ${fireOn()?`<p class="note">たき火の そばに 食べられそうな ものが ある。 焼いて 食べよう！</p>
    <div class="cmplist">${L.map(x=>{const ate=c.ate[x.id];return `<button class="cmpit" data-id="${x.id}" ${ate?'disabled':''}><span class="cmpi">${x.ico}</span><span class="cmpn"><b>${ate?'もう 食べた':c.seen[x.id]?esc(x.ja):'？？？'}</b><small>${esc(x.from)}</small></span><span class="cmph">🍙+${x.hp}</span></button>`}).join('')}</div>
    ${left.length?'':`<p class="note">ぜんぶ 食べたよ。 あと やく ${nextMin()}分で また 何か 流れつくかも</p>`}`
    :`<p class="note">たき火が 消えている。 火を つけようか？</p><button id="cmpon" class="big">🔥 火を つける</button>`}
    ${minaBox(h<20?'cp_hungry':'cp_open',{h})}
    <button id="cmpbk" class="sub">🏖️ 浜辺へ もどる</button></section>`);
  $('cmpx').onclick=$('cmpbk').onclick=()=>{sf('back');H.home()};
  if($('cmpon'))$('cmpon').onclick=()=>{ST.fireOff=false;try{SCENE.setFire(true)}catch(e){}sv();sf('tap');open()};
  H.panel.querySelectorAll('.cmpit').forEach(b=>b.onclick=()=>{sf('tap');quiz(CAMP.find(x=>x.id===b.dataset.id))})}
/* 英語の 名前を あてる（まちがえても 焼ける） */
function quiz(x){const others=CAMP.filter(o=>o.id!==x.id),ch=[x];while(ch.length<3){const o=pickL(others);if(!ch.includes(o))ch.push(o)}ch.sort(()=>Math.random()-.5);
  H.show('camp',`<section class="pnl cmpp" data-stay>
    <div class="qtop"><span></span><b>🔥 これは 英語で？</b><span class="qn">🍙${FOOD.hp()}</span></div>
    <p class="cmpbig">${x.ico}</p><p class="note">${esc(x.from)}</p>
    <div class="cmpch">${ch.map(o=>`<button data-id="${o.id}" data-notap>${esc(o.en)}</button>`).join('')}</div>
    <p class="note">あたると 🍙 +${BONUS} おまけ。 まちがえても ちゃんと 焼けるよ</p></section>`);
  H.panel.querySelectorAll('.cmpch button').forEach(b=>b.onclick=()=>{const ok=b.dataset.id===x.id;
    H.panel.querySelectorAll('.cmpch button').forEach(e=>{e.disabled=true;if(e.dataset.id===x.id)e.classList.add('ok');else if(e===b)e.classList.add('ng')});
    sf(ok?'correct':'wrong');try{H.say('es',x.en)}catch(e){}setTimeout(()=>cook(x,ok),ok?900:1500)})}
function cook(x,ok){const c=C();c.seen[x.id]=1;
  H.show('camp',`<section class="pnl cmpp" data-stay>
    <div class="qtop"><span></span><b>🔥 焼いてる…</b><span class="qn"></span></div>
    <div class="cmpcook"><span class="cmpi2">${x.ico}</span><span class="cmpf2">🔥</span></div>
    <p class="note">パチパチ… いい におい</p></section>`);
  sf('step');
  setTimeout(()=>{if(H.screen!=='camp')return;
    const add=x.hp+(ok?BONUS:0),[a,b]=FOOD.gain(add);c.ate=c.ate||{};c.ate[x.id]=1;c.n=(c.n||0)+1;sv();
    try{RECENT.add('camp',{id:x.id,en:x.en,ja:x.ja,ico:x.ico})}catch(e){}
    sf('eat');setTimeout(()=>sf('gulp'),450);
    const dish=`${x.v} ${x.en}`;
    H.show('camp',`<section class="pnl cmpp">
      <div class="qtop"><button class="x" id="cmpx" aria-label="もどる">←</button><b>${x.ico} できた！</b><span class="qn">🍙${b}</span></div>
      <p class="cmpbig">${x.ico}</p>
      <p class="cmpdish"><b>${esc(dish)}</b><small>${esc(x.ja)}を ${({grilled:'あみで 焼いた',roasted:'火で じっくり 焼いた',baked:'灰の 中で むし焼きに した',toasted:'こんがり あぶった'})[x.v]}</small></p>
      <p class="fdgot">もぐもぐ… 🍙 ${a} → <b>${b}</b>${ok?` <small>（英語 おまけ +${BONUS}）</small>`:''}</p>
      ${minaBox('cp_'+x.v,{d:dish,n:x.ja})}
      <button id="cmpmore" class="big">🔥 たき火に もどる</button><button id="cmpbk" class="sub">🏖️ 浜辺へ</button></section>`);
    try{H.say('es',dish)}catch(e){}
    $('cmpx').onclick=$('cmpbk').onclick=()=>{sf('back');H.home()};$('cmpmore').onclick=()=>{sf('tap');open()}},2600)}

/* 浜辺の たき火の 上に タップできる まと（絵は beach/scene.js fire()・位置は fireP と 同じ） */
function spot(){let b=$('cmpSpot');const w=$('window');if(!w)return;
  if(!b){b=document.createElement('button');b.id='cmpSpot';b.setAttribute('aria-label','たき火');w.appendChild(b);
    b.onclick=e=>{e.stopPropagation();if(H.screen!=='home')return;sf('open');open()}}
  let d;try{d=SCENE.dbg()}catch(e){return}
  const k=d.k,wd=Math.round(44*k),fy=Math.min(d.WH*.95,d.WH-12*k-8);
  b.style.width=b.style.height=wd+'px';b.style.left=Math.round(d.WW*.4-wd/2)+'px';b.style.top=Math.round(fy-wd*.8)+'px';
  b.classList.toggle('off',H.screen!=='home');b.classList.toggle('hungry',FOOD.hp()<20)}
setTimeout(spot,700);addEventListener('resize',()=>setTimeout(spot,200));setInterval(spot,2500);
H.on&&H.on('home',()=>setTimeout(spot,80));

/* ================================================================ ミナ先生 */
Object.assign(MINA_LINES,{
 fz_first:[['worry','たおれちゃったって きいて、 しんぱい したよ！ おなかは 時間で へるから、 右上の 🍙を ときどき 見てね'],['smile','だいじょうぶ？ なにも なくして ないから あんしんしてね。 「I fainted.」＝ たおれちゃった、 だよ']],
 fz_wake:[['think','また おなか ぺこぺこで たおれちゃったね。 夜は 浜辺の たき火で 何か 焼けるよ'],['smile','おはよう！ 「I was starving.」＝ おなかが ぺこぺこ だった。 starve は 「うえる」 って いみだよ'],['point','おなかが 20を 切ったら 何か 食べる、 って きめておくと たおれないよ']],
 fz_low:[['worry','おなかが {h}… ぺこぺこ だよ。 何か 食べないと たおれちゃう！ 夜なら たき火でも 焼けるよ'],['think','「I\'m hungry.」の じかん だね。 食堂か 🎒の 食べ物か、 たき火で 何か 焼こう']],
 cp_open:[['smile','たき火で 焼くと なんでも おいしいね。 名前を 英語で あてると おまけが あるよ'],['point','焼き方の 英語は いろいろ。 あみで 焼くのは grill、 火で じっくりは roast、 オーブンや 灰の 中は bake、 パンを こんがりは toast']],
 cp_hungry:[['worry','おなか ぺこぺこ だね。 何か 焼いて 食べよう！'],['smile','お店が しまってても、 たき火なら いつでも 焼けるよ']],
 cp_grilled:[['smile','{d}！ grill は あみや 鉄板で 焼くこと。 焼いた ものは grilled ○○ って 言うよ'],['point','「grilled fish」「grilled corn」… grill の うしろに ed を つけると 「焼いた」 に なるの']],
 cp_roasted:[['smile','{d}！ roast は 火で じっくり 焼くこと。 「roasted chestnuts」は 冬の 屋台の 定番だよ'],['point','roast は 肉や くり、 コーヒー豆にも つかうよ。 roasted coffee ＝ ばいせんした コーヒー']],
 cp_baked:[['happy','{d}！ やきいもは 英語だと baked sweet potato。 bake は オーブンや 灰の 中で 焼くこと'],['point','パンや ケーキを 焼くのも bake。 「I baked a cake.」＝ ケーキを 焼いたよ']],
 cp_toasted:[['smile','{d}！ toast は こんがり あぶること。 トーストの toast と 同じ ことばだよ'],['wow','toasted marshmallow… あまくて とろとろ！ キャンプの 定番だね']]});
if(window.MINA_SENSE&&MINA_SENSE._rules)MINA_SENSE._rules.push(
 ['x_campNew',2,()=>{const c=C();return !c.n&&FOOD.hp()<50?{}:null},()=>['🔥 たき火へ',open]]);
Object.assign(MINA_LINES,{x_campNew:[['point','浜辺の たき火、 タップしてみて。 そばに ある 食べ物を 焼いて 食べられるよ。 お店が しまってる 夜でも だいじょうぶ'],['smile','おなかが すいたら たき火も つかえるよ。 焼き方の 英語も いっしょに 覚えよう']]});

window.HUNGER={faint,open,camp:open,bed,near};
})();
