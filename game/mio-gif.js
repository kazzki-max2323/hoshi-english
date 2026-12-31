/* ミオの 絵（12/31 から Claude が コードで 描いた 絵: tools/mio_claude/ → assets/mio/<服>_<髪>/<動き>.png。 前は GIF から tools/mio_gif/mio_gif.py で 作っていた）
   - assets/mio/index.json に ある 見た目から その日の 1つを えらび、 はじめて ミオを 描く ときに その分だけ 読みこむ
     （sw.js の CORE には 入れない。 読んだ 絵は sw.js が 'hoshienglish-mio' に のこす）
   - 動き: stand（ときどき blink、 3〜15びょうに 1回）・wave・walk（左へ 歩く ときは 左右反転）。 ない 動きは stand で 描く
   - 読みこめなかった ときや GIF の 見た目が ない ときは、 前の ドット絵（MIOPX.draw）の まま
   - night:true の 見た目（パジャマ）は 夜（opt.night: 2階・夜に 下りて くる とき）だけ。 はじめて 夜に 描く ときに 読む
   - localStorage hoshi_mioGif = 'off' で 前の ドット絵、 = '<服>_<髪>' で その 見た目に 固定 */
(()=>{if(!window.MIO||MIO.gif0)return;
const BASE='assets/mio/',prev=MIO.draw;MIO.gif0=prev;
const ALIAS={cheer:'wave',sweep:'stand',doze:'stand',hold:'shy',crouch:'stand',stretch:'stand',spin:'stand',proud:'stand',hat:'stand',heart:'shy',jump:'cheer',skip:'stand',shy:'stand',oops:'stand',happy:'wave'};
let IDX=null,cur=null,curN=null,fail=false,t0=0;const LK={};   // LK[見た目][動き] = {m: json, im: Image, ok}
function pref(){try{return localStorage.getItem('hoshi_mioGif')||''}catch(e){return ''}}
function inSeason(k){const L=IDX&&IDX.looks[k];return !!L&&(!L.mon||L.mon.includes(new Date().getMonth()+1))}
function dayN(){const d=new Date();return d.getFullYear()*400+d.getMonth()*31+d.getDate()}
function has(k,mo){return ((IDX.looks[k]||{}).motions||[]).includes(mo)}
function pickLook(){if(!IDX)return null;const ks=Object.keys(IDX.looks||{}).filter(k=>has(k,'stand')&&!IDX.looks[k].night);if(!ks.length)return null;
  const p=pref();if(p==='off')return null;if(ks.includes(p)&&inSeason(p))return p;   // 👗 えらんだ 服（季節の 服は その 時期だけ）
  /* 日がわり: 歩きも そろった 見た目だけ（立ち姿のまま すべって 歩かない ように）。 rot:false＝ためしの 見た目は 出さない。 still:true＝立ちだけの 見た目も 出す（その日は お店で 歩かない。 MIOGIF.still）。 base（いつもの）は 半分くらいの 日 */
  const mon=new Date().getMonth()+1,dt=new Date().getDate(),inMon=k=>!IDX.looks[k].mon||IDX.looks[k].mon.includes(mon);
  /* mon:[6,7,8,9]＝その月だけ（夏服）。 xmas:true は 12/24・25 は かならず（12/7 長そでの サンタ服） */
  if(mon===12&&(dt===24||dt===25)){const x=ks.find(k=>IDX.looks[k].xmas);if(x)return x}
  /* rate:0.4＝その見た目が 出る 日の わりあい（エプロン姿は よく 出す。 12/1 ユーザー「エプロン姿が よく 出る ように」） */
  {const d0=dayN();for(const k of ks){const r=IDX.looks[k].rate;if(r&&IDX.looks[k].rot!==false&&inMon(k)&&((d0*104729+k.length*17)%100)<r*100)return k}}
  const full=ks.filter(k=>(has(k,'walk')||IDX.looks[k].still)&&IDX.looks[k].rot!==false&&inMon(k)&&!IDX.looks[k].rate),base=IDX.base&&full.includes(IDX.base)?IDX.base:null,oth=full.filter(k=>k!==base),d=dayN();
  if(!full.length)return IDX.base&&ks.includes(IDX.base)?IDX.base:ks[0];
  if(base&&(!oth.length||(d*7919)%10<5))return base;return oth[(d*31)%oth.length]}
/* 夜の 見た目（night:true の パジャマ など）。 2階・夜に 下りて くる とき（opt.night） */
function pickNight(){if(!IDX)return null;const p=pref();if(p&&IDX.looks[p]&&IDX.looks[p].night)return p;
  const ns=Object.keys(IDX.looks||{}).filter(k=>IDX.looks[k].night&&has(k,'stand'));return ns.length?ns[dayN()%ns.length]:null}
function loadMotion(look,k){const o=(LK[look]=LK[look]||{})[k]={ok:0};
  fetch(BASE+look+'/'+k+'.json').then(r=>{if(!r.ok)throw 0;return r.json()}).then(m=>{o.m=m;const im=new Image();
    im.onload=()=>{o.im=im;o.ok=1};im.onerror=()=>{o.ok=-1};im.src=BASE+look+'/'+(m.img||k+'.png')}).catch(()=>{o.ok=-1})}
function loadLook(look){if(!look||LK[look])return;const L=IDX.looks[look];['stand'].concat(L.motions.filter(k=>k!=='stand')).forEach(k=>loadMotion(look,k))}
let idxP=null;
function start(){if(idxP)return idxP;t0=Date.now();
  return idxP=fetch(BASE+'index.json').then(r=>{if(!r.ok)throw 0;return r.json()}).then(j=>{IDX=j;cur=pickLook();curN=pickNight();if(!cur){fail=true;return IDX}loadLook(cur);return IDX}).catch(()=>{fail=true;return null})}
/* 👗 12/5 服を えらぶ（カードショップの 👗服 ボタン）: k＝見た目、 ''＝おまかせ（日がわり）。 hoshi_mioGif に のこす。
   新しい 服の 立ち絵が 読めるまでは 前の 服の まま（とちゅうで 前の ドット絵が 出ない ように） */
let swapT=0;
function set(k){try{k?localStorage.setItem('hoshi_mioGif',k):localStorage.removeItem('hoshi_mioGif')}catch(e){}
  return start().then(()=>{if(!IDX)return;const nx=pickLook();if(!nx||nx===cur)return;loadLook(nx);clearInterval(swapT);const t=Date.now();
    swapT=setInterval(()=>{const M=LK[nx]||{};if(ok(M,'stand')||Date.now()-t>8000||(M.stand&&M.stand.ok===-1)){clearInterval(swapT);if(ok(M,'stand'))cur=nx}},120)})}
/* えらべる 服: 夜の 服（パジャマ）は 2階・夜だけ なので 出さない。 季節の 服は 時期の 外は 🔒（sea＝そのとき 着られるか） */
function choices(){if(!IDX)return [];return Object.keys(IDX.looks).filter(k=>has(k,'stand')&&!IDX.looks[k].night).map(k=>{const L=IDX.looks[k];return {k,name:L.name,mon:L.mon||null,sea:inSeason(k),still:!has(k,'walk')}})}
/* 見た目の 名前・服の ひとこと（MIOPX.look）も GIF の 服に あわせる（index.json の pix ＝ mio-pix.js の 服の id） */
if(window.MIOPX&&MIOPX.look){const lk=MIOPX.look;MIOPX.look=night=>{const id=night&&curN?curN:cur;if(id&&!fail){const L=IDX.looks[id],o=L.pix&&(MIOPX.OUT||[]).concat(MIOPX.SUMMER||[]).find(x=>x.id===L.pix);if(o)return o;
    if(L.en)return Object.assign({},lk(night),{id,n:L.name,en:L.en,ja:L.ja,w:L.w})}return lk(night)}}
const ok=(M,k)=>M[k]&&M[k].ok===1;
const ONCE={oops:1,cheer:1,crouch:1,stretch:1,spin:1,proud:1,hat:1,heart:1,jump:1,skip:1};let ps={k:'',t:0};const BIG={cheer:1,spin:1,stretch:1,oops:1,jump:1,skip:1};let bigT=-1e9;   // つまずく などは 1回だけ（はじめの コマから・さいごの コマで 止まる）
function draw(c,x,y,pose,f,opt){opt=opt||{};start();
  if(fail||pref()==='off')return prev(c,x,y,pose,f,opt);
  let look=cur;if(opt.night&&curN){loadLook(curN);if(ok(LK[curN],'stand'))look=curN}   // パジャマが 読めるまでは ふだんの 服
  const M=LK[look]||{};
  if(!ok(M,'stand')){if(Date.now()-t0>4000)return prev(c,x,y,pose,f,opt);return}   // 読みこみ中は 描かない（ちがう 絵が 一瞬 出ないように）
  const now=performance.now();
  /* calm:true の 見た目（12/7 サンタ服・ユーザー「あんまり 激しく 連続で 動かない ように」）: 大きな 動き（ジャンプ・スキップ・回る・のび）は 50びょうに 1回まで。 それ いがいは おだやかな 動きに */
  if(IDX.looks[look].calm&&BIG[pose]&&ps.k!==pose){if(now-bigT<50000)pose=pose==='cheer'||pose==='jump'?'heart':'stand';else bigT=now}
  let k=ok(M,pose)?pose:ALIAS[pose]&&ok(M,ALIAS[pose])?ALIAS[pose]:'stand';
  /* まばたき: 3びょうごとの くぎりで 4わりだけ（3〜15びょうに 1回、 平均 7〜8びょう）。 立ちの 絵に とじた目の コマは 入れない */
  let bph=0;
  if(k==='stand'&&ok(M,'blink')){const b=M.blink.m,q=now+x*37,sg=Math.floor(q/3000),h=((sg*2654435761)>>>0)%100;bph=q%3000;if(h<40&&bph<b.n*b.ms)k='blink'}
  if(ps.k!==k)ps={k,t:now};
  const o=M[k],m=o.m,i=k==='blink'?Math.min(m.n-1,Math.floor(bph/m.ms)):ONCE[k]?Math.min(m.n-1,Math.floor((now-ps.t)/m.ms)):Math.floor(now/m.ms)%m.n;
  const flip=m.face&&m.face!=='front'&&((m.face==='right'&&opt.dir<0)||(m.face==='left'&&opt.dir>0));
  const t=c.getTransform(),s=(t.a||1)/4,fx=x+7,fy=y+32+(opt.dy||0);   // 絵は 1マス＝4ドット
  const W=m.w*s,H=m.h*s,X=Math.round(t.e+fx*(t.a||1)-(flip?m.w-m.fx:m.fx)*s),Y=Math.round(t.f+fy*(t.d||1)-m.fy*s);
  c.save();c.setTransform(1,0,0,1,0,0);c.imageSmoothingEnabled=s<1;
  if(flip){c.translate(X+W,Y);c.scale(-1,1);c.drawImage(o.im,i*m.w,0,m.w,m.h,0,0,W,H)}else c.drawImage(o.im,i*m.w,0,m.w,m.h,X,Y,W,H);
  c.restore();
  if(pose==='doze'){c.fillStyle='#cfe3ff';c.font='5px monospace';c.fillText(f%2?'z':'Z',x+16,y-12-(f%2)*2)}}
MIO.draw=draw;
window.MIOGIF={start,set,choices,get pick(){const p=pref();return p&&p!=='off'&&IDX&&IDX.looks[p]&&inSeason(p)?p:''},has:mo=>!!(cur&&IDX&&!fail&&pref()!=='off'&&has(cur,mo)),get look(){return cur},get calm(){return !!(cur&&IDX&&!fail&&pref()!=='off'&&IDX.looks[cur].calm)},get still(){return !!(cur&&IDX&&!fail&&pref()!=='off'&&!has(cur,'walk'))},get night(){return curN},get ready(){return !!(cur&&ok(LK[cur]||{},'stand'))},get index(){return IDX}};
})();
/* ミナ先生の ひとこと（お店で 動く ミオを 見た あと） */
(()=>{if(!window.MINA_LINES)return;
Object.assign(MINA_LINES,{
 x_mioMove:[['smile','ミオさん、 お店で 手を ふって くれた？ 手を ふるは 英語で wave。 「She waved at me!」で 「わたしに 手を ふって くれた！」だよ'],
  ['happy','ミオさんが 手を ふって きたら、 「Hi, Mio!」って ふり返そう。 あいさつは 短い ほうが しぜんだよ'],
  ['wink','お店の 中を とことこ 歩く ミオさん、 見た？ 歩くは walk。 「She is walking to the shelf.」で 「たなの 方へ 歩いてる」'],
  ['smile','ミオさん、 ときどき まばたき してるの 気づいた？ まばたきは blink。 「Don\'t blink!」で 「まばたき しないで（見のがさないで）！」'],
  ['wow','ミオさん、 お店で つまずいてた！ つまずくは trip。 「She tripped.」で 「つまずいた」。 そのあと 「Oops!」って 笑ってたでしょ？'],
  ['smile','「Oops!」は 「おっと！」「しまった！」の 軽い ひとこと。 ミオさんみたいに てへっと 笑って 言うと かわいいよ'],
  ['smile','ミオさん、 カウンターで うとうと してた？ うとうとは doze off、 こくりと するのは nod off。 「I dozed off!」で 「うとうと しちゃった！」'],
  ['smile','バンダナの ミオさん、 ほうきで おそうじ してた？ はくは sweep。 「She is sweeping the floor.」で 「床を はいている」。 ほうきは broom だよ'],
  ['wink','夜の お店で パジャマの ミオさんが とことこ 歩いて きた？ 「She came downstairs in her pajamas.」で 「パジャマで 下りて きた」。 下の 階へは downstairs だよ'],
  ['happy','花柄の ワンピースの ミオさん、 ぴょんって はねて よろこんでた？ はねるは hop。 「She hopped with joy.」で 「うれしくて ぴょんと はねた」。 with joy で 「よろこんで」だよ'],
  ['happy','ミオさん、 にぎりこぶしで ぴょんぴょん よろこんでた！ 「Yes!」って 小さく ガッツポーズ するのは fist pump。 「She did a little fist pump.」だよ'],
  ['wink','ミオさん、 ほっぺに 手を あてて てれてた？ 顔が 赤く なるのは blush。 「She blushed.」で 「顔を 赤らめた」。 てれやさんは shy だよ'],
  ['think','手を ふって 「さようなら」は wave goodbye。 「She waved goodbye.」って、 goodbye を うしろに つけるだけ。 かんたんでしょ？']]});
if(window.MINA_SENSE&&MINA_SENSE._rules)MINA_SENSE._rules.push(['x_mioMove',.8,()=>{let h=12;try{h=GH()}catch(e){}if(h<9||h>=21)return null;return window.MIOGIF&&MIOGIF.ready?{}:null},()=>window.SHOP&&SHOP.open?['🃏 ミオに 会いに',()=>SHOP.open()]:null]);
})();
/* 12/1 チェックの エプロン（よく 出る 見た目） の ミナ先生の ひとこと */
if(window.MINA_LINES)Object.assign(MINA_LINES,{
 x_mioApron:[['smile','きょうの ミオさん、 チェックの エプロン だね。 チェックの もようは 英語で checked、 または plaid。 「a checked apron」で 「チェックの エプロン」だよ'],
  ['happy','エプロンを する ことは put on an apron。 「She is wearing an apron.」で 「エプロンを して いる」。 身に つけて いる ようすは wear を 使うんだ'],
  ['think','ミオさんが しゃがんで 下の たなを ととのえて いたね。 しゃがむは crouch down、 または squat down。 「She crouched down to fix the shelf.」で 「たなを 直そうと しゃがんだ」だよ'],
  ['wink','エプロンの ポケットは apron pocket。 「What is in your apron pocket?」って ミオさんに 聞いて みたら？']]});
