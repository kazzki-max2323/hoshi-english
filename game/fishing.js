/* 🎣 岩場で つり（12/5 ユーザー「焚き火で 簡単に 食べ物が 手に入るのを 何とか したい。 釣り 出来たら 面白そう」→ 案A）
   - 浜辺の 左の 岩場（#fshSpot）か 🔥たき火の 画面から。 えさ 🪱 は 浜辺の 1日 5回（浜辺の 時計の 日が かわると もどる）
   - なげる → しーん… → ヒット！ 魚に ついた 英単語の いみを えらぶ（10びょう。 CG.quiz mean・きほん語なし）→ つれる
     つれた ものは その場で 英語の 名前を 見せて 読み上げ。 夜は いか・うなぎ・たこが 多い。 たまに 長ぐつ・あきかん（ハズレ）・ふぐ（にがす）
   - つった 魚は FOOD.rec().fish = {raw:{id:n}, day, used, n, got:{id:1}}。 🔥たき火（game/hunger.js）で 英語の 名前クイズ → 焼いて 🍙
   - 失敗なし: にげられても 何も なくさない。 ことばは CG.record で きろく */
(()=>{
const {S:ST,sfx:SFX}=BEACH;
const H=HE,esc=H.esc,$=id=>document.getElementById(id),pickL=a=>a[Math.random()*a.length|0];
const sf=k=>{try{SFX[k]&&SFX[k]()}catch(e){}};
const ML=(k,v)=>{try{return MINA.line(k,v||{})}catch(e){return ['smile','']}};
const minaBox=(k,v)=>{const [ex,tx]=ML(k,v);return tx?`<div class="kmina"><span class="lface">${MINA.face('m',ex)}</span><p>${tx}</p></div>`:''};
const sv=()=>{try{save()}catch(e){}};
const BAIT=5,TIME=10;
/* w=出やすさ（昼/夜）、 hp=焼いた ときの 🍙、 v=焼き方 */
const LIST=[
 {id:'sardine',ico:'🐟',en:'sardine',ja:'いわし',hp:12,v:'grilled',w:[10,6]},
 {id:'mackerel',ico:'🐟',en:'mackerel',ja:'さば',hp:18,v:'grilled',w:[9,5]},
 {id:'aji',ico:'🐟',en:'horse mackerel',ja:'あじ',hp:15,v:'grilled',w:[9,5]},
 {id:'goby',ico:'🐟',en:'goby',ja:'はぜ',hp:10,v:'grilled',w:[7,3]},
 {id:'rockfish',ico:'🐟',en:'rockfish',ja:'かさご',hp:16,v:'grilled',w:[5,6]},
 {id:'flounder',ico:'🐟',en:'flounder',ja:'ひらめ',hp:20,v:'grilled',w:[4,3]},
 {id:'bream',ico:'🐠',en:'sea bream',ja:'たい',hp:24,v:'grilled',w:[3,1]},
 {id:'yellowtail',ico:'🐟',en:'yellowtail',ja:'ぶり',hp:30,v:'grilled',w:[1.5,1],big:1},
 {id:'tuna',ico:'🐟',en:'tuna',ja:'まぐろ',hp:40,v:'grilled',w:[.5,.3],big:1},
 {id:'squid',ico:'🦑',en:'squid',ja:'いか',hp:18,v:'grilled',w:[2,9]},
 {id:'octopus',ico:'🐙',en:'octopus',ja:'たこ',hp:20,v:'grilled',w:[1.5,4]},
 {id:'eel',ico:'🐍',en:'eel',ja:'うなぎ',hp:26,v:'grilled',w:[.5,4]},
 {id:'shrimp',ico:'🦐',en:'shrimp',ja:'えび',hp:12,v:'grilled',w:[3,4]},
 {id:'crab',ico:'🦀',en:'crab',ja:'かに',hp:14,v:'grilled',w:[3,3]},
 {id:'seaweed',ico:'🌿',en:'seaweed',ja:'わかめ',hp:6,v:'toasted',w:[3,2]},
 /* ハズレ（食べられない） */
 {id:'puffer',ico:'🐡',en:'pufferfish',ja:'ふぐ',no:'どくが あるから 海に かえそう',w:[2,2]},
 {id:'boot',ico:'🥾',en:'old boot',ja:'古い 長ぐつ',no:'… だれの？ ごみは 持ちかえって すてよう',w:[2,2]},
 {id:'can',ico:'🥫',en:'empty can',ja:'あきかん',no:'ポイすては だめ。 ひろって すてておこう',w:[2,1]}];
const BY={};LIST.forEach(x=>BY[x.id]=x);
const R=()=>{const F=FOOD.rec();if(!F.fish||typeof F.fish!=='object')F.fish={raw:{},n:0,got:{}};F.fish.raw=F.fish.raw||{};F.fish.got=F.fish.got||{};return F.fish};
const gday=()=>ST.gday||0;
const night=()=>{let h=12;try{h=SCENE.dbg().gh}catch(e){}return h>=19||h<5};
function baitLeft(){const r=R();if(r.day!==gday()){r.day=gday();r.used=0}return Math.max(0,BAIT-(r.used||0))}
const rawList=()=>{const r=R();return Object.keys(r.raw).filter(id=>r.raw[id]>0&&BY[id]).map(id=>({...BY[id],n:r.raw[id],where:BY[id].big?'岩場で つった 大物！':'岩場で つった'}))};
function takeRaw(id){const r=R();if(!r.raw[id])return false;r.raw[id]--;if(r.raw[id]<=0)delete r.raw[id];sv();return true}
const eatable=()=>LIST.filter(x=>!x.no);
function pickCatch(){const n=night()?1:0,tot=LIST.reduce((a,x)=>a+x.w[n],0);let r=Math.random()*tot;for(const x of LIST){r-=x.w[n];if(r<=0)return x}return LIST[0]}
/* 魚に つく ことば: 先生の レベル（たまに 1つ上）、 きほんの ことばは のぞく */
const LVS=['es','jh','hs','adv'];
function wordId(){const C=window.CG;if(!C)return null;let lv='es';try{lv=C.myLv()}catch(e){}
  const i=Math.max(0,LVS.indexOf(lv));if(Math.random()<.2&&i<3)lv=LVS[i+1];
  const r=R();r.wh=r.wh||[];const rec=new Set(r.wh);
  let pool=C.W.filter(c=>c.lv===lv&&c.ja&&c.k!=='t'&&!(C.easy&&C.easy(c))&&!rec.has(c.id));if(!pool.length)pool=C.W.filter(c=>c.lv===lv&&c.ja);
  if(!pool.length)return null;const id=pickL(pool).id;r.wh.push(id);if(r.wh.length>120)r.wh.splice(0,r.wh.length-120);return id}

let back=null,tm=null;
const stop=()=>{clearTimeout(tm);tm=null};
function open(bk){back=bk||back||(()=>H.home());stop();const left=baitLeft(),L=rawList(),r=R();
  H.show('fish',`<section class="pnl fshp">
    <div class="qtop"><button class="x" id="fshx" aria-label="もどる">←</button><b>🎣 岩場で つり</b><span class="qn">🪱${left}</span></div>
    <div class="fshsea ${night()?'nt':''}"><span class="fshrod">🎣</span><span class="fshline"></span><span class="fshflt">🔴</span><span class="fshfx"></span></div>
    <div id="fshq">${left?`<p class="note">えさは あと <b>${left}</b>回。 ヒットしたら 魚に ついた 英語の いみを えらぼう（${TIME}びょう）</p>`
      :`<p class="note">きょうの えさは おしまい。 浜辺の 日づけが かわると また 5回 つれるよ</p>`}</div>
    ${left?'<button id="fshcast" class="big">🎣 なげる</button>':''}
    ${L.length?`<p class="note fshbag">🪣 バケツ: ${L.map(x=>`${x.ico}${esc(x.ja)}${x.n>1?'×'+x.n:''}`).join('　')}</p><button id="fshfire" class="sub">🔥 たき火で 焼く</button>`:''}
    ${minaBox(!r.n?'fs_first':left?(night()?'fs_night':'fs_open'):'fs_out',{})}
    <button id="fshbk" class="sub">🏖️ 浜辺へ もどる</button></section>`);
  $('fshx').onclick=$('fshbk').onclick=()=>{sf('back');stop();H.home()};
  if($('fshfire'))$('fshfire').onclick=()=>{sf('tap');stop();try{HUNGER.camp()}catch(e){H.home()}};
  if($('fshcast'))$('fshcast').onclick=cast}
function cast(){if(baitLeft()<=0)return open();const r=R();r.used=(r.used||0)+1;sv();sf('tap');
  const sec=H.panel.querySelector('.fshp');sec.dataset.stay=1;
  const sea=H.panel.querySelector('.fshsea'),q=$('fshq'),btn=$('fshcast');btn.hidden=true;
  H.panel.querySelectorAll('#fshfire,#fshbk,#fshx,.kmina').forEach(e=>e.hidden=true);
  {const n=H.panel.querySelector('.qtop .qn');if(n)n.textContent='🪱'+baitLeft()}
  sea.classList.add('cast');q.innerHTML='<p class="note fshwait">… しーん …</p>';
  tm=setTimeout(()=>{if(H.screen!=='fish')return;const id=wordId(),Q=id&&CG.quiz(id,{type:'mean',n:3,noEasy:1});if(!Q){land(null,true);return}
    sea.classList.remove('cast');sea.classList.add('bite');sf('mTrap');try{H.say(Q.say[0],Q.say[1])}catch(e){}
    q.innerHTML=`<p class="fshhit"><b>ヒット！</b> 魚に ことばが ついてる <span class="fshbar"><i style="animation-duration:${TIME}s"></i></span></p><div id="fshask"></div>`;
    let over=false,wrong=false;const fin=ok=>{if(over)return;over=true;stop();sea.classList.remove('bite');try{CG.record(id,ok)}catch(e){}
      if(ok)land(Q);else miss(Q,wrong)};
    CG.ask($('fshask'),Q,res=>fin(res.ok),{noHint:1,fast:1,quiet:1,onWrong:()=>{wrong=true;stop()}});
    tm=setTimeout(()=>{if(over||wrong||H.screen!=='fish')return;sf('wrong');fin(false)},TIME*1000)},1200+Math.random()*2200)}
function after(html){const q=$('fshq');if(!q)return;const left=baitLeft();
  const sec=H.panel.querySelector('.fshp');if(sec)delete sec.dataset.stay;const bx=$('fshx');if(bx)bx.hidden=false;
  q.innerHTML=html+`<div class="row fshnx">${left?`<button id="fshag" class="big">🎣 もう いちど <small>🪱${left}</small></button>`:''}<button id="fshdone" class="${left?'sub':'big'}">${rawList().length?'🔥 たき火で 焼く':'✔ おわり'}</button></div>`;
  if($('fshag'))$('fshag').onclick=()=>{sf('tap');open();setTimeout(()=>{const b=$('fshcast');if(b)b.click()},60)};
  $('fshdone').onclick=()=>{sf('step');if(rawList().length){try{return HUNGER.camp()}catch(e){}}open()}}
function miss(Q,shown){const I=Q.I;
  after(`<p class="fshres">にげられた… 💨</p>${shown?'':`<p class="note"><b class="en">${esc(I.en)}</b> ＝ ${esc(I.ja)}</p>`}${minaBox('fs_miss',{w:I.en,j:I.ja})}`)}
function land(Q,free){const x=pickCatch(),r=R();r.n=(r.n||0)+1;const first=!r.got[x.id];r.got[x.id]=1;
  if(!x.no)r.raw[x.id]=(r.raw[x.id]||0)+1;sv();
  try{RECENT.add('fish',{id:x.id,en:x.en,ja:x.ja,ico:x.ico})}catch(e){}
  if(x.no){sf('step')}else{try{SFX.fanfare?SFX.fanfare(x.big?2:1):sf('correct')}catch(e){sf('correct')}}
  const art=x.en==='seaweed'?'some':/^[aeiou]/.test(x.en)?'an':'a',say=x.no?`It's ${art} ${x.en}.`:`I caught ${art} ${x.en}!`;
  setTimeout(()=>{try{H.say('es',say)}catch(e){}},300);
  after(`<p class="fshcatch ${x.big?'big':''}">${x.ico}</p><p class="fshres">${x.no?'あれ…？':x.big?'大物だ！！':'つれた！'} <b class="en">${esc(x.en)}</b><small>（${esc(x.ja)}）${first?' 🆕':''}</small></p>
    <p class="note en fshsay">"${esc(say)}"</p>
    ${x.no?`<p class="note">${esc(x.no)}</p>`:`<p class="note">🪣 バケツへ（🔥たき火で 焼くと 🍙+${x.hp}）</p>`}
    ${Q&&!free?`<p class="note fshw">ついていた ことば: <b class="en">${esc(Q.I.en)}</b> ＝ ${esc(Q.I.ja)}</p>`:''}
    ${minaBox(x.no?'fs_'+x.id:x.big?'fs_big':'fs_got',{w:x.en,j:x.ja,s:say})}`)}

/* 浜辺の 左の 岩場に タップできる 🎣（絵の 岩は 背景。 位置は 浜辺の わくに あわせる） */
function spot(){let b=$('fshSpot');const w=$('window');if(!w)return;
  if(!b){b=document.createElement('button');b.id='fshSpot';b.setAttribute('aria-label','岩場で つり');b.textContent='🎣';w.appendChild(b);
    b.onclick=e=>{e.stopPropagation();if(H.screen!=='home')return;sf('open');open(()=>H.home())}}
  let d;try{d=SCENE.dbg()}catch(e){return}
  const k=d.k,wd=Math.round(30*k);
  b.style.width=b.style.height=wd+'px';b.style.fontSize=Math.round(20*k)+'px';b.style.left=Math.round(d.WW*.155-wd/2)+'px';b.style.top=Math.round(d.shore-d.WT-wd*.95)+'px';
  b.classList.toggle('off',H.screen!=='home');b.classList.toggle('has',baitLeft()>0)}
setTimeout(spot,700);addEventListener('resize',()=>setTimeout(spot,200));setInterval(spot,2500);
H.on&&H.on('home',()=>setTimeout(spot,80));

/* ================================================================ ミナ先生 */
Object.assign(MINA_LINES,{
 fs_first:[['happy','岩場で つり！ 魚に 英語の ことばが ついてるから、 いみが わかれば つれるよ。 えさは 1日 5回 ぶん'],['point','「つる」は catch。 つれたら 「I caught a fish!」。 catch → caught って 形が かわるのが ポイントだよ']],
 fs_open:[['smile','のんびり いこう。 ヒットしたら あわてずに ことばを 読んでね'],['think','夜は いかや うなぎが よく つれるんだって。 時間を かえて ためしてみてね'],['point','魚の 名前、 英語だと 知らない ものが 多いよね。 さばは mackerel、 いわしは sardine だよ']],
 fs_night:[['smile','夜づり だね。 いか（squid）や たこ（octopus）が 上がって きやすいよ'],['wow','うなぎは 英語で eel。 夜に よく 動く 魚なんだって']],
 fs_out:[['smile','きょうの えさは おしまい。 また あした ね。 おなかが すいたら 食堂も あるよ'],['point','つれた 魚は 🔥たき火で 焼けるよ。 名前を 英語で 言えたら おまけ つき']],
 fs_got:[['happy','{w}！ {j}の ことだよ。 たき火で 焼いて 食べよう'],['smile','「{s}」 自分で つった ものは とくべつ おいしいよね']],
 fs_big:[['wow','{w}！ すごい 大物！ 「What a big one!」＝ なんて 大きいの！'],['happy','大物だ〜！ 「a big catch」で 大漁・大物 って いみ。 catch は 名詞にも なるの']],
 fs_miss:[['smile','おしい！ {w} は 「{j}」。 つぎは きっと つれるよ'],['think','にげられちゃった。 でも {w}＝{j} は 覚えたよね。 それが いちばんの 大物だよ']],
 fs_puffer:[['worry','ふぐ（pufferfish）は どくが あるから 食べちゃ だめ！ puff は 「ぷっと ふくらむ」 って いみだよ'],['smile','ふくらんでる！ pufferfish の puff は ふくらむ こと。 そっと かえして あげようね']],
 fs_boot:[['think','old boot… 長ぐつ だね。 英語の まんがでも つりで 長ぐつが かかるのは お約束 なんだよ'],['smile','boot は 長ぐつや ブーツ。 ハズレ だけど、 浜辺が きれいに なったね']],
 fs_can:[['point','empty can ＝ からっぽの かん。 empty は 「からの」。 ひろって えらい！'],['smile','ごみ ひろいも 大事。 「Don\'t litter.」＝ ポイすて しないで、 だよ']]});
if(window.MINA_SENSE&&MINA_SENSE._rules)MINA_SENSE._rules.push(
 ['x_fishNew',2,()=>{const r=R();return !r.n&&FOOD.hp()<60?{}:null},()=>['🎣 岩場へ',()=>open(()=>H.home())]]);
Object.assign(MINA_LINES,{x_fishNew:[['point','浜辺の 左の 岩場で つりが できるよ。 つった 魚は たき火で 焼けるの'],['smile','おなかが すいたら 🎣つりも どうぞ。 魚の 英語の 名前も 覚えられるよ']]});

window.FISH={open,rawList,takeRaw,baitLeft,eatable,info:id=>BY[id],LIST,rec:R};
})();
