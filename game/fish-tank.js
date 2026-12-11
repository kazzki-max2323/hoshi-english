/* 🐠 釣具屋の 水そう（12/6 釣り 第4弾）
   - バケツの 魚（小・ふつうの 大きさ）を 8ひきまで 入れて ながめる。 大物は 入らない
   - 魚を タップ → 英語の 名前（🔊）と せつめい（タップで 和訳）・「海へ かえす」
   - 🪙 売る: 釣具屋で 売るのと 同じ 値段（FISH.info(id).p）
   - きろく: FISH.rec().tank = [id,…] */
(()=>{
const {S:ST,sfx:SFX}=BEACH;
const H=HE,esc=H.esc,$=id=>document.getElementById(id),pickL=a=>a[Math.random()*a.length|0];
const sf=k=>{try{SFX[k]&&SFX[k]()}catch(e){}};
const ML=(k,v)=>{try{return MINA.line(k,v||{})}catch(e){return ['smile','']}};
const minaBox=(k,v)=>{const [ex,tx]=ML(k,v);return tx?`<div class="kmina"><span class="lface">${MINA.face('m',ex)}</span><p>${tx}</p></div>`:''};
const sv=()=>{try{save()}catch(e){}};
const F=()=>window.FISH;
const MAX=8;
const tank=()=>{const r=F().rec();if(!Array.isArray(r.tank))r.tank=[];return r.tank};
const SELL_EN=['Thanks for the fish!','Nice one. Here is your money.','Good fish! Here you go.'];
const fits=x=>x&&!x.junk&&x.c!=='b'&&x.c!=='x';

const btn=()=>`<button id="fsptank">🐠 水そう <small>${tank().length}/${MAX}</small></button>`;
function bind(bk){const b=$('fsptank');if(b)b.onclick=()=>{sf('tap');open(bk)}}

let back=null,sel=-1;
function swim(i,id){const x=F().info(id);if(!x)return '';const s=x.c==='m'?62:44,top=10+((i*37)%62),dur=9+((i*7)%8),dl=-((i*3.3)%dur);
  return `<button class="ftf" data-i="${i}" style="--sz:${s}px;top:${top}%;animation-duration:${dur}s;animation-delay:${dl}s" aria-label="${esc(x.ja)}">${F().pic(x)}</button>`}
function open(bk,msg){back=bk||back||(()=>FSHOP.open());const T=tank(),L=F().rawList().filter(fits),r=F().rec(),first=!r.tankSeen;
  const x=sel>=0&&T[sel]?F().info(T[sel]):null;
  H.show('fshop',`<section class="pnl fsp ftp">
    <div class="qtop"><button class="x" id="ftkx" aria-label="もどる">←</button><b>🐠 水そう</b><span class="qn">${T.length}/${MAX}</span></div>
    <div class="ftank">${T.map((id,i)=>swim(i,id)).join('')}<i class="ftbub"></i><i class="ftbub b2"></i><i class="ftweed"></i>${T.length?'':'<p class="ftempty">まだ からっぽ</p>'}</div>
    ${x?`<div class="ftinfo"><p><b class="en">${esc(x.en)}</b> <button class="ksay" id="ftsay" aria-label="きく">🔊</button> <small>${esc(x.ja)}</small></p>
      <p class="en ftd" id="ftd" data-notap>${esc(x.d)}</p><small id="ftdj" hidden>${esc(x.dj)}</small>
      <div class="ftbtns"><button id="ftrel" class="sub">🌊 海へ かえす</button>${x.p>0?`<button id="ftsell" class="sub">🪙 売る <small>${x.p}まい</small></button>`:''}</div></div>`:''}
    ${msg||''}
    ${L.length&&T.length<MAX?`<p class="note">バケツの 魚を 入れる（大物は 入らないよ）</p><div class="ftadd">${L.map(x=>`<button class="ftin" data-id="${x.id}">${F().pic(x)}<small>${esc(x.ja)} ×${x.n}</small></button>`).join('')}</div>`:
      T.length>=MAX?'<p class="note">水そうは いっぱい。 魚を タップして 海へ かえすか 売ると あくよ</p>':'<p class="note">バケツに 小さな 魚が いると 入れられるよ</p>'}
    ${msg&&msg.includes('kmina')?'':minaBox(first?'ft_first':x?'ft_look':'ft_open',{w:x?x.en:''})}
    <button id="ftkbk" class="sub" data-back>もどる</button></section>`);
  if(first){r.tankSeen=1;sv()}
  $('ftkx').onclick=$('ftkbk').onclick=()=>{sf('back');sel=-1;back()};
  H.panel.querySelectorAll('.ftf').forEach(b=>b.onclick=()=>{sf('tap');sel=+b.dataset.i;open();const s=T[sel]&&F().info(T[sel]);if(s)try{H.say('es',s.en)}catch(e){}});
  if($('ftsay'))$('ftsay').onclick=()=>{try{H.say('es',x.en)}catch(e){}};
  if($('ftd'))$('ftd').onclick=()=>{const j=$('ftdj');j.hidden=!j.hidden};
  if($('ftrel'))$('ftrel').onclick=()=>{sf('step');const id=T.splice(sel,1)[0];sel=-1;sv();const y=F().info(id);
    open(null,`<p class="note">🌊 ${esc(y.ja)}を 海へ かえした。 <span class="en">"Bye, little ${esc(y.en)}!"</span></p>`)};
  if($('ftsell'))$('ftsell').onclick=()=>{const id=T[sel],y=F().info(id);if(!y||!(y.p>0))return;T.splice(sel,1);sel=-1;H.addCoins(y.p);sv();sf('coinIn');
    try{RECENT.add('tanksell',{id})}catch(e){}
    open(null,`<p class="note">🪙 ${esc(y.ja)}を 売って ${y.p}まい もらった。 <span class="en">"${esc(pickL(SELL_EN))}"</span></p>${minaBox('ft_sold',{w:y.en})}`)};
  H.panel.querySelectorAll('.ftin').forEach(b=>b.onclick=()=>{if(tank().length>=MAX)return;const id=b.dataset.id;if(!F().takeRaw(id))return;sf('pop');tank().push(id);sel=tank().length-1;sv();
    try{RECENT.add('tank',{id})}catch(e){}open()})}

Object.assign(MINA_LINES,{
 ft_first:[['happy','水そう！ つった 魚を 入れて ながめられるの。 タップすると 英語の 名前が 聞けるよ'],['point','tank は「水そう・タンク」。 fish tank で 魚の 水そうだよ']],
 ft_open:[['smile','ぷくぷく… ながめてると おちつくね'],['think','水そうの 魚は ずっと 名前を 見ていられるから、 覚えやすいよ'],['smile','「They are swimming.」＝ およいでるね。 ing で「〜している」']],
 ft_sold:[['smile','sell は「売る」。 I sold a fish. で「魚を 売った」だよ'],['point','sell の 過去形は sold。 tell → told と 同じ 形だね'],['happy','コインに なったね。 水そうが あいたから、 また つった 魚を 入れられるよ']],
 ft_look:[['smile','{w}、 かわいいね。 英語の せつめいも 読んでみて'],['point','{w}。 名前を 声に 出して 言ってみよう']]});

window.FTANK={btn,bind,open};
})();
