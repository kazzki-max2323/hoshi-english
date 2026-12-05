/* ⛏️ 鉱山の 地図の 絵（12/5 ユーザー「GEMINIを 使って 鉱山の 見た目・アニメを トルネコ風に」）
   Gemini で 作った 絵を 読みこんで dungeon-map.js が 使う。 ない 絵は いままでの 色・絵文字の まま。
   - タイル: assets/mine/tiles/z<ゾーン1〜7>.png … 64px の タイルを 横に ならべた 1まい
       0〜5 床 / 6〜8 かべの 正面（6 岩・7 ランタン・8 支柱） / 9 かべの 上 / 10 階段
     ゾーンの 絵が ないときは z1 を 使う
   - モンスター: assets/mine/mon/<英語名（空白は _）>.png … 1ぴき・足もとが 下はし・まわりは とうめい
   - 主人公: assets/mine/hero/<down|up|side>.png＋.json（{n,w,h,fx,fy}、横に n コマ。side は 右向き）
   - hoshi_mineArt=off で ぜんぶ 前の 絵 */
(()=>{
const off=()=>{try{return localStorage.getItem('hoshi_mineArt')==='off'}catch(e){return false}};
const C={};
function img(k,src){if(off())return null;let o=C[k];if(!o){o=C[k]={ok:0,im:new Image()};o.im.onload=()=>{o.ok=1;window.DMAP&&DMAP.draw&&DMAP.draw()};o.im.onerror=()=>{o.ok=-1};o.im.src=src}return o.ok===1?o.im:(o.ok===-1?false:null)}
const J={};
function json(k,src){let o=J[k];if(!o){o=J[k]={ok:0,j:null};fetch(src).then(r=>r.ok?r.json():null).then(j=>{o.j=j;o.ok=j?1:-1;window.DMAP&&DMAP.draw&&DMAP.draw()}).catch(()=>{o.ok=-1})}return o.j}
const TS=64;
/* ゾーンの タイル（なければ z1） */
function tiles(zi){const a=img('z'+zi,'assets/mine/tiles/z'+(zi+1)+'.png');if(a)return a;if(a===false&&zi)return img('z0','assets/mine/tiles/z1.png')||null;return null}
const monKey=en=>String(en||'').toLowerCase().replace(/[^a-z0-9]+/g,'_');
function mon(en){if(!en)return null;const k=monKey(en);return img('m_'+k,'assets/mine/mon/'+k+'.png')||null}
function hero(dir){const im=img('h_'+dir,'assets/mine/hero/'+dir+'.png'),j=json('h_'+dir,'assets/mine/hero/'+dir+'.json');return im&&j?{im,j}:null}
/* 床の 物（絵文字 → assets/mine/item/<名前>.png） */
const ITEM={'💎':'gem','📦':'chest','🪨':'ore','🎁':'present','📜':'mapsign','🌿':'herb','📃':'scroll','🪄':'staff','💍':'ring','🏺':'pot','🏹':'arrow','🍙':'riceball','🍞':'bread','🍖':'meat','🗡️':'sword','⚠️':'trap',
  '🥖':'bigbread','🍎':'apple','🍌':'banana','🧀':'cheese','🐹':'merchant','🪧':'sign','⛲':'spring','✨':'vein','🗿':'golem','🦴':'fossil','🌀':'warp','🎩':'gamble','🗺️':'mapp','🐈':'cat','🔤':'rune','🧵':'thread'};
function item(ico){const k=ITEM[ico];return k?img('i_'+k,'assets/mine/item/'+k+'.png')||null:null}
window.DTILE={TS,tiles,mon,hero,item,off,ITEM};
})();
