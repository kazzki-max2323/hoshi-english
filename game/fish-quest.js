/* 📋 ゲンじいの 依頼板（12/6 釣り 第2弾）
   - 浜辺の 日（ST.gday）ごとに 英語の 依頼が 3つ。 英文は タップで 和訳。 たっせいしたら 釣具屋で 🪙と えさを うけとる
   - しっぱいは なし（その日の うちに できなくても 消えるだけ・へらない）
   - fishing.js の land/escape から FQUEST.hit() を よぶ。 たっせいの おしらせは つりの 結果に 1行 */
(()=>{
const {S:ST,sfx:SFX}=BEACH;
const H=HE,esc=H.esc,$=id=>document.getElementById(id),pickL=a=>a[Math.random()*a.length|0];
const sf=k=>{try{SFX[k]&&SFX[k]()}catch(e){}};
const ML=(k,v)=>{try{return MINA.line(k,v||{})}catch(e){return ['smile','']}};
const minaBox=(k,v)=>{const [ex,tx]=ML(k,v);return tx?`<div class="kmina"><span class="lface">${MINA.face('m',ex)}</span><p>${tx}</p></div>`:''};
const sv=()=>{try{save()}catch(e){}};
const F=()=>window.FISH;
const gday=()=>ST.gday||0;
const open_=id=>{const s=FISH_SPOTS.find(x=>x.id===id);return s&&(!s.need||(F().rec().n||0)>=s.need)};

/* 依頼の 形。 mk() で 中身を きめる。 en/ja の {x} は 中身で うめる */
const KINDS={
 fish:{en:'Can you catch a {fe} for me?',ja:'{fj}を つってきて くれるかい？',hint:'{sp}で つれるぞ',k:1,
   mk(){const sp=FISH_SPOTS.filter(s=>open_(s.id)).map(s=>s.id);const L=F().LIST.filter(x=>!x.no&&!x.junk&&x.r<=2&&x.sp.some(s=>sp.includes(s))&&F().weightOf(x,x.sp.find(s=>sp.includes(s)),'worm')>=x.w*.5);
     if(!L.length)return null;const x=pickL(L);const s=FISH_SPOTS.find(z=>z.id===x.sp.find(q=>sp.includes(q)));return {id:x.id,fe:x.en,fj:x.ja,sp:s.ja,rw:x.p+60}},
   ok:(q,e)=>e.x&&e.x.id===q.id},
 size:{en:'Bring me a fish bigger than {cm} cm.',ja:'{cm}cm より 大きい 魚を たのむよ。',hint:'ふつうの 影より 大きいのを ねらえ',k:1,
   mk(){const cm=pickL([25,30,35,40]);return {cm,rw:cm*3}},ok:(q,e)=>e.x&&!e.x.junk&&e.cm>(q.cm||30)},
 spot:{en:'Catch {k} fish at {se}.',ja:'{sj}で {k}ひき つってくれ。',k:3,
   mk(){const L=FISH_SPOTS.filter(s=>open_(s.id));const s=pickL(L);return {sp:s.id,se:s.en,sj:s.ja,k:pickL([2,3]),rw:90}},ok:(q,e)=>e.x&&!e.x.junk&&e.spot===q.sp},
 bait:{en:'Try the {be}. Catch {k} fish with it.',ja:'{bj}を ためしてみな。 それで {k}ひき。',k:2,
   mk(){const L=FISH_BAITS.filter(b=>!b.weak);const b=pickL(L);return {b:b.id,be:b.en,bj:b.ja,k:2,rw:80,gift:b.id==='worm'?null:b.id}},ok:(q,e)=>e.x&&!e.x.junk&&e.bait===q.b},
 night:{en:'Go fishing at night and catch one.',ja:'夜に つりを して 1ぴき つってきな。',hint:'浜辺の 時計が 19時を すぎたら 夜だ',k:1,
   mk(){return {rw:90}},ok:(q,e)=>e.x&&!e.x.junk&&e.night},
 words:{en:'Answer {k} words right while fishing.',ja:'つりで ことばを {k}こ 正解してくれ。',k:20,
   mk(){const k=pickL([15,20,30]);return {k,rw:k*4}},ok:(q,e)=>e.ok||0,add:1},
 trash:{en:'Please pick up some trash from the water.',ja:'水の 中の ごみを ひろって くれないか。',hint:'長ぐつや あきかんが ひっかかるんだ',k:1,
   mk(){return {rw:70,gift:'kira'}},ok:(q,e)=>e.x&&e.x.junk&&!e.x.gold},
 new:{en:'Find a fish you have never caught.',ja:'まだ つった ことの ない 魚を 見つけてきな。',hint:'釣り場や えさや 時間を かえてみな',k:1,
   mk(){return {rw:120,gift:'kira'}},ok:(q,e)=>e.x&&!e.x.junk&&e.first}};
const fill=(s,q)=>s.replace(/\{(\w+)\}/g,(m,k)=>q[k]!=null?q[k]:m);

function Q(){const r=F().rec();if(!r.q||r.q.day!==gday()){const kinds=Object.keys(KINDS),out=[],used=new Set();
    for(let t=0;t<30&&out.length<3;t++){const k=pickL(kinds);if(used.has(k))continue;const d=KINDS[k].mk();if(!d)continue;used.add(k);out.push({t:k,k:KINDS[k].k,...d,n:0})}
    r.q={day:gday(),L:out};sv()}
  r.q.L.forEach(q=>{if(q.t==='size'&&!q.cm)q.cm=30});
  return r.q}
const done=q=>q.n>=q.k;
const left=()=>Q().L.filter(q=>done(q)&&!q.got).length;

/* つりの 結果から: e={x,spot,bait,cm,night,first,ok} → 新しく たっせいした 依頼の 一覧 */
function hit(e){const out=[];let ch=false;
  Q().L.forEach(q=>{if(done(q))return;const K=KINDS[q.t],v=K.ok(q,e);if(!v)return;
    q.n=Math.min(q.k,q.n+(K.add?v:1));ch=true;if(done(q))out.push(q)});
  if(ch)sv();return out}
const note=L=>L.length?`<p class="note fqhit">📋 ゲンじいの 依頼 たっせい！ <b>${L.map(q=>esc(fill(KINDS[q.t].ja,q))).join('・')}</b> 🏪で うけとろう</p>`:'';

/* 釣具屋の メニューの ボタン */
const btn=()=>{const n=left();return `<button id="fspq">📋 依頼板 <small>${n?`<b class="fqnew">🎁${n}</b>`:Q().L.filter(done).length+'/'+Q().L.length}</small></button>`};
function bind(bk){const b=$('fspq');if(b)b.onclick=()=>{sf('tap');board(bk)}}

const THX=[["Great job! Here's your reward.","よくやった！ ほら、 お礼だ。"],["You did it! Thank you.","やったな！ ありがとうよ。"],["Wonderful! You're a real angler.","すばらしい！ 一人前の 釣り人だな。"]];
let bback=null;
function board(bk,msg){bback=bk||bback||(()=>FSHOP.open());const q=Q(),r=F().rec(),first=!r.qSeen;
  H.show('fshop',`<section class="pnl fsp fq">
    <div class="qtop"><button class="x" id="fqx" aria-label="もどる">←</button><b>📋 ゲンじいの 依頼板</b><span class="qn">🪙${ST.coins}</span></div>
    ${msg||''}
    <div class="fqlist">${q.L.map((x,i)=>{const K=KINDS[x.t],d=done(x);return `<div class="fqcard ${d?'ok':''} ${x.got?'got':''}">
      <p class="fqen en" data-i="${i}" data-notap>${esc(fill(K.en,x))}</p><p class="fqja" hidden>${esc(fill(K.ja,x))}${K.hint?`<small>💡 ${esc(fill(K.hint,x))}</small>`:''}</p>
      <div class="fqrow"><span class="fqbar"><i style="width:${Math.round(x.n/x.k*100)}%"></i></span><small>${x.n}/${x.k}</small>
      <span class="fqrw">🪙${x.rw}${x.gift?' '+F().BAIT[x.gift].ico:''}</span>
      ${x.got?'<b class="fqdone">うけとった</b>':d?`<button class="fqget" data-i="${i}">🎁 うけとる</button>`:''}</div></div>`}).join('')}</div>
    <p class="note">英文を タップすると 和訳。 依頼は 浜辺の 日が かわると 入れかわるよ</p>
    ${minaBox(first?'fq_first':left()?'fq_get':'fq_open',{})}
    <button id="fqbk" class="sub" data-back>もどる</button></section>`);
  if(first){r.qSeen=1;sv()}
  $('fqx').onclick=$('fqbk').onclick=()=>{sf('back');bback()};
  H.panel.querySelectorAll('.fqen').forEach(p=>p.onclick=()=>{const j=p.nextElementSibling;if(j)j.hidden=!j.hidden});
  H.panel.querySelectorAll('.fqget').forEach(b=>b.onclick=()=>{const x=q.L[+b.dataset.i];if(!x||x.got||!done(x))return;x.got=1;
    H.addCoins(x.rw);if(x.gift)F().addBait(x.gift,x.gift==='kira'?3:5);sv();sf('coinIn');
    try{RECENT.add('fquest',{t:x.t})}catch(e){}
    const [en,ja]=pickL(THX);
    board(bk,`<div class="gnbox"><span class="gnface"><img src="assets/fishshop/gen.png" alt="ゲンじい" onerror="this.parentNode.innerHTML=GEN_SVG"></span><p><span class="en">${esc(en)}</span><small>${esc(ja)} 🪙${x.rw}${x.gift?`・${esc(F().BAIT[x.gift].ja)}`:''}</small></p></div>`)})}

Object.assign(MINA_LINES,{
 fq_first:[['happy','ゲンじいの 依頼板！ 英語で たのまれごとが 3つ。 まずは 英語だけで 読んでみて、 わからなかったら タップで 和訳だよ'],['point','Can you 〜 for me? は「〜して くれる？」の おねがいの 形。 依頼板に よく 出てくるよ']],
 fq_open:[['smile','bring は「持ってくる」。 Bring me 〜 で「〜を 持ってきて」だよ'],['think','bigger than 〜 は「〜より 大きい」。 くらべる 形だね'],['point','依頼は できなくても へらないよ。 できたら ラッキー くらいで いいの']],
 fq_get:[['happy','たっせい した 依頼が あるよ！ 🎁 うけとろう'],['wow','ゲンじい よろこんでるね。 「Great job!」＝ よくやった！']]});
if(window.MINA_SENSE&&MINA_SENSE._rules)MINA_SENSE._rules.push(
 ['x_fquest',2,()=>{const r=F()&&F().rec();return r&&!r.qSeen&&(r.n||0)>=3?{}:null},()=>['📋 依頼板へ',()=>board(()=>H.home())]]);
Object.assign(MINA_LINES,{x_fquest:[['point','釣具屋さんに ゲンじいの 依頼板が あるよ。 英語の たのまれごとを かなえると お礼が もらえるの']]});

window.FQUEST={hit,note,btn,bind,board,list:()=>Q().L,left};
})();
