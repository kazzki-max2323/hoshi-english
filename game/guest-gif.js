/* お客さんの GIF の 絵（tools/mio_gif/mio_gif.py --guest で 作った assets/guest/<id>/<動き>.png）
   - assets/guest/index.json の name が GUESTS の n と 同じ 人だけ、 この 絵で 描く（通りすがりの お客は 前の まま）
   - 歩き（walk）が そろった 人だけ 使う（立ち姿の まま すべらない ように）
   - 動き: stand（ときどき blink）・walk（右向きで 作る。 左へは 反転）・happy・act（その人だけの 動き。 立っている 間 9びょうに 1回くらい 頭から 1回 流す）。 ほかの ポーズ（look・think・case）は stand
   - localStorage hoshi_guestGif = 'off' で 前の ドット絵 */
(()=>{const BASE='assets/guest/';let IDX=null,t0=0,fail=false;const LK={};
function off(){try{return localStorage.getItem('hoshi_guestGif')==='off'}catch(e){return false}}
function start(){if(IDX||t0)return;t0=Date.now();fetch(BASE+'index.json').then(r=>{if(!r.ok)throw 0;return r.json()}).then(j=>{IDX=j}).catch(()=>{fail=true})}
function idOf(G){if(!IDX||!G||G.anon)return null;for(const k in IDX.looks){const L=IDX.looks[k];if(L.name===G.n&&(L.motions||[]).includes('walk')&&L.motions.includes('stand'))return k}return null}
function loadM(id,k){const o=(LK[id]=LK[id]||{})[k]={ok:0};
  fetch(BASE+id+'/'+k+'.json').then(r=>{if(!r.ok)throw 0;return r.json()}).then(m=>{o.m=m;const im=new Image();im.onload=()=>{o.im=im;o.ok=1};im.onerror=()=>{o.ok=-1};im.src=BASE+id+'/'+(m.img||k+'.png')}).catch(()=>{o.ok=-1})}
function loadL(id){if(LK[id])return;IDX.looks[id].motions.forEach(k=>loadM(id,k))}
const ok=(M,k)=>M[k]&&M[k].ok===1;
/* 描けたら true（読みこみ中も true で 何も 描かない ＝ ちがう 絵が 一瞬 出ない。 4びょう 待っても だめなら false） */
function draw(c,x,y,G,pose,f,dir){if(off()||fail)return false;start();const id=idOf(G);if(!id)return false;loadL(id);const M=LK[id];
  if(!ok(M,'stand'))return Date.now()-t0<4000;
  let k=pose==='walk'&&ok(M,'walk')?'walk':pose==='happy'&&ok(M,'happy')?'happy':'stand';const now=performance.now();
  if(k==='stand'&&ok(M,'act')){const a=M.act.m,ph=(now+x*97)%9000;if(ph>=9000-a.n*a.ms){const o=M.act,i=Math.min(a.n-1,Math.floor((ph-(9000-a.n*a.ms))/a.ms));return put(c,x,y,o,i,dir)}}
  if(k==='stand'&&ok(M,'blink')){const b=M.blink.m,ph=(now+x*53)%3800;if(ph<b.n*b.ms)k='blink'}
  const o=M[k],m=o.m,i=k==='blink'?Math.min(m.n-1,Math.floor(((now+x*53)%3800)/m.ms)):Math.floor(now/m.ms)%m.n;
  return put(c,x,y,o,i,dir)}
function put(c,x,y,o,i,dir){const m=o.m;const flip=m.face==='right'&&dir<0;
  const t=c.getTransform(),s=(t.a||1)/4,fx=x+7,fy=y+32;
  const W=m.w*s,H=m.h*s,X=Math.round(t.e+fx*(t.a||1)-(flip?m.w-m.fx:m.fx)*s),Y=Math.round(t.f+fy*(t.d||1)-m.fy*s);
  c.save();c.setTransform(1,0,0,1,0,0);c.imageSmoothingEnabled=s<1;
  if(flip){c.translate(X+W,Y);c.scale(-1,1);c.drawImage(o.im,i*m.w,0,m.w,m.h,0,0,W,H)}else c.drawImage(o.im,i*m.w,0,m.w,m.h,X,Y,W,H);
  c.restore();return true}
window.GGIF={draw,start,has:G=>!!idOf(G)};
})();
/* ミナ先生の ひとこと（お客さんが 新しい 絵に なった） */
(()=>{if(!window.MINA_LINES)return;
Object.assign(MINA_LINES,{x_guestGif:[['smile','漁師の ゲンさん、 長ぐつで のしのし 歩いて きたね。 漁師は fisherman。 「He is a fisherman.」で 「あの人は 漁師さん」'],
  ['happy','ゲンさん、 手を あげて よろこんで くれた？ 「He raised his hand.」で 「手を あげた」。 raise は 「上げる」だよ'],
  ['think','ゲンさんの 黄色い エプロンは 水を はじく 防水。 防水は waterproof。 water（水）＋ proof（ふせぐ）で できた ことばだよ'],
  ['smile','旅行中の アンナさん、 カメラを さげて 来たね。 「Can I take a picture?」で 「写真を とっても いい？」。 写真を とるは take a picture だよ'],
  ['think','アンナさんの むぎわら帽子は straw hat。 straw は 「わら」。 ジュースの ストローも もとは 同じ ことばなんだ'],
  ['smile','学生の ケンくん、 ガッツポーズ してたね。 「I passed the test!」で 「テストに 受かった！」。 pass は 「通る・合格する」だよ'],
  ['think','ケンくんの かばんは shoulder bag。 shoulder は 「かた」。 かたに かける かばんだから そのままの 名前なんだ'],
  ['smile','ハルさん、 お店でも あみもの してたね。 あむは knit。 k は 読まないで 「ニット」。 セーターの ニットも この ことばだよ'],
  ['think','ハルさんの 毛糸玉は a ball of yarn。 yarn は 「毛糸・糸」。 「She is knitting a scarf.」で 「マフラーを あんでいる」'],
  ['smile','ゲンさん、 お店でも 網を たぐってたね。 魚の 網は fishing net。 「He is pulling in the net.」で 「網を たぐりよせている」'],
  ['smile','アンナさん、 お店の 写真を とってたね。 「Say cheese!」は 写真を とる ときの 「はい、 チーズ」。 英語でも 同じなんだ'],
  ['think','ケンくん、 お店で 本を 読んでたね。 「He is reading a book.」。 本を ひらくは open a book、 とじるは close a book だよ'],
  ['smile','サーファーの ジョーさん、 アロハシャツで 来たね。 surf は 「波に のる」。 「Surf\'s up!」は 「いい 波が 来たぞ！」って いう サーファーの ことばだよ'],
  ['think','ジョーさん、 おでこに 手を かざして 波を 見てたね。 「He is looking at the waves.」。 wave は 「波」と 「手を ふる」の 両方の 意味が あるんだ'],
  ['smile','画家の ルナさん、 絵筆を 立てて けしきを はかってたね。 絵筆は paintbrush。 「She is a painter.」で 「あの人は 画家」。 paint は 「絵の具で かく」だよ'],
  ['smile','タクくん、 カードを 見て 目を まるくしてたね。 カードを 集めるは collect cards。 集める 人は collector。 「What a rare card!」で 「なんて めずらしい カード！」'],
  ['smile','パン屋の メイさん、 パンの 香りを かいでたね。 「It smells good!」で 「いい におい！」。 パン屋さんは bakery、 パンを 焼く 人は baker だよ'],
  ['smile','郵便屋さんの ポールさん、 手紙を さしだしてたね。 郵便屋さんは mail carrier。 「You have a letter.」で 「手紙が 来てますよ」'],
  ['smile','看護師の サラさん、 大きく のびを してたね。 のびを するは stretch。 夜の 仕事あけは 「I worked the night shift.」。 看護師は nurse だよ'],
  ['smile','大工の ダイさん、 かなづちを くるっと まわしてたね。 かなづちは hammer、 大工は carpenter。 「He builds houses.」で 「家を 建てる」'],
  ['smile','花屋の リリーさん、 黄色い 花を さしだしてたね。 「This is for you.」で 「これ、 どうぞ」。 花束は bouquet、 花屋は florist だよ'],
  ['smile','写真家の トムさん、 指で 四角い わくを 作ってたね。 わくは frame。 写真家は photographer。 「Let me take a photo.」で 「写真を とらせて」'],
  ['smile','大学生の ユキさん、 ヘッドホンで 音楽を 聞いてたね。 「I\'m listening to music.」。 listen to 〜 で 「〜を 聞く」。 to を わすれないでね']]});
if(window.MINA_SENSE&&MINA_SENSE._rules)MINA_SENSE._rules.push(['x_guestGif',.6,()=>{let h=12;try{h=GH()}catch(e){}if(h<9||h>=21)return null;if(!window.GGIF||typeof GUESTS==='undefined')return null;GGIF.start();return GUESTS.some(g=>GGIF.has(g))?{}:null},()=>window.SHOP&&SHOP.open?['🃏 お店へ',()=>SHOP.open()]:null]);
})();