if(window.MINA_SENSE&&MINA_SENSE._rules)MINA_SENSE._rules.push(['x_mioApron',1.2,()=>{let h=12;try{h=GH()}catch(e){}if(h<9||h>=21)return null;return window.MIOGIF&&MIOGIF.look==='apron_bob'?{}:null},()=>window.SHOP&&SHOP.open?['🃏 ミオに 会いに',()=>SHOP.open()]:null]);
/* 12/1 夏の 浜辺スタイル（水着の 上に Tシャツと パレオ。 6〜9月だけ） の ミナ先生の ひとこと */
if(window.MINA_LINES)Object.assign(MINA_LINES,{
 x_mioSea:[['happy','きょうの ミオさん、 海から もどった ところ みたい。 腰に まく 布は パレオ、 英語では sarong や beach wrap って いうよ'],
  ['smile','水着の 上に はおる 服は cover-up。 「a cover-up」で 「水着の 上に 着る 服」。 夏の 浜辺らしいね'],
  ['wink','のびを する ことは stretch。 「Mio is stretching.」で 「ミオさんが のびを して いる」。 体の ストレッチと 同じ ことばだよ']]});
if(window.MINA_SENSE&&MINA_SENSE._rules)MINA_SENSE._rules.push(['x_mioSea',1.2,()=>{let h=12;try{h=GH()}catch(e){}if(h<9||h>=21)return null;return window.MIOGIF&&MIOGIF.look==='seatee_bob'?{}:null},()=>window.SHOP&&SHOP.open?['🃏 ミオに 会いに',()=>SHOP.open()]:null]);
/* 12/5 👗 服を えらんだ ときの ミナ先生の ひとこと（カードショップの 👗服 ボタン） */
if(window.MINA_LINES)Object.assign(MINA_LINES,{
 x_mioDress:[['smile','ミオさんの 服、 えらんで あげたの？ 服を えらぶは pick an outfit。 「I picked her outfit.」で 「かのじょの 服を えらんだ」だよ'],
  ['happy','服を ほめる ときは 「That looks good on you!」。 on you で 「あなたが 着ると」って いう 気持ち。 ミオさんに 言って みてね'],
  ['wink','着がえるは change、 または get changed。 「I\'ll go get changed.」で 「着がえて くるね」。 ミオさんも きっと そう 言ってたよ'],
  ['think','上から下まで そろえた 服の くみあわせは outfit。 cloth（布）・clothes（服）・outfit（コーデ）、 にてるけど ちがうんだ']]});
