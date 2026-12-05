/* ⛏️ 単語の 鉱山（11/22 作りなおし 第4弾: ローグライク）。 入口は game/mine.js の MINE.open（道具の 記録も mine.js）
   - 1つの 階 = ことば 5つ × 2問（形は ランダム: 和訳・英語で・聞きとり・つづり・🔤ならべかえ）。 5つ 答えると 階段で 1階 下へ → 🏕️ 休憩所
   - 持っていない ことばも 出る（たくさん 練習する 場所）。 答えた ことばは 原石には ならない（進むために 答えるだけ）
   - ことばの レベル: lvAt（12/4 深さを ちぢめた）
   - まちがえると ❤が へる（深いほど 少し 多く）。 ❤0で たおれて 浜辺で 見つかる → 拾った 物・もっていった 物を ぜんぶ なくす
   - ローグライク: 階ごとに 分かれ道（明るい道・暗い道・水の道・トロッコ・光る 穴・かぎの 扉）。 ことば 1つごとに できごと
     （宝石・宝箱・🪨原石＝まだ ない カード・🎁宝カード（どの 階でも）・ここだけの アイテム・さけられない わな・しかけ・運だめし・行商人）
   - 🎒 アイテムは いつでも つかえる（問題の とちゅうでも）。 ここだけの アイテム 10種（DG_ITEMS）と 雑貨屋の 道具・食べ物
   - 5階ごとに 「区切り」が ひらく。 次から コインを はらって そこから はじめられる
   記録: C.rec().dg = {best, ck:{100:1}, runs, falls, it:{id:n}} */
