/* ⛏️ 鉱山の マップ（12/4 ユーザー「鉱山が おもしろくない」「トルネコみたいに したら？」）
   1歩ずつ 歩く ローグライクの 階。 部屋と 通路は 毎回 ちがう。 自分が 1歩 うごくと ことばモンスターも 1歩。
   - DMAP.gen(o) → 階（M）。 o={f, zone, mons:[{id,label,ico,name}], things:[{t,ico,hid}]}
   - DMAP.mount(el,ctl,M,hooks) … el=キャンバスの 入れもの、 ctl=十字ボタンの 入れもの
     hooks.meet(mon,done) … モンスターと ぶつかった（どちらからでも）
     hooks.tile(thing,done) … 物・できごとの 上に のった
     hooks.stairs(done) … 階段に のった
     hooks.moved() … 1歩 すすんだ（上の 数字を 更新）
   - 見えている 所だけ 描く（部屋に 入ると 部屋ぜんぶ、 通路は まわり 1マス）
   - 画面に ないときと スリープ中は 描かない */
(()=>{
const MW=30,MH=21,VC=9,VR=9,MV=130,ATK=420;
const R=n=>Math.random()*n|0;
const EMO='"Apple Color Emoji","Segoe UI Emoji","Noto Color Emoji",sans-serif';
let S=null,raf=0;
const snd=k=>{try{const X=window.BEACH&&BEACH.sfx;X&&X[k]&&X[k]()}catch(e){}};
const minerImg=new Image();minerImg.src='assets/mine/miner.png';

/* ---------------------------------------------------------------- つくる */
function gen(o){
  const g=[...Array(MH)].map(()=>Array(MW).fill(0)),rm=[...Array(MH)].map(()=>Array(MW).fill(-1));
  const CW=MW/3|0,CH=MH/2|0,rooms=[];
  const cells=[];for(let cy=0;cy<2;cy++)for(let cx=0;cx<3;cx++)cells.push({cx,cy});
  /* 4〜6部屋（のこりは 通路の まがりかど） */
  const nRoom=4+R(3),skip=new Set();while(6-skip.size>nRoom)skip.add(R(6));
  cells.forEach((c,i)=>{const x0=c.cx*CW,y0=c.cy*CH;
    if(skip.has(i)){const x=x0+2+R(CW-4),y=y0+2+R(CH-4);c.r={x,y,w:1,h:1,cor:1};g[y][x]=1;return}
    const w=4+R(Math.min(4,CW-6)),h=3+R(Math.min(3,CH-5)),x=x0+1+R(CW-w-2),y=y0+1+R(CH-h-2);
    c.r={x,y,w,h,i:rooms.length};rooms.push(c.r);
    for(let yy=y;yy<y+h;yy++)for(let xx=x;xx<x+w;xx++){g[yy][xx]=1;rm[yy][xx]=c.r.i}});
  /* つなぐ: となりどうしを 木の 形で ＋ ちょっと 輪っか */
  const idx=(cx,cy)=>cy*3+cx,edges=[];
  cells.forEach(c=>{if(c.cx<2)edges.push([idx(c.cx,c.cy),idx(c.cx+1,c.cy)]);if(c.cy<1)edges.push([idx(c.cx,c.cy),idx(c.cx,c.cy+1)])});
  edges.sort(()=>Math.random()-.5);const par=[0,1,2,3,4,5],find=a=>par[a]===a?a:(par[a]=find(par[a]));
  const use=[];edges.forEach(e=>{const a=find(e[0]),b=find(e[1]);if(a!==b){par[a]=b;use.push(e)}else if(Math.random()<.3)use.push(e)});
  const mid=r=>[r.x+R(r.w),r.y+R(r.h)];
  use.forEach(([a,b])=>{let [x1,y1]=mid(cells[a].r),[x2,y2]=mid(cells[b].r);const hx=Math.random()<.5;
    const dig=(x,y)=>{if(!g[y][x])g[y][x]=2};
    if(hx){for(let x=Math.min(x1,x2);x<=Math.max(x1,x2);x++)dig(x,y1);for(let y=Math.min(y1,y2);y<=Math.max(y1,y2);y++)dig(x2,y)}
    else{for(let y=Math.min(y1,y2);y<=Math.max(y1,y2);y++)dig(x1,y);for(let x=Math.min(x1,x2);x<=Math.max(x1,x2);x++)dig(x,y2)}});
  const M={f:o.f,z:o.zone,g,rm,rooms,seen:[...Array(MH)].map(()=>Array(MW).fill(0)),vis:null,ents:[],px:0,py:0,sx:0,sy:0,stairSeen:0,turn:0,flip:0};
  /* 部屋の 中の あいている マス */
  const occ=new Set(),key=(x,y)=>x+','+y;
  const free=r=>{for(let t=0;t<60;t++){const x=r.x+R(r.w),y=r.y+R(r.h);if(!occ.has(key(x,y))){occ.add(key(x,y));return [x,y]}}return null};
  const order=[...rooms].sort(()=>Math.random()-.5),start=order[0];
  /* 階段は いちばん 遠い 部屋 */
  const far=[...rooms].filter(r=>r!==start).sort((a,b)=>(Math.abs(b.x-start.x)+Math.abs(b.y-start.y))-(Math.abs(a.x-start.x)+Math.abs(a.y-start.y)))[0]||start;
  [M.px,M.py]=free(start);[M.sx,M.sy]=free(far);
  const others=rooms.filter(r=>r!==start);
  (o.mons||[]).forEach((m,i)=>{const r=others.length?others[i%others.length]:start,p=free(r);if(p)M.ents.push(Object.assign({k:'mon',x:p[0],y:p[1],awake:Math.random()<.45,hp:m.hp||2,max:m.hp||2},m))});
  (o.things||[]).forEach(t=>{const r=Math.random()<.2?start:pickR(rooms),p=free(r);if(p)M.ents.push(Object.assign({k:'thing',x:p[0],y:p[1]},t))});
  look(M);return M}
const pickR=a=>a[R(a.length)];
const walk=(M,x,y)=>x>=0&&y>=0&&x<MW&&y<MH&&M.g[y][x]>0;
const monAt=(M,x,y)=>M.ents.find(e=>e.k==='mon'&&e.x===x&&e.y===y);
const thingAt=(M,x,y)=>M.ents.find(e=>e.k==='thing'&&e.x===x&&e.y===y);
/* 見える 所: 部屋なら 部屋と まわり、 通路なら まわり 1マス */
function look(M){const v=[...Array(MH)].map(()=>Array(MW).fill(0)),ri=M.rm[M.py][M.px];
  const mark=(x,y)=>{if(x>=0&&y>=0&&x<MW&&y<MH){v[y][x]=1;M.seen[y][x]=1}};
  if(ri>=0){const r=M.rooms[ri];for(let y=r.y-1;y<=r.y+r.h;y++)for(let x=r.x-1;x<=r.x+r.w;x++)mark(x,y)}
  for(let y=M.py-1;y<=M.py+1;y++)for(let x=M.px-1;x<=M.px+1;x++)mark(x,y);
  M.vis=v;if(v[M.sy][M.sx])M.stairSeen=1}
const isVis=(M,x,y)=>M.vis&&M.vis[y]&&M.vis[y][x];
function reveal(M,all){for(let y=0;y<MH;y++)for(let x=0;x<MW;x++)if(M.g[y][x]||nearFloor(M,x,y))M.seen[y][x]=1;M.stairSeen=1;if(all)M.ents.forEach(e=>{if(e.k==='thing')e.shown=1})}
const nearFloor=(M,x,y)=>{for(let dy=-1;dy<=1;dy++)for(let dx=-1;dx<=1;dx++)if(walk(M,x+dx,y+dy))return true;return false};

/* ---------------------------------------------------------------- うごく */
let busy=false,auto=null;
function step(dx,dy){if(!S||busy)return;const M=S.M;
  /* 12/5 😵 こんらん: 半分は 思った 方へ 行けない */if(S.h.conf&&S.h.conf()&&Math.random()<.5){const r=[[1,0],[-1,0],[0,1],[0,-1]][R(4)];dx=r[0];dy=r[1]}M.fd=[dx,dy];if(dx<0)M.flip=1;else if(dx>0)M.flip=0;
  const nx=M.px+dx,ny=M.py+dy;
  const m=monAt(M,nx,ny);if(m){stopAuto();return attack(m)}
  if(!walk(M,nx,ny)){bump();stopAuto();return}
  S.mv={x:M.px,y:M.py,b:Date.now()};M.px=nx;M.py=ny;M.turn++;look(M);if(M.turn%2)snd('tap');
  const seenMon=M.ents.some(e=>e.k==='mon'&&isVis(M,e.x,e.y)&&!e.told);M.ents.forEach(e=>{if(e.k==='mon'&&isVis(M,e.x,e.y))e.told=1});
  if(seenMon)stopAuto();
  S.h.moved&&S.h.moved();
  const after=()=>{if(!S)return;monTurn()};
  const t=thingAt(M,nx,ny);
  if(t){stopAuto();busy=true;draw();return S.h.tile(t,()=>{busy=false;if(!S)return;if(t.gone)M.ents=M.ents.filter(e=>e!==t);else t.shown=1;draw();after()})}
  if(nx===M.sx&&ny===M.sy){stopAuto();busy=true;draw();return S.h.stairs(()=>{busy=false;if(S){draw();after()}})}
  after()}
/* 12/4 ユーザー「画面を かえずに その場で 戦う」: ぶつかると 1回 こうげき（S.h.attack）→ モンスターの 番 */
function attack(m){if(!S)return;busy=true;stopAuto();m.awake=true;m.deep=0;const M=S.M;M.fd=[Math.sign(m.x-M.px),Math.sign(m.y-M.py)];if(m.x<M.px)M.flip=1;else if(m.x>M.px)M.flip=0;S.swing=Date.now();S.sw=[Math.sign(m.x-M.px),Math.sign(m.y-M.py)];draw();
  S.h.attack(m,()=>{if(!S)return;if(m.hp<=0){m.dead=Date.now();setTimeout(()=>{if(S){S.M.ents=S.M.ents.filter(e=>e!==m);draw()}},500)}draw();monTurn()})}
/* モンスターの 番: 起きていれば 1歩 ちかづく。 となりに いれば こうげき（S.h.defend を 1ぴきずつ） */
function monTurn(again){if(!S)return;const M=S.M,hits=[],H=S.h;busy=true;
  /* 12/5 ⚡ばいそく: 2回に 1回 モンスターは うごかない ／ 🐢どんそく: モンスターが 2回 うごく */
  const sp=H.speed?H.speed():null;if(!again&&H.turn)H.turn();
  if(sp==='fast'&&!again&&(S.tk=(S.tk||0)+1)%2){busy=false;draw();return}
  const twice=sp==='slow'&&!again;
  const inb=(x,y)=>x>0&&y>0&&x<MW-1&&y<MH-1;
  const free=(e,x,y)=>(e.tr==='wall'?inb(x,y):walk(M,x,y))&&!monAt(M,x,y)&&!(x===M.px&&y===M.py)&&!thingAt(M,x,y);
  const go1=(e)=>{const d=Math.abs(e.x-M.px)+Math.abs(e.y-M.py);
    const opts=[[1,0],[-1,0],[0,1],[0,-1]].map(([dx,dy])=>[e.x+dx,e.y+dy]).filter(([x,y])=>free(e,x,y));
    opts.sort((a,b)=>(Math.abs(a[0]-M.px)+Math.abs(a[1]-M.py))-(Math.abs(b[0]-M.px)+Math.abs(b[1]-M.py)));
    if(opts.length&&Math.abs(opts[0][0]-M.px)+Math.abs(opts[0][1]-M.py)<d&&Math.random()<.85){e.mv={x:e.x,y:e.y,b:Date.now()};e.x=opts[0][0];e.y=opts[0][1]}};
  for(const e of [...M.ents]){if(e.k!=='mon'||e.hp<=0)continue;
    let d=Math.abs(e.x-M.px)+Math.abs(e.y-M.py);
    if(!e.awake){if(e.deep||(H.quiet&&H.quiet()&&d>1))continue;if(isVis(M,e.x,e.y)&&(d<=2||Math.random()<.25))e.awake=true;continue}
    if(e.sleep>0){e.sleep--;continue}
    /* 😵 こんらんした モンスターは ふらふら */
    if(e.conf>0){e.conf--;const r=[[1,0],[-1,0],[0,1],[0,-1]][R(4)];if(free(e,e.x+r[0],e.y+r[1])){e.mv={x:e.x,y:e.y,b:Date.now()};e.x+=r[0];e.y+=r[1]}continue}
    if(d===1){hits.push(e);continue}
    if(d>9)continue;
    /* 📣 なかまを よぶ */
    if(e.tr==='call'&&isVis(M,e.x,e.y)&&(e.calls||0)<2&&Math.random()<.14&&H.call){e.calls=(e.calls||0)+1;H.call(e);continue}
    /* 🏹 まっすぐ ならぶと とおくから うつ */
    if(e.tr==='shoot'&&d<=6&&(e.x===M.px||e.y===M.py)&&isVis(M,e.x,e.y)&&Math.random()<.45&&H.shot){const sx=Math.sign(M.px-e.x),sy=Math.sign(M.py-e.y);let x=e.x+sx,y=e.y+sy,ok=true;while(!(x===M.px&&y===M.py)){if(!walk(M,x,y)||monAt(M,x,y)){ok=false;break}x+=sx;y+=sy}if(ok){hits.push(Object.assign(Object.create(e),{_shot:1,_m:e}));continue}}
    go1(e);if(e.fast>0){e.fast--;d=Math.abs(e.x-M.px)+Math.abs(e.y-M.py);if(d===1){hits.push(e);continue}go1(e)}}
  draw();if(hits.length)stopAuto();
  const fin=()=>{busy=false;draw();if(twice&&S)monTurn(true)};
  const next=()=>{if(!S)return;const e=hits.shift();if(!e)return fin();const m=e._m||e;if(m.hp<=0||(!e._shot&&Math.abs(m.x-M.px)+Math.abs(m.y-M.py)!==1))return next();
    setTimeout(()=>{if(!S)return;snd('tease');m.atkT=Date.now();draw();if(e._shot)H.shot(m,next);else H.defend(m,next)},200)};
  next()}
function wait(){if(!S||busy)return;stopAuto();const M=S.M;M.turn++;S.h.moved&&S.h.moved();S.h.wait&&S.h.wait();draw();monTurn()}
function bump(){if(!S)return;S.shake=Date.now();draw()}
/* タップした マスへ 歩く（見えた 道だけ・モンスターは よける） */
function goTo(tx,ty){const M=S.M;if(!M.seen[ty]||!M.seen[ty][tx]||!walk(M,tx,ty))return;
  const prev={},q=[[M.px,M.py]],k=(x,y)=>x+','+y;prev[k(M.px,M.py)]=null;
  while(q.length){const [x,y]=q.shift();if(x===tx&&y===ty)break;for(const [dx,dy] of [[1,0],[-1,0],[0,1],[0,-1]]){const nx=x+dx,ny=y+dy,kk=k(nx,ny);if(kk in prev||!walk(M,nx,ny)||!M.seen[ny][nx])continue;const mm=monAt(M,nx,ny);if(mm&&!(nx===tx&&ny===ty))continue;prev[kk]=[x,y];q.push([nx,ny])}}
  if(!(k(tx,ty) in prev))return;const path=[];let c=[tx,ty];while(c&&!(c[0]===M.px&&c[1]===M.py)){path.unshift(c);c=prev[k(c[0],c[1])]}
  stopAuto();let i=0;auto=setInterval(()=>{if(!S||busy){if(!S)stopAuto();return}if(i>=path.length)return stopAuto();const [x,y]=path[i++];step(x-S.M.px,y-S.M.py)},120)}
function stopAuto(){if(auto){clearInterval(auto);auto=null}}

/* ---------------------------------------------------------------- 描く */
function mount(el,ctl,M,hooks){stopAuto();busy=false;
  const c=document.createElement('canvas');c.className='dmcv';el.innerHTML='';el.appendChild(c);
  S={el,c,g:c.getContext('2d'),M,h:hooks,t:0,shake:0,big:0};
  size();
  c.addEventListener('click',e=>{if(!S)return;if(S.big){S.big=0;size();draw();return}const r=c.getBoundingClientRect(),T=S.T,[cx,cy]=cam();
    const tx=Math.floor((e.clientX-r.left)/T)+cx,ty=Math.floor((e.clientY-r.top)/T)+cy,M=S.M;
    const dx=tx-M.px,dy=ty-M.py;if(Math.abs(dx)+Math.abs(dy)===1)return step(dx,dy);if(!dx&&!dy)return wait();goTo(tx,ty)});
  /* 十字ボタン（おしっぱなしで 歩きつづける） */
  if(ctl){ctl.innerHTML=`<div class="dmpad"><button data-d="0,-1" aria-label="上">▲</button><button data-d="-1,0" aria-label="左">◀</button><button class="dmmap" aria-label="ぜんたい地図">🗺️</button><button data-d="1,0" aria-label="右">▶</button><button data-d="0,1" aria-label="下">▼</button></div>`;
    ctl.querySelectorAll('[data-d]').forEach(b=>{const [dx,dy]=b.dataset.d.split(',').map(Number);let tm=null,iv=null;
      const end=()=>{clearTimeout(tm);clearInterval(iv);tm=iv=null};
      b.addEventListener('pointerdown',e=>{e.preventDefault();stopAuto();step(dx,dy);end();tm=setTimeout(()=>{iv=setInterval(()=>step(dx,dy),150)},300)});
      ['pointerup','pointerleave','pointercancel'].forEach(ev=>b.addEventListener(ev,end));
      b.addEventListener('click',e=>e.preventDefault())});
    const mb=ctl.querySelector('.dmmap');mb.onclick=()=>{if(!S)return;S.big=!S.big;size();draw();snd('open');}}
  window.removeEventListener('keydown',key);window.addEventListener('keydown',key);
  window.removeEventListener('resize',onRs);window.addEventListener('resize',onRs);
  size();const P=el.closest('#panel');if(P)P.scrollTop=0;
  cancelAnimationFrame(raf);raf=requestAnimationFrame(loop);draw()}
const onRs=()=>{if(S){size();draw()}};
function key(e){if(!S||!S.c.isConnected)return;if((e.key===' '||e.key==='.')&&!document.querySelector('.dgov,.cgov')&&!busy){e.preventDefault();return wait()}const K={ArrowUp:[0,-1],ArrowDown:[0,1],ArrowLeft:[-1,0],ArrowRight:[1,0]}[e.key];if(K&&!document.querySelector('.dgov,.cgov')){e.preventDefault();step(...K)}}
/* 12/5 ユーザー「スクロールしない 画面に」: 地図の 行数（と マスの 大きさ）は #panel の 下の あきに 合わせる。 11行まで・7行より へるときは マスを 小さく */
function size(){const w=Math.min(S.el.clientWidth||340,440),cols=S.big?MW:VC,d=Math.min(3,window.devicePixelRatio||1);let T=Math.floor(w/cols),rows;
  const put=()=>{S.T=T;S.c.style.width=T*cols+'px';S.c.style.height=T*rows+'px';S.c.width=T*cols*d;S.c.height=T*rows*d;S.d=d};
  if(S.big){rows=MH;put();return}
  rows=S.vr||((window.innerHeight||800)<740?7:VR);put();
  /* いったん 高く して #panel を いちばん 大きく → はみだした 分だけ へらす */
  const P=S.el.closest('#panel');if(P&&S.c.isConnected&&P.clientHeight){const H0=1600;S.c.style.height=H0+'px';const av=H0-(P.scrollHeight-P.clientHeight)-2;
    rows=Math.min(11,Math.floor(av/T));if(rows<7){rows=7;T=Math.max(20,Math.min(T,Math.floor(av/7)))}put()}
  S.vr=rows}
function cam(){if(S.big)return [0,0];const M=S.M;const vr=S.vr||VR,oy=S.q?Math.max(0,Math.min(vr>>1,Math.floor(((vr*S.T-(S.qh||S.T*5))/S.T-1)/2))):(vr>>1);return [Math.max(0,Math.min(MW-VC,M.px-(VC>>1))),Math.max(0,Math.min(MH-vr,M.py-oy))]}
/* 12/5 なめらかに 歩く: 1マスを MV ミリ秒で すべる。 カメラも いっしょに */
const ease=k=>k<0?0:k>1?1:1-(1-k)*(1-k);
function lerpP(o,x,y){if(!o||!o.mv)return [x,y];const k=ease((Date.now()-o.mv.b)/MV);return k>=1?[x,y]:[o.mv.x+(x-o.mv.x)*k,o.mv.y+(y-o.mv.y)*k]}
function camF(){if(S.big)return [0,0];const M=S.M,[fx,fy]=lerpP(S,M.px,M.py),vr=S.vr||VR,oy=S.q?Math.max(0,Math.min(vr>>1,Math.floor(((vr*S.T-(S.qh||S.T*5))/S.T-1)/2))):(vr>>1);
  return [Math.max(0,Math.min(MW-VC,fx-(VC>>1))),Math.max(0,Math.min(MH-vr,fy-oy))]}
const animOn=()=>{const n=Date.now();return S.proj||(S.mv&&n-S.mv.b<MV+20)||(S.swing&&n-S.swing<ATK+20)||S.M.ents.some(e=>e.mv&&n-e.mv.b<MV+20)};
function loop(){if(!S||!S.c.isConnected){if(S&&!S.c.isConnected){S=null;stopAuto()}return}raf=requestAnimationFrame(loop);if(document.hidden)return;S.t++;if(animOn()){draw();return}if(S.t%((S.fx&&S.fx.length)||(S.M.ents.some(e=>e.dead||e.hitT&&Date.now()-e.hitT<400))?2:6)===0)draw()}
const shade=(hex,k)=>{const n=parseInt(hex.slice(1,7),16),r=n>>16,g=n>>8&255,b=n&255;return `rgb(${r*k|0},${g*k|0},${b*k|0})`};
function draw(){if(!S)return;const {g,M,T,d}=S,z=M.z||{rock:['#8a6a48','#6a5038','#a8865a'],wall:'#5a3e26',wall2:'#6e4c2e',light:'#ffc870'},[cx,cy]=camF(),cols=S.big?MW:VC,rows=S.big?MH:(S.vr||VR);
  g.setTransform(d,0,0,d,0,0);g.fillStyle='#07060a';g.fillRect(0,0,T*cols,T*rows);
  let sx=0;if(Date.now()-S.shake<200)sx=(S.t%2?2:-2);g.save();g.translate(sx,0);
  /* 12/5 Gemini の タイル（game/dungeon-tiles.js）。 ないときは 前の 色 */
  const TI=window.DTILE?DTILE.tiles(window.DGART?DGART.zoneI(M.f):0):null;g.imageSmoothingEnabled=true;
  const fx0=Math.floor(cx),fy0=Math.floor(cy),sxo=Math.round((cx-fx0)*T)/T,syo=Math.round((cy-fy0)*T)/T;for(let Y=fy0;Y<=fy0+rows;Y++)for(let X=fx0;X<=fx0+cols;X++){if(Y>=MH||X>=MW)continue;const x=X-fx0-sxo,y=Y-fy0-syo;if(!M.seen[Y]||!M.seen[Y][X])continue;const v=isVis(M,X,Y),k=v?1:.45;
    if(TI){const TS=DTILE.TS,hh=(X*7+Y*13+((X*Y)>>1))%17;let ti;
      if(M.g[Y][X])ti=hh<15?hh%4:hh-11;else{const bl=Y+1<MH&&M.g[Y+1][X];ti=bl?(hh%5===0?7:hh%4===0?8:6):9}
      g.drawImage(TI,ti*TS,0,TS,TS,Math.floor(x*T),Math.floor(y*T),Math.ceil(T)+1,Math.ceil(T)+1);
      const dk=(M.g[Y][X]===2?.12:0)+(v?0:.5)+(ti===9&&!S.big?.15:0);if(dk){g.fillStyle=`rgba(0,0,0,${Math.min(.8,dk)})`;g.fillRect(Math.floor(x*T),Math.floor(y*T),Math.ceil(T)+1,Math.ceil(T)+1)}continue}
    if(M.g[Y][X]){g.fillStyle=shade(((X+Y)&1)?z.rock[0]:z.rock[1],k*(M.g[Y][X]===2?.8:1));g.fillRect(x*T,y*T,T,T);
      if(!S.big&&((X*7+Y*13)%5===0)){g.fillStyle=shade(z.rock[2],k);g.fillRect(x*T+T*.3,y*T+T*.6,T*.12,T*.1)}}
    else{g.fillStyle=shade(z.wall,k);g.fillRect(x*T,y*T,T,T);g.fillStyle=shade(z.wall2,k);g.fillRect(x*T,y*T,T,T*.3)}}
  const emo=(ch,x,y,s=.78,a=1)=>{g.globalAlpha=a;g.font=`${Math.round(T*s)}px ${EMO}`;g.textAlign='center';g.textBaseline='middle';g.fillText(ch,(x-cx+.5)*T,(y-cy+.55)*T);g.globalAlpha=1};
  /* 階段 */
  if(M.seen[M.sy][M.sx]||M.stairSeen){const X=(M.sx-cx)*T,Y=(M.sy-cy)*T;if(TI){g.drawImage(TI,10*DTILE.TS,0,DTILE.TS,DTILE.TS,X,Y,T,T);if(M.stairSeen&&!M.seen[M.sy][M.sx]&&!S.big){g.strokeStyle='#ffe08a';g.lineWidth=2;g.strokeRect(X+1,Y+1,T-2,T-2)}}else{g.fillStyle='#1a1410';g.fillRect(X+T*.1,Y+T*.1,T*.8,T*.8);g.fillStyle=z.light;for(let i=0;i<3;i++)g.fillRect(X+T*.18+i*T*.08,Y+T*(.22+i*.22),T*(.64-i*.16),T*.12);
    if(M.stairSeen&&!M.seen[M.sy][M.sx]&&!S.big){g.strokeStyle='#ffe08a';g.lineWidth=2;g.strokeRect(X+1,Y+1,T-2,T-2)}}}
  /* 物 */
  M.ents.forEach(e=>{if(e.k!=='thing')return;if(e.hid&&!e.shown)return;if(!M.seen[e.y][e.x])return;const al=isVis(M,e.x,e.y)?1:.55,II=window.DTILE&&DTILE.item(e.ico);
    if(II){const s=T*.78,w=s*Math.min(1.3,II.width/II.height);g.globalAlpha=al;g.drawImage(II,(e.x-cx+.5)*T-w/2,(e.y-cy+.88)*T-s,w,s);g.globalAlpha=1}else emo(e.ico,e.x,e.y,.7,al)});
  /* モンスター（見えている ときだけ）。 上に もっている ことば */
  const blind=S.h.blind&&S.h.blind();M.ents.forEach(e0=>{if(e0.k!=='mon'||!isVis(M,e0.x,e0.y)||(blind&&!S.big&&Math.abs(e0.x-M.px)+Math.abs(e0.y-M.py)>1))return;const [ix,iy]=lerpP(e0,e0.x,e0.y),e=Object.create(e0,{x:{value:ix},y:{value:iy}});const bob=e.awake?Math.sin((S.t+e.x*3)/3)*T*.04:0;
    const now=Date.now(),fresh=e.atkT&&now-e.atkT<400,hit=e.hitT&&now-e.hitT<350,dead=e.dead?Math.min(1,(now-e.dead)/500):0;
    let ox=0;if(hit)ox=(S.t%2?.12:-.12);if(fresh){const dx=Math.sign(M.px-e.x),dy=Math.sign(M.py-e.y);ox+=dx*.25;g.save();g.translate(0,dy*.25*T)}
    g.save();g.translate(ox*T,0);const MI=window.DTILE&&DTILE.mon(e.en);if(MI){const s=(fresh?1.08:.98)*T,w=s*Math.min(1.3,MI.width/MI.height);g.globalAlpha=1-dead;g.fillStyle='#0005';g.beginPath();g.ellipse((e.x-cx+.5)*T,(e.y-cy+.9)*T,T*.32,T*.09,0,0,7);g.fill();if(e.flip||(e.x<M.px)){g.save();g.translate((e.x-cx+.5)*T,0);g.scale(-1,1);g.drawImage(MI,-w/2,(e.y-cy+.95)*T-s+bob,w,s);g.restore()}else g.drawImage(MI,(e.x-cx+.5)*T-w/2,(e.y-cy+.95)*T-s+bob,w,s);g.globalAlpha=1}else emo(e.ico,e.x,e.y+bob/T,fresh?.95:.8,1-dead);if(hit){g.globalAlpha=.5;g.fillStyle='#fff';g.fillRect((e.x-cx+.1)*T,(e.y-cy+.1)*T,T*.8,T*.8);g.globalAlpha=1}g.restore();if(fresh)g.restore();
    if(e.max&&e.hp<e.max&&e.hp>0&&!S.big){const X=(e.x-cx+.12)*T,Y=(e.y-cy+.92)*T;g.fillStyle='#000a';g.fillRect(X,Y,T*.76,T*.09);g.fillStyle=e.hp/e.max>.4?'#6ee06e':'#ff7070';g.fillRect(X,Y,T*.76*e.hp/e.max,T*.09)}
    if((!e.awake||e.sleep>0)&&!S.big){g.fillStyle='#cfe0ff';g.font=`bold ${Math.round(T*.3)}px sans-serif`;g.fillText('z',(e.x-cx+.85)*T,(e.y-cy+.15)*T)}
    if(!S.big&&e.label){g.font=`bold ${Math.max(9,Math.round(T*.32))}px "Hiragino Sans","Noto Sans JP",sans-serif`;const w=g.measureText(e.label).width+8,X=(e.x-cx+.5)*T,Y=(e.y-cy)*T-1;
      g.fillStyle='#000000c0';g.fillRect(X-w/2,Y-T*.2,w,T*.4);g.fillStyle='#fff6d8';g.textBaseline='middle';g.fillText(e.label,X,Y)}});
  /* じぶん */
  const [pfx,pfy]=lerpP(S,M.px,M.py);let PX=(pfx-cx)*T,PY=(pfy-cy)*T;
  if(S.swing&&S.sw){const k=(Date.now()-S.swing)/240;if(k<1){const a=Math.sin(Math.PI*Math.min(1,k))*.38*T;PX+=S.sw[0]*a;PY+=S.sw[1]*a}}
  /* 12/5 Gemini の 主人公（4方向・歩くと コマが すすむ）。 ないときは 前の 鉱夫 */
  const fd=M.fd||[M.flip?-1:1,0],now=Date.now(),atk=S.swing&&now-S.swing<ATK&&fd[0]&&!fd[1],hdir=atk?'atk':fd[1]<0?'up':fd[1]>0?'down':'side',HR=window.DTILE&&(DTILE.hero(hdir)||(atk&&DTILE.hero('side')));
  if(HR){const j=HR.j,mov=(S.mv&&now-S.mv.b<MV+60)||(S.swing&&now-S.swing<260)||auto;const fi=atk?Math.min(j.n-1,Math.floor((now-S.swing)/ATK*j.n)):mov?Math.floor(now/80)%j.n:0,hh=T*1.25*(j.sc||1),ww=hh*j.w/j.h;
    g.fillStyle='#0006';g.beginPath();g.ellipse(PX+T/2,PY+T*.9,T*.3,T*.09,0,0,7);g.fill();
    g.save();if((hdir==='side'||hdir==='atk')&&fd[0]<0){g.translate(PX+T/2,0);g.scale(-1,1);g.translate(-(PX+T/2),0)}g.drawImage(HR.im,fi*j.w,0,j.w,j.h,PX+T/2-ww*j.fx/j.w,PY+T*.95-hh*j.fy/j.h,ww,hh);g.restore()}
  else if(minerImg.complete&&minerImg.naturalWidth){const fw=169,fh=213,hh=T*1.15,ww=hh*fw/fh;g.save();g.imageSmoothingEnabled=true;
    if(M.flip){g.translate(PX+T/2,0);g.scale(-1,1);g.translate(-(PX+T/2),0)}g.drawImage(minerImg,0,0,fw,fh,PX+T/2-ww*64/fw,PY+T-hh+T*.05,ww,hh);g.restore()}
  else emo('⛏️',M.px,M.py);
  if(S.big){g.strokeStyle='#ffe08a';g.lineWidth=2;g.strokeRect(PX,PY,T,T)}
  if(S.hurtT&&Date.now()-S.hurtT<300){g.globalAlpha=.45;g.fillStyle='#ff3040';g.fillRect(PX,PY,T,T);g.globalAlpha=1}
  /* とんでいく 物（矢・杖の 光） */
  if(S.proj){const P=S.proj,k=Math.min(1,(Date.now()-P.b)/P.ms),x=P.x0+(P.x1-P.x0)*k,y=P.y0+(P.y1-P.y0)*k;emo(P.ico,x,y,.6);if(k>=1){S.proj=null;setTimeout(P.cb,0)}}
  /* うかぶ 数字 */
  S.fx=(S.fx||[]).filter(f=>now-f.b<1000);S.fx.forEach(f=>{const k=(now-f.b)/1000;g.globalAlpha=1-k*k;g.font=`900 ${Math.round(T*.5)}px sans-serif`;g.textAlign='center';g.textBaseline='middle';
    const X=(f.x-cx+.5)*T,Y=(f.y-cy+.2-k*.7)*T;g.lineWidth=3;g.strokeStyle='#000';g.strokeText(f.txt,X,Y);g.fillStyle=f.col;g.fillText(f.txt,X,Y);g.globalAlpha=1});
  g.restore()}

window.DMAP={gen,px:(x,y)=>{if(!S)return null;const [cx,cy]=cam(),T=S.T;return {x:(x-cx+.5)*T,y:(y-cy+.5)*T,T}},qmode:(on,h)=>{if(S){S.q=!!on;S.qh=h||0;draw()}},fx:(x,y,txt,col='#fff')=>{if(!S)return;(S.fx=S.fx||[]).push({x,y,txt,col,b:Date.now()});draw()},hitMon:m=>{m.hitT=Date.now();draw()},hurtMe:()=>{if(S){S.hurtT=Date.now();S.shake=Date.now();draw()}},mount,reveal:(all)=>{if(S){reveal(S.M,all);draw()}},draw:()=>draw(),fit:()=>{if(S){size();draw()}},stop:()=>{stopAuto();S=null},
  cur:()=>S&&S.M,busy:b=>{busy=b},addMon:m=>{if(!S)return;const M=S.M,rs=M.rooms.filter(r=>r!==M.rooms[M.rm[M.py][M.px]]);const r=rs.length?pickR(rs):M.rooms[0];for(let t=0;t<40;t++){const x=r.x+R(r.w),y=r.y+R(r.h);if(!monAt(M,x,y)&&!thingAt(M,x,y)&&!(x===M.px&&y===M.py)){M.ents.push(Object.assign({k:'mon',x,y,awake:true,hp:2,max:2},m));break}}draw()},
  /* 12/5 アイテム用（dungeon-items.js） */
  endTurn:()=>{if(S){busy=false;monTurn()}},fd:()=>S?(S.M.fd||[S.M.flip?-1:1,0]):[1,0],walk:(x,y)=>S&&walk(S.M,x,y),monAt:(x,y)=>S&&monAt(S.M,x,y),thingAt:(x,y)=>S&&thingAt(S.M,x,y),
  ray:(dx,dy,max=10)=>{if(!S)return null;const M=S.M;let x=M.px,y=M.py;for(let i=0;i<max;i++){const nx=x+dx,ny=y+dy;if(!walk(M,nx,ny))break;x=nx;y=ny;const m=monAt(M,x,y);if(m)return {m,x,y}}return {m:null,x,y}},
  shoot:(ico,x1,y1,cb)=>{if(!S)return cb();const M=S.M,n=Math.max(1,Math.abs(x1-M.px)+Math.abs(y1-M.py));busy=true;S.proj={ico,x0:M.px,y0:M.py,x1,y1,b:Date.now(),ms:60*n+80,cb:()=>{busy=false;cb()}};draw()},
  killMon:m=>{if(!S)return;m.dead=Date.now();setTimeout(()=>{if(S){S.M.ents=S.M.ents.filter(e=>e!==m);draw()}},500)},
  warp:(x,y)=>{if(!S)return;const M=S.M;M.px=x;M.py=y;S.mv=null;look(M);draw()},look:()=>{if(S){look(S.M);draw()}},
  mons:()=>S?S.M.ents.filter(e=>e.k==='mon'&&e.hp>0):[],dir:(x,y,tx,ty)=>{const dx=tx-x,dy=ty-y;return Math.abs(dx)>=Math.abs(dy)?(dx>0?'east':'west'):(dy>0?'south':'north')}};
})();
