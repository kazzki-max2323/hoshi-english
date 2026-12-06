/* 🎣 つりの 場面（game/fish-scene.js）FSCENE
   Gemini の ドット絵の 釣り場（assets/fishspot/<spot>.png 792x336・水の上と中の 断面）に
   釣り人（angler.png 3ポーズ）・竿・糸・浮き・魚影・しぶき を canvas で 動かす。
   fishing.js の .fshsea の 中に canvas を 入れる。 絵が 読めないときは 前の 見た目（絵文字）のまま。 */
(function(){
const W=792,H=336,OFF=40;let VW=600,CT=0,CH=H+OFF,ET=0,EB=0; /* ET・EB=縦長の わくで 上（空）と 下（海の底）を のばす 量 */ /* VW・CH は わくの 形に あわせて かわる（fit）。 CT=上を けずる 量 */ /* 絵は 792x336。 見せるのは 左 600 と 上に 空 40 */
/* 釣り場ごと: 水面 wl・釣り人の 足もと fx,fy・浮きを 落とす 所 tx（W,H に たいする わりあい） */
const SP={rock:{wl:.50,fx:.105,fy:.315,tx:.64},pier:{wl:.50,fx:.38,fy:.335,tx:.68},sand:{wl:.557,fx:.11,fy:.455,tx:.6},
  river:{wl:.557,fx:.11,fy:.44,tx:.6},sea:{wl:.557,fx:.085,fy:.43,tx:.6},cove:{wl:.50,fx:.12,fy:.395,tx:.64},
  stream:{wl:.555,fx:.1,fy:.31,tx:.62},deep:{wl:.50,fx:.085,fy:.40,tx:.6,dark:1},lake:{wl:.56,fx:.1,fy:.35,tx:.62},ice:{wl:.50,fx:.2,fy:.37,tx:.64}}; /* dark=もともと 夜の 絵（暗くしない・浮きは 光る） */
/* angler.png の コマ: w 幅・fx 足もと・gx,gy 手（竿の にぎり） */
const FR=[{x:0,w:64,fx:20.4,gx:61,gy:46.5},{x:67,w:58,fx:27,gx:16,gy:2},{x:128,w:89,fx:50.6,gx:71.5,gy:50}],FH=135,SC=.8;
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

function mount(sea,spot,night,ready){
  if(!sea)return;const bg=img('assets/fishspot/'+(SP[spot]?spot:'rock')+'.png');img('assets/fishspot/angler.png');
  let cv=sea.querySelector('canvas.fscv');
  if(!cv){cv=document.createElement('canvas');cv.className='fscv';cv.width=VW;cv.height=CH;sea.prepend(cv)}
  const go=()=>{if(!cv.isConnected)return;sea.classList.add('fsc');if(ready)setTimeout(ready,0)};
  if(ok(bg))go();else{bg.onload=go}
  const P=SP[spot]||SP.rock;
  const amb=[];const ids=(typeof FISH_LIST!=='undefined'?FISH_LIST:[]).filter(f=>!f.junk&&f.c!=='x'&&(!f.sp||f.sp.includes(spot))).map(f=>f.id);
  for(let i=0;i<3;i++)amb.push({id:ids[Math.floor(Math.random()*ids.length)]||'',x:rnd(.3,1)*VW,y:rnd(P.wl*H+40,H-30),v:rnd(10,22)*(Math.random()<.5?-1:1),len:rnd(26,44),ph:Math.random()*6});
  if(S&&S.raf)cancelAnimationFrame(S.raf);
  S={cv,x:cv.getContext('2d'),sea,spot,P,night:!!night||!!P.dark,bg,st:'idle',t0:now(),p:0,tense:false,amb,parts:[],rings:[],fish:null,
    fx:0,fy:0,shake:0,flash:0,hit:0,kick:0,bubbles:[],last:now(),stars:Array.from({length:22},()=>[Math.random()*VW,Math.random()*P.wl*H*.8-OFF,Math.random()*6])};
  S.x.imageSmoothingEnabled=false;
  const loop=()=>{if(!S||S.cv!==cv)return;if(!cv.isConnected){S=null;return}S.raf=requestAnimationFrame(loop);draw()};loop()}

/* ---------------------------------------------------------------- 状態 */
function set(st,o){if(!S)return;const t=now();o=o||{};
  if(st==='cast'){S.st='cast';S.t0=t;S.fish=null;S.p=0;S.tense=false}
  else if(st==='come'){S.fish={c:o.c||'s',r:o.r||1,id:o.id,glow:(o.r||1)>=4,x:VW+60,y:H-30,tx:0,ty:0,t0:t,dur:o.ms||1800};S.st='come'}
  else if(st==='bite'){S.st='bite';S.t0=t;S.hit=t;S.flash=1;S.shake=1;splash(S.bx,S.P.wl*H,14,1.3);ring(S.bx,2)}
  else if(st==='fight'){S.st='fight'}
  else if(st==='reel'){S.kick=1;S.kdir=1;splash(lineX(),S.P.wl*H,4,.7)}
  else if(st==='pull'){S.kick=1;S.kdir=-1;S.shake=.6;splash(lineX(),S.P.wl*H,10,1.1)}
  else if(st==='land'){S.st='land';S.t0=t;S.land=o.x;S.flash=.7;const f=S.fish||{x:tx(),y:S.P.wl*H+30};S.lx=f.x;S.ly=S.P.wl*H;splash(S.lx,S.ly,22,1.6);ring(S.lx,3);
    if(o.x&&o.x.id)img('assets/fish/'+o.x.id+'.png')}
  else if(st==='escape'){S.st='escape';S.t0=t;const f=S.fish;if(f){S.ex=f.x;S.ey=f.y}splash(lineX(),S.P.wl*H,8,1)}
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
  /* 夜 */
  if(s.night&&!P.dark){x.fillStyle='rgba(10,16,48,.58)';x.fillRect(-10,-ET-OFF-10,VW+20,CH+ET+OFF+40);
    x.fillStyle='#fff';s.stars.forEach(([a,b,ph])=>{x.globalAlpha=.4+.4*Math.sin(t/600+ph);x.fillRect(a|0,b|0,2,2)});x.globalAlpha=1}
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
  if(s.st==='escape'&&t-s.t0>1600){s.st='idle';s.fish=null}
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
  const tipx=tipx0+bend*28,tipy=tipy0+bend*46;
  if(ok(an)){x.drawImage(an,F.x,0,F.w,FH,ox,oy,F.w*sc,FH*sc)}
  x.strokeStyle='#3a2414';x.lineWidth=4;x.lineCap='round';x.beginPath();x.moveTo(gx,gy);
  x.quadraticCurveTo(gx+Math.cos(ang)*L*.6,gy+Math.sin(ang)*L*.6,tipx,tipy);x.stroke();
  x.strokeStyle='#c9a46a';x.lineWidth=2;x.stroke();
  x.fillStyle='#d23c2c';x.fillRect(gx+Math.cos(ang)*12-2,gy+Math.sin(ang)*12-2,5,5);

  /* 糸・浮き */
  const TX=tx();if(s.bx==null)s.bx=TX;
  const lc=s.tense?(Math.sin(t/70)>0?'rgba(255,120,110,.95)':'rgba(255,255,255,.9)'):'rgba(255,255,255,.85)';
  x.strokeStyle=lc;x.lineWidth=1.4;
  let by=null,bx=null;
  if(s.st==='idle'){bx=tipx+2;by=tipy+38+Math.sin(t/500)*2;x.beginPath();x.moveTo(tipx,tipy);x.lineTo(bx,by-6);x.stroke();float(x,bx,by,s.night,t,false)}
  else if(s.st==='cast'||s.st==='come'){
    const fl=(ct-.55)/.75;s.bx=TX;
    if(s.st==='cast'&&fl<1){if(fl>0){bx=lerp(tipx,TX,fl);by=lerp(tipy,WL,fl)-Math.sin(fl*Math.PI)*110;x.beginPath();x.moveTo(tipx,tipy);x.quadraticCurveTo((tipx+bx)/2,Math.min(tipy,by)-20,bx,by);x.stroke();float(x,bx,by,s.night,t,false)}
      else{bx=tipx;by=tipy+14;x.beginPath();x.moveTo(tipx,tipy);x.lineTo(bx,by);x.stroke()}}
    else{if(!s.landed&&s.st==='cast'){s.landed=1;splash(TX,WL,8,.8);ring(TX,2);try{SFX&&SFX.splash&&SFX.splash()}catch(e){}}
      bx=TX;by=WL-2+Math.sin(t/420)*2;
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

  /* HIT！ */
  if(s.hit&&t-s.hit<1100){const k=(t-s.hit)/1100,z=k<.15?lerp(2.2,1,k/.15):1;x.save();x.globalAlpha=k>.75?(1-k)/.25:1;x.translate(VW/2,H*.28);x.scale(z,z);
    x.font='900 64px "Arial Black",sans-serif';x.textAlign='center';x.textBaseline='middle';x.lineWidth=10;x.strokeStyle='#5a1408';x.strokeText('HIT!',0,0);x.fillStyle='#ffd23c';x.fillText('HIT!',0,0);x.restore()}
  else s.hit=0;
  x.restore();
  if(s.flash>0){x.fillStyle=`rgba(255,255,255,${s.flash*.6})`;x.fillRect(0,0,VW,CH);s.flash=Math.max(0,s.flash-dt*4)}}

function float(x,bx,by,night,t,inWater){/* 浮き: 上が 赤・下が 白。 夜は 光る */
  if(night){x.save();x.globalAlpha=.45+.2*Math.sin(t/300);x.fillStyle='#b8ff7a';x.beginPath();x.arc(bx,by-4,9,0,7);x.fill();x.restore()}
  x.fillStyle=night?'#d9ff9c':'#e23a2a';x.fillRect(bx-3,by-11,6,7);x.fillStyle='#fff';x.fillRect(bx-3,by-4,6,inWater?3:6);
  x.fillStyle='#222';x.fillRect(bx-.5,by-14,1.5,3)}

/* 「なげる」を 絵の 中の 釣り人の 足もと（左）に おく ための 高さ（%） */
const castTop=spot=>{const P=SP[spot]||SP.rock;return Math.round((ET+OFF-CT+P.fy*H+8)/CH*1000)/10};
/* わくの 大きさに あわせて 見える はんいを かえる（横長なら 絵を 右まで 見せる・もっと 横長なら 下を けずる） */
function fit(){if(!S)return;const cv=S.cv,cw=cv.clientWidth,ch=cv.clientHeight;if(!cw||!ch)return;const r=cw/ch,vw=Math.round((H+OFF)*r);
  let w,h;ET=EB=0;if(vw<=W){w=Math.max(520,vw);h=Math.round(w/r);CT=0;const ex=Math.max(0,h-(H+OFF));ET=ex;EB=0;h=H+OFF+ex}else{w=W;h=Math.round(W/r);CT=Math.round(Math.min(30,(H+OFF-h)*.5))}
  VW=w;CH=h;if(cv.width!==w||cv.height!==h){cv.width=w;cv.height=h;S.x.imageSmoothingEnabled=false}}
window.FSCENE={mount,set,castTop,fit,prog(p,tense){if(!S)return;S.p=p;S.tense=!!tense},on:()=>!!S};
})();
