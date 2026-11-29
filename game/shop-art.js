/* お店の 中の 絵（Gemini で 作った 背景 assets/shop/inside_day.png、 800x464 ＝ お店の 200x116 マス × 4）
   - 読めたら shop.js が 手描きの 壁・床・たな・テーブル・カウンター・ショーケース・レコードだなの かわりに この 絵を 描く
   - カウンターは ミオの 足を かくすので、 絵の カウンターの ところだけ 切りぬいて ミオの 前に もう一度 描く（SHART.desk）
   - 夕方・夜で 閉店中は 閉店後の 絵（closed：電球の ガーランドと カウンターの スタンドだけ）。 色の 重ね（lights）は しない
   - 営業中の 夜は 夜の 絵（night：天井の 灯りが ついて 明るい）
   - 早朝（浜辺の 時計 5〜8時）は dawn、 夕方（16時半〜 夜に なるまで）は dusk の 絵（色の 重ねは しない）。 まだ 絵が 読めて いなければ 前の まま（閉店後／昼＋色の 重ね）
   - 絵が ある ときは もようがえ（shop-deco.js の back/front）は 出さない（絵柄が あわないので。 もようがえの 絵も これから 作る）
   - localStorage hoshi_shopArt = 'off' で 前の 手描き */
(()=>{const SRC={day:'assets/shop/inside_day.png',closed:'assets/shop/inside_closed.png',night:'assets/shop/inside_night.png',dawn:'assets/shop/inside_dawn.png',dusk:'assets/shop/inside_dusk.png'};const IM={};let t0=0;
function off(){try{return localStorage.getItem('hoshi_shopArt')==='off'}catch(e){return false}}
function load(k){if(IM[k])return;const im=new Image();IM[k]={im,ok:0};im.onload=()=>{IM[k].ok=1};im.onerror=()=>{IM[k].ok=-1};im.src=SRC[k]}
const rd=k=>IM[k]&&IM[k].ok===1?IM[k].im:null;
function pick(t){const k=SRC[t]?t:'day';load(k);return rd(k)||(load('day'),rd('day'))}   // 読みこみ中は 昼の 絵で
window.SHART={
  has(t){load(t);return !!rd(t)},
  ok(t){if(off())return false;if(!t0)t0=Date.now();return !!pick(t)},
  back(c,t){const im=pick(t);if(im)c.drawImage(im,0,0,200,116)},
  /* カウンター（x136〜200・y66〜94 マス）だけ もう一度 */
  desk(c,t){const im=pick(t);if(im)c.drawImage(im,136*4,66*4,64*4,28*4,136,66,64,28)}};
})();
/* ミナ先生の ひとこと（お店が 新しい 絵に なった） */
(()=>{if(!window.MINA_LINES)return;
Object.assign(MINA_LINES,{x_shopArt:[['wow','カードショップの 中、 すっかり 新しく なったね！ たなは shelf、 カウンターは counter、 ガラスケースは showcase。 お店の 中の 英語、 ぜんぶ 言えるかな？'],
  ['smile','お店の 中を 見わたしてみて。 「There is a plant by the shelf.」で 「たなの そばに 植物が ある」。 There is〜 で 「〜が ある」だよ'],
  ['smile','閉店後の お店、 電球が ぽつぽつ ともって しずかだね。 「The shop is closed for the night.」で 「お店は 今夜は もう おしまい」。 closed は 「しまっている」'],
  ['happy','ドアの 外に 海が 見えるね。 「You can see the sea from the door.」で 「ドアから 海が 見える」。 You can see〜 は 景色の 説明に べんり']]});
if(window.MINA_SENSE&&MINA_SENSE._rules)MINA_SENSE._rules.push(['x_shopArt',.7,()=>{let h=12;try{h=GH()}catch(e){}if(h<9||h>=21)return null;return window.SHART&&SHART.ok('day')?{}:null},()=>window.SHOP&&SHOP.open?['🃏 お店へ',()=>SHOP.open()]:null]);
})();
