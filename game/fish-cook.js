/* 🐟 しおかぜ食堂で つった 魚を 料理してもらう（12/6 釣り 第2弾）
   - 食堂の お品書きの 下の「🐟 つった魚を 料理」→ バケツの 魚を えらぶ → マルコさんが 英語で「How would you like it?」→ 料理を えらぶ
   - 料理代は 少し（🪙15〜50）。 たき火で 焼くより 🍙が 多い（×1.5〜2.2）。 はじめての 組み合わせは 📖 魚料理ノートに のこる
   - 料理は 世界の 魚料理（国と ひとこと うんちく つき）。 魚の 種類（k）で 作れる 料理が かわる */
(()=>{
const {S:ST,sfx:SFX}=BEACH;
const H=HE,esc=H.esc,$=id=>document.getElementById(id),pickL=a=>a[Math.random()*a.length|0];
const sf=k=>{try{SFX[k]&&SFX[k]()}catch(e){}};
const ML=(k,v)=>{try{return MINA.line(k,v||{})}catch(e){return ['smile','']}};
const minaBox=(k,v)=>{const [ex,tx]=ML(k,v);return tx?`<div class="kmina"><span class="lface">${MINA.face('m',ex)}</span><p>${tx}</p></div>`:''};
const sv=()=>{try{save()}catch(e){}};
const F=()=>window.FISH;

/* 魚の 種類 */
const KIND={shell:['clam','razorclam','shijimi','urchin','oyster','abalone','turban','scallop','cockle','surfclam','moonsnail','mussel'],crust:['crab','lobster','shrimp','prawn','crayfish','mittencrab','mantis','snowcrab','kingcrab','sawagani','mudcrab','kegani','botanebi','takaashi'],
  ceph:['octopus','squid','cuttlefish','fireflysquid','flyingsquid','mizudako'],eel:['eel','conger','moray','loach'],weed:['seaweed','umibudo','aosa']};
const kindOf=id=>Object.keys(KIND).find(k=>KIND[k].includes(id))||'fish';

/* 料理: k=作れる 種類  x=🍙の 倍  p=料理代  t=うんちく[英,日] */
const DISHES=[
 {id:'butter',ico:'🧈',en:'grilled with butter',ja:'バター焼き',c:'フランス',k:['fish','shell','crust','ceph','eel'],x:1.5,p:15,t:['Butter makes everything taste rich.','バターを 使うと なんでも こくが 出る。']},
 {id:'chips',ico:'🍟',en:'fish and chips',ja:'フィッシュ・アンド・チップス',c:'イギリス',k:['fish'],x:1.8,p:30,t:['In Britain, people eat it with vinegar.','イギリスでは お酢を かけて 食べる。']},
 {id:'sashimi',ico:'🍣',en:'sashimi',ja:'さしみ',c:'日本',k:['fish','ceph','shell'],x:1.6,p:20,t:['Sashimi is a Japanese word used in English too.','sashimi は 英語でも そのまま 使う 日本語。']},
 {id:'tempura',ico:'🍤',en:'tempura',ja:'天ぷら',c:'日本',k:['fish','crust','ceph','weed'],x:1.8,p:30,t:['Tempura came to Japan from Portugal long ago.','天ぷらは むかし ポルトガルから 日本に 来た。']},
 {id:'bouilla',ico:'🍲',en:'bouillabaisse',ja:'ブイヤベース',c:'フランス',k:['fish','shell','crust','ceph'],x:2.0,p:40,t:['It is a fish soup from Marseille, a port city.','港町 マルセイユの 魚の スープ。']},
 {id:'paella',ico:'🥘',en:'seafood paella',ja:'シーフードパエリア',c:'スペイン',k:['shell','crust','ceph'],x:2.2,p:50,t:['Paella is named after the wide pan.','パエリアは 平たい なべの 名前から。']},
 {id:'ceviche',ico:'🍋',en:'ceviche',ja:'セビーチェ',c:'ペルー',k:['fish','ceph','shell'],x:1.7,p:30,t:['Lime juice "cooks" the fish without fire.','ライムの しるで 火を 使わずに 魚を しめる。']},
 {id:'curry',ico:'🍛',en:'fish curry',ja:'フィッシュカレー',c:'インド',k:['fish','crust'],x:2.0,p:40,t:['In South India, fish curry uses coconut milk.','南インドの 魚カレーは ココナッツミルクを 使う。']},
 {id:'chowder',ico:'🥣',en:'clam chowder',ja:'クラムチャウダー',c:'アメリカ',k:['shell'],x:2.0,p:35,t:['Boston chowder is white. New York chowder is red.','ボストンは 白、 ニューヨークは 赤い チャウダー。']},
 {id:'takoyaki',ico:'🐙',en:'takoyaki',ja:'たこ焼き',c:'日本',k:['ceph'],only:['octopus'],x:1.8,p:30,t:['Tako means octopus, and yaki means grilled.','たこ＝octopus、 焼き＝grilled。']},
 {id:'calamari',ico:'🦑',en:'fried calamari',ja:'フリット・カラマリ',c:'イタリア',k:['ceph'],only:['squid','cuttlefish'],x:1.8,p:30,t:['Calamari is the Italian word for squid.','calamari は イタリア語で いか。']},
 {id:'kabayaki',ico:'🍱',en:'kabayaki',ja:'かば焼き',c:'日本',k:['eel'],x:2.2,p:50,t:['The sweet sauce has been kept for many years in some shops.','何十年も つぎたして きた たれの 店も ある。']},
 {id:'crabcake',ico:'🦀',en:'crab cakes',ja:'クラブケーキ',c:'アメリカ',k:['crust'],only:['crab','mittencrab','lobster'],x:1.9,p:35,t:['Crab cakes are famous in Maryland, USA.','アメリカの メリーランド州の 名物。']},
 {id:'miso',ico:'🥣',en:'miso soup',ja:'みそしる',c:'日本',k:['weed','shell','fish'],x:1.6,p:15,t:['Miso is made from soybeans.','みそは 大豆から できている。']},
 {id:'aqua',ico:'🍅',en:'acqua pazza',ja:'アクアパッツァ',c:'イタリア',k:['fish','shell'],x:2.0,p:40,t:['Acqua pazza means "crazy water" in Italian.','acqua pazza は イタリア語で「くるった 水」。']}];
const canCook=(x,d)=>{const k=kindOf(x.id);return d.k.includes(k)&&(!d.only||d.only.includes(x.id))};
const list=()=>{try{return F().rawList().filter(x=>!x.no)}catch(e){return []}};
const has=()=>list().length>0;
const rec=()=>{const r=F().rec();if(!r.cook)r.cook={};return r.cook};

const ASK=[["How would you like it?","どう 料理しようか？"],["Nice fish! How should I cook it?","いい 魚だ！ どう 料理する？"],["Ooh, fresh! What shall I make?","おっ、 新鮮だね！ 何を 作ろうか？"]];
const PICK=[["What did you catch today?","きょうは 何を つったんだい？"],["Show me your catch!","つった 魚を 見せてくれ！"]];
const marco=(en,ja)=>`<div class="lsay kth fdhi"><span class="lface kf">👨‍🍳</span><div class="lbody"><p class="ken">${esc(en)}</p><small class="kja on">${esc(ja)}</small></div></div>`;
const say=en=>{try{H.say('es',en)}catch(e){}};

let back=null;
function open(bk){back=bk||back||(()=>FOOD.open());const L=list();if(!L.length)return back();const [en,ja]=pickL(PICK);
  H.show('food',`<section class="pnl fd fck">
    <div class="qtop"><button class="x" id="fckx" aria-label="もどる">←</button><b>🐟 つった 魚を 料理</b><span class="qn">🍙${FOOD.hp()}</span></div>
    ${marco(en,ja)}
    <div class="fsplist">${L.map(x=>`<button class="fspit fckf" data-id="${x.id}"><span class="fspi">${F().pic(x)}</span><span class="fspn"><b>${esc(x.ja)} <small>×${x.n}</small></b><small class="en">${esc(x.en)}</small></span></button>`).join('')}</div>
    ${minaBox(!F().rec().cookSeen?'fk_first':'fk_open',{})}
    <button id="fckbk" class="sub" data-back>もどる</button></section>`);
  if(!F().rec().cookSeen){F().rec().cookSeen=1;sv()}
  say(en);
  $('fckx').onclick=$('fckbk').onclick=()=>{sf('back');back()};
  H.panel.querySelectorAll('.fckf').forEach(b=>b.onclick=()=>{sf('tap');styles(F().info(b.dataset.id))})}
function styles(x){const D=DISHES.filter(d=>canCook(x,d)),[en,ja]=pickL(ASK),cr=rec();
  H.show('food',`<section class="pnl fd fck">
    <div class="qtop"><button class="x" id="fckx" aria-label="もどる">←</button><b>${F().pic(x)} ${esc(x.ja)}</b><span class="qn">🪙${ST.coins}</span></div>
    ${marco(en,ja)}
    <div class="fckds">${D.map(d=>{const hp=Math.round(x.hp*d.x),k=x.id+':'+d.id;return `<button class="fckd ${ST.coins<d.p?'short':''}" data-d="${d.id}"><span class="fdi">${d.ico}</span><span class="fdn"><b class="en">${esc(d.en)}</b><small>${esc(d.ja)}・${esc(d.c)}${cr[k]?' ✓':''}</small></span><span class="fdp">🪙${d.p}<small>🍙+${hp}</small></span></button>`}).join('')}</div>
    <p class="note">🔥 たき火で 焼くと 🍙+${x.hp}</p>
    <button id="fckbk" class="sub" data-back>もどる</button></section>`);
  say(en);
  $('fckx').onclick=$('fckbk').onclick=()=>{sf('back');open()};
  H.panel.querySelectorAll('.fckd').forEach(b=>b.onclick=()=>{const d=DISHES.find(z=>z.id===b.dataset.d);if(!d)return;
    if(ST.coins<d.p){sf('wrong');H.toast(`🪙 コインが たりないよ <small>あと ${d.p-ST.coins}まい</small>`);return}cook(x,d)})}
function cook(x,d){if(!F().takeRaw(x.id))return open();ST.coins=Math.max(0,ST.coins-d.p);sv();H.head();sf('buy');
  const cr=rec(),k=x.id+':'+d.id,first=!cr[k];cr[k]=(cr[k]||0)+1;sv();
  const [a,b]=FOOD.gain(Math.round(x.hp*d.x));
  try{FDIARY.add('ck',{id:x.id,dish:d.ja})}catch(e){}
  try{RECENT.add('fishCook',{id:x.id,en:x.en,ja:x.ja,dish:d.en,dj:d.ja})}catch(e){}
  const n=Object.keys(cr).length,mk=first&&n===1?'fk_firstEat':first&&n%5===0?'fk_many':'fk_eat';
  const line=d.id==='butter'?`Here's your ${x.en}, grilled with butter!`:`Here's your ${d.en}!`;
  H.show('food',`<section class="pnl fd fck" data-stay>
    <div class="qtop"><button class="x" id="fckx" aria-label="もどる">←</button><b>${d.ico} ${esc(d.ja)}</b><span class="qn">🍙${b}</span></div>
    <div class="fckplate"><span class="fckpic">${F().pic(x)}</span><span class="fckico">${d.ico}</span></div>
    ${marco(line,`${x.ja}の ${d.ja}、 おまちどう！`)}
    <p class="zkres">${d.ico} <b>${esc(x.ja)}の ${esc(d.ja)}</b>（${esc(d.c)}） 🪙${d.p} ・ 🍙 ${a} → <b>${b}</b>${first?' <small>はじめての 組み合わせ！</small>':''}</p>
    <details class="mfold" ${first?'open':''}><summary>📜 うんちく</summary><div class="fdtri"><p class="en">${esc(d.t[0])}</p><small>${esc(d.t[1])}</small></div></details>
    ${minaBox(mk,{d:d.en,j:d.ja,w:x.en,c:d.c,n})}
    <div class="row">${has()?'<button id="fckag" class="sub">🐟 もう 1ぴき</button>':''}<button id="fckbk">🍽️ お品書きへ</button></div></section>`);
  say(line);
  $('fckx').onclick=$('fckbk').onclick=()=>{sf('back');back()};
  if($('fckag'))$('fckag').onclick=()=>{sf('tap');open()}}

Object.assign(MINA_LINES,{
 fk_first:[['happy','つった 魚を マルコさんが 料理して くれるって！ たき火で 焼くより おなかが いっぱいに なるよ'],['point','「How would you like it?」は「どう しますか？」。 お店で よく 聞かれる 英語だよ']],
 fk_open:[['smile','catch は「つった もの」って いみにも なるの。 your catch ＝ あなたの えもの'],['think','魚の 種類で 作れる 料理が かわるよ。 貝なら チャウダー、 いかなら カラマリ']],
 fk_firstEat:[['wow','{w}の {j}！ 自分で つった 魚の 料理って とくべつ だね'],['happy','Here\'s your 〜! は「〜を どうぞ」。 料理が 出てくる ときの 決まり文句だよ']],
 fk_eat:[['happy','{d}！ {c}の 料理だね。 いただきます！'],['smile','おいしそう！ 英語の「delicious」は ほんとうに おいしい ときの ことばだよ'],['point','{d} は {c}の 魚料理。 料理の 名前で 世界を 旅できるね']],
 fk_many:[['wow','魚料理 {n}しゅるい！ 世界の 港町を めぐってる みたいだね']]});

window.FCOOK={open,has,DISHES,kindOf,canCook};
})();
