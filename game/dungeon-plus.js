/* ⛏️ 鉱山の しくみ ふやし（12/5 ユーザー「1,3,4,5,6,7 いれて」）
   名前や 見た目は どこかの ゲームを まねない。 どれも 英語に つなげる:
   1 🤾 なげる・⬇️ おく・⏳ 足ぶみ（自分の マスを タップ）
   3 状態: 😵こんらん confused ・ 🟣どく poisoned ・ 🙈目つぶし can't see ・ 🐢どんそく slow ・ ⚡ばいそく fast（英語で 出る）
   4 🧿 のろい: のろわれた そうびは はずせない（It's cursed!）。 Remove the curse. の 巻物・まぜる壺で とける
   5 くせのある モンスター: どろぼう（Stop, thief!）・なかまを よぶ（Help!）・分裂・とおくから うつ・かべを ぬける
   6 🐹 お店で だまって もっていく → "Stop, thief!" 見はりが おいかけてくる
   7 🔖 そうびの 印（英語の 名前）: 武器＝Lucky Hit / Bug Hunter … 盾＝No Poison / No Thief … まぜると 印が ふえる
   dungeon.js・dungeon-items.js・dungeon-map.js から DGP.* を よぶ */
(()=>{
const K=()=>DUNGEON._k,D=()=>K().D(),I=()=>DGI._i,esc=s=>HE.esc(s),R=n=>Math.random()*n|0,pick=a=>a[R(a.length)];
const sf=k=>K().sf(k),log=t=>K().logm(t),tell=k=>K().tell(k);
const mn=m=>`${m.ico}<b>${esc(m.en)}</b>`;

/* ================================================================ 3 状態（D.ef） */
const EF={
 conf:{ico:'😵',en:'You are confused.',ja:'こんらんしている（思った 方へ 歩けない）',end:'You feel better.',t:10},
 poison:{ico:'🟣',en:'You are poisoned.',ja:'どくで ちからが へった（こうげき -1）',t:0},
 blind:{ico:'🙈',en:"You can't see!",ja:'目が 見えない（モンスターが 見えない）',end:'You can see again.',t:12},
 slow:{ico:'🐢',en:'You are slow.',ja:'足が おそい（モンスターが 2回 うごく）',end:'Your legs feel light again.',t:10},
 fast:{ico:'⚡',en:'You are fast!',ja:'足が はやい（モンスターより 2ばい うごける）',end:'You are back to normal speed.',t:16}};
const ef=()=>{const d=D();if(!d)return {};d.ef=d.ef||{};return d.ef};
const has=k=>(ef()[k]||0)>0;
/* 盾の 印で ふせげる 状態 */
const BLOCK={poison:'nopoi',conf:'clear',blind:'clear'};
function give(k,t){const d=D();if(!d)return false;const S=EF[k];if(BLOCK[k]&&sealOn('s',BLOCK[k])){log(`🔖 <b>${esc(SEAL[BLOCK[k]].en)}</b> の 印が ${S.ico} を ふせいだ！`);return false}
  if(k==='poison'){d.str=Math.max(-5,(d.str||0)-1);ef().poison=1}else{if(k==='fast')ef().slow=0;if(k==='slow')ef().fast=0;ef()[k]=Math.max(ef()[k]||0,t||S.t)}
  sf('wrong');log(`${S.ico} <b>"${esc(S.en)}"</b> … ${esc(S.ja)}`);try{HE.say('es',S.en)}catch(e){}tell(k);K().mapTop();try{DMAP.draw()}catch(e){}return true}
function cure(all){const e=ef(),d=D();let c=0;if(e.poison&&d){d.str=Math.max(0,d.str||0);c++}Object.keys(e).forEach(k=>{if(all||k==='poison'){if(e[k])c++;e[k]=0}});K().mapTop();return c}
/* 1ターンごと（モンスターの 番の まえ） */
function turn(){const e=ef();['conf','blind','slow','fast'].forEach(k=>{if(e[k]>0){e[k]--;if(!e[k]){log(`${EF[k].ico} "${esc(EF[k].end)}" もとに もどった`);K().mapTop()}}})}
const icons=()=>{const e=ef();return Object.keys(EF).filter(k=>e[k]>0).map(k=>`<i class="dmef" title="${esc(EF[k].ja)}">${EF[k].ico}</i>`).join('')};

/* ================================================================ 7 印（そうびの とくべつな 力） */
const SEAL={
 lucky:{k:'w',ico:'🍀',en:'Lucky Hit',ja:'会心が 出やすい'},
 bug:{k:'w',ico:'🐛',en:'Bug Hunter',ja:'むし・クモ・サソリに 1.5ばい',re:/rat|bat|worm|snail|spider|scorpion|bug|crab/},
 dragon:{k:'w',ico:'🐉',en:'Dragon Hunter',ja:'トカゲ・竜・火の 精に 1.5ばい',re:/lizard|dragon|fire|snake/},
 ghost:{k:'w',ico:'👻',en:'Ghost Hunter',ja:'おばけ・がいこつ・ゾンビに 1.5ばい',re:/ghost|skeleton|zombie|stone/},
 sea:{k:'w',ico:'🌊',en:'Sea Hunter',ja:'カエル・タコ・イカに 1.5ばい',re:/frog|octopus|squid|crab/},
 drain:{k:'w',ico:'💗',en:'Life Steal',ja:'たおすと HP +4'},
 nopoi:{k:'s',ico:'🧪',en:'No Poison',ja:'どくを ふせぐ'},
 nothief:{k:'s',ico:'🔒',en:'No Thief',ja:'物を ぬすまれない'},
 clear:{k:'s',ico:'👁️',en:'Clear Mind',ja:'こんらん・目つぶしを ふせぐ'},
 heal:{k:'s',ico:'💚',en:'Healing',ja:'歩くと HPが 早く もどる'},
 spike:{k:'s',ico:'🌵',en:'Spikes',ja:'うけた ダメージの 1/3 を かえす'}};
const eqd=k=>{try{const G=K().GR(),u=G.eq[k];return u?G.gear.find(g=>g.u===u):null}catch(e){return null}};
function sealOn(k,id){const g=eqd(k);return !!(g&&g.s&&g.s.includes(id))}
const sealTxt=g=>(g&&g.s&&g.s.length)?g.s.map(id=>SEAL[id]?`<span class="dgseal" title="${esc(SEAL[id].ja)}">${SEAL[id].ico}${esc(SEAL[id].en)}</span>`:'').join(''):'';
const sealDesc=g=>(g&&g.s&&g.s.length)?g.s.map(id=>SEAL[id]?`${SEAL[id].ico} <b>${esc(SEAL[id].en)}</b>＝${esc(SEAL[id].ja)}`:'').join('<br>'):'';
/* 新しく 出た そうび: 印（15%）・のろい（3階から 12%） */
function rollExtra(g,f){if(f>=2&&Math.random()<.15){const L=Object.keys(SEAL).filter(id=>SEAL[id].k===g.k);g.s=[pick(L)]}
  if(f>=3&&Math.random()<.12){g.c=1;g.p=Math.min(g.p||0,0)-1}return g}
/* まぜる: 印は 合わせて 4つまで・のろいは とける */
function mix(base,other){const s=[...new Set([...(base.s||[]),...(other.s||[])])].slice(0,4);if(s.length)base.s=s;const was=base.c||other.c;delete base.c;delete base.ck;return was}
/* こうげきの 強さ（印） */
function atkMul(m){let k=1;['bug','dragon','ghost','sea'].forEach(id=>{if(sealOn('w',id)&&SEAL[id].re.test(m.en))k*=1.5});return k}
const critP=()=>sealOn('w','lucky')?.25:.08;

/* ================================================================ 4 のろい */
const cursed=g=>!!(g&&g.c);
/* そうびを かえる・はずす ときに よぶ。 false なら できない */
function canChange(k){const g=eqd(k);if(!cursed(g))return true;g.ck=1;try{K().save()}catch(e){}sf('wrong');
  HE.toast(`🧿 "It's cursed!" のろわれていて はずせない！<small>📃 Remove the curse. の 巻物か、 🏺まぜる壺で まぜると とける</small>`,4200);tell('curse');return false}
/* そうびした とき */
function onEquip(g){if(!cursed(g))return;g.ck=1;try{K().save()}catch(e){}setTimeout(()=>{sf('wrong');log(`🧿 <b>"It's cursed!"</b> ${esc(K().gname(g))} は のろわれていた！ もう はずせない…`);tell('curse')},300)}
function uncurse(){const G=K().GR();let c=0;G.gear.forEach(g=>{if(g.c){delete g.c;g.p=Math.max(0,g.p||0);c++}});K().save();return c}
const curseTag=g=>g&&g.c&&g.ck?'<span class="dgcurse">🧿のろい</span>':'';

/* ================================================================ 5 くせのある モンスター */
const TRAIT={rat:'thief',alien:'thief',frog:'call',zombie:'call',bat:'conf',spider:'poison',snake:'poison',scorpion:'poison',snail:'slow',octopus:'blind',squid:'blind',
 'crystal bug':'split','space bug':'split','fire spirit':'shoot',dragon:'shoot',skeleton:'shoot',ghost:'wall','shooting star':'shoot'};
const TRJ={thief:'物を ぬすむ',call:'なかまを よぶ',conf:'こんらんさせる',poison:'どくを もつ',slow:'足を おそくする',blind:'すみで 目つぶし',split:'分裂する',shoot:'とおくから うつ',wall:'かべを ぬける'};
function trait(m,f){const t=TRAIT[m.en];if(t&&f>=2&&Math.random()<.7)m.tr=t;return m}
/* はじめて 見た とき ひとこと（英語の 名前と くせ） */
function seen(m){if(!m.tr||m.trTold)return;m.trTold=1;log(`${mn(m)}（${esc(m.ja)}）… <b>${TRJ[m.tr]}</b> ので 気をつけて`)}
/* ぼうぎょで まちがえた ときの 追加の こうか */
function onHurt(m){const t=m.tr;if(!t||Math.random()>.5)return;if(t==='poison')give('poison');else if(t==='conf')give('conf');else if(t==='blind')give('blind');else if(t==='slow')give('slow')}
/* 🌵 Spikes */
function spike(m,dm){if(!sealOn('s','spike')||dm<3)return;const n=Math.max(1,Math.round(dm/3));m.hp-=n;DMAP.hitMon(m);DMAP.fx(m.x,m.y,'🌵'+n,'#bfe08a');if(m.hp<=0){K().kill(m);DMAP.killMon(m)}}
/* 🐀 どろぼう（12/5 ユーザー「問題って 毎回 一緒？」→ 14こから えらぶ・さいきん 出した 5つは さける） */
const THIEF=[['Stop, thief!','まて、 どろぼう！'],['Give it back!','かえして！'],['Hey! That\'s mine!','ちょっと！ それ わたしの！'],['Hands off!','さわらないで！'],['Drop it!','それを はなして！'],
 ['Don\'t touch my bag!','わたしの かばんに さわらないで！'],['Leave my things alone!','わたしの 物に 手を 出さないで！'],['Not so fast!','そうは いかないよ！'],['Come back here!','もどって きなさい！'],
 ['I saw that!','いまの 見たよ！'],['Put it down!','それを おきなさい！'],['Catch that thief!','あの どろぼうを つかまえて！'],['Don\'t steal!','ぬすまないで！'],['Keep away from my stuff!','わたしの 物に ちかよらないで！']];
const T_ODD=['こんにちは！','おなかが すいた','もっと 早く！','いっしょに 行こう','おやすみなさい','ありがとう！','すごく きれい！','ちょっと まって、 ねむい'];
function thiefQ(){const G=K().DG(),r=G.thf=G.thf||[];let L=THIEF.filter(t=>!r.includes(t[0]));if(!L.length)L=THIEF;const t=pick(L);r.push(t[0]);if(r.length>5)r.shift();
  /* まちがいの 選択肢は ほかの どろぼうの ことば2つ＋ 関係ない ことば */
  const near=THIEF.filter(x=>x!==t).map(x=>x[1]).sort(()=>Math.random()-.5).slice(0,2),odd=[...T_ODD].sort(()=>Math.random()-.5).slice(0,2);return [t[0],t[1],[...near,...odd]]}
function steal(m,done){const d=D();if(!d)return done();const [qe,qj,qw]=thiefQ();
  const L=(d.inv||[]).filter(x=>x.u!==d.ring);
  const go=ok=>{if(!D())return;
    if(ok){sf('correct');log(`"${esc(qe)}" … ${mn(m)}の 手を つかまえた！ ぬすまれなかった`);return done()}
    if(sealOn('s','nothief')){log(`🔒 <b>No Thief</b> の 印で ${mn(m)}は なにも とれなかった`);return done()}
    let what='';if(L.length){const it=pick(L);I().takeOut(it);m.loot=it;what=I().label(it)}else if(d.got.coins>0){const c=Math.min(d.got.coins,10+R(20));d.got.coins-=c;m.lootC=c;what=`🪙${c}`}
    if(!what){log(`${mn(m)}は なにも とれなかった`);return done()}
    sf('wrong');log(`${mn(m)}に ${what} を ぬすまれた！ "${esc(qe)}"（${esc(qj)}） … たおせば とりかえせる`);tell('thief');
    /* べつの 部屋へ にげる */
    const M=d.map,rs=M.rooms.filter(r=>M.rm[M.py][M.px]!==r.i);const r=pick(rs.length?rs:M.rooms);
    for(let t=0;t<40;t++){const x=r.x+R(r.w),y=r.y+R(r.h);if(!DMAP.monAt(x,y)&&!DMAP.thingAt(x,y)&&!(x===M.px&&y===M.py)){m.x=x;m.y=y;m.mv=null;break}}
    m.tr='';m.ico=m.ico;K().mapTop();try{DMAP.draw()}catch(e){}done()};
  I().quiz(qe,qj,qw,'🐀 ぬすもうと している！',r=>go(r===true),{wide:qe.length>14})}
/* たおした とき（とりかえす・Life Steal） */
function onKill(m){const d=D();if(!d)return;
  if(m.loot){d.map.ents.push({k:'thing',x:m.x,y:m.y,t:'pick',ico:I().icoOf(m.loot),it:m.loot,shown:1});log(`${I().label(m.loot)} を とりかえした！ （足もとに おちた）`)}
  if(m.lootC){d.got.coins+=m.lootC;log(`🪙${m.lootC} を とりかえした！`)}
  if(sealOn('w','drain')){K().setPhp(K().php()+4);DMAP.fx(d.map.px,d.map.py,'💗+4','#ffa0c8')}}
const nearFree=(M,x,y)=>{for(const [dx,dy] of [[1,0],[-1,0],[0,1],[0,-1],[1,1],[-1,-1],[1,-1],[-1,1]]){const nx=x+dx,ny=y+dy;if(DMAP.walk(nx,ny)&&!DMAP.monAt(nx,ny)&&!DMAP.thingAt(nx,ny)&&!(nx===M.px&&ny===M.py))return [nx,ny]}return null};
/* 📣 なかまを よぶ */
function call(m){const d=D();if(!d)return;const M=d.map,p=nearFree(M,m.x,m.y);if(!p)return;
  const n=Object.assign(K().mkMon([m.ico,m.en,m.ja],d.floor),{k:'mon',x:p[0],y:p[1],awake:true,told:1,calls:2});n.tr=m.tr==='call'?'':m.tr;M.ents.push(n);
  sf('mTrap');log(`${mn(m)}が "Help!" と さけんだ！ なかまが 来た`);tell('call');try{DMAP.draw()}catch(e){}}
/* 分裂（たたかれて 生きのこると 半分に わかれる） */
function split(m){if(m.tr!=='split'||m.hp<2||(m.gen||0)>=2||Math.random()>.5)return;const d=D(),M=d.map,p=nearFree(M,m.x,m.y);if(!p)return;
  const h=Math.ceil(m.hp/2);m.hp=h;const n=Object.assign(Object.create(null),m,{x:p[0],y:p[1],hp:h,mv:null,hitT:0,atkT:0,gen:(m.gen||0)+1,told:1,loot:null,lootC:0});m.gen=(m.gen||0)+1;
  M.ents.push(Object.assign({},n));log(`${mn(m)}が ふたつに わかれた！ "Split!"`);tell('split');try{DMAP.draw()}catch(e){}}
/* 🏹 とおくから うつ: よけるのは 英語の 命令 */
const SHOTS={'fire spirit':['🔥','Duck!','しゃがめ！'],dragon:['🔥','Duck!','しゃがめ！'],skeleton:['➶','Get down!','ふせろ！'],'shooting star':['✨','Look out!','あぶない！']};
function shot(m,done){const d=D();if(!d)return done();const s=SHOTS[m.en]||['➶','Look out!','あぶない！'];tell('shoot');
  I().quiz(s[1],s[2],['とべ！','うごくな！','はしれ！','とまれ！','すわれ！','こっちへ 来い！'],`${s[0]} ${esc(m.en)}が うってきた！`,r=>{if(!D())return;
    if(r===true){sf('correct');log(`"${esc(s[1])}" … さっと よけた！`);return done()}
    const n=Math.max(1,Math.round(m.atk*.7));log(`${s[0]} ${mn(m)}の こうげきが あたった！ <em class="bad">${n}</em>`);K().hurt(n,'fight');if(!D()||D().fallen)return;done()})}

/* ================================================================ 1 なげる・おく */
function throwIt(it){const d=D();if(!d)return;CG.closeOv();if(!I().onMap()){HE.toast('階の 中で なげよう');return}
  const a=I().aim();I().takeOut(it);sf('tap');tell('throw');
  DMAP.shoot(I().icoOf(it),a.r?a.r.x:d.map.px,a.r?a.r.y:d.map.py,()=>{const m=a.r&&a.r.m;
    if(!m){/* だれにも 当たらない: 前に おちる */const x=a.r?a.r.x:d.map.px,y=a.r?a.r.y:d.map.py;if(!DMAP.thingAt(x,y)&&!(x===d.map.px&&y===d.map.py))d.map.ents.push({k:'thing',x,y,t:'pick',ico:I().icoOf(it),it,shown:1});log(`${I().label(it)} を なげた… "Throw!" だれにも 当たらなかった`);return I().done()}
    hitWith(it,m);I().done()})}
function hitWith(it,m){const d=D(),dmg=I().dmg;
  if(it.c==='herb'){I().know().herb[it.id]=1;const nm=I().label(it);
    switch(it.id){
     case 'heal':case 'big':m.hp=m.max;DMAP.fx(m.x,m.y,'💚','#8f8');log(`${nm} が ${mn(m)}に！ HPが もどってしまった…`);return;
     case 'bitter':case 'fire':dmg(m,8+d.floor,'#ffb060');log(`${nm} が ${mn(m)}に 当たった！`);return;
     case 'conf':m.conf=12;log(`${nm} が 当たって ${mn(m)}は こんらんした！ (confused)`);return;
     case 'blind':m.conf=10;log(`${nm} で ${mn(m)}は 目が 見えなくなって ふらふら！`);return;
     case 'speed':m.fast=20;log(`${nm} で ${mn(m)}が すばやく なった… (fast)`);return;
     case 'sleepy':m.sleep=12;m.awake=true;log(`${nm} で ${mn(m)}は ねむった (asleep)`);return;
     case 'power':m.atk+=2;log(`${nm} で ${mn(m)}が 強く なった…`);return}}
  const n=it.c==='staff'?3:2;dmg(m,n);log(`${I().label(it)} が ${mn(m)}に 当たった！ <em>${n}</em>`)}
function drop(it){const d=D();if(!d)return;CG.closeOv();const M=d.map;if(!I().onMap()){HE.toast('階の 中で おこう');return}
  if(DMAP.thingAt(M.px,M.py)||(M.px===M.sx&&M.py===M.sy)){HE.toast('ここには おけない');return}
  I().takeOut(it);M.ents.push({k:'thing',x:M.px,y:M.py,t:'pick',ico:I().icoOf(it),it,shown:1});sf('step');log(`${I().label(it)} を 足もとに おいた ("Put it down.")`);tell('drop');I().done()}
/* ⏳ 足ぶみ */
let waitN=0;function wait(){waitN++;if(waitN===1||waitN%8===0)log('⏳ その場で 足ぶみ… ("Wait.")');tell('wait')}

/* ================================================================ 6 お店で どろぼう */
function shoplift(it,L,back){const d=D();if(!d)return;const M=d.map;
  L.splice(L.indexOf(it),1);(d.inv=d.inv||[]).push(it);M.shopX=1;CG.closeOv();sf('mTrap');try{HE.say('es','Stop, thief!')}catch(e){}
  log(`🐹 "<b>Stop, thief!</b>" （まて、 どろぼう！） … ${I().label(it)} を もって にげた！ 見はりが 来る！`);tell('shoplift');
  const f=d.floor+6,n=2+(d.floor>=8);for(let i=0;i<n;i++){const p=nearFree(M,M.px+(i?2:-2),M.py)||nearFree(M,M.px,M.py);if(!p)break;
    const g=Object.assign(K().mkMon(['💂','guard','見はり'],f),{k:'mon',x:p[0],y:p[1],awake:true,told:1,guard:1});g.hp=g.max=Math.round(g.hp*1.6);g.atk=Math.round(g.atk*1.3);M.ents.push(g)}
  try{DMAP.draw()}catch(e){}K().mapTop();back()}

/* ================================================================ ミナ先生の ひとこと（はじめての とき 1回） */
try{Object.assign(MINA_LINES,{
 dg_throw:[['point','なげるは throw。 Throw it! で 「なげて！」。 草を なげると モンスターに こうかが 出るよ。 いやしの 草は… なげないでね']],
 dg_drop:[['smile','おくは put down。 Put it down. で 「下に おいて」。 もちものが いっぱいの ときに べんり']],
 dg_wait:[['point','自分の マスを タップすると その場で 足ぶみ（Wait.）。 HPが もどるのを まったり、 モンスターを 近くまで 来させたり できるよ']],
 dg_conf:[['think','confused は 「こんらんした」。 思った 方へ 歩けないの。 しばらく すれば もどるよ']],
 dg_poison:[['point','poisoned は 「どくを うけた」。 ちからが へっちゃった… 毒けし草（cure）で もとに もどるよ']],
 dg_blind:[['think',"can't see は 「見えない」。 となりの モンスターしか 見えないから、 足ぶみして 待つのも 手だよ"]],
 dg_slow:[['point','slow は 「おそい」。 モンスターが 2回 うごくから、 にげるより 戦うほうが いいかも']],
 dg_fast:[['wow','fast は 「はやい」。 モンスターの 2ばい うごけるよ！ 走って にげるのも、 先に たたくのも できるね']],
 dg_curse:[['think',"It's cursed! は 「のろわれている」。 curse は のろい。 Remove the curse.（のろいを とって）の 巻物を さがそう"]],
 dg_uncurse:[['happy','remove は 「とりのぞく」。 Remove the curse. で のろいが とけたね！']],
 dg_thief:[['point','Stop, thief! は 「まて、 どろぼう！」。 Give it back!（かえして）や Hands off!（さわらないで）も 使えるよ。 にげた どろぼうを たおせば とりかえせる']],
 dg_call:[['think','Help! は 「たすけて！」。 なかまを よぶ モンスターは 早めに たおそう']],
 dg_split:[['wow','split は 「わかれる」。 分裂する モンスターは まとめて 強い こうげきで！']],
 dg_shoot:[['point','とおくから うってくる ときは 命令を 聞いて よけて！ Duck! は 「しゃがめ！」。 duck は アヒルと 同じ つづりなの']],
 dg_shoplift:[['think','Stop, thief!… お店の 物を だまって もっていくと 見はりが 来るよ。 thief（どろぼう）・steal（ぬすむ）、 どっちも 大事な ことば']],
 dg_seal:[['smile','そうびの 印は 英語の 名前だよ。 Hunter は 「かりゅうど」、 Lucky Hit は 「運の いい 一撃」。 まぜる壺で 印を ふやせるの']]})}catch(e){}

window.DGP={EF,give,cure,has,turn,icons,SEAL,sealOn,sealTxt,sealDesc,rollExtra,mix,atkMul,critP,cursed,canChange,onEquip,uncurse,curseTag,
  trait,seen,onHurt,spike,steal,onKill,call,split,shot,throwIt,drop,wait,shoplift,
  conf:()=>has('conf'),blind:()=>has('blind'),speed:()=>has('fast')?'fast':has('slow')?'slow':null};
})();
