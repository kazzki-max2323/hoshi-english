/* 🎒 鉱山の もちもの と しかけ（12/5 ユーザー「鉱山の アイテムを 不思議のダンジョンに 近づけて、 さまざまな ゲームシステムも」）
   名前や 見た目は どこかの ゲームを まねない。 ぜんぶ 英語の 勉強に つなげる（12/4 ユーザー決定の わりあて）:
   - 🌿 草 ＝ 色の 英語（Red Herb…）。 色と 正体は 毎回 シャッフル。 色が わかれば 正体も わかる
   - 📃 巻物 ＝ 短い 英文を 読む。 いみを 正しく えらべたら 力が でる（まちがえると けむりに なる）
   - 🪄 杖 ＝ 動詞（Sleep Staff…）。 いちばん 近い モンスターに むけて ふる。 回数あり
   - 💍 腕輪 ＝ 形容詞（Strong Ring…）。 1つだけ つけられる
   - 🏺 壺 ＝ 前置詞（Put the herb in the pot. / Take … out of … / Mix … with …）
   - 🏹 矢・🍞 食べ物（英語の 名前。 食べる まえに 1問 → 正解で おなか ボーナス）
   - ⚠️ 見えない わな ＝ 命令文（Jump! を 聞いて うごけば よけられる）
   - 🏠 モンスターハウス・🐹 モグラの お店（How much? 値段の 英語）・🏺 まぜる壺（合成）・📦 倉庫（もちかえった 物を しまう）
   dungeon.js の 中身は DUNGEON._k から つかう */
