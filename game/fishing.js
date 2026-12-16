/* 🎣 つり（12/6 第1弾 本格化。 企画書 https://claude.ai/artifact/7G22W6J6yj3mDrxZTpnFGs ・ データは game/fish-data.js ・ 釣具屋と図鑑は game/fish-shop.js）
   - 浜辺の 左の 岩場（#fshSpot）か 🔥たき火の 画面から。 釣り場（岩場・桟橋＝つれる 魚）と えさ（ことばの ジャンル）を えらんで なげる
   - 魚の 正体は つれるまで ひみつ。 見えるのは 影の 大きさと 引き。 影が 光ったら めずらしい 魚
   - ファイト: ことばの 問題を テンポよく 連続で（小魚6・ふつう10・大物15問）。 英→日・日→英・音だけ・○× を まぜる。 大物は 最後に 2択ラッシュ
     まちがい・時間切れは 1問 ふえるだけ（糸が ピンと はる）。 つづけて 3回（大物は 4回）で にげられる。 なくすのは えさ 1つだけ
   - ことばの レベル: 釣具屋で えらべる（ふだんは おまかせ＝ミナ先生の 判断 MINA.level()）。 おまかせ のときは 釣りの 直近30問の 正解率で
     85%こえ → 1つ上を 3わり、 50%未満 → 1つ下を 3わり。 苦手な ことばは 大きな 影の 魚に 出やすく、 よく 覚えた ことばは 出にくい
   - つった 魚は バケツ（FOOD.rec().fish.raw）→ 🔥たき火で 焼く（game/hunger.js）か 釣具屋で 売る。 図鑑に サイズと 魚拓
   - 12/6 ユーザー決定: ならべかえ問題なし・置き竿なし・テンポよく ポンポン・問題は 多め・魚を ふやす・えさは 店で 買う */