if(window.MINA_SENSE&&MINA_SENSE._rules)MINA_SENSE._rules.push(['x_mioDress',1,()=>{let h=12;try{h=GH()}catch(e){}if(h<9||h>=21)return null;return window.MIOGIF&&MIOGIF.pick?{}:null},()=>window.SHOP&&SHOP.open?['🃏 ミオに 会いに',()=>SHOP.open()]:null]);
(window.MINA_REACT_EXT=window.MINA_REACT_EXT||{}).mioDress={act:e=>['x_mioDress',{}],desc:e=>`ミオの 服を えらんだ（${e.ja||''}）`};
/* 12/7 花の ししゅうの エプロン＋ポニーテール（ユーザーが Dreamina で 作った GIF）: くるっと 回る spin・こしに 手を あてる proud も ある */
if(window.MINA_LINES)Object.assign(MINA_LINES,{
 x_mioPony:[['smile','きょうの ミオさん、 ポニーテール だね。 英語でも ponytail。 ポニー（子馬）の しっぽ みたいだから なんだって'],
  ['happy','ミオさんの エプロン、 小さな 花の ししゅうが あるんだよ。 ししゅうは embroidery。 「an apron with embroidered flowers」で 「花の ししゅうの エプロン」'],
  ['wink','ミオさん、 お店で くるっと 回ってた？ くるっと 回るは spin around、 または twirl。 「She twirled in her apron.」で 「エプロンで くるりと 回った」だよ'],
  ['think','こしに 手を あてて 「えっへん」の ポーズは hands on hips。 「She stood with her hands on her hips.」で 「こしに 手を あてて 立った」。 hips と 複数形に なるのが ポイント'],
  ['smile','かたが 出る 服は off-the-shoulder。 「an off-the-shoulder top」で 「肩出しの トップス」。 ハイフンで つないで 1つの ことばに するんだ']]});
