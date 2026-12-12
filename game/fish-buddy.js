/* 👫 いっしょに つり（12/6 釣り 第4弾）
   - 12/11〜 ミオボタン 1つ（来る・帰る・勝手にも）。 リクの ボタンは 外した（下の リクの しくみは つかわれない）
   - もとは つり画面で「ひとりで／🧒リク／👩ミオ」を えらぶ（浜辺の 日ごと）。 リクは 昼（8〜18時）、 ミオは 0〜5時 いがい
   - リク: つれたら「What's this fish called?」→ 英語の 名前を 3つから 教える（あってたら リクの お礼 🪙20）。 まちがえても へらない
   - ミオ: ファイトの はじめに 英語の おうえん、 つれたら 英語の ひとこと（和訳つき）
   - fishing.js の open/fight/land/escape から よぶ */
(()=>{
const {S:ST,sfx:SFX}=BEACH;
const H=HE,esc=H.esc,$=id=>document.getElementById(id),pickL=a=>a[Math.random()*a.length|0];
const sf=k=>{try{SFX[k]&&SFX[k]()}catch(e){}};
const sv=()=>{try{save()}catch(e){}};
const F=()=>window.FISH;
const gday=()=>ST.gday||0;
const GH=()=>{try{return SCENE.dbg().gh}catch(e){return 12}};
const BUD={riku:{ico:'🧒',ja:'リク',ok:()=>{const h=GH();return h>=8&&h<18},no:'リクは 昼（8〜18時）だけ'},
  mio:{ico:'👩',ja:'ミオ',ok:()=>{const h=GH();return !(h>=0&&h<5)},no:'ミオは 夜中（0〜5時）は ねてるよ'}};
/* 12/11 ミオボタン 1つ: おすと ミオが 歩いて 来る／帰る。 おさなくても 勝手に 来たり 帰ったり する（fish-scene.js）。 リクの ボタンは なし */
const cur=()=>{const r=F().rec(),m=r.mio;return m&&m.on&&Date.now()-(m.t||0)<40*60000&&BUD.mio.ok()?'mio':null};
function set(on){const r=F().rec();r.mio={on:!!on,t:Date.now()};delete r.bud;sv();sync()}
function sync(){const b=$('fbmio');if(!b)return;const on=!!cur();b.classList.toggle('on',on);b.innerHTML=on?'👋 ミオ と いっしょ':'🎣 ミオを よぶ';b.disabled=!on&&!BUD.mio.ok();b.title=b.disabled?BUD.mio.no:''}
function row(){return `<div class="fbrow"><button class="fbch" id="fbmio"></button></div>`}
function bindRow(re){const b=$('fbmio');if(!b)return;sync();b.onclick=()=>{if(b.disabled)return;sf('tap');
  let sc=false;try{sc=FSCENE.on()}catch(e){}
  if(sc){if(cur()||FSCENE.mioHere())FSCENE.mioLeave();else FSCENE.mioCome();sync()}else{set(!cur());re()}}}
const HI_R=[["Can I come too? I love fishing!","ぼくも 行って いい？ つり 大すき！"],["Teach me the fish names!","魚の 名前、 教えてね！"]];
const HI_M=[["Fishing together? Sounds fun!","いっしょに つり？ たのしそう！"],["I brought snacks. Let's go!","おやつ もってきたよ。 行こう！"]];
const CHEER={riku:[["Pull! Pull!","ひいて！ ひいて！"],["Wow, it's strong!","わあ、 つよい！"],["You can do it!","できるよ！"]],
  mio:[["You can do it!","がんばって！"],["Easy, easy… take your time.","ゆっくり、 ゆっくり…"],["Ooh, I think it's a big one!","おっ、 大きいかも！"],["Read carefully. You've got this!","よく 読んで。 だいじょうぶ！"]]};
function cheer(sea){const b=cur();if(!b||!sea||Math.random()<.4)return;const [en,ja]=pickL(CHEER[b]);
  const m=document.createElement('div');m.className='fmina fbcheer';m.innerHTML=`${b==="mio"?"":`<span class="fbico">${BUD[b].ico}</span>`}<p><span class="en">${esc(en)}</span><small>${esc(ja)}</small></p>`;
  setTimeout(()=>{sea.appendChild(m);setTimeout(()=>m.remove(),2600)},2700)}

const M_GOT=[["Nice {en}! I'm jealous!","いい {ja}！ うらやましい！"],["Look at that! Let's take a picture.","見て！ 写真 とろう。"],["Wow, {cm} centimeters? Amazing!","わあ、 {cm}cm？ すごい！"],["We could ask Marco to cook it!","マルコさんに 料理して もらおうよ！"]];
const M_ESC=[["Don't worry. Try again!","気に しないで。 もう いっかい！"],["So close! Next time.","おしい！ つぎは いけるよ。"]];
const R_ESC=[["Aww, it got away!","あ〜、 にげちゃった！"],["Next time, for sure!","つぎは ぜったい！"]];
const fill=(s,x,cm)=>s.replace('{en}',x?x.en:'').replace('{ja}',x?x.ja:'').replace('{cm}',cm||'');
const line=(b,en,ja)=>`<div class="fbline">${b==="mio"?"":`<span class="fbico">${BUD[b].ico}</span>`}<p><span class="en">${esc(en)}</span><small>${esc(ja)}</small></p></div>`;
let Q=null;
function land(x,cm){const b=cur();if(!b||!x)return '';
  if(x.gold)return line(b,b==='mio'?"Wow, treasure! You're so lucky!":"Treasure! Can I touch it?",b==='mio'?'すごい、 お宝！ ラッキーだね！':'お宝だ！ さわっても いい？');
  if(b==='mio'){if(x.junk)return line(b,"Ha ha, that's not a fish!","あはは、 それ 魚じゃ ないよ！");const [en,ja]=pickL(M_GOT);return line(b,fill(en,x,cm),fill(ja,x,cm))}
  if(x.junk)return line(b,"Eww, trash! Let's throw it away properly.","うわ、 ごみだ！ ちゃんと すてよう。");
  const others=F().LIST.filter(z=>z.id!==x.id&&!z.junk&&z.c!=='x'&&z.en!==x.en);const ch=H.shuffle([x.en,...H.shuffle(others).slice(0,2).map(z=>z.en)]);
  Q={x,ch};
  return `<div class="fbline fbq" id="fbq"><span class="fbico">🧒</span><div><p><span class="en">"Whoa! What's this fish called?"</span><small>わあ！ この 魚、 なんて いうの？</small></p>
    <div class="fbopts">${ch.map((c,i)=>`<button class="fbo" data-i="${i}" data-notap>${esc(c)}</button>`).join('')}</div></div></div>`}
function esc_(){const b=cur();if(!b)return '';const [en,ja]=pickL(b==='mio'?M_ESC:R_ESC);return line(b,en,ja)}
function bind(){const q=$('fbq');if(!q||!Q)return;const x=Q.x;
  q.querySelectorAll('.fbo').forEach(btn=>btn.onclick=()=>{const ok=Q.ch[+btn.dataset.i]===x.en;q.querySelectorAll('.fbo').forEach(z=>{z.disabled=true;if(z.textContent===x.en)z.classList.add('ok')});
    if(ok){btn.classList.add('ok');sf('correct');H.addCoins(20);try{RECENT.add('fbRiku',{id:x.id})}catch(e){}}else{btn.classList.add('ng');sf('wrong')}
    const p=document.createElement('p');p.className='fbans';p.innerHTML=ok?`<span class="en">"${esc(x.en)}! Cool! Thanks, teacher!"</span><small>${esc(x.ja)}か！ かっこいい！ ありがとう、 先生！（🪙20）</small>`
      :`<span class="en">"Hmm… Gen says it's a ${esc(x.en)}!"</span><small>うーん… ゲンじいは ${esc(x.ja)}（${esc(x.en)}）だって！</small>`;q.querySelector('div').appendChild(p);Q=null})}

/* 12/11 釣り場で ミオも となりで つる（fish-scene.js の drawMio が RECENT 'fishMio' を のこす）→ ミナ先生の ひとこと */
if(window.MINA_LINES)Object.assign(MINA_LINES,{
 x_fishMio:[['smile','ミオさんと 釣りに 行ったんだね。 「つれた！」は I caught one! か、 くだけて Got one!。 one は 「魚 1ぴき」の かわりだよ'],
  ['happy','ミオさんも つってたの？ 「いっしょに 釣りに 行こう」は Let\'s go fishing together!。 go のあとは to を つけずに fishing、 shopping と 同じ 形だよ'],
  ['wink','ミオさんの 白い ぼうしは cap。 つばが 前だけの ぼうしが cap、 ぐるっと つばが あるのは hat なんだ'],
  ['smile','ミオさん、 つりの 合間に ストレッチ してた？ 体を のばすは stretch。 ヨガの 「下向きの 犬」は downward dog、 「木の ポーズ」は tree pose って いうよ'],
  ['happy','ひと休みは take a break。 「Let\'s take a little break.」で 「ちょっと 休けい しよう」。 ミオさん、 よく 言ってるよね'],
  ['think','リールを まくは reel in。 「Reel it in slowly!」で 「ゆっくり まいて！」。 魚が かかるは bite。 「Something is biting!」']]});
/* 12/12 ミオも 図鑑に ある 生きものを つる → つった・にがした・もらった・にげられた に あわせて */
if(window.MINA_LINES)Object.assign(MINA_LINES,{
 x_fishMioGot:[['happy','ミオさん、 {ja}を つったんだって？ 英語で 「{en}」。 ミオさんが つれるのは あなたが 一度 つった 生きものだけ。 図鑑を ふやすと ミオさんの 釣りも にぎやかに なるよ'],
  ['smile','ミオさんの 「It\'s a {en}!」、 聞こえた？ 名前を 言うときは a を つけて It\'s a 〜!。 母音で はじまる ことばなら an だよ'],
  ['wink','ミオさんと ならんで つると たのしいね。 「わたしも つれた！」は I caught one too!。 too を さいごに つけるだけ']],
 x_fishMioLet:[['smile','ミオさん、 つった 魚を にがして あげてたね。 「にがす」は let it go。 つって にがす 釣りは catch and release って いうんだ'],
  ['think','Let\'s let it go. の let は 「〜させて あげる」。 let it go で 「行かせて あげる」＝にがす、 なんだよ']],
 x_fishMioGive:[['happy','ミオさんから 魚を もらったの？ バケツを 見てみて。 「これ あげる」は This one\'s for you! や You can have it!。 やさしいね'],
  ['smile','もらった 魚は たき火で 焼けるよ。 「ありがとう！」は Thanks, Mio! で じゅうぶん。 くだけた 言い方が 友だちっぽいね']],
 x_fishMioMiss:[['smile','ミオさんも にげられてたね。 「にげられた」は It got away.。 get away で 「にげる」。 くやしい ときの 決まり文句だよ'],
  ['think','「えさだけ 食べられた」は It ate my bait!。 ate は eat の 過去形。 つりでは よく ある ことだね']]});
(window.MINA_REACT_EXT=window.MINA_REACT_EXT||{}).fishMio={act:e=>e.miss?['x_fishMioMiss',{},null]:e.gave?['x_fishMioGive',{},null]:e.en?(Math.random()<.4?['x_fishMioLet',{},null]:['x_fishMioGot',{ja:e.ja,en:e.en},null]):['x_fishMio',{},null],desc:e=>`釣り場で ミオと いっしょに つった${e.miss?'（ミオは にげられた）':e.ja?`（ミオは ${e.ja}を つって ${e.gave?'くれた':'にがした'}）`:''}`};

window.FBUDDY={row,bindRow,cheer,land,esc:esc_,bind,cur,set,sync,ok:()=>BUD.mio.ok()};
})();