(()=>{
const {S:ST,sfx:SFX}=BEACH;
const H=HE,esc=H.esc,$=id=>document.getElementById(id),pickL=a=>a[Math.random()*a.length|0];
const sf=k=>{try{SFX[k]&&SFX[k]()}catch(e){}};
const ML=(k,v)=>{try{return MINA.line(k,v||{})}catch(e){return ['smile','']}};
const minaBox=(k,v)=>{const [ex,tx]=ML(k,v);return tx?`<div class="kmina"><span class="lface">${MINA.face('m',ex)}</span><p>${tx}</p></div>`:''};
const sv=()=>{try{save()}catch(e){}};
const LIST=FISH_LIST,BY={};LIST.forEach(x=>BY[x.id]=x);
const BAIT={};FISH_BAITS.forEach(b=>BAIT[b.id]=b);
const SPOT={};FISH_SPOTS.forEach(s=>SPOT[s.id]=s);
/* 12/6 Gemini の ドット絵（assets/fish/<id>.png 128px）。 読めなければ 絵文字 */
const pic=(x,c)=>x?`<img class="fpic ${c||''}" src="assets/fish/${x.id}.png" alt="${esc(x.ja)}" onerror="this.replaceWith(document.createTextNode('${x.ico}'))">`:'';
const QN={s:6,m:10,b:15,x:25},ESC={s:3,m:3,b:4,x:5},RUSH=5,RUSHX=8;
const R=()=>{const F=FOOD.rec();if(!F.fish||typeof F.fish!=='object')F.fish={};const r=F.fish;
  r.raw=r.raw||{};r.got=r.got||{};r.bait=r.bait||{};r.max=r.max||{};r.tk=r.tk||{};r.cnt=r.cnt||{};r.hist=r.hist||[];r.wh=r.wh||[];
  if(!r.sel||!BAIT[r.sel])r.sel='worm';if(!r.spot||!SPOT[r.spot])r.spot='rock';if(!r.lv)r.lv='auto';return r};
const gday=()=>ST.gday||0;
const GHr=()=>{try{return SCENE.dbg().gh}catch(e){return 12}};
const night=()=>{const h=GHr();return h>=19||h<5};
const month=()=>new Date().getMonth()+1;
const envKey=()=>{try{const e=FSCENE.env();if(R().spot==='cave')return null;if(e.wx==='snow')return 'fs_wxSnow';if(e.wx==='storm')return 'fs_wxStorm';if(e.wx==='fog')return 'fs_wxFog';if(Math.random()<.5)return null;if(e.wx==='rain')return 'fs_wxRain';if(e.tod==='dawn'||e.tod==='eve')return 'fs_mazume';return 'fs_ss_'+e.ss}catch(x){return null}};
const mazume=()=>{try{const t=FSCENE.env().tod;return t==='dawn'||t==='eve'}catch(e){return false}};
const raining=()=>{try{return typeof rainKind==='function'&&rainKind()>0}catch(e){return false}};
/* ---------- えさ ---------- */
function freeLeft(){const r=R();if(r.day!==gday()){r.day=gday();r.used=0}return Math.max(0,BAIT.worm.free-(r.used||0))}
const baitN=id=>(id==='worm'?freeLeft():0)+(R().bait[id]||0);
function baitLeft(){return FISH_BAITS.reduce((a,b)=>a+baitN(b.id),0)}
function useBait(id){const r=R();if(id==='worm'&&freeLeft()>0){r.used=(r.used||0)+1;lastSrc='free';return true}if((r.bait[id]||0)>0){r.bait[id]--;lastSrc='bag';return true}return false}
let lastSrc='';
function addBait(id,n){const r=R();r.bait[id]=(r.bait[id]||0)+n;sv()}
/* 釣り場は ⛏鉱山で 見つける 地図で ひらく（12/6）。 岩場だけ さいしょから */
const MAPF={pier:1,sand:2,river:4,sea:6,cove:8,stream:11,deep:14,lake:17,ice:21,mangrove:25,cave:30};
const maps=()=>{const r=R();if(!r.maps||typeof r.maps!=='object')r.maps={};return r.maps};
const spotOpen=id=>id==='rock'||!!maps()[id];
/* 地下 f階で 出る 地図（まだ もっていない・深いほど 先の 釣り場） */
function mapFor(f){const L=FISH_SPOTS.filter(s=>MAPF[s.id]&&MAPF[s.id]<=f&&!spotOpen(s.id));if(!L.length)return null;
  const none=!Object.keys(maps()).length;if(Math.random()>(none?.55:.22))return null;
  let tot=0;const W=L.map(s=>{const w=MAPF[s.id]**1.5;tot+=w;return w});let x=Math.random()*tot;for(let i=0;i<L.length;i++){x-=W[i];if(x<=0)return L[i].id}return L[L.length-1].id}
function giveMap(id){if(!SPOT[id])return false;if(spotOpen(id))return false;maps()[id]=gday()||1;sv();try{RECENT.add('fmap',{sp:id})}catch(e){}return true}
const openLine=id=>ML('fs_'+id+'Open',{})
/* ---------- バケツ（hunger.js も つかう） ---------- */
const rawList=()=>{const r=R();return Object.keys(r.raw).filter(id=>r.raw[id]>0&&BY[id]&&!BY[id].no).map(id=>({...BY[id],n:r.raw[id],where:BY[id].c==='b'?'つった 大物！':(SPOT[BY[id].sp[0]]||{ja:'岩場'}).ja+'で つった'}))};
function takeRaw(id){const r=R();if(!r.raw[id])return false;r.raw[id]--;if(r.raw[id]<=0)delete r.raw[id];sv();return true}
const eatable=()=>LIST.filter(x=>!x.no);
/* ---------- どの 魚が かかるか ---------- */
function weightOf(x,spot,bait){if(!x.sp.includes(spot))return 0;let w=x.w;
  if(x.mo&&!x.mo.includes(month()))w*=x.ev?0:.15;
  const n=night();if(x.t==='n'&&!n)w*=.25;if(x.t==='d'&&n)w*=.3;
  if(x.rain&&raining())w*=2.2;if(x.c==='b'&&mazume())w*=1.4;if(x.bt&&x.bt===bait)w*=2.5;if(bait==='kira'&&x.r>=3)w*=1.6;return w}
function pickCatch(spot,bait){const ws=LIST.map(x=>weightOf(x,spot,bait)),tot=ws.reduce((a,b)=>a+b,0);let r=Math.random()*tot;
  for(let i=0;i<LIST.length;i++){r-=ws[i];if(r<=0)return LIST[i]}return BY.goby}
/* いま この 釣り場で つれそうな 魚（図鑑の ヒントに つかう） */
const likely=(spot,bait)=>LIST.filter(x=>weightOf(x,spot,bait)>=x.w*.9);
/* ---------- ことばえらび ---------- */
const LVS=['es','jh','hs','adv'];
function accNow(){const h=R().hist;if(h.length<15)return null;return h.reduce((a,b)=>a+b,0)/h.length}
function baseLv(){const r=R();if(r.lv!=='auto'&&LVS.includes(r.lv))return r.lv;try{return CG.myLv()}catch(e){return 'es'}}
function lvFor(){const lv=baseLv(),i=LVS.indexOf(lv);if(R().lv!=='auto')return lv;const a=accNow();
  if(a!=null&&a>.85&&i<3&&Math.random()<.3)return LVS[i+1];if(a!=null&&a<.5&&i>0&&Math.random()<.3)return LVS[i-1];return lv}
function poolOf(lv,attrs){const C=CG,rec=new Set(R().wh);let p=C.W.filter(c=>c.lv===lv&&c.ja&&attrs.includes(c.a)&&!C.easy(c)&&!rec.has(c.id));
  if(p.length<12){const i=LVS.indexOf(lv);[LVS[i-1],LVS[i+1]].filter(Boolean).forEach(l=>{p=p.concat(C.W.filter(c=>c.lv===l&&c.ja&&attrs.includes(c.a)&&!C.easy(c)&&!rec.has(c.id)))})}
  if(p.length<8)p=p.concat(C.W.filter(c=>c.lv===lv&&c.ja&&!C.easy(c)&&!rec.has(c.id)));return p}
/* ✨ きらきら: 苦手な ことば（まちがえた ことが ある・★が ひくい 見たことの ある ことば）。 たりなければ ふつうの ことば */
function weakPool(){const C=CG,lv=lvFor(),i=LVS.indexOf(lv),ok=new Set(LVS.slice(0,i+2)),rec=new Set(R().wh);
  let p=C.W.filter(c=>c.ja&&ok.has(c.lv)&&!C.easy(c)&&!rec.has(c.id)&&C.weak(c.id));
  if(p.length<10)p=p.concat(C.W.filter(c=>{if(!c.ja||!ok.has(c.lv)||C.easy(c)||rec.has(c.id))return false;const st=C.star(c.id);return st>=1&&st<=2}));
  if(p.length<8)p=p.concat(poolOf(lv,['nat','ani','food','life','act','look']));return p}
function pickWords(n,bait,big){const C=window.CG;if(!C)return [];const attrs=BAIT[bait].a,out=[],used=new Set();const r=R();
  const WP=attrs?null:weakPool();
  for(let k=0;k<n*6&&out.length<n;k++){const P=WP||poolOf(lvFor(),attrs);if(!P.length)break;
    let c=null;if(big&&Math.random()<.35){const wk=P.filter(x=>C.weak(x.id));if(wk.length)c=pickL(wk)}
    c=c||pickL(P);if(used.has(c.id))continue;if(attrs&&C.star(c.id)>=4&&Math.random()<.7)continue;used.add(c.id);out.push(c.id)}
  r.wh.push(...out);if(r.wh.length>150)r.wh.splice(0,r.wh.length-150);return out}
/* ---------- 問題（12/16 ユーザー希望: ぜんぶ「英語の 声＋英語の 文字 → 和訳を えらぶ」。 テンポ重視）
   ふだんは 単語。 ときどき 🧩熟語（look for など・カードの 熟語/句動詞/イディオムの 本）と
   💬ひとこと（No way! / Take care. など 2〜4語の 決まり文句、 game/fish-phrase.js）が まざる。
   ラッシュは 単語だけ（2択・はやい） ---------- */
const IDBK=/熟語|句動詞|イディオム|make \/ take/;
let idCache=null;
function idiomPool(){const C=CG,lv=lvFor(),i=LVS.indexOf(lv),ok=new Set(i<=1?['jh']:LVS.slice(Math.max(1,i-1),i+1)),rec=new Set(R().wh);
  if(!idCache)idCache=C.W.filter(c=>c.ja&&/\s/.test(c.en)&&IDBK.test(c.bt||''));
  const all=idCache.filter(c=>ok.has(c.lv));return {all,p:all.filter(c=>!rec.has(c.id))}}
function phrasePool(){const lv=lvFor(),i=LVS.indexOf(lv),r=R(),rec=new Set(r.phw||[]);
  const own=(FISH_PHRASES[lv]||[]).map(x=>({en:x[0],ja:x[1],lv:'phrase',k:'ph'}));
  /* 1つ下の レベルも 少し まぜる（きほんの 言いかたは 何回 聞いても いい） */
  const low=i>0?(FISH_PHRASES[LVS[i-1]]||[]).map(x=>({en:x[0],ja:x[1],lv:'phrase',k:'ph'})):[];
  const all=own.concat(low.filter(()=>Math.random()<.35));return {all,p:all.filter(x=>!rec.has(x.en))}}
/* まちがいの 選択肢は 同じ なかま（熟語なら 熟語・ひとことなら ひとこと）から */
function choicesOf(ans,pool,n){const out=[ans],seen=new Set([ans]);const P=H.shuffle(pool.slice());
  for(const x of P){if(out.length>=n)break;if(!x.ja||seen.has(x.ja))continue;seen.add(x.ja);out.push(x.ja)}return H.shuffle(out)}
function kindNext(F){if(F.rushOn)return 'w';const lv=lvFor(),r=Math.random();
  if(F.lastK&&F.lastK!=='w')return 'w';   /* 熟語・ひとことは つづけない */
  const pi=lv==='es'?.08:.15,pp=.16;return r<pi?'id':r<pi+pp?'ph':'w'}
function mkQ(id,rush,kind){const C=CG,n=rush?2:3;
  if(kind==='id'){const {all,p}=idiomPool();if(p.length>=4){const wk=p.filter(c=>C.weak(c.id)),c=(wk.length&&Math.random()<.35)?pickL(wk):pickL(p);
      const I=C.info?C.info(c.id):c,ja=I.ja||c.ja;const r=R();r.wh.push(c.id);if(r.wh.length>150)r.wh.splice(0,r.wh.length-150);
      const ch=choicesOf(ja,all,n);return {t:'mean',k:'id',id:c.id,I:{...I,en:c.en,ja,lv:c.lv},top:`<span class="fqtag id">🧩 熟語</span><span class="fqen">${esc(c.en)}</span>`,ch,ans:ch.indexOf(ja),ms:4800}}}
  if(kind==='ph'){const {all,p}=phrasePool();if(p.length>=4){const r=R(),miss=p.filter(x=>(r.phm||{})[x.en]),x=(miss.length&&Math.random()<.4)?pickL(miss):pickL(p);
      r.phw=(r.phw||[]).concat(x.en);if(r.phw.length>60)r.phw.splice(0,r.phw.length-60);
      const ch=choicesOf(x.ja,all,n);return {t:'mean',k:'ph',id:null,I:x,top:`<span class="fqtag ph">💬 ひとこと</span><span class="fqen">${esc(x.en)}</span>`,ch,ans:ch.indexOf(x.ja),ms:5000}}}
  const q=C.quiz(id,{type:'mean',n:3,noEasy:1});
  if(rush){const wr=q.ch.filter((x,i)=>i!==q.ans);const ch=H.shuffle([q.ch[q.ans],wr[0]]);return {t:'mean',k:'w',id,I:q.I,top:`<span class="fqen">${esc(q.I.en)}</span>`,ch,ans:ch.indexOf(q.ch[q.ans]),ms:2800}}
  return {t:'mean',k:'w',id,I:q.I,top:`<span class="fqen">${esc(q.I.en)}</span>`,ch:q.ch,ans:q.ans,ms:4200}}

/* ================================================================ 画面 */
let back=null,tm=null,tq=null;
const stop=()=>{clearTimeout(tm);clearTimeout(tq);tm=tq=null};
const F_addKira=()=>addBait('kira',3);
const BOAT_P=120;   /* 沖・入り江は ゲンじいの 小舟（浜辺の 1日 かしきり） */
const shCls=c=>({s:'小さな 影',m:'ふつうの 影',b:'大きな 影',x:'ヌシの 影'})[c];
/* 👑 ヌシの けはい: その 釣り場で 6しゅるい 以上・条件の 時間・きょう まだ いどんでいない */
function nushiNow(spot){const r=R();const x=LIST.find(z=>z.c==='x'&&z.sp[0]===spot);if(!x)return null;
  const kinds=LIST.filter(z=>z.sp[0]===spot&&z.c!=='x'&&!z.junk&&r.got[z.id]).length;if(kinds<6)return null;
  if((r.nday||{})[x.id]===gday())return null;
  const h=GHr(),n=night(),rn=raining();
  const ok={n:n,rain:rn||n,eve:h>=16&&h<19,day:h>=9&&h<16,dawn:rn||(h>=4&&h<7)}[x.nt];return ok?x:null}
function open(bk){back=bk||back||(()=>H.home());stop();inFight=false;const r=R(),L=rawList();
  if(!spotOpen(r.spot))r.spot='rock';const sel=baitN(r.sel)>0?r.sel:(FISH_BAITS.find(b=>baitN(b.id)>0)||{id:r.sel}).id;r.sel=sel;
  const tk=TK();
  const needBoat=!tk&&!!SPOT[r.spot].boat&&r.boat!==gday(),nushi=tk?null:nushiNow(r.spot);
  const left=baitN(sel),any=baitLeft(),newSpot=r.spot!=='rock'&&(r.spot==='pier'?!r.pierSeen:!(r.seen||{})[r.spot]);
  H.show('fish',`<section class="pnl fshp">
    <div class="qtop"><button class="x" id="fshx" aria-label="もどる">←</button><b>🎣 つり</b><span class="qn">${BAIT[sel].ico}${left}</span></div>
    ${tk?FTAIKAI.banner():''}
    <div class="fshtabs" ${tk?'hidden':''}>${FISH_SPOTS.filter(s=>spotOpen(s.id)).map(s=>`<button class="fshtab ${s.id===r.spot?'on':''}" data-sp="${s.id}">${s.ico} ${esc(s.ja)}</button>`).join('')}${FISH_SPOTS.some(s=>!spotOpen(s.id))?'<button class="fshtab fshlock" data-sp="">🗺️ ？？？</button>':''}</div>
    <div class="fshsea sp-${r.spot} ${night()?'nt':''}"><span class="fshrod">🎣</span><span class="fshline"></span><span class="fshflt">🔴</span><span class="fshshadow"></span></div>
    <div class="fshbaits">${FISH_BAITS.filter(b=>b.id==='worm'||b.id===sel||baitN(b.id)>0).map(b=>{const n=baitN(b.id);return `<button class="fshbait ${b.id===sel?'on':''}" data-b="${b.id}" ${n?'':'disabled'}><span>${b.ico}</span><b>${esc(b.ja)}</b><small>${esc(b.g)}</small><i>${n}</i></button>`}).join('')}</div>
    ${tk||!window.FBUDDY?'':FBUDDY.row()}
    <div id="fshq">${any?'':`<p class="note">えさが ないよ。 🏪 釣具屋さんで 買えるし、 ゴカイは 浜辺の 日づけが かわると また 5回 ぶん もらえるよ</p>`}</div>
    ${!needBoat&&left&&nushi?`<button id="fshnushi" class="big">👑 ヌシの けはい…！ <small>いどむ（25問）</small></button>`:''}
    ${tk?(tk.left>0?`<button id="fshcast" class="big">🎣 なげる <small>大会 のこり ${tk.left}回</small></button>`:`<button id="fshres" class="big">🏆 けっか 発表へ</button>`):needBoat?`<button id="fshboat" class="big">⛵ ゲンじいの 小舟を かりる <small>🪙${BOAT_P}・きょう 1日</small></button>`:left?'<button id="fshcast" class="big">🎣 なげる</button>':''}
    <div class="row fshsub"><button id="fshshop" class="sub">🏪 釣具屋</button><button id="fshzk" class="sub">📖 図鑑</button><button id="fshdj" class="sub">📔 日記</button>${L.length?'<button id="fshfire" class="sub">🔥 焼く</button>':''}</div>
    ${minaBox(!r.n?'fs_first':!tk&&!r.mapHint&&(r.n||0)>=3&&!Object.keys(maps()).length&&(r.mapHint=1)?'fs_mapHint':!tk&&(r.n||0)>=1&&!r.f10&&(r.f10=1)?'fs_more200':!any?'fs_out':!tk&&stock(r.spot)<.3&&Math.random()<.6?'fs_fewFish':newSpot?'fs_'+r.spot+'New':!tk&&!r.budSeen&&(r.n||0)>=5&&(r.budSeen=1)?'fs_buddy':needBoat?'fs_boat':nushi&&left?'fs_nushiNear':sel==='kira'?'fs_kira':['spoon','egi','jig'].includes(sel)&&Math.random()<.5?'fs_'+sel:envKey()||(night()?'fs_night':'fs_open'),{b:BAIT[sel].ja,g:BAIT[sel].g})}
    <button id="fshbk" class="sub">🏖️ 浜辺へ もどる</button></section>`);
  if(WIDE())try{const sec=H.panel.querySelector('.fshp'),sea=sec.querySelector('.fshsea'),sd=document.createElement('div');sd.className='fshside';[...sec.children].filter(e=>e!==sea&&!e.classList.contains('qtop')).forEach(e=>sd.appendChild(e));sec.appendChild(sd)}catch(e){}
  try{FSCENE.mount(H.panel.querySelector('.fshsea'),r.spot,night(),()=>fitSea())}catch(e){}
  try{const lb=H.panel.querySelector('.fshsea .fshenv');if(lb&&!tk)lb.textContent+='・魚 '+stockLv(r.spot)[0]}catch(e){}
  /* 「なげる」は 釣り場の 絵の 中・釣り人の 足もとに（スクロールしなくても おせる） */
  try{const sea=H.panel.querySelector('.fshsea');['fshcast','fshres'].forEach(id=>{const b=$(id);if(b&&sea){b.classList.add('fshin');b.style.top=FSCENE.castTop(r.spot)+'%';sea.appendChild(b)}})}catch(e){}
  if(newSpot){if(r.spot==='pier')r.pierSeen=1;else (r.seen=r.seen||{})[r.spot]=1;sv()}
  $('fshx').onclick=$('fshbk').onclick=()=>{sf('back');stop();H.home()};
  H.panel.querySelectorAll('.fshtab').forEach(b=>b.onclick=()=>{if(b.disabled)return;if(!b.dataset.sp){sf('tap');H.toast('🗺️ まだ 知らない 釣り場 <small>⛏️鉱山の 中で 釣り場の 地図を 見つけると 行けるよ。 深く もぐるほど 遠くの 釣り場</small>',3600);return}sf('tap');R().spot=b.dataset.sp;sv();open()});
  H.panel.querySelectorAll('.fshbait').forEach(b=>b.onclick=()=>{if(b.disabled)return;sf('tap');R().sel=b.dataset.b;sv();open()});
  $('fshshop').onclick=()=>{sf('tap');stop();try{FSHOP.open(()=>open())}catch(e){}};
  $('fshdj').onclick=()=>{sf('tap');stop();try{FDIARY.open(()=>open())}catch(e){}};
  $('fshzk').onclick=()=>{sf('tap');stop();try{FSHOP.zukan(()=>open())}catch(e){}};
  if($('fshfire'))$('fshfire').onclick=()=>{sf('tap');stop();try{HUNGER.camp()}catch(e){H.home()}};
  if(window.FBUDDY)FBUDDY.bindRow(()=>open());
  if($('fshcast'))$('fshcast').onclick=()=>cast();
  if($('fshres'))$('fshres').onclick=()=>{sf('open');FTAIKAI.result()};
  if($('fshnushi'))$('fshnushi').onclick=()=>{const x=nushiNow(R().spot);if(x)cast(x);else open()};
  if($('fshboat'))$('fshboat').onclick=()=>{if(ST.coins<BOAT_P){sf('wrong');H.toast(`🪙 コインが たりないよ <small>あと ${BOAT_P-ST.coins}まい</small>`);return}
    ST.coins-=BOAT_P;R().boat=gday();sv();H.head();try{SFX.buy()}catch(e){sf('tap')};H.toast('⛵ <span class="en">"Take good care of her!"</span> <small>だいじに たのむぞ！（ゲンじい）</small>');open()}}

const TK=()=>{try{return FTAIKAI.active()}catch(e){return null}};
/* スクロールしないで 遊べるように 釣り場の 絵の 高さを 画面に あわせる（ファイト中も 投げる前も） */
/* 12/6 ユーザー「PC も スマホの ように 上に 浜辺・下半分で 釣り」→ 広い 画面では 下に 横長の パネル（左に 釣り場・右に えさ や ボタン） */
const WIDE=()=>matchMedia('(min-width:760px) and (min-height:520px)').matches;
function fitSea(){const P=H.panel,sea=P&&P.querySelector('.fshsea');if(!sea||!sea.classList.contains('fsc'))return;
  if(WIDE()&&P.querySelector('.fshside')){const h=Math.round(Math.max(240,innerHeight*.5-56)),w=Math.round(Math.max(460,Math.min(h*1.9,innerWidth-400,1000)));
    P.querySelector('.fshp').style.setProperty('--fsw',w+'px');P.querySelector('.fshp').style.setProperty('--fsh',h+'px');sea.style.height=h+'px';
    try{FSCENE.fit();const cb=['fshcast','fshres'].map(i=>$(i)).filter(b=>b&&b.classList.contains('fshin'));cb.forEach(b=>b.style.top=FSCENE.castTop(R().spot)+'%')}catch(e){}return}
  /* 12/6 ユーザー「釣り画面が 小さくならないで」→ 投げる前・待つ・ファイト・結果で いつも 同じ 大きさ（横:縦 1.25 まで・画面に 入る 高さ）。 下の えさ・ボタンは 下へ */
  const box=(P.offsetParent||document.body).clientHeight-64,head=sea.getBoundingClientRect().top-P.getBoundingClientRect().top+P.scrollTop;
  const h=Math.max(150,Math.min(box-head-16,Math.round(sea.clientWidth/1.25)));sea.style.height=h+'px';
  try{FSCENE.fit();const cb=['fshcast','fshres'].map(i=>$(i)).filter(b=>b&&b.classList.contains('fshin'));cb.forEach(b=>b.style.top=FSCENE.castTop(R().spot)+'%')}catch(e){}}
addEventListener('resize',()=>{if(H.screen==='fish')setTimeout(fitSea,60)});
/* ---------- 待ち時間（12/6 ユーザー「Hit を 待つ 時間も 釣りの 楽しみ。 魚が 多い時 平均 1〜3分、 同じ 場所で つると 減って 長く なる」）
   釣り場ごとの 魚の けはい stk（1＝いっぱい）。 1回 つると −0.12、 にげられると −0.05、 本当の 時間 1分で +0.04 もどる */
const stock=sp=>{const r=R(),o=(r.stk=r.stk||{})[sp];if(!o)return 1;return Math.min(1,o.v+(Date.now()-o.t)/60000*.04)};
const takeStock=(sp,d)=>{const r=R();(r.stk=r.stk||{})[sp]={v:Math.max(0,stock(sp)-d),t:Date.now()}};
const stockLv=sp=>{const v=stock(sp);return v>.75?['🐟🐟🐟','多い']:v>.4?['🐟🐟','ふつう']:['🐟','少ない']};
function waitMs(sp,force){const k=window.FISH_WAIT_SCALE||1;if(force)return (15+Math.random()*25)*1000*k;if(TK())return (8+Math.random()*30)*1000*k;
  let mean=110+200*(1-stock(sp));try{if(mazume())mean*=.75}catch(e){}if(raining())mean*=.85;
  const sec=Math.max(6,Math.min(600,-Math.log(1-Math.random()*.999)*mean));return sec*1000*k}
const WAIT_EN=[['Fishing takes patience.','つりには がまんが ひつよう。'],['Good things come to those who wait.','まつ 人には いい ことが ある。'],['The sea is calm today.','きょうの 海は おだやか。'],['I can hear the waves.','波の 音が 聞こえる。'],['Is something coming?','なにか 来てる？'],['Wait for it...','もう ちょっと まって…'],['Keep your eyes on the float.','浮きから 目を はなさないで。'],['Take it easy.','のんびり いこう。'],['What a nice breeze!','いい 風！'],['The fish are thinking.','魚が まよってるのかも。']];
let wtk=null;
let inFight=false;const radioOk=()=>!inFight;
/* 🎣 HIT！の 音と ふるえ（12/6 ユーザー「ヒットしたとき 何か 音と 演出」）。 キラキラは 使わない */
function hitSnd(big){try{if(typeof tone!=='function'||typeof noise!=='function')return sf('pop');
  noise(.05,{v:.09,type:'highpass',f:3800,attack:.002});                         /* ビシッ（糸が はる） */
  tone(big?70:95,.22,'sine',.14,0,big?38:55);                                    /* ドン */
  noise(.38,{v:.07,type:'lowpass',f:2400,f2:280,delay:.03,attack:.004});          /* ザバッ（しぶき） */
  const N=big?[[392,.05],[523,.12],[784,.2]]:[[659,.06],[988,.13],[1319,.21]];
  N.forEach(([f,d],i)=>tone(f,i===2?.26:.09,big?'sawtooth':'square',big?.032:.036,d));
  if(big)tone(196,.42,'sawtooth',.03,.2);
 }catch(e){}}
function hitFx(fish){const big=fish&&(fish.c==='b'||fish.c==='x'||fish.r>=4);hitSnd(big);
  try{navigator.vibrate&&navigator.vibrate(big?[80,50,160]:[70,40,90])}catch(e){}
  try{const p=H.panel.querySelector('.fshsea');if(p){p.classList.remove('fshhit');void p.offsetWidth;p.classList.add('fshhit')}}catch(e){}try{const w=H.panel.querySelector('.fshwait');if(w)w.innerHTML='🎣 <b>かかった！</b>'}catch(e){}}
const radioHush=()=>{inFight=true;try{HE.radioQuiet()}catch(e){}};
function cast(force){const r=R(),bait=r.sel,spot=r.spot;if(TK()){if(TK().left<=0)return open();FTAIKAI.use();lastSrc=''}else if(!useBait(bait))return open();sv();sf('tap');
  const fish=force||pickCatch(spot,bait);if(force){(r.nday=r.nday||{})[force.id]=gday();sv()}
  const sec=H.panel.querySelector('.fshp');sec.dataset.stay=1;
  H.panel.querySelectorAll('#fshcast,#fshnushi,.fshsub,#fshbk,#fshx,.kmina,.fshtabs,.fshbaits,.fbrow').forEach(e=>e.hidden=true);
  {const n=H.panel.querySelector('.qtop .qn');if(n)n.textContent=BAIT[bait].ico+baitN(bait)}
  const sea=H.panel.querySelector('.fshsea'),q=$('fshq');sea.classList.add('cast');try{FSCENE.set('cast')}catch(e){}
  q.innerHTML='<p class="note fshwait">… しーん …</p>';
  if(sea.classList.contains('fsc')){sea.classList.add('fin');sea.appendChild(q)}
  floatStart(sea);
  /* まつ（しーん… → ちょん？ → 影が よってくる） */
  const d2=1300+Math.random()*1200,WT=waitMs(spot,force),t0=Date.now();let ph=-1,nextNib=t0+15000+Math.random()*25000,talked=0;
  q.innerHTML='<p class="note fshwait"><span class="fwt">… しーん …</span> <small class="fwc">0:00</small></p>'+(TK()||force?'':'<button id="fshup" class="fshup" data-notap>🎣 しかけを あげる</button>');
  clearInterval(wtk);wtk=setInterval(()=>{if(H.screen!=='fish'||!q.querySelector('.fwc')){clearInterval(wtk);return}const e=(Date.now()-t0)/1000|0;q.querySelector('.fwc').textContent=(e/60|0)+':'+String(e%60).padStart(2,'0');
    if(e>=25&&(e-25)%40===0){ph=(ph+1)%WAIT_EN.length;const [en,ja]=WAIT_EN[(ph*7+((t0/1000)|0))%WAIT_EN.length];const w=q.querySelector('.fwt');if(w){w.innerHTML=`<b class="en">${esc(en)}</b> <small>${esc(ja)}</small>`}}
    if(Date.now()>nextNib&&Date.now()<t0+WT-4000){nextNib=Date.now()+30000+Math.random()*40000;try{FSCENE.set('nibble')}catch(er){}const w=q.querySelector('.fwt');if(w)w.innerHTML='… ちょん？ …';sf('tap')}
    if(!talked&&e>=45&&Math.random()<.04){talked=1;const [ex,tx]=ML('fs_waiting',{});if(tx){const m=document.createElement('div');m.className='fmina';m.innerHTML=`<span class="lface">${MINA.face('m',ex)}</span><p>${tx}</p>`;sea.appendChild(m);setTimeout(()=>m.remove(),5000)}}},1000);
  {const up=$('fshup');if(up)up.onclick=()=>{clearTimeout(tm);clearInterval(wtk);sf('back');const rr=R();if(lastSrc==='free')rr.used=Math.max(0,(rr.used||0)-1);else if(lastSrc==='bag')rr.bait[bait]=(rr.bait[bait]||0)+1;sv();try{FSCENE.set('idle')}catch(e){}open()}}
  tm=setTimeout(()=>{clearInterval(wtk);if(H.screen!=='fish')return;radioHush();try{FSCENE.set('come',{c:fish.c,r:fish.r,id:fish.junk?'':fish.id,ms:d2})}catch(e){}const sh=sea.querySelector('.fshshadow');sh.className=`fshshadow c-${fish.c} ${fish.r>=4?'glow':''} come`;
    q.innerHTML=`<p class="note fshwait">${fish.c==='x'?'👑 海が ざわめいた… ヌシだ！！':fish.r>=4?'✨ 影が 光ってる…！':shCls(fish.c)+'が よってきた…'}</p>`;
    tm=setTimeout(()=>{if(H.screen!=='fish')return;sea.classList.remove('cast');sea.classList.add('bite');try{FSCENE.set('bite')}catch(e){}hitFx(fish);tm=setTimeout(()=>{if(H.screen!=='fish')return;fight(fish,bait,spot)},950)},d2)},
    WT)}

/* ---------------------------------------------------------------- ファイト */
function fight(fish,bait,spot){const N=QN[fish.c],big=fish.c!=='s',words=pickWords(N+10,bait,big);
  if(!words.length){land(fish,spot,null);return}
  const F={fish,bait,spot,N,prog:0,row:0,i:0,miss:[],ok:0,ng:0,over:false};
  const q=$('fshq'),sea=H.panel.querySelector('.fshsea');
  q.innerHTML=`<div class="fgauge"><i style="width:0%"></i><span class="fgfish">🐟</span></div>
    <div class="ftense"><span>糸</span>${'<b></b>'.repeat(ESC[fish.c])}</div>
    <div id="fbox" class="fbox"></div>`;
  /* 問題と 答えは 釣り場の 絵の 中に 重ねる（ユーザー希望 12/6） */
  if(sea&&sea.classList.contains('fsc')){sea.classList.add('fin');sea.appendChild(q)}
  if(big||fish.r>=4){const [ex,tx]=ML(fish.c==='x'?'fs_nushiFight':fish.r>=4?'fs_glow':'fs_bigShadow',{});if(tx){const m=document.createElement('div');m.className='fmina';m.innerHTML=`<span class="lface">${MINA.face('m',ex)}</span><p>${tx}</p>`;sea.appendChild(m);setTimeout(()=>m.remove(),2600)}}
  const upd=()=>{const g=q.querySelector('.fgauge i');if(g)g.style.width=Math.round(F.prog/N*100)+'%';
    const gf=q.querySelector('.fgfish');if(gf)gf.style.left=`calc(${Math.round(F.prog/N*100)}% - 10px)`;
    q.querySelectorAll('.ftense b').forEach((b,i)=>b.classList.toggle('on',i<F.row));
    const sh=sea.querySelector('.fshshadow');if(sh)sh.style.setProperty('--p',(F.prog/N).toFixed(2));sea.classList.toggle('tense',F.row>=ESC[fish.c]-1);try{FSCENE.prog(F.prog/N,F.row>=ESC[fish.c]-1)}catch(e){}};
  const next=()=>{if(F.over||H.screen!=='fish')return;
    const rush=(fish.c==='b'&&N-F.prog<=RUSH)||(fish.c==='x'&&N-F.prog<=RUSHX);F.rushOn=rush;const kind=kindNext(F);
    let Q=null;if(kind!=='w'){try{Q=mkQ(null,rush,kind)}catch(e){Q=null}}
    if(!Q||Q.k==='w'){let id=words[F.i%words.length];F.i++;
      if(F.i>words.length){const more=pickWords(6,bait,big);if(more.length){words.push(...more);id=words[F.i-1]}}
      try{Q=mkQ(id,rush,'w')}catch(e){Q=null}}
    F.lastK=Q?Q.k:'w';if(Q&&Q.k!=='w')(F.kinds=F.kinds||[]).push(Q);if(!Q){F.prog++;upd();return F.prog>=N?win():next()}
    const box=$('fbox');if(!box)return;
    box.innerHTML=`${rush?'<p class="frush">⚡ ラッシュ！</p>':''}<div class="ftop">${Q.top}</div><span class="ftime"><i style="animation-duration:${Q.ms}ms"></i></span>
      <div class="fopts ${Q.ch.length===2?'two':''} ${Q.k!=='w'?'long':''}">${Q.ch.map((c,i)=>`<button class="fopt" data-i="${i}" data-notap>${esc(c)}</button>`).join('')}</div>`;
    let done=false;if(window.__FTEST)window.__FTEST=Q;
    const play=()=>{try{H.say(Q.I.lv||'es',Q.I.en)}catch(e){}};
    /* 英語は ぜんぶ 声で（出たとき すぐ）。 英語の 文字を タップしても もう いちど */
    play();{const en=box.querySelector('.ftop .fqen');if(en){en.setAttribute('data-notap','');en.onclick=play}}
    const ans=i=>{if(done||F.over)return;done=true;clearTimeout(tq);const ok=i===Q.ans;
      if(Q.id){try{CG.record(Q.id,ok)}catch(e){}}const r=R();if(Q.k==='ph'){r.phm=r.phm||{};if(ok){if(r.phm[Q.I.en]&&--r.phm[Q.I.en]<=0)delete r.phm[Q.I.en]}else r.phm[Q.I.en]=(r.phm[Q.I.en]||0)+2}r.hist.push(ok?1:0);if(r.hist.length>30)r.hist.splice(0,r.hist.length-30);
      box.querySelectorAll('.fopt').forEach((b,j)=>{b.disabled=true;if(j===Q.ans)b.classList.add('ok');else if(j===i)b.classList.add('ng')});
      if(ok){F.prog++;F.row=0;F.ok++;sf('correct');sea.classList.add('reel');try{FSCENE.set('reel')}catch(e){}setTimeout(()=>sea.classList.remove('reel'),250)}
      else{F.row++;F.ng++;F.miss.push(Q.I);sf('wrong');sea.classList.add('pull');try{FSCENE.set('pull')}catch(e){}setTimeout(()=>sea.classList.remove('pull'),400);
        if(Q.I){const o=fltPend.find(w=>w.I.en===Q.I.en);if(o)o.left=Math.max(o.left,4);else fltPend.push({I:Q.I,left:4+(Math.random()<.5?1:0)})}
        const an=document.createElement('p');an.className='fans';an.innerHTML=`<b class="en">${esc(Q.I.en)}</b> ＝ ${esc(Q.I.ja)}`;box.appendChild(an)}
      upd();
      if(F.prog>=N){setTimeout(win,ok?350:900);return}
      if(F.row>=ESC[fish.c]){setTimeout(lose,900);return}
      setTimeout(next,ok?280:1100)};
    box.querySelectorAll('.fopt').forEach(b=>b.onclick=()=>ans(+b.dataset.i));
    tq=setTimeout(()=>{if(!done)ans(-1)},Q.ms)};
  const win=()=>{if(F.over)return;F.over=true;stop();land(fish,spot,F)};
  const lose=()=>{if(F.over)return;F.over=true;stop();escape(F)};
  try{FBUDDY.cheer(sea)}catch(e){}
  upd();setTimeout(next,450);setTimeout(fitSea,520)}

/* まちがえた ことばは、 格闘の あと つぎの えものを まって 糸を たらして いる あいだに、
   釣り人の 頭から 「apple ＝ りんご」と ラジオの ことばみたいに ゆっくり ふわふわ 上がって 消える（ユーザー希望 12/12）。
   声は 出さない（読み上げ中の 会話を 止めない）。 まちの あいだに 出しきれなかった ことばは つぎの まちへ */
const fltPend=[];let fltT=0,fltFirst=0;
const waiting=()=>H.screen==='fish'&&!!document.querySelector('#fshq .fwc');
function floatStart(sea){clearTimeout(fltT);if(!fltPend.length)return;
  const tick=()=>{if(!waiting()||!fltPend.length)return;
    if(sea.querySelector('.fmina')){fltT=setTimeout(tick,1200);return}  /* ミナ先生・ミオの ふきだしと かさならない */
    /* 1つの ことばを 4〜5回（ユーザー希望 12/12）。 何こか あるときは じゅんばんに まぜる */
    const e=fltPend[0];if(floatWord(sea,e.I)){fltPend.shift();if(--e.left>0)fltPend.push(e)}fltT=setTimeout(tick,5000)};
  fltT=setTimeout(tick,2600)}
/* 吹き出しは body 直下の 重ね（#fwLayer）に 出して、 釣りの わくを こえて 画面の 上まで 上がる */
function fwLayer(){let l=$('fwLayer');if(!l){l=document.createElement('div');l.id='fwLayer';document.body.appendChild(l)}return l}
function floatWord(sea,I){try{const hp=FSCENE.headPos();if(!sea||!sea.classList.contains('fsc')||!hp||!I)return false;
  const R0=sea.getBoundingClientRect();if(!R0.width||!R0.height)return false;
  const lay=fwLayer(),d=document.createElement('div');d.className='fwfloat';d.setAttribute('data-notap','');d.innerHTML=`<div class="in"><b class="en">${esc(I.en)}</b><i>＝</i><span>${esc(I.ja)}</span></div>`;
  d.style.visibility='hidden';lay.appendChild(d);const dw=d.offsetWidth,dh=d.offsetHeight,VWp=innerWidth;
  /* 頭の まうえ（しっぽの 先が 頭の てっぺん）。 横は 画面から はみ出さない・しっぽは 頭を さす */
  const hx=R0.left+hp.x*R0.width,hy=R0.top+hp.y*R0.height-6;
  const L=Math.max(4,Math.min(VWp-dw-4,hx-dw/2)),T=hy-dh;
  d.style.left=L+'px';d.style.top=T+'px';d.style.setProperty('--tx',Math.max(14,Math.min(dw-14,hx-L))+'px');
  d.style.setProperty('--rise',-Math.round(T+dh+10)+'px');d.style.setProperty('--dx',(Math.random()<.5?-1:1)*(6+Math.random()*12|0)+'px');
  d.style.animationDuration=Math.round(Math.max(9,Math.min(15,(T+dh)/45)))+'s';d.style.visibility='';
  d.addEventListener('animationend',e=>{if(e.animationName==='fwRise')d.remove()});setTimeout(()=>d.remove(),16000);
  const r=R();if(!r.flt&&!fltFirst){fltFirst=1;r.flt=1;sv();setTimeout(()=>{if(!waiting())return;const [ex,tx]=ML('fs_floatFirst',{w:I.en,j:I.ja});if(tx){const m=document.createElement('div');m.className='fmina';m.innerHTML=`<span class="lface">${MINA.face('m',ex)}</span><p>${tx}</p>`;sea.appendChild(m);setTimeout(()=>m.remove(),4200)}},2400)}
  return true}catch(e){return false}}
/* 釣りの 画面を はなれたら 消す */
setInterval(()=>{if(H.screen!=='fish'){const l=$('fwLayer');if(l&&l.firstChild)l.innerHTML=''}},1000);

/* ---------------------------------------------------------------- 結果 */
function after(html){inFight=false;try{HE.rest(4000)}catch(e){}const q=$('fshq');if(!q)return;
  {const sea=q.parentNode;if(sea&&sea.classList.contains('fshsea')){sea.classList.remove('fin');const sub=H.panel.querySelector('.fshsub');if(sub)sub.parentNode.insertBefore(q,sub);else sea.after(q);setTimeout(fitSea,30)}}setTimeout(()=>{try{FBUDDY.bind()}catch(e){}},0);const r=R(),left=baitN(r.sel);
  const sec=H.panel.querySelector('.fshp');if(sec)delete sec.dataset.stay;const bx=$('fshx');if(bx)bx.hidden=false;
  const sea=H.panel.querySelector('.fshsea');if(sea){sea.className=`fshsea sp-${r.spot} ${night()?'nt':''} ${sea.querySelector('.fscv')?'fsc':''}`;const sh=sea.querySelector('.fshshadow');if(sh)sh.className='fshshadow'}
  if(TK()){const t=TK();q.innerHTML=html+FTAIKAI.banner()+`<div class="row fshnx">${t.left>0?`<button id="fshag" class="big">🎣 つぎ <small>のこり ${t.left}回</small></button>`:`<button id="fshres" class="big">🏆 けっか 発表へ</button>`}</div>`;
    if($('fshag'))$('fshag').onclick=()=>{sf('tap');open();setTimeout(()=>{const b=$('fshcast');if(b)b.click()},60)};
    if($('fshres'))$('fshres').onclick=()=>{sf('open');FTAIKAI.result()};pinAg();return}
  q.innerHTML=html+`<div class="row fshnx">${left?`<button id="fshag" class="big">🎣 もう いちど <small>${BAIT[r.sel].ico}${left}</small></button>`:''}<button id="fshdone" class="${left?'sub':'big'}">${left?'えさ・釣り場を かえる':'もどる'}</button></div>`;
  if($('fshag'))$('fshag').onclick=()=>{sf('tap');open();setTimeout(()=>{const b=$('fshcast');if(b)b.click()},60)};
  $('fshdone').onclick=()=>{sf('step');open()};pinAg()}
/* 「もう いちど」も 絵の 中の 釣り人の 足もとへ（スクロールしなくても つづけられる） */
function pinAg(){try{const sea=H.panel.querySelector('.fshsea.fsc');['fshag','fshres'].forEach(id=>{const b=$(id);if(b&&sea){b.classList.add('fshin');b.style.top=FSCENE.castTop(R().spot)+'%';sea.appendChild(b)}})}catch(e){}}
const dj=(t,v)=>{try{FDIARY.add(t,v)}catch(e){}};
const fq=e=>{try{const L=FQUEST.hit(e);if(L.length)dj('q',L.length);return FQUEST.note(L)}catch(er){return ''}};
function escape(F){try{FSCENE.set('escape')}catch(e){}if(!TK())takeStock(F.spot,.05);const I=F.miss[F.miss.length-1];try{FTAIKAI.add(null,0)}catch(e){}dj('esc',{spot:F.spot});const qn=fq({ok:F.ok,spot:F.spot,bait:F.bait});
  let bh='';try{bh=FBUDDY.esc()}catch(e){}
  after(qn+bh+`<p class="fshres">にげられた… 💨</p><p class="note">${shCls(F.fish.c)}${F.fish.c==='x'?'… また あした いどもう':F.fish.r>=4?'（光ってた！）':''}だった。 なくしたのは えさ 1つだけ</p>
    ${kindMina(F,'fs_miss')||minaBox('fs_miss',{w:I?I.en:'',j:I?I.ja:''})}`)}
/* 🧩熟語・💬ひとこと が はじめて 出た ときは ミナ先生が ひとこと。 ふだんも ときどき さっきの ひとことに ふれる */
function kindMina(F,key){const L=F&&F.kinds;if(!L||!L.length)return '';const r=R();r.kseen=r.kseen||{};
  for(const k of ['id','ph']){const Q=L.find(q=>q.k===k);if(Q&&!r.kseen[k]){r.kseen[k]=1;sv();return minaBox(k==='id'?'fs_idiomFirst':'fs_phraseFirst',{w:Q.I.en,j:Q.I.ja})}}
  if(key==='fs_got'&&Math.random()<.3){const Q=L.filter(q=>q.k==='ph').pop();if(Q)return minaBox('fs_gotPhrase',{w:Q.I.en,j:Q.I.ja})}
  return ''}
const sizeOf=x=>{const [a,b]=x.z,u=Math.random();return Math.round(a+(b-a)*Math.pow(u,1.7))};
const art=en=>en==='seaweed'?'some':/^[aeiou]/.test(en)?'an':'a';
function land(x,spot,F){try{FSCENE.set('land',{x})}catch(e){}const r=R();if(!TK())takeStock(spot,.12);r.n=(r.n||0)+1;const first=!r.got[x.id];r.got[x.id]=1;r.cnt[x.id]=(r.cnt[x.id]||0)+1;
  const cm=sizeOf(x),best=!x.junk&&cm>(r.max[x.id]||0);if(best){r.max[x.id]=cm;r.tk[x.id]={cm,sp:spot,d:new Date().toISOString().slice(0,10)}}
  if(!x.no)r.raw[x.id]=(r.raw[x.id]||0)+1;sv();
  try{RECENT.add('fish',{id:x.id,en:x.en,ja:x.ja,ico:x.ico})}catch(e){}
  if(x.no)sf('step');else{try{SFX.fanfare?SFX.fanfare(x.c==='b'||x.r>=3?2:1):sf('correct')}catch(e){sf('correct')}}
  const say=x.c==="x"?`I caught ${x.en}!`:x.junk?`I found ${art(x.en)} ${x.en}.`:x.no?`It's ${art(x.en)} ${x.en}!`:`I caught ${art(x.en)} ${x.en}!`;
  setTimeout(()=>{try{H.say('es',say)}catch(e){}},300);
  if(x.gold){try{H.addCoins(x.gold);SFX.buy&&SFX.buy()}catch(e){}}
  if(x.c==='x'){(r.nushi=r.nushi||{})[x.id]=(r.nushi[x.id]||0)+1;if(r.nushi[x.id]===1&&x.rw){H.addCoins(x.rw);try{F_addKira()}catch(e){}}sv()}
  const key=x.gold?'fs_treasure':x.c==='x'?(r.nushi[x.id]===1?'fs_nushiWin':'fs_nushiAgain'):first&&x.m?'fs_new':x.r>=4?'fs_rare':x.no?'fs_'+x.id:x.c==='b'?'fs_big':'fs_got';
  const unlock=null;const mw=F&&F.miss&&F.miss.length?F.miss[F.miss.length-1]:null,useMw=mw&&key==='fs_got'&&Math.random()<.5;
  dj('catch',{id:x.id,cm:x.junk?0:cm,spot,first});try{FTAIKAI.add(x,cm)}catch(e){}
  const qn=fq({x,spot,bait:r.sel,cm,night:night(),first,ok:F?F.ok:0});
  after(`<p class="fshcatch ${x.c==='b'||x.c==='x'?'big':''} ${x.r>=4?'rare':''}">${pic(x)}</p>
    ${x.c==='x'&&r.nushi[x.id]===1?`<p class="note fshopen">👑 ヌシを つりあげた！ お礼 🪙${x.rw}・✨きらきら 3回 ぶん</p>`:''}
    <p class="fshres">${x.gold?'お宝だ！！':x.junk?'あれ…？':x.c==='x'?'ヌシだ…！！！':x.r>=4?'まぼろしの…！！':x.c==='b'?'大物だ！！':'つれた！'} <b class="en">${esc(x.en)}</b><small>（${esc(x.ja)}）${first?' 🆕':''}</small></p>
    ${x.gold?`<p class="note fshopen">💎 🪙${x.gold} もらった！</p>`:''}${x.junk?'':`<p class="note fshcm">📏 ${cm} cm${best&&!first?' <b>自己ベスト！</b>':''}</p>`}
    <p class="note en fshsay">"${esc(say)}"</p>
    ${x.no?`<p class="note">${esc(x.no)}</p>`:`<p class="note">🪣 バケツへ（🔥焼くと 🍙+${x.hp}・🏪 売ると 🪙${x.p}）</p>`}
    ${F&&F.ok?`<p class="note fshw">ことば ${F.ok}問 正解${F.ng?`・まちがい ${F.ng}`:''}</p>`:''}
    ${(()=>{try{return FBUDDY.land(x,cm)}catch(e){return ''}})()}${qn}${unlock?`<p class="note fshopen">${unlock.ico} <b>${esc(unlock.ja)}</b>で 釣れるように なった！</p>`:''}
    ${(['fs_got','fs_big'].includes(key)&&!unlock&&kindMina(F,key))||(useMw?minaBox('fs_gotFloat',{w:mw.en,j:mw.ja,f:x.en}):minaBox(unlock?'fs_'+unlock.id+'Open':key,{w:x.en,j:x.ja,s:say,m:x.m||''}))}`)}

/* 浜辺の 左の 岩場に タップできる 🎣（絵の 岩は 背景。 位置は 浜辺の わくに あわせる） */
function spot(){let b=$('fshSpot');const w=$('window');if(!w)return;
  if(!b){b=document.createElement('button');b.id='fshSpot';b.setAttribute('aria-label','岩場で つり');b.textContent='🎣';w.appendChild(b);
    /* 12/6 Gemini の ドット絵の 目じるし（岩に 立てかけた 竿・浮き・バケツ）。 読めないと 🎣 のまま */
    {const im=new Image();im.onload=()=>{b.textContent='';b.classList.add('art');b.appendChild(im)};im.alt='';im.src='assets/fishshop/mark.png'}
    b.onclick=e=>{e.stopPropagation();if(H.screen!=='home')return;sf('open');open(()=>H.home())}}
  let d;try{d=SCENE.dbg()}catch(e){return}
  const k=d.k,wd=Math.round((b.classList.contains('art')?38:30)*k);
  b.style.width=b.style.height=wd+'px';b.style.fontSize=Math.round(20*k)+'px';b.style.left=Math.round(d.WW*(b.classList.contains('art')?.14:.155)-wd/2)+'px';b.style.top=Math.round(d.shore-d.WT-wd*.95)+'px';
  b.classList.toggle('off',H.screen!=='home');b.classList.toggle('has',baitLeft()>0)}
setTimeout(spot,700);addEventListener('resize',()=>setTimeout(spot,200));setInterval(spot,2500);
H.on&&H.on('home',()=>setTimeout(spot,80));

/* ================================================================ ミナ先生 */
Object.assign(MINA_LINES,{
 fs_first:[['happy','つりの はじまり！ 魚が かかったら ことばの 問題が つづけて 出るよ。 テンポよく 答えて 糸を まこう'],['point','何が かかったかは つりあげるまで ひみつ。 見えるのは 影の 大きさだけ。 ドキドキ するね']],
 fs_open:[['wow','水の 中まで 見えるね。 影が 浮きに 近づいてきたら… ドキドキ！ 大物ほど 竿が しなるよ'],['smile','いまは {b}。 {g}の ことばが 出るよ。 えさを かえると ことばの ジャンルも かわるの'],['think','季節や 時間で つれる 魚が かわるんだって。 夜にも 来てみてね'],['point','大きな 影ほど 問題が 多いよ。 まちがえても 1問 ふえるだけ。 あせらずね']],
 fs_night:[['smile','夜は なまず（catfish）や しゃこ（mantis shrimp）も 出てくるよ。 夜の 生きものは 目が いいんだって'],['smile','夜づり だね。 いか（squid）や あなご（conger eel）が 上がって きやすいよ'],['wow','夜の 桟橋には 長い 銀色の 魚が 来るんだって。 なんだろうね']],
 fs_out:[['smile','えさが なくなっちゃった。 🏪 釣具屋さんで 買えるよ。 ゴカイは あした また もらえるからね'],['point','つった 魚は 🔥たき火で 焼くか、 釣具屋さんで 売れるよ']],
 fs_pierNew:[['wow','桟橋は むれで 泳ぐ 魚と 大物の 場所。 pier は 「桟橋」 って いみだよ'],['happy','桟橋に 来たね！ 夜には 長い 魚、 夏には 大きな まるい 魚も 来るんだって']],
 fs_more200:[['wow','ゲンじいの 話だと、 見かける 生きものが また 200しゅ ふえたって！ ぜんぶで 600しゅ いじょう。 どの 釣り場にも 新顔が いるよ'],['happy','お宝も ふえたみたい。 「treasure hunt」＝ お宝さがし だね']],
 fs_more100:[['wow','ゲンじいが 言ってた。 海や 川で 見かける 生きものが 100しゅ ふえたって！ 渓流・深海・湖・流氷・マングローブ・地底湖に とくに 多いよ'],['happy','新しい 子が いっぱい。 「new faces」＝ 新しい 顔ぶれ だよ']],
 fs_mapHint:[['point','新しい 釣り場へは ⛏鉱山の 中で 🗺️釣り場の 地図を 見つけると 行けるよ。 深く もぐるほど 遠くの 釣り場の 地図が 出るの'],['smile','map は 地図。 fishing spot で 釣り場。 鉱山で 見つけたら 上の タブに ふえるよ']],
 fs_pierOpen:[['happy','釣り場の 地図だ！ 桟橋（pier）でも 釣れるように なったよ。 上の タブから えらんでね']],
 fs_bigShadow:[['wow','大きな 影！ 引きが 強いよ。 あわてず 読んでね'],['point','大物は 問題が 多いよ。 最後は ラッシュ！']],
 fs_glow:[['wow','影が 光ってる…！ めずらしい 魚かも！'],['happy','光る 影！ これは 図鑑に のる チャンスだよ']],
 fs_new:[['wow','はじめての {w}！ {m}'],['happy','🆕 {w}！ {m}']],
 fs_got:[['happy','{w}！ {j}の ことだよ。 たき火で 焼いても 売っても いいね'],['smile','「{s}」 自分で つった ものは とくべつだよね']],
 fs_big:[['wow','{w}！ すごい 大物！ 「What a big one!」＝ なんて 大きいの！'],['happy','大物だ〜！ 「a big catch」で 大漁・大物 って いみ。 catch は 名詞にも なるの']],
 fs_rare:[['wow','{w}…！ めったに 見られない 生きものだよ！ 図鑑に しっかり のったね'],['happy','まぼろしの {w}！ 「I can\'t believe it!」＝ しんじられない！']],
 fs_floatFirst:[['point','さっき まちがえた ことばが 頭の 上に ふわふわ うかんでるよ。 {w}＝{j}、 まつ あいだに ちらっと 見てね'],['smile','あ、 頭の 上を 見て！ {w}＝{j}。 まちがえた ことばは まつ あいだに ああやって うかぶの']],
 fs_gotFloat:[['smile','つれたね！ さっき まちがえた {w}、 「{j}」 だったよね。 つぎに 糸を たらしたら 頭の 上に うかぶから 見てね'],['happy','{f}、 ゲット！ まちがえた {w}＝{j} は、 つぎ まつ あいだに ふわふわ うかぶよ'],['think','さっき まちがえた ことば、 1つ 言える？ {w}＝{j}。 つぎ 出たら きっと とれるよ']],
 fs_idiomFirst:[['point','さっきの 🧩「{w}」は 熟語。 ことばが 2つ 3つ くっついて 「{j}」 って いみに なるの。 ばらばらに 訳すより かたまりで 覚えると 早いよ'],['smile','熟語も まざるように したよ。 「{w}」＝{j}。 声ごと かたまりで 耳に 入れてね']],
 fs_phraseFirst:[['happy','💬「{w}」＝{j}。 ふだん そのまま 使える ひとことも ときどき 出るよ。 聞こえたら 口で まねしてみて'],['point','ひとことは 文法より 音の かたまりで 覚えるのが いちばん。 「{w}」＝{j}、 言ってみよう']],
 fs_gotPhrase:[['smile','さっきの 「{w}」、 {j} だったね。 つぎ 使える 場面が あったら 言ってみて'],['happy','「{w}」＝{j}。 こういう ひとことが 言えると 会話が ぐっと 楽しく なるよ']],
 fs_miss:[['smile','おしい！ {w} は 「{j}」。 つぎは きっと つれるよ'],['think','にげられちゃった。 でも {w}＝{j} は 覚えたよね。 それが いちばんの 大物だよ']],
 fs_puffer:[['worry','ふぐ（pufferfish）は どくが あるから 食べちゃ だめ！ puff は 「ぷっと ふくらむ」 って いみだよ']],
 fs_boot:[['think','old boot… 長ぐつ だね。 ハズレ だけど、 浜辺が きれいに なったね']],
 fs_can:[['point','empty can ＝ からっぽの かん。 empty は 「からの」。 ひろって えらい！'],['smile','ごみ ひろいも 大事。 「Don\'t litter.」＝ ポイすて しないで、 だよ']],
 fs_starfish:[['smile','starfish！ star（星）＋fish だけど、 魚じゃ ないんだよ']],
 fs_jelly:[['worry','くらげは さされると いたいよ。 jellyfish も 魚じゃ ないの']],
 fs_hermit:[['smile','やどかり かわいいね。 hermit は 「ひとりで くらす 人」 だよ']],
 fs_cucumber:[['think','なまこ！ sea cucumber ＝ 海の きゅうり。 そっと かえそう']],
 fs_seahorse:[['wow','たつのおとしご！ seahorse ＝ 海の 馬。 かわいい！']],
 fs_sunfish:[['wow','まんぼう！ ocean sunfish だよ。 大きすぎて びっくり！']],
 fs_oarfish:[['wow','りゅうぐうのつかい…！ oarfish だよ。 まぼろしの 魚だ！']],
 fs_sandOpen:[['happy','釣り場の 地図だ！ 砂浜（the beach）でも つれるように なったよ。 なげづりで 砂の 中の 魚を ねらおう']],
 fs_riverOpen:[['wow','地図の おかげで 河口（the river mouth）が ひらいたよ。 mouth は「口」。 川の 口で 河口なの']],
 fs_sandNew:[['smile','砂浜は なげづり。 きす（sand whiting）や 平たい 魚が 多いよ'],['point','砂浜には 夜に 走る かにや、 しっぽに はりの ある えいも いるんだって。 気をつけてね']],
 fs_riverNew:[['wow','河口は 川と 海の 水が まざる ところ。 川の 魚も 海の 魚も 来るよ'],['smile','秋には さけ（salmon）が 川を のぼって くるんだって。 salmon の l は 読まないよ']],
 fs_buddy:[['happy','👫 リクや ミオと いっしょに つりも できるよ。 リクには 魚の 英語の 名前を 教えて あげてね'],['smile','ミオと 行くと 英語で おうえん して くれるよ']],
 fs_nushiNear:[['wow','…なんだか 水の 中が ざわざわ してる。 ヌシの けはい だよ！ 25問の 大勝負、 いどんでみる？'],['point','ヌシは 1日 1回。 にげられても えさ 1つだけ だから、 気楽に いこう']],
 fs_nushiFight:[['wow','ヌシだ…！ 25問の 長い ファイト。 最後の 8問は ラッシュだよ！'],['happy','あわてないで。 まちがえても 1問 ふえるだけ。 5回 つづけて まちがえなければ だいじょうぶ']],
 fs_nushiWin:[['wow','ヌシを つりあげた…！！ {w}！ これは 浜辺の 伝説に なるよ！'],['happy','すごすぎる！ 「legend」は 伝説。 今日から きみが 浜辺の legend だね']],
 fs_nushiAgain:[['happy','また ヌシに 会えたね。 {w}も きみの ことを 覚えてるかも']],
 fs_seaOpen:[['wow','地図の おかげで ゲンじいが 小舟を かして くれるって。 沖（the open sea）へ 出られるよ！']],
 fs_coveOpen:[['wow','地図の おかげで 小舟で 火山島の 入り江（cove）まで 行けるように なったよ。 cove は「小さな 入り江」だよ']],
 fs_seaNew:[['wow','沖は 大物の 海！ かつおや しいら、 まぼろしの かじきも いるんだって'],['point','沖では メタルジグが 大活躍。 まなびの ことば（learn）が 出るよ']],
 fs_streamOpen:[['happy','地図の おかげで 山の 渓流（mountain stream）でも つれるように なったよ。 stream は「小川・ながれ」だよ']],
 fs_streamNew:[['smile','渓流の 水は つめたくて すんでるね。 いわな（char）や やまめ（masu trout）が かくれてるよ'],['wow','渓流には まぼろしの いとう（taimen）も いるんだって…！']],
 fs_mazume:[['point','朝と 夕方は「まずめ」って いって、 大物が えさを 追いやすい 時間なの'],['smile','空の 色が きれいだね。 dawn は「夜明け」、 dusk は「夕ぐれ」']],
 fs_wxRain:[['smile','雨の 日は くろだいや なまずが 元気に なるよ。 「It\'s raining.」'],['think','rain の 音、 すきだな。 水面の わっかを 見てね']],
 fs_wxStorm:[['wow','かみなり！ thunder は 音、 lightning は 光の ほうだよ'],['think','あらしの 日は 波が 高いから 気をつけてね']],
 fs_wxSnow:[['wow','雪だ！ 「It\'s snowing.」 つめたい 水の 魚が 元気な 季節だよ'],['smile','snowflake は「雪の ひとひら」。 flake は 小さな かけら']],
 fs_wxFog:[['think','きりが 出てるね。 fog は「きり」、 foggy で「きりの こい」']],
 fs_ss_spring:[['smile','桜の 花びらが ふってくるね。 cherry blossom の 季節だよ'],['happy','春は 魚も 浅い 所に よってくるの。 spring は「春」と「ばね」と「いずみ」']],
 fs_ss_summer:[['smile','夏の 夜は ほたる（firefly）が とぶよ。 fire＋fly で「火の 虫」'],['happy','夏は 南の 色の 魚が ふえるよ。 図鑑の 季節の 生きものも 見てね']],
 fs_ss_autumn:[['smile','落ち葉が ひらひら…。 fall は「落ちる」で、 アメリカでは 秋も fall って 言うよ'],['happy','秋は さんまや さけの 季節。 図鑑の いちばん 上を 見てね']],
 fs_ss_winter:[['smile','さむいね。 冬は 流氷の海や 湖の 魚が おいしい 季節だよ'],['think','winter の 水は すんでて、 そこまで よく 見えるね']],
 fs_xmasworm:[['wow','クリスマスツリーみたいな 生きもの！ 12月 だけの 季節イベントだよ'],['happy','「Merry Christmas!」 海の 中にも ツリーが あるんだね']],
 fs_pumpkinseed:[['happy','ハロウィンの 魚！ 10月 だけの 季節イベントだよ。 「Trick or treat!」']],
 fs_heartcockle:[['happy','ハートの 貝…！ 2月 だけ。 「Happy Valentine\'s Day!」']],
 fs_mangroveOpen:[['wow','地図の おかげで 小舟で 南の 島の マングローブ（mangrove）まで 行けるよ'],['happy','マングローブは 海水でも そだつ 木。 根っこが 魚の おうちに なるの']],
 fs_mangroveNew:[['smile','根っこの あいだに 魚が いっぱい！ テッポウウオは 水鉄砲で 虫を おとすんだって'],['point','ヌシは 夕方に 出るって うわさ。 6しゅるい つったら 気配が するかも']],
 fs_caveOpen:[['wow','地図の おかげで 洞くつの おくの 地底湖（cave lake）が 見つかったよ'],['happy','cave は「洞くつ」。 光の ない 所で くらす ふしぎな 生きものが いるの']],
 fs_caveNew:[['wow','つららいしが きらきら…。 ここの 魚は 目が ない子も 多いんだよ'],['think','光が ないと 目を つかわないから だんだん 消えたんだって。 blind は「目の 見えない」']],
 fs_treasure:[['wow','お宝！ treasure は「たから」。 ea は「エ」で「トレジャー」'],['happy','「What a lucky day!」＝ なんて ラッキーな 日！']],
 fs_waiting:[['smile','待ってる あいだ ラジオも 聞けるよ。 浜辺の 答えを タップしてね（聞きながすだけでも だいじょうぶ）'],['smile','のんびり まとうね。 wait は「まつ」、 patience は「がまん づよさ」'],['think','魚は いま えさを 見てるのかも。 「Be patient.」＝ あせらないで'],['smile','同じ 場所で たくさん つると 魚が へって くるよ。 ほかの 釣り場も ためしてね'],['happy','待つ 時間も 釣りの 楽しみ。 波の 音を 聞いてみて']],
 fs_fewFish:[['think','ここは 魚が 少なく なってきたみたい。 少し 時間を おくか、 ほかの 釣り場へ 行くと いいよ']],
 fs_lakeOpen:[['wow','地図の おかげで 山の 湖（lake）が 開いたよ。 世界の 湖の 魚が まってる'],['happy','lake は「湖」、 pond は「池」。 大きさで 言い分けるよ']],
 fs_lakeNew:[['smile','しずかな 湖…。 パイクや パーチ、 びわ湖の 魚も いるよ'],['point','湖の ヌシは 雨か 夜に 出るって うわさ。 6しゅるい つったら 気配が するかも']],
 fs_iceOpen:[['wow','地図の おかげで 小舟で 北の 流氷の海（drift ice）まで 行けるよ'],['happy','drift は「ただよう」。 ただよう 氷で drift ice ＝ 流氷']],
 fs_iceNew:[['smile','さむ〜い！ 流氷の 上から つるんだね。 ほっけや けがに、 大きな みずだこも いるよ'],['think','冬は はたはたが 来るの。 季節イベントの 魚は その月 だけだから 見のがさないでね']],
 fs_deepOpen:[['wow','地図の おかげで ゲンじいの 小舟で 夜の 深海（deep sea）を ねらえるように なったよ'],['happy','deep は「深い」。 しずめる 糸の 先は どんな 生きものかな']],
 fs_deepNew:[['wow','まっくらな 海の そこ…。 光る 魚や ふしぎな 形の 生きものが いるよ'],['think','深海の 生きものは 食べられない子も 多いの。 図鑑に のこして そっと かえそうね']],
 fs_coveNew:[['happy','火山島の 入り江は あたたかい 海。 南の 色の 魚が いっぱい！'],['smile','入り江には ぶだい（parrotfish）や かくれくまのみ（clownfish）が いるよ']],
 fs_boat:[['smile','沖と 入り江へは ゲンじいの 小舟で。 1回 かりると 浜辺の きょう 1日 つかえるよ'],['point','boat は 小舟、 ship は 大きな 船。 rent a boat で「ボートを かりる」だよ']],
 fs_egi:[['smile','エギは きもちの ことば（heart）が 出るえさ。 いかや たこが 大好き！'],['point','squid jig ＝ いかの ための ルアー。 jig は ぴょこぴょこ うごかす ものの ことだよ']],
 fs_jig:[['smile','メタルジグは まなびと ことばの ジャンル。 沖の 大物が よく くうよ'],['point','metal は 金ぞく。 重いから 遠くまで とんで 深くまで しずむの']],
 fs_blueshark:[['wow','blue shark！ さめの 中でも 旅を する さめだよ。 そっと はなそうね']],
 fs_clownfish:[['happy','かくれくまのみ！ clown は ピエロ。 イソギンチャクに かえして あげようね']],
 fs_lionfish:[['worry','みのかさご！ lionfish の とげには どくが あるよ。 さわらないで！']],
 fs_boxfish:[['smile','box＋fish で はこふぐ。 四角くて かわいいね']],
 fs_kira:[['point','✨きらきらは 苦手な ことばが 出る えさ。 まちがえた ことばに もう いちど 会えるよ'],['happy','苦手な ことばで つると、 ちょっと めずらしい 魚が よって くるんだって']],
 fs_spoon:[['smile','スプーンは ようすの ことば（形容詞）。 big・quiet・bright みたいな ことばが 出るよ'],['point','ぎらっと 光る スプーンは 大きな 口の 魚が すき。 河口の らいぎょや バスに いいよ']],
 fs_stingray:[['worry','あかえい！ stingray の sting は「さす」。 しっぽの はりに 気をつけて！']],
 fs_sanddollar:[['smile','sand dollar ＝ 砂の ドル。 コインみたいで かわいいね']],
 fs_seaslug:[['smile','うみうし！ sea slug ＝ 海の なめくじ。 色が きれいだね']],
 fs_ghostcrab:[['smile','ghost crab！ 夜の 砂浜の おばけ かにだよ']],
 fs_turtle:[['happy','かめさん！ 川の かめは turtle、 陸の かめは tortoise だよ']],
 fs_umbrella:[['think','broken umbrella… こわれた かさ。 broken は break の 形だよ']],
 fs_bottle:[['think','glass bottle… ボトルメール かと 思った！ 浜辺の びんにも 手紙が あるかもね']]});
if(window.MINA_SENSE&&MINA_SENSE._rules)MINA_SENSE._rules.push(
 ['x_fishNew',2,()=>{const r=R();return !r.n&&FOOD.hp()<60?{}:null},()=>['🎣 岩場へ',()=>open(()=>H.home())]]);
Object.assign(MINA_LINES,{x_fishNew:[['point','浜辺の 左の 岩場で つりが できるよ。 つった 魚は たき火で 焼けるの'],['smile','おなかが すいたら 🎣つりも どうぞ。 魚の 英語の 名前も 覚えられるよ']]});

window.FISH={radioOk,spotOpen,mapFor,giveMap,openLine,MAPF,pic,open,rawList,takeRaw,baitLeft,baitN,addBait,eatable,info:id=>BY[id],LIST,BY,BAIT,SPOT,rec:R,likely,weightOf,month,night,baseLv,accNow};
})();