if(window.MINA_SENSE&&MINA_SENSE._rules)MINA_SENSE._rules.push(['x_mioPony',1.2,()=>{let h=12;try{h=GH()}catch(e){}if(h<9||h>=21)return null;return window.MIOGIF&&MIOGIF.look==='flowerapron_pony'?{}:null},()=>window.SHOP&&SHOP.open?['🃏 ミオに 会いに',()=>SHOP.open()]:null]);
/* 12/7 長そでの サンタ服（ユーザーが Dreamina で 作った GIF・12月だけ・12/24 25 は かならず・calm＝ゆったり） */
if(window.MINA_LINES)Object.assign(MINA_LINES,{
 x_mioSanta:[['happy','きょうの ミオさん、 サンタの ワンピース だね！ 「You look great in that Santa dress!」で 「サンタの 服、 にあってるね」。 服が にあうは look great in だよ'],
  ['smile','ミオさんの 服、 長そで だったよ。 長そでは long sleeves、 半そでは short sleeves。 「a dress with long sleeves」で 「長そでの ワンピース」'],
  ['wink','ミオさんの むねの 葉っぱと 赤い 実、 見た？ あれは ひいらぎ、 英語で holly。 クリスマスの かざりの 定番 なんだ'],
  ['think','サンタの ぼうしは Santa hat。 「メリークリスマス」は Merry Christmas! だけど、 いろんな 人に 言う ときは Happy holidays! も よく 使うよ'],
  ['smile','ミオさん、 ぼうしを なおしてた？ 「ぼうしを なおす」は fix my hat。 「Is my hat straight?」で 「ぼうし、 まっすぐ？」って 聞けるよ']]});
