/* ⛏️ 鉱山たな（12/5 ユーザー「鉱山で 手に入れた アイテム 全て、 カードショップで 売りたい。 カードの 棚とは 別で」）
   カードの 売り場とは べつの たな。 鉱山で 手に入れた 物を ここに ならべると、 お客さんが 買っていく（レジは ミオ）。
   ならべられる 物（ぜんぶ 鉱山の 中だけの 品）:
   - 📦 倉庫 DG().box の もちもの（草・巻物・杖・腕輪・壺・矢・食べ物）
   - ✨ 鉱山の アイテム DG().it（コンパス・かぎ・とくべつな 品…）
   - ⚔️ そうび GR().gear（いま つけている 物は のぞく）
   たなに ならべた 物は もとの 場所から 出て、 DG().shelf に 入る（下げると もとに もどる）。
   値段: 雑貨店の 買いとり（DUNGEON.sellP）より 少し 高い・草や 杖は モグラの お店の もとの 値段・そうびは 強さで */
(()=>{
const H=HE,esc=s=>H.esc(s),$=id=>document.getElementById(id),pickL=a=>a[Math.random()*a.length|0];
const C=()=>CG,K=()=>DUNGEON._k,sf=k=>{try{BEACH.sfx[k]&&BEACH.sfx[k]()}catch(e){}};
const N=8;
const ok=()=>!!(window.DUNGEON&&DUNGEON._k&&window.DGI);
const DG=()=>K().DG();
const save=()=>K().save();
const shelf=()=>{const G=DG();if(!Array.isArray(G.shelf))G.shelf=[];return G.shelf};
const r10=n=>Math.max(10,Math.round(n/10)*10);
let uid=0;const U=()=>'m'+Date.now().toString(36)+(uid++).toString(36);

/* ---------------------------------------------------------------- 1つの 品の 名前・説明・値段 */
function info(x){
  if(x.s==='it'){const t=DUNGEON.items[x.id]||{},sp=DUNGEON.isSp(x.id);
    return {ico:t.ico||'❔',en:(DUNGEON.itemEn||{})[x.id]||'',ja:t.n||'',s:t.s||'',kind:sp?'✨ とくべつな 品':'鉱山の アイテム',sp,p:r10(DUNGEON.sellP(x.id)*1.3)}}
  if(x.s==='gear'){const g=x.g,d=K().gdef(g);if(!d)return {ico:'🗡️',en:'',ja:'',s:'',kind:'そうび',p:10};
    const v=d.v+(g.p||0);let p=30+v*30+(g.s?g.s.length*50:0)+(g.coat?80:0);if(g.c)p*=.5;
    return {ico:g.k==='w'?'🗡️':'🛡️',en:K().gname(g),ja:d.ja,s:`${g.k==='w'?'こうげき':'まもり'} ${v}${g.coat?' ・ さびない':''}${g.c?' ・ 🧿のろい つき':''}`,kind:g.k==='w'?'武器':'盾',p:r10(p)}}
  const it=x.it,m=DGI.meta(it);
  return {ico:m.ico,en:m.en,ja:m.ja,s:m.s,kind:m.kind,p:r10(DGI.val(it))}}
const nm=I=>I.en||I.ja;

/* ---------------------------------------------------------------- ならべられる 物（もとの 場所 ごと） */
function stock(){if(!ok())return [];const L=[],G=DG();
  (G.box||[]).forEach(it=>L.push({s:'box',it}));
  Object.keys(G.it||{}).filter(id=>G.it[id]>0&&DUNGEON.items[id]).forEach(id=>L.push({s:'it',id,n:G.it[id]}));
  const R=K().GR();R.gear.filter(g=>R.eq[g.k]!==g.u).forEach(g=>L.push({s:'gear',g}));
  return L}
const total=()=>stock().reduce((a,x)=>a+(x.s==='it'?x.n:1),0);
/* たなへ（もとの 場所から 出す） */
function put(x){const S=shelf();if(S.length>=N)return false;const G=DG();
  if(x.s==='box'){const i=(G.box||[]).indexOf(x.it);if(i<0)return false;G.box.splice(i,1);const it=x.it;delete it.take;
    /* しまう壺の 中身は 倉庫へ もどす（壺と いっしょに 売れて しまわないように） */
    if(it.c==='pot'&&Array.isArray(it.in)&&it.in.length){it.in.forEach(y=>G.box.push(y));it.in=[]}
    S.push({u:U(),s:'box',it})}
  else if(x.s==='it'){if(!DUNGEON.itTake(x.id))return false;S.push({u:U(),s:'it',id:x.id})}
  else if(x.s==='gear'){const R=K().GR(),i=R.gear.indexOf(x.g);if(i<0||R.eq[x.g.k]===x.g.u)return false;R.gear.splice(i,1);S.push({u:U(),s:'gear',g:x.g})}
  save();return true}
/* 下げる（もとの 場所へ） */
function off(u){const S=shelf(),i=S.findIndex(x=>x.u===u);if(i<0)return;const x=S.splice(i,1)[0],G=DG();
  if(x.s==='box'){G.box=G.box||[];G.box.push(x.it)}
  else if(x.s==='it'){G.it[x.id]=(G.it[x.id]||0)+1}
  else if(x.s==='gear'){K().GR().gear.push(x.g)}
  save()}
/* 売れた（たなから 消える。 コインは よぶ 側で） */
function sold(u){const S=shelf(),i=S.findIndex(x=>x.u===u);if(i<0)return null;const x=S[i],I=info(x);S.splice(i,1);
  const G=DG();G.mnSold=(G.mnSold||0)+1;G.mnEarn=(G.mnEarn||0)+I.p;save();
  try{RECENT.add('mnsell',{en:nm(I),ja:I.ja,p:I.p,ico:I.ico})}catch(e){}
  return {x,I}}
const list=()=>ok()?shelf().slice():[];

/* ---------------------------------------------------------------- 画面 */
function screen(back){if(!ok())return;const S=shelf();
  H.show('cg',`<section class="pnl cgp shp">
    <div class="qtop"><button class="x" id="mnsb" aria-label="もどる">←</button><b>⛏️ 鉱山たな</b><span class="qn">${S.length}/${N}</span></div>
    <p class="note">鉱山で 手に入れた 物を ならべると、 お客さんが 買っていくよ（カードの 売り場とは べつ）。 タップで くわしく・下げる</p>
    <div class="mnshelf">${Array.from({length:N},(_,i)=>{const x=S[i];if(!x)return `<button class="mnslot empty" data-i="${i}"><b>＋</b></button>`;const I=info(x);
      return `<button class="mnslot ${I.sp?'sp':''}" data-u="${x.u}"><span class="mni">${I.ico}</span><b>${esc(nm(I))}</b><small>${esc(I.ja)}</small><em>🪙${I.p.toLocaleString()}</em></button>`}).join('')}</div>
    <div class="row"><button id="mnauto">⛏️ おまかせで ならべる</button><button id="mnclr" class="sub">ぜんぶ 下げる</button></div>
    <p class="note mnsum">ならべられる 物: ${total()}こ（📦倉庫・✨アイテム・⚔️そうび）${DG().mnSold?` ・ これまで ${DG().mnSold}こ 売れた`:''}</p>
    <button id="mntoc" class="shtoc">🧑‍💼 カウンターへ</button></section>`);
  $('mnsb').onclick=$('mntoc').onclick=()=>{sf('step');back()};
  H.panel.querySelectorAll('.mnslot').forEach(b=>b.onclick=()=>{if(b.classList.contains('empty'))return pick(back);const x=S.find(y=>y.u===b.dataset.u);if(x)detail(x,back)});
  $('mnauto').onclick=()=>{const L=stock().map(x=>({x,p:info(x).p})).sort((a,b)=>b.p-a.p);let n=0;
    for(const {x} of L){if(shelf().length>=N)break;/* とくべつな 品は 自分で えらんで ならべる（うっかり 売らないように） */if(x.s==='it'&&DUNGEON.isSp(x.id))continue;if(put(x))n++}
    if(n){sf('card');H.toast(`⛏️ ${n}こ ならべたよ`)}else H.toast(total()?'たなが いっぱい だよ':'ならべられる 物が ないよ。 鉱山で 見つけてこよう');screen(back)};
  $('mnclr').onclick=()=>{shelf().map(x=>x.u).forEach(off);sf('back');screen(back)};
  mina('sh_mnNew')}
function detail(x,back){const I=info(x);
  const o=C().ov(`<div class="shpick mndet"><div class="mndi">${I.ico}</div><b>${esc(nm(I))}</b><p>${esc(I.ja)} <small>（${esc(I.kind)}）</small></p><p class="note">${esc(I.s)}</p><p class="mnp">🪙 ${I.p.toLocaleString()} で 売る</p>
    <div class="row"><button id="mnoff" class="sub">⬇️ たなから 下げる</button><button id="mnx">とじる</button></div></div>`,'by');
  o.querySelector('#mnx').onclick=()=>{sf('back');C().closeOv()};
  o.querySelector('#mnoff').onclick=()=>{off(x.u);sf('back');C().closeOv();screen(back)}}
const SRC=[['all','ぜんぶ'],['box','📦 もちもの'],['it','✨ アイテム'],['gear','⚔️ そうび']];let src='all';
function pick(back){const S=shelf();if(S.length>=N){H.toast('たなが いっぱい だよ');return}
  const L=stock().filter(x=>src==='all'||x.s===src).map(x=>({x,I:info(x)})).sort((a,b)=>b.I.p-a.I.p);
  const o=C().ov(`<div class="shpick"><b>どれを ならべる？</b><div class="mntab">${SRC.map(([k,t])=>`<button class="${k===src?'on':''}" data-src="${k}">${t}</button>`).join('')}</div>
    <div class="mnlist">${L.map(({x,I},i)=>`<button class="mnrow ${I.sp?'sp':''}" data-k="${i}"><span class="mni">${I.ico}</span><span class="mnt"><b>${esc(nm(I))}${x.s==='it'&&x.n>1?` ×${x.n}`:''}</b><small>${esc(I.ja)} ・ ${esc(I.s)}</small></span><em>🪙${I.p.toLocaleString()}</em></button>`).join('')||'<p class="note">ならべられる 物が ないよ。 鉱山から 帰ると もちものが 📦倉庫に 入るよ</p>'}</div>
    <button class="sub" id="mnpx">やめる</button></div>`,'by');
  o.querySelector('#mnpx').onclick=()=>{sf('back');C().closeOv()};
  o.querySelectorAll('[data-src]').forEach(b=>b.onclick=()=>{src=b.dataset.src;sf('tap');pick(back)});
  o.querySelectorAll('[data-k]').forEach(b=>b.onclick=()=>{const {x}=L[+b.dataset.k];if(put(x)){sf('card');C().closeOv();screen(back)}})}

/* ---------------------------------------------------------------- ミオの ひとこと（売れたとき） */
const MIO_SOLD=[
 ["A real treasure from the mine! Thank you!","鉱山の ほんものの お宝です！ ありがとうございます！"],
 ["Good choice! The boss found that deep underground.","おめが たかい！ 店長が 地下ふかくで 見つけたんですよ。"],
 ["Please be careful with it. It's from the mine!","大事に つかってくださいね。 鉱山の 品ですから！"],
 ["Sold! Boss, your mine shelf is popular!","売れました！ 店長、 鉱山たな 人気ですよ！"],
 ["Here you are. It's one of a kind!","どうぞ。 世界に 1つだけ ですよ！"]];
const MIO_GEAR=[
 ["A strong one! Don't swing it inside the shop, OK?","強いですよ！ お店の 中で ふりまわさないでね？"],
 ["Wow, an adventurer! Good luck out there!","わあ、 冒険者さん！ 気をつけて いってらっしゃい！"]];
const mioLine=x=>pickL(x&&x.s==='gear'&&Math.random()<.6?MIO_GEAR:MIO_SOLD);

/* ---------------------------------------------------------------- ミナ先生 */
function mina(k){try{const D=DG();D.mnTold=D.mnTold||{};if(D.mnTold[k])return;D.mnTold[k]=1;save();const [ex,tx]=MINA.line(k,{});if(tx)setTimeout(()=>{try{MINA.say('m',ex,tx,7000)}catch(e){}},900)}catch(e){}}
try{Object.assign(MINA_LINES,{
 sh_mnNew:[['smile','鉱山たなには 英語の 名前の 品が ならぶよ。 Iron Sword は 鉄の 剣、 Rusty Key は さびた かぎ。 名前を 読みながら ならべてみてね']],
 r_mnsell:[['happy','お店で 「{en}」が 売れたね！ {p}まい。 鉱山で がんばった ごほうびだね'],['point','{en}… 英語の 名前、 もう 読めるかな？ {ja} の ことだよ'],['smile','鉱山の 品が 売れたんだ。 How much is it?（いくら？）、 お店の 英語の 基本だよ']],
 x_mnShelf:[['point','鉱山で 見つけた 物、 {n}こ ねむってるよ。 カードショップの ⛏️鉱山たなに ならべると お客さんが 買ってくれるの'],['smile','倉庫の 剣や 杖、 つかわないなら お店で 売っても いいね。 ⛏️鉱山たなを 見てみて']]})}catch(e){}
(window.MINA_REACT_EXT=window.MINA_REACT_EXT||{}).mnsell={act:e=>['r_mnsell',{en:e.en||'',ja:e.ja||'',p:e.p|0}],desc:e=>`お店で 鉱山の 品 「${e.ja||e.en||''}」を 売った`};
try{if(window.MINA_SENSE&&MINA_SENSE._rules)MINA_SENSE._rules.push(['x_mnShelf',1,()=>{try{if(!ok()||shelf().length)return null;const n=total();return n>=5?{n}:null}catch(e){return null}},()=>['⛏️ 鉱山たなへ',()=>{try{screen(()=>SHOP.open())}catch(e){}}]])}catch(e){}

window.SHMN={N,list,info,nm,sold,screen,mioLine,total,n:()=>ok()?shelf().length:0};
})();
