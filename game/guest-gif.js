/* お客さんの 絵（12/31 から Claude が 描いた 立ち絵 assets/guest/<id>/stand.png。 前は GIF の 動き）
   - assets/guest/index.json の name が GUESTS の n と 同じ 人だけ、 この 絵で 描く（通りすがりの お客は 前の まま）
   - 歩き（walk）が そろった 人だけ 使う（立ち姿の まま すべらない ように）
   - 動き: stand（ときどき blink）・walk（右向きで 作る。 左へは 反転）・happy・act（その人だけの 動き。 立っている 間 9びょうに 1回くらい 頭から 1回 流す）。 ほかの ポーズ（look・think・case）は stand
   - localStorage hoshi_guestGif = 'off' で 前の ドット絵 */
(()=>{const BASE='assets/guest/';let IDX=null,t0=0,fail=false;const LK={};
/* 12/31 お客さんも ミオに 合わせて Claude が 描いた 立ち絵 1まいに（tools/mio_claude/mio-still.js の GUESTS）。
   歩く ときは 立ち絵の まま 小さく はずむ。 名前の ない 通りすがりの 人も POOL（index.json の pool:1）から 1人 えらんで 同じ 絵柄に */
function off(){try{return localStorage.getItem('hoshi_guestGif')==='off'}catch(e){return false}}
function start(){if(IDX||t0)return;t0=Date.now();fetch(BASE+'index.json').then(r=>{if(!r.ok)throw 0;return r.json()}).then(j=>{IDX=j}).catch(()=>{fail=true})}
function idOf(G){if(!IDX||!G)return null;if(G.px)return IDX.looks[G.px]?G.px:null;if(G.anon)return null;for(const k in IDX.looks){const L=IDX.looks[k];if(!L.pool&&L.name===G.n&&(L.motions||[]).includes('stand'))return k}return null}
function loadM(id,k){const o=(LK[id]=LK[id]||{})[k]={ok:0};
  fetch(BASE+id+'/'+k+'.json').then(r=>{if(!r.ok)throw 0;return r.json()}).then(m=>{o.m=m;const im=new Image();im.onload=()=>{o.im=im;o.ok=1};im.onerror=()=>{o.ok=-1};im.src=BASE+id+'/'+(m.img||k+'.png')}).catch(()=>{o.ok=-1})}
function loadL(id){if(LK[id])return;IDX.looks[id].motions.forEach(k=>loadM(id,k))}
const ok=(M,k)=>M[k]&&M[k].ok===1;
/* 描けたら true（読みこみ中も true で 何も 描かない ＝ ちがう 絵が 一瞬 出ない。 4びょう 待っても だめなら false） */
function draw(c,x,y,G,pose,f,dir){if(off()||fail)return false;start();const id=idOf(G);if(!id)return false;loadL(id);const M=LK[id];
  if(!ok(M,'stand'))return Date.now()-t0<4000;
  const k=pose==='walk'&&ok(M,'walk')?'walk':'stand',o=M[k],m=o.m,i=m.n>1?Math.floor(performance.now()/m.ms)%m.n:0;
  const hop=pose==='walk'&&k==='stand'?-Math.abs(Math.sin(performance.now()/150+x))*1.2:0;
  return put(c,x,y+hop,o,i,dir)}
function put(c,x,y,o,i,dir){const m=o.m;const flip=m.face==='right'&&dir<0;
  const t=c.getTransform(),s=(t.a||1)/4,fx=x+7,fy=y+32;
  const W=m.w*s,H=m.h*s,X=Math.round(t.e+fx*(t.a||1)-(flip?m.w-m.fx:m.fx)*s),Y=Math.round(t.f+fy*(t.d||1)-m.fy*s);
  c.save();c.setTransform(1,0,0,1,0,0);c.imageSmoothingEnabled=true;c.imageSmoothingQuality='high';
  if(flip){c.translate(X+W,Y);c.scale(-1,1);c.drawImage(o.im,i*m.w,0,m.w,m.h,0,0,W,H)}else c.drawImage(o.im,i*m.w,0,m.w,m.h,X,Y,W,H);
  c.restore();return true}
/* 通りすがりの 人: 見た目と 名前・声を POOL から */
if(window.MIOPX&&MIOPX.pickGuest){const pg0=MIOPX.pickGuest;MIOPX.pickGuest=()=>{const r=pg0();start();
  try{if(r&&r.G&&r.G.anon&&IDX&&!off()){const ks=Object.keys(IDX.looks).filter(k=>IDX.looks[k].pool);if(ks.length){const k=ks[(r.G.seed>>>0)%ks.length],L=IDX.looks[k];r.G.px=k;r.G.n=L.name;if(r.G.v&&L.s)r.G.v.s=L.s}}}catch(e){}
  return r}}
window.GGIF={draw,start,has:G=>!!idOf(G)};
})();
/* ミナ先生の ひとこと（お客さんが 新しい 絵に なった） */
(()=>{if(!window.MINA_LINES)return;
Object.assign(MINA_LINES,{x_guestGif:[['smile','漁師の ゲンさん、 黄色い エプロンと 長ぐつ だね。 漁師は fisherman。 「He is a fisherman.」で 「あの人は 漁師さん」'],
  ['think','ゲンさんの エプロンは 水を はじく 防水。 防水は waterproof。 water（水）＋ proof（ふせぐ）で できた ことばだよ'],
  ['think','旅行中の アンナさんの むぎわら帽子は straw hat。 straw は 「わら」。 ジュースの ストローも もとは 同じ ことばなんだ'],
  ['think','学生の ケンくんの かばんは shoulder bag。 shoulder は 「かた」。 かたに かける かばんだから そのままの 名前なんだ'],
  ['smile','ハルさんは あみものが すき。 あむは knit。 k は 読まないで 「ニット」。 ハルさんの カーディガンも ニットだよ'],
  ['smile','サーファーの ジョーさん、 アロハシャツで 来たね。 surf は 「波に のる」。 「Surf\'s up!」は 「いい 波が 来たぞ！」って いう サーファーの ことばだよ'],
  ['smile','画家の ルナさん、 赤い ベレーぼう だね。 ベレーぼうは beret（t は 読まない）。 画家は painter だよ'],
  ['smile','カード集めの タクくん。 カードを 集めるは collect cards、 集める 人は collector。 「What a rare card!」で 「なんて めずらしい カード！」'],
  ['smile','パン屋の メイさん。 パン屋さんは bakery、 パンを 焼く 人は baker。 頭の 白い 布は headscarf だよ'],
  ['smile','郵便屋さんの ポールさん。 郵便屋さんは mail carrier。 「You have a letter.」で 「手紙が 来てますよ」'],
  ['smile','看護師の サラさん。 看護師は nurse。 夜の 仕事あけは 「I worked the night shift.」って 言うよ'],
  ['smile','大工の ダイさん、 こしに 道具ベルトを まいてたね。 道具ベルトは tool belt、 大工は carpenter。 「He builds houses.」で 「家を 建てる」'],
  ['smile','花屋の リリーさん。 花束は bouquet、 花屋は florist。 「This is for you.」で 「これ、 どうぞ」'],
  ['smile','写真家の トムさん、 カメラを さげてたね。 写真家は photographer。 「Let me take a photo.」で 「写真を とらせて」'],
  ['smile','大学生の ユキさん、 首に ヘッドホンを かけてたね。 「I\'m listening to music.」。 listen to 〜 で 「〜を 聞く」。 to を わすれないでね'],
  ['think','お店の 通りすがりの お客さん、 「めがねの お客さん」みたいに 見た目で よぶね。 英語なら 「the man with glasses」。 with で 「〜の ある・〜を もった」だよ']]});
if(window.MINA_SENSE&&MINA_SENSE._rules)MINA_SENSE._rules.push(['x_guestGif',.6,()=>{let h=12;try{h=GH()}catch(e){}if(h<9||h>=21)return null;if(!window.GGIF||typeof GUESTS==='undefined')return null;GGIF.start();return GUESTS.some(g=>GGIF.has(g))?{}:null},()=>window.SHOP&&SHOP.open?['🃏 お店へ',()=>SHOP.open()]:null]);
})();