(()=>{
const {S:ST,sfx:SFX}=BEACH;
const H=HE,esc=H.esc,$=id=>document.getElementById(id);
const C=CG,pickL=a=>a[Math.random()*a.length|0];
/* 12/5 he・you・the などの かんたんすぎる ことばは 鉱山の 問題にも 選択肢にも 出さない（CG.easy） */
const hard=c=>!C.easy||!C.easy(c),DQ=(id,o)=>C.quiz(id,{...o,noEasy:1});
const sf=k=>{try{SFX[k]&&SFX[k]()}catch(e){}};
const ML=(k,v)=>{try{return MINA.line(k,v||{})}catch(e){return ['smile','']}};
const DG=()=>{const r=C.rec();if(!r.dg||typeof r.dg!=='object')r.dg={best:0,ck:{},runs:0,falls:0,it:{}};r.dg.ck=r.dg.ck||{};r.dg.it=r.dg.it||{};return r.dg};
const save=()=>C.save();
const HPMAX=80;
/* 11/22: 下の 階へ 進むだけで ❤が へる（深いほど 多い）。 休憩所の たき火は 少しだけ */
const stepCost=f=>3;
/* 11/24 ユーザー「体力が 全然 へらない」: つるはしを ふるう（1問 答える）たびに ❤ -2（まちがいは いつもの ダメージだけ）。
   1階 ≒ 10問＋階段 ≒ ❤25 → まんたん 80 で 1回 5〜10分 くらい。 ほる つかれで ❤0 に なったら たおれずに 「へとへと」で ぜんぶ もちかえる */
const DIG=2;
const hp=()=>{try{return FOOD.hp()}catch(e){return D?D.hp0:HPMAX}};
const setHp=n=>{try{FOOD.setHp(n)}catch(e){if(D)D.hp0=n}};
/* 12/4 ユーザー決定: ❤（FOOD.hp）は 「🍙おなか」。 歩くと へる・食べ物で もどる。 戦いの HP は 鉱山の 中だけ（D.hp・歩くと 回復・レベルで ふえる） */
const php=()=>D?D.hp:0,pmax=()=>D?D.mhp:20,setPhp=n=>{if(D)D.hp=Math.max(0,Math.min(pmax(),Math.round(n)))};
const word=I=>String(I.en).split(',')[0].trim();
/* 12/4: 区切りは 5階ごと（地下5階 15コイン・10階 30…）。 前は 100階ごとで ほぼ とどかなかった */
const CKS=5;const ckCost=f=>f*3;

/* ================================================================ ここだけの アイテム */
const DG_ITEMS={
 compass:{ico:'🧭',n:'まよけの コンパス',s:'つぎの わなを 1回 よける（さけられない わなは むり）',r:1},
 clover:{ico:'🍀',n:'四つ葉の 化石',s:'つぎの できごと 3回が かならず いいこと（宝石・宝箱・原石…）',r:2},
 crystal:{ico:'💠',n:'いやしの 結晶',s:'❤を ぜんぶ 回復',r:3},
 candle:{ico:'🕯️',n:'青い ろうそく',s:'つぎの 分かれ道の 中身と、 その 階の 階段の 場所が 見える',r:1},
 feather:{ico:'🪶',n:'金の 羽',s:'つぎの 3回 まちがえても ❤が へらない・🔥れんさも 切れない',r:2},
 okey:{ico:'🗝️',n:'さびた かぎ',s:'かぎの 扉・宝箱が あけられる（かぎで あけた 宝箱は ミミックに ならない）',r:1},
 ladder:{ico:'🪜',n:'なわばしご',s:'いまの 階を とばして 下の 階へ（その 階の 宝は なし）',r:3},
 firefly:{ico:'🫙',n:'ほたるの びん',s:'いまの 問題の まちがいを 2つ 消す（えらぶ 問題で）',r:1},
 potion:{ico:'🧪',n:'元気の くすり',s:'HP +30',r:1},
 charm:{ico:'🧿',n:'しあわせの お守り',s:'この 階は できごとが 多く、 わなが 半分に',r:2},
 /* 11/23 ユーザー「鉱山の アイテムが いまいち」: 使いどころを 考える アイテムを 追加 */
 bomb:{ico:'💣',n:'ばくだん',s:'分かれ道で つかう。 かべを ふきとばして わなの ない 「かくし部屋」へ',r:2},
 orb:{ico:'🔮',n:'みらいの 水晶',s:'この 階の 地図が ぜんぶ 見える（階段・宝・見えない わなも）',r:2},
 mirror:{ico:'🪞',n:'ふたごの かがみ',s:'つぎの できごとが 2回 おきる。 いいことも 悪いことも…！',r:2},
 dice:{ico:'🎲',n:'やりなおしの サイコロ',s:'もっているだけで OK。 わなが 出たら 1回 ふりなおせる',r:2},
 beads:{ico:'📿',n:'ことだまの じゅず',s:'この 階は 正解するたびに ❤ +3',r:1},
 gpick:{ico:'⛏️',n:'金の つるはし',s:'この 階は 🔥れんさの ごほうびが 2ばい',r:2},
 /* 11/23 ユーザー「たまに レアアイテムが 出てほしい。 特別な ものとか」: ✨とくべつな 品（r:4）。 めったに 出ない・とても 強い・雑貨店で 高く 売れる */
 crown:{ico:'👑',n:'ドワーフの 王冠',s:'この 回は 帰るまで 宝石が ぜんぶ 2ばい',r:4,v:2400},
 dscale:{ico:'🐉',n:'竜の うろこ',s:'もっているだけで OK。 ❤0で たおれても 1回だけ ❤40で 立ちあがる',r:4,v:2000},
 hglass:{ico:'⏳',n:'時の 砂時計',s:'つぎの 5回 まちがえても ❤が へらない・🔥れんさも 切れない',r:4,v:1800},
 star:{ico:'🌟',n:'星の かけら',s:'つぎの できごとで かならず 🎁宝カードが 見つかる',r:4,v:3000},
 tear:{ico:'🧜',n:'人魚の なみだ',s:'❤ ぜんぶ 回復 ＋ この 階は 正解ごとに ❤ +3',r:4,v:1600},
 tome:{ico:'📕',n:'ことばの 古文書',s:'ひらくと 🪨原石が 3つ 出てくる',r:4,v:2200}};
const RW={1:10,2:5,3:2,4:0};
/* 12/4: 拾った ときは 英語の 名前だけ。 「これは なに？」に 答えると わかる（まちがえても わかる・つぎから 日本語） */
const ITEM_EN={compass:'Lucky Compass',clover:'Four-Leaf Fossil',crystal:'Healing Crystal',candle:'Blue Candle',feather:'Golden Feather',okey:'Rusty Key',ladder:'Rope Ladder',firefly:'Firefly Jar',potion:'Energy Potion',charm:'Lucky Charm',
 bomb:'Bomb',orb:'Crystal Ball',mirror:'Twin Mirror',dice:'Second-Chance Dice',beads:'Word Beads',gpick:'Golden Pickaxe',crown:"Dwarf King's Crown",dscale:'Dragon Scale',hglass:'Hourglass of Time',star:'Star Fragment',tear:"Mermaid's Tear",tome:'Ancient Book of Words'};
function identify(id,go){const t=DG_ITEMS[id],en=ITEM_EN[id]||t.n;tell('ident');try{H.say('es',en)}catch(e){}
  const ch=H.shuffle([id,...H.shuffle(Object.keys(DG_ITEMS).filter(k=>k!==id&&!isSp(k))).slice(0,2)]);
  card('❔',`なにかを 拾った！`,`<p class="en dgsign">"${esc(en)}"</p><p class="dghint">ラベルは 英語だけ… これは なに？</p>`,ch.map(k=>[esc(DG_ITEMS[k].n),()=>{const ok=k===id;
    if(ok){const v=5+Math.floor(D.floor/2);D.got.coins+=v;sf('correct')}else sf('wrong');
    card(t.ico,ok?`読めた！ ${t.n}`:`${t.n} だった`,`<p class="dghint">"${esc(en)}" ＝ ${esc(t.n)}</p><p>${esc(t.s)}</p>${ok?`<p>🪙 +${5+Math.floor(D.floor/2)}</p>`:''}<p class="note">鉱山でしか 手に 入らない アイテム。 🎒から いつでも つかえる</p>`,[['つづける',go]])}]))}
/* ✨ とくべつな 品を 見つけた */
function special(go,why){const id=pickL(SPECIAL),t=DG_ITEMS[id];D.got.it[id]=(D.got.it[id]||0)+1;itAdd(id);try{SFX.fanfare(3)}catch(e){sf('pickup')}
  const G=DG();G.sp=(G.sp||0)+1;save();tell('special');
  const L=pickL(MIO_SP);try{MIO.say(L[0])}catch(e){}
  card(t.ico,`✨ とくべつな 品！ ${t.n}`,`${why?`<p>${why}</p>`:''}<p>${esc(t.s)}</p><p class="dghint">めったに 見つからない 品。 雑貨店で 売ると 🪙${sellP(id).toLocaleString()}</p><p class="dgmio">📡 ミオ「<b>${esc(L[0])}</b>」<br><small>${esc(L[1])}</small></p>`,[['すごい！',go]],'sp')}
const MIO_SP=[["What?! That's a legend! I've only read about it in books!","えっ？！ それ 伝説の 品だよ！ 本でしか 見たこと ない！"],["Wow… it's shining. Please bring it home safe!","わあ… 光ってる。 ぜったい ぶじに もって帰ってきてね！"],["Boss, you're so lucky! Let me see it later!","店長、 運が いい！ あとで 見せてね！"]];
const SPECIAL=Object.keys(DG_ITEMS).filter(k=>DG_ITEMS[k].r===4);
const isSp=id=>(DG_ITEMS[id]||{}).r===4;
/* 雑貨店で 売る ねだん（ノラさんの 買いとり）: よく出る 25・ときどき 60・めずらしい 150・とくべつ v */
const sellP=id=>{const t=DG_ITEMS[id];return t?(t.v||({1:25,2:60,3:150}[t.r||1])):0};
/* 11/23: アイテムは めずらしさで 出やすさが ちがう（r 1=よく出る 2=ときどき 3=めずらしい） */
const itemPick=(skip=[])=>{const ks=Object.keys(DG_ITEMS).filter(k=>!skip.includes(k)),tot=ks.reduce((a,k)=>a+RW[DG_ITEMS[k].r||1],0);let x=Math.random()*tot;for(const k of ks){const w=RW[DG_ITEMS[k].r||1];if(x<w)return k;x-=w}return ks[0]};
const itN=id=>DG().it[id]||0;
/* 11/22: 拾った アイテムは 絵文字だけで なく タップで 名前と はたらきが わかる チップに */
const itChips=o=>Object.keys(o).filter(k=>o[k]>0&&DG_ITEMS[k]).map(k=>`<button class="dgchip ${isSp(k)?'sp':''}" data-iti="${k}">${DG_ITEMS[k].ico}<b>${DG_ITEMS[k].n}</b>${o[k]>1?`×${o[k]}`:''}</button>`).join('');
const bindChips=()=>H.panel.querySelectorAll('[data-iti]').forEach(b=>b.onclick=e=>{e.stopPropagation();const t=DG_ITEMS[b.dataset.iti];sf('pop');H.toast(`${t.ico} <b>${esc(t.n)}</b><small>${esc(t.s)}<br>🎒 アイテムから いつでも つかえる</small>`,4200)});
const itAdd=(id,n=1)=>{DG().it[id]=itN(id)+n;save()};
const itTake=id=>{if(!itN(id))return false;DG().it[id]--;if(DG().it[id]<=0)delete DG().it[id];save();return true};

/* ================================================================ 分かれ道 */
const PATHS=[
 {k:'bright',ico:'💡',n:'明るい 道',s:'あんぜん。 宝は 少なめ',ev:.5,trap:.08,tr:.8},
 {k:'dark',ico:'🌑',n:'暗い 道',s:'わなが 多い。 宝も 多い',ev:.8,trap:.3,tr:1.6},
 {k:'water',ico:'💧',n:'水の 道',s:'いずみと 宝石が 多い',ev:.65,trap:.12,tr:1,spring:1},
 {k:'rail',ico:'🛤️',n:'古い 線路',s:'トロッコで 何階も 下りられる かも…',ev:.6,trap:.2,tr:1,rail:1},
 {k:'glow',ico:'✨',n:'光る 穴',s:'原石が とても 見つかりやすい',ev:.7,trap:.18,tr:1,ore:1},
 {k:'door',ico:'🚪',n:'かぎの 扉',s:'かぎが いる。 中は 宝の へや',ev:.9,trap:.05,tr:2.2,key:1},
 {k:'secret',ico:'💥',n:'かくし部屋',s:'ばくだんで あけた 穴。 わなが なく 宝だらけ',ev:1,trap:0,tr:2.5,ore:1,hid:1},
 {k:'vault',ico:'🗺️',n:'宝の 地図の へや',s:'地図の かけら 3まいが しめす へや。 宝箱と 宝石だらけ',ev:1,trap:0,tr:3.5,hid:1}];
const pathOf=k=>PATHS.find(p=>p.k===k)||PATHS[0];

/* ================================================================ ことばの えらび方 */
const LVS=['es','jh','hs','adv'];
/* 12/4: 深さを ちぢめた（前の 100階ぶん ≒ いまの 10階）。 地下1〜10階 小学生／11〜25 小中／26〜40 中高／41〜 高校と ハイレベル */
function lvAt(f){const r=Math.random();if(f<=10)return r<.85?'es':'jh';if(f<=25)return r<.5?'es':'jh';if(f<=40)return r<.5?'jh':'hs';if(f<=60)return r<.6?'hs':'adv';return r<.3?'hs':'adv'}
function words5(f){const out=[],hs=new Set(),used=new Set(D?[...D.seenW,...(D.ws||[])]:[]);for(let t=0;t<80&&out.length<5;t++){const lv=lvAt(f),c=pickL(C.W.filter(x=>x.lv===lv&&hard(x)));if(!c||hs.has(c.h)||!c.ja||(t<60&&used.has(c.id)))continue;hs.add(c.h);out.push(c.id)}return out}
/* 原石に なる まだ ない ことば（その 深さの レベル） */
/* 11/23: 📖ブックに 記録ずみの ことばも 原石に なる（4わり）。 お店で 少し みがく（3問）だけで 売れる カードに。 mix=true で まぜる */
function polWord(f){if(!window.ORE)return null;const lv=lvAt(f),ok=c=>ORE.recd(c.id)&&!ORE.has(c.id)&&ORE.okWord(c)&&!D.got.ore.includes(c.id);
  let pool=C.W.filter(c=>c.lv===lv&&ok(c));if(!pool.length)pool=C.W.filter(ok);return pool.length?pickL(pool).id:null}
const isPol=id=>!!(window.ORE&&ORE.recd(id));
function oreWord(f,mix){if(mix&&Math.random()<.4){const p=polWord(f);if(p)return p}const n=newWord(f);return n||(mix?polWord(f):null)}
function newWord(f){const lv=lvAt(f);let pool=C.W.filter(c=>c.lv===lv&&(!window.ORE||(!ORE.recd(c.id)&&!ORE.has(c.id)&&ORE.okWord(c)))&&!D.got.ore.includes(c.id));if(!pool.length)pool=C.W.filter(c=>window.ORE&&!ORE.recd(c.id)&&!ORE.has(c.id)&&ORE.okWord(c));return pool.length?pickL(pool).id:null}

/* ================================================================ 入口 */
let D=null;
function open(){const G=DG(),h=hp();
  G.told=G.told||{};const upd=G.runs&&!G.told.upd2,up3=!upd&&G.runs&&!G.told.upd3,up4=!upd&&!up3&&G.runs&&!G.told.upd4;if(upd||up3||up4){G.told.upd2=1;G.told.upd3=1;G.told.upd4=1;save()}
  const up5=G.runs&&!G.told.upd5;if(up5){G.told.upd5=1;save()}
  const gate=!up5&&G.runs&&!G.told.gate;if(gate){G.told.gate=1;save()}   // 12/5 入口が 浜辺に
  const [ex,tx]=ML(gate?'dg_gate':up5?'dg_upd5':upd?'dg_upd2':up3?'dg_upd3':up4?'dg_upd4':G.runs?pickL(['dg_open','dg_open2','dg_open3']):'dg_new',{f:G.best,c:G.bestC||0});
  const cks=Object.keys(G.ck).map(Number).sort((a,b)=>a-b);
  H.show('cg',`<section class="pnl cgp shp dgp">
    <div class="qtop"><button class="x" id="dgx" aria-label="もどる">←</button><b>⛏️ 単語の 鉱山</b><span class="qn">${G.mp?`🗺️${G.mp}/3 `:''}${G.best?`最高 地下${G.best}階`:''}</span></div>
    <div class="kmina"><span class="lface">${MINA.face('m',ex)}</span><p>${tx}</p></div>
    <!-- 12/5 ユーザー「この表示を消して」: 📖エマの冒険の進み・🔥・🎒ここだけのアイテムの列は 入口に 出さない -->
    ${window.FOOD?FOOD.mineBox():''}
    <button id="dggo" class="mngo" ${h>0?'':'disabled'}><span class="mngoi">⛏️</span><span class="mngot2">地下1階から</span><small>🍙おなか ${h}</small></button>
    ${cks.slice(-3).map(f=>`<button class="dgck sub" data-ck="${f}" ${h>0?'':'disabled'}>🪜 地下${f}階から <b>🪙${ckCost(f)}</b></button>`).join('')}
    ${window.DGI?DGI.boxBtn():''}
    <details class="shmore"><summary>鉱山の しくみ</summary><ol class="mncs">
      <li>階の 中を 1マスずつ 歩いて ⬇️階段を さがす。 自分が 1歩 うごくと モンスターも 1歩（▲▼◀▶ か、 行きたい マスを タップ）</li>
      <li>👾 ぶつかると こうげき（英語 → 日本語）。 モンスターの こうげきは ぼうぎょ（日本語 → 英語）。 たおすと けいけんち・コイン・原石</li>
      <li>📜 かべの 落書きの 英文を 読んで 階段の 向きを えらぶと 階段の 場所が わかる</li>
      <li>🎒 もちもの（15こまで）: 🌿草＝色の 英語・📃巻物＝英文を 読む・🪄杖＝動詞・💍腕輪＝形容詞・🏺壺＝前置詞（in / out of / with）・🏹矢・🍞食べ物。 名前の 英語が わかれば 正体も わかる。 もちかえると 📦倉庫へ</li>
      <li>⚠️ 見えない わなは 英語の 命令（Jump! / Run! …）が わかれば よけられる。 🏠モンスターハウス・🐹モグラの お店（How much?）も ある</li>
      <li>🦀 水の モンスターの しぶきや しずくの わなで 武器・盾が さびる（-1）。 📃巻物（Make my sword stronger. / Cover my shield with gold.）・⚒️鍛冶屋・🏺まぜる壺で 強く できる</li>
      <li>⬇️ おりると 休憩所。 毎回 ちがう（🏕️たき火・🎣単語つり・🐹行商人・⛩️ほこら・📡無線・🪣井戸・🔮うらない・🎟️宝くじ・⚒️鍛冶屋）。 3つの うち 1つだけ えらべる</li>
      <li>HPは 歩くと もどる。 🍙おなかは 歩くと へる（0に なると HPが へっていく）。 HP0で たおれると、 拾った 物も もっていった そうび・もちものも ぜんぶ なくす（📦倉庫の 物は 安全）。 入るたび レベル1から（帰れば ぜんぶ もちかえれる）</li>
      <li>深く なると 景色が かわる（土 → 岩 → 水晶 → 地底湖 → 溶岩 → 遺跡 → 星の 底）</li>
      <li>地下1〜10階は 小学生・11〜25階は 小学と 中学・26〜40階は 中学と 高校・その下は 高校と ハイレベル。 5階ごとに 区切りが ひらいて、 次から そこから はじめられる</li></ol></details>
  </section>`);
  $('dgx').onclick=()=>{sf('back');H.home()};   // 12/5 入口は 浜辺（game/mine-gate.js）なので 浜辺へ
  if(window.FOOD)FOOD.mineBind(open);
  bindBag();if(window.DGI)DGI.boxBind(open);
  $('dggo').onclick=()=>{if(hp()<1)return;sf('open');start(1)};
  H.panel.querySelectorAll('[data-ck]').forEach(b=>b.onclick=()=>{const f=+b.dataset.ck,p=ckCost(f);if(hp()<1)return;if(ST.coins<p){sf('wrong');H.toast('🪙 コインが たりないよ');return}ST.coins-=p;H.head();sf('buy');start(f)})}
/* 11/23: 入口の 🎒 も タップで 名前と はたらき（鉱山の 中と 同じ DG_ITEMS） */
const bagLine=()=>{const L=Object.keys(DG_ITEMS).filter(itN);return L.length?`<p class="mntl">🎒 ${L.map(id=>`<button class="mnit" data-ite="${id}" aria-label="${esc(DG_ITEMS[id].n)}">${DG_ITEMS[id].ico}<b>×${itN(id)}</b></button>`).join('')} <small class="mnith">ここだけの アイテム・タップで せつめい</small></p>`:''};
const bindBag=()=>H.panel.querySelectorAll('[data-ite]').forEach(b=>b.onclick=e=>{e.stopPropagation();const t=DG_ITEMS[b.dataset.ite];sf('pop');H.toast(`${t.ico} <b>${esc(t.n)}</b> ×${itN(b.dataset.ite)}<small>${esc(t.s)}<br>${window.MICO?MICO()+' ':''}鉱山の 中で 🎒から いつでも つかえるよ</small>`,4200)});

function start(f){try{SHOP.leave()}catch(e){}const G=DG();G.runs++;save();
  D={hp:30,mhp:30,lv:1,exp:0,steps:0,floor:f,from:f,path:null,ws:[],wi:0,qi:0,last:'',got:{coins:0,gems:{},ore:[],cards:[],it:{},gear:[]},b:{guard:0,luck:0,feather:0,see:0,charm:0,mag:0,clover:0,twin:0,beads:0,gpick:0,orb:0},pre:null,st:'',zi:null,pet:null,vault:0,bossAt:0,brk:0,seenW:[],combo:0,cmax:0,q:0,ok:0,miss:0,missed:[],events:[],alive:true};
  {const E=GR().eq;D.carry=[E.w,E.s].filter(Boolean)}
  /* 12/5 🧺 もっていく 食べ物（入口で えらんだ 3つまで。 帰ると のこりは 🎒へ・たおれると なくなる） */
  D.lunch=window.FOOD&&FOOD.packTake?FOOD.packTake():{};
  try{RECENT.add('mine0',{})}catch(e){}
  if(window.DGI)DGI.start(D);
  floor()}

/* ================================================================ 分かれ道 */
function branch(){if(!D)return;const n=Math.random()<.35?3:2;let L=[...PATHS].filter(p=>!p.hid&&(p.k!=='door'||Math.random()<.35));L=L.sort(()=>Math.random()-.5).slice(0,n);
  if(D.vault){D.vault=0;L.unshift(pathOf('vault'));tell('vault')}
  const see=D.b.see>0;if(see){D.b.see--;D.b.seeMap=1}
  const zi=window.DGART?DGART.zoneI(D.floor):0,Z=window.DGART?DGART.ZONES[zi]:null,newZ=Z&&D.zi!=null&&zi!==D.zi;if(Z)D.zi=zi;
  H.show('cg',`<section class="pnl cgp shp dgp" data-stay>${hdr()}
    <div class="dgscene dgart dgbr ${D.path||''}">${Z?`<span class="dgzn">${Z.ico} ${Z.n}</span>`:''}</div>
    ${Z?`<p class="dgzone ${newZ?'new':''}">${Z.ico} ${Z.n}${newZ?' に 入った！':''}</p>`:''}
    ${storyReady()&&!D.storyRun?'<p class="dgstory">📖 この 階の どこかで エマが まっている…</p>':''}
    <p class="dgq">${pickL(['分かれ道だ。 どっちへ 行く？','道が わかれている…','どの 道に しよう？'])}</p>
    <div class="dgpaths">${L.map(p=>`<button data-p="${p.k}" class="dgpath ${p.k}"><span>${p.ico}</span><b>${p.n}</b><small>${see?esc(p.s):Math.random()<.5?esc(p.s):'？？？'}</small>${p.key&&!hasKey()?'<em>🔒 かぎが いる</em>':''}</button>`).join('')}</div>
    ${itN('bomb')?`<button id="dgbomb" class="sub dgbomb">💣 ばくだんで かべを こわす <small>×${itN('bomb')}</small></button>`:''}
    ${toolsRow()}</section>`);
  bindTop();D.st='branch';try{DGART.mount(H.panel.querySelector('.dgbr'),{f:D.floor,path:'',stage:1,pet:D.pet})}catch(e){}
  if(newZ){try{SFX.fanfare(1)}catch(e){}tell('z'+zi)}
  const bb=$('dgbomb');if(bb)bb.onclick=()=>blast();
  H.panel.querySelectorAll('[data-p]').forEach(b=>b.onclick=()=>{const p=pathOf(b.dataset.p);if(p.key&&!useKey()){sf('wrong');H.toast('🔒 かぎが かかっている<small>🗝️ かぎが あれば あけられる</small>');return}sf('step');D.path=p.k;floor()})}
function blast(){if(!itTake('bomb'))return;sf('wrong');const p=H.panel.querySelector('section');if(p){p.classList.remove('mnshake');void p.offsetWidth;p.classList.add('mnshake')}
  tell('bomb');card('💥','ドカーン！',`<p>かべの 向こうに かくし部屋が あった！</p><p class="dgmio">📡 ミオ「<b>Whoa! What was that sound?!</b>」<br><small>いまの 音 なに？！</small></p>`,[['入る！',()=>{D.path='secret';floor()}]],'boom');try{MIO.say('Whoa! What was that sound?!')}catch(e){}}
const hasKey=()=>itN('okey')>0;   // 12/5 雑貨屋の 🗝️古い かぎ は なくなった（コインで 引きとり）
const useKey=()=>itTake('okey')||(window.MINE&&MINE.takeTool('key'));

/* ================================================================ 1つの 階 */
function floor(){D.wi=0;D.qi=0;D.done=[];D.st='floor';D.pre=null;D.hl=-1;mapFloor()}
/* ================================================================ 12/4 ユーザー「鉱山が おもしろくない」「トルネコみたいに」: 階は 歩いて 探検する マップ（game/dungeon-map.js DMAP）
   - 👾 ことばモンスター（ことばを 1つ もっている・上に 英語が 見える）。 ぶつかると 1問ずつ 勝負、 2回 正解で たおす
   - 物・しかけは 見える もの（💎🪨📦🗿🪧…）と 見えない もの（わな・地下水・落盤・こだま）
   - 📜 かべの 落書き（英語の 方角）を 読むと 階段の 場所が わかる */
const MONS=[
 [['🐀','rat','ネズミ'],['🦇','bat','コウモリ'],['🐛','worm','いもむし'],['🐌','snail','カタツムリ']],
 [['🦇','bat','コウモリ'],['🕷️','spider','クモ'],['🐍','snake','ヘビ'],['🦂','scorpion','サソリ']],
 [['🦂','scorpion','サソリ'],['🕷️','spider','クモ'],['👾','crystal bug','水晶むし'],['🦎','lizard','トカゲ']],
 [['🦀','crab','カニ'],['🐸','frog','カエル'],['🐙','octopus','タコ'],['🦑','squid','イカ']],
 [['🦎','lizard','トカゲ'],['🔥','fire spirit','火の 精'],['🐉','dragon','ドラゴン'],['🦂','scorpion','サソリ']],
 [['💀','skeleton','がいこつ'],['👻','ghost','おばけ'],['🗿','stone man','石の 人'],['🧟','zombie','ゾンビ']],
 [['👾','space bug','宇宙むし'],['👽','alien','宇宙人'],['👻','ghost','おばけ'],['🌠','shooting star','流れ星']]];
const HIDE=/^(trap|flood|rush|ghost|echo)$/;
function mapFloor(){const f=D.floor,p=pathOf(D.path),zi=window.DGART?DGART.zoneI(f):0;
  const nM=Math.min(6,3+(f>=4)+(f>=12)+(f>=25)),ws=[...words5(f),...words5(f)].slice(0,nM);D.ws=ws.slice();
  const MZ=MONS[Math.min(MONS.length-1,zi)];
  const mons=ws.map(id=>mkMon(pickL(MZ),f));
  const things=[];const add=(t,hid)=>{const ic=t==='mapsign'?'📜':(EVN[t]||['❔'])[0];things.push({t,ico:t==='item'?'✨':ic,hid:hid||HIDE.test(t)})};
  /* 見どころ 1つ（エマの お話が あれば それ）＋ 小さな できごと */
  if(storyReady()&&!D.storyRun)add('story');
  const nE=2+(Math.random()*3|0)+(D.b.more?3:0);D.b.more=0;for(let i=0;i<nE;i++)add(pickL(['gem','gem','ore']));
  if(!p.hid)for(let i=0;i<1+(Math.random()<.5);i++)add('mapsign');
  for(let i=0;i<(Math.random()<.5?1:2);i++)add('trap',1);
  if(Math.random()<.5+(p.tr-1)*.2)things.push({t:'gear',ico:'🗡️',g:rollGear(f)});
  if(window.DGI)DGI.floor(things,f);
  D.map=DMAP.gen({f,zone:window.DGART?DGART.ZONES[zi]:null,mons,things});D.mapF=f;if(D.b.sleepy){D.b.sleepy=0;D.map.ents.forEach(e=>{if(e.k==='mon'){e.awake=false;e.deep=1}})}if(window.DGI)DGI.after(D.map,f,MZ);
  const newZ=D.zi!=null&&zi!==D.zi;D.zi=zi;
  mapScreen();
  if(D.b.orb){D.b.orb=0;DMAP.reveal(true);H.toast('🔮 水晶で この 階が ぜんぶ 見えた！',2400)}
  if(D.b.seeMap){D.b.seeMap=0;const M=D.map;M.stairSeen=1;DMAP.draw();H.toast('🕯️ 階段の 場所が わかった！',2000)}
  if(newZ){try{SFX.fanfare(1)}catch(e){}tell('z'+zi)}
  const G=DG();if(!G.mapTold){G.mapTold=1;save();const [,tx]=ML('dg_map');if(tx)setTimeout(()=>H.toast(`${MICO()} <b>ミナ先生</b><small>${esc(tx)}</small>`,7000),700)}}
function addWordMon(){if(!D)return;const zi=window.DGART?DGART.zoneI(D.floor):0;DMAP.addMon(mkMon(pickL(MONS[Math.min(MONS.length-1,zi)]),D.floor))}
function mapScreen(){const Z=window.DGART?DGART.zone(D.floor):null;
  H.show('cg',`<section class="pnl cgp shp dgp dgmapp" data-stay>${hdr()}
    <div class="dmwrap"><div class="dmst" id="dmst">${stLine()}</div><span class="dmst2" id="dmst2">${stLine2()}</span>${Z?`<span class="dgzn">${Z.ico} ${Z.n}</span>`:''}<div id="dmap" class="dmap"></div><div class="dmlog" id="dmlog"></div><div id="dmbt" class="dmbt" hidden></div></div>
    <div id="dmctl" class="dmctl"></div></section>`);
  DMAP.mount($('dmap'),$('dmctl'),D.map,{attack:attackQ,defend:defendQ,tile:onTile,stairs:onStairs,moved:walked,quiet:()=>!!(window.DGI&&DGI.quiet())});
  padSide();bindTop();DMAP.fit();if(!D.map.hi){D.map.hi=1;setTimeout(()=>logm(`地下 <em>${D.floor}</em> 階に ついた。 👾ことばモンスターに ぶつかると こうげき！`),300)}}
/* 上の 数字（のこりの モンスター・拾った 物） */
/* 12/5 ユーザー「トルネコの 動画に できるだけ 近づけて」: 地図の 上に 階・Lv・HP・おなかの 1行、 下に メッセージ窓 */
function stLine(){if(!D)return '';const r=php()/pmax();return `<b>B${D.floor}F</b><span>Lv<b>${D.lv}</b></span><span>HP<b class="${r<=.25?'low':''}">${php()}</b>/${pmax()}<i class="dmhpb"><i style="width:${Math.max(0,Math.min(100,r*100))}%;background:${r>.5?'#6ee06e':r>.25?'#ffd24a':'#ff6060'}"></i></i></span><span>🍙<b>${hp()}</b></span><span>🪙<b>${D.got.coins}</b></span>`}
/* 12/5 ユーザー「この表示の場所を変えて 画面を大きく」: ⚔️🛡️👾 は 地図の 上の 右（地図の 外の 行は かくす） */
function stLine2(){if(!D||!D.map)return '';return `⚔️<b>${atkP()}</b> 🛡️<b>${defP()}</b> 👾×<b>${D.map.ents.filter(e=>e.k==='mon'&&e.hp>0).length}</b>`}
function logm(t){const L=document.getElementById('dmlog');if(!L)return;const p=document.createElement('p');p.innerHTML=t;L.appendChild(p);while(L.children.length>3)L.firstChild.remove();
  clearTimeout(L._t);L.classList.add('on');L._t=setTimeout(()=>{L.classList.remove('on');setTimeout(()=>{if(!L.classList.contains('on'))L.innerHTML=''},400)},4200)}
const mnm=m=>`${m.ico}<b>${esc(m.en)}</b>`;
function mapTop(){const st=document.getElementById('dmst');if(st&&D)st.innerHTML=stLine();const s2=document.getElementById('dmst2');if(s2&&D)s2.innerHTML=stLine2();const e=document.querySelector('.dglane');if(!e||!D)return;const t=document.createElement('div');t.innerHTML=hdr();const n=t.querySelector('.dglane');if(n)e.replaceWith(n)}
/* 👾 たたかい: 1問ずつ。 正解で こうげき（2回で たおす）・まちがえると 反撃 */
/* ================================================================ ⚔️ 戦い（12/4 ユーザー決定）
   - その場で 戦う（地図は そのまま・問題は 十字ボタンの 場所に）
   - 攻撃＝和訳（英語 → 日本語）。 ことばの レベルは 武器の 強さ＋相手の 強さ。 まちがえても 1/3 くらい 当たる
   - 防御＝英訳（日本語 → 英語）。 レベルは 相手の 強さ。 正解でも 1/3 くらい くらう。 盾で へる
   - HPは 鉱山の 中だけ。 たおすと 経験値 → レベルアップで HPと 力が 上がる（帰ると Lv1） */
const mStr=f=>1+f/5;
const RUSTY=/^(crab|frog|octopus|squid|slime)$/;
const mkMon=(m,f)=>{const k=.8+Math.random()*.45,st=mStr(f),hp=Math.round((6+f*2)*k);return {rust:RUSTY.test(m[1]),ico:m[0],en:m[1],ja:m[2],str:st*k,hp,max:hp,atk:Math.max(2,Math.round((2+f*.8)*k)),exp:Math.round((3+f*1.5)*k)}};
const lvOf=sc=>sc<3?'es':sc<5.5?'jh':sc<8?'hs':'adv';
const LVJ={es:'小学',jh:'中学',hs:'高校',adv:'ハイレベル'};
const expNeed=l=>5*l*(l+1);
/* 🗡️🛡️ 装備（英語の 名前。 強い 武器ほど 攻撃の 問題が むずかしい） */
const WEAPONS=[
 {id:'club',en:'Wooden Club',ja:'木の こんぼう',v:2,t:0,w:[['wooden','木の'],['club','こんぼう']]},
 {id:'saxe',en:'Stone Axe',ja:'石の おの',v:3,t:1,w:[['stone','石'],['axe','おの']]},
 {id:'bsword',en:'Bronze Sword',ja:'青銅の 剣',v:5,t:2,w:[['bronze','青銅'],['sword','剣']]},
 {id:'ipick',en:'Iron Pickaxe',ja:'鉄の つるはし',v:6,t:2,w:[['iron','鉄'],['pickaxe','つるはし']]},
 {id:'isword',en:'Iron Sword',ja:'鉄の 剣',v:7,t:3,w:[['iron','鉄'],['sword','剣']]},
 {id:'sspear',en:'Silver Spear',ja:'銀の やり',v:9,t:4,w:[['silver','銀'],['spear','やり']]},
 {id:'ghammer',en:'Golden Hammer',ja:'金の ハンマー',v:11,t:5,w:[['golden','金の'],['hammer','ハンマー']]},
 {id:'csword',en:'Crystal Sword',ja:'水晶の 剣',v:13,t:6,w:[['crystal','水晶'],['sword','剣']]},
 {id:'dsword',en:'Dragon Sword',ja:'竜の 剣',v:16,t:7,w:[['dragon','竜'],['sword','剣']]}];
const SHIELDS=[
 {id:'wshield',en:'Wooden Shield',ja:'木の 盾',v:2,t:0,w:[['wooden','木の'],['shield','盾']]},
 {id:'lshield',en:'Leather Shield',ja:'革の 盾',v:3,t:1,w:[['leather','革'],['shield','盾']]},
 {id:'bshield',en:'Bronze Shield',ja:'青銅の 盾',v:5,t:2,w:[['bronze','青銅'],['shield','盾']]},
 {id:'ishield',en:'Iron Shield',ja:'鉄の 盾',v:7,t:3,w:[['iron','鉄'],['shield','盾']]},
 {id:'sshield',en:'Silver Shield',ja:'銀の 盾',v:9,t:4,w:[['silver','銀'],['shield','盾']]},
 {id:'gshield',en:'Golden Shield',ja:'金の 盾',v:11,t:5,w:[['golden','金の'],['shield','盾']]},
 {id:'cshield',en:'Crystal Shield',ja:'水晶の 盾',v:13,t:6,w:[['crystal','水晶'],['shield','盾']]},
 {id:'dshield',en:'Dragon Shield',ja:'竜の 盾',v:16,t:7,w:[['dragon','竜'],['shield','盾']]}];
const gdef=g=>(g.k==='w'?WEAPONS:SHIELDS).find(x=>x.id===g.id);
const gname=g=>{const d=gdef(g);return d?d.en+(g.p>0?` +${g.p}`:g.p<0?` ${g.p}`:'')+(g.coat?' ✨':''):''};
function rollGear(f){const k=Math.random()<.5?'w':'s',L=k==='w'?WEAPONS:SHIELDS,mt=Math.min(7,1+Math.floor(f/4));let t=Math.floor(Math.random()*(mt+1));if(Math.random()<.5)t=Math.floor(t/2);
  const c=L.filter(x=>x.t===t),d=c.length?pickL(c):L[0];const r=Math.random();return {k,id:d.id,p:r<.6?0:r<.88?1:r<.97?2:3}}
const GR=()=>{const G=DG();G.gear=G.gear||[];G.eq=G.eq||{};return G};
const eqOf=k=>{const G=GR(),u=G.eq[k];return u?G.gear.find(g=>g.u===u)||null:null};
const wpn=()=>eqOf('w'),shd=()=>eqOf('s');
const atkP=()=>2+(D?D.lv:1)+(window.DGI?DGI.atkB():0)+(wpn()?gdef(wpn()).v+wpn().p:0);
const defP=()=>(window.DGI?DGI.defB():0)+(shd()?gdef(shd()).v+shd().p:0)+Math.floor((D?D.lv:1)/2);
const wTier=()=>wpn()?gdef(wpn()).t+Math.floor(wpn().p/2):0;
/* もっていった そうび＝はじめに つけていた 物＋この 回に 拾った 物 */
/* 12/5 さび（rust）: わなや 水の モンスターで 武器・盾が -1。 ✨金メッキなら さびない */
function rust(k,why){const g=eqOf(k);if(!g)return false;if(g.coat){logm(`${esc(gname(g))} は 金メッキで さびなかった！`);return false}
  g.p=(g.p||0)-1;save();sf('wrong');logm(`${why} ${k==='w'?'🗡️':'🛡️'}<b>${esc(gname(g))}</b> が さびた！（rust ＝ さびる）`);tell('rust');mapTop();return true}
const carried=()=>D?[...new Set([...(D.carry||[]),...D.got.gear])]:[];
function gearAdd(g){const G=GR();g.u=Date.now().toString(36)+Math.random().toString(36).slice(2,6);G.gear.push(g);save();return g}
function gearRows(){const G=GR(),cs=carried(),L=D?G.gear.filter(g=>cs.includes(g.u)):G.gear;if(!L.length)return '';
  return `<p class="dglbl">⚔️ そうび（タップで つける・はずす）</p>${L.map(g=>{const d=gdef(g),on=G.eq[g.k]===g.u;return d?`<button class="dgit ${on?'on':''}" data-gu="${g.u}"><span>${g.k==='w'?'🗡️':'🛡️'}</span><b>${esc(gname(g))}${on?' ✔ そうび中':''}</b><small><i class="dgien">${esc(d.ja)}</i> ${g.k==='w'?'こうげき':'まもり'} ${d.v+g.p}${g.k==='w'&&d.t?` ・ 問題 むずかしさ +${d.t}`:''}</small></button>`:''}).join('')}`}
function bindGear(o){o.querySelectorAll('[data-gu]').forEach(b=>b.onclick=()=>{const G=GR(),g=G.gear.find(x=>x.u===b.dataset.gu);if(!g)return;G.eq[g.k]=G.eq[g.k]===g.u?null:g.u;save();sf('pickup');C.closeOv();bag();try{mapTop()}catch(e){}})}
/* 拾った 装備: 英語の 名前と その 単語の いみ */
function gearFound(t,go){const g=t.g,d=gdef(g);tell('gear');try{H.say('es',d.en)}catch(e){}
  const cur=eqOf(g.k),cd=cur&&gdef(cur);
  card(g.k==='w'?'🗡️':'🛡️',`<span class="en">${esc(gname(g))}</span>`,`<p class="dggw">${d.w.map(([e,j])=>`<b>${esc(e)}</b>＝${esc(j)}`).join(' ・ ')}</p><p>${esc(d.ja)}${g.p?` ＋${g.p}`:''} ・ ${g.k==='w'?'こうげき':'まもり'} <b>${d.v+g.p}</b>${cd?` <small>（いま: ${cd.v+cur.p}）</small>`:''}</p>${g.k==='w'?`<p class="dghint">強い 武器ほど 大ダメージ。 でも こうげきの 問題も むずかしく なる</p>`:'<p class="dghint">強い 盾ほど うける ダメージが へる</p>'}`,
    [['⚔️ そうびする',()=>{const n=gearAdd(g);D.got.gear.push(n.u);GR().eq[g.k]=n.u;save();sf('pickup');mapTop();go()}],['🎒 しまう',()=>{const n=gearAdd(g);D.got.gear.push(n.u);mapTop();go()},'sub']])}
/* ことばを えらぶ（レベル・さいきん 出した ものは さける・まちがえた ことばは ときどき もう一度） */
function wordAt(lv){D.qlog=D.qlog||[];const rec=new Set(D.qlog.slice(-12));
  if(D.missed.length&&Math.random()<.3){const m=D.missed.filter(id=>!rec.has(id)&&C.info(id)&&hard(C.info(id)));if(m.length){const id=pickL(m);qLog(id);return id}}
  let pool=C.W.filter(c=>c.lv===lv&&c.ja&&hard(c)&&!rec.has(c.id));if(!pool.length)pool=C.W.filter(c=>c.lv===lv&&c.ja&&hard(c));const id=pickL(pool).id;qLog(id);return id}
/* 答えた ことばの きろく（れんさ・まちがいノート・📿） */
function tally(id,ok){D.q++;try{C.record(id,ok)}catch(e){}if(!D.seenW.includes(id))D.seenW.push(id);
  if(ok){D.ok++;if(D.b.beads){setPhp(php()+3)}}
  else{D.miss++;if(!D.missed.includes(id))D.missed.push(id);if(D.b.feather>0){D.b.feather--;D.fthr=1;flyTxt('🪶 金の 羽で セーフ！')}}}
/* 問題の わく（十字ボタンの かわり） */
/* 12/5 ユーザー「この 画面に 問題と 答えを」: 問題は 地図の 下半分に かさねる（自分は 上に よせる） */
function qPanel(head){const bt=$('dmbt');if(!bt)return null;bt.hidden=false;bt.className='dmbt';try{DMAP.qmode(true)}catch(e){}
  bt.innerHTML=`<div class="dmhd">${head}</div><div id="dgq" class="dgqbox"></div>`;const box=$('dgq');D.qbox=box;requestAnimationFrame(()=>{try{if(!bt.hidden)DMAP.qmode(true,bt.offsetHeight+8)}catch(e){}});return box}
function qClose(){const bt=$('dmbt');if(bt){bt.hidden=true;bt.innerHTML=''}try{DMAP.qmode(false)}catch(e){}if(D)D.qbox=null}
const mHp=m=>`<span class="dmbar"><i style="width:${Math.max(0,m.hp/m.max*100)}%"></i></span>`;
/* 12/5 ユーザー「わくを なくして、 攻撃する 側の 頭の 上に 単語、 まわりに 答えが つぶやきみたいに」
   from=攻撃する 側（頭の 上に 単語）、 to=受ける 側。 答えは 2ひきの まわりに ポコポコ うかぶ。 cb({ok}) */
function bubbleQ(q,from,to,label,kind,lv,cb){const wrap=document.querySelector('.dmwrap'),cv=wrap&&wrap.querySelector('canvas');if(!wrap||!cv){return cb({ok:false})}
  qClose();const old=wrap.querySelector('.dmql');if(old)old.remove();
  const L=document.createElement('div');L.className='dmql'+(q.wide?' wide':'');wrap.appendChild(L);
  const wr=wrap.getBoundingClientRect(),cr=cv.getBoundingClientRect(),ox=cr.left-wr.left,oy=cr.top-wr.top,W=cr.width,Hh=cr.height;
  const P=(x,y)=>{const p=DMAP.px(x,y);return p?{x:ox+p.x,y:oy+p.y,T:p.T}:{x:ox+W/2,y:oy+Hh/2,T:30}};
  const a=P(from.x,from.y),b=P(to.x,to.y),T=a.T,mx=(a.x+b.x)/2,my=(a.y+b.y)/2;
  const cl=(v,lo,hi)=>Math.max(lo,Math.min(hi,v));
  L.innerHTML=`<div class="dmword ${kind} ${String(label).length>14?'long':''}" style="left:${cl(a.x,ox+40,ox+W-40)}px;top:${Math.max(oy+4,a.y-T*1.35)}px"><em>${kind==='atk'?'⚔️ 和訳':kind==='def'?'🛡️ 英訳':q.head||''}</em><b>${esc(label)}</b><small>${LVJ[lv]||''}</small></div><div class="cgqc">${q.ch.map((c,i)=>`<button class="dmch" data-i="${i}" style="--d:${.15+i*.12}s">${esc(c)}</button>`).join('')}</div>`;
  L._q=q;D.qbox=L;
  /* 答えの 置き場所: 2ひきの まわり（上の 単語と かさならない ように 下がわ 中心） */
  /* 2ひきの 足もとに 2×2（かさならない・キャラを かくさない）。下が たりなければ 上へ */
  const bs=[...L.querySelectorAll('.dmch')],h=Math.max(...bs.map(e=>e.offsetHeight||30)),gap=7;
  let y0=Math.max(a.y,b.y)+T*.55;if(y0+h*2+gap>oy+Hh-2)y0=Math.min(a.y,b.y)-T*.55-h*2-gap;y0=cl(y0,oy+2,oy+Hh-h*2-gap-2);
  if(q.wide){/* 長い 答え: 1列に たてに ならべる */let y=Math.max(a.y,b.y)+T*.55;const tot=bs.reduce((t,e)=>t+e.offsetHeight+5,0);if(y+tot>oy+Hh-2)y=Math.max(oy+2,oy+Hh-2-tot);
    bs.forEach(e=>{const w=e.offsetWidth;e.style.left=cl(mx-w/2,ox+2,ox+W-w-2)+'px';e.style.top=y+'px';y+=e.offsetHeight+5})}else{
  const ord=[0,1,2,3].sort(()=>Math.random()-.5);
  bs.forEach((e,i)=>{const k=ord[i],w=e.offsetWidth||80,c=k%2,r=k>>1,j=(Math.random()-.5)*10;
    const x=c?mx+gap/2+j+(r?T*.25:0):mx-gap/2-w+j-(r?0:T*.25);
    e.style.left=cl(x,ox+2,ox+W-w-2)+'px';e.style.top=(y0+r*(h+gap))+'px'});}
  if(kind==='atk'||q.sayFirst)try{H.say(q.say[0],q.say[1])}catch(e){}
  let over=false;
  L.querySelectorAll('.dmch').forEach(e=>e.onclick=()=>{if(over)return;over=true;const i=+e.dataset.i,ok=i===q.ans;
    L.querySelectorAll('.dmch').forEach(x=>{x.disabled=true;if(+x.dataset.i===q.ans)x.classList.add('ok');else if(x!==e)x.classList.add('gone')});
    if(ok){e.classList.add('ok');sf('correct')}else{e.classList.add('ng');sf('wrong')}
    if(kind!=='atk'&&!q.sayFirst)try{H.say(q.say[0],q.say[1])}catch(e){}
    const wd=L.querySelector('.dmword b');if(wd)wd.innerHTML=`${esc(q.I.en.split(',')[0])} ＝ ${esc(String(q.I.ja).split(/[、,]/)[0])}`;
    setTimeout(()=>{L.remove();if(D)D.qbox=null;cb({ok,hint:false})},ok?650:1500)})}
/* ⚔️ こうげき: 和訳 */
function attackQ(m,done){if(!D)return;tell('mon');const lv=lvOf(m.str+wTier()),id=wordAt(lv);
  const q=DQ(id,{type:'mean'});bubbleQ(q,{x:D.map.px,y:D.map.py},m,word(q.I),'atk',lv,r=>{if(!D)return;const ok=r.ok&&!r.hint;tally(id,ok);
    const base=atkP()*(.85+Math.random()*.3),crit=ok&&Math.random()<.08,dm=Math.max(1,Math.round(ok?base*(crit?1.8:1):base/3));
    m.hp-=dm;DMAP.hitMon(m);logm(ok?`${crit?'かいしんの いちげき！ ':''}${mnm(m)}に <em>${dm}</em> の ダメージ！`:`ことばが ずれた… ${mnm(m)}に <em>${dm}</em> の ダメージ`);DMAP.fx(m.x,m.y,(crit?'会心！':'')+dm,ok?(crit?'#ffe060':'#fff'):'#c8c8c8');sf(ok?(crit?'mCrit':'mHit'):'mGraze');
    qClose();mapTop();
    if(m.hp<=0)return setTimeout(()=>{kill(m);done()},350);
    setTimeout(done,250)})}
/* 🛡️ ぼうぎょ: 英訳 */
function defendQ(m,done){if(!D)return;tell('def');const lv=lvOf(m.str),id=wordAt(lv);
  const q=DQ(id,{type:'rev'});bubbleQ(q,m,{x:D.map.px,y:D.map.py},String(q.I.ja).split(/[、,]/)[0],'def',lv,r=>{if(!D)return;D.fthr=0;const ok=r.ok&&!r.hint;tally(id,ok);
    const D0=defP(),raw=Math.max(1,Math.round(m.atk*(1-D0/(D0+12))*(.85+Math.random()*.3)));let dm=ok||D.fthr?Math.max(1,Math.round(raw/3)):raw;
    qClose();
    logm(ok?`${mnm(m)}の こうげき！ 🛡️ふせいで <em>${dm}</em> の ダメージ`:`${mnm(m)}の こうげき！ <em class="bad">${dm}</em> の ダメージを うけた`);
    if(ok){DMAP.fx(D.map.px,D.map.py,'🛡️'+dm,'#a0d8ff');setPhp(php()-dm);upd();sf('mGuard')}else{hurt(dm,'fight');if(m.rust&&Math.random()<.35)rust('s',`${mnm(m)}の しぶき！`)}
    if(D.fallen)return;
    if(php()<=0){if(itTake('dscale')){setPhp(pmax());upd();H.toast('🐉 竜の うろこが 光った！<small>HP まんたんで 立ちあがった</small>',3600)}else{D.fallen=1;setTimeout(collapse,900);return}}
    lowHpWarn();mapTop();setTimeout(done,250)})}
function lowHpWarn(){if(!D||D.hpTold||php()>pmax()/4)return;D.hpTold=1;setTimeout(()=>{if(D)H.toast('❤ HPが 少ないよ！<small>はなれて 歩くと 少しずつ 回復する。 🧪くすりも つかえる</small>',3200)},400)}
/* たおした: 経験値・コイン・ときどき 原石や 装備 */
function kill(m){if(!D)return;const f=D.floor,v=Math.round((3+Math.floor(f*1.5)+Math.floor(Math.random()*4))*(window.DGI?DGI.coinK():1));D.got.coins+=v;D.exp+=m.exp;sf('mKill');setTimeout(()=>sf('coin'),420);
  let t=`+${m.exp}けいけん 🪙+${v}`;
  if(Math.random()<.18){const id=oreWord(f,true);if(id){D.got.ore.push(id);t+=' 🪨';sf('pickup')}}
  if(Math.random()<.07){D.map.ents.push({k:'thing',x:m.x,y:m.y,t:'gear',ico:'🗡️',g:rollGear(f),shown:1});t+=' 🗡️'}
  if(window.DGI&&Math.random()<.1){const it=DGI._make(DGI.rollKind(),f);D.map.ents.push({k:'thing',x:m.x,y:m.y,t:'pick',ico:DGI.ico(it),it,shown:1});t+=' 🎁'}
  flyTxt(t);logm(`${mnm(m)}（${esc(m.ja)}）を たおした！ けいけんち <em>${m.exp}</em>`);
  const G=DG();G.kills=(G.kills||0)+1;save();
  while(D.exp>=expNeed(D.lv)){D.lv++;D.mhp+=5;setPhp(php()+5);const lv=D.lv;logm(`レベルが <em>${lv}</em> に あがった！`);setTimeout(()=>{try{SFX.fanfare(1)}catch(e){}if(D)H.toast(`⬆️ レベル ${lv}！<small>HP ${pmax()} ・ こうげき ${atkP()}</small>`,2600)},500);if(lv===2)tell('lvup')}
  upd();mapTop()}
/* 1歩 あるくと: HPが 少し もどる・おなかが 少し へる（0で へとへと＝ぜんぶ もちかえる） */
function walked(){if(!D)return;D.steps++;if(window.DGI&&DGI.walked())return;
  if(D.steps%3===0&&php()<pmax())setPhp(php()+1+Math.floor(D.lv/4));
  if(D.steps%8===0){const h=Math.max(0,hp()-1);setHp(h);lowWarn()}
  /* 12/5 🍙0は 帰るのでは なく 1歩ごとに HPが へる（もっと 不思議のダンジョンらしく） */
  if(hp()<=0){setPhp(php()-1);if(!D.starveTold||D.steps%10===0){D.starveTold=1;logm('おなかが へって 力が でない… <em class="bad">HPが へっていく</em>。 🍙何か 食べよう！');tell('starve')}
    if(php()<=0){D.fallen=1;logm('おなかが へって たおれた…');setTimeout(collapse,700);return}}
  upd();mapTop()}
const askType=I=>{let t;for(let k=0;k<6;k++){t=pickL(TYPES);if(t!==D.last)break}
  if(t==='listen'&&!ST.sound)t='mean';if(t==='spell'&&!/^[a-z]{3,}$/.test(I.h))t='rev';if(t==='arr'&&!(window.ORE&&ORE.okWord(I)))t='mean';D.last=t;return t};
function askIn(box,id,cb){const I=C.info(id);D.qbox=box;const t=askType(I);
  if(t==='arr')return ORE.arrangeQ(I,box,Math.random()<.5?'arr2':'arr',ok=>cb(ok));
  const q=DQ(id,{type:t});C.ask(box,q,r=>cb(r.ok&&!r.hint),{tag:'⛏️'})}
/* 物・できごとの 上に のった */
function onTile(t,done){if(!D)return;
  const back=()=>{if(!D||D.fallen||D.tired)return;if(D.floor!==D.mapF){/* 落ちた・ワープした */if(D.floor>DG().best){DG().best=D.floor;save()}if(D.floor%CKS===0)DG().ck[D.floor]=1;return floor()}mapTop();done()};
  if(t.t==='mapsign')return mapSign(t,back);
  if(t.t==='gear'){t.gone=true;return gearFound(t,back)}
  if(window.DGI&&DGI.TILES.includes(t.t))return DGI.tile(t,back);
  t.gone=true;const k=t.t;
  if(k==='story')D.storyRun=1;
  const run=()=>{if(!D||D.fallen)return;if(D.b.twin&&k!=='story'){D.b.twin=0;return EV[k](()=>{if(!D||D.fallen)return;flyTxt('🪞 もう 1回！');EV[k](back)})}EV[k](back)};
  if(SMALL.includes(k)&&k!=='echo')return run();
  bang(k,run)}
/* 📜 かべの 落書き: 英文を 読んで 階段の 方向を 矢印で えらぶ（答えの ことばは ボタンに 出さない）。 深いほど 言いかえ・否定・向きの 文が ふえる */
const DIRS={north:['⬆️','北','上'],south:['⬇️','南','下'],east:['➡️','東','右'],west:['⬅️','西','左']};
const CW=['north','east','south','west'],OPP={north:'south',south:'north',east:'west',west:'east'};
const MAPEDGE={north:['the top of the map','地図の 上の ほう'],south:['the bottom of the map','地図の 下の ほう'],east:['the right side of the map','地図の 右がわ'],west:['the left side of the map','地図の 左がわ']};
const FACE=[['in front of you','前'],['on your right','右'],['behind you','うしろ'],['on your left','左']];
const jn=k=>DIRS[k][1];
const MAPSIGN=[
  /* やさしい: 方角の ことばを 矢印に */
  [0,d=>[`The stairs are to the ${d}.`,`階段は ${jn(d)}に ある。`]],
  [0,d=>[`Go ${d} to find the stairs.`,`階段を 見つけるには ${jn(d)}へ 行け。`]],
  [0,d=>[`The way down is ${d}.`,`下への 道は ${jn(d)}。`]],
  /* ふつう: ほかの 方角も 出てくる・否定・地図の 言いかえ */
  [3,d=>{const o=CW.filter(k=>k!==d);return[`The stairs are not to the ${o[0]}, ${o[1]}, or ${o[2]}.`,`階段は ${jn(o[0])}・${jn(o[1])}・${jn(o[2])} には ない（のこりは ${jn(d)}）。`]}],
  [3,d=>[`Don't go ${OPP[d]}. Go the other way.`,`${jn(OPP[d])}へは 行くな。 反対へ 行け（＝${jn(d)}）。`]],
  [3,d=>{const x=pickL(CW.filter(k=>k!==d));return[`The ${x} tunnel is a dead end. Try ${d} instead.`,`${jn(x)}の トンネルは 行き止まり。 かわりに ${jn(d)}へ。`]}],
  [3,d=>{const x=pickL(CW.filter(k=>k!==d));return[`Not ${x}! The stairs are ${d} of here.`,`${jn(x)}じゃない！ 階段は ここから ${jn(d)}。`]}],
  [3,d=>[`Walk toward ${MAPEDGE[d][0]}.`,`${MAPEDGE[d][1]}へ 歩け。`]],
  /* むずかしい: 向きと 位置の ことば・太陽 */
  [6,d=>{const f=pickL(CW.filter(k=>k!==d)),r=(CW.indexOf(d)-CW.indexOf(f)+4)%4;return[`If you face ${f}, the stairs are ${FACE[r][0]}.`,`${jn(f)}を 向くと 階段は ${FACE[r][1]}（＝${jn(d)}）。`]}],
  [6,d=>d==='east'?['Walk toward the sunrise.','朝日の ほうへ 歩け（朝日は 東から のぼる）。']:d==='west'?['Follow the setting sun.','しずむ 夕日の ほうへ（夕日は 西に しずむ）。']:[`Turn your back to the ${OPP[d]}. Then walk straight.`,`${jn(OPP[d])}に 背を 向けて まっすぐ 歩け（＝${jn(d)}）。`]],
];
function mapSign(t,go){tell('mapsign');const M=D.map,d=DMAP.dir(t.x,t.y,M.sx,M.sy);
  if(!t.en){const L=MAPSIGN.filter(s=>s[0]<=D.floor),hard=L.filter(s=>s[0]>0),[en,ja]=pickL(hard.length&&Math.random()<.7?hard:L)[1](d);t.en=en;t.ja=ja}
  const en=t.en,jj=t.ja;
  if(t.read){card('📜','かべの 落書き',`<p class="en dgsign">${esc(en)}</p><p class="dghint">${esc(jj)}</p>`,[['つづける',go]]);return}
  try{H.say('es',en)}catch(e){}
  card('📜','かべに 英語の 落書きが ある',`<p class="en dgsign">${esc(en)}</p><p class="dghint">階段は どっち？ （地図の 上が 北）</p>`,
    Object.keys(DIRS).map(k=>[`${DIRS[k][0]} ${DIRS[k][2]}`,()=>{t.read=1;const why=`<p class="dghint">「${esc(en)}」<br>＝ ${esc(jj)}</p><p>${DIRS[d][0]} ${d} ＝ ${jn(d)}（地図の ${DIRS[d][2]}）</p>`;
      if(k===d){sf('correct');M.stairSeen=1;DMAP.draw();const G=DG();G.signOk=(G.signOk||0)+1;save();
      card('📜','読めた！',`<p>${DIRS[d][0]} 階段の 場所が 地図に 出たよ</p>${why}`,[['つづける',go]])}
      else{sf('wrong');card('📜','おしい！',why,[['つづける',go]])}}]))}
function onStairs(done){if(!D)return;const left=D.map.ents.filter(e=>e.k==='mon'&&e.hp>0).length;
  card('⬇️','階段だ！',`<p>下の 階へ おりる？</p>${left?`<p class="dghint">👾 まだ ${left}ぴき いる（たおすと コインや 原石が 出るかも）</p>`:'<p class="dghint">👾 この 階の モンスターは ぜんぶ たおした！</p>'}`,
    [['⬇️ おりる',()=>{sf('mStairs');DMAP.stop();D.map=null;stairs()}],['まだ さがす',done,'sub']])}

/* 🔮 みらいの 水晶: のこりの できごとを 先に 決めて 見せる */
function preRoll(from){D.pre=D.pre||[];for(let i=from;i<D.ws.length;i++)D.pre[i]=roll()}
function hdr(){const p=D.path?pathOf(D.path):null,h=hp();return `<div class="qtop dgtop"><span></span><b>⛏️ 地下${D.floor}階 ${p?p.ico:''}</b><span class="qn dghp ${php()<=pmax()/4?'low':''}">${hpTxt()}</span></div>
  <div class="dglane">${D.map&&D.st==='floor'?`<em class="dmleft">Lv${D.lv} ⚔️${atkP()} 🛡️${defP()} 👾×${D.map.ents.filter(e=>e.k==='mon'&&e.hp>0).length}</em>`:''}${D.map&&D.st==='floor'?'':[...Array(Math.max(5,D.ws.length)).keys()].map(i=>D.pre&&i>=D.wi?`<i class="pv ${i===D.wi?'now':''}" title="${D.pre[i]?esc(EVN[D.pre[i]][1]):'なにも ない'}">${D.pre[i]?EVN[D.pre[i]][0]:'・'}</i>`:`<i class="${i<D.wi?'ok':i===D.wi&&D.ws.length?'now':''} ${i===D.hl&&i>=D.wi?'hl':''}">${i===D.hl&&i>=D.wi?'❗':''}</i>`).join('')}${D.combo>=2?`<em class="dgcb ${D.combo>=10?'hot':''}">🔥${D.combo}</em>`:''}<span>${D.got.coins?`🪙${D.got.coins}`:''} ${D.got.ore.length?`🪨${D.got.ore.length}`:''} ${D.got.cards.length?`🎁${D.got.cards.length}`:''}</span></div>`}
/* 11/23 ユーザー「持ち物を もっと 下に」: 🎒は 左上（← と まぎらわしい）から 下の 「帰る」の 列へ。 となりに 🎵 BGM */
const footRow=(home='🏠 帰る',hid='dghome')=>`<div class="row dgfoot"><button class="sub dgbagb" id="dgbag">🎒 アイテム</button><button class="sub dgmusb ${mSong()?'on':''}" id="dgmus" aria-label="BGM">${mSong()?'🎵':'🔇'}</button><button class="sub dghomeb" id="${hid}">${home}</button></div>`;
const toolsRow=()=>footRow();
/* 12/5 ユーザー「アイテムボタンを 十字の 左上に・スクロールしない 画面に」: 地図の 画面では 🎒は ▲の 左、 🏠帰る は ▲の 右、 🎵 は ▼の 右（十字ボタンの あき） */
function padSide(){const pd=document.querySelector('#dmctl .dmpad');if(!pd)return;const s=mSong();
  pd.classList.add('dmside');pd.insertAdjacentHTML('beforeend',`<button class="sub dmsb dgbagb" id="dgbag"><i>🎒</i>アイテム</button><button class="sub dmsb dghomeb" id="dghome"><i>🏠</i>帰る</button><button class="sub dmsb dgmusb ${s?'on':''}" id="dgmus" aria-label="BGM"><i>${s?'🎵':'🔇'}</i>BGM</button>`)}
function bindTop(){const b=$('dgbag');if(b)b.onclick=()=>{sf('open');bag()};const m=$('dgmus');if(m)m.onclick=()=>{sf('open');music()};const hb=$('dghome');if(hb)hb.onclick=()=>{sf('step');finish('home')}}

/* ================================================================ 🎵 鉱山の BGM（11/23 ユーザー「BGMの ON・OFF、 曲を 変えたい」）
   曲は 鉱山ラジオの 3曲（ただ）＋ 雑貨店で 買った レコード。 記録 DG().bgm = 曲id ／ 'off'。 まだ えらんでいない ときは お店の BGM と 同じ（なければ オフ）
   ながすのは game.js の placeBgm（画面 'cg' の うち .dgp の ときだけ。 inShop() は .dgp を のぞく） */
const MINE_FREE=['lofi_lamp','lofi_tape','lofi_rain'];
const okTr=id=>typeof TRACKS!=='undefined'&&!!TRACKS[id];
const mSongs=()=>[...new Set([...MINE_FREE,...(ST.music||[])])].filter(okTr);
const trName=id=>{const n=(TRACKS[id]||{}).name||id,m=n.match(/「(.+)」/);return m?m[1]:n};
function mSong(){const b=DG().bgm;if(b==='off')return null;if(b&&okTr(b)&&mSongs().includes(b))return b;const s=H.shopSongId;return s&&okTr(s)?s:null}
try{H.placeBgm('cg',{id:()=>H.panel.querySelector('.dgp')?mSong():null,v:.45})}catch(e){}
const MIO_MUS={on:[["Mio's mine radio! Enjoy the music, boss.","ミオの 鉱山ラジオ！ 音楽で 元気だしてね、 店長。"],["Good song! Dig to the beat!","いい曲！ リズムに のって ほろう！"],["Music makes the dark tunnel less scary, right?","音楽が あると 暗い 坑道も こわくないでしょ？"]],
 off:[["Quiet mode. Listen to the drip, drip of water…","しずかモード。 ぽた、ぽた… 水の 音が 聞こえるね。"],["OK, radio off. Focus on the words!","りょうかい、 ラジオ オフ。 ことばに 集中！"]]};
function music(){const L=mSongs(),cur=mSong(),own=new Set(ST.music||[]);
  const o=C.ov(`<div class="dgbagov dgmusov"><b>🎵 鉱山の BGM</b>
    ${!ST.sound?'<p class="note">🔇 いまは 音が オフ。 右上の 🔈で 音を オンにすると 聞こえるよ</p>':''}
    <button class="dgit dgmo ${cur?'':'on'}" data-mu="off"><span>🔇</span><b>オフ</b><small>しずかに ほる</small></button>
    <p class="dglbl">📻 ミオの 鉱山ラジオ（いつでも ながせる）</p>
    ${L.filter(id=>MINE_FREE.includes(id)).map(row).join('')}
    ${L.some(id=>!MINE_FREE.includes(id))?`<p class="dglbl">💿 もっている レコード</p>${L.filter(id=>!MINE_FREE.includes(id)).map(row).join('')}`:'<p class="note">💿 雑貨店で レコードを 買うと ここでも ながせるよ</p>'}
    <button id="dgbx" class="sub">とじる</button></div>`,'dgov');
  function row(id){return `<button class="dgit dgmo ${cur===id?'on':''}" data-mu="${esc(id)}"><span>${cur===id?'🎶':'🎵'}</span><b>${esc(trName(id))}</b><small>${cur===id?'いま ながれているよ':MINE_FREE.includes(id)&&!own.has(id)?'鉱山ラジオ':'レコード'}</small></button>`}
  o.querySelector('#dgbx').onclick=()=>{sf('back');C.closeOv()};
  o.querySelectorAll('[data-mu]').forEach(b=>b.onclick=()=>{const id=b.dataset.mu;DG().bgm=id;save();sf('pop');C.closeOv();
    try{H.musAt()}catch(e){}
    const mb=$('dgmus');if(mb){const on=!!mSong();const mi=mb.querySelector('i');(mi||mb).textContent=on?'🎵':'🔇';mb.classList.toggle('on',on)}
    const ln=pickL(MIO_MUS[id==='off'?'off':'on']);H.toast(`${id==='off'?'🔇 BGM オフ':'🎵 '+esc(trName(id))}<small>📡 ミオ「${esc(ln[1])}」</small>`,3000);
    try{MIO.say(ln[0])}catch(e){}
    const G=DG();if(!G.musTold&&id!=='off'){G.musTold=1;save();const [,tx]=ML('dg_music');if(tx)setTimeout(()=>H.toast(`${MICO()} <b>ミナ先生</b><small>${esc(tx)}</small>`,5200),1600)}})}
const TYPES=['mean','rev','listen','spell','arr','arr'];
function ask(){if(!D)return;const id=D.ws[D.wi],I=C.info(id);if(!I)return nextWord();
  let t;for(let k=0;k<6;k++){t=pickL(TYPES);if(t!==D.last)break}
  if(t==='listen'&&!ST.sound)t='mean';if(t==='spell'&&!/^[a-z]{3,}$/.test(I.h))t='rev';if(t==='arr'&&!(window.ORE&&ORE.okWord(I)))t='mean';D.last=t;
  H.show('cg',`<section class="pnl cgp shp dgp" data-stay>${hdr()}<div class="dgscene dgart ${D.path||''}">${window.DGART?`<span class="dgzn">${DGART.zone(D.floor).ico} ${DGART.zone(D.floor).n}</span>`:'<span class="dgme">⛏️</span><span class="dgrock">🪨</span>'}${D.pet?'<span class="dgpetn">🐈</span>':''}<span class="dgn">${D.qi?'2問目':'1問目'}</span></div><div id="dgq" class="dgqbox"></div>${toolsRow()}</section>`);
  bindTop();const box=$('dgq');D.qbox=box;
  try{DGART.mount(H.panel.querySelector('.dgscene'),{f:D.floor,path:D.path,pet:D.pet,crack:D.qi?1:0,fresh:D.qi===0&&D.wi>0&&D.brk})}catch(e){}D.brk=0;
  if(t==='arr')return ORE.arrangeQ(I,box,Math.random()<.5?'arr2':'arr',ok=>answered(id,ok));
  const q=DQ(id,{type:t});C.ask(box,q,r=>answered(id,r.ok&&!r.hint),{tag:'⛏️'})}
function answered(id,ok){if(!D)return;onAnswer(id,ok);if(!D||D.fallen||D.tired)return;
  setTimeout(()=>{if(!D)return;D.qi++;if(D.qi<2)return ask();D.qi=0;D.wi++;D.brk=1;encounter(()=>{if(!D)return;D.wi>=D.ws.length?stairs():ask()})},ok?500:900)}
function onAnswer(id,ok){if(!D)return;D.q++;if(D.qi)qLog(id);try{C.record(id,ok)}catch(e){}if(!D.seenW.includes(id))D.seenW.push(id);
  const sc=document.querySelector('.dgscene');
  if(ok){D.ok++;if(sc){sc.classList.remove('hit');void sc.offsetWidth;sc.classList.add('hit')}sf('knock');try{DGART.hit();DGART.crack(D.qi?3:1);if(D.qi)setTimeout(()=>{try{DGART.breakRock()}catch(e){}},260)}catch(e){}
    if(D.b.beads&&!D.tired){setPhp(php()+3);upd()}
    D.combo++;if(D.combo>D.cmax)D.cmax=D.combo;if(D.combo%5===0)comboGift()}
  else{D.miss++;try{DGART.miss()}catch(e){}if(!D.missed.includes(id))D.missed.push(id);if(D.b.feather>0){D.b.feather--;flyTxt('🪶 金の 羽で セーフ！')}else{if(D.combo>=5)setTimeout(()=>flyTxt(`🔥${D.combo}れんさ おわり`,'bad'),420);D.combo=0;const dmg=5+Math.min(8,Math.floor(D.floor/8));hurt(dmg,'まちがえて')}}
  if(!D||D.fallen)return;
  if(D.tired)return setTimeout(tired,900);
  lowWarn();
  try{mapTop()}catch(e){}}
/* しかけ・わなの ダメージは 鉱山の HP（30〜）に 合わせて 6わりに。 戦いの ダメージは そのまま（why='fight'） */
function hurt(n,why){if(!D)return;if(why!=='fight')n=Math.max(1,Math.round(n*.6));D.badT=Date.now();setPhp(php()-n);const h=php();sf('wrong');if(D.map&&D.st==='floor'){try{DMAP.hurtMe();DMAP.fx(D.map.px,D.map.py,'-'+n,'#ff8080')}catch(e){}}else flyTxt(`❤ -${n}`,'bad');upd()
  const p=H.panel.querySelector('section');if(p){p.classList.remove('mnshake');void p.offsetWidth;p.classList.add('mnshake')}
  if(h<=0&&itTake('dscale')){setPhp(pmax());upd();sf('fanfare');try{SFX.fanfare(2)}catch(e){}setTimeout(()=>H.toast('🐉 竜の うろこが 光った！<small>HP まんたんで 立ちあがった（うろこは くだけた）</small>',3600),300);return}
  if(h<=0){D.fallen=1;setTimeout(collapse,900)}}
/* ⛏️ ほる つかれ（正解の とき）。 0に なったら D.tired → tired() */
function dig(){if(!D)return;const a=hp();if(a<=0)return;const h=Math.max(0,a-DIG);setHp(h);upd();setTimeout(()=>flyTxt(`⛏️ ❤ -${DIG}`,'dig'),120);
  const G=DG();if(!G.digTold){G.digTold=1;save();setTimeout(()=>{const [,tx]=ML('dg_dig',{n:DIG});if(tx&&D)H.toast(`${MICO()} <b>ミナ先生</b><small>${esc(tx)}</small>`,5600)},1200)}
  if(h<=0)D.tired=1}
/* ❤20 を 切ったら ミオが 無線で 1回だけ 声を かける */
function lowWarn(){if(!D||D.lowTold)return;const h=hp();if(h>20||h<=0)return;D.lowTold=1;const L=pickL(DIG_MIO_LOW);
  setTimeout(()=>{if(!D)return;H.toast(`📡 <b>ミオ</b> ${esc(L[0])}<small>${esc(L[1])}</small>`,4800);try{MIO.say(L[0])}catch(e){}},700)}
const DIG_MIO_LOW=[["Boss, you sound tired. Come back soon, OK?","店長、 つかれた 声だよ。 そろそろ 帰ってきてね"],["Your tummy is empty! Eat something or come home!","おなかが へってきたよ！ 何か 食べるか 帰ってきて！"],["Don't dig too hard! I made tea for you.","ほりすぎ ちゅうい！ お茶 いれて まってるよ"]];
/* へとへと: たおれない。 ぜんぶ もちかえる */
function tired(){if(!D)return;C.closeOv();const G=DG();G.tired=(G.tired||0)+1;save();setHp(0);
  card('😮‍💨','もう へとへと…',`<p>おなかが ぺこぺこで もう 歩けない… きょうは ここまで！</p><p class="dgmio">📡 ミオ「<b>Great work, boss! I'm coming to get you.</b>」<br><small>おつかれさま、 店長！ むかえに 行くね</small></p><p class="dghint">🍙おなかが 0の ときは なにも なくさないよ（外で たおれて、 ベッドで 目が さめる）</p>`,[['🎒 ぜんぶ もって 帰る',()=>finish('tired')]]);try{MIO.say("Great work, boss! I'm coming to get you.")}catch(e){}}
function flyTxt(t,cls=''){const st=document.querySelector('.dmwrap')||document.querySelector('.dgscene')||H.panel;if(!st)return;const e=document.createElement('b');e.className='dgfly '+cls;e.textContent=t;st.appendChild(e);setTimeout(()=>e.remove(),1400)}
function nextWord(){D.wi++;D.wi>=D.ws.length?stairs():ask()}

/* ================================================================ 🔥 れんさ（11/23）: つづけて 正解すると 5回ごとに ごほうび。 まちがえると 0に（🪶 金の 羽なら 切れない） */
function comboGift(){const n=D.combo,t=n/5,x=D.b.gpick?2:1;let msg='';
  if(t===1||t%4===1){const v=(12+D.floor)*x;D.got.coins+=v;msg=`🪙+${v}`;sf('coin')}
  else if(t%4===2){const ids=[];for(let i=0;i<x;i++){const k=itemPick(['ladder','crystal']);D.got.it[k]=(D.got.it[k]||0)+1;itAdd(k);ids.push(DG_ITEMS[k].ico)}msg=ids.join('');sf('pickup')}
  else if(t%4===3){let c=0;for(let i=0;i<x;i++){const id=oreWord(D.floor,true);if(id){D.got.ore.push(id);c++}}msg=c?`🪨×${c}`:'';if(!c){const v=(12+D.floor)*x;D.got.coins+=v;msg=`🪙+${v}`}sf('pickup')}
  else{const k=itemPick(['potion','candle','firefly','okey','compass','beads']);D.got.it[k]=(D.got.it[k]||0)+x;itAdd(k,x);msg=DG_ITEMS[k].ico+(x>1?'×2':'');try{SFX.fanfare(1)}catch(e){sf('pickup')}}
  setTimeout(()=>flyTxt(`🔥${n}れんさ！ ${msg}`),300);
  if(n===5)tell('combo');
  if(n>=10&&n%10===0){const L=pickL(MIO_COMBO);setTimeout(()=>H.toast(`🔥 ${n}れんさ！<small>📡 ミオ「${esc(L[1])}」</small>`,2600),700);try{MIO.say(L[0])}catch(e){}}}
const MIO_COMBO=[["Wow, combo ten! You're on fire, boss!","わあ、 10れんさ！ 店長、 ノリノリだね！"],["Amazing! Keep going, keep going!","すごい！ その ちょうし、 その ちょうし！"],["I can hear your pickaxe from here! Clang, clang!","ここまで つるはしの 音が 聞こえるよ！ カン、 カン！"],["No mistakes? Are you a word machine?","まちがい なし？ ことばの ロボット なの？"]];

/* はじめて 見た しかけ・アイテムは ミナ先生が ひとこと（1回だけ） */
function tell(k){const G=DG();G.told=G.told||{};if(G.told[k])return;G.told[k]=1;save();const [,tx]=ML('dg_'+k);if(tx)setTimeout(()=>H.toast(`${MICO()} <b>ミナ先生</b><small>${esc(tx)}</small>`,5600),900)}
/* しかけの 中の 1問（この 回に 答えた ことばの ふくしゅう）。 cb(ok) */
/* 11/23 ユーザー「同じ 単語が 何度も 出てくる」: しかけの 問題は 「さいきん 出した 8つ」を さけ、 1回の 鉱山で 同じ ことばは 2回まで。
   ふくしゅう（この 回に 答えた ことば）が つきたら 新しい ことばを まぜる */
const qLog=id=>{D.qlog=D.qlog||[];D.qlog.push(id);if(D.qlog.length>8)D.qlog.shift()};
function revW(){D.rc=D.rc||{};const rec=new Set(D.qlog||[]),ok=id=>!rec.has(id)&&(D.rc[id]||0)<2&&C.info(id)&&hard(C.info(id));
  let pool=[...new Set([...D.seenW,...D.ws])].filter(ok);
  if(pool.length<2)pool=pool.concat(words5(D.floor).filter(ok));
  if(!pool.length)pool=words5(D.floor);
  const m=Math.min(...pool.map(id=>D.rc[id]||0));pool=pool.filter(id=>(D.rc[id]||0)===m);
  const id=pickL(pool);D.rc[id]=(D.rc[id]||0)+1;qLog(id);return id}
function quickQ(box,cb,id){if(id)qLog(id);else id=revW();const I=C.info(id);if(!I){cb(true);return}
  const t=pickL(['mean','rev','rev',...(ST.sound?['listen']:[])]);const q=DQ(id,{type:t});
  C.ask(box,q,r=>{const ok=r.ok&&!r.hint;try{C.record(id,ok)}catch(e){}cb(ok)},{tag:'⛏️',fast:1})}
/* しかけ用の 画面（上に 絵と 説明・下に 問題や ボタン） */
/* 11/23 ユーザー「鉱山 ショボい・イベントも 楽しくない」: できごとは 「舞台」で。 上に その 階の ドット絵（鉱夫と 景色）、 右に 主役が 登場する。
   悪い できごとは 赤く ゆれる（hurt の 直後 / cls に bad）。 本文と ボタンは 少し おくれて 出る */
const isBad=cls=>/\bbad\b/.test(cls)||(D&&Date.now()-(D.badT||0)<1600);
function stageIn(o,cls){const st=o.querySelector('.dgstage');if(!st||!D)return;try{DGART.mount(st,{f:D.floor,path:D.path,stage:1,pet:D.pet})}catch(e){}
  if(isBad(cls)){o.querySelector('.dgev').classList.add('bad');st.classList.add('bad')}}
const stageH=(ico,anim='')=>`<div class="dgstage"><span class="dgact ${anim}">${ico}</span></div>`;
function gov(ico,title,body,cls=''){const o=C.ov(`<div class="dgev dgg dgst ${cls}">${stageH(ico,/boss/.test(cls)?'':'dga-pop')}<b class="dgtt">${title}</b><div class="dgeb">${body}</div><div class="dggq"></div><div class="row dgeb2"></div></div>`,'dgov');o.dataset.stay=1;stageIn(o,cls);return {o,q:o.querySelector('.dggq'),b:o.querySelector('.dgeb2'),body:o.querySelector('.dgeb'),act:o.querySelector('.dgact')}}
/* 🎭 かけあい: せりふを 1つずつ（▶で つぎ）。 who: emma / mio / me / nar / 任意の [ico,名前] */
const WHO={emma:['🧑‍🦰','エマ'],mio:['📡','ミオ'],me:['🙋','じぶん'],nar:['','']};
function talkSeq(g,lines,end){let i=0;const box=document.createElement('div');box.className='dgtalk';g.body.appendChild(box);
  const step=()=>{if(i>=lines.length){g.b.innerHTML='';return end()}const [w,en,ja]=lines[i++],W=Array.isArray(w)?w:WHO[w]||WHO.nar;
    box.insertAdjacentHTML('beforeend',`<div class="dgln ${w==='nar'?'nar':''} ${w==='me'?'me':''}">${W[0]?`<span class="dgwho">${W[0]} ${esc(W[1])}</span>`:''}${en?`<p class="en">${esc(en)}</p>`:''}${ja?`<p class="ja">${esc(ja)}</p>`:''}</div>`);
    const ls=box.querySelectorAll('.dgln');if(ls.length>3)ls[0].remove();
    if(en){if(w==='mio'){try{MIO.say(en)}catch(e){}}else if(w!=='me'){try{H.say('es',en)}catch(e){}}}
    sf(w==='nar'?'tick':'pop');btnsIn(g.b,[[i<lines.length?'▶ つぎ':'▶',step]])};
  step()}
const btnsIn=(el,btns)=>{el.innerHTML=btns.map((b,i)=>`<button data-b="${i}" class="${b[2]||''}">${b[0]}</button>`).join('');el.querySelectorAll('[data-b]').forEach(e=>e.onclick=()=>{sf('step');btns[+e.dataset.b][1]()})};

/* ================================================================ できごと（ことば 1つ ごと） */
/* 11/23 ユーザー「仕掛けも いまいち」: 番人・鉱脈・かんばん・色の糸・魔法陣・地下水・まいごの 探検家・ミミック を 追加 */
const EVN={gem:['💎','宝石'],chest:['📦','宝箱'],ore:['🪨','原石'],tcard:['🎁','宝カード'],item:['🎒','アイテム'],trap:['⚠️','わな'],spring:['⛲','いずみ'],gamble:['🎩','手品師'],merchant:['🐹','行商人'],echo:['🗣️','こだま'],rail:['🛤️','トロッコ'],ghost:['👻','？？？'],
 golem:['🗿','ことばの 番人'],vein:['✨','光る 鉱脈'],sign:['🪧','英語の かんばん'],thread:['🧵','色の 糸'],warp:['🌀','魔法陣'],flood:['🌊','地下水'],lost:['🧑‍🦰','まいごの 探検家'],
 mapp:['🗺️','地図の かけら'],cat:['🐈','坑道ねこ'],rush:['⏱️','落盤'],fossil:['🦴','ことばの 化石'],rune:['🔤','古代文字'],story:['📖','エマの 冒険']};
const GOOD=[['gem',30],['chest',16],['ore',22],['item',10],['vein',12],['tcard',3]];
const wpick=W=>{const tot=W.reduce((a,w)=>a+w[1],0);let x=Math.random()*tot;for(const [n,w] of W){if(x<w)return n;x-=w}return W[0][0]};
function roll(){const p=pathOf(D.path);if(D.b.star){D.b.star=0;return 'tcard'}if(D.b.clover>0){D.b.clover--;return wpick(GOOD)}
  if(Math.random()>p.ev+(D.b.charm?.15:0))return null;
  const W=[['gem',26],['chest',9*p.tr],['ore',(p.ore?40:18)],['tcard',3*p.tr],['item',6*p.tr],['trap',p.trap*100*(D.b.charm?.5:1)],['spring',p.spring?14:3],['gamble',4],['merchant',3],['echo',6],
    ['golem',p.hid?3:6],['vein',p.ore?10:6],['sign',p.hid?0:6],['thread',5],['warp',p.hid?0:3],['flood',p.hid?0:(p.spring?8:3)],['lost',3],['mapp',D.vault?0:4],['cat',D.pet?0:2],['rush',p.hid?0:5],['fossil',5],['rune',4],...(p.rail?[['rail',12]]:[]),...(nightDeep()?[['ghost',4]]:[])].filter(w=>w[1]>0);
  return wpick(W)}
/* 11/23 起伏: 1つの 階に 「見どころ」が 1つ（列の ❗）。 ほかの ことばの あとは 小さな 見つけ物が ときどき。
   できごとの 前に 鉱夫の 頭に 「！」が 出て 音が なる（ドキッと する 間） */
const BIG=[['chest',14],['golem',8],['vein',10],['sign',8],['thread',7],['lost',6],['cat',4],['rush',7],['fossil',7],['rune',6],['mapp',6],['merchant',5],['gamble',5],['warp',4],['flood',4],['spring',4],['trap',8]];
const SMALL=['gem','gem','gem','ore','ore','item','echo'];
function bigRoll(){const p=pathOf(D.path);if(storyReady()&&!D.storyRun)return 'story';
  const W=BIG.filter(([k])=>!(k==='cat'&&D.pet)&&!(k==='mapp'&&D.vault)&&!(p.hid&&/trap|sign|warp|flood|rush/.test(k))).map(([k,w])=>[k,k==='trap'?w*p.trap*4:k==='chest'?w*p.tr:k==='vein'&&p.ore?w*2:k==='spring'&&p.spring?w*3:w]);
  if(p.rail)W.push(['rail',12]);if(nightDeep())W.push(['ghost',5]);return wpick(W)}
function encounter(go){const i=D.wi-1;let k;
  if(D.pre&&i>=0&&D.pre[i]!==undefined){k=D.pre[i];D.pre[i]=undefined}
  else if(i===D.hl)k=D.b.star||D.b.clover>0?roll():bigRoll();
  else k=D.b.star||D.b.clover>0?roll():Math.random()<pathOf(D.path).ev*.45+(D.b.charm?.15:0)?pickL(SMALL):null;
  if(!k)return go();if(k==='story')D.storyRun=1;
  const run=()=>{if(!D||D.fallen)return;if(D.b.twin&&k!=='story'){D.b.twin=0;return EV[k](()=>{if(!D||D.fallen)return;flyTxt('🪞 もう 1回！');EV[k](go)})}EV[k](go)};
  if(SMALL.includes(k)&&k!=='echo')return run();
  bang(k,run)}
/* 「！」の 間 */
function bang(k,then){const sc=document.querySelector('.dmwrap')||document.querySelector('.dgscene');const bad=/trap|flood|rush|ghost/.test(k),big=/story|golem|lost|cat|mapp/.test(k);
  try{SFX[bad?'rumble':big?'chance':'tease']()}catch(e){sf('pop')}
  if(sc){const e=document.createElement('b');e.className='dgbang '+(bad?'bad':'');e.textContent=bad?'！？':k==='story'?'…！':'！';sc.appendChild(e);setTimeout(()=>e.remove(),1100);if(bad){sc.classList.remove('quake');void sc.offsetWidth;sc.classList.add('quake')}}
  setTimeout(then,bad?750:600)}
/* 小さな 見つけ物: 画面の 上に うかぶだけで すすむ */
function pop(t,go){flyTxt(t);try{DGART.burst(12,['#ffe080','#fff','#9fe0ff'])}catch(e){}setTimeout(go,650)}
const nightDeep=()=>{try{const h=GH();return h<4}catch(e){return false}};
const luck=()=>(D.b.luck?2:1);
function card(ico,title,body,btns,cls=''){const o=C.ov(`<div class="dgev dgst ${cls}">${stageH(ico,/shake/.test(cls)?'dga-shake':/boom|sp|boss/.test(cls)?'dga-big':'dga-pop')}<b class="dgtt">${title}</b><div class="dgeb">${body}</div><div class="row dgeb2">${btns.map((b,i)=>`<button data-b="${i}" class="${b[2]||''}">${b[0]}</button>`).join('')}</div></div>`,'dgov');o.dataset.stay=1;stageIn(o,cls);
  if(/sp|boom/.test(cls))setTimeout(()=>{try{DGART.burst(26,['#ffe080','#fff','#ff9ae0','#9fe0ff'],150,30)}catch(e){}},200);
  o.querySelectorAll('[data-b]').forEach(e=>e.onclick=()=>{sf('step');C.closeOv();btns[+e.dataset.b][1]()})}
const EV={
 /* 11/23: 小さな 見つけ物は 画面を とめない（岩から とびだして 数字が うかぶだけ） */
 gem:go=>{const fl=D.floor,gi=Math.min(MINE_GEM.length-1,Math.floor(Math.random()*(2+fl/30))),G=MINE_GEM[gi],v=Math.round((G[2]+fl*1.2)*luck()*(D.b.mag?1.5:1)*(D.b.crown?2:1));
  D.got.coins+=v;D.got.gems[G[0]]=(D.got.gems[G[0]]||0)+1;sf('coin');pop(`${G[0]} ${G[1]} 🪙+${v}`,go)},
 chest:go=>{const key=hasKey(),mim=Math.random()<.22;if(mim)setTimeout(()=>{try{SFX.creak()}catch(e){}},500);card('📦',mim?'宝箱だ！ …ガタッ？':'宝箱だ！',`<p>${key?'🗝️ かぎで あければ 中身が ごうかに なる（ミミックでも 平気）':'そのまま あけてみよう'}</p>${DG().told&&DG().told.mimic?'<p class="dghint">…ときどき にせものが いるらしい</p>':''}`,[...(key?[['🗝️ かぎで あける',()=>{useKey();chestOpen(2,go)},'']]:[]),['あける',()=>mim?mimic(go):chestOpen(1,go),key?'sub':'']],mim?'shake':'')},
 ore:go=>{const id=oreWord(D.floor,true);if(!id)return EV.gem(go);D.got.ore.push(id);sf('pickup');const I=C.info(id);
  if(isPol(id)){const G=DG();if(!G.polTold){G.polTold=1;save();const [,tx]=ML('dg_pol');if(tx)setTimeout(()=>H.toast(`${MICO()} <b>ミナ先生</b><small>${esc(tx)}</small>`,5600),700)}
    return card('🪨','📖 ブックの ことばの 原石！',`<p class="en">${esc(word(I))}</p><p>もう 記録してある ことば。 お店で 少し みがけば（3問）、 すぐ 売れる カードに なるよ</p>`,[['つづける',go]],'ore')}
  card('🪨','原石を 見つけた！',`<p>まだ 持っていない ことばが ねむっている 原石。 帰ったら お店の 作業台で みがこう</p><p class="dghint">ヒント: ${esc(String(I.ja).split(/[、,]/)[0])}</p>`,[['つづける',go]],'ore')},
 tcard:go=>{if(!window.CARDS||!CARDS.find1)return EV.gem(go);const g=CARDS.find1(D.floor/3+5);const id='t:'+g.c.e;D.got.cards.push(id);try{SFX.fanfare(1)}catch(e){}
  card('🎁','宝カードを 見つけた！',`<div class="dgcard">${C.face(id,{mini:1,ja:1,marks:false})}</div>${g.isNew?'<p class="mnnew">NEW!</p>':''}`,[['やった！',go]])},
 item:go=>{if(Math.random()<.05)return special(go);const id=itemPick();D.got.it[id]=(D.got.it[id]||0)+1;itAdd(id);sf('pickup');const t=DG_ITEMS[id];
  if(DG().itSeen&&DG().itSeen[id]){return pop(`${t.ico} ${t.n}を 拾った`,go)}DG().itSeen=Object.assign(DG().itSeen||{},{[id]:1});save();
  identify(id,go)},
 trap:(go,T0)=>{sf('mTrap');const T=T0||pickL(TRAPS);if(!T0&&window.DGI&&D.st==='floor'&&document.querySelector('.dmwrap'))return DGI.trapCmd(T,ok=>ok?go():EV.trap(go,T));
  if(!T.must&&(D.b.guard>0||itN('compass')>0)){if(D.b.guard>0)D.b.guard--;else itTake('compass');sf('pickup');return card('🛡️',`${T.n}… でも よけた！`,`<p>${D.b.guard>=0?'まもりの 道具の おかげ':''}</p>`,[['ふう…',go]])}
  if(itN('dice'))return card('⚠️',`${T.n}だ！`,`<p>🎲 やりなおしの サイコロで ふりなおす？</p><p class="dghint">べつの できごとに かわる（いいことか どうかは 運しだい）</p>`,[['🎲 ふりなおす',()=>{itTake('dice');sf('pickup');let k='trap';for(let t=0;t<8&&k==='trap';t++)k=roll()||'gem';flyTxt('🎲 コロコロ…');EV[k](go)}],['そのまま',()=>T.f(go),'sub']]);
  T.f(go)},
 spring:go=>{card('⛲','ふしぎな いずみ','<p>すきとおった 水が わいている。 のむ？</p>',[['のむ',()=>{if(Math.random()<.85){const a=php();setPhp(a+12);sf('eat');card('💧','元気が 出た！',`<p>❤ ${a} → ${php()}</p>`,[['つづける',go]])}else{hurt(5,'');if(!D.fallen)card('🤢','にがい！','<p>❤ -5 … ただの 鉱泉だった</p>',[['つづける',go]])}}],['のまない',go,'sub']])},
 gamble:go=>{card('🎩','もぐらの 手品師','<p>"Which cup?" 3つの カップの どれかに 金貨が 1まい。</p>',[0,1,2].map(i=>[['🥤','🥤','🥤'][i]+' '+(i+1),()=>{const win=Math.random()<.34*luck();if(win){const v=20+D.floor*2;D.got.coins+=v;sf('coinIn');card('🪙','あたり！',`<p>"Lucky you!" 🪙 +${v}</p>`,[['つづける',go]])}else{sf('pop');card('💨','はずれ…','<p>"Better luck next time!"（また こんど！）</p>',[['つづける',go]])}},'sub']))},
 merchant:go=>{const id=itemPick(),t=DG_ITEMS[id],p=30+Math.floor(D.floor/2)+((t.r||1)-1)*10;
  card('🐹','行商人の ハムさん',`<p>"Want to buy ${t.ico}? Only ${p} coins!"</p><p>${t.n}: ${esc(t.s)}</p><small>（もちあるいている コイン 🪙${ST.coins}）</small>`,[[`🪙${p}で 買う`,()=>{if(ST.coins<p){sf('wrong');H.toast('🪙 コインが たりないよ');return go()}ST.coins-=p;H.head();itAdd(id);sf('buy');go()}],['"No, thanks."',go,'sub']])},
 echo:go=>{const L=pickL(ECHO),ch=H.shuffle([L,...H.shuffle(ECHO.filter(x=>x!==L)).slice(0,2)]);try{H.say('es',L[0])}catch(e){}
  card('🗣️','こだまが 聞こえる…',`<p class="en">"${esc(L[0])}"</p><p class="dghint">なんて 言ってる？（あたると 🪙）</p>`,ch.map(c=>[esc(c[1]),()=>{if(c===L){const v=6+Math.floor(D.floor/2);D.got.coins+=v;sf('coin');card('🗣️','そのとおり！',`<p class="en">"${esc(L[0])}"</p><p>${esc(L[1])}</p><p>🪙 +${v}</p>`,[['つづける',go]])}else{sf('pop');card('🗣️','おしい！',`<p class="en">"${esc(L[0])}"</p><p>＝ ${esc(L[1])}</p>`,[['つづける',go]])}},'sub']))},
 rail:go=>{card('🛤️','古い トロッコ','<p>線路の 上に トロッコ。 のってみる？（どこまで 行くかは 運しだい）</p>',[['のる！',()=>{const n=1+Math.floor(Math.random()*3);if(Math.random()<.25){hurt(10,'');if(D.fallen)return;card('💥','脱線！',`<p>❤ -10 … でも ${n}階 下まで 来た</p>`,[['いたた…',()=>{D.floor+=n;go()}]])}else card('💨',`ビューン！ ${n}階 下へ`,'<p>あっというまに 下の 階へ。</p>',[['すごい！',()=>{D.floor+=n;go()}]])}],['のらない',go,'sub']])},
 ghost:go=>{card('👻','夜中の 坑道…','<p>"Is anybody there?"… 遠くで だれかの 声。 ランタンの 光が ふっと 消えた。</p><p>足もとに 古い 金貨が おちていた。</p>',[['ひろって いそぐ',()=>{D.got.coins+=40;go()}]])},
 /* 🗿 ことばの 番人: この 回に 答えた ことばから 3問。 たたかう・こっそり・回り道（ことば 1つ ふえる） */
 golem:go=>{tell('golem');const g=gov('🗿','ことばの 番人が 道を ふさいでいる！','<p class="en">"Answer my three questions, and I will let you pass."</p><p class="dghint">「3つの 問いに 答えれば 通してやろう」</p>');
  btnsIn(g.b,[['⚔️ ちょうせん（3問）',()=>fight()],['🤫 こっそり 通る',()=>{C.closeOv();if(Math.random()<.5){sf('pickup');card('🤫','うまく ぬけた！','<p>番人は 気づかなかった…</p>',[['ふう',go]])}else{hurt(7,'');if(!D.fallen)card('🗿','見つかった！','<p class="en">"Where are you going?"</p><p>どこへ 行く？ ❤ -7</p>',[['にげる…',go]])}},'sub'],['↩️ 回り道（ことば +1）',()=>{C.closeOv();D.ws.push(...words5(D.floor).slice(0,1));D.extra=(D.extra||0)+1;H.toast('↩️ 回り道… この 階は ことばが 1つ ふえた',2400);go()},'sub']]);
  function fight(){let n=0,ok=0;g.b.innerHTML='';const hpb=()=>`<p class="dgghp">🗿 ${'🟫'.repeat(3-ok)}${'⬜'.repeat(ok)} <small>${n}/3</small></p>`;g.body.innerHTML=hpb();
    const next=()=>{if(n>=3)return end();quickQ(g.q,r=>{n++;if(r){ok++;sf('knock')}g.body.innerHTML=hpb();setTimeout(next,250)})};
    const end=()=>{C.closeOv();if(ok===3){const t=giveIt(itemPick(['potion','candle','firefly','okey','compass'])),v=Math.round((30+D.floor*2)*luck());D.got.coins+=v;try{SFX.fanfare(2)}catch(e){}card('🗿','番人に みとめられた！',`<p class="en">"Well done. You may pass."</p><p>みごとだ。 通るが よい。</p><p>🪙 +${v} ・ ${t.ico} ${t.n}</p>`,[['やった！',go]])}
      else if(ok===2){const v=Math.round((15+D.floor)*luck());D.got.coins+=v;sf('coin');card('🗿','なんとか 通してくれた',`<p class="en">"Not bad."</p><p>わるくない。 🪙 +${v}</p>`,[['つづける',go]])}
      else{hurt(6,'');if(!D.fallen)card('🗿','おしかえされた！',`<p class="en">"Study more, little miner."</p><p>もっと 勉強せよ、 小さな 鉱夫よ。 ❤ -6</p><p class="dghint">答えた ことばは 🏕️ たき火の けむりで 見かえせるよ</p>`,[['くやしい…',go]])}};
    next()}},
 /* ✨ 光る 鉱脈: 1問 ごとに 宝石が ふえるが くずれる 確率も 上がる（押すか 引くか） */
 vein:go=>{tell('vein');let pot=0,n=0;const g=gov('✨','光る 鉱脈だ！','');const mul=luck()*(D.b.mag?1.5:1)*(D.b.crown?2:1);
  const draw=()=>{const risk=Math.min(70,n*12);g.body.innerHTML=`<p>ほるたびに 1問。 宝石が ふえるけど、 くずれる かも…</p><p class="dgpot">💎 ${pot?`🪙${pot} ぶん`:'まだ 0'}</p><p class="dghint">くずれる 確率 ${risk}%${n?' ・ まちがえると 半分だけ もって にげる':''}</p>`;
    g.q.innerHTML='';btnsIn(g.b,[[`⛏️ ${n?'もっと':''}ほる（1問）`,swing],...(n?[[`💰 ここで やめる（🪙${pot}）`,()=>{C.closeOv();D.got.coins+=pot;sf('coinIn');card('💎','たっぷり ほれた！',`<p>🪙 ${pot} ぶんの 宝石</p>`,[['つづける',go]])},'sub']]:[['やめておく',()=>{C.closeOv();go()},'sub']])])};
  const swing=()=>{g.b.innerHTML='';quickQ(g.q,ok=>{n++;
    if(!ok){const k=Math.floor(pot/2);C.closeOv();D.got.coins+=k;card('💥','ガラガラ… くずれた！',`<p>${k?`🪙${k} だけ もって にげた`:'なにも とれなかった…'}</p>`,[['あぶなかった',go]]);return}
    const add=Math.round((10+D.floor*.8+n*6)*mul);pot+=add;sf('coin');
    if(Math.random()<Math.min(.7,(n-1)*.12)){C.closeOv();hurt(5,'');if(D.fallen)return;const k=Math.floor(pot/2);D.got.coins+=k;card('💥','くずれた！',`<p>❤ -5。 🪙${k}（半分）だけ ひろえた</p><p class="dgmio">📡 ミオ「<b>Are you OK?! Get out of there!</b>」<br><small>だいじょうぶ？！ にげて！</small></p>`,[['いたた…',go]]);return}
    draw()})};
  draw()},
 /* 🪧 英語の かんばん: 読めれば 宝の 道、 読みちがえると わな */
 sign:go=>{tell('sign');const S=pickL(SIGNS);try{H.say('es',S[0])}catch(e){}
  card('🪧','英語の かんばんが ある',`<p class="en dgsign">${esc(S[0])}</p><p class="dghint">左と 右、 どっちへ 行く？</p>`,[['⬅️ 左の 道',()=>pick('L')],['➡️ 右の 道',()=>pick('R')]]);
  function pick(w){const tr=`<p class="dghint">「${esc(S[0])}」＝ ${esc(S[1])}</p>`;
    if(w===S[2]){sf('correct');card('🪧','かんばんの とおり！',`<p>読めたね！ 宝が あった</p>${tr}`,[['あける',()=>chestOpen(1,go)]])}
    else{const T=pickL(TRAPS.filter(t=>!t.must&&!t.q));card('🪧','あれ… 道を まちがえた？',tr,[['すすむ…',()=>T.f(go),'sub']])}}},
 /* 🧵 色の 糸: 英語の 指示で 正しい 色を 切る（色の 名前は 出さない） */
 thread:go=>{tell('thread');const cs=H.shuffle([...COLORS]).slice(0,3),ai=Math.random()*3|0,a=cs[ai],o=cs.filter((c,i)=>i!==ai);
  const T=pickL([`Cut the ${a[0]} thread.`,`Only the ${a[0]} thread is safe.`,`Don't cut the ${o[0][0]} or the ${o[1][0]} thread.`,`The ${o[0][0]} and ${o[1][0]} threads are traps!`]);
  const o2=C.ov(`<div class="dgev"><div class="dgei">🧵</div><b>糸で しばられた 宝箱</b><div class="dgeb"><p>メモが はさまっている。</p><p class="en dgsign">"${esc(T)}"</p><p class="dghint">どの 色の 糸を 切る？</p></div><div class="dgthr">${cs.map((c,i)=>`<button data-t="${i}" style="--c:${c[2]}" aria-label="糸 ${i+1}"><i></i>✂️</button>`).join('')}</div></div>`,'dgov');o2.dataset.stay=1;
  o2.querySelectorAll('[data-t]').forEach(b=>b.onclick=()=>{const i=+b.dataset.t;C.closeOv();const jp=`<p class="dghint">"${esc(T)}"<br>${cs.map(c=>`${c[0]}＝${c[1]}`).join('・')}</p>`;
    if(i===ai){sf('correct');card('✂️','パチン！ ほどけた',`<p>正しい 糸だった！</p>${jp}`,[['あける',()=>chestOpen(1,go)]])}else{hurt(5,'');if(!D.fallen)card('💥','ボン！ わなの 糸だった',`<p>❤ -5</p>${jp}`,[['いたた…',go]])}})},
 /* 🌀 ふしぎな 魔法陣: 何階 動くかは 運しだい（上にも 下にも） */
 warp:go=>{tell('warp');card('🌀','ふしぎな 魔法陣','<p>床に 光る もようが ある。 のってみる？</p><p class="dghint">下へ 何階も 行けるかも… でも 上に もどされる ことも</p>',[['のる！',()=>{const n=pickL([-2,-1,1,2,2,3,3,4,5]);const to=Math.max(1,D.floor+n),d=to-D.floor;D.floor=to;sf(d>0?'coinIn':'wrong');
    card('🌀',d>0?`ぐるぐる… ${d}階 下へ！`:d<0?`あれれ… ${-d}階 上に もどされた`:'なにも おきなかった',`<p>いまは 地下${D.floor}階</p>`,[['つづける',go]])}],['のらない',go,'sub']])},
 /* 🌊 地下水: さけられない。 ❤を へらして 走るか、 回り道で ことばを 1つ ふやすか */
 flood:go=>{tell('flood');card('🌊','地下水が あふれてきた！','<p>道が 水びたし… どうする？</p>',[['🏃 走って ぬける（❤ -6）',()=>{hurt(6,'');if(!D.fallen)go()}],['🧗 回り道（ことば +1）',()=>{addWordMon();H.toast('🧗 回り道… モンスターが 1ぴき ふえた',2400);go()},'sub']])},
 /* 🧑‍🦰 まいごの 探検家 エマ: 英語の おねがいを 聞いて 持ち物を わたすと お礼 */
 /* 🗺️ 宝の 地図の かけら: 3まい（帰っても のこる）で 「宝の 地図の へや」が つぎの 分かれ道に 出る */
 mapp:go=>{const G=DG();G.mp=(G.mp||0)+1;save();sf('pickup');tell('mapp');
  if(G.mp>=3){G.mp=0;save();D.vault=1;try{SFX.fanfare(2)}catch(e){}return card('🗺️','地図が そろった！','<p>3まいの かけらを ならべると… <b>宝の へや</b>の 場所が わかった！</p><p class="dghint">つぎの 分かれ道に 🗺️ が 出るよ</p>',[['いそごう！',go]])}
  card('🗺️','宝の 地図の かけら',`<p>古い 地図の 切れはし。 <b>${G.mp} / 3</b></p><p class="dghint">3まい そろうと 宝の へやへ 行ける（帰っても のこる）</p>`,[['しまう',go]])},
 /* 🐈 坑道ねこ: 食べ物を あげると ついてくる。 階段の たびに なにか くわえてくる */
 cat:go=>{tell('cat');let F=[];try{F=lunchL()}catch(e){}try{H.say('es','Meow?')}catch(e){}
  card('🐈','坑道ねこが こっちを 見ている','<p class="en">"Meow?"</p><p>おなかが すいている みたい…</p>',[...(F.length?[[`${F[0].ico} ${esc(F[0].n)}を あげる`,()=>{lunchTake(F[0].id);D.pet='cat';try{DGART.setPet('cat')}catch(e){}sf('eat');
      card('🐈','ねこが ついてきた！','<p>この 回は いっしょに 下りてくれる。 階段の たびに なにか 見つけてくるよ</p><p class="dgmio">📡 ミオ「<b>A cat? So cute! What\'s its name?</b>」<br><small>ねこ？ かわいい！ 名前は？</small></p>',[['よろしくね',go]]);try{MIO.say("A cat? So cute! What's its name?")}catch(e){}}]]:[]),
    ['なでる',()=>{const v=5+Math.floor(D.floor/4);D.got.coins+=v;sf('coin');card('🐈','ゴロゴロ…',`<p>ねこは 🪙${v}を おいて どこかへ 行った</p>${F.length?'':'<p class="dghint">食べ物が あったら ついてきたかも</p>'}`,[['またね',go]])},'sub']])},
 /* ⏱️ 落盤カウントダウン: 3問を 時間内に。 ぜんぶ 正解で 大きな 宝石 */
 rush:go=>{tell('rush');const lim=27000,t0=Date.now();let n=0,ok=0,over=false;sf('wrong');
  const g=gov('⏱️','落盤だ！ 天井が くずれてくる！','<p>3問 答えて 宝石を ほりだして にげろ！</p><div class="dgtime"><i></i></div><p class="dgrc">0 / 3</p>','rush');const bar=g.o.querySelector('.dgtime i');
  const tk=setInterval(()=>{if(over)return clearInterval(tk);const r=1-(Date.now()-t0)/lim;if(bar)bar.style.width=Math.max(0,r*100)+'%';if(r<=0){end()}},100);
  const end=()=>{if(over)return;over=true;clearInterval(tk);C.closeOv();
    if(ok===3){const v=Math.round((30+D.floor*2.5)*luck()*(D.b.mag?1.5:1));D.got.coins+=v;try{SFX.fanfare(2)}catch(e){}card('💎','まにあった！',`<p>3問 ぜんぶ 正解！ 🪙 ${v} ぶんの 宝石</p>`,[['ふう！',go]])}
    else{const v=Math.round((8+D.floor)*ok);D.got.coins+=v;hurt(5,'');if(!D.fallen)card('💥','ゴゴゴ… ぎりぎり にげた',`<p>${ok}問 正解${v?` ・ 🪙${v}`:''} ・ ❤ -5</p>`,[['あぶなかった',go]])}};
  const next=()=>{if(over)return;if(n>=3)return end();quickQ(g.q,r=>{if(over)return;n++;if(r)ok++;else return end();const e=g.o.querySelector('.dgrc');if(e)e.textContent=`${ok} / 3`;setTimeout(next,150)})};
  next()},
 /* 🦴 ことばの 化石: この 回の ことばの 文字が ばらばらに。 ならべかえて ほりだす */
 fossil:go=>{const id=revW(),I=C.info(id);if(!I||!window.ORE||!ORE.okWord(I))return EV.rune(go);tell('fossil');
  const g=gov('🦴','ことばの 化石が うまっている','<p>文字が ばらばらに なっている。 ならべて ほりだそう</p>');
  ORE.arrangeQ(I,g.q,'arr',ok=>{try{C.record(id,ok)}catch(e){}C.closeOv();if(ok){const v=Math.round((20+D.floor*1.5)*luck());D.got.coins+=v;let it='';if(Math.random()<.35){const t=giveIt();it=` ・ ${t.ico} ${t.n}`}sf('coinIn');card('🦴','きれいに ほりだせた！',`<p class="en">${esc(word(I))}</p><p>${esc(String(I.ja).split(/[、,]/)[0])}</p><p>🪙 +${v}${it}</p>`,[['つづける',go]])}
    else card('🦴','くだけちゃった…',`<p class="en">${esc(word(I))}</p><p>${esc(String(I.ja).split(/[、,]/)[0])}</p>`,[['ざんねん',go]])},{quiet:1})},
 /* 🔤 古代文字の かべ: 正しい つづりの 石を おすと かくし金庫が ひらく */
 rune:go=>{tell('rune');const id=revW(),I=C.info(id);if(!I)return go();const q=DQ(id,{type:/^[a-z]{3,}$/.test(I.h)?'spell':'rev'});
  const g=gov('🔤','古代文字の かべ','<p>石が 4つ。 正しい つづりの 石を おせ…</p>','rune');
  C.ask(g.q,q,r=>{const ok=r.ok&&!r.hint;try{C.record(id,ok)}catch(e){}C.closeOv();if(ok){sf('correct');card('🔤','ゴゴゴ… かべが ひらいた！','<p>かくし金庫だ！</p>',[['あける',()=>chestOpen(2,go)]])}else{hurt(4,'');if(!D.fallen)card('🏹','ヒュッ！ 矢が とんできた','<p>❤ -4</p>',[['いたた…',go]])}},{tag:'🔤',fast:1})},
 story:go=>storyEv(go),
 lost:go=>{tell('lost');const N=pickL(LOST_ASK),have=N.has();try{H.say('es',N.en)}catch(e){}
  card('🧑‍🦰','まいごの 探検家 エマ',`<p class="en">"${esc(N.en)}"</p><p class="dghint">${esc(N.ja)}</p>`,[...(have?[[`${have.ico} ${esc(have.n)}を わたす`,()=>{have.give();const v=Math.round((40+D.floor*2)*luck()),t=giveIt(itemPick(['potion','candle','firefly']));D.got.coins+=v;D.b.see=1;try{SFX.fanfare(2)}catch(e){}
      card('🧑‍🦰','"Thank you so much!"',`<p>ほんとうに ありがとう！</p><p class="en">"Take this. And the next path… I know where the gold is!"</p><p class="dghint">これ あげる。 つぎの 分かれ道… 金の ありかを 知ってるの！</p><p>🪙 +${v} ・ ${t.ico} ${t.n} ・ 🕯️ つぎの 分かれ道が 見える</p>`,[['よかった！',go]]);try{H.say('es','Thank you so much!')}catch(e){}}]]:[]),
    [have?'"Sorry…"（わたさない）':'"Sorry, I don\'t have one."',()=>{card('🧑‍🦰','"That\'s OK. Good luck!"','<p>だいじょうぶ。 がんばってね！</p><p class="dghint">（おねがいの 物を もっていれば お礼が もらえたかも）</p>',[['つづける',go]])},'sub']])}};
const SIGNS=[["Gold is on the left.","金は 左に ある。",'L'],["Danger! Do not go right.","きけん！ 右へ 行くな。",'L'],["The right tunnel is safe.","右の トンネルは あんぜん。",'R'],["Bats live in the left cave.","左の ほら穴には コウモリが すんでいる。",'R'],["Turn right for the treasure room.","宝の へやは 右へ。",'R'],["Keep left. The right path is broken.","左を 行け。 右の 道は こわれている。",'L'],["No entry on the left.","左は 立ち入り禁止。",'R'],["Water ahead on the right. Go left.","右は この先 水。 左へ 行け。",'L'],["The way to the gems: right.","宝石への 道: 右。",'R'],["Don't turn left. Rocks may fall.","左に 曲がるな。 石が 落ちるかも しれない。",'R'],["Left: snakes. Right: diamonds.","左: へび。 右: ダイヤモンド。",'R'],["The old miners hid their coins on the left.","昔の 鉱夫たちは 左に コインを かくした。",'L'],["Closed for repairs. Use the right path.","修理中。 右の 道を 使って ください。",'R'],["Beware of the right tunnel at night.","夜は 右の トンネルに 気をつけろ。",'L']];
const COLORS=[['red','赤','#e84a4a'],['blue','青','#3f6fe0'],['green','緑','#3fb860'],['yellow','黄色','#f0d040'],['white','白','#f6f6f6'],['black','黒','#1c1c1c'],['pink','ピンク','#f590c8'],['purple','むらさき','#9a5ae0'],['orange','オレンジ','#f08a20'],['brown','茶色','#8a5a2a']];
/* エマの おねがい（has() = わたせる 物 {ico,n,give} か null） */
const LOST_ASK=[
 {en:"I'm so hungry… Do you have any food?",ja:"おなかが ぺこぺこ… 何か 食べ物 ある？",has:()=>{try{const L=lunchL();if(!L.length)return null;const s=L[0];return {ico:s.ico,n:s.n,give:()=>lunchTake(s.id)}}catch(e){return null}}},
 {en:"My lamp went out. Do you have a candle?",ja:"ランプが 消えちゃった。 ろうそく ある？",has:()=>itN('candle')?{ico:'🕯️',n:'青い ろうそく',give:()=>itTake('candle')}:null},
 {en:"I hurt my leg… Do you have any medicine?",ja:"足を けがしちゃった… くすり ある？",has:()=>itN('potion')?{ico:'🧪',n:'元気の くすり',give:()=>itTake('potion')}:itN('crystal')?{ico:'💠',n:'いやしの 結晶',give:()=>itTake('crystal')}:null},
 {en:"I'm lost. Do you have a compass?",ja:"道に まよったの。 コンパス もってる？",has:()=>itN('compass')?{ico:'🧭',n:'まよけの コンパス',give:()=>itTake('compass')}:null}];

/* ================================================================ 📖 エマの 冒険（11/23）: 深さごとの 7つの 章。 1回の もぐりで 1章まで。
   記録 DG().emma = 進んだ 章の 数（0〜7）。 章は 「見どころ」の できごとと して 出る（その 深さまで 来たら） */
const STORY=[
 {at:2,ico:'🧑‍🦰',t:'第1話 まいごの 探検家',lines:[['nar','','坑道の おくで、 ランプの 光が ゆれている…'],['emma',"Hi! I'm Emma. I'm an explorer!",'こんにちは！ わたし エマ。 探検家なの！'],['emma',"My grandpa went to the bottom of this mine. He was looking for the Star Stone.",'おじいちゃんは この 鉱山の いちばん 下へ 行ったの。 「星の 石」を さがして。'],['emma',"I found a page from his notebook. Can you read this word?",'おじいちゃんの ノートの 1ページを 見つけたの。 この ことば、 読める？']],
  task:'q',ok:"You can read it! You're so smart!",okj:'読めた！ すごい！',ng:"Hmm… Let's learn it together!",ngj:'うーん… いっしょに 覚えよう！',
  after:[['mio',"Boss, who is that? A new friend?",'店長、 その子 だれ？ 新しい 友だち？'],['emma',"Let's meet again deeper down. Bye!",'もっと 下で また 会おうね。 バイバイ！']],give:{mp:1}},
 {at:7,ico:'⛏️',t:'第2話 おじいちゃんの つるはし',lines:[['emma',"Look! It's my grandpa's pickaxe!",'見て！ おじいちゃんの つるはしだ！'],['emma',"But it's stuck in the rock. Can you help me pull it?",'でも 岩に ささって ぬけないの。 いっしょに ひっぱって くれる？'],['nar','','2問 答えて、 「せーの」で ひっぱろう！']],
  task:'q2',ok:"We did it! Grandpa's pickaxe… Please use it.",okj:'やった！ おじいちゃんの つるはし… あなたが つかって。',ng:"It moved a little! Thank you. Take this anyway.",ngj:'ちょっと 動いた！ ありがとう。 これ、 もらって。',
  after:[['mio',"A golden pickaxe? Wow, it shines on my radio screen!",'金の つるはし？ 無線の 画面でも 光ってるよ！']],give:{it:'gpick'}},
 {at:12,ico:'💎',t:'第3話 うたう 水晶',lines:[['nar','','キーン… 水晶が ふるえて 音を 出している'],['emma',"Listen! The crystals are singing a word.",'聞いて！ 水晶が ことばを 歌ってる。'],['emma',"Grandpa wrote: 'Sing back, and the door opens.'",'おじいちゃんの メモ: 「歌いかえせば 扉が ひらく」']],
  task:'listen',ok:"The door is open! You have good ears.",okj:'扉が ひらいた！ いい 耳だね。',ng:"The crystals stopped… but look, one fell down!",ngj:'水晶が しずかに なった… でも 見て、 1つ 落ちてきた！',
  after:[['emma',"This crystal shows the future, Grandpa said.",'この 水晶は 未来が 見えるって、 おじいちゃんが 言ってた。']],give:{it:'orb'}},
 {at:18,ico:'🛶',t:'第4話 地底湖の ボート',lines:[['nar','','まっくらな 湖。 古い ボートが 1そう'],['emma',"I… I can't swim. I'm scared of the water.",'わたし… およげないの。 水が こわい。']],
  task:'choice',ch:[["Don't worry. I'm here.",'だいじょうぶ。 ぼくが いるよ。',"Thank you… OK, I'll try!",'ありがとう… うん、 がんばる！'],["Let's swim!",'およごうよ！',"Ha ha! No way! …But you made me laugh.",'あはは！ むり！ …でも 笑っちゃった。'],["I'm scared, too.",'ぼくも こわい。',"Really? Then let's be scared together.",'ほんと？ じゃあ いっしょに こわがろう。']],
  after:[['nar','','ギイ… ギイ… ボートを こいで 向こう岸へ'],['emma',"We made it! I found this on the shore.",'着いた！ 岸で これを 見つけたよ。'],['mio',"I was holding my breath the whole time!",'ずっと 息を とめて 聞いてたよ！']],give:{it:'crystal'}},
 {at:25,ico:'📓',t:'第5話 やけた ノート',lines:[['nar','','あつい 風。 溶岩の そばに 黒こげの ノート'],['emma',"It's Grandpa's notebook! But the words are burned…",'おじいちゃんの ノートだ！ でも 字が こげてる…'],['emma',"Can you put the letters back?",'文字を ならべなおせる？']],
  task:'arr',ok:"You fixed it! Now I can read it.",okj:'なおった！ これで 読める。',ng:"Almost! I think I can guess the rest.",ngj:'おしい！ あとは なんとか 読めそう。',
  after:[['emma',"'The Star Stone is below the old ruins.' …Let's go!",'「星の 石は 古い 遺跡の 下」… 行こう！']],give:{it:'tome'}},
 {at:33,ico:'🏛️',t:'第6話 遺跡の なぞなぞ',lines:[['nar','','大きな 石の 扉。 古い 英語が ほられている'],['emma',"There's a riddle! 'I have keys, but I can't open any doors. What am I?'",'なぞなぞだ！ 「わたしには 鍵（キー）が ある。 でも 扉は あけられない。 わたしは なに？」']],
  task:'riddle',ch:[['A piano.','ピアノ',1],['A door.','ドア',0],['A map.','地図',0]],ok:"A piano! Pianos have keys! The door is opening!",okj:'ピアノ！ ピアノには キー（鍵盤）が ある！ 扉が ひらく！',ng:"Hmm, no… Oh wait, a piano! Pianos have keys!",ngj:'うーん、 ちがう… あっ、 ピアノだ！ ピアノには キーが ある！',
  after:[['emma',"There's a crown inside. Grandpa left it for us.",'中に 王冠が ある。 おじいちゃんが のこして くれたんだ。']],give:{it:'crown'}},
 {at:42,ico:'🌟',t:'最終話 星の 石',lines:[['nar','','地下に 星空が ひろがっている。 その まん中で、 小さな 石が 光っていた'],['emma',"The Star Stone… We found it!",'星の 石… 見つけた！'],['emma',"There's a letter from Grandpa. 'To whoever finds this: words are the real treasure.'",'おじいちゃんの 手紙が ある。 「これを 見つけた 人へ: ことばこそ 本当の 宝物」'],['emma',"Thank you for coming all the way with me. You're my best partner!",'ここまで いっしょに 来てくれて ありがとう。 あなたは 最高の 相棒だよ！'],['mio',"Boss… I'm crying. Come home safe, OK?",'店長… ミオ、 泣いてる。 ぶじに 帰ってきてね？']],
  task:'none',after:[],give:{it:'star',it2:'dscale',end:1}}];
const storyReady=()=>{const k=DG().emma||0;return k<STORY.length&&D&&D.floor>=STORY[k].at};
function storyEv(go){const k=DG().emma||0,S=STORY[k];if(!S)return go();
  const g=gov(S.ico,`📖 エマの 冒険 ${esc(S.t)}`,'','story');
  const fin=ok=>{const after=[...(ok===true&&S.ok?[['emma',S.ok,S.okj]]:ok===false&&S.ng?[['emma',S.ng,S.ngj]]:[]),...S.after];g.q.innerHTML='';
    talkSeq(g,after,()=>{const G=DG();G.emma=k+1;save();const got=[];const v=Math.round((40+D.floor*2)*(ok===true?1.5:1));D.got.coins+=v;got.push(`🪙 ${v}`);
      if(S.give.mp){G.mp=(G.mp||0)+1;save();if(G.mp>=3){G.mp=0;save();D.vault=1;got.push('🗺️ 地図が そろった！ つぎの 分かれ道に 宝の へや')}else got.push(`🗺️ 地図の かけら ${G.mp}/3`)}
      ['it','it2'].forEach(f=>{const id=S.give[f];if(id){D.got.it[id]=(D.got.it[id]||0)+1;itAdd(id);got.push(`${DG_ITEMS[id].ico} ${DG_ITEMS[id].n}${isSp(id)?'（とくべつな 品！）':''}`)}});
      try{SFX.fanfare(S.give.end?3:2)}catch(e){}C.closeOv();
      card(S.give.end?'🌟':'📖',S.give.end?'エマの 冒険 おしまい':`${esc(S.t)} クリア`,got.map(x=>`<p class="dgloot">${x}</p>`).join('')+(S.give.end?'<p>🏅 称号「星の 探検家」</p>':`<p class="dghint">つぎの 章は 地下${STORY[k+1].at}階より 下で</p>`),[['つづける',go]],S.give.end?'sp':'boom');
      tell(S.give.end?'emmaEnd':k===0?'emma0':'emmaN')})};
  talkSeq(g,S.lines,()=>{
    if(S.task==='q')return quickQ(g.q,ok=>fin(ok));
    if(S.task==='q2'){let ok=0;return quickQ(g.q,a=>{ok+=a?1:0;setTimeout(()=>quickQ(g.q,b=>{ok+=b?1:0;fin(ok===2)}),250)})}
    if(S.task==='listen'){const id=revW(),I=C.info(id);if(!I)return fin(true);const q=DQ(id,{type:ST.sound?'listen':'rev'});return C.ask(g.q,q,r=>{const ok=r.ok&&!r.hint;try{C.record(id,ok)}catch(e){}fin(ok)},{tag:'💎',fast:1})}
    if(S.task==='arr'){const id=revW(),I=C.info(id);if(!I||!window.ORE||!ORE.okWord(I))return quickQ(g.q,ok=>fin(ok));return ORE.arrangeQ(I,g.q,'arr',ok=>{try{C.record(id,ok)}catch(e){}fin(ok)},{quiet:1})}
    if(S.task==='choice')return btnsIn(g.b,S.ch.map(c=>[`"${esc(c[0])}"<small>${esc(c[1])}</small>`,()=>{g.b.innerHTML='';const box=g.body.querySelector('.dgtalk');box.insertAdjacentHTML('beforeend',`<div class="dgln me"><span class="dgwho">🙋 じぶん</span><p class="en">${esc(c[0])}</p></div>`);S.ok=c[2];S.okj=c[3];fin(true)},'sub']));
    if(S.task==='riddle')return btnsIn(g.b,S.ch.map(c=>[`"${esc(c[0])}"<small>${esc(c[1])}</small>`,()=>{g.b.innerHTML='';sf(c[2]?'correct':'wrong');fin(!!c[2])},'sub']));
    fin(null)})}
/* 🦷 ミミック: かぎを つかわずに あけた 宝箱が たまに にせもの。 合言葉（1問）で おとなしく なる */
function mimic(go){tell('mimic');try{SFX.boom()}catch(e){sf('wrong')}if(D)D.badT=Date.now();const g=gov('🦷','ミミックだ！ 宝箱が かみついてきた！','<p class="en">"Say the magic word!"</p><p class="dghint">合言葉を 言え！（正解すると おとなしく なって 宝を はきだす）</p>');
  quickQ(g.q,ok=>{C.closeOv();if(ok){sf('correct');card('🦷','ミミックが おとなしく なった','<p class="en">"OK, OK… take it!"</p><p>わかった わかった… もってけ！</p>',[['もらう',()=>chestOpen(2,go)]])}
    else{hurt(8,'');if(!D.fallen)card('🦷','ガブッ！','<p>❤ -8。 ミミックは にげていった…</p><p class="dghint">🗝️ かぎで あけた 宝箱は ミミックに ならないよ</p>',[['いたた…',go]])}})}
function chestOpen(tier,go){const got=[];const v=Math.round((25+D.floor*2)*tier*luck());D.got.coins+=v;got.push(`🪙 ${v}`);
  if(Math.random()<(tier>1?.6:.25)){const id=itemPick();D.got.it[id]=(D.got.it[id]||0)+1;itAdd(id);got.push(`${DG_ITEMS[id].ico} ${DG_ITEMS[id].n}`)}
  if(window.FOOD&&typeof FOOD_SNACKS!=='undefined'&&Math.random()<.35){const ids=Object.keys(FOOD_SNACKS).filter(k=>FOOD_SNACKS[k].lv!=='hs');const f=pickL(ids);if(f){D.lunch=D.lunch||{};D.lunch[f]=(D.lunch[f]||0)+1;got.push(`${FOOD_SNACKS[f].ico} ${FOOD_SNACKS[f].n}`)}}
  if(tier>1&&Math.random()<.4){const id=oreWord(D.floor,true);if(id){D.got.ore.push(id);got.push('🪨 原石')}}
  if(tier>1&&Math.random()<.04){const sid=pickL(SPECIAL);D.got.it[sid]=(D.got.it[sid]||0)+1;itAdd(sid);got.push(`✨ ${DG_ITEMS[sid].ico} ${DG_ITEMS[sid].n}（とくべつな 品！）`);tell('special')}
  try{SFX.fanfare(tier)}catch(e){sf('coinIn')}card(tier>1?'🎆':'🎉',tier>1?'ごうかな 宝箱の 中身！':'宝箱の 中身',got.map(g=>`<p class="dgloot">${g}</p>`).join(''),[['やった！',go]],tier>1?'boom':'')}
/* わな（must = さけられない） */
const TRAPS=[
 {n:'さびの しずく',f:go=>{const k=Math.random()<.5?'w':'s';if(!rust(k,'ポタッ…')&&!rust(k==='w'?'s':'w','ポタッ…'))logm('ポタッ… つめたい しずくが おちてきた');go()}},
 {n:'落石',f:go=>{hurt(8,'');if(!D.fallen)card('🪨','ゴゴゴ… 落石！','<p>"Watch out!" ❤ -8</p>',[['いたた…',go]])}},
 {n:'くずれる 床',must:1,f:go=>{hurt(12,'');if(!D.fallen)card('🕳️','床が くずれた！','<p>さけようが なかった… ❤ -12</p><p>でも 1階 下に 落ちた（ちょっと 得？）</p>',[['いたた…',()=>{D.floor++;go()}]])}},
 {n:'コウモリの むれ',f:go=>{const l=Math.floor(D.got.coins*.2);D.got.coins-=l;sf('pop');card('🦇','コウモリの むれ！',`<p>バサバサ！ 🪙${l} ぶん おとしちゃった</p>`,[['もう…',go]])}},
 {n:'ねむり ガス',must:1,f:go=>{hurt(5,'');if(!D.fallen)card('💤','あまい ガス…','<p>ふらふら… ❤ -5。 さけられない しかけだった</p>',[['しっかり！',go]])}},
 {n:'まよいの 道',must:1,f:go=>{card('🌀','道に まよった！','<p>同じ ところを ぐるぐる… この 階の モンスターが 1ぴき ふえる</p>',[['がんばる',()=>{addWordMon();go()}]])}},
 {n:'あなの わな',f:go=>{hurt(6,'');if(!D.fallen)card('⚠️','あなに 落ちた！','<p>"Ouch!" ❤ -6</p>',[['よいしょ',go]])}},
 {n:'へび',q:1,f:go=>{const g=gov('🐍','へびが 道に いる！','<p>大きな 声で 英語を 言えば にげていく かも… 1問 答えて！</p>');quickQ(g.q,ok=>{C.closeOv();if(ok){sf('correct');card('🐍','"Shoo!" にげていった','<p>こわかった…</p>',[['ふう',go]])}else{hurt(6,'');if(!D.fallen)card('🐍','かまれた！','<p>❤ -6</p>',[['いたた…',go]])}})}},
 {n:'あつい 蒸気',must:1,f:go=>{const c=D.combo;D.combo=0;sf('wrong');card('♨️','シューッ！ あつい 蒸気','<p>びっくりして 手が とまった…</p><p>'+(c>=2?`🔥${c}れんさが 0に もどった`:'けがは なかった')+'</p>',[['あちち',go]])}}];
const ECHO=[["Keep going!","がんばって！"],["You can do it!","きみなら できる！"],["Who's there?","だれか いるの？"],["Deeper, deeper…","もっと 深く…"],["Don't give up!","あきらめないで！"],["The treasure is close.","宝は 近い。"],["Watch your step.","足もとに 気をつけて。"],["Turn back!","引きかえせ！"],["I'm hungry…","おなかが すいた…"],["It's so dark here.","ここは とても 暗い。"],["Is it raining outside?","外は 雨？"],["Take a break.","ひと休み しよう。"],["I lost my key.","かぎを なくした。"],["See you later!","またね！"]];

/* ================================================================ 🎒 アイテム（いつでも） */
const lunchL=()=>D&&D.lunch&&window.FOOD?Object.keys(D.lunch).filter(id=>D.lunch[id]>0&&FOOD.snack(id)).map(FOOD.snack):[];
const lunchTake=id=>{if(!D||!D.lunch||!(D.lunch[id]>0))return false;D.lunch[id]--;if(D.lunch[id]<=0)delete D.lunch[id];return true};
function bag(){const own=Object.keys(DG_ITEMS).filter(itN),F=lunchL();
  const o=C.ov(`<div class="dgbagov"><b>🎒 アイテム</b><p class="note">❤HP ${php()} / ${pmax()} ・ 🍙おなか ${hp()}</p>${window.DGI?DGI.bagHtml():''}${gearRows()}
    ${own.length?`<p class="dglbl">⛏️ ここだけの アイテム</p>${own.map(id=>`<button class="dgit ${isSp(id)?'sp':''}" data-it="${id}"><span>${DG_ITEMS[id].ico}</span><b>${DG_ITEMS[id].n} ×${itN(id)}</b><small><i class="dgien">${esc(ITEM_EN[id]||'')}</i> ${esc(DG_ITEMS[id].s)}</small></button>`).join('')}`:''}
    ${F.length?`<p class="dglbl">🧺 もってきた 食べ物</p>${F.map(s=>`<button class="dgit" data-fd="${s.id}"><span>${s.ico}</span><b>${s.n} ×${D.lunch[s.id]}</b><small>${FOOD.fxTxt(s)} ・ 🍴 食べる まえに 1問 正解で 🍙 +10</small></button>`).join('')}`:''}
    ${!own.length&&!F.length&&!(window.DGI&&DGI.n())?'<p>なにも ないよ。 鉱山で 見つけるか、 雑貨屋で 買おう</p>':''}
    <button id="dgbx" class="sub">とじる</button></div>`,'dgov');
  o.querySelector('#dgbx').onclick=()=>{sf('back');C.closeOv()};
  o.querySelectorAll('[data-it]').forEach(b=>b.onclick=()=>useIt(b.dataset.it));bindGear(o);if(window.DGI)DGI.bagBind(o);
  o.querySelectorAll('[data-fd]').forEach(b=>b.onclick=()=>{const id=b.dataset.fd;if(!D||!(D.lunch[id]>0))return;C.closeOv();lunchEat(id)})}
/* 12/5 🧺 もってきた 食べ物を 食べる: 英語の 名前を 1問（正解で 🍙+10）→ 🍙おなか ＋ あまい物・くだものは ❤HPも */
function lunchEat(id){const s=FOOD.snack(id);if(!s)return;
  const go=ok=>{if(!D||!lunchTake(id))return;const fx=FOOD.mineFx(s),h=s.hp+(ok?10:0),a=hp();setHp(Math.min(FOOD.MAX||80,a+h));if(fx.hp)setPhp(php()+fx.hp);sf('eat');
    const t=`${s.ico} ${esc(s.n)}（${esc(s.en)}）を 食べた！ 🍙 +${hp()-a}${fx.hp?` ・ ❤ +${fx.hp}`:''}${ok?'（ことば ボーナス +10）':''}`;
    try{logm(t)}catch(e){H.toast(t)}upd();tell('lunch')};
  if(window.DGI&&DGI.askName)DGI.askName(s.en,s.n,Object.values(FOOD_SNACKS).map(x=>x.n),ok=>go(ok===true));else go(false)}
function useIt(id){if(!D||!itN(id))return;
  if(id==='ladder'){if(!itTake(id))return;C.closeOv();sf('step');H.toast('🪜 なわばしごで 下へ！');D.floor++;return rest(true)}
  if(id==='firefly'){const box=D.qbox;const q=box&&box._q;if(!q||!box.isConnected||box.querySelector('.cgqc button:disabled')){H.toast('🫙 えらぶ 問題の ときに つかおう');return}if(!itTake(id))return;C.closeOv();
    H.shuffle([...box.querySelectorAll('.cgqc button')].filter(b=>+b.dataset.i!==q.ans)).slice(0,2).forEach(b=>{b.disabled=true;b.classList.add('dgfade')});sf('pickup');H.toast('🫙 ほたるが まちがいを 2つ 消した',1800);return}
  if(id==='bomb'){if(D.st!=='branch'){H.toast('💣 分かれ道で つかおう<small>かべを こわして わなの ない かくし部屋へ</small>',3000);return}C.closeOv();return blast()}
  if(id==='dscale'){H.toast('🐉 もっているだけで OK<small>❤0に なったら 1回だけ 立ちあがれる</small>',3000);return}
  if(id==='tome'){if(!itTake(id))return;C.closeOv();let c=0;for(let i=0;i<3;i++){const w=oreWord(D.floor,true);if(w){D.got.ore.push(w);c++}}try{SFX.fanfare(1)}catch(e){}H.toast(`📕 古文書を ひらいた！<small>🪨 原石が ${c}こ 出てきた</small>`,3000);return}
  if(id==='dice'){H.toast('🎲 もっているだけで OK<small>わなが 出たら ふりなおすか きいてくるよ</small>',3000);return}
  if(id==='orb'){if(!itTake(id))return;C.closeOv();sf('pickup');if(D.st==='floor'&&D.map){DMAP.reveal(true);H.toast('🔮 この 階が ぜんぶ 見えた！<small>わなも 宝も 地図に 出たよ</small>',2600)}else{D.b.orb=1;H.toast('🔮 つぎの 階で 見えるよ',2200)}tell('orb');return}
  if(!itTake(id))return;C.closeOv();sf('pickup');
  ({compass:()=>{itAdd('compass');H.toast('🧭 コンパスは もっているだけで わなを 1回 よけるよ')},clover:()=>{D.b.clover+=3},mirror:()=>{D.b.twin=1;tell('mirror')},crown:()=>{D.b.crown=1},hglass:()=>{D.b.feather+=5},star:()=>{D.b.star=1},tear:()=>{setPhp(pmax());D.b.beads=1},beads:()=>{D.b.beads=1},gpick:()=>{D.b.gpick=1},crystal:()=>setPhp(pmax()),candle:()=>{D.b.see=1;if(D.map&&D.st==='floor'){D.map.stairSeen=1;DMAP.draw()}},feather:()=>{D.b.feather+=3},okey:()=>{itAdd('okey');H.toast('🗝️ かぎは 扉や 宝箱で 自動で つかうよ')},potion:()=>setPhp(php()+30),charm:()=>{D.b.charm=1}}[id]||(()=>{}))();
  if(id!=='compass'&&id!=='okey')H.toast(`${DG_ITEMS[id].ico} ${DG_ITEMS[id].n}を つかった`);upd()}
function upd(){const e=document.querySelector('.dghp');if(e&&D){const h=php();e.innerHTML=hpTxt();e.classList.toggle('low',h<=pmax()/4)}}
const hpTxt=()=>`❤${php()}/${pmax()} <small>🍙${hp()}</small>`;

/* ================================================================ 階段 → 休憩所 */
/* 12/5 ユーザー「休憩所は 残す。 それ以外（分かれ道・ぬし・できごと・れんさ）は なくしていい」 */
function stairs(){if(!D)return;D.pre=null;D.floor++;rest()}
/* ================================================================ 👑 階の ぬし（5階ごと・12/4） 
   1問 正解で 1ダメージ。 弱点＝この 回に まちがえた ことば（正解すると 2ダメージ）。 まちがえると ❤が へる。 いつでも にげられる（ごほうび なし） */
const BOSSES=[['🐛','大ミミズ','Big Worm'],['🦀','岩ガニ','Rock Crab'],['🦂','水晶サソリ','Crystal Scorpion'],['🐙','地底ダコ','Lake Octopus'],['🦎','溶岩トカゲ','Lava Lizard'],['🗿','古代の 守護神','Ancient Guardian'],['🐋','星くじら','Star Whale']];
const BOSS_TALK={hi:[["You shall not pass!","ここは 通さん！"],["Who dares to dig here?","ここを ほるのは だれだ？"],["Show me your words!","おまえの ことばを 見せてみろ！"]],
 hurt:[["Ouch! Not bad!","いたっ！ やるな！"],["Grr… lucky shot!","ぐぬぬ… まぐれだ！"],["What?! You know that word?","なに？！ その ことばを 知っているのか？"]],
 laugh:[["Ha! Wrong!","はっ！ まちがいだ！"],["Is that all you've got?","それで おしまいか？"]],
 lose:[["I… I lost… You are strong.","ま… まけた… おまえは 強い。"],["Take my treasure. You earned it.","宝を もっていけ。 おまえの ものだ。"]]};
function boss(go){const zi=window.DGART?DGART.zoneI(D.floor):Math.min(6,D.floor/50|0),B=BOSSES[zi],max=Math.min(8,3+Math.floor(D.floor/10));let bh=max,n=0;
  /* 見せ場: 画面が くらく なって WARNING → 地ひびき → ぬしが 落ちてくる */
  const w=document.createElement('div');w.className='dgwarn';w.innerHTML=`<div class="dgwb"><b>⚠ WARNING ⚠</b><small>地下${D.floor}階の ぬし が あらわれた</small></div>`;document.body.appendChild(w);
  try{SFX.thunder()}catch(e){}setTimeout(()=>{try{SFX.rumble()}catch(e){}},500);
  setTimeout(()=>{w.remove();fight()},1700);
  function fight(){if(!D)return;tell('boss');
  const g=gov(`<span class="dgboss enter">${B[0]}</span>`,`👑 ぬし 「${B[1]}」<small class="dgben">${B[2]}</small>`,'','boss');const ico=g.o.querySelector('.dgboss');try{SFX.boom(1)}catch(e){}
  const say=L=>{try{H.say('es',L[0])}catch(e){}return `<p class="en">"${esc(L[0])}"</p><p class="dghint">${esc(L[1])}</p>`};
  const bar=()=>`<div class="dgbbar"><i style="width:${bh/max*100}%"></i><span>${bh} / ${max}</span></div>`;
  let talk=say(pickL(BOSS_TALK.hi));
  const draw=()=>{g.body.innerHTML=bar()+talk+(D.missed.length?'<p class="dghint">💥 弱点: きょう まちがえた ことば（正解で 2ダメージ）</p>':'');g.q.innerHTML='';
    btnsIn(g.b,[['⚔️ こうげき（1問）',atk],['🏃 にげる',()=>{C.closeOv();card('🏃','にげきった…','<p>ぬしは 追ってこなかった。 宝は なし</p>',[['つぎへ',go]])},'sub']])};
  const atk=()=>{g.b.innerHTML='';n++;const weak=D.missed.length&&n%2===0?pickL(D.missed):null;if(weak)g.body.insertAdjacentHTML('beforeend','<p class="dgweak">💥 弱点の ことば！</p>');
    quickQ(g.q,ok=>{if(!D)return;const st=g.o.querySelector('.dgstage');if(ok){const dm=weak?2:1;bh=Math.max(0,bh-dm);try{SFX[dm>1?'shatter':'clap']()}catch(e){sf('knock')}if(ico){ico.classList.remove('hit','enter','atk');void ico.offsetWidth;ico.classList.add('hit')}try{DGART.burst(dm>1?24:12,['#ffe080','#fff','#ff7a40'],150,30)}catch(e){}
        if(bh<=0)return win();talk=say(pickL(BOSS_TALK.hurt))+(dm>1?'<p class="dgweak">💥 2ダメージ！</p>':'')}
      else{const d=6+Math.min(8,Math.floor(D.floor/6));if(ico){ico.classList.remove('hit','enter','atk');void ico.offsetWidth;ico.classList.add('atk')}if(st){st.classList.remove('bad');void st.offsetWidth;st.classList.add('bad')}try{SFX.boom()}catch(e){}hurt(d,'');if(D.fallen){C.closeOv();return}talk=say(pickL(BOSS_TALK.laugh))+`<p class="dghint">❤ -${d}</p>`}
      setTimeout(draw,300)},weak)};
  const win=()=>{if(ico){ico.classList.remove('hit','enter','atk');void ico.offsetWidth;ico.classList.add('die')}try{SFX.shatter();SFX.boom(1)}catch(e){}try{DGART.burst(40,['#ffe080','#fff','#ff7a40','#ff4a4a'],150,30)}catch(e){}g.b.innerHTML='';setTimeout(win2,1100)};
  const win2=()=>{C.closeOv();const v=Math.round((60+D.floor*3)*luck()),got=[`🪙 ${v}`];D.got.coins+=v;
    const t=giveIt(itemPick(['potion','candle','firefly','okey','compass','beads']));got.push(`${t.ico} ${t.n}`);
    for(let i=0;i<2;i++){const id=oreWord(D.floor,true);if(id){D.got.ore.push(id);got.push('🪨 原石')}}
    if(window.CARDS&&CARDS.find1&&Math.random()<.3){const c=CARDS.find1(D.floor/3+8);D.got.cards.push('t:'+c.c.e);got.push('🎁 宝カード！')}
    if(Math.random()<.15){const sid=pickL(SPECIAL);D.got.it[sid]=(D.got.it[sid]||0)+1;itAdd(sid);got.push(`✨ ${DG_ITEMS[sid].ico} ${DG_ITEMS[sid].n}（とくべつな 品！）`);tell('special')}
    const G=DG();G.boss=(G.boss||0)+1;save();try{SFX.fanfare(3)}catch(e){}
    card(B[0],`「${B[1]}」に 勝った！`,say(pickL(BOSS_TALK.lose))+got.map(x=>`<p>${x}</p>`).join('')+`<p class="dgmio">📡 ミオ「<b>You beat the boss?! You're my hero!</b>」<br><small>ぬしに 勝ったの？！ さすが 店長！</small></p>`,[['やった！',go]],'boss');
    try{MIO.say("You beat the boss?! You're my hero!")}catch(e){}
    if(G.boss===1)setTimeout(()=>{const [,tx]=ML('dg_bossWin');if(tx)H.toast(`${MICO()} <b>ミナ先生</b><small>${esc(tx)}</small>`,5200)},1400)};
  draw()}}
/* 11/22 ユーザー「全部 入れて」: 休憩所は 毎回 ちがう（たき火・地底の泉・モグラの行商人・古いほこら・ふしぎな井戸・ミオの無線基地）。
   どこでも 3つの うち 1つだけ えらべる（❤・アイテム・宝箱 など）。 たき火では その回 まちがえた ことばが けむりに うかぶ（ながめるだけ・タップで カード） */
const RESTS=[
 {k:'fire',ico:'🏕️',n:'たき火',s:'ぱちぱち… あたたかい',w:20},
 {k:'fish',ico:'🎣',n:'地底の 泉',s:'すきとおった 水… 魚の かげが 見える',w:18},
 {k:'mole',ico:'🐹',n:'モグラの 行商人',s:'"Welcome! Buy or sell?"',w:13},
 {k:'shrine',ico:'⛩️',n:'古い ほこら',s:'運だめし。 いいことも 悪いことも…',w:10},
 {k:'radio',ico:'📡',n:'ミオの 無線基地',s:'ミオの 声が よく 聞こえる',w:12},
 {k:'well',ico:'🪣',n:'ふしぎな 井戸',s:'コインを 投げて 願いごと…',w:9},
 {k:'fortune',ico:'🔮',n:'うらないの テント',s:'"Pick a card. I will tell your future."',w:12},
 {k:'lottery',ico:'🎟️',n:'英語の 宝くじ屋',s:'"Listen to the number!"',w:11},
 {k:'smith',ico:'⚒️',n:'ドワーフの 鍛冶屋',s:'"Which is harder? Answer, and I forge!"',w:12}];
function pickRest(){const tot=RESTS.reduce((a,r)=>a+r.w,0);let x=Math.random()*tot;for(const r of RESTS){if(x<r.w)return r;x-=r.w}return RESTS[0]}
const heal=n=>{const a=php();setPhp(a+n);upd();return `❤ ${a} → ${php()}`};
const giveIt=id=>{id=id||itemPick();D.got.it[id]=(D.got.it[id]||0)+1;itAdd(id);return DG_ITEMS[id]};
/* その 休憩所の 3つの えらびかた: [ico, 名前, せつめい, する こと(done)] */
/* 12/5 ユーザー「休憩所は もっと 面白く できそう」→ 🎣単語つり ＋ ふしぎな 休憩所（🔮うらない・🎟️宝くじ・⚒️鍛冶屋）。 アイテムは 新しい もちもの（DGI） */
const giveNew=c=>{if(!window.DGI)return '';const l=DGI.give(c);return l?`${l} を 手に 入れた`:'もちものが いっぱいで 入らなかった…'};
const pctHeal=k=>heal(Math.max(5,Math.round(pmax()*k)));
const FORTUNES=[
 ["You will find many treasures.","たくさんの 宝を 見つける",()=>{D.b.more=1;return '✨ つぎの 階は 宝が 多い！'}],
 ["The monsters will be sleepy.","モンスターが ねむく なる",()=>{D.b.sleepy=1;return '💤 つぎの 階の モンスターは みんな ぐっすり'}],
 ["You will become stronger.","あなたは もっと 強く なる",()=>{D.str=(D.str||0)+1;return '💪 こうげき +1'}],
 ["The stairs are close to you.","階段は あなたの 近くに ある",()=>{D.b.seeMap=1;return '⬇️ つぎの 階は 階段の 場所が わかる'}],
 ["Money will come to you.","お金が やってくる",()=>{const v=30+D.floor*3;D.got.coins+=v;sf('coin');return `🪙 +${v}`}],
 ["A friend will help you.","友だちが 助けてくれる",()=>giveNew('food')],
 ["Your body will feel light.","体が 軽く 感じる",()=>pctHeal(1)]];
const SMITH_Q=[["Which is harder, iron or wood?","iron","wood","鉄と 木、 どちらが かたい？"],["Which is harder, stone or paper?","stone","paper","石と 紙、 どちらが かたい？"],
 ["Which is heavier, gold or a feather?","gold","a feather","金と 羽、 どちらが 重い？"],["Which is lighter, a feather or a rock?","a feather","a rock","羽と 岩、 どちらが 軽い？"],
 ["Which is stronger, steel or glass?","steel","glass","鋼と ガラス、 どちらが 強い？"],["Which is softer, cotton or iron?","cotton","iron","綿と 鉄、 どちらが やわらかい？"],
 ["Which is sharper, a knife or a spoon?","a knife","a spoon","ナイフと スプーン、 どちらが するどい？"],["Which is hotter, fire or ice?","fire","ice","火と 氷、 どちらが あつい？"],
 ["Which is harder, a diamond or glass?","a diamond","glass","ダイヤと ガラス、 どちらが かたい？"],["Which is bigger, a mountain or a stone?","a mountain","a stone","山と 石、 どちらが 大きい？"],
 ["Which is older, bronze tools or iron tools?","bronze tools","iron tools","青銅の 道具と 鉄の 道具、 どちらが 古い？"]];
function forge(k,d){const G=GR(),g=G.gear.find(x=>x.u===G.eq[k]);if(!g){H.toast(`${k==='w'?'🗡️ 武器':'🛡️ 盾'}を そうびしてから 来てね`);return false}
  const Q=pickL(SMITH_Q),ch=H.shuffle([Q[1],Q[2]]);tell('smith');try{H.say('es',Q[0])}catch(e){}
  card('⚒️','ドワーフの しつもん',`<p class="en dgsign">"${esc(Q[0])}"</p><p class="dghint">正しい ほうを えらぶと ${esc(gname(g))} を きたえて くれる</p>`,ch.map(c=>[esc(c),()=>{const ok=c===Q[1];
    if(ok){g.p=(g.p||0)+1;save();try{SFX.fanfare(1)}catch(e){sf('correct')}try{H.say('es','Good answer! Here you go.')}catch(e){}d(`カーン！ ✨ ${esc(gname(g))} に なった（${esc(Q[0])} → ${esc(Q[1])}）`)}
    else{sf('wrong');d(`"Wrong!" しっぱい… ${esc(Q[3])} → <b>${esc(Q[1])}</b>`)}}]))}
const ONES=['zero','one','two','three','four','five','six','seven','eight','nine'];
const numE=n=>window.DGI?DGI.numEn(n):String(n);
function lotto(d){if(D.got.coins<20){H.toast('🪙 この 回の コインが 20 いるよ');return false}D.got.coins-=20;tell('lottery');
  const n=10+(Math.random()*90|0),rv=Number(String(n).split('').reverse().join('')),xs=[...new Set([n,rv!==n?rv:n+1,n+10>99?n-10:n+10,(n%10)*10+((n/10|0)+1)%10])].slice(0,4);while(xs.length<4)xs.push(11+(Math.random()*88|0));
  const line=`The winning number is ${numE(n)}!`;try{H.say('es',line)}catch(e){}
  card('🎟️','あたりの 番号は？',`<p class="en dgsign">"${esc(line)}"</p><p class="dghint">聞こえた 番号の くじを えらぼう</p>`,[...H.shuffle(xs).map(x=>[`🎟️ ${x}`,()=>{if(x!==n){sf('wrong');return d(`ざんねん… "${esc(numE(n))}" は ${n} だよ`)}
    try{SFX.fanfare(2)}catch(e){sf('correct')}const r=Math.random();if(r<.5){const v=80+D.floor*6;D.got.coins+=v;return d(`🎉 あたり！ 🪙 +${v}`)}if(r<.8)return d('🎉 あたり！ '+giveNew(pickL(['staff','ring','pot'])));const id=oreWord(D.floor,true);if(id){D.got.ore.push(id);return d('🎉 あたり！ 🪨 めずらしい 原石')}const v=150;D.got.coins+=v;d(`🎉 大あたり！ 🪙 +${v}`)}])])}
/* 🎣 単語つり: 3回 なげる。 かかった 魚の 英語の いみを 7びょう いないに えらぶと つれる → その ことばの 原石（たまに 大物） */
function fishing(d){tell('fish');let left=3,got=[];
  const o=C.ov(`<div class="dgev dgst dgfish"><div class="dgpond"><span class="dgfloat">🎣</span><span class="dgfishx"></span></div><b class="dgtt">単語つり</b><p class="dghint">のこり <b class="dgfl">3</b>回</p><div class="dgfq"><p class="dghint">なげて、 かかった 魚の 英語の いみを えらぼう</p></div><div class="row dgeb2"><button id="dgcast">🎣 なげる</button><button id="dgfend" class="sub">やめる</button></div></div>`,'dgov');o.dataset.stay=1;
  const q=o.querySelector('.dgfq'),cast=o.querySelector('#dgcast'),pond=o.querySelector('.dgpond'),fx=o.querySelector('.dgfishx');let tm=null;
  const end=()=>{clearTimeout(tm);C.closeOv();d(got.length?`つれた: ${got.join('・')}`:'きょうは 1ぴきも つれなかった…')};
  o.querySelector('#dgfend').onclick=()=>{sf('step');end()};
  const next=()=>{if(!o.isConnected)return;o.querySelector('.dgfl').textContent=left;if(left<=0){cast.textContent='✔ おわり';cast.onclick=end;cast.disabled=false}else{cast.disabled=false}};
  cast.onclick=()=>{if(left<=0)return;left--;cast.disabled=true;sf('tap');pond.classList.add('cast');fx.textContent='';q.innerHTML='<p class="dghint">… しーん …</p>';
    tm=setTimeout(()=>{if(!D||!o.isConnected)return;const big=Math.random()<.12,id=oreWord(D.floor,true)||wordAt(lvAt(D.floor));const Q=id&&DQ(id,{type:'mean'});if(!Q)return next();
      pond.classList.remove('cast');pond.classList.add('bite');fx.textContent=big?'🐋':pickL(['🐟','🐠','🐡','🦐']);sf('mTrap');try{H.say(Q.say[0],Q.say[1])}catch(e){}
      q.innerHTML=`<p class="dghint">${big?'<b>大物だ！</b> ':''}ヒット！ <span class="dgtbar"><i></i></span></p><p class="en dgsign">${esc(word(Q.I))}</p><div class="dgfch">${Q.ch.map((c,i)=>`<button data-fc="${i}">${esc(c)}</button>`).join('')}</div>`;
      let over=false;const res=ok=>{if(over||!o.isConnected)return;over=true;clearTimeout(tm);pond.classList.remove('bite');tally(id,ok);
        if(ok){sf('correct');let w=`${fx.textContent} ${esc(word(Q.I))}`;if(isNewOre(id)){D.got.ore.push(id);w+=' 🪨'}else{const v=10+D.floor;D.got.coins+=v;w+=` 🪙${v}`}if(big){const l=window.DGI&&DGI.give(pickL(['ring','staff']));if(l)w+=' ＋ '+l}got.push(w);
          q.innerHTML=`<p class="dghint">つれた！ ${w}<br><small>${esc(word(Q.I))} ＝ ${esc(String(Q.I.ja))}</small></p>`}
        else{sf('wrong');q.innerHTML=`<p class="dghint">にげられた… <small>${esc(word(Q.I))} ＝ ${esc(String(Q.I.ja))}</small></p>`}
        fx.textContent='';next()};
      q.querySelectorAll('[data-fc]').forEach(b=>b.onclick=()=>res(+b.dataset.fc===Q.ans));tm=setTimeout(()=>res(false),7000)},900+Math.random()*1600)}}
const isNewOre=id=>{try{return !!(window.ORE&&!ORE.has(id)&&!ORE.recd(id))&&!D.got.ore.includes(id)}catch(e){return false}};
function restOpts(R,f){
  if(R.k==='fire')return [['❤','ゆっくり 休む','HP 3わり 回復',d=>{d(pctHeal(.3))}],['🎒','まわりを さがす','もちものが 1つ',d=>{d(giveNew())}],['🍙','あたたかい ごはん','🍙おなか +20',d=>{setHp(Math.min(HPMAX,hp()+20));upd();d(`🍙 おなか ${hp()}`)}]];
  if(R.k==='fish')return [['🎣','つりを する','3回。 英語の いみが わかれば つれる（原石・大物も）',d=>fishing(d)],['💧','たっぷり のむ','HP 半分 回復',d=>{d(pctHeal(.5))}],['💎','泉の 底を さがす','宝石が しずんでいる かも',d=>{const v=Math.round(20+f*2);D.got.coins+=v;sf('coin');d(`💎 🪙 +${v}`)}]];
  if(R.k==='mole')return [['🛒','買う・売る','値段は 英語で（How much?）',d=>{if(!window.DGI)return false;DGI.shop(()=>d('またね！'))}],['🍵','モグラの お茶','HP 2わり（ただ）',d=>{d(pctHeal(.2))}],['🎒','おまけを もらう','もちものが 1つ（たまに）',d=>{d(Math.random()<.5?giveNew():'"Sorry, nothing today!"（きょうは なし）')}]];
  if(R.k==='shrine')return [['🙏','おまいりする','運だめし… いいことも 悪いことも',d=>{const r=Math.random();
      if(r<.3){hurt(8,'');if(D.fallen)return;d('💢 ばちが あたった！')}else if(r<.5){const l=Math.floor(D.got.coins*.2);D.got.coins-=l;d(`💸 さいせんに とられた… 🪙-${l}`)}
      else if(r<.75){d('✨ '+pctHeal(.6))}else{d('🌟 '+giveNew(pickL(['ring','staff'])))}}],
    ['📃','おふだを もらう','巻物が 1つ',d=>{d(giveNew('scroll'))}],['❤','ほこらの かげで 休む','HP 2わり（あんぜん）',d=>{d(pctHeal(.2))}]];
  if(R.k==='well'){const wish=(c,big)=>d=>{if(D.got.coins<c){sf('wrong');H.toast('🪙 この 回の コインが たりないよ');return false}D.got.coins-=c;sf('coin');const r=Math.random()+(big?.35:0);
      if(r<.3)return d('💧 ぽちゃん… なにも おきなかった');
      if(r<.6)return d('✨ '+pctHeal(big?.8:.3));
      if(r<.85)return d('🌟 '+giveNew(big?pickL(['ring','staff','pot']):null));
      const id=oreWord(f,true);if(id&&Math.random()<.5){D.got.ore.push(id);sf('pickup');return d('🪨 井戸の 底から 原石が！')}
      const v=c*(big?4:5);D.got.coins+=v;return d(`💰 金貨が あふれた！ 🪙${v}`)};
    return [['🪙','🪙10を 投げる','小さな 願いごと',wish(10)],['💰','🪙50を 投げる','大きな 願いごと',wish(50,1)],
      ['👀','のぞきこむ','ただ。 なにか 見える かも',d=>{if(Math.random()<.35){const v=10+f;D.got.coins+=v;sf('coin');d(`🪙 ふちに 金貨が ひっかかっていた！ 🪙${v}`)}else{try{H.say('es','Hello… hello…')}catch(e){}d('🗣️ "Hello… hello…" こだまが かえってきた')}}]]}
  if(R.k==='fortune'){const L=H.shuffle([...FORTUNES]).slice(0,3);tell('fortune');
    return L.map((F,i)=>['🃏',`カード ${i+1}`,'うらがえしの カード。 英語の うらないを 読もう',d=>{const ch=H.shuffle([F[1],...H.shuffle(FORTUNES.filter(x=>x!==F).map(x=>x[1])).slice(0,2)]);try{H.say('es',F[0])}catch(e){}
      card('🔮','うらないの ことば',`<p class="en dgsign">"${esc(F[0])}"</p><p class="dghint">なんて 言っている？ 正しく 読めたら ほんとうに なる</p>`,ch.map(c=>[esc(c),()=>{if(c!==F[1]){sf('wrong');return d(`読みちがえて うらないが きえた… "${esc(F[0])}" ＝ ${esc(F[1])}`)}sf('correct');d(`${esc(F[1])} → ${F[2]()}`)}]))}])}
  if(R.k==='lottery')return [['🎟️','くじを 1まい','🪙20（この 回の コイン）。 番号を 英語で 聞きとろう',d=>lotto(d)],['🍬','あめを もらう','HP 1わり（ただ）',d=>{d(pctHeal(.1))}],['👂','前の あたりを 聞く','ただ。 数の 練習',d=>{const n=10+(Math.random()*90|0);try{H.say('es',`Last time, the number was ${numE(n)}.`)}catch(e){}d(`"Last time, the number was ${esc(numE(n))}." ＝ この前は ${n} だった`)}]];
  if(R.k==='smith')return [['🗡️','武器を きたえる','くらべる 英語に 答えると +1',d=>forge('w',d)],['🛡️','盾を きたえる','くらべる 英語に 答えると +1',d=>forge('s',d)],['❤','かまどで あたたまる','HP 3わり',d=>{d(pctHeal(.3))}]];
  /* radio */
  return [['🗺️','つぎの 階の 地図','つぎの 階が はじめから ぜんぶ 見える',d=>{D.b.orb=1;d('📡 "I\'ll send you the map!" つぎの 階は 地図つき')}],['❤','ミオの 応援','HP 4わり',d=>{sf('eat');d(pctHeal(.4))}],
    ['🥪','補給を たのむ','食べ物が 1つ',d=>{d('📦 '+giveNew('food'))}]]}
function rest(skip,rk){if(!D)return;const G=DG(),f=D.floor;D.b.luck=0;D.b.mag=0;D.b.charm=0;D.b.beads=0;D.b.gpick=0;D.st='rest';D.pre=null;D.shopG=null;
  let ck='';if(f%CKS===0&&!G.ck[f]){G.ck[f]=1;ck=`<p class="dgckn">🪜 地下${f}階の 区切りが ひらいた！ 次からは コインで ここから はじめられる</p>`;try{SFX.fanfare(3)}catch(e){}}
  if(f>G.best)G.best=f;save();
  const R=(rk&&RESTS.find(r=>r.k===rk))||pickRest(),opts=restOpts(R,f),g=D.got;let picked='';
  /* 階段の わきの 原石（11/23: 2わり → 3わり半） */
  let ore1=false;if(!skip&&Math.random()<.35){const id=oreWord(f,true);if(id){g.ore.push(id);ore1=true}}
  /* 🐈 ねこの おみやげ */
  let petL='';if(D.pet){const r=Math.random();if(r<.45){const v=10+Math.floor(f/2);g.coins+=v;petL=`🐈 ねこが 🪙${v}を くわえてきた`}else if(r<.65){const id=oreWord(f,true);if(id){g.ore.push(id);petL='🐈 ねこが 🪨原石を ころがしてきた'}}else if(r<.8){const t=giveIt();petL=`🐈 ねこが ${t.ico} ${t.n}を 見つけてきた`}else petL=pickL(['🐈 ねこは あくびを した','🐈 ねこは 足もとで まるくなった','🐈 "Meow!" ねこは 元気そう'])}
  const fresh=!G.restTold;if(fresh){G.restTold=1;save()}
  function draw(){const cost=stepCost(f),lowHp=hp()<=cost*2,L=R.k==='radio'?pickL(RADIO_MIO):pickL(lowHp?REST_MIO_LOW:REST_MIO);
    const smoke=R.k==='fire'&&D.missed.length?`<div class="dgsmoke"><small>💨 けむりに うかぶ きょう まちがえた ことば（タップで カード）</small>${D.missed.slice(-8).map((id,i)=>{const I=C.info(id);return I?`<button class="dgsw" data-sw="${esc(id)}" style="--d:${i*.6}s">${esc(I.h||I.en)}<small>${esc(String(I.ja).split(/[、,]/)[0])}</small></button>`:''}).join('')}</div>`:'';
    H.show('cg',`<section class="pnl cgp shp dgp" data-stay>${hdr()}
    <div class="dgscene dgart dgbr dgrst"><span class="dgzn">🏕️ 休憩所</span><span class="dgract">${R.ico}</span></div>
    <div class="dgrest ${R.k}"><b>地下${f}階の 休憩所 ・ ${R.n}</b><small>${esc(R.s)}</small></div>${ck}${smoke}
    ${/^(mole|shrine|fortune|lottery|smith)$/.test(R.k)?'':`<div class="kmina mnmio"><span class="lface">${MIO.face('smile')}</span><p>📡 <b>${esc(L[0])}</b><br><small>${esc(L[1])}</small></p></div>`}
    ${picked?`<p class="dgpicked">${picked}</p>`:`<p class="dglbl">ひとつだけ えらべる</p><div class="dgopts">${opts.map((o,i)=>`<button class="dgopt" data-o="${i}"><span>${o[0]}</span><b>${esc(o[1])}</b><small>${esc(o[2])}</small></button>`).join('')}</div>`}
    <p class="dgsum">ここまで: 🪙${g.coins} ${g.ore.length?`・ 🪨原石 ${g.ore.length}`:''} ${g.cards.length?`・ 🎁宝カード ${g.cards.length}`:''} </p>${Object.keys(g.it).some(k=>g.it[k]>0)?`<div class="dgchips"><small>拾った アイテム（タップで せつめい）</small>${itChips(g.it)}</div>`:''}
    ${ore1?`<p class="dgore1">🪨 階段の わきで 原石を 見つけた！</p>`:''}${petL?`<p class="dgore1">${petL}</p>`:''}
    <button id="dgdown" class="mngo"><span class="mngoi">⬇️</span><span class="mngot2">地下${f}階へ すすむ</span><small>🍙 -${cost}</small></button>
    ${footRow('🏠 帰る（ぜんぶ もちかえる）','dgback')}</section>`);
    bindTop();$('dgback').onclick=()=>{sf('step');finish('home')};try{DGART.mount(H.panel.querySelector('.dgrst'),{f,path:'',stage:1,pet:D.pet})}catch(e){}
    bindChips();
    H.panel.querySelectorAll('[data-sw]').forEach(b=>b.onclick=()=>{try{C.peek(b.dataset.sw,{from:'mine'})}catch(e){}});
    H.panel.querySelectorAll('[data-o]').forEach(b=>b.onclick=()=>{if(picked||!D)return;const o=opts[+b.dataset.o];sf('step');
      const r=o[3](msg=>{if(!D||D.fallen)return;picked=`${o[0]} ${esc(o[1])}${msg?` → ${msg}`:''}`;draw()});if(r===false)return});
    $('dgdown').onclick=()=>{if(hp()<=cost){sf('wrong');H.toast(`🍙おなかが ぺこぺこ（すすむには 🍙${cost+1}いじょう）<small>🎒の 食べ物で 回復するか、 🏠 帰ろう</small>`,4200);return}
      const h=hp()-cost;setHp(h);sf('step');H.toast(`⬇️ 階段を おりた 🍙 -${cost}`,1600);
      if(!G.stepTold){G.stepTold=1;save();const [,tx]=ML('dg_step',{n:cost});if(tx)setTimeout(()=>H.toast(`${MICO()} <b>ミナ先生</b><small>${esc(tx)}</small>`,5200),900)}
      floor()}}
  draw();
  const mk=fresh?'dg_rest':R.k==='well'&&!G.wellTold?(G.wellTold=1,save(),'dg_well'):R.k==='fire'&&D.missed.length&&Math.random()<.5?'dg_smoke':null;
  if(mk)setTimeout(()=>{const [,tx]=ML(mk);if(tx&&D)H.toast(`${MICO()} <b>ミナ先生</b><small>${esc(tx)}</small>`,5200)},800);
  if(f===11||f===26||f===41)setTimeout(()=>{const [,tx]=ML(f===41?'dg_hs':'dg_jh');if(tx)H.toast(`${MICO()} <b>ミナ先生</b><small>${esc(tx)}</small>`,4800)},700)}
const RADIO_MIO=[["Mio's radio base, roger! I can hear you clearly!","こちら ミオの 無線基地、 りょうかい！ よく 聞こえるよ！"],["Choose one! I can send help or tell you the way.","1つ えらんで！ 助けを 送るか、 道を 教えるよ"],["The signal is strong here. What do you need?","ここは 電波が いいね。 なにが ほしい？"]];
const REST_MIO_LOW=[["Boss, your heart is low! Please come home.","店長、 ❤が 少ないよ！ もう 帰ってきて"],["Going down takes energy. Eat something, OK?","下りるだけでも つかれるよ。 何か 食べてね"],["I'm worried… The shop needs you!","しんぱいだよ… お店には 店長が ひつようなんだから！"]];
const REST_MIO=[["Boss, are you OK? Don't push too hard!","店長、 だいじょうぶ？ むりしないでね！"],["I can hear you on the radio! The shop is fine. Mio is on it!","無線、 聞こえてます！ お店は だいじょうぶ。 ミオに おまかせ！"],["Did you find any stones? Bring them home safe!","原石、 見つかった？ ぶじに もって帰ってきてね！"],["Eat something warm. Over and out!","あったかい もの 食べてね。 以上、 通信おわり！"],["How deep are you? Wow… Be careful!","いま 何階？ わあ… 気をつけて！"]];

/* ================================================================ たおれた → 浜辺で 見つかる（ぜんぶ なくす） */
/* 12/5 ユーザー「たおれたら 持ち物は 全部 なくす」: この 回に 拾った 物・もちもの・もっていった そうびを ぜんぶ なくす（📦倉庫に ある 物は 安全） */
function collapse(){if(!D)return;C.closeOv();const g=D.got,lost={coins:g.coins,ore:g.ore,cards:g.cards,it:{...g.it}};
  lost.cards.forEach(id=>{try{CARDS.take(id.slice(2))}catch(e){}});
  Object.keys(g.it).forEach(k=>{for(let i=0;i<g.it[k];i++)itTake(k)});
  {const G=GR(),gone=carried();lost.gear=gone;G.gear=G.gear.filter(x=>!gone.includes(x.u));['w','s'].forEach(k=>{if(gone.includes(G.eq[k]))G.eq[k]=null});save()}
  if(window.DGI)lost.inv=DGI.loseAll();
  lost.lunch=Object.values(D.lunch||{}).reduce((a,n)=>a+n,0);D.lunch={};
  D.got={coins:0,gems:{},ore:[],cards:[],it:{},gear:[]};
  const G=DG();G.falls=(G.falls||0)+1;save();sf('wrong');
  finish('fall',lost)}

/* ================================================================ 帰る（もちかえり） */
function finish(why,lost){if(!D)return;const d=D;if(window.DGI)try{DGI.store(d)}catch(e){}
  /* 12/5 🧺 のこった 食べ物は 🎒へ もどす（たおれた ときは collapse で 空に なっている） */
  const lunchBack=Object.values(d.lunch||{}).reduce((a,n)=>a+n,0);try{FOOD.packBack(d.lunch)}catch(e){}D=null;C.closeOv();const g=d.got,G=DG();
  if(d.floor>G.best)G.best=d.floor;const newC=d.cmax>=5&&d.cmax>(G.bestC||0);if(d.cmax>(G.bestC||0))G.bestC=d.cmax;
  if(g.coins)H.addCoins(g.coins);
  let oreN=0,polN=0;g.ore.forEach(id=>{try{const p=isPol(id);if(window.ORE&&ORE.fromMine(id)){oreN++;if(p)polN++}}catch(e){}});
  g.cards.forEach(id=>{try{SHOP.bookRec()[id]=1}catch(e){}});save();
  try{const M=MINE.rec();M.dives=(M.dives||0)+1;if(d.floor>(M.bestF||0))M.bestF=d.floor;save()}catch(e){}
  try{RECENT.add('mine',{depth:d.floor,best:G.best,fl:d.floor,bestF:G.best,ok:d.ok,q:d.q,cards:g.cards.concat(g.ore),rare:g.cards.length>0,coins:g.coins,hp:why==='fall'||why==='tired'?'hp':'',chest:0,bad:0,used:[],story:0})}catch(e){}
  const fall=why==='fall',tir=why==='tired',it=Object.keys(g.it).filter(k=>g.it[k]>0);
  const [ex,tx]=ML(fall?'dg_fall':tir?'dg_tired':newC&&Math.random()<.6?'dg_backCombo':oreN?'dg_backOre':'dg_back',{f:d.floor,n:oreN,c:d.cmax});
  H.show('cg',`<section class="pnl cgp shp dgp">
    <div class="qtop"><span></span><b>${fall?'🏖️ 浜辺で 目が さめた…':tir?'😮‍💨 へとへとで 帰った':'🎒 もちかえった'}</b><span class="qn">地下${d.floor}階まで</span></div>
    ${fall?`<p class="dgfall">たおれている ところを ミオに 見つけてもらった。 拾った 物も もっていった 物も ぜんぶ なくしちゃった… 📦倉庫の 物は 無事</p>
      <div class="dglost"><b>なくした 物（ぜんぶ）</b><p>${lost.coins?`🪙${lost.coins} `:''}${lost.ore.length?`🪨原石 ${lost.ore.length} `:''}${lost.cards.length?`🎁宝カード ${lost.cards.length} `:''}${Object.keys(lost.it).filter(k=>lost.it[k]).map(k=>DG_ITEMS[k].ico+'×'+lost.it[k]).join(' ')}${(lost.gear||[]).length?` 🗡️そうび ${lost.gear.length}`:''}${lost.inv?` 🎒もちもの ${lost.inv}`:''}${lost.lunch?` 🧺食べ物 ${lost.lunch}`:''}${!lost.coins&&!lost.ore.length&&!lost.cards.length&&!Object.keys(lost.it).length&&!lost.lunch&&!lost.inv&&!(lost.gear||[]).length?'なし':''}</p></div>`:''}
    <div class="mnres"><p>🪜 地下${d.from}階 → 地下${d.floor}階 ・ ⬆️Lv${d.lv||1} ・ ${d.q}問中 <b>${d.ok}</b>問 正解</p>${d.cmax>=3?`<p>🔥 さいこう ${d.cmax}れんさ${newC?' <b class="mnnew">NEW!</b>':''}</p>`:''}
      <p>${g.coins?`🪙 +${g.coins} `:''}${oreN?`🪨 原石 ${oreN}こ `:''}${g.cards.length?`🎁 宝カード ${g.cards.length}まい `:''}</p>${lunchBack?`<p class="note">🧺 のこった 食べ物 ${lunchBack}こは 🎒へ もどしたよ</p>`:''}${it.length?`<div class="dgchips">${itChips(g.it)}</div>`:''}</div>
    ${g.cards.length?`<div class="mnhand sm">${g.cards.map(id=>`<div class="mnt" data-id="${esc(id)}">${C.face(id,{mini:1,marks:false})}</div>`).join('')}</div>`:''}
    ${oreN?`<p class="note">🪨 原石は お店の 下の 作業台で みがくと カードに なるよ${polN?`<br>📖 そのうち ${polN}こは ブックの ことば（3問 みがくだけで 売れる）`:''}</p>`:''}
    <div class="kmina"><span class="lface">${MINA.face('m',ex)}</span><p>${tx}</p></div>
    <button id="dgok" class="big">${tir&&FOOD.hp()<=0?'😵 ふらふら… 外へ':'🏖️ 浜辺に もどる'}</button>${oreN?'<button id="dgshop" class="sub">🪨 お店で 原石を みがく</button>':''}</section>`);
  C.peekIn(H.panel.querySelector('.mnhand'),{from:'mine'});bindChips();
  $('dgok').onclick=()=>{sf('step');/* 12/5 おなか0で 帰った ときは たおれて ベッドで 目が さめる（game/hunger.js） */if(tir&&window.HUNGER&&FOOD.hp()<=0)return HUNGER.faint('mine');H.home()};if($('dgshop'))$('dgshop').onclick=()=>{sf('step');SHOP.open()};
  sf(fall?'step':'done')}

/* ================================================================ ミナ先生 */
Object.assign(MINA_LINES,{
 dg_rest:[['point','休憩所は 毎回 ちがうよ。 たき火・泉・モグラの お店・ほこら・ふしぎな 井戸・ミオの 無線… 3つの うち 1つだけ えらべるから よく 考えてね'],['wow','休憩所が いろいろ あるんだって！ ❤を とるか、 アイテムを とるか… なやむね']],
 dg_well:[['smile','ふしぎな 井戸だね。 英語では wish（願う）。 "I wish…" は 「〜だったら いいのに」の 気もちだよ'],['think','井戸に コインを 投げて 願いごと… なにが おきるかは 運しだい！']],
 dg_smoke:[['smile','けむりに うかんでいるのは きょう まちがえた ことば。 答えなくて いいから、 ちょっと ながめてみて'],['think','まちがえた ことばは 見かえすだけでも 覚えやすく なるよ。 タップで カードが 見られるよ']],
 dg_step:[['point','階段を おりると ❤が {n} へるよ。 深く なるほど たくさん へるから、 ❤が 少なく なったら 休憩所で 「帰る」 を えらぼう'],['think','下へ 行くだけでも ❤を つかうの。 食べ物を もっていくと 深くまで 行けるよ']],
 dg_dig:[['point','鉱山では 1問 ほるたびに ❤が {n} へるよ。 ❤0に なっても ほる つかれなら 「へとへと」で 帰るだけ。 なにも なくさないから あんしんしてね'],['smile','つるはしを ふると つかれるの。 まんたんで 5〜10分 くらい ほれるよ。 🎒の 食べ物で 回復も できるからね']],
 dg_tired:[['smile','おつかれさま！ 地下{f}階まで ほりきったね。 🍙おなかは 食べると もどるよ。 また あとで 行こう'],['proud','へとへとに なるまで がんばったね。 それだけ 英語を 答えたって ことだよ'],['point','ほる つかれで 帰った ときは ぜんぶ もちかえれるよ。 食べ物を もっていくと もっと 深くまで 行けるね']],
 dg_new:[['wow','鉱山が 新しく なったよ！ ことば 5つに 2問ずつ 答えて どんどん 下へ。 分かれ道・宝・わな… なにが あるかは 運しだい！'],['point','1問 ほるごとに ❤が 少し へって、 まちがえると もっと へるよ。 わなや まちがいで ❤0に なると 拾った 物の 半分を なくすから、 あぶなく なったら 帰ろうね']],
 dg_open:[['smile','さあ、 きょうは 何階まで 行けるかな？ 最高は 地下{f}階'],['think','あぶないと 思ったら 休憩所で 「帰る」。 帰れば ぜんぶ もちかえれるよ']],
 dg_open2:[['happy','鉱山は 答えれば 答えるほど 深く 行ける。 たくさん 練習しよう！'],['point','🎒 アイテムは 問題の とちゅうでも つかえるよ。 🫙 ほたるの びんは こたえが 光るの']],
 dg_back:[['happy','おかえり！ 地下{f}階まで 行ったんだね'],['proud','たくさん 答えたね。 鉱山の 問題は そのまま 単語の 練習だよ']],
 dg_backOre:[['wow','原石を {n}こ もちかえったね！ お店の 作業台で みがいて カードに しよう'],['happy','地下{f}階から 原石 {n}こ！ どんな ことばが ねむってるかな']],
 dg_fall:[['think','たおれちゃったね… でも ミオちゃんが 見つけてくれて よかった。 つぎは 休憩所で 早めに 帰ろう'],['smile','物は ぜんぶ なくしちゃったけど、 答えた ことばは ちゃんと 頭に のこってるよ。 大事な 物は 📦倉庫に のこしておこうね']],
 dg_jh:[['point','ここから 下は ことばが 一段 むずかしく なるよ。 ここからが 本番だよ'],['wow','また 深く なったね！ ここからは 新しい レベルの ことばが まざるよ']],
 dg_music:[['smile','鉱山でも 音楽が ながせるように なったよ。 🎵 ボタンで オン・オフ、 曲も えらべるの'],['happy','好きな 曲を かけながら ほると、 ことばも 楽しく 覚えられるね']],
 dg_pol:[['point','これは 📖ブックに もう 記録してある ことばの 原石。 お店で 3問 みがくだけで 売れる カードに なるよ'],['smile','覚えた ことばも 鉱山で 見つかるの。 少し みがいて ふくしゅう しながら 売りものに しよう']],
 dg_upd2:[['wow','鉱山に 新しい しかけと アイテムが ふえたよ！ 🗿 番人・✨ 光る 鉱脈・🪧 英語の かんばん… 英語が わかるほど 得を するの'],['point','つづけて 正解すると 🔥れんさ。 5回ごとに ごほうびが あるよ。 あわてず ていねいに 答えてね']],
 dg_open3:[['smile','さいこうの 🔥れんさは {c}。 きょうは こえられるかな？'],['think','💣 ばくだんは 分かれ道で、 🔮 水晶は 階の はじめに つかうと いちばん 役に 立つよ']],
 dg_backCombo:[['wow','{c}れんさ！ 新記録だね。 つづけて 正解できるのは ちゃんと 覚えてる しょうこだよ'],['proud','🔥{c}れんさ、 すごい！ まちがえずに 答えられる ことばが ふえてきたね']],
 dg_combo:[['wow','5れんさ！ つづけて 正解すると 5回ごとに ごほうびが あるよ。 まちがえると 0から だから、 ゆっくり 考えてね'],['happy','🔥れんさが はじまったね！ ⛏️ 金の つるはしを つかうと ごほうびが 2ばいに なるよ']],
 dg_golem:[['point','ことばの 番人は、 この 回に 答えた ことばから 3問 出すの。 つまり ふくしゅう！ 3問 ぜんぶ 正解だと いい ものが もらえるよ'],['think','番人に 自信が なければ 回り道も あり。 ことばが 1つ ふえるけど、 それも 練習に なるね']],
 dg_vein:[['wow','光る 鉱脈！ 1問 答えるたびに 宝石が ふえるけど、 ほりすぎると くずれるの。 どこで やめるかが 勝負だよ'],['think','鉱脈は 「もう 1回」 が いちばん むずかしいね。 欲ばりすぎに 注意！']],
 dg_sign:[['smile','英語の かんばんだね。 left は 左、 right は 右。 Don\'t（〜するな）が あるかも よく 見てね'],['point','かんばんの 英語を 読めたら 宝の 道へ 行けるよ。 Danger（きけん）・safe（あんぜん）が ヒント！']],
 dg_thread:[['point','色の 名前は 英語でしか 書いてないよ。 Don\'t cut… なら 「切っては いけない」 色だから 気をつけて'],['smile','red・blue・green… 色の ことばは 小学生で 習うけど、 いざ 読むと まようよね']],
 dg_mimic:[['wow','ミミック！ 宝箱の ふりを した モンスターだよ。 🗝️ かぎで あけた 宝箱は ミミックに ならないの'],['think','"Say the magic word!" は 「合言葉を 言え！」。 正解すると 宝を はきだすよ']],
 dg_warp:[['think','魔法陣は 下へ 行けることが 多いけど、 上に もどされることも… 運だめしだね'],['smile','warp（ワープ）は 英語でも warp。 ゲームの ことばは 英語が もとの ものが 多いの']],
 dg_flood:[['point','地下水は さけられないの。 ❤を へらして 走るか、 回り道で ことばを 1つ ふやすか… ❤が 少ない ときは 回り道が おすすめ'],['think','回り道を えらぶと 問題が ふえるけど、 そのぶん 練習に なるよ']],
 dg_lost:[['smile','まいごの 探検家 エマさん。 Do you have 〜? は 「〜 もってる？」。 もっていれば わたして あげよう'],['point','エマさんの おねがいは 食べ物・ろうそく・くすり・コンパス。 少し もっていくと いいことが あるかも']],
 dg_orb:[['wow','水晶で この 階の できごとが 見えたね。 ⚠️ わなが 見えたら 🧭 コンパスや 🎲 サイコロを 用意しておこう'],['point','先が 見えると 作戦が たてられるね。 🔮 は 階の はじめに つかうと いちばん お得']],
 dg_mirror:[['think','ふたごの かがみ… つぎの できごとが 2回 おきるの。 宝箱なら 2つ、 わななら 2回！ どきどきだね'],['smile','かがみは 🔮 水晶と いっしょに つかうと 安心。 いいことの 前に つかえるよ']],
 dg_bomb:[['wow','ドカーン！ かくし部屋は わなが なくて 宝だらけ。 ばくだんは 分かれ道で つかえるよ'],['happy','かくし部屋は 原石も 見つかりやすいの。 いい ばくだんの つかい方だね']],
 dg_upd3:[['wow','鉱山が 深さで 景色が かわるように なったよ！ 5階ごとに 「階の ぬし」も いるの。 弱点は きょう まちがえた ことば！'],['point','🗺️ 地図の かけら・🐈 坑道ねこ・⏱️ 落盤… 鉱山の しかけが また ふえたよ']],
 dg_boss:[['point','階の ぬし！ 1問 正解で 1ダメージ。 きょう まちがえた ことばが 弱点で、 正解すると 2ダメージだよ'],['wow','ぬしは 5階ごとに いるの。 あぶなく なったら にげても いいからね']],
 dg_bossWin:[['proud','はじめての ぬし たいじ！ まちがえた ことばを ちゃんと 答えられたね。 それが いちばんの 力だよ'],['happy','ぬしに 勝ったね！ 弱点の ことば、 もう 覚えちゃったでしょ？']],
 dg_mapp:[['smile','地図の かけら！ 3まい そろうと 宝の へやに 行けるよ。 帰っても なくならないから 安心してね'],['point','map は 地図。 treasure map で 宝の 地図だよ']],
 dg_vault:[['wow','宝の 地図の へやが ひらいたよ！ わなが なくて 宝箱だらけ。 いちばん 上の 道を えらんでね'],['happy','地図が そろったね！ 宝の へやは つぎの 分かれ道に あるよ']],
 dg_cat:[['smile','坑道ねこ！ 食べ物を あげると ついてきてくれるよ。 cat の 鳴き声は 英語で "meow"（ミャウ）'],['happy','ねこが いると 階段の たびに おみやげを もってきてくれるの。 食べ物を もっていくと いいね']],
 dg_rush:[['wow','落盤！ 時間内に 3問 答えると 大きな 宝石が とれるよ。 あわてず、 でも はやく！'],['point','落盤の ときは 1問 まちがえると そこで にげるの。 よく 見て 答えてね']],
 dg_fossil:[['smile','ことばの 化石！ さっき 答えた ことばの 文字が ばらばらに なってるよ。 ならべかえは いちばん 覚えられる 練習だね'],['point','化石の ことばは この 回に 出た ものばかり。 ふくしゅうの チャンス！']],
 dg_rune:[['think','古代文字の かべ… 正しい つづりを えらぶと かくし金庫が ひらくよ。 1文字ずつ よく 見てね'],['point','つづりの 問題は 声に 出して 読むと まちがいに 気づきやすいよ']],
 dg_z1:[['wow','岩の 坑道に 入ったね。 たいまつの 光が ゆれてる… ここから 少し むずかしく なるよ'],['smile','地下6階！ かたい 岩の 層だね']],
 dg_z2:[['wow','水晶の 洞くつ！ キラキラ してる… crystal は 「クリスタル」、 水晶の ことだよ'],['happy','地下11階の 水晶の 洞くつ。 きれいだね']],
 dg_z3:[['wow','地底湖に 出たよ。 lake は 湖。 こんな 地下に 湖が あるなんて'],['think','地底湖の あたりから 中学・高校の ことばが ふえるよ']],
 dg_z4:[['wow','溶岩の 道！ あつそう… lava は 溶岩、 volcano は 火山だよ'],['point','地下24階。 ここまで 来る 人は なかなか いないよ']],
 dg_z5:[['wow','古代の 遺跡… ancient は 「古代の」。 だれが つくったんだろうね'],['proud','地下32階の 遺跡！ 高校と ハイレベルの ことばの 世界だよ']],
 dg_z6:[['wow','星の 底… 地下に 星空が ある！ ここが 鉱山の いちばん 深い ところ かも'],['proud','地下41階。 ほんとうに すごいところまで 来たね']],
 dg_special:[['wow','✨ とくべつな 品！ 鉱山でも めったに 見つからないの。 つかうと とても 強いけど、 雑貨店の ノラさんに 高く 売る ことも できるよ'],['happy','とくべつな 品だね！ つかうか、 売るか… なやむね。 雑貨店の 💰売る に ⛏️ 鉱山の タブが あるよ']],
 dg_upd4:[['wow','鉱山が もっと 楽しく なったよ！ できごとは 舞台に キャラが 登場して、 探検家の エマちゃんの 冒険も はじまったの。 📖の 7つの 章、 ぜんぶ 見られるかな？'],['point','1つの 階に 1つ ❗ 見どころが あるよ。 小さな 宝石は とまらずに 拾えるから、 テンポよく ほれるね']],
 dg_emma0:[['smile','エマちゃんと 会ったんだね。 おじいちゃんの 「星の 石」を さがしてるの。 深く もぐるたびに お話が すすむよ'],['happy','エマちゃんの 英語は かんたんで ていねい。 聞きとれたら いっしょに 冒険しよう']],
 dg_emmaN:[['happy','エマちゃんの 冒険、 つぎの 章へ！ 入口の 📖で どこまで 来たか 見られるよ'],['smile','エマちゃん、 だんだん 元気に なってきたね。 英語の 会話も 聞きとれてる？']],
 dg_emmaEnd:[['wow','エマちゃんの 冒険、 さいごまで 見たんだね！ 「ことばこそ 本当の 宝物」… すてきな ことばだね'],['proud','星の 底まで… ほんとうに よく がんばったね。 星の 探検家さん！']],
 dg_gate:[['wow','鉱山の 入口が 浜辺から 見える ように なったよ！ 海の むこうの 山の ふもと、 車輪が まわっている やぐらが 入口だよ'],['happy','あの やぐら、 見えた？ "mine" は 鉱山。 お店に よらなくても、 浜辺から まっすぐ 来られるよ']],
 dg_upd5:[['wow','鉱山が 大へんしん！ 階の 中を 1マスずつ 歩いて 階段を さがすの。 英語の ことばを もった モンスターも いるよ'],['happy','新しい 鉱山は 探検だよ！ かべの 英語の 落書きを 読むと 階段の 場所が わかるの。 区切りも 5階ごとに なったよ']],
 dg_map:[['point','▲▼◀▶ か、 行きたい マスを タップで 歩けるよ。 自分が 1歩 うごくと モンスターも 1歩。 ⬇️ 階段を 見つけたら 下へ！'],['smile','🗺️ ボタンで 階の ぜんたいが 見られるよ。 まだ 行っていない 所は まっくら。 ぜんぶ 見て まわるか、 すぐ 階段に 行くかは 自由だよ']],
 dg_mon:[['point','モンスターに ぶつかると こうげき！ 英語の いみを えらぶ（和訳）。 まちがえても 少しは 当たるよ。 強い 武器ほど 問題が むずかしく なるの'],['smile','たおすと 経験値と コイン。 レベルが 上がると HPと 力が ふえるよ。 鉱山を 出ると レベル1に もどるから、 1回ごとの 冒険だね']],
 dg_def:[['point','モンスターの こうげき！ こんどは 日本語を 見て 英語を えらぶ（英訳）。 正解すると 盾で うけとめて ダメージが 少しだけに なるよ'],['think','防御の 問題は 相手が 強いほど むずかしく なるの。 強い 盾を 見つけたら そうびしよう']],
 dg_gear:[['wow','そうびを 見つけたね！ 名前は 英語。 iron は 鉄、 sword は 剣、 shield は 盾 だよ'],['point','wooden（木の）→ stone（石）→ bronze（青銅）→ iron（鉄）→ silver（銀）→ golden（金の）… 名前の 材料で 強さが わかるの']],
 dg_lvup:[['happy','レベルアップ！ HPと こうげきが 上がったよ。 たくさん 答えるほど 強く なるね'],['proud','レベル2！ 英語を 答えるほど 強く なる… 勉強と おなじだね']],
 dg_mapsign:[['point','north は 北（上）、 south は 南（下）、 east は 東（右）、 west は 西（左）。 地図は 上が 北だよ'],['smile','落書きは 最後まで 読んでね。 not や Don\'t が あると 逆の 意味に なるし、 behind you は 「うしろ」 だよ'],['think','深い 階の 落書きは ひねって あるの。 sunrise は 朝日… 太陽は どっちから のぼるんだっけ？']],
 dg_ident:[['point','鉱山の アイテムは ラベルが 英語だけ。 名前を 読んで なにか あててみて。 まちがえても ちゃんと わかるから 大じょうぶ'],['smile','Potion（くすり）・Key（かぎ）・Candle（ろうそく）… ゲームで よく 見る 英語は じつは 毎日の ことばなの']],
 dg_fish:[['happy','単語つり！ 魚に 英語の ことばが ついているよ。 いみが わかれば つれる。 まだ もっていない ことばなら 原石に なるの'],['smile','大物 🐋 が かかったら チャンス！ めずらしい 杖や 腕輪が ついてくるよ']],
 dg_fortune:[['think','うらないの ことばは 未来の 文。 will は 「〜だろう・〜する ことに なる」。 You will 〜 で 「あなたは 〜するでしょう」 だよ']],
 dg_lottery:[['point','くじの 番号は 英語で 言われるよ。 forty（40）と fourteen（14）は にているから、 さいごの 音を よく 聞いてね']],
 dg_smith:[['point','Which is harder, A or B? は 「A と B、 どちらが かたい？」。 hard → harder、 heavy → heavier。 er を つけると 「もっと」 だよ'],['smile','くらべる 文は 素材の ことばと いっしょに おぼえよう。 iron（鉄）は wood（木）より harder！']],
 dg_rust:[['think','さびちゃったね… rust は 「さび・さびる」。 水の モンスター（crab・octopus…）や しずくの わなに 気をつけて。 ⚒️鍛冶屋や 巻物で 強く しなおせるよ'],['point','Cover my shield with gold.（金メッキの 巻物）を 読めば もう さびないの']],
 dg_starve:[['wow','おなかが ぺこぺこ！ このままだと HPが へって たおれちゃう。 🎒の 食べ物か 🌿草を 食べて！ hungry は 「おなかが すいた」 だよ']],
 dg_lunch:[['smile','もってきた 食べ物、 英語の 名前が わかると おなか ボーナス！ あまい物と くだものは ❤HPも もどるよ'],['point','eat は 「食べる」、 snack は 「おやつ」。 鉱山の おやつは だいじに 食べてね']],
 dg_fall2:[['sad','たおれると 拾った 物も もっていった そうびも ぜんぶ なくなっちゃうの。 大事な 物は 📦倉庫に のこしておこうね']],
 dg_hs:[['wow','地下41階より 下！ 高校と ハイレベルの ことばの 世界。 すごいところまで 来たね'],['proud','40階 とっぱ！ ここまで 来られる 人は なかなか いないよ']]});

window.DUNGEON={_k:{eqOf,rust,carried,D:()=>D,php,pmax,setPhp,hp,setHp,logm,mapTop,upd,sf,tell,card,flyTxt,DG,save,kill,hurt,collapse,gearAdd,rollGear,gname,gdef,GR,mkMon,bubbleQ,lvOf,DQ,wordAt,tally,word},open,items:DG_ITEMS,rec:DG,itN,itTake,sellP,isSp,_ev:(k,go)=>D&&EV[k](go||(()=>{})),_go:f=>start(f),_rest:k=>D&&(DMAP.stop(),D.map=null,rest(true,k)),_rev:()=>D&&revW(),_boss:()=>D&&boss(()=>{})};
})();
