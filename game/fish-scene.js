/* 🎣 つりの 場面（game/fish-scene.js）FSCENE
   Gemini の ドット絵の 釣り場（assets/fishspot/<spot>.png 792x336・水の上と中の 断面）に
   釣り人（angler/ の GIF 5本（ないときは angler.png 3ポーズ））・竿・糸・浮き・魚影・しぶき を canvas で 動かす。
   fishing.js の .fshsea の 中に canvas を 入れる。 絵が 読めないときは 前の 見た目（絵文字）のまま。 */
(function(){
const W=792,H=336,OFF=40;let VW=600,CT=0,CH=H+OFF,ET=0,EB=0; /* ET・EB=縦長の わくで 上（空）と 下（海の底）を のばす 量 */ /* VW・CH は わくの 形に あわせて かわる（fit）。 CT=上を けずる 量 */ /* 絵は 792x336。 見せるのは 左 600 と 上に 空 40 */
/* 釣り場ごと: 水面 wl・釣り人の 足もと fx,fy・浮きを 落とす 所 tx（W,H に たいする わりあい） */
const SP={rock:{wl:.50,fx:.105,fy:.315,tx:.64,mx:0.2,ge:0.27},pier:{wl:.50,fx:.38,fy:.335,tx:.68,mx:0.43,ge:0.485},sand:{wl:.557,fx:.11,fy:.455,tx:.6,ge:0.24},
  river:{wl:.557,fx:.11,fy:.44,tx:.6,ge:0.24},sea:{wl:.557,fx:.085,fy:.43,tx:.6,mx:0.15,ge:0.19},cove:{wl:.50,fx:.12,fy:.395,tx:.64,mx:0.205,ge:0.27},
  stream:{wl:.555,fx:.1,fy:.31,tx:.62,mx:0.2,ge:0.27},deep:{wl:.50,fx:.085,fy:.40,tx:.6,dark:1,mx:0.15,ge:0.19},lake:{wl:.56,fx:.1,fy:.35,tx:.62,mx:0.215,ge:0.28},ice:{wl:.50,fx:.2,fy:.37,tx:.64,mx:0.245,ge:0.28},mangrove:{wl:.56,fx:.1,fy:.36,tx:.62,mx:0.215,ge:0.28},cave:{wl:.56,fx:.1,fy:.36,tx:.62,in:1,mx:0.2,ge:0.27}}; /* dark=もともと 夜の 絵（暗くしない・浮きは 光る）。 mx=ミオの 足もと（ない ときは fx+.12）・ge=足場の 右はし（ミオが 休む ときに はみ出さない） */
/* angler.png の コマ: w 幅・fx 足もと・gx,gy 手（竿の にぎり） */
const FR=[{x:0,w:64,fx:20.4,gx:61,gy:46.5},{x:67,w:58,fx:27,gx:16,gy:2},{x:128,w:89,fx:50.6,gx:71.5,gy:50}],FH=135,SC=.93;
/* 12/12 釣り人を ミオと 同じ 絵柄の Gemini GIF に（assets/fishspot/angler/<動き>.png/json・竿も 絵の 中・tip=竿の 先）。
   wait（まつ）・cast（なげる）・fight（格闘）・lift（つれた）・sad（にげられた）。 5つ そろうまでは 前の angler.png と 竿の 線 */
const AD='assets/fishspot/angler/',AJ={},AS=.58,AMS=['wait','cast','fight','lift','sad'];let AJL=0;
function angLoad(){if(AJL)return;AJL=1;AMS.forEach(m=>{fetch(AD+m+'.json').then(r=>r.json()).then(j=>{j.im=img(AD+m+'.png');
  if(m==='cast'){/* 竿が 前へ もどった コマ＝浮きが とびだす */const x0=j.tip[0][0];let k=6;while(k<j.n-1&&j.tip[k][0]<x0*.85)k++;j.rel=k}AJ[m]=j}).catch(()=>{AJL=0})})}
const angOk=()=>!window.FSC_OLDANG&&AMS.every(m=>AJ[m]&&ok(AJ[m].im));
const CMS=55; /* なげる GIF の 1コマ（ミリ秒）。 ふりかぶって なげる まで 約1びょう */
const angH=()=>angOk()?190*AS:FH*SC;
const IM={};const img=src=>{if(IM[src])return IM[src];const i=new Image();i.src=src;IM[src]=i;return i};
const ok=i=>i&&i.complete&&i.naturalWidth>0;
const SIZE={s:60,m:90,b:130,x:190};
let S=null;           /* いまの 場面 */
const rnd=(a,b)=>a+Math.random()*(b-a);
const lerp=(a,b,t)=>a+(b-a)*t,ease=t=>t<0?0:t>1?1:1-Math.pow(1-t,3);
const now=()=>performance.now();

/* 魚影: 魚の 絵を 黒く ぬった もの（ctx.filter は 使わない＝Safari でも 出る） */
const SIL={};
function sil(id,col){const k=id+col;if(SIL[k])return SIL[k];const i=img('assets/fish/'+id+'.png');if(!ok(i))return null;
  const c=document.createElement('canvas');c.width=i.naturalWidth;c.height=i.naturalHeight;const x=c.getContext('2d');
  x.drawImage(i,0,0);x.globalCompositeOperation='source-in';x.fillStyle=col;x.fillRect(0,0,c.width,c.height);SIL[k]=c;return c}
/* 絵が まだ ないときの 魚影（だ円＋しっぽ） */
function blob(x,cx,cy,len,dir,a,col){x.save();x.translate(cx,cy);x.scale(dir,1);x.globalAlpha=a;x.fillStyle=col;
  x.beginPath();x.ellipse(0,0,len*.42,len*.17,0,0,Math.PI*2);x.fill();
  x.beginPath();x.moveTo(len*.36,0);x.lineTo(len*.56,-len*.15);x.lineTo(len*.56,len*.15);x.closePath();x.fill();x.restore()}


/* ---------------------------------------------------------------- 時間帯・季節・天気（12/6 ユーザー「早朝・昼・夕方・夜、季節、天候」）
   時間は 浜辺の 時計（SCENE.dbg().gh）、季節は 月、天気は 浜辺と 同じ 本当の 天気（WX.code）。
   window.FSC_TEST={tod:'dawn'|'day'|'eve'|'night',wx:'clear'|'cloud'|'fog'|'rain'|'storm'|'snow',ss:'spring'|'summer'|'autumn'|'winter'} で ためせる */
function envNow(){const T=window.FSC_TEST||{};let h=12;try{h=SCENE.dbg().gh}catch(e){}
  const tod=T.tod||(h>=19||h<4.5?'night':h<7.5?'dawn':h>=16?'eve':'day');
  const m=new Date().getMonth()+1,ss=T.ss||(m>=3&&m<=5?'spring':m>=6&&m<=8?'summer':m>=9&&m<=11?'autumn':'winter');
  let wx=T.wx;if(!wx){let c=null;try{c=window.WX_TEST!=null?window.WX_TEST:WX.code}catch(e){}
    wx=c==null?'clear':(c>=71&&c<=77)||c===85||c===86?'snow':c>=95?'storm':(c>=51&&c<=67)||(c>=80&&c<=82)?'rain':c===45||c===48?'fog':c===3?'cloud':'clear'}
  return {tod,ss,wx}}
const ENV_LABEL=e=>({dawn:'🌅 早朝',day:'☀️ 昼',eve:'🌇 夕方',night:'🌙 夜'}[e.tod])+'・'+({spring:'🌸 春',summer:'🌻 夏',autumn:'🍁 秋',winter:'⛄ 冬'}[e.ss])+({clear:'',cloud:'・☁️ くもり',fog:'・🌫️ きり',rain:'・☔ 雨',storm:'・⛈️ あらし',snow:'・❄️ 雪'}[e.wx]);
function grad(x,y0,y1,stops){const g=x.createLinearGradient(0,y0,0,y1);stops.forEach(([o,c])=>g.addColorStop(o,c));return g}
function glow(x,cx,cy,r,c){const g=x.createRadialGradient(cx,cy,0,cx,cy,r);g.addColorStop(0,c);g.addColorStop(1,'rgba(0,0,0,0)');x.save();x.globalCompositeOperation='lighter';x.fillStyle=g;x.fillRect(cx-r,cy-r,r*2,r*2);x.restore()}
/* 絵の すぐ上に 色を かさねる */
function envBack(x,s,t,WL){const E=s.E,P=s.P,top=-ET-OFF-10,bot=H+EB+10;if(P.dark||P.in)return;
  if(E.tod==='dawn'){x.fillStyle=grad(x,top,WL,[[0,'rgba(110,90,170,.38)'],[.55,'rgba(255,150,140,.30)'],[1,'rgba(255,205,150,.38)']]);x.fillRect(-10,top,VW+20,WL-top);
    x.fillStyle='rgba(120,110,170,.16)';x.fillRect(-10,WL,VW+20,bot-WL);if(E.wx==='clear'||E.wx==='fog')glow(x,VW*.82,WL-4,150,'rgba(255,215,160,.55)')}
  else if(E.tod==='eve'){x.fillStyle=grad(x,top,WL,[[0,'rgba(80,50,130,.36)'],[.5,'rgba(255,110,60,.34)'],[1,'rgba(255,165,70,.46)']]);x.fillRect(-10,top,VW+20,WL-top);
    x.fillStyle='rgba(150,70,60,.20)';x.fillRect(-10,WL,VW+20,bot-WL);
    if(E.wx==='clear'||E.wx==='cloud'){glow(x,VW*.8,WL-8,170,'rgba(255,170,80,.6)');x.fillStyle='rgba(255,190,110,.45)';for(let i=0;i<9;i++){const w=60-i*5+Math.sin(t/300+i)*6;x.fillRect(VW*.8-w/2,WL+3+i*4,w,2)}}}
  else if(E.tod==='night'){if(E.wx==='clear'){const mx=VW*.8,my=top+ (WL-top)*.32+20;glow(x,mx,my,60,'rgba(220,230,255,.35)');x.fillStyle='#f4f1d8';x.beginPath();x.arc(mx,my,12,0,7);x.fill();x.fillStyle='rgba(200,196,170,.6)';x.fillRect(mx-5,my-3,4,3);x.fillRect(mx+3,my+3,3,3)}}
  /* 季節の 色 */
  const sc={spring:'rgba(255,190,220,.10)',summer:'rgba(255,240,170,.08)',autumn:'rgba(230,130,50,.12)',winter:'rgba(170,200,255,.16)'}[E.ss];if(sc){x.fillStyle=sc;x.fillRect(-10,top,VW+20,bot-top)}
  /* 天気 */
  if(E.wx==='cloud'||E.wx==='rain'||E.wx==='storm'||E.wx==='snow'){const k={cloud:.26,rain:.36,storm:.5,snow:.22}[E.wx],c=E.wx==='snow'?'205,215,230':'90,100,115';
    x.fillStyle=`rgba(${c},${k})`;x.fillRect(-10,top,VW+20,bot-top);
    x.fillStyle=E.wx==='snow'?'rgba(240,244,250,.55)':`rgba(${E.tod==='night'?'40,45,60':'150,155,165'},.55)`;
    for(let i=0;i<6;i++){const cx=((i*137+t*.006*(1+i%3))%(VW+240))-120,cy=top+18+(i%3)*22+ET*.3;x.beginPath();x.ellipse(cx,cy,70+i%2*30,16,0,0,7);x.ellipse(cx+40,cy-8,40,14,0,0,7);x.fill()}}
  if(E.wx==='fog'){x.fillStyle=grad(x,WL-90,WL+60,[[0,'rgba(235,238,242,0)'],[.5,'rgba(235,238,242,.6)'],[1,'rgba(235,238,242,0)']]);x.fillRect(-10,WL-90,VW+20,150)}}
/* いちばん 前に ふるもの（雨・雪・花びら・葉・ほたる） */
function envFront(x,s,t,dt,WL){const E=s.E,top=-ET-OFF;s.wp=s.wp||[];if(s.P.in)return;
  const kind=E.wx==='rain'||E.wx==='storm'?'rain':E.wx==='snow'?'snow':s.P.dark?'':E.ss==='spring'?'petal':E.ss==='autumn'?'leaf':E.ss==='summer'&&E.tod==='night'?'fly':'';
  const want={rain:E.wx==='storm'?120:70,snow:70,petal:14,leaf:11,fly:12,'':0}[kind];
  while(s.wp.length<want){const k=kind,y0=s.wp.length<want*.7&&!s.wpInit?rnd(top,H):top-10;
    s.wp.push(k==='fly'?{k,x:rnd(0,VW*.45),y:rnd(top+40,WL-10),ph:rnd(0,6)}:{k,x:rnd(-40,VW),y:y0,vx:k==='rain'?-60:rnd(-20,20),vy:k==='rain'?rnd(520,700):k==='snow'?rnd(25,50):rnd(28,50),r:rnd(0,6),c:k==='leaf'?['#d9541e','#e8902a','#c23b22','#e6b032'][Math.random()*4|0]:'#ffc4dc'})}
  s.wpInit=1;if(s.wp.length>want)s.wp.length=want;
  s.wp.forEach(p=>{if(p.k==='fly'){const a=.4+.6*Math.max(0,Math.sin(t/400+p.ph));glow(x,p.x+Math.sin(t/900+p.ph)*14,p.y+Math.cos(t/700+p.ph)*8,9,`rgba(200,255,120,${a*.7})`);return}
    p.x+=(p.vx+(p.k==='rain'?0:Math.sin(t/700+p.r)*18))*dt;p.y+=p.vy*dt;p.r+=dt*2;
    const floor=p.k==='rain'||p.k==='snow'?WL+rnd(0,4):WL;
    if(p.y>floor||p.x<-50){if(p.k==='rain'&&Math.random()<.35&&p.x>0&&p.x<VW)s.rings.push({x:p.x,t:.55});p.x=rnd(-20,VW+40);p.y=top-10}
    if(p.k==='rain'){x.strokeStyle='rgba(210,225,245,.55)';x.lineWidth=1;x.beginPath();x.moveTo(p.x,p.y);x.lineTo(p.x-2,p.y+12);x.stroke()}
    else if(p.k==='snow'){x.fillStyle='rgba(255,255,255,.9)';x.fillRect(p.x|0,p.y|0,3,3)}
    else{x.save();x.translate(p.x,p.y);x.rotate(p.r);x.fillStyle=p.c;x.fillRect(-3,-2,6,4);x.restore()}});
  if(E.wx==='storm'){if(!s.ln||t>s.ln){s.ln=t+rnd(5000,11000);s.lf=1}if(s.lf>0){x.fillStyle=`rgba(235,240,255,${s.lf*.55})`;x.fillRect(-10,top-10,VW+20,CH+20);s.lf=Math.max(0,s.lf-dt*3)}}}
function mount(sea,spot,night,ready){
  if(!sea)return;const bg=img('assets/fishspot/'+(SP[spot]?spot:'rock')+'.png');img('assets/fishspot/angler.png');angLoad();
  let cv=sea.querySelector('canvas.fscv');
  if(!cv){cv=document.createElement('canvas');cv.className='fscv';cv.width=VW;cv.height=CH;sea.prepend(cv)}
  const go=()=>{if(!cv.isConnected)return;sea.classList.add('fsc');if(ready)setTimeout(ready,0)};
  if(ok(bg))go();else{bg.onload=go}
  const P=SP[spot]||SP.rock;
  const amb=[];const ids=(typeof FISH_LIST!=='undefined'?FISH_LIST:[]).filter(f=>!f.junk&&f.c!=='x'&&(!f.sp||f.sp.includes(spot))).map(f=>f.id);
  for(let i=0;i<3;i++)amb.push({id:ids[Math.floor(Math.random()*ids.length)]||'',x:rnd(.3,1)*VW,y:rnd(P.wl*H+40,H-30),v:rnd(10,22)*(Math.random()<.5?-1:1),len:rnd(26,44),ph:Math.random()*6});
  if(S&&S.raf)cancelAnimationFrame(S.raf);
  S={cv,x:cv.getContext('2d'),sea,spot,P,night:!!night||!!P.dark,bg,st:'idle',t0:now(),p:0,tense:false,amb,parts:[],rings:[],fish:null,
    fx:0,fy:0,shake:0,flash:0,hit:0,kick:0,bubbles:[],last:now(),mio:{vis:mioOn(),m:'stand',mode:'fish',t0:now(),next:now()+rnd(25000,55000),bk:now()+rnd(50000,110000)},stars:Array.from({length:22},()=>[Math.random()*VW,Math.random()*P.wl*H*.8-OFF,Math.random()*6])};
  S.x.imageSmoothingEnabled=false;mioLoad();
  S.E=envNow();try{let lb=sea.querySelector('.fshenv');if(!lb){lb=document.createElement('span');lb.className='fshenv';sea.appendChild(lb)}lb.textContent=P.in?'🕳️ 洞くつの 中':ENV_LABEL(S.E)}catch(e){}
  const loop=()=>{if(!S||S.cv!==cv)return;if(!cv.isConnected){S=null;return}S.raf=requestAnimationFrame(loop);draw()};loop()}

/* ---------------------------------------------------------------- 状態 */
function set(st,o){if(!S)return;const t=now();o=o||{};
  if(st==='cast'){S.st='cast';S.t0=t;S.fish=null;S.p=0;S.tense=false}
  else if(st==='come'){S.fish={c:o.c||'s',r:o.r||1,id:o.id,glow:(o.r||1)>=4,x:VW+60,y:H-30,tx:0,ty:0,t0:t,dur:o.ms||1800};S.st='come'}
  else if(st==='bite'){S.st='bite';S.t0=t;S.hit=t;S.flash=1;S.shake=1.4;splash(S.bx,S.P.wl*H,26,1.7);ring(S.bx,3)}
  else if(st==='fight'){S.st='fight'}
  else if(st==='reel'){S.kick=1;S.kdir=1;splash(lineX(),S.P.wl*H,4,.7)}
  else if(st==='pull'){S.kick=1;S.kdir=-1;S.shake=.6;splash(lineX(),S.P.wl*H,10,1.1)}
  else if(st==='land'){S.st='land';S.t0=t;S.land=o.x;S.flash=.7;const f=S.fish||{x:tx(),y:S.P.wl*H+30};S.lx=f.x;S.ly=S.P.wl*H;splash(S.lx,S.ly,22,1.6);ring(S.lx,3);
    if(o.x&&o.x.id)img('assets/fish/'+o.x.id+'.png')}
  else if(st==='escape'){S.st='escape';S.t0=t;const f=S.fish;if(f){S.ex=f.x;S.ey=f.y}splash(lineX(),S.P.wl*H,8,1)}
  else if(st==='nibble'){S.nib=t}
  else if(st==='idle'){S.st='idle';S.fish=null;S.t0=t;S.tense=false;S.p=0}}
const tx=()=>Math.min(S.P.tx*W,VW-70);
const lineX=()=>S.fish?S.fish.x:S.bx||tx();
function splash(x,y,n,k){for(let i=0;i<n;i++)S.parts.push({x:x+rnd(-6,6),y,vx:rnd(-60,60)*k,vy:rnd(-150,-60)*k,t:0,life:rnd(.5,.9)})}
function ring(x,n){for(let i=0;i<n;i++)S.rings.push({x,t:-i*.18})}

/* ---------------------------------------------------------------- 描く */
function draw(){const s=S,x=s.x,t=now(),dt=Math.min(.05,(t-s.last)/1000);s.last=t;const P=s.P,WL=P.wl*H;
  x.save();x.translate(0,-CT);
  /* 上の 空: 絵の いちばん 上の 行を のばす */
  if(ok(s.bg))x.drawImage(s.bg,0,0,W,2,0,0,W,ET+OFF+2);else{x.fillStyle='#8fd0f0';x.fillRect(0,0,VW,ET+OFF+2)}
  x.translate(0,ET+OFF);
  if(s.shake>0){x.translate(rnd(-5,5)*s.shake,rnd(-3,3)*s.shake);s.shake=Math.max(0,s.shake-dt*2.6)}
  if(ok(s.bg)){x.drawImage(s.bg,0,0,W,H);if(EB>0)x.drawImage(s.bg,0,H-2,W,2,0,H-1,W,EB+2)}else{x.fillStyle='#3b8fc4';x.fillRect(0,0,VW,H+EB)}
  if(!s.Et||t-s.Et>5000){s.Et=t;const e=envNow();if(s.E&&e.wx!==s.E.wx)s.wp=[];s.E=e}
  /* 夜 */
  if(s.night&&!P.dark){x.fillStyle='rgba(10,16,48,.58)';x.fillRect(-10,-ET-OFF-10,VW+20,CH+ET+OFF+40);
    if(s.E.wx==='clear'||s.E.wx==='fog')s.stars.forEach(([a,b,ph])=>{x.fillStyle='#fff';x.globalAlpha=.4+.4*Math.sin(t/600+ph);x.fillRect(a|0,b|0,2,2)});x.globalAlpha=1}
  envBack(x,s,t,WL);
  /* 水面の きらめき */
  x.fillStyle=s.night?'rgba(190,210,255,.35)':'rgba(255,255,255,.55)';
  for(let i=0;i<12;i++){const px=((i*53+t*.012*(i%2?1:-1))%(VW+60)+VW+60)%(VW+60)-30,w=8+(i*7%14);x.fillRect(px|0,(WL-2+(i%3)*3)|0,w,2)}
  /* 水の中の あわ */
  if(Math.random()<dt*1.4)s.bubbles.push({x:rnd(.25,1)*VW,y:H+EB-8,v:rnd(18,34),r:rnd(1.5,3.2)});
  x.strokeStyle='rgba(255,255,255,.55)';x.lineWidth=1.2;
  s.bubbles=s.bubbles.filter(b=>{b.y-=b.v*dt;b.x+=Math.sin(b.y/9)*.3;if(b.y<WL+4)return false;x.beginPath();x.arc(b.x,b.y,b.r,0,7);x.stroke();return true});
  /* まわりを 泳ぐ 魚影 */
  s.amb.forEach(a=>{a.x+=a.v*dt;if(a.x<-60)a.x=VW+60;if(a.x>VW+60)a.x=-60;const yy=a.y+Math.sin(t/900+a.ph)*4;
    if(s.st==='fight'||s.st==='land')return;
    const c=sil(a.id,s.night?'#061226':'#0b2c44');x.globalAlpha=.28;
    if(c){const h=a.len*c.height/c.width;x.save();x.translate(a.x,yy);x.scale(a.v>0?-1:1,1);x.drawImage(c,-a.len/2,-h/2,a.len,h);x.restore()}else blob(x,a.x,yy,a.len,a.v>0?-1:1,1,'#0b2c44');x.globalAlpha=1});

  /* 釣り人 */
  if(s.st==='escape'&&t-s.t0>(angOk()?2400:1600)){s.st='idle';s.fish=null}
  const fr=s.st==='cast'&&(t-s.t0)<380?1:(s.st==='bite'||s.st==='fight')?2:0,F=FR[fr],ax=P.fx*W,ay=P.fy*H,sc=SC;
  const an=img('assets/fishspot/angler.png');
  const ox=ax-F.fx*sc,oy=ay-FH*sc+4;
  const gx=ox+F.gx*sc,gy=oy+F.gy*sc;
  /* 竿の 角度（右上が −） */
  let ang=-0.5,bend=0;const ct=(t-s.t0)/1000;
  if(s.st==='cast'){if(ct<.38)ang=lerp(-0.5,-2.3,ease(ct/.38));else ang=lerp(-2.3,-0.5,ease((ct-.38)/.22))}
  if(s.st==='bite'||s.st==='fight'){ang=-0.95+Math.sin(t/120)*.05;bend=.55+(s.tense?.35:0)+Math.sin(t/90)*.08+(s.kick>0&&s.kdir<0?.4*s.kick:0)}
  if(s.st==='land'){ang=ct<1.3?-0.95:-0.8;bend=ct<1.3?.25:.12}
  if(s.st==='escape'&&ct<.5){ang=-0.5+Math.sin(ct*40)*.22*(1-ct*2)}
  if(s.kick>0)s.kick=Math.max(0,s.kick-dt*4);
  const L=150*sc,tipx0=gx+Math.cos(ang)*L,tipy0=gy+Math.sin(ang)*L;
  /* 竿の 先は 糸の ほうへ しなる */
  const tipx1=tipx0+bend*28,tipy1=tipy0+bend*46;
  let tipx=tipx1,tipy=tipy1,CR=.55;
  if(angOk()){/* GIF の 釣り人: 状態で 動きを えらぶ。 竿の 先（tip）から 糸を 出す */
    let m='wait',fi;const tt=t-s.t0;
    if(s.st==='cast'){const J=AJ.cast;CR=J.rel*CMS/1000;const k=Math.floor(tt/CMS);if(k<J.n){m='cast';fi=k}}
    else if(s.st==='bite'||s.st==='fight')m='fight';
    else if(s.st==='land')m='lift';
    else if(s.st==='escape'){const J=AJ.sad;m='sad';fi=Math.min(J.n-1,Math.floor(tt/J.ms))}
    const J=AJ[m];if(fi==null)fi=m==='wait'?0:Math.floor(t/J.ms)%J.n; /* まつ 間は 1コマで じっと（GIF の 竿が コマごとに ぷるぷる ゆれて 見えた 12/12） */
    const jx=(s.st==='fight'||s.st==='bite')&&s.kick>0?(s.kdir<0?-3:2)*s.kick:0;
    const dx=Math.round(ax-J.fx*AS+jx),dy=Math.round(ay+4-J.fy*AS);
    x.drawImage(J.im,fi*J.w,0,J.w,J.h,dx,dy,Math.round(J.w*AS),Math.round(J.h*AS));
    const tp=J.tip[fi];tipx=dx+tp[0]*AS;tipy=dy+tp[1]*AS}
  else{
  if(ok(an)){x.drawImage(an,F.x,0,F.w,FH,ox,oy,F.w*sc,FH*sc)}
  x.strokeStyle='#3a2414';x.lineWidth=4;x.lineCap='round';x.beginPath();x.moveTo(gx,gy);
  x.quadraticCurveTo(gx+Math.cos(ang)*L*.6,gy+Math.sin(ang)*L*.6,tipx,tipy);x.stroke();
  x.strokeStyle='#c9a46a';x.lineWidth=2;x.stroke();
  x.fillStyle='#d23c2c';x.fillRect(gx+Math.cos(ang)*12-2,gy+Math.sin(ang)*12-2,5,5)}
  /* ミオは 釣り人の 竿より 手前（竿が 顔に かからない） */
  drawMio(x,s,t,dt,WL);

  /* 糸・浮き */
  const TX=tx();if(s.bx==null)s.bx=TX;
  const lc=s.tense?(Math.sin(t/70)>0?'rgba(255,120,110,.95)':'rgba(255,255,255,.9)'):'rgba(255,255,255,.85)';
  x.strokeStyle=lc;x.lineWidth=1.4;
  let by=null,bx=null;
  if(s.st==='idle'){bx=tipx+2;by=tipy+38+Math.sin(t/500)*2;x.beginPath();x.moveTo(tipx,tipy);x.lineTo(bx,by-6);x.stroke();float(x,bx,by,s.night,t,false)}
  else if(s.st==='cast'||s.st==='come'){
    const fl=(ct-CR)/.75;s.bx=TX;
    if(s.st==='cast'&&fl<1){if(fl>0){bx=lerp(tipx,TX,fl);by=lerp(tipy,WL,fl)-Math.sin(fl*Math.PI)*110;x.beginPath();x.moveTo(tipx,tipy);x.quadraticCurveTo((tipx+bx)/2,Math.min(tipy,by)-20,bx,by);x.stroke();float(x,bx,by,s.night,t,false)}
      else{bx=tipx;by=tipy+14;x.beginPath();x.moveTo(tipx,tipy);x.lineTo(bx,by);x.stroke()}}
    else{if(!s.landed&&s.st==='cast'){s.landed=1;splash(TX,WL,8,.8);ring(TX,2);try{SFX&&SFX.splash&&SFX.splash()}catch(e){}}
      bx=TX;by=WL-2+Math.sin(t/420)*2;if(s.nib&&t-s.nib<800){by+=(Math.sin((t-s.nib)/45)>0?4:0);if(!s.nibR){s.nibR=1;ring(TX,1)}}else s.nibR=0;
      /* ちょん ちょん（影が 来たら） */
      if(s.st==='come'){const k=(t-s.fish.t0)/s.fish.dur;if(k>.62){by+=(Math.sin(t/55)>.4?5:0);if(Math.random()<dt*3)ring(TX,1)}}
      x.beginPath();x.moveTo(tipx,tipy);x.quadraticCurveTo((tipx+bx)/2,Math.max(tipy,by)+24,bx,by-5);x.stroke();
      x.strokeStyle='rgba(255,255,255,.35)';x.beginPath();x.moveTo(bx,by+4);x.lineTo(bx+2,by+46);x.stroke();
      float(x,bx,by,s.night,t,true)}}
  if(s.st!=='cast')s.landed=0;

  /* ねらってくる 魚影 */
  const f=s.fish;
  if(f&&(s.st==='come'||s.st==='bite'||s.st==='fight'||s.st==='escape')){
    const len=SIZE[f.c]||60;
    if(s.st==='come'){const k=ease(Math.min(1,(t-f.t0)/f.dur));f.x=lerp(VW+len,TX+len*.35,k);f.y=lerp(H-24,WL+46+len*.12,k)+Math.sin(t/300)*3;f.dir=-1}
    else if(s.st==='bite'||s.st==='fight'){/* p で 近く・浅く。 あばれる */
      const p=s.p,hx=lerp(Math.min(TX+60,VW-len*.6),P.fx*W+160,p),hy=lerp(WL+(H-WL)*.4,WL+20+len*.08,p); /* 下は 答えの ボタンで かくれるので 浅め */
      f.x=lerp(f.x,hx+Math.sin(t/260)*26+(s.kick>0?s.kdir*-30*s.kick:0),dt*3);f.y=lerp(f.y,hy+Math.sin(t/170)*10,dt*3);f.dir=Math.sin(t/260)>0?-1:1;
      if(Math.random()<dt*(s.tense?3:1.4))splash(f.x,WL,3,.6)}
    else if(s.st==='escape'){const k=(t-s.t0)/1000;f.x=s.ex+k*520;f.y=s.ey+k*40;f.dir=1;if(Math.random()<.4)s.bubbles.push({x:f.x-20,y:f.y,v:30,r:2})}
    /* 糸を 魚へ（ファイト中） */
    if(s.st==='bite'||s.st==='fight'){const ex=f.x-len*.42*(f.dir<0?1:-1),ey=f.y;
      x.strokeStyle=lc;x.lineWidth=s.tense?1.8:1.4;x.beginPath();x.moveTo(tipx,tipy);x.lineTo(ex+(tipx-ex)*.0,WL);x.stroke();
      x.strokeStyle='rgba(255,255,255,.55)';x.beginPath();x.moveTo(ex,WL);x.lineTo(ex,ey);x.stroke();
      /* 糸が 水に 入る 所の 白い すじ */
      x.fillStyle='rgba(255,255,255,.7)';x.fillRect(ex-6+Math.sin(t/80)*3,WL-1,12,2)}
    const c=sil(f.id||'',s.night?'#040c1c':'#082236'),a=s.st==='escape'?Math.max(0,.6-(t-s.t0)/1600):.55;
    if(f.glow){x.save();x.globalAlpha=.35+.25*Math.sin(t/200);x.fillStyle='#fff3a0';x.beginPath();x.ellipse(f.x,f.y,len*.62,len*.3,0,0,7);x.fill();x.restore()}
    if(c&&f.id){const h=len*c.height/c.width;x.save();x.globalAlpha=a;x.translate(f.x,f.y);x.scale(f.dir<0?1:-1,1);x.drawImage(c,-len/2,-h/2,len,h);x.restore()}
    else blob(x,f.x,f.y,len,f.dir<0?1:-1,a,'#082236');
    if(s.st==='escape'&&t-s.t0<500){/* 切れた 糸が はねかえる */const k=(t-s.t0)/500;x.strokeStyle='rgba(255,255,255,.8)';x.beginPath();x.moveTo(tipx,tipy);
      x.quadraticCurveTo(tipx+40*(1-k),tipy+60*(1-k),tipx+10,tipy+90*(1-k)+10);x.stroke()}}

  /* 釣れた！ 水から はねる */
  if(s.st==='land'&&s.land){const len0=Math.min(150,(SIZE[s.land.c]||60)+30),k=Math.min(1,ct/1.3),x0=s.lx,y0=WL,x1=tipx+4,y1=tipy+len0*.5+14;
    const lx=lerp(x0,x1,k),ly=lerp(y0,y1,k)-Math.sin(k*Math.PI)*Math.max(0,Math.min(110,Math.min(y0,y1)+OFF-len0*.45)),rot=(1-k)*-6+Math.sin(t/140)*.15*(k>=1?1:0);
    const fi=img('assets/fish/'+s.land.id+'.png'),len=len0;
    x.strokeStyle='rgba(255,255,255,.85)';x.lineWidth=1.4;x.beginPath();x.moveTo(tipx,tipy);x.lineTo(lx,ly-len*.2);x.stroke();
    x.save();x.translate(lx,ly);x.rotate(k<1?rot:-1.3+Math.sin(t/220)*.18);
    if(ok(fi)){const h=len*fi.naturalHeight/fi.naturalWidth;x.drawImage(fi,-len/2,-h/2,len,h)}else{x.font='48px serif';x.textAlign='center';x.fillText(s.land.ico||'🐟',0,16)}
    x.restore();
    if(Math.random()<.5)s.parts.push({x:lx+rnd(-30,30),y:ly+rnd(-30,30),vx:0,vy:-20,t:0,life:.7,star:1})}

  /* しぶき・わっか */
  s.parts=s.parts.filter(p=>{p.t+=dt;if(p.t>p.life)return false;p.x+=p.vx*dt;p.y+=p.vy*dt;if(!p.star)p.vy+=380*dt;
    const a=1-p.t/p.life;if(p.star){x.fillStyle=`rgba(255,240,150,${a})`;const r=3*a+1;x.fillRect(p.x-r,p.y-.5,r*2,1.5);x.fillRect(p.x-.5,p.y-r,1.5,r*2)}
    else{x.fillStyle=`rgba(235,248,255,${a})`;x.fillRect(p.x|0,p.y|0,3,3)}return true});
  x.strokeStyle='rgba(255,255,255,.8)';x.lineWidth=1.5;
  s.rings=s.rings.filter(r=>{r.t+=dt;if(r.t<0)return true;if(r.t>1)return false;x.globalAlpha=1-r.t;x.beginPath();x.ellipse(r.x,WL,6+r.t*38,2+r.t*7,0,0,7);x.stroke();x.globalAlpha=1;return true});

  envFront(x,s,t,dt,WL);
  /* HIT！ */
  if(s.hit&&t-s.hit<1500){const k=(t-s.hit)/1500,f=s.fish||{},big=f.c==='b'||f.c==='x'||f.r>=4,cx=VW/2,cy=H*.3;
    /* 集中線（はじめの 0.6秒） */
    if(k<.4){const a=1-k/.4;x.save();x.globalAlpha=a*.85;x.fillStyle=big?'#ffe27a':'#ffffff';const R=Math.hypot(VW,CH);
      for(let i=0;i<28;i++){const an=i/28*Math.PI*2+((i*7)%5)*.03,r0=R*(.2+((i*13)%7)/40)+(1-a)*30,w=.018+((i*5)%3)*.008;
        x.beginPath();x.moveTo(cx+Math.cos(an-w)*R,cy+Math.sin(an-w)*R);x.lineTo(cx+Math.cos(an)*r0,cy+Math.sin(an)*r0);x.lineTo(cx+Math.cos(an+w)*R,cy+Math.sin(an+w)*R);x.fill()}x.restore()}
    /* 釣り人の 頭の 上に ！ */
    if(k<.7){const ax=s.P.fx*W,ay=s.P.fy*H-angH()-4,b=Math.sin(Math.min(1,k/.08)*Math.PI/2);x.save();x.translate(ax,ay-8*b);x.scale(b,b);
      x.font='900 34px "Arial Black",sans-serif';x.textAlign='center';x.textBaseline='bottom';x.lineWidth=7;x.strokeStyle='#5a1408';x.strokeText('!',0,0);x.fillStyle='#ff5a3c';x.fillText('!',0,0);x.restore()}
    const z=k<.1?lerp(2.6,.92,k/.1):k<.16?lerp(.92,1.06,(k-.1)/.06):k<.22?lerp(1.06,1,(k-.16)/.06):1,jx=k<.25?rnd(-3,3):0,jy=k<.25?rnd(-2,2):0;
    x.save();x.globalAlpha=k>.8?(1-k)/.2:1;x.translate(cx+jx,cy+jy);x.rotate(-.06);x.scale(z,z);
    const tx_=big?(f.c==='x'?'HIT!!!':'BIG HIT!!'):'HIT!';x.font=`900 ${big?58:68}px "Arial Black",sans-serif`;x.textAlign='center';x.textBaseline='middle';
    x.lineWidth=14;x.strokeStyle='#2a0804';x.strokeText(tx_,3,4);x.lineWidth=10;x.strokeStyle='#7a1a08';x.strokeText(tx_,0,0);
    const g=x.createLinearGradient(0,-30,0,30);g.addColorStop(0,'#fff6a0');g.addColorStop(.5,big?'#ffb020':'#ffd23c');g.addColorStop(1,big?'#ff6a20':'#ff9a1c');x.fillStyle=g;x.fillText(tx_,0,0);x.restore()}
  else s.hit=0;
  x.restore();
  if(s.flash>0){x.fillStyle=`rgba(255,255,255,${s.flash*.6})`;x.fillRect(0,0,VW,CH);s.flash=Math.max(0,s.flash-dt*4)}}

/* ---------------------------------------------------------------- 👩 ミオと いっしょに つる（12/11 ユーザーの GIF 3本）
   assets/mio/fishcap_pony/ の stand（まつ）・act（リールを まく）・happy（つりあげる）。 FBUDDY で ミオを えらんだ 日だけ 出る。
   釣り人の 右（せまい 所は SP の mx）に 立つ。 ゆったり: まつ あいだ 45〜100びょうに 1回だけ 自分でも つる
   12/12 ユーザーの GIF 13本: wait（立って まつ）・sit/sit2（すわって まつ）・reel（まく）・fight（格闘）・lift/lift2（からぶり）・bait（えさ）・stretch/sitstretch（その場で のび）・yay/yay2/fist（よろこぶ）。
   つれるのは 図鑑に 記録した 生きもの だけ（mioPick）。 つった 魚は 見せて 英語で ひとこと → ときどき バケツへ くれる・ほかは にがす。 図鑑は うめない */
const MD='assets/mio/fishcap_pony/',MJ={},MS=.6;let MJL=0;
function mioLoad(){if(MJL)return;MJL=1;['stand','act','happy','wait','sit','sit2','bait','reel','fight','lift','lift2','stretch','sitstretch','yay','yay2','fist','front','walk','hug','rest','arm','sitstr','tree','dog','warrior','jump','zen','snack','cat','cobra','pose','spin','hop','cheer'].forEach(m=>{fetch(MD+m+'.json').then(r=>r.json()).then(j=>{j.im=img(MD+m+'.png');if(j.tip){const md=k=>{const v=j.tip.map(q=>q[k]).sort((a,b)=>a-b);return v[v.length>>1]},X=md(0),Y=md(1);let b=0,bd=1e9;j.tip.forEach((q,i)=>{const d=Math.abs(q[0]-X)+Math.abs(q[1]-Y);if(d<bd){bd=d;b=i}});j.hold=b}MJ[m]=j}).catch(()=>{MJL=0})})}
const mioOn=()=>{try{return !!(window.FBUDDY&&FBUDDY.cur()==='mio')}catch(e){return false}};
const MIO_GOT=[["Got one!","つれた〜！"],["Yay! Look, look!","やった！ 見て 見て！"],["Hey, I caught one too!","わたしも つれたよ！"]];
const MIO_BIG=[["Whoa, it's pulling hard!","わっ、 すごい 引き！"],["Help! It's a big one!","たすけて！ 大きいよ！"],["Don't let go… don't let go!","はなさない… はなさない！"]];
const MIO_MISS=[["Aww, it got away.","あ〜、 にげられた。"],["Nothing… it ate my bait!","なにも ない… えさ だけ 食べられた！"],["Oops, too early!","あっ、 早すぎた！"]];
const MIO_NONE=[["Hmm… I don't know the fish here yet.","うーん… ここの 魚、 まだ よく 知らないなあ。"],["Show me what lives here first!","ここに なにが いるか、 先に 見せてね！"]];
const MIO_GIVE=[["Here, you can have it!","はい、 あげる！ バケツに 入れとくね"],["This one's for you!","これ、 あなたに！"]];
const MIO_LET=[["Let's let it go. Bye-bye!","にがして あげよう。 バイバイ！"],["Go home, little one!","おうちに おかえり！"],["Catch and release!","つって、 にがす！"]];
const MIO_BAIT=[["New bait… OK!","新しい えさ… よし！"],["One more time!","もう 1回！"]];
const pk=a=>a[Math.random()*a.length|0];
function mioSay(s,en,ja){try{const m=document.createElement('div');m.className='fmina fbcheer fbmio';m.innerHTML=`<p><span class="en">${en}</span><small>${ja}</small></p>`;s.sea.appendChild(m);setTimeout(()=>m.remove(),3600)}catch(e){}}
/* 12/12 ミオが つれるのは プレイヤーが 図鑑に 記録した 生きもの だけ（FISH.rec().got）。 この 釣り場・季節・時間で つれる もの。
   ヌシ・お宝は つらない。 小さい 魚ほど よく つれる。 図鑑は うめない（ミオの 数は r.mioc に 別に のこす） */
const fr_=()=>{try{return FISH.rec()}catch(e){return null}};
function mioPick(s){const r=fr_();if(!r)return null;const L=[],ws=[];
  (typeof FISH_LIST!=='undefined'?FISH_LIST:[]).forEach(f=>{if(!r.got[f.id]||f.junk||f.c==='x')return;let w=0;try{w=FISH.weightOf(f,s.spot,'')}catch(e){w=f.sp&&f.sp.includes(s.spot)?f.w:0}
    w*=f.c==='s'?1:f.c==='m'?.45:.12;if(w>0){L.push(f);ws.push(w)}});
  if(!L.length)return null;let q=Math.random()*ws.reduce((a,b)=>a+b,0);for(let i=0;i<L.length;i++){q-=ws[i];if(q<=0)return L[i]}return L[0]}
function mioRec(){const r=fr_();if(!r)return null;const m=r.mioc=r.mioc||{n:0,c:{}};let gd=0;try{gd=BEACH.S.gday||0}catch(e){}if(m.d!==gd){m.d=gd;m.dn=0}return m}
/* つった 魚: 小さい 魚を ときどき バケツへ（食べられる 物だけ）・ほかは にがす */
function mioDone(s,f){const m=mioRec();if(!m||!f)return 0;m.n++;m.dn++;m.c[f.id]=(m.c[f.id]||0)+1;
  let gave=0;if(!f.no&&Math.random()<(f.c==='s'?.35:.2)){const r=fr_();r.raw[f.id]=(r.raw[f.id]||0)+1;gave=1}
  try{save()}catch(e){}return gave}
const IDLE={stand:1,wait:1,sit:1,sit2:1};
/* 12/12 足場から はみ出さない: 足の 右はし（FOOT, 0.6倍の ドット）が 足場の 右はし ge を こえないよう 左へ よせる。
   すわる ポーズは 釣り人と かさなるほど せまい 所（砂浜・河口 など）では すわらない（水の 上に 浮いて 見えた） */
/* 12/12 すわる ポーズは 足が 手前に 出て いて、 足の うらで 合わせると おしりが 地面から 浮いて 見えた → おしりが 地面に つくまで しずめる（ドット） */
/* 12/31 ミオの 絵を Claude が 描いた 絵に（おしりの 下が 足もとの 線 fy なので しずめなくて よい） */
const SINK={};
const FOOT={sit:30,sit2:30,sitstretch:35,bait:17,stretch:12},LEFT={sit:20,sit2:20,sitstretch:24,bait:15};
function mioX(s,n){const P=s.P,m0=(P.mx!=null?P.mx:P.fx+.12)*W;if(P.ge==null)return m0;return Math.min(m0,P.ge*W-(FOOT[n]||16)-3)}
const fits=(s,n)=>mioX(s,n)-(LEFT[n]||30)>=s.P.fx*W+8,sitOk=s=>fits(s,'sit')&&fits(s,'sit2');
const ROD={stand:'slack',wait:'slack',sit:'slack',sit2:'slack',act:'taut',reel:'taut',fight:'fight',lift:'hook',lift2:'hook',happy:'fish'};
const BIGM={yay:1,yay2:1,fist:1};
/* 1回の つりの 流れ（q の じゅんに: [動き, 何回 くりかえす]） */
function mioSeq(s,t){const M=s.mio,f=mioPick(s);M.fish=f;M.gave=0;
  const miss=!f||Math.random()<.28;
  if(miss)M.q=[['reel',1],[Math.random()<.5?'lift':'lift2',1],['bait',1]];
  else{const big=f.c!=='s',fight=big||Math.random()<.15;
    M.q=[[fight?'fight':(Math.random()<.5?'act':'reel'),fight?(f.c==='b'?3:2):1],['happy',1]];
    if(big||Math.random()<.25)M.q.push([pk(['yay','yay2','fist']),1]);M.q.push(['bait',1])}
  M.miss=miss;M.endSaid=0;M.qi=-1;mioStep(s,t)}
function mioStep(s,t){const M=s.mio;M.qi++;const q=M.q&&M.q[M.qi];
  if(!q||!MJ[q[0]]){M.q=null;M.fish=null;M.m=M.pose==='sit'&&MJ.sit?(Math.random()<.5&&MJ.sit2?'sit2':'sit'):(Math.random()<.4&&MJ.wait?'wait':'stand');M.t0=t;M.next=t+rnd(45000,100000);M.st=t+rnd(60000,150000);return}
  M.m=q[0];M.t0=t;M.rep=q[1];const f=M.fish;
  if(M.m==='fight')mioSay(s,...pk(MIO_BIG));
  if(M.m==='lift'||M.m==='lift2'){if(f||!M.noneSaid){if(!f)M.noneSaid=1;const [en,ja]=f?pk(MIO_MISS):pk(MIO_NONE);setTimeout(()=>mioSay(s,en,ja),700)}try{RECENT.add('fishMio',{miss:1})}catch(e){}}
  if(M.m==='happy'&&f){img('assets/fish/'+f.id+'.png');splash(M.bx||tx(),s.P.wl*H,14,1.1);ring(M.bx||tx(),2);
    const [en,ja]=pk(MIO_GOT);const first=!(mioRec()||{c:{}}).c[f.id];
    mioSay(s,`${en} It's ${/^[aeiou]/i.test(f.en)?'an':'a'} ${f.en}!`,`${ja} ${f.ja}だ！`);M.gave=mioDone(s,f);
    try{RECENT.add('fishMio',{ja:f.ja,en:f.en,gave:M.gave,big:f.c!=='s'?1:0,first:first?1:0})}catch(e){}}
  if((BIGM[M.m]||M.m==='bait')&&f&&!M.miss&&!M.endSaid){M.endSaid=1;const [en,ja]=M.gave?pk(MIO_GIVE):pk(MIO_LET);setTimeout(()=>mioSay(s,en,ja),BIGM[M.m]?500:0)}
  else if(M.m==='bait'&&Math.random()<.3)setTimeout(()=>mioSay(s,...pk(MIO_BAIT)),1200)}
function drawMio(x,s,t,dt,WL){mioLoad();const M=s.mio,P=s.P;
  /* つぎの 動き */
  const busy=s.st==='bite'||s.st==='fight'||s.st==='land'||s.st==='escape';
  const m0=(P.mx!=null?P.mx:P.fx+.12)*W,my0=P.fy*H+(P.my!=null?P.my:8);
  if(!MT.arr)MT.arr=t+rnd(60000,180000);if(!MT.stay)MT.stay=t+rnd(180000,480000);
  if(!M.pose)M.pose=Math.random()<.35&&sitOk(s)?'sit':'up';if(M.pose==='sit'&&!sitOk(s))M.pose='up';if(!M.st)M.st=t+rnd(60000,150000);
  /* 勝手に 来る（夜中は 来ない）・勝手に 帰る（夜中に なったら 帰る） */
  if(!M.vis){if(t>MT.arr&&!busy&&mioAuto()&&MJ.walk)mioCome(s,t);else return}
  else if((M.mode==='fish'&&IDLE[M.m]&&!busy&&t>MT.stay)||(M.mode!=='go'&&!mioOk()))mioLeave(s,t);
  if(M.mode==='come'||M.mode==='go')return drawBrk(x,s,t,dt,WL,m0,my0);
  if(M.mode==='fish'&&IDLE[M.m]&&t>M.bk&&!busy){const B=brkStart(s,m0);if(B){M.mode='brk';M.B=B;brkNext(s,M,t,m0)}else M.bk=t+rnd(60000,120000)}
  if(M.mode==='brk')return drawBrk(x,s,t,dt,WL,m0,my0);
  if(M.m==='stand'&&M.pose==='sit'&&MJ.sit&&!M.q){M.m='sit';M.t0=t}
  /* その場で のび（立って・すわって） */
  if(IDLE[M.m]&&t>M.st&&!busy){const k=M.pose==='sit'&&fits(s,'sitstretch')?'sitstretch':'stretch';if(MJ[k]){M.q=[[k,2]];M.qi=-1;M.fish=null;mioStep(s,t)}else M.st=t+rnd(60000,150000)}
  if(IDLE[M.m]&&t>M.next){if(busy)M.next=t+rnd(8000,15000);else if(MJ.act&&MJ.happy){if(Math.random()<.3)M.pose=M.pose==='sit'||!sitOk(s)?'up':'sit';mioSeq(s,t)}}
  const J0=MJ[M.m];if(J0&&!IDLE[M.m]&&t-M.t0>J0.n*J0.ms*(M.rep||1))mioStep(s,t);
  const J=MJ[M.m]||MJ.stand;if(!J||!ok(J.im))return;
  /* 12/12 まつ 間は 1コマで 止める（GIFの コマごとに 竿の 形が ちがって ぷるぷる 見えた。 竿の 先が まん中に いちばん 近い コマ） */
  const fi=IDLE[M.m]&&J.hold!=null?J.hold:Math.floor((t-M.t0)/J.ms)%J.n,mx=mioX(s,M.m),my=my0+(SINK[M.m]||0)*MS,rod=ROD[M.m];
  if(BIGM[M.m])drawRest(x,s,t,WL,m0,my,M.bx);
  else if(!rod){/* 竿を 置いて いる あいだも 浮きは そのまま */const bx=M.bx||tx()-60;float(x,bx,WL-2+Math.sin(t/470+1.7)*2,s.night,t,true)}
  x.drawImage(J.im,fi*J.w,0,J.w,J.h,Math.round(mx-J.fx*MS),Math.round(my-J.fy*MS),Math.round(J.w*MS),Math.round(J.h*MS));
  /* よろこぶ ときは 魚を 頭の 横に 見せる */
  if(BIGM[M.m]&&M.fish){const im=img('assets/fish/'+M.fish.id+'.png'),len=M.fish.c==='b'?40:M.fish.c==='m'?32:26,bob=Math.sin(t/260)*3,fx_=mx+(J.r-J.fx)*MS+len*.6,fy_=my-J.fy*MS*.7+bob;
    if(ok(im)){const h=len*im.naturalHeight/im.naturalWidth;x.drawImage(im,fx_-len/2,fy_-h/2,len,h)}}
  if(!rod)return;
  const tp=J.tip&&J.tip[fi]||[J.w,0],tx_=mx+(tp[0]-J.fx)*MS,ty_=my+(tp[1]-J.fy)*MS;
  /* ミオの 浮き: 竿の 先の 少し 右（釣り人の 浮きより 手前） */
  const bx=M.bx=Math.min(tx_+(P.mb||70),tx()-50);
  x.strokeStyle='rgba(255,255,255,.8)';x.lineWidth=1.2;x.beginPath();
  if(rod==='slack'){const by=WL-2+Math.sin(t/470+1.7)*2;x.moveTo(tx_,ty_);x.quadraticCurveTo((tx_+bx)/2,Math.max(ty_,by)+18,bx,by-5);x.stroke();float(x,bx,by,s.night,t,true)}
  else if(rod==='taut'||rod==='fight'){/* ぴんと はった 糸が 水の 中へ */const fg=rod==='fight',k=((t-M.t0)/(J.n*J.ms*(M.rep||1))),ex=lerp(bx,bx-30,k)+(fg?Math.sin(t/140)*10:0),ey=WL+22-k*14+Math.sin(t/60)*2;
    x.moveTo(tx_,ty_);x.lineTo(ex,WL);x.stroke();x.strokeStyle='rgba(255,255,255,.45)';x.beginPath();x.moveTo(ex,WL);x.lineTo(ex,ey);x.stroke();
    if(Math.random()<dt*(fg?12:5))splash(ex,WL,fg?3:2,fg?.8:.5);if(Math.random()<dt*(fg?3:1.5))ring(ex,1)}
  else if(rod==='hook'){/* からっぽの はりが ぶらぶら */const sw=Math.sin(t/220)*5,hx=tx_+sw,hy=ty_+26;x.moveTo(tx_,ty_);x.lineTo(hx,hy);x.stroke();
    x.strokeStyle='#cfd6dc';x.lineWidth=1.4;x.beginPath();x.arc(hx-2,hy+2,3,0,Math.PI);x.stroke()}
  else{/* 魚が 水から 上がって 竿の 先に ぶらさがる */const k=Math.min(1,(t-M.t0)/1200),f=M.fish,len=f&&f.c==='b'?40:f&&f.c==='m'?34:30,fy0=WL,fy1=ty_+len*.9;
    const lx=lerp(bx-30,tx_+4,k),ly=lerp(fy0,fy1,k)-Math.sin(k*Math.PI)*40+(k>=1?Math.sin(t/240)*2:0);
    x.moveTo(tx_,ty_);x.lineTo(lx,ly-len*.3);x.stroke();
    const im=f&&img('assets/fish/'+f.id+'.png');x.save();x.translate(lx,ly);x.rotate(-1.35+Math.sin(t/200)*.2);
    if(ok(im)){const h=len*im.naturalHeight/im.naturalWidth;x.drawImage(im,-len/2,-h/2,len,h)}else blob(x,0,0,len,1,1,'#7aa6c8');x.restore()}}
/* よろこぶ あいだの 置き竿（竿立て）と 浮き */
function drawRest(x,s,t,WL,m0,my,bx0){const rx=m0+36,ty_=my-80,tx_=rx+30,bx=bx0||tx_+60,by=WL-2+Math.sin(t/470+1.7)*2;
  x.strokeStyle='#2c2c34';x.lineWidth=2.2;x.lineCap='round';x.beginPath();x.moveTo(rx,my);x.quadraticCurveTo(rx+10,my-50,tx_,ty_);x.stroke();
  x.fillStyle='#6a6a72';x.fillRect(rx-3,my-14,6,6);
  x.strokeStyle='rgba(255,255,255,.75)';x.lineWidth=1.1;x.beginPath();x.moveTo(tx_,ty_);x.quadraticCurveTo((tx_+bx)/2,Math.max(ty_,by)+18,bx,by-5);x.stroke();float(x,bx,by,s.night,t,true)}

/* 12/11 つりの 合間に ミオが 近くで 休む・ストレッチ（ユーザーの GIF 10本）。 竿は 置き竿に して 浮きは そのまま。
   ゆったり: 50〜160びょうに 1回・1回に 1つだけ（すわる・ねころぶ・うでのばし・前屈・木/戦士/犬の ポーズ・たまに ジャンプ）。
   足場の 右はし ge と 釣り人の 足もと の あいだに 入る ものだけ えらぶ（入らなければ 少し 歩いて よける） */
const BRK=[['hug',3,3],['rest',3,3],['zen',2,3],['snack',2.5,3],['arm',2,2],['sitstr',2,2],['tree',1.5,2],['dog',1,2],['cat',1,2],['cobra',1,2],['warrior',1,2],['jump',.4,1],['hop',.4,1],['pose',.4,1],['spin',.3,1],['cheer',.3,1]];
const BSAY={hug:[["Nice breeze…","風が 気持ちいい…"],["Let's take a little break.","ちょっと 休けい しよう。"]],rest:[["Ahh, I'm a little tired.","ふう、 ちょっと つかれた。"],["Look at the sky!","空、 見て！"]],
  arm:[["Stretch time!","ストレッチ タイム！"]],sitstr:[["Touch your toes!","つま先に タッチ！"]],tree:[["Tree pose! Can you do it?","木の ポーズ！ できる？"]],
  dog:[["Downward dog… feels good!","下向きの 犬の ポーズ… 気持ちいい〜"]],warrior:[["Warrior pose!","戦士の ポーズ！"]],jump:[["What a nice day!","いい 天気だね！"]],
  zen:[["Breathe in… breathe out…","すって… はいて…"]],snack:[["Snack time! Want some?","おやつ タイム！ 食べる？"],["Mmm, so good!","ん〜、 おいしい！"]],cat:[["Cat stretch… meow!","ねこの ストレッチ… にゃー！"]],cobra:[["Cobra pose! Look up!","コブラの ポーズ！ 上を 見て！"]],
  hop:[["La la la♪","ら ら ら♪"]],pose:[["I'm full of energy!","元気 いっぱい！"]],spin:[["Ta-da!","じゃーん！"]],cheer:[["Yay!","やったー！"]]};
const BK=n=>{const b=BRK.find(z=>z[0]===n);return MS*(b&&b[3]||1)};
const bw=(J,n)=>(J.r-J.l)/2*BK(n);
function brkStart(s,m0){const P=s.P,lo=P.fx*W+30,hi=(P.ge||P.fx+.17)*W;if(!MJ.front||!MJ.walk)return null;
  const L=BRK.filter(b=>{if(window.FSC_MIO_POSE&&b[0]!==window.FSC_MIO_POSE)return false;const J=MJ[b[0]];return J&&ok(J.im)&&hi-lo>=bw(J,b[0])*2});if(!L.length)return null;
  let r=Math.random()*L.reduce((a,b)=>a+b[1],0),b=L[0];for(const z of L){r-=z[1];if(r<=0){b=z;break}}
  const J=MJ[b[0]],hw=bw(J,b[0]),bx=Math.max(lo+hw,Math.min(hi-hw,m0));
  return {q:[['walk',bx],['front',1],[b[0],b[2]],['front',1],['walk',m0]],i:-1,x:m0,dir:1,a:b[0]}}
function brkNext(s,M,t,m0){const B=M.B;for(;;){B.i++;const q=B.q[B.i];if(!q&&M.mode==='go'){M.vis=false;M.mode='fish';return}if(!q){M.mode='fish';M.m='stand';M.t0=t;M.next=Math.max(M.next,t+rnd(20000,50000));M.bk=t+rnd(50000,160000);return}
    if(q[0]==='walk'&&Math.abs(q[1]-B.x)<3)continue;B.t0=t;
    if(BSAY[q[0]]&&Math.random()<.45){const [en,ja]=BSAY[q[0]][Math.random()*BSAY[q[0]].length|0];mioSay(s,en,ja)}
    if(BSAY[q[0]])try{RECENT.add('fishMio',{rest:q[0]})}catch(e){}
    return}}
function drawBrk(x,s,t,dt,WL,m0,my){const M=s.mio,B=M.B;
  /* 置き竿（竿立てに 立てた 竿）と 浮き */
  const rx=m0+8,ty_=my-80,tx_=rx+30,bx=M.bx||tx_+60,by=WL-2+Math.sin(t/470+1.7)*2;
  if(M.mode==='brk'){x.strokeStyle='#2c2c34';x.lineWidth=2.2;x.lineCap='round';x.beginPath();x.moveTo(rx,my);x.quadraticCurveTo(rx+10,my-50,tx_,ty_);x.stroke();
  x.fillStyle='#6a6a72';x.fillRect(rx-3,my-14,6,6);
  x.strokeStyle='rgba(255,255,255,.75)';x.lineWidth=1.1;x.beginPath();x.moveTo(tx_,ty_);x.quadraticCurveTo((tx_+bx)/2,Math.max(ty_,by)+18,bx,by-5);x.stroke();float(x,bx,by,s.night,t,true)}
  const q=B.q[B.i];if(!q)return;const nm=q[0],J=MJ[nm];if(!J||!ok(J.im))return brkNext(s,M,t,m0);
  let flip=false,ax;
  if(nm==='walk'){const d=q[1]-B.x,st=30*dt;B.dir=d<0?-1:1;flip=d>0;if(Math.abs(d)<=st){B.x=q[1];brkNext(s,M,t,m0)}else B.x+=Math.sign(d)*st}
  else if(t-B.t0>q[1]*J.n*J.ms){brkNext(s,M,t,m0)}
  const fi=Math.floor((t-B.t0)/J.ms)%J.n,cx=nm==='front'||nm==='walk'?J.fx:(J.l+J.r)/2,K=BK(nm),dw=Math.round(J.w*K),dh=Math.round(J.h*K);
  ax=B.x;x.save();x.translate(Math.round(ax),Math.round(my-J.g*K));if(flip){x.scale(-1,1)}
  x.drawImage(J.im,fi*J.w,0,J.w,J.h,Math.round(-cx*K),0,dw,dh);x.restore()}

/* 12/11 ミオが 歩いて 来る・帰る（ミオボタン・勝手にも）。 夜中（23〜6時）は 勝手には 来ない。 0〜5時は ボタンでも 来ない（FBUDDY.ok） */
const MT={arr:0,stay:0};
const mioOk=()=>{try{return FBUDDY.ok()}catch(e){return true}};
const mioAuto=()=>{let h=12;try{h=SCENE.dbg().gh}catch(e){}return h>=6&&h<23&&mioOk()};
const HI=[["Hi! Mind if I join you?","やっほー！ いっしょに つって いい？"],["Hey! How's the fishing?","おーい！ つれてる？"],["I brought my rod too!","わたしも 竿 もってきたよ！"]];
const BYE=[["I'll head back now. See you!","そろそろ 帰るね。 またね！"],["That was fun. Bye!","たのしかった。 バイバイ！"]];
function mioCome(s,t){const M=s.mio,P=s.P,m0=(P.mx!=null?P.mx:P.fx+.12)*W;try{FBUDDY.set(true)}catch(e){}
  M.vis=true;M.noneSaid=0;M.mode='come';M.B={q:[['walk',m0],[Math.random()<.5?'pose':'hop',1]],i:-1,x:-40,dir:1,come:1};brkNext(s,M,t,m0);
  const [en,ja]=HI[Math.random()*HI.length|0];setTimeout(()=>mioSay(s,en,ja),900);MT.stay=t+rnd(240000,600000);try{RECENT.add('fishMio',{come:1})}catch(e){}}
function mioLeave(s,t){const M=s.mio,P=s.P,m0=(P.mx!=null?P.mx:P.fx+.12)*W;try{FBUDDY.set(false)}catch(e){}
  const x0=M.mode==='brk'&&M.B?M.B.x:m0;M.mode='go';M.B={q:[['walk',-60]],i:-1,x:x0,dir:-1};brkNext(s,M,t,m0);
  let [en,ja]=mioOk()?BYE[Math.random()*BYE.length|0]:["It's late. Good night!","もう おそいね。 おやすみ！"];const dn=(mioRec()||{}).dn||0;
  if(dn&&mioOk()){en=`I caught ${dn===1?'one':dn} today. ${en}`;ja=`きょうは ${dn}ひき つれたよ。 ${ja}`}mioSay(s,en,ja);MT.arr=t+rnd(180000,420000)}

function float(x,bx,by,night,t,inWater){/* 浮き: 上が 赤・下が 白。 夜は 光る */
  if(night){x.save();x.globalAlpha=.45+.2*Math.sin(t/300);x.fillStyle='#b8ff7a';x.beginPath();x.arc(bx,by-4,9,0,7);x.fill();x.restore()}
  x.fillStyle=night?'#d9ff9c':'#e23a2a';x.fillRect(bx-3,by-11,6,7);x.fillStyle='#fff';x.fillRect(bx-3,by-4,6,inWater?3:6);
  x.fillStyle='#222';x.fillRect(bx-.5,by-14,1.5,3)}

/* 「なげる」を 絵の 中の 釣り人の 足もと（左）に おく ための 高さ（%） */
const castTop=spot=>{const P=SP[spot]||SP.rock;return Math.round((ET+OFF-CT+P.fy*H+8)/CH*1000)/10};
/* 釣り人の 頭の てっぺん（ファイト中の コマ）を 絵の わくの 割合で（まちがえた ことばを うかべる 12/12） */
const headPos=()=>{if(!S||!VW||!CH)return null;const P=S.P,ax=P.fx*W,oy=P.fy*H-angH()+4;const M=S.mio,mio=M&&M.vis&&M.mode!=='go'?(M.mode==='brk'&&M.B?M.B.x:(P.mx!=null?P.mx:P.fx+.12)*W)/VW:null;return {x:ax/VW,y:(ET+OFF-CT+oy)/CH,mio}};
/* わくの 大きさに あわせて 見える はんいを かえる（横長なら 絵を 右まで 見せる・もっと 横長なら 下を けずる） */
function fit(){if(!S)return;const cv=S.cv,cw=cv.clientWidth,ch=cv.clientHeight;if(!cw||!ch)return;const r=cw/ch,vw=Math.round((H+OFF)*r);
  let w,h;ET=EB=0;if(vw<=W){w=Math.max(520,vw);h=Math.round(w/r);CT=0;const ex=Math.max(0,h-(H+OFF));ET=ex;EB=0;h=H+OFF+ex}else{w=W;h=Math.round(W/r);CT=Math.round(Math.min(30,(H+OFF-h)*.5))}
  VW=w;CH=h;if(cv.width!==w||cv.height!==h){cv.width=w;cv.height=h;S.x.imageSmoothingEnabled=false}}
window.FSCENE={mioCome:()=>{if(S&&!S.mio.vis)mioCome(S,now())},mioLeave:()=>{if(S&&S.mio.vis)mioLeave(S,now())},mioHere:()=>!!(S&&S.mio.vis&&S.mio.mode!=='go'),env:envNow,envLabel:ENV_LABEL,mount,set,castTop,headPos,fit,prog(p,tense){if(!S)return;S.p=p;S.tense=!!tense},on:()=>!!S,mioGo:()=>{if(S)S.mio.next=0},mioRest:()=>{if(S)S.mio.bk=0},mioPose:p=>{if(S){S.mio.vis=true;S.mio.mode='fish';S.mio.q=null;S.mio.pose=p;S.mio.m=p==='sit'?'sit':'stand';S.mio.t0=now()}}};
})();