if(window.MINA_SENSE&&MINA_SENSE._rules)MINA_SENSE._rules.push(['x_mioSanta',1.2,()=>{let h=12;try{h=GH()}catch(e){}if(h<9||h>=21)return null;return window.MIOGIF&&MIOGIF.look==='santacoat_bob'?{}:null},()=>window.SHOP&&SHOP.open?['🃏 ミオに 会いに',()=>SHOP.open()]:null]);
/* 12/31 ミオの 絵と 動きを ぜんぶ 描きなおした（Claude が 描いた 絵）。 ミナ先生の ひとこと */
if(window.MINA_LINES)Object.assign(MINA_LINES,{
 x_mioNew:[['wow','ミオさん、 なんだか ふんいきが 変わった？ 「You look different today!」で 「きょう なんだか ちがうね！」。 ほめる ときに よく 使うよ'],
  ['smile','ミオさん、 お店で くるっと 回ったり、 えっへんって こしに 手を あてたり、 いろんな 動きを するように なったね。 「She moves in many ways.」'],
  ['happy','ミオさん、 しゃがんで 下の たなを なおしたり、 のびを したり。 のびは stretch、 しゃがむは crouch down。 見つけたら 英語で 言って みてね'],
  ['wink','ミオさんが 手で ハートを 作ってたら、 「She made a heart with her hands.」。 make a heart で 「ハートを 作る」だよ']]});
if(window.MINA_SENSE&&MINA_SENSE._rules)MINA_SENSE._rules.push(['x_mioNew',1.3,()=>{let h=12;try{h=GH()}catch(e){}if(h<9||h>=21)return null;if(!(window.MIOGIF&&MIOGIF.ready))return null;const d=new Date();return d<new Date(2027,1,1)?{}:null},()=>window.SHOP&&SHOP.open?['🃏 ミオに 会いに',()=>SHOP.open()]:null]);
