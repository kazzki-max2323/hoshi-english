/* 📔 釣り日記（12/6 釣り 第3弾）
   - 浜辺の 日（ST.gday）ごとに、 その日の つりが 英語の 日記に なる（自動）。 過去形の 動詞は 太字。 1文ずつ タップで 和訳
   - きろく: FISH.rec().diary[gday] = {d:日づけ, sp:{釣り場:1}, c:[[id,cm,はじめて]], esc:にげた数, wx:{r雨,n夜,d昼}, q:依頼の数, ck:[[id,料理名]]}
   - fishing.js の land/escape・fish-cook.js の cook から FDIARY.add() を よぶ。 60日 ぶんだけ のこす */
(()=>{
const {S:ST,sfx:SFX}=BEACH;
const H=HE,esc=H.esc,$=id=>document.getElementById(id),pickL=a=>a[Math.random()*a.length|0];
const sf=k=>{try{SFX[k]&&SFX[k]()}catch(e){}};
const ML=(k,v)=>{try{return MINA.line(k,v||{})}catch(e){return ['smile','']}};
const minaBox=(k,v)=>{const [ex,tx]=ML(k,v);return tx?`<div class="kmina"><span class="lface">${MINA.face('m',ex)}</span><p>${tx}</p></div>`:''};
const sv=()=>{try{save()}catch(e){}};
const F=()=>window.FISH;
const gday=()=>ST.gday||0;
const D=()=>{const r=F().rec();if(!r.diary)r.diary={};return r.diary};
function today(){const d=D(),k=gday();if(!d[k]){const t=new Date();d[k]={d:`${t.getMonth()+1}/${t.getDate()}`,sp:{},c:[],esc:0,wx:{},q:0,ck:[]};
    const ks=Object.keys(d).map(Number).sort((a,b)=>a-b);while(ks.length>60)delete d[ks.shift()]}
  return d[k]}
function add(t,v){try{const e=today();
  if(t==='catch'){e.sp[v.spot]=1;e.c.push([v.id,v.cm||0,v.first?1:0]);const h=(()=>{try{return SCENE.dbg().gh}catch(er){return 12}})();
    if(h>=19||h<5)e.wx.n=1;else e.wx.d=1;try{if(typeof rainKind==='function'&&rainKind()>0)e.wx.r=1}catch(er){}}
  else if(t==='esc'){e.sp[v.spot]=1;e.esc++}
  else if(t==='q')e.q+=v||1;
  else if(t==='ck')e.ck.push([v.id,v.dish]);
  sv()}catch(er){}}

/* 英文: *〜* が 過去形（太字）。 [英, 日] */
const art=en=>/^(The |Old |Moonlight |Blue )/.test(en)?'':/^[aeiou]/i.test(en)?'an ':'a ';
const nm=id=>{const x=F().info(id);return x?x:{en:id,ja:id}};
const listEn=a=>a.length<2?a.join(''):a.slice(0,-1).join(', ')+' and '+a[a.length-1];
function compose(e){const S=[],SP=Object.keys(e.sp).map(s=>F().SPOT[s]).filter(Boolean);
  if(e.wx.r)S.push(['It *rained* today, but I *went* fishing anyway.','きょうは 雨が ふった けど、 それでも つりに 行った。']);
  else if(e.wx.n&&!e.wx.d)S.push(['I *went* fishing at night. The stars *were* beautiful.','夜に つりに 行った。 星が きれい だった。']);
  else S.push([pickL(['It *was* a nice day for fishing.','The sea *was* calm today.']),'つり日和 だった。']);
  if(SP.length)S.push([`I *fished* at ${listEn(SP.map(s=>s.en))}.`,`${SP.map(s=>s.ja).join('と ')}で つりを した。`]);
  const C=e.c.filter(c=>{const x=nm(c[0]);return !x.junk}),J=e.c.filter(c=>nm(c[0]).junk&&!nm(c[0]).gold),G=e.c.filter(c=>nm(c[0]).gold);
  const nu=C.filter(c=>nm(c[0]).c==='x');
  if(!C.length)S.push(["I *didn't catch* anything today.",'きょうは 何も つれなかった。']);
  else if(C.length===1){const x=nm(C[0][0]);S.push([`I *caught* ${art(x.en)}${x.en}.`,`${x.ja}を つった。`])}
  else{const ids=[...new Set(C.map(c=>c[0]))].slice(0,3).map(nm);
    S.push([`I *caught* ${C.length} fish: ${listEn(ids.map(x=>art(x.en)+x.en))}${new Set(C.map(c=>c[0])).size>3?' and more':''}.`,`${C.length}ぴき つった。 ${ids.map(x=>x.ja).join('、')}${new Set(C.map(c=>c[0])).size>3?' など':''}。`])}
  const big=C.filter(c=>c[1]>0).sort((a,b)=>b[1]-a[1])[0];
  if(big&&C.length>1){const x=nm(big[0]);S.push([`The biggest one *was* ${art(x.en)}${x.en}. It *was* ${big[1]} cm long!`,`いちばん 大きかったのは ${x.ja}。 ${big[1]}cm も あった！`])}
  else if(big&&big[1]>=50){S.push([`It *was* ${big[1]} cm long!`,`${big[1]}cm も あった！`])}
  const fst=C.filter(c=>c[2]&&nm(c[0]).c!=='x').slice(0,2).map(c=>nm(c[0]));
  fst.forEach(x=>S.push([`It *was* my first ${x.en}!`,`はじめての ${x.ja} だった！`]));
  nu.forEach(c=>{const x=nm(c[0]);S.push([`I finally *caught* ${x.en}! I will never forget this day.`,`ついに ${x.ja}を つった！ この日は ぜったい わすれない。`])});
  if(G.length)S.push([`I *found* treasure: ${nm(G[0][0]).en}!`,`お宝を 見つけた： ${nm(G[0][0]).ja}！`]);
  if(J.length)S.push([`I also *picked up* some trash from the water.`,`水の 中の ごみも ひろった。`]);
  if(e.esc===1)S.push(['One fish *got* away.','1ぴき にげられた。']);else if(e.esc>1)S.push([`${e.esc} fish *got* away.`,`${e.esc}ひき にげられた。`]);
  if(e.q===1)S.push(['I *helped* Gen with one of his requests.','ゲンじいの 依頼を 1つ 手伝った。']);else if(e.q>1)S.push([`I *helped* Gen with ${e.q} requests.`,`ゲンじいの 依頼を ${e.q}こ 手伝った。`]);
  e.ck.slice(0,2).forEach(k=>{const x=nm(k[0]);S.push([`Marco *cooked* my ${x.en}. It *was* delicious!`,`マルコさんが ${x.ja}を 料理して くれた（${k[1]}）。 おいしかった！`])});
  S.push(C.length>=3?['I *was* tired, but very happy.','つかれた けど、 とても たのしかった。']:C.length?['I want to go fishing again tomorrow.','あしたも つりに 行きたいな。']:["Maybe I'll have better luck tomorrow.",'あしたは きっと つれるよね。']);
  return S}
const html=s=>esc(s).replace(/\*([^*]+)\*/g,'<b class="fjv">$1</b>');

let back=null;
function open(bk){back=bk||back||(()=>F().open());const d=D(),ks=Object.keys(d).map(Number).filter(k=>(d[k].c.length||d[k].esc)).sort((a,b)=>b-a);
  const r=F().rec(),first=!r.djSeen;
  const day=(k,i)=>{const e=d[k],S=compose(e);const body=S.map(([en,ja])=>`<p class="fjs"><span class="en" data-notap>${html(en)}</span><small hidden>${esc(ja)}</small></p>`).join('');
    const head=`🗓 ${esc(e.d)} <small>Day ${k}</small>${e.c.some(c=>nm(c[0]).c==='x')?' 👑':''}`;
    return i===0?`<div class="fjday"><h4>${head}</h4>${body}</div>`:`<details class="fjday mfold"><summary>${head}</summary>${body}</details>`};
  H.show('fish',`<section class="pnl fjp">
    <div class="qtop"><button class="x" id="fjx" aria-label="もどる">←</button><b>📔 釣り日記</b><span class="qn">${ks.length}日</span></div>
    ${ks.length?ks.slice(0,30).map(day).join(''):'<p class="note">まだ 日記は 白紙。 つりに 行くと、 その日の ことが 英語の 日記に なるよ</p>'}
    <p class="note">英文を タップすると 和訳。 <b class="fjv">太字</b>は 過去形の 動詞だよ</p>
    ${minaBox(first?'fj_first':'fj_open',{})}
    <button id="fjbk" class="sub" data-back>もどる</button></section>`);
  if(first){r.djSeen=1;sv()}
  $('fjx').onclick=$('fjbk').onclick=()=>{sf('back');back()};
  H.panel.querySelectorAll('.fjs').forEach(p=>p.onclick=()=>{const j=p.querySelector('small');if(j)j.hidden=!j.hidden})}

Object.assign(MINA_LINES,{
 fj_first:[['happy','釣り日記！ その日の つりが 英語の 日記に なるの。 自分の ことだから 読みやすいよ'],['point','日記は 過去形の れんしゅうに ぴったり。 go → went、 catch → caught みたいに 形が かわる 動詞に 注目してね']],
 fj_open:[['smile','catch の 過去形は caught。 「コート」みたいな 音だよ'],['think','get away で「にげる」。 got away は その 過去形だね'],['point','fish は 1ぴきでも 3びきでも fish。 sheep（ひつじ）と 同じ なかまだよ'],['smile','I want to 〜 は「〜したい」。 日記の さいごの 文、 読んでみてね']]});

window.FDIARY={add,open,compose};
})();