(()=>{
const K=()=>DUNGEON._k,D=()=>K().D(),esc=s=>HE.esc(s),R=n=>Math.random()*n|0,pick=a=>a[R(a.length)],shuf=a=>HE.shuffle([...a]);
const sf=k=>K().sf(k),log=t=>K().logm(t),tell=k=>K().tell(k);
const CAP=15,BOXCAP=60;
const cap1=s=>s.charAt(0).toUpperCase()+s.slice(1);

/* ---------------------------------------------------------------- データ */
const COLORS=[['red','赤'],['blue','青'],['yellow','黄色'],['green','緑'],['white','白'],['black','黒'],['pink','ピンク'],['purple','むらさき'],['orange','オレンジ'],['brown','茶色'],['gray','はい色'],['gold','金色']];
const HERBS={
 heal:{ja:'いやしの 葉',s:'HP +25'},
 big:{ja:'元気の 大葉',s:'HP まんたん ＋ さいだいHP +3'},
 power:{ja:'ちからの 実',s:'こうげき +1（この 回の あいだ）'},
 bitter:{ja:'にがい 草',s:'HP が へる…'},
 eye:{ja:'見とおしの 葉',s:'この 階が ぜんぶ 見える'},
 full:{ja:'まんぷく草',s:'🍙おなか +30'},
 fire:{ja:'ほのおの 葉',s:'前に ほのおを はく（モンスターに ダメージ）'},
 lvup:{ja:'レベルの 実',s:'レベルが 1 あがる'},
 conf:{ja:'まどわし草',s:'こんらんする（なげると モンスターが こんらん）'},
 blind:{ja:'目つぶし草',s:'目が 見えなくなる（なげると モンスターが ふらふら）'},
 speed:{ja:'すばやさの 草',s:'足が はやくなる（fast）'},
 cure:{ja:'毒けし草',s:'どく・こんらん・目つぶし・どんそくが なおる'}};
const SCROLLS={
 sleep:{en:'All monsters fall asleep.',ja:'すべての モンスターが ねむる',n:'ねむりの 巻物'},
 map:{en:'Show me the map of this floor.',ja:'この 階の 地図を 見せて',n:'地図の 巻物'},
 coat:{en:'Cover my shield with gold.',ja:'わたしの 盾を 金で おおって',n:'金メッキの 巻物'},
 sharp:{en:'Make my sword stronger.',ja:'わたしの 剣を もっと 強くして',n:'つよい剣の 巻物'},
 hard:{en:'Make my shield harder.',ja:'わたしの 盾を もっと かたくして',n:'かたい盾の 巻物'},
 know:{en:'Tell me the names of my things.',ja:'もちものの 名前を 教えて',n:'名前の 巻物'},
 warp:{en:'Take me to another room.',ja:'べつの 部屋へ つれていって',n:'ワープの 巻物'},
 blast:{en:'Hurt every monster in this room.',ja:'この 部屋の モンスター 全員に ダメージ',n:'ばくはの 巻物'},
 feast:{en:'Fill my stomach.',ja:'おなかを いっぱいに して',n:'ごちそうの 巻物'},
 uncurse:{en:'Remove the curse.',ja:'のろいを とりのぞいて',n:'おはらいの 巻物'}};
const STAFFS={
 sleep:{v:'sleep',ja:'ねむる',n:'ねむりの 杖',s:'あたった モンスターが しばらく ねむる'},
 stop:{v:'stop',ja:'とまる',n:'とまれの 杖',s:'あたった モンスターが 長い あいだ 動かない'},
 push:{v:'push',ja:'おす',n:'ふきとばしの 杖',s:'あたった モンスターを ふきとばす（少し ダメージ）'},
 burn:{v:'burn',ja:'もやす',n:'いなずまの 杖',s:'あたった モンスターに 大きな ダメージ'},
 heal:{v:'heal',ja:'いやす',n:'いやしの 杖',s:'あたった モンスターの HPが もどる（ざんねん）'},
 swap:{v:'swap',ja:'入れかわる',n:'入れかえの 杖',s:'あたった モンスターと 場所を 入れかえる'}};
const VERB_X=['はしる','たべる','よむ','かく','うたう','おどる','おきる','すわる','とぶ','なく'];
const RINGS={
 strong:{a:'strong',ja:'強い',n:'ちからの 腕輪',s:'こうげき +3'},
 hard:{a:'hard',ja:'かたい',n:'まもりの 腕輪',s:'ぼうぎょ +3'},
 healthy:{a:'healthy',ja:'けんこうな',n:'いやしの 腕輪',s:'歩くと HPが 2ばいの はやさで もどる'},
 quiet:{a:'quiet',ja:'しずかな',n:'しのび足の 腕輪',s:'ねている モンスターが 起きにくい'},
 lucky:{a:'lucky',ja:'運の いい',n:'しあわせの 腕輪',s:'たおした ときの コイン 1.5ばい'},
 hungry:{a:'hungry',ja:'おなかが すいた',n:'はらぺこの 腕輪',s:'おなかが 2ばい へる（はずそう）'}};
const ADJ_X=['大きい','小さい','あたらしい','ふるい','はやい','おそい','あつい','さむい','かわいい','ねむい'];
const FOODS={
 riceball:{en:'Rice Ball',ja:'おにぎり',ico:'🍙',h:30},
 bread:{en:'Bread',ja:'パン',ico:'🍞',h:45},
 bigbread:{en:'Big Bread',ja:'大きな パン',ico:'🥖',h:80},
 apple:{en:'Apple',ja:'りんご',ico:'🍎',h:15,hp:10},
 banana:{en:'Banana',ja:'バナナ',ico:'🍌',h:20,hp:5},
 cheese:{en:'Cheese',ja:'チーズ',ico:'🧀',h:25},
 meat:{en:'Meat',ja:'お肉',ico:'🍖',h:40,hp:5}};
const POTS={keep:{en:'Keeping Pot',ja:'しまう 壺',s:'中に 物を 入れて もちものの 場所を あける'},mix:{en:'Mixing Pot',ja:'まぜる 壺',s:'同じ しゅるいの そうびを 2つ まぜて 1つの 強い そうびに'}};
const ICO={herb:'🌿',scroll:'📃',staff:'🪄',ring:'💍',pot:'🏺',arrow:'🏹'};
const NOUN={herb:'herb',scroll:'scroll',staff:'staff',ring:'ring',arrow:'arrows'};
const KIND_JA={herb:'草',scroll:'巻物',staff:'杖',ring:'腕輪',pot:'壺',arrow:'矢',food:'食べ物'};

/* ---------------------------------------------------------------- 数（値段の 英語） */
const ONE=['zero','one','two','three','four','five','six','seven','eight','nine','ten','eleven','twelve','thirteen','fourteen','fifteen','sixteen','seventeen','eighteen','nineteen'],TEN=['','','twenty','thirty','forty','fifty','sixty','seventy','eighty','ninety'];
function numEn(n){if(n<20)return ONE[n];if(n<100)return TEN[n/10|0]+(n%10?'-'+ONE[n%10]:'');if(n<1000)return ONE[n/100|0]+' hundred'+(n%100?' '+numEn(n%100):'');return numEn(n/1000|0)+' thousand'+(n%1000?' '+numEn(n%1000):'')}

/* ---------------------------------------------------------------- 1こ つくる */
let uid=0;const U=()=>Date.now().toString(36)+(uid++).toString(36);
function make(c,f=1){const it={u:U(),c};
  if(c==='herb')it.id=pick(Object.keys(HERBS));
  else if(c==='scroll')it.id=pick(Object.keys(SCROLLS));
  else if(c==='staff'){it.id=pick(Object.keys(STAFFS));it.n=3+R(4)}
  else if(c==='ring')it.id=pick(Object.keys(RINGS));
  else if(c==='pot'){it.id=Math.random()<.65?'keep':'mix';it.n=it.id==='keep'?3+R(3):1+R(2);it.in=[]}
  else if(c==='arrow'){it.id='arrow';it.n=5+R(8)}
  else if(c==='food')it.id=pick(Object.keys(FOODS));
  return it}
const KW=[['herb',28],['scroll',18],['food',16],['arrow',10],['staff',8],['pot',7],['ring',5]];
const rollKind=()=>{const t=KW.reduce((a,w)=>a+w[1],0);let x=Math.random()*t;for(const [k,w] of KW){if(x<w)return k;x-=w}return 'herb'};
const icoOf=it=>it.c==='food'?FOODS[it.id].ico:ICO[it.c];

/* ---------------------------------------------------------------- 名前と 正体 */
const know=()=>{const d=D();d.know=d.know||{herb:{},scroll:{},staff:{},ring:{}};return d.know};
/* 12/5 鉱山の 外（倉庫を 見る とき）は D() が ない → 正体は わかっている あつかい（前は ここで 止まって 倉庫が からっぽに 見えた） */
const known=it=>!D()||!/^(herb|scroll|staff|ring)$/.test(it.c)||!!know()[it.c][it.id];
const herbCol=id=>{const d=D();if(!d.hc){const cs=shuf(COLORS);d.hc={};Object.keys(HERBS).forEach((k,i)=>d.hc[k]=cs[i])}return d.hc[id]};
function enOf(it){switch(it.c){
  case 'herb':return D()?cap1(herbCol(it.id)[0])+' Herb':'Herb';
  case 'scroll':return 'Scroll';
  case 'staff':return cap1(STAFFS[it.id].v)+' Staff';
  case 'ring':return cap1(RINGS[it.id].a)+' Ring';
  case 'pot':return POTS[it.id].en;
  case 'arrow':return 'Arrows';
  case 'food':return FOODS[it.id].en}}
function jaOf(it){if(!known(it))return '？？？';switch(it.c){
  case 'herb':return HERBS[it.id].ja;case 'scroll':return SCROLLS[it.id].n;case 'staff':return STAFFS[it.id].n;case 'ring':return RINGS[it.id].n;
  case 'pot':return POTS[it.id].ja;case 'arrow':return '矢';case 'food':return FOODS[it.id].ja}}
function sOf(it){if(!known(it))return it.c==='scroll'?`"${SCROLLS[it.id].en}" … 読むと わかる`:'つかうと わかる（英語の 名前が わかっても わかる）';
  switch(it.c){case 'herb':return HERBS[it.id].s;case 'scroll':return `"${SCROLLS[it.id].en}" ＝ ${SCROLLS[it.id].ja}`;case 'staff':return STAFFS[it.id].s;case 'ring':return RINGS[it.id].s;
  case 'pot':return POTS[it.id].s+(it.id==='keep'?`（あと ${it.n-it.in.length}こ）`:`（あと ${it.n}回）`);case 'arrow':return '前の モンスターを うつ';case 'food':return `🍙 +${FOODS[it.id].h}`+(FOODS[it.id].hp?` ・ HP +${FOODS[it.id].hp}`:'')}}
const cnt=it=>it.c==='arrow'?` ×${it.n}`:it.c==='staff'&&known(it)?` [${it.n}]`:it.c==='pot'?` [${it.id==='keep'?it.in.length+'/'+it.n:it.n}]`:'';
const label=it=>`${icoOf(it)} ${esc(enOf(it))}${cnt(it)}`;

/* ---------------------------------------------------------------- まわりの 状態 */
const inv=()=>{const d=D();d.inv=d.inv||[];return d.inv};
const onMap=()=>{const d=D();return d&&d.st==='floor'&&d.map&&document.querySelector('.dmwrap canvas')};
const ringOn=k=>{const d=D();if(!d||!d.ring)return false;const r=inv().find(x=>x.u===d.ring);return !!(r&&r.id===k&&r.c==='ring')};
const me=()=>{const d=D();return {x:d.map.px,y:d.map.py}};
/* ことばの クイズ（地図の 上の ふきだし）。 cb(ok) */
function quiz(word,ja,pool,head,cb,o={}){if(!onMap())return cb(null);
  const ch=shuf([ja,...shuf(pool.filter(x=>x!==ja)).slice(0,3)]);
  K().bubbleQ({I:{en:word,ja},ch,ans:ch.indexOf(ja),say:['es',o.say||word],head,sayFirst:1,wide:o.wide},me(),me(),word,'itm',null,r=>cb(!!r.ok))}

/* ---------------------------------------------------------------- 階に おく */
function floor(things,f){const n=2+R(3)+(f>5?1:0);for(let i=0;i<n;i++){const it=make(rollKind(),f);things.push({t:'pick',ico:icoOf(it),it})}
  if(f>=2&&Math.random()<.16)things.push({t:'shop',ico:'🐹'});
  /* 🎣 釣り場の 地図（深いほど 遠くの 釣り場） */
  try{const sp=window.FISH&&FISH.mapFor(f);if(sp)things.push({t:'fmap',ico:'🗺️',sp})}catch(e){}}
/* 🏠 モンスターハウス: 部屋 1つに ねている モンスター ＋ アイテム */
function after(M,f,MZ){if(f<3||Math.random()>.12)return;
  const inR=(r,x,y)=>x>=r.x&&x<r.x+r.w&&y>=r.y&&y<r.y+r.h;
  const rs=M.rooms.filter(r=>!inR(r,M.px,M.py)&&!inR(r,M.sx,M.sy)&&r.w*r.h>=12);if(!rs.length)return;
  const r=pick(rs),busy=(x,y)=>M.ents.some(e=>e.x===x&&e.y===y),spot=()=>{for(let t=0;t<40;t++){const x=r.x+R(r.w),y=r.y+R(r.h);if(!busy(x,y))return [x,y]}return null};
  const n=Math.min(Math.floor(r.w*r.h/3),5+R(3));
  for(let i=0;i<n;i++){const p=spot();if(!p)break;M.ents.push(Object.assign({k:'mon',x:p[0],y:p[1],awake:false,deep:1},K().mkMon(pick(MZ),f)))}
  for(let i=0;i<2+R(3);i++){const p=spot();if(!p)break;const it=make(rollKind(),f);M.ents.push({k:'thing',x:p[0],y:p[1],t:'pick',ico:icoOf(it),it})}
  M.house={ri:r.i,on:0}}
function walked(){const d=D();const M=d.map;
  if(M&&M.house&&!M.house.on&&M.rm[M.py]&&M.rm[M.py][M.px]===M.house.ri){M.house.on=1;M.ents.forEach(e=>{if(e.k==='mon'&&e.deep){e.deep=0;e.awake=true}});
    sf('mTrap');log('<b>モンスターハウス</b>だ！ 👾👾👾 みんな 起きた！');try{DMAP.draw()}catch(e){}tell('house')}
  if(ringOn('healthy')&&d.steps%3===0)K().setPhp(K().php()+1);
  if(window.DGP&&DGP.sealOn('s','heal')&&d.steps%3===1)K().setPhp(K().php()+1);
  if(ringOn('hungry')&&d.steps%8===4){K().setHp(Math.max(1,K().hp()-1))}
  return false}

/* ---------------------------------------------------------------- 拾う */
function tile(t,back){if(t.t==='shop')return shop(back);if(t.t==='fmap')return fmap(t,back);
  const it=t.it;if(inv().length>=CAP){log(`もちものが いっぱい（${CAP}こ）… ${label(it)} は 置いていく`);return back()}
  t.gone=true;inv().push(it);sf('pickup');
  if(it.c==='scroll'){log(`📃 巻物を ひろった: <b>"${esc(SCROLLS[it.id].en)}"</b>`);tell('scroll');return back()}
  if(it.c==='food'){log(`${icoOf(it)} <b>${esc(enOf(it))}</b> を ひろった`);tell('food');return back()}
  if(it.c==='arrow'){log(`🏹 <b>${numEn(it.n)} arrows</b>（矢 ${it.n}本）を ひろった`);tell('arrow');return back()}
  if(it.c==='pot'){log(`🏺 <b>${esc(enOf(it))}</b> を ひろった`);tell('pot');return back()}
  log(`${label(it)} を ひろった`);
  if(known(it))return back();
  /* 草＝色・杖＝動詞・腕輪＝形容詞: 英語の いみが わかれば 正体が わかる */
  const kk=know(),ask=(w,ja,pool,head)=>quiz(w,ja,pool,head,ok=>{if(!D())return;
    if(ok){kk[it.c][it.id]=1;sf('correct');log(`${label(it)} は <b>${esc(jaOf(it))}</b> だ！ （${esc(sOf(it))}）`)}else if(ok===false)log(`${esc(w)} は 「${esc(ja)}」。 まだ 正体は わからない…`);tell(it.c);back()});
  if(it.c==='herb'){const c=herbCol(it.id);return ask(c[0],c[1],COLORS.map(x=>x[1]),'🌿 なに色？')}
  if(it.c==='staff'){const s=STAFFS[it.id];return ask(s.v,s.ja,[...Object.values(STAFFS).map(x=>x.ja),...VERB_X],'🪄 どんな うごき？')}
  if(it.c==='ring'){const r=RINGS[it.id];return ask(r.a,r.ja,[...Object.values(RINGS).map(x=>x.ja),...ADJ_X],'💍 どんな ようす？')}
  back()}

function fmap(t,back){t.gone=true;const S=FISH.SPOT[t.sp];if(!S||!FISH.giveMap(t.sp)){log('🗺️ 古い 地図… もう 知っている 釣り場だった');return back()}
  sf('pickup');try{SFX.fanfare(1)}catch(e){}log(`🗺️ <b>釣り場の 地図</b>を 見つけた！ ${S.ico} <b>${esc(S.ja)}</b>`);
  const [,tx]=FISH.openLine(t.sp);
  K().card('🗺️','釣り場の 地図！',`<p>${S.ico} <b>${esc(S.ja)}</b> <span class="en">(${esc(S.en)})</span> への 道が 書いてある！</p><p class="dghint">${esc(S.note)}</p>${S.boat?'<p class="note">⛵ ゲンじいの 小舟で 行く 釣り場</p>':''}${tx?`<p class="dgmio">${MICO()} ミナ先生「${esc(tx)}」</p>`:''}<p class="note">🎣 つりの 画面の 上で えらべるよ（帰っても なくならない）</p>`,[['しまう',back]],'sp')}

/* ---------------------------------------------------------------- つかう */
const takeOut=it=>{const L=inv(),i=L.indexOf(it);if(i>=0)L.splice(i,1);const d=D();if(d.ring===it.u)d.ring=null};
const done=()=>{K().upd();K().mapTop();if(onMap())DMAP.endTurn()};
/* ねらう 向き: まっすぐ ならんだ いちばん 近い モンスター。 いなければ 向いている 方 */
function aim(){let best=null;for(const [dx,dy] of [[1,0],[-1,0],[0,1],[0,-1]]){const r=DMAP.ray(dx,dy);if(r&&r.m){const d=Math.abs(r.x-D().map.px)+Math.abs(r.y-D().map.py);if(!best||d<best.d)best={dx,dy,d,r}}}
  if(best)return best;const [dx,dy]=DMAP.fd();return {dx,dy,r:DMAP.ray(dx,dy)}}
function dmg(m,n,col='#fff'){m.hp-=n;DMAP.hitMon(m);DMAP.fx(m.x,m.y,String(n),col);m.awake=true;m.deep=0;
  if(m.hp<=0){K().kill(m);DMAP.killMon(m);return true}return false}
const mn=m=>`${m.ico}<b>${esc(m.en)}</b>`;
function lvUp(){const d=D();d.lv++;d.mhp+=5;K().setPhp(K().php()+5);d.exp=Math.max(d.exp,5*(d.lv-1)*d.lv);log(`レベルが <em>${d.lv}</em> に あがった！`);try{SFX.fanfare(1)}catch(e){}}

function use(it){const d=D();if(!d)return;C().closeOv();
  if(!onMap()&&/^(staff|arrow|scroll)$/.test(it.c)){HE.toast(`${icoOf(it)} 階の 中で つかおう`);return}
  if(it.c==='food')return eat(it);
  if(it.c==='herb')return herb(it);
  if(it.c==='scroll')return read(it);
  if(it.c==='staff')return zap(it);
  if(it.c==='arrow')return shoot(it);
  if(it.c==='ring'){if(d.ring===it.u){d.ring=null;log(`${label(it)} を はずした`)}else{d.ring=it.u;const was=known(it);know().ring[it.id]=1;log(`${label(it)} を つけた。${was?'':` <b>${esc(jaOf(it))}</b> だった！`} （${esc(sOf(it))}）`)}sf('pickup');return done()}}
function eat(it){const f=FOODS[it.id];const go=ok=>{if(!D())return;takeOut(it);const h=f.h+(ok?10:0);K().setHp(Math.min(80,K().hp()+h));if(f.hp)K().setPhp(K().php()+f.hp);sf('eat');
    log(`${f.ico} ${esc(f.en)}（${esc(f.ja)}）を 食べた！ 🍙 +${h}${ok?'（ことば ボーナス +10）':''}`);done()};
  if(!onMap())return go(false);
  quiz(f.en,f.ja,Object.values(FOODS).map(x=>x.ja),'🍽️ これは なに？',ok=>go(!!ok))}
function herb(it){const d=D();takeOut(it);const was=known(it);know().herb[it.id]=1;const n0=enOf(it);sf('eat');
  const say=t=>log(`🌿 ${esc(n0)} を 食べた${was?'':` … <b>${esc(HERBS[it.id].ja)}</b> だった！`} ${t}`);
  switch(it.id){
   case 'heal':K().setPhp(K().php()+25);say('HP +25');break;
   case 'big':d.mhp+=3;K().setPhp(K().pmax());say('HP まんたん！ さいだいHP +3');break;
   case 'power':d.str=(d.str||0)+1;say('ちからが わいてきた！ こうげき +1');break;
   case 'bitter':say('にがい…！');K().hurt(8,'');break;
   case 'eye':if(onMap())DMAP.reveal(true);say('この 階が ぜんぶ 見えた！');break;
   case 'full':K().setHp(Math.min(80,K().hp()+30));say('🍙 おなか +30');break;
   case 'lvup':say('');lvUp();break;
   case 'conf':say('');window.DGP&&DGP.give('conf');break;
   case 'blind':say('');window.DGP&&DGP.give('blind');break;
   case 'speed':say('');window.DGP&&DGP.give('fast');break;
   case 'cure':{const c=window.DGP?DGP.cure(true):0;say(c?'からだが すっきりした！ (You feel better.)':'… なにも おきない');break}
   case 'fire':{say('ほのおを はいた！');if(onMap()){const a=aim();if(a.r&&a.r.m){const m=a.r.m;return DMAP.shoot('🔥',a.r.x,a.r.y,()=>{dmg(m,12+d.floor,'#ffb060');log(`${mn(m)}に ほのお！`);done()})}}break}}
  if(d.fallen)return;done()}
function read(it){const sc=SCROLLS[it.id],pool=Object.values(SCROLLS).map(x=>x.ja);
  quiz(sc.en,sc.ja,pool,'📃 なんて 書いてある？',ok=>{const d=D();if(!d)return;takeOut(it);
    if(!ok){sf('wrong');log(`読みまちがえた… 巻物は けむりに なった。 <b>"${esc(sc.en)}"</b> ＝ ${esc(sc.ja)}`);return done()}
    know().scroll[it.id]=1;sf('correct');const M=d.map,G=K().GR();
    switch(it.id){
     case 'sleep':{let c=0;M.ents.forEach(e=>{if(e.k==='mon'&&e.hp>0&&M.vis&&M.vis[e.y]&&M.vis[e.y][e.x]){e.sleep=8;e.awake=true;c++}});log(`💤 見えている モンスター ${c}ぴきが ねむった！`);break}
     case 'map':DMAP.reveal(true);log('🗺️ この 階が ぜんぶ 見えた！');break;
     case 'coat':{const g=G.gear.find(x=>x.u===G.eq.s);if(g){g.coat=1;K().save();log(`✨ 盾が 金色に！ ${esc(K().gname(g))} は もう さびない`)}else log('盾を そうびして いなかった… なにも おきない');break}
     case 'sharp':case 'hard':{const k=it.id==='sharp'?'w':'s',g=G.gear.find(x=>x.u===G.eq[k]);if(g){g.p=(g.p||0)+1;K().save();log(`✨ ${esc(K().gname(g))} に なった！`)}else log(`${k==='w'?'武器':'盾'}を そうびして いなかった… なにも おきない`);break}
     case 'know':{inv().forEach(x=>{if(know()[x.c])know()[x.c][x.id]=1});log('📖 もちものの 名前が ぜんぶ わかった！');break}
     case 'warp':{const rs=M.rooms.filter(r=>M.rm[M.py][M.px]!==r.i);const r=pick(rs.length?rs:M.rooms);for(let t=0;t<40;t++){const x=r.x+R(r.w),y=r.y+R(r.h);if(!DMAP.monAt(x,y)&&!DMAP.thingAt(x,y)&&!(x===M.sx&&y===M.sy)){DMAP.warp(x,y);break}}log('🌀 べつの 部屋に とんだ！');break}
     case 'blast':{const ri=M.rm[M.py][M.px];let c=0;M.ents.filter(e=>e.k==='mon'&&e.hp>0&&(ri>=0?M.rm[e.y][e.x]===ri:Math.abs(e.x-M.px)+Math.abs(e.y-M.py)<=3)).forEach(e=>{dmg(e,10+d.floor,'#ffb060');c++});log(c?`💥 ドカン！ ${c}ぴきに ダメージ`:'💥 ドカン！ … でも だれも いなかった');break}
     case 'feast':K().setHp(80);log('🍙 おなかが いっぱいに なった！');break;
     case 'uncurse':{const c=window.DGP?DGP.uncurse():0;log(c?`✨ のろいが とけた！ （${c}こ）`:'✨ … のろわれた 物は なかった');tell('uncurse');K().mapTop();break}}
    done()},{wide:1})}
function zap(it){const s=STAFFS[it.id],a=aim(),d=D();
  if(it.n<=0){log(`${label(it)} を ふった… なにも おきない（もう 力が ない）`);return done()}
  it.n--;const was=known(it);know().staff[it.id]=1;sf('tap');
  const tag=`${esc(cap1(s.v))} Staff${was?'':`（<b>${esc(s.n)}</b> だった！）`}`;
  DMAP.shoot('✨',a.r.x,a.r.y,()=>{const m=a.r.m;if(!m){log(`🪄 ${tag} を ふった… なにも いない`);return done()}
    switch(it.id){
     case 'sleep':m.sleep=10;m.awake=true;log(`🪄 ${tag}: ${mn(m)}は ねむった（${esc(s.v)}）`);break;
     case 'stop':m.sleep=25;m.awake=true;log(`🪄 ${tag}: ${mn(m)}は とまった（${esc(s.v)}）`);break;
     case 'burn':dmg(m,15+d.floor*2,'#ffe060');log(`🪄 ${tag}: いなずまが ${mn(m)}に！`);break;
     case 'heal':m.hp=m.max;DMAP.fx(m.x,m.y,'💚','#8f8');log(`🪄 ${tag}: ${mn(m)}の HPが もどってしまった…`);break;
     case 'push':{let k=0;while(k<5&&DMAP.walk(m.x+a.dx,m.y+a.dy)&&!DMAP.monAt(m.x+a.dx,m.y+a.dy)){m.x+=a.dx;m.y+=a.dy;k++}m.mv=null;dmg(m,5,'#fff');log(`🪄 ${tag}: ${mn(m)}を ふきとばした！`);break}
     case 'swap':{const px=d.map.px,py=d.map.py;const mx=m.x,my=m.y;m.x=px;m.y=py;m.mv=null;DMAP.warp(mx,my);log(`🪄 ${tag}: ${mn(m)}と 入れかわった！`);break}}
    tell('staffUse');done()})}
function shoot(it){const a=aim(),d=D();it.n--;if(it.n<=0)takeOut(it);sf('tap');
  DMAP.shoot('➶',a.r.x,a.r.y,()=>{const m=a.r.m;if(!m){log('🏹 矢は とんでいった…');return done()}const n=4+(d.floor/2|0)+R(3);dmg(m,n);log(`🏹 ${mn(m)}に <em>${n}</em> の ダメージ`);done()})}

/* 🏺 壺（前置詞） */
const PREP_X=['on','under','at','to','from','by','for','into'];
function prepQ(sent,ans,pool,head,cb){const q=sent.replace('___','＿＿');quiz(q,ans,[...pool],head,cb,{say:sent.replace('___',ans),wide:1})}
function potPut(pot,it){prepQ(`Put the ${NOUN[it.c]||FOODS[it.id].en.toLowerCase()} ___ the pot.`,'in',['on','under','at','to','by'],'🏺 どれが 入る？',ok=>{if(!D())return;
  if(!ok){sf('wrong');log(ok===false?'壺の 上に のせちゃった… ころんと 落ちた。 「入れる」は <b>in</b> だよ':'');return K().upd()}
  takeOut(it);pot.in.push(it);sf('pickup');log(`🏺 ${label(it)} を 壺に 入れた（Put … <b>in</b> the pot.）`);done()})}
function potOut(pot,it){if(inv().length>=CAP){HE.toast('もちものが いっぱい');return}
  prepQ(`Take the ${NOUN[it.c]||FOODS[it.id].en.toLowerCase()} ___ of the pot.`,'out',['off','in','up','down','away'],'🏺 どれが 入る？',ok=>{if(!D())return;
  if(!ok){sf('wrong');log('とりだせなかった… 「とりだす」は <b>out of</b> だよ');return K().upd()}
  pot.in.splice(pot.in.indexOf(it),1);inv().push(it);sf('pickup');log(`🏺 ${label(it)} を とりだした（Take … <b>out of</b> the pot.）`);done()})}
/* まぜる壺: 同じ しゅるいの そうびを 2つ → 1つ（合成） */
function potMix(pot,a,b){const G=K().GR(),ga=G.gear.find(x=>x.u===a),gb=G.gear.find(x=>x.u===b);if(!ga||!gb)return;
  const na=K().gname(ga).replace(/ [+-]\d+$/,''),nb=K().gname(gb).replace(/ [+-]\d+$/,'');
  prepQ(`Mix the ${na} ___ the ${nb}.`,'with',['on','in','under','at','from'],'🏺 どれが 入る？',ok=>{if(!D())return;
    if(!ok){sf('wrong');log('うまく まざらなかった… 「〜と まぜる」は <b>with</b> だよ');return K().upd()}
    const va=K().gdef(ga).v,vb=K().gdef(gb).v,base=va>=vb?ga:gb,other=base===ga?gb:ga;
    base.p=Math.max(0,ga.p||0)+Math.max(0,gb.p||0)+1;const unc=window.DGP?DGP.mix(base,other):0;if(unc)setTimeout(()=>log('✨ まぜたら のろいも とけた！'),200);G.gear=G.gear.filter(x=>x!==other);['w','s'].forEach(k=>{if(G.eq[k]===other.u)G.eq[k]=base.u});pot.n--;if(pot.n<=0)takeOut(pot);K().save();
    try{SFX.fanfare(1)}catch(e){sf('correct')}log(`🏺 まぜた！ ✨ <b>${esc(K().gname(base))}</b> が できた（Mix … <b>with</b> …）`);tell('mix');done()})}

/* ---------------------------------------------------------------- 🎒 バッグの 画面 */
const C=()=>CG;
function bagHtml(){if(!D())return '';const L=inv();
  return `<p class="dglbl">🎒 もちもの <small>${L.length}/${CAP}</small></p>${L.length?`<div class="dgiv">${L.map(it=>`<button class="dgiv1 ${D().ring===it.u?'on':''}" data-iv="${it.u}">${label(it)}${D().ring===it.u?' <i>そうび</i>':''}<small>${esc(jaOf(it))}</small>${descOf(it)}</button>`).join('')}</div>`:'<p class="note">まだ なにも ない。 階に おちている 物の 上を 歩くと 拾うよ</p>'}<div id="dgiact"></div>`}
function bagBind(o){o.querySelectorAll('[data-iv]').forEach(b=>b.onclick=()=>{const it=inv().find(x=>x.u===b.dataset.iv);if(it)act(o,it)})}
function act(o,it){const box=o.querySelector('#dgiact');if(!box)return;sf('pop');
  const B=[];const verb={herb:'🍴 食べる',food:'🍴 食べる',scroll:'📖 読む',staff:'🪄 ふる',arrow:'🏹 うつ',ring:D().ring===it.u?'はずす':'💍 つける'}[it.c];
  if(verb)B.push([verb,()=>use(it)]);
  if(it.c==='pot'&&it.id==='keep'){B.push(['⬇️ 入れる',()=>pickFor(o,box,'入れる 物は？',inv().filter(x=>x.c!=='pot'),x=>{C().closeOv();potPut(it,x)})]);if(it.in.length)B.push(['⬆️ とりだす',()=>pickFor(o,box,'とりだす 物は？',it.in,x=>{C().closeOv();potOut(it,x)})])}
  if(it.c==='pot'&&it.id==='mix')B.push(['🔀 まぜる',()=>mixPick(o,box,it)]);
  if(window.DGP&&onMap()){B.push(['🤾 なげる',()=>DGP.throwIt(it),'sub']);B.push(['⬇️ おく',()=>DGP.drop(it),'sub'])}
  B.push(['🗑️ すてる',()=>{takeOut(it);C().closeOv();log(`${label(it)} を すてた`);K().upd()},'sub']);
  box.innerHTML=`<div class="dgiact"><b>${label(it)}</b>${it.c==='pot'&&it.in&&it.in.length?`<p><small>中: ${it.in.map(label).join('、 ')}</small></p>`:''}<div class="row">${B.map((b,i)=>`<button data-ia="${i}" class="${b[2]||''}">${b[0]}</button>`).join('')}</div></div>`;
  box.querySelectorAll('[data-ia]').forEach(e=>e.onclick=()=>B[+e.dataset.ia][1]());box.scrollIntoView({block:'nearest'})}
function pickFor(o,box,t,L,cb){if(!L.length){HE.toast('えらべる 物が ないよ');return}
  box.innerHTML=`<div class="dgiact"><b>${t}</b><div class="dgiv">${L.map((x,i)=>`<button class="dgiv1" data-pk="${i}">${label(x)}</button>`).join('')}</div></div>`;box.querySelectorAll('[data-pk]').forEach(e=>e.onclick=()=>cb(L[+e.dataset.pk]))}
function mixPick(o,box,pot){const G=K().GR();const sel=[];
  const draw=()=>{const L=G.gear.filter(g=>!sel.length||g.k===G.gear.find(x=>x.u===sel[0]).k);
    box.innerHTML=`<div class="dgiact"><b>${sel.length?'もう 1つ えらんで（同じ しゅるい）':'まぜる そうびを 2つ えらんで'}</b><div class="dgiv">${L.map(g=>`<button class="dgiv1 ${sel.includes(g.u)?'on':''}" data-gx="${g.u}">${g.k==='w'?'🗡️':'🛡️'} ${esc(K().gname(g))}</button>`).join('')||'<p class="note">そうびが ないよ</p>'}</div></div>`;
    box.querySelectorAll('[data-gx]').forEach(e=>e.onclick=()=>{const u=e.dataset.gx;if(sel.includes(u))return;sel.push(u);if(sel.length===2){C().closeOv();potMix(pot,sel[0],sel[1])}else draw()})};
  if(G.gear.length<2){HE.toast('そうびが 2つ いるよ');return}draw()}

/* ---------------------------------------------------------------- 🐹 モグラの お店（How much?） */
const priceOf=it=>{const b={herb:40,scroll:60,food:30,staff:150,ring:280,pot:120,arrow:6}[it.c]*(it.c==='arrow'?it.n:1),f=D().floor;return Math.max(10,Math.round(b*(1+f/25)/10)*10)};
const numX=p=>shuf([p+10,Math.max(10,p-10),p*10,p<100?p+100:p+100,Number(String(p).split('').reverse().join(''))||p+20].filter(x=>x!==p)).slice(0,3);
function shop(back){const d=D(),M=d.map||d;tell('shop');if(M.shopX){log('🐹 "Go away, thief!" （でていけ、 どろぼう！） … お店に 入れない');return back()}M.shopG=M.shopG||[0,1,2,3].map(()=>make(rollKind(),d.floor));
  const o=C().ov(`<div class="dgev dgst dgshop"><div class="dgstage"><span class="dgact dga-pop">🐹</span></div><b class="dgtt">モグラの お店</b>
    <p class="en">"Welcome! Buy or sell?"</p><p class="dghint">いらっしゃい！ 買う？ 売る？ ・ 🪙 この 回の コイン <b>${d.got.coins}</b></p>
    <div id="dgsh"></div><div class="row"><button id="dgshB">🛒 買う</button><button id="dgshS">💰 売る</button><button id="dgshX" class="sub">またね</button></div></div>`,'dgov');o.dataset.stay=1;
  const sh=o.querySelector('#dgsh'),end=()=>{C().closeOv();K().mapTop();back()};
  try{HE.say('es','Welcome! Buy or sell?')}catch(e){}
  o.querySelector('#dgshX').onclick=()=>{sf('step');try{HE.say('es','See you!')}catch(e){}end()};
  const ask=(it,p,line,cb)=>{const ch=shuf([p,...numX(p)]);sh.innerHTML=`<div class="dgiact"><b>${label(it)}</b><p class="en">"${esc(line)}"</p><p class="dghint">いくら？</p><div class="row dgnum">${ch.map(x=>`<button data-n="${x}">🪙 ${x}</button>`).join('')}</div></div>`;
    try{HE.say('es',line)}catch(e){}sh.querySelectorAll('[data-n]').forEach(b=>b.onclick=()=>cb(+b.dataset.n===p,b));
    /* 12/5 🤫 だまって もっていく（買う ときだけ） */
    if(/^It's/.test(line)&&window.DGP&&!M.shopX){const x=document.createElement('button');x.className='sub dgsteal';x.textContent='🤫 だまって もっていく';x.onclick=()=>cb('steal',x);sh.querySelector('.dgiact').appendChild(x)}};
  o.querySelector('#dgshB').onclick=()=>{sf('pop');const L=M.shopG;if(!L.length){sh.innerHTML='<p>"Sorry, sold out!"（うりきれ）</p>';return}
    sh.innerHTML=`<div class="dgiv">${L.map((it,i)=>`<button class="dgiv1" data-g="${i}">${label(it)}</button>`).join('')}</div><p class="note">タップで 値段を 聞く（How much is it?）</p>`;
    sh.querySelectorAll('[data-g]').forEach(b=>b.onclick=()=>{const it=L[+b.dataset.g],p=priceOf(it);
      ask(it,p,`It's ${numEn(p)} coins.`,(ok,btn)=>{if(ok==='steal')return window.DGP&&DGP.shoplift(it,L,back);if(!ok){sf('wrong');btn.classList.add('ng');sh.querySelector('.dghint').innerHTML=`"${esc(numEn(p))}" は 🪙${p} だよ。 もう いちど どうぞ`;return}
        if(d.got.coins<p){sf('wrong');sh.querySelector('.dghint').textContent='"Not enough coins!"（コインが たりない）';return}
        if(inv().length>=CAP){sh.querySelector('.dghint').textContent='もちものが いっぱい';return}
        d.got.coins-=p;L.splice(L.indexOf(it),1);inv().push(it);sf('coin');try{HE.say('es','Thank you!')}catch(e){}log(`🐹 ${label(it)} を 🪙${p}で 買った`);
        o.querySelector('.dghint').innerHTML=`"Thank you!" ・ 🪙 この 回の コイン <b>${d.got.coins}</b>`;sh.innerHTML=''})})};
  o.querySelector('#dgshS').onclick=()=>{sf('pop');const L=inv();if(!L.length){sh.innerHTML='<p class="note">売る 物が ないよ</p>';return}
    sh.innerHTML=`<div class="dgiv">${L.map((it,i)=>`<button class="dgiv1" data-s="${i}">${label(it)}</button>`).join('')}</div>`;
    sh.querySelectorAll('[data-s]').forEach(b=>b.onclick=()=>{const it=L[+b.dataset.s],p=Math.max(10,Math.round(priceOf(it)/20)*10);
      ask(it,p,`I'll pay ${numEn(p)} coins for it.`,(ok,btn)=>{if(!ok){sf('wrong');btn.classList.add('ng');sh.querySelector('.dghint').innerHTML=`"${esc(numEn(p))}" は 🪙${p} だよ`;return}
        takeOut(it);d.got.coins+=p;sf('coin');log(`🐹 ${label(it)} を 🪙${p}で 売った`);o.querySelector('.dghint').innerHTML=`"Thanks!" ・ 🪙 この 回の コイン <b>${d.got.coins}</b>`;sh.innerHTML=''})})}}

/* ---------------------------------------------------------------- ⚠️ わな ＝ 命令文 */
const CMD={'落石':['Step back!','うしろに さがれ！'],'くずれる 床':['Jump!','とべ！'],'コウモリの むれ':['Get down!','ふせろ！'],'ねむり ガス':['Hold your breath!','いきを とめろ！'],
 'まよいの 道':['Stop!','とまれ！'],'あなの わな':['Watch your step!','足もとに 気をつけろ！'],'へび':["Don't move!",'うごくな！'],'あつい 蒸気':['Run!','はしれ！']};
const CMD_X=['すわれ！','右を 見ろ！','手を あげろ！','ねむれ！','こっちへ 来い！','しずかに！'];
function trapCmd(T,cb){const c=CMD[T.n];if(!c||!onMap())return cb(false);
  quiz(c[0],c[1],[...Object.values(CMD).map(x=>x[1]),...CMD_X],'⚠️ わな！ 命令を 聞いて',ok=>{if(!D())return;tell('trapcmd');
    if(ok){sf('correct');log(`"${esc(c[0])}" … さっと うごいて ${esc(T.n)}を よけた！`);return cb(true)}
    log(`"${esc(c[0])}" ＝ ${esc(c[1])} … まにあわなかった！`);cb(false)})}

/* ---------------------------------------------------------------- 📦 倉庫 と 1回の はじまり・おわり */
const box=()=>{const G=K().DG();G.box=G.box||[];return G.box};
function start(d){d.inv=[];d.know={herb:{},scroll:{},staff:{},ring:{}};d.hc=null;d.str=0;d.ring=null;
  const B=box(),take=B.filter(x=>x.take).slice(0,CAP);take.forEach(x=>{delete x.take;d.inv.push(x);if(d.know[x.c])d.know[x.c][x.id]=1});
  K().DG().box=B.filter(x=>!take.includes(x));K().save();
  if(take.length)setTimeout(()=>HE.toast(`📦 倉庫から ${take.length}こ もってきた`,2200),600)}
function store(d){const L=d.inv||[];if(!L.length)return;const B=box();let lost=0;L.forEach(x=>{delete x.take;if(B.length<BOXCAP)B.push(x);else lost++});d.inv=[];d.ring=null;K().save();
  setTimeout(()=>HE.toast(`📦 もちもの ${L.length-lost}こ を 倉庫に しまった${lost?`（いっぱいで ${lost}こ 入らなかった）`:''}`,2600),900)}
function loseHalf(){const L=inv();const n=Math.ceil(L.length/2);shuf(L).slice(0,n).forEach(takeOut);return n}
function loseAll(){const L=inv(),n=L.length;D().inv=[];D().ring=null;return n}
const bx=it=>`${icoOf(it)} ${esc(enOf(it))}${cnt(it)}`;
const boxBtn=()=>`<button id="dgbox" class="sub dgboxb">📦 倉庫 <small>${box().length}こ ・ もっていく ${box().filter(x=>x.take).length}</small></button>`;
function boxBind(back){const b=document.getElementById('dgbox');if(!b)return;b.onclick=()=>{sf('open');const B=box();
  const draw=()=>{const n=B.filter(x=>x.take).length;o.querySelector('.dgbxl').innerHTML=B.length?B.map((it,i)=>`<button class="dgiv1 ${it.take?'on':''}" data-bx="${i}">${bx(it)}<small>${esc(jaOfK(it))}</small>${descOf(it)}${it.take?' <i>もっていく</i>':''}</button>`).join(''):'<p class="note">まだ 空っぽ。 鉱山から 帰ると もちものが ここに 入るよ</p>';
    o.querySelector('.dgbxn').textContent=`もっていく ${n}/${CAP}`;o.querySelectorAll('[data-bx]').forEach(e=>e.onclick=()=>{const it=B[+e.dataset.bx];if(!it.take&&B.filter(x=>x.take).length>=CAP){HE.toast(`もっていけるのは ${CAP}こ まで`);return}it.take=!it.take;sf('tap');K().save();draw()})};
  const gdraw=()=>{const G=K().GR(),el=o.querySelector('.dgbxg');el.innerHTML=G.gear.length?G.gear.map(g=>{const on=G.eq[g.k]===g.u,d=K().gdef(g);return d?`<button class="dgiv1 ${on?'on':''}" data-bg="${g.u}">${g.k==='w'?'🗡️':'🛡️'} ${esc(K().gname(g))}<small>${esc(d.ja)} ・ ${g.k==='w'?'こうげき':'まもり'} ${d.v+(g.p||0)}${g.coat?' ・ さびない':''}</small><span class="dgides">${d.w.map(([e,j])=>`${esc(e)}＝${esc(j)}`).join(' ・ ')}</span><span class="dgiuse">${g.k==='w'?'🗡️ つけると こうげきが 上がる（強いほど 問題も むずかしく）':'🛡️ つけると うける ダメージが へる'}</span>${on?' <i>そうびして もっていく</i>':''}</button>`:''}).join(''):'<p class="note">そうびは まだ ない</p>';
    el.querySelectorAll('[data-bg]').forEach(e=>e.onclick=()=>{const G=K().GR(),g=G.gear.find(x=>x.u===e.dataset.bg);G.eq[g.k]=G.eq[g.k]===g.u?null:g.u;K().save();sf('tap');gdraw()})};
  const o=C().ov(`<div class="dgbagov"><b>📦 倉庫</b><p class="note">もちかえった 物が ここに たまる（${BOXCAP}こ まで）。 タップで 「もっていく」に すると つぎの 鉱山で もちものに 入る</p><p class="dglbl">⚔️ そうび（つけた 物だけ もっていく）</p><div class="dgiv dgbxg"></div><p class="dglbl dgbxn"></p><div class="dgiv dgbxl"></div><p class="note">⚠️ たおれると、 もっていった 物と 拾った 物は ぜんぶ なくなる。 倉庫に のこした 物は 安全</p><button class="sub" id="dgbxx">とじる</button></div>`,'dgov');
  o.querySelector('#dgbxx').onclick=()=>{sf('back');C().closeOv();back()};tell('box');draw();gdraw()}}
/* 倉庫の 中は 正体が わかっている（もちかえった 物） */
/* 12/5 ユーザー「アイテムの 説明が ほしい」: 使い方の ひとこと */
const USE={herb:'🍴 食べて つかう',food:'🍴 食べて つかう（食べる まえに 1問 正解で おなか +10）',scroll:'📖 読んで つかう（英文の いみを 正しく えらぶと 効く）',staff:'🪄 ふって つかう（いちばん 近い モンスターへ）',ring:'💍 つけて いる あいだ 効く（1つだけ）',pot:'🏺 物を 入れる・まぜる（前置詞 in / out of / with）',arrow:'🏹 うって つかう（いちばん 近い モンスターへ）'};
const descOf=it=>`<span class="dgides">${esc(sOf(it))}</span><span class="dgiuse">${USE[it.c]||''}</span>`;
function jaOfK(it){switch(it.c){case 'herb':return HERBS[it.id].ja;case 'scroll':return SCROLLS[it.id].n;case 'staff':return STAFFS[it.id].n;case 'ring':return RINGS[it.id].n;case 'pot':return POTS[it.id].ja;case 'arrow':return '矢';case 'food':return FOODS[it.id].ja}return ''}

/* ---------------------------------------------------------------- ミナ先生の ひとこと */
try{Object.assign(MINA_LINES,{
 dg_herb:[['point','草の 名前は 色の 英語！ red は 赤、 blue は 青、 purple は むらさき。 色が わかれば 正体が わかるよ（色と 正体は 毎回 かわるの）'],['smile','Yellow Herb… yellow は 黄色。 色の 英語、 いくつ 言えるかな？']],
 dg_scroll:[['point','巻物は 英文が 書いてあるの。 読むときに いみを えらんで、 正しく 読めたら 力が でるよ。 読みまちがえると けむりに なっちゃう'],['think','Make my sword stronger. … stronger は 「もっと 強い」。 巻物は 命令文や おねがいの 文が 多いよ']],
 dg_staff:[['point','杖の 名前は 動詞！ sleep（ねむる）・push（おす）・burn（もやす）… 動詞の いみが わかれば どんな 杖か わかるよ'],['smile','杖は いちばん 近い モンスターに むけて ふるよ。 回数が あるから 大事に つかってね']],
 dg_staffUse:[['happy','杖、 つかえたね！ 動詞は 「うごき」の ことば。 Sleep! なら 「ねむれ！」 だね']],
 dg_ring:[['point','腕輪の 名前は 形容詞（ようすの ことば）。 strong は 強い、 quiet は しずかな、 lucky は 運の いい。 hungry は… おなかが すいた！ 気をつけてね'],['smile','腕輪は 1つだけ つけられるよ。 形容詞が わかれば つける まえに 正体が わかるね']],
 dg_pot:[['point','壺は 前置詞の 練習！ 「入れる」は Put it in the pot.、 「とりだす」は Take it out of the pot.。 in と out of、 セットで おぼえよう'],['smile','Mixing Pot は Mix A with B.（A と B を まぜる）。 with は 「〜と いっしょに」 だよ']],
 dg_mix:[['wow','そうびを まぜたね！ with は 「〜と」。 coffee with milk（ミルク入りの コーヒー）も 同じ with だよ']],
 dg_food:[['smile','食べ物も 英語の 名前だよ。 食べる まえに 「これは なに？」に 正解すると おなか ボーナス！'],['point','Rice Ball は おにぎり。 ball は ボール、 まるい ものの ことだね']],
 dg_arrow:[['point','矢は いちばん 近い モンスターに むけて うつよ。 seven arrows は 矢 7本。 2本 いじょうは arrows（s が つく）']],
 dg_house:[['wow','モンスターハウス！ 部屋じゅうに モンスター… 通路に もどって 1ぴきずつ 戦うのが コツだよ。 巻物や 杖も つかってみて'],['think','monster house… house は 家。 モンスターの 家に 入っちゃったね！']],
 dg_shop:[['point','モグラの お店は 値段が 英語だよ。 one hundred twenty は 120。 hundred が 100 だね'],['smile','How much is it?（いくら？） → It\'s 〜 coins.。 お店で いちばん よく つかう 英語だよ']],
 dg_trapcmd:[['point','わなの ときは 命令が 聞こえるよ。 Jump! は 「とべ！」、 Duck! は 「しゃがめ！」。 動詞から はじまる 文が 命令文なの'],['smile','Don\'t move! は 「うごくな！」。 Don\'t ＋ 動詞 で 「〜するな」 だよ']],
 dg_box:[['smile','倉庫には もちかえった 物が たまるよ。 「もっていく」に すると 次の 鉱山で つかえるの。 いい 杖や 腕輪を ためておこう']]})}catch(e){}

window.DGI={TILES:['pick','shop','fmap'],floor,after,walked,tile,trapCmd,start,store,loseHalf,loseAll,bagHtml,bagBind,boxBtn,boxBind,
  quiet:()=>ringOn('quiet'),atkB:()=>{const d=D();return (d&&d.str||0)+(ringOn('strong')?3:0)},defB:()=>ringOn('hard')?3:0,coinK:()=>ringOn('lucky')?1.5:1,
  askName:(en,ja,pool,cb)=>quiz(en,ja,pool,'🍽️ これは なに？',cb),rollKind,ico:icoOf,n:()=>D()&&D().inv?D().inv.length:0,shop,give:c=>{if(!D()||inv().length>=CAP)return null;const it=make(c||rollKind(),D().floor);inv().push(it);sf('pickup');return label(it)},_make:make,numEn,
  _i:{inv,label,quiz,takeOut,aim,dmg,done,icoOf,know,onMap},
  /* 12/5 カードショップの ⛏️鉱山たな（game/shop-mine.js）: 鉱山の 外でも 名前・説明・もとの 値段 */
  meta:it=>({ico:icoOf(it),en:enOf(it),ja:jaOfK(it),s:sOf(it),use:USE[it.c]||'',kind:KIND_JA[it.c]||''}),
  val:it=>({herb:40,scroll:60,food:30,staff:150,ring:280,pot:120,arrow:6}[it.c]||30)*(it.c==='arrow'?(it.n||1):1)};
})();
