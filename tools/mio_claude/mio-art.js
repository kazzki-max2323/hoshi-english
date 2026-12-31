/* ミオの 絵を Claude が コードで 描く（12/31）。 ブラウザの canvas で 1コマずつ 描いて、 render.js が PNG に する。
   ポーズ = 関節の 位置（腰 P・むね C・頭 H・うで a/b・あし a/b）＋ 顔の 向き（view: 0=正面, +=右, π=うしろ）＋ 表情。
   a = 画面の 左がわの 手足、 b = 右がわ。 y は 上が マイナス、 足もと (0,0)。 */
(function(G){
const TAU=Math.PI*2;
/* ---------- 体の 大きさ（高さ 約196） ---------- */
const B={thigh:43,shin:42,uarm:27,farm:25,torso:46,neck:6,headR:19.5,headRy:21,shW:16.5,waW:11,hiW:15.5};
const SK='#ffe3cf',SK2='#f4c3a6',SKL='#c98a6a',LINE='#4a3040';
/* ---------- 色の ユーティリティ ---------- */
function hx(c){c=c.replace('#','');if(c.length===3)c=c.split('').map(x=>x+x).join('');return [0,2,4].map(i=>parseInt(c.substr(i,2),16))}
function rgb(a){return '#'+a.map(v=>Math.max(0,Math.min(255,Math.round(v))).toString(16).padStart(2,'0')).join('')}
function mix(c1,c2,t){const a=hx(c1),b=hx(c2);return rgb(a.map((v,i)=>v+(b[i]-v)*t))}
const dk=(c,t=.22)=>mix(c,'#3a2440',t),lt=(c,t=.3)=>mix(c,'#ffffff',t),ol=c=>mix(c,'#3a2232',.55);
/* ---------- ベクトル ---------- */
const add=(p,q)=>[p[0]+q[0],p[1]+q[1]],sub=(p,q)=>[p[0]-q[0],p[1]-q[1]],mul=(p,k)=>[p[0]*k,p[1]*k],len=p=>Math.hypot(p[0],p[1]);
const lerp=(p,q,t)=>[p[0]+(q[0]-p[0])*t,p[1]+(q[1]-p[1])*t],nrm=p=>{const l=len(p)||1;return [p[0]/l,p[1]/l]},perp=p=>[-p[1],p[0]];
const pol=(a,r)=>[Math.sin(a)*r,Math.cos(a)*r];   // a=0 で 真下
/* ---------- 形を 描く ---------- */
function cap(c,p1,p2,r1,r2,fill,o){o=o||{};const d=sub(p2,p1),a=Math.atan2(d[1],d[0]);
  c.beginPath();c.arc(p1[0],p1[1],r1,a+Math.PI/2,a-Math.PI/2);c.arc(p2[0],p2[1],r2,a-Math.PI/2,a+Math.PI/2);c.closePath();
  if(o.grad!==false){const n=perp(nrm(d)),m=lerp(p1,p2,.5),R=Math.max(r1,r2),g=c.createLinearGradient(m[0]-n[0]*R,m[1]-n[1]*R,m[0]+n[0]*R,m[1]+n[1]*R);
    const s=o.sh||1;g.addColorStop(0,s>0?lt(fill,.12):dk(fill,.18));g.addColorStop(.55,fill);g.addColorStop(1,s>0?dk(fill,.2):lt(fill,.1));c.fillStyle=g}else c.fillStyle=fill;
  c.fill();if(o.line!==false){c.strokeStyle=o.lc||ol(fill);c.lineWidth=o.lw||1;c.stroke()}}
function capPath(c,p1,p2,r1,r2){const d=sub(p2,p1),a=Math.atan2(d[1],d[0]);c.beginPath();c.arc(p1[0],p1[1],r1,a+Math.PI/2,a-Math.PI/2);c.arc(p2[0],p2[1],r2,a-Math.PI/2,a+Math.PI/2);c.closePath()}
/* つながった 手足（ふちどりを 先に まとめて 描くので つなぎ目の 線が 出ない） */
function limb(c,pts,rs,fill,lc){c.fillStyle=lc||ol(fill);for(let i=0;i<pts.length-1;i++){capPath(c,pts[i],pts[i+1],rs[i]+1,rs[i+1]+1);c.fill()}
  for(let i=0;i<pts.length-1;i++)cap(c,pts[i],pts[i+1],rs[i],rs[i+1],fill,{line:false})}
function poly(c,pts,fill,o){o=o||{};c.beginPath();pts.forEach((p,i)=>i?c.lineTo(p[0],p[1]):c.moveTo(p[0],p[1]));c.closePath();c.fillStyle=fill;c.fill();if(o.line!==false){c.strokeStyle=o.lc||ol(typeof fill==='string'?fill:'#888');c.lineWidth=o.lw||1;c.lineJoin='round';c.stroke()}}
/* なめらかな 閉じた 形（点を とおる 2次の 曲線） */
function smooth(c,pts){const n=pts.length;c.beginPath();const m0=lerp(pts[n-1],pts[0],.5);c.moveTo(m0[0],m0[1]);
  for(let i=0;i<n;i++){const p=pts[i],q=pts[(i+1)%n],m=lerp(p,q,.5);c.quadraticCurveTo(p[0],p[1],m[0],m[1])}c.closePath()}
function blob(c,pts,fill,o){o=o||{};smooth(c,pts);c.fillStyle=fill;c.fill();if(o.line!==false){c.strokeStyle=o.lc||ol(typeof fill==='string'?fill:'#888');c.lineWidth=o.lw||1;c.lineJoin='round';c.stroke()}}
function ell(c,x,y,rx,ry,fill,o){o=o||{};c.beginPath();c.ellipse(x,y,Math.max(.1,rx),Math.max(.1,ry),o.rot||0,0,TAU);if(fill){c.fillStyle=fill;c.fill()}if(o.line){c.strokeStyle=o.line;c.lineWidth=o.lw||1;c.stroke()}}
/* もよう（服の 中だけに 描く） */
function pattern(c,kind,col,box){const [x0,y0,x1,y1]=box;c.save();
  if(kind==='check'){c.globalAlpha=.32;c.fillStyle=col;for(let x=x0-40;x<x1+40;x+=7)c.fillRect(x,y0-40,3,y1-y0+80);for(let y=y0-40;y<y1+40;y+=7)c.fillRect(x0-40,y,x1-x0+80,3)}
  else if(kind==='flower'){for(let y=y0-10,r=0;y<y1+10;y+=9,r++)for(let x=x0-10+(r%2)*5;x<x1+10;x+=10){c.fillStyle=col;for(let k=0;k<5;k++){const a=k/5*TAU;ell(c,x+Math.cos(a)*1.4,y+Math.sin(a)*1.4,1.1,1.1,col)}ell(c,x,y,.9,.9,'#ffe08a')}}
  else if(kind==='dots'){c.fillStyle=col;for(let y=y0-10,r=0;y<y1+10;y+=7,r++)for(let x=x0-10+(r%2)*3.5;x<x1+10;x+=7){ell(c,x,y,1.3,1.3,col)}}
  else if(kind==='emb'){/* 花の ししゅう（すこしだけ） */box[4].forEach(([x,y])=>{for(let k=0;k<5;k++){const a=k/5*TAU;ell(c,x+Math.cos(a)*2,y+Math.sin(a)*2,1.5,1.5,col)}ell(c,x,y,1.1,1.1,'#ffd36a');c.strokeStyle='#7aa86a';c.lineWidth=.9;c.beginPath();c.moveTo(x,y+2);c.quadraticCurveTo(x+2,y+6,x+4,y+8);c.stroke()})}
  else if(kind==='denim'){c.globalAlpha=.12;c.strokeStyle='#fff';c.lineWidth=.6;for(let x=x0-60;x<x1+60;x+=2.5){c.beginPath();c.moveTo(x,y0-10);c.lineTo(x+(y1-y0+20)*.5,y1+10);c.stroke()}}
  c.restore()}
/* ---------- 足の IK（腰 h から 足首 f まで、 ひざの 向き s=+1 右/-1 左） ---------- */
function ik(h,f,L1,L2,s){const d=sub(f,h);let D=len(d);const mx=L1+L2-.01;let ff=f;if(D>mx){ff=add(h,mul(nrm(d),mx));D=mx}
  const a=(L1*L1-L2*L2+D*D)/(2*D),hh=Math.sqrt(Math.max(0,L1*L1-a*a)),u=nrm(sub(ff,h)),m=add(h,mul(u,a)),pp=perp(u);
  /* s: ひじ・ひざを 出す 画面の 向き（-1=左 / +1=右）。 上下に のびる ときは x で、 横に のびる ときは 下（+1）/上（-1）で えらぶ */
  const want=-s,sg=Math.abs(pp[0])>.35?Math.sign(pp[0])*want:Math.sign(pp[1]||1)*want,k=add(m,mul(pp,hh*sg));return [k,ff]}
/* ---------- うで（かた sh から、 a1=かたの 角度・a2=ひじの 曲げ。 0=真下、 +=画面の 右へ ふる） ---------- */
function arm(sh,a1,a2){const e=add(sh,pol(a1,B.uarm)),h=add(e,pol(a1+a2,B.farm));return [e,h]}

/* ========== 見た目（服・髪） ========== */
const HAIR='#9a5a34',HAIR2='#6e3a22',HAIRL='#c98552';
const LOOKS={
 whiteskirt_bob:{hair:'bob',top:{c:'#fbf8f1',neck:'cami',sl:'none',lace:1},bot:{t:'skirt',c:'#fbf8f1',len:34,fl:11},shoe:{c:'#8a5a3a',t:'sandal'}},
 whiteskirt_longwave:{hair:'long',top:{c:'#fbf8f1',neck:'cami',sl:'none',lace:1},bot:{t:'skirt',c:'#fbf8f1',len:34,fl:11},shoe:{c:'#8a5a3a',t:'sandal'}},
 tankdenim_longwave:{hair:'long',top:{c:'#fbf8f1',neck:'tank',sl:'none'},bot:{t:'shorts',c:'#5a7fb0',len:7,pat:'denim'},shoe:{c:'#8a5a3a',t:'sandal'}},
 denimjumper_bobband:{hair:'bob',acc:'bandana',top:{c:'#fbf6ea',neck:'round',sl:'short'},jumper:{c:'#4f74a6',len:40},shoe:{c:'#8a5a3a',t:'sandal'}},
 pajama_bob:{hair:'bob',top:{c:'#bcd6f0',neck:'collar',sl:'long',pat:'dots',pc:'#e8f2ff',btn:1},bot:{t:'pants',c:'#bcd6f0',pat:'dots',pc:'#e8f2ff'},shoe:{c:'#f4f4f8',t:'slipper'}},
 flowerdress_bob:{hair:'bob',top:{c:'#fbeedd',neck:'collar',sl:'puff',pat:'flower',pc:'#e9a0a0',belt:'#c98a6a'},bot:{t:'skirt',c:'#fbeedd',len:38,fl:15,pat:'flower',pc:'#e9a0a0'},shoe:{c:'#8a5a3a',t:'sandal'}},
 apron_bob:{hair:'bob',acc:'clip',top:{c:'#fbfbf7',neck:'round',sl:'short'},bot:{t:'skirt',c:'#2c3a62',len:30,fl:9,pleat:1},apron:{c:'#e9d4ae',pat:'check',pc:'#a88a5e',len:40},shoe:{c:'#7a4a2a',t:'sandal'}},
 seatee_bob:{hair:'bob',acc:'flower',top:{c:'#ffffff',neck:'round',sl:'short',loose:1,knot:1},bot:{t:'skirt',c:'#ff9a5c',len:30,fl:8,pat:'flower',pc:'#ffd06a',tie:1},shoe:{c:'#e8b070',t:'sandal'}},
 flowerapron_pony:{hair:'pony',top:{c:'#f6eee2',neck:'off',sl:'long'},bot:{t:'skirt',c:'#3a2c30',len:36,fl:10},apron:{c:'#efe4d2',pat:'emb',pc:'#e48a8a',len:44,bib:1},shoe:{c:'#5a3a2a',t:'sandal'}},
 santacoat_bob:{hair:'bob',acc:'santa',top:{c:'#c8283a',neck:'fur',sl:'long',fur:1,belt:'#2a1a1a',holly:1},bot:{t:'skirt',c:'#c8283a',len:36,fl:13,fur:1},shoe:{c:'#7a1a24',t:'boot'}},
 bath:{hair:'bob',acc:'towel',top:{c:'#a9c8f0',neck:'collar',sl:'long',pat:'dots',pc:'#ffffff',btn:1},bot:{t:'pants',c:'#a9c8f0',pat:'dots',pc:'#ffffff'},shoe:{c:'#bcd0f0',t:'slipper'},steam:1},
 shirt:{hair:'bob',top:{c:'#fdfdfb',neck:'collar',sl:'roll',long:1,btn:1},bot:{t:'shorts',c:'#9aa0a8',len:16},shoe:{c:'#f2c6c6',t:'slipper'}},
 fishcap_pony:{hair:'pony',acc:'cap',top:{c:'#fdfdfb',neck:'tank',sl:'none'},bot:{t:'shorts',c:'#2a2a33',len:12,stripe:'#ffffff'},shoe:{c:'#e8eef2',t:'sneaker',c2:'#4aa0a0'}},
};

/* ========== 描く ========== */
function draw(c,P,L){
  const v=P.view||0,sv=Math.sin(v),cv=Math.cos(v),back=cv<-.05,side=Math.abs(sv);
  const S=P.parts;   // 関節
  c.lineCap='round';c.lineJoin='round';
  const zBack=[],zFront=[];
  /* 横向きの ときは 奥の 手足を 体の うしろに */
  const farA=sv>.25?'a':sv<-.25?'b':null;
  /* うしろ髪 */
  if(!back)hairBack(c,P,L);
  if(P.prop&&P.prop.behind)P.prop.behind(c,P,L);
  if(farA){armDraw(c,P,L,farA,true);legDraw(c,P,L,farA,true)}
  if(back){/* うしろ向き: 手足→体→頭 */}
  ['a','b'].forEach(k=>{if(k!==farA)legDraw(c,P,L,k)});
  bottomDraw(c,P,L);
  torsoDraw(c,P,L);
  if(L.apron)apronDraw(c,P,L);
  ['a','b'].forEach(k=>{if(k!==farA&&!(P.armBack&&P.armBack[k]))armDraw(c,P,L,k)});
  headDraw(c,P,L);
  if(back)hairBack(c,P,L,true);
  ['a','b'].forEach(k=>{if(P.armFront&&P.armFront[k])armDraw(c,P,L,k)});
  if(P.prop&&P.prop.front)P.prop.front(c,P,L);
}
/* ----- 体の 線（むね・腰の はば） ----- */
function torsoFrame(P){const v=P.view||0,sv=Math.sin(v),cv=Math.cos(v),w=.62+.38*Math.abs(cv);
  const Pp=P.P,C=P.C,u=nrm(sub(C,Pp)),n=perp(u);   // n は 画面の 左がわ…右がわ
  const N=n;   // 右がわ（u が 上向きの とき、 perp(u)=[-u1,u0] は 左 → 反転）
  const sh=(k,W,p)=>add(p,mul(N,k*W*w));
  const waist=lerp(Pp,C,.32);
  return {u,N,w,sv,cv,shL:sh(-1,B.shW,C),shR:sh(1,B.shW,C),waL:sh(-1,B.waW,waist),waR:sh(1,B.waW,waist),hiL:sh(-1,B.hiW,Pp),hiR:sh(1,B.hiW,Pp),waist,
    hipJ:k=>add(Pp,mul(N,(k==='a'?-1:1)*8.5*w)),shJ:k=>add(C,mul(N,(k==='a'?-1:1)*(B.shW-3.5)*w))}}
function legDraw(c,P,L,k,far){const T=torsoFrame(P),hip=T.hipJ(k),kn=P.parts['l'+k][0],ft=P.parts['l'+k][1],b=L.bot||{},sh=L.shoe;
  const sk=far?dk(SK,.12):SK;
  if(b.t==='pants'){limb(c,[hip,kn,ft],[7.6,5.8,4.6],far?dk(b.c,.1):b.c);
    if(b.pat){c.save();c.beginPath();c.moveTo(...hip);c.lineTo(...kn);c.lineTo(...ft);c.lineWidth=10;c.strokeStyle='#0000';c.stroke();c.restore()}
    ell(c,ft[0],ft[1]-3,4.6,2,dk(b.c,.08))}
  else{limb(c,[hip,lerp(hip,kn,.55),kn,lerp(kn,ft,.3),ft],[7.4,5.6,4.3,4.4,3],sk,SKL);
    if(b.t==='shorts'){const e=lerp(hip,kn,Math.min(.9,b.len/B.thigh+.1)),nn=nrm(perp(sub(e,hip))),h0=add(hip,mul(nrm(sub(hip,e)),3));poly(c,[add(h0,mul(nn,8.4)),add(e,mul(nn,7.2)),add(e,mul(nn,-7.2)),add(h0,mul(nn,-8.4))],far?dk(b.c,.1):b.c);if(b.stripe){c.strokeStyle=b.stripe;c.lineWidth=1;c.beginPath();const n=nrm(perp(sub(e,hip)));c.moveTo(...add(e,mul(n,6)));c.lineTo(...add(e,mul(n,-6)));c.stroke()}
      if(b.pat==='denim'){c.save();c.strokeStyle='#d8e4f4';c.lineWidth=.8;c.setLineDash([1.5,1.5]);const n=nrm(perp(sub(e,hip)));c.beginPath();c.moveTo(...add(e,mul(n,5.5)));c.lineTo(...add(e,mul(n,-5.5)));c.stroke();c.restore()}}}
  shoeDraw(c,P,L,k,ft,far)}
function shoeDraw(c,P,L,k,ft,far){const s=L.shoe,sv=Math.sin(P.view||0),dir=Math.abs(sv)>.3?Math.sign(sv):0,fr=P.parts['f'+k]||0;   // fr: つまさきの 上げ下げ
  const col=far?dk(s.c,.12):s.c;c.save();c.translate(ft[0],ft[1]);c.rotate(fr);
  const fx=dir*4,rx=dir?7.5:4.6,ry=3.2;
  if(s.t==='sandal'){ell(c,fx,1,rx,ry*.8,SK,{line:SKL});c.strokeStyle=col;c.lineWidth=2;c.beginPath();c.moveTo(fx-rx*.6,-.3);c.lineTo(fx+rx*.6,-.3);c.stroke();ell(c,fx,3.2,rx+.6,1.4,dk(col,.1))}
  else if(s.t==='slipper'){ell(c,fx,1.3,rx+.6,ry+.2,col,{line:ol(col)});ell(c,fx,0,rx*.6,ry*.55,lt(col,.4))}
  else if(s.t==='boot'){cap(c,[0,-11],[0,-1],4.6,4.4,col,{});ell(c,fx,.8,rx+.4,ry+.1,col,{line:ol(col)});ell(c,0,-11.5,5.4,2.4,'#ffffff',{line:'#d8d0d0'})}
  else{ell(c,fx,.6,rx+.8,ry+.4,col,{line:ol(col)});c.fillStyle=s.c2||'#888';c.fillRect(fx-rx,1.6,rx*2,1.4);ell(c,fx+dir*2,-1,rx*.5,1.4,lt(col,.5))}
  c.restore()}
function armDraw(c,P,L,k,far){const T=torsoFrame(P),sh=T.shJ(k),[el,hd]=P.parts['a'+k],t=L.top,sk=far?dk(SK,.12):SK,tc=far?dk(t.c,.1):t.c;
  limb(c,[sh,el,hd],[4.5,3.6,2.9],sk,SKL);
  const sl=t.sl;
  if(sl==='short')cap(c,add(sh,mul(sub(el,sh),-.1)),lerp(sh,el,.5),6,5.2,tc);
  else if(sl==='puff'){ell(c,...lerp(sh,el,.22),6.4,6,tc,{line:ol(tc)});}
  else if(sl==='long'||sl==='roll'){limb(c,[sh,el,sl==='roll'?lerp(el,hd,.45):lerp(el,hd,.88)],[5.2,4.5,4.3],tc);const cf=lerp(el,hd,sl==='roll'?.45:.86);
    if(t.fur){cap(c,lerp(el,hd,.78),lerp(el,hd,.95),4.8,4.8,'#ffffff',{lc:'#d8d0d0'})}else if(sl==='roll'){cap(c,lerp(el,hd,.3),cf,4.9,4.6,lt(tc,.2))}
    if(sl==='long'&&L.top.neck==='off'){}}
  /* 手 */
  const hs=P.parts['h'+k]||'fist',dir=nrm(sub(hd,el));
  if(hs==='open'){ell(c,hd[0]+dir[0]*2,hd[1]+dir[1]*2,3.6,4.4,sk,{line:SKL,rot:Math.atan2(dir[1],dir[0])-Math.PI/2})}
  else ell(c,hd[0]+dir[0]*1.6,hd[1]+dir[1]*1.6,3.3,3.5,sk,{line:SKL})}
/* ----- 下（スカート・ショートパンツの 腰まわり） ----- */
function bottomDraw(c,P,L){const T=torsoFrame(P),b=L.bot||{};
  if(b.t==='skirt'||L.jumper){const len=L.jumper?L.jumper.len:b.len,fl=L.jumper?7:b.fl,col=L.jumper?L.jumper.c:b.c;skirt(c,P,T,len,fl,col,b,L)}
  if(L.pareo){const p=L.pareo;const top=lerp(T.hiL,T.hiR,.5),sw=P.sk||0;c.save();
    blob(c,[add(T.waL,[-1,3]),add(T.waR,[1,3]),add(T.hiR,[5+sw,22]),add(T.hiR,[0+sw,30]),add(T.hiL,[6+sw,26]),add(T.hiL,[-4+sw,14])],p.c);
    c.save();smooth(c,[add(T.waL,[-1,3]),add(T.waR,[1,3]),add(T.hiR,[5+sw,22]),add(T.hiR,[0+sw,30]),add(T.hiL,[6+sw,26]),add(T.hiL,[-4+sw,14])]);c.clip();pattern(c,'flower',p.pc,[top[0]-30,top[1]-20,top[0]+30,top[1]+40]);c.restore();
    ell(c,T.hiR[0]-1,T.hiR[1]+1,3,2.4,dk(p.c,.1),{line:ol(p.c)});c.restore()}
  if(b.t==='shorts'||b.t==='pants'){poly(c,[T.waL,T.waR,add(T.hiR,[1,4]),add(T.hiL,[-1,4])],b.c,{line:false});}}
function skirt(c,P,T,len,fl,col,b,L){const sw=P.sk||0,top0=T.waL,top1=T.waR;
  /* すその まん中は 腰から 真下（重力）。 足の ひらきで はばが 広がる */
  const la=P.parts.la[0],lb=P.parts.lb[0],spread=Math.max(0,Math.abs(lb[0]-la[0])-10)*.35;
  const hipC=lerp(T.hiL,T.hiR,.5),hem=[hipC[0]+sw,hipC[1]+len-12],hw=T.w*(B.hiW+fl)+spread;
  const pts=[add(top0,[0,0]),add(top1,[0,0]),add(T.hiR,[2,4]),[hem[0]+hw,hem[1]-2],[hem[0]+hw*.5,hem[1]+2],[hem[0],hem[1]+1],[hem[0]-hw*.5,hem[1]+2],[hem[0]-hw,hem[1]-2],add(T.hiL,[-2,4])];
  c.beginPath();c.moveTo(...top0);c.lineTo(...top1);c.quadraticCurveTo(T.hiR[0]+3,T.hiR[1]+2,hem[0]+hw,hem[1]-1);
  const k=P.hem||0;c.quadraticCurveTo(hem[0]+hw*.5,hem[1]+5+k,hem[0],hem[1]+2);c.quadraticCurveTo(hem[0]-hw*.5,hem[1]+5-k,hem[0]-hw,hem[1]-1);c.quadraticCurveTo(T.hiL[0]-3,T.hiL[1]+2,...top0);c.closePath();
  const g=c.createLinearGradient(hem[0]-hw,0,hem[0]+hw,0);g.addColorStop(0,lt(col,.08));g.addColorStop(.6,col);g.addColorStop(1,dk(col,.16));c.fillStyle=g;c.fill();
  c.save();c.clip();
  if(b&&b.pat&&!L.jumper)pattern(c,b.pat,b.pc,[hem[0]-hw-5,top0[1]-5,hem[0]+hw+5,hem[1]+8]);
  if(L.jumper)pattern(c,'denim',0,[hem[0]-hw-5,top0[1]-60,hem[0]+hw+5,hem[1]+8]);
  /* ひだ */
  c.strokeStyle=dk(col,b&&b.pleat?.3:.14);c.lineWidth=b&&b.pleat?1:.8;const nP=b&&b.pleat?6:3;for(let i=1;i<nP;i++){const t=i/nP;c.beginPath();c.moveTo(...lerp(top0,top1,t));c.lineTo(hem[0]-hw+hw*2*t,hem[1]+3);c.stroke()}
  if(b&&b.fur){c.fillStyle='#ffffff';c.fillRect(hem[0]-hw-4,hem[1]-4,hw*2+8,10)}
  c.restore();c.strokeStyle=ol(col);c.lineWidth=1;c.stroke();
  if(b&&b.tie){ell(c,T.hiR[0]+1,T.hiR[1]+2,3.2,2.4,dk(col,.1),{line:ol(col)});c.strokeStyle=ol(col);c.lineWidth=1;c.fillStyle=col;c.beginPath();c.moveTo(T.hiR[0]+1,T.hiR[1]+3);c.lineTo(T.hiR[0]+5+sw,T.hiR[1]+16);c.lineTo(T.hiR[0]+1+sw,T.hiR[1]+17);c.closePath();c.fill();c.stroke()}
  if(b&&b.fur){c.strokeStyle='#d8d0d0';c.lineWidth=.8;c.beginPath();c.moveTo(hem[0]-hw+1,hem[1]-4);c.quadraticCurveTo(hem[0],hem[1]-2,hem[0]+hw-1,hem[1]-4);c.stroke()}
  if(b&&b.lace||L.top.lace&&b.t==='skirt'){c.strokeStyle=dk(col,.12);c.lineWidth=.7;c.setLineDash([1.2,1.6]);c.beginPath();c.moveTo(hem[0]-hw+2,hem[1]-3);c.quadraticCurveTo(hem[0],hem[1]+2,hem[0]+hw-2,hem[1]-3);c.stroke();c.setLineDash([])}}
/* ----- 体（トップス） ----- */
function torsoDraw(c,P,L){const T=torsoFrame(P),t=L.top,C=P.C,u=T.u;
  const neckB=add(C,mul(u,2)),hd=P.H;
  /* 首 */
  cap(c,add(C,mul(u,-2)),add(C,mul(u,B.neck)),3.6,3.4,dk(SK,.05),{lc:SKL});
  const chest=lerp(T.waist,C,.55);
  const bodyPts=[T.shL,add(T.shL,mul(u,-6)),T.waL,add(T.hiL,mul(u,6)),add(T.hiR,mul(u,6)),T.waR,add(T.shR,mul(u,-6)),T.shR,add(C,mul(u,2))];
  /* はだ（えりぐり・かた出し 用） */
  blob(c,[add(T.shL,mul(u,1)),add(T.shL,mul(u,-8)),T.waL,T.waR,add(T.shR,mul(u,-8)),add(T.shR,mul(u,1)),add(C,mul(u,3))],SK,{lc:SKL});
  /* トップス */
  const neck=t.neck,lo=(k)=>add(C,mul(u,-k));let pts;
  const lng=t.long?12:t.loose?6:0,bot=[add(T.hiR,mul(u,8-lng)),add(T.hiL,mul(u,8-lng))];
  const wL=t.loose||t.long?lerp(T.waL,T.hiL,.5):T.waL,wR=t.loose||t.long?lerp(T.waR,T.hiR,.5):T.waR;
  const xl=t.loose||t.long?mul(T.N,-2.5):[0,0],xr=mul(xl,-1);
  if(neck==='cami'||neck==='tank'){const d=neck==='cami'?9:6;pts=[add(add(T.shL,mul(T.N,neck==='cami'?5:4)),mul(u,-d+2)),add(T.waL,[0,0]),bot[1],bot[0],add(T.waR,[0,0]),add(add(T.shR,mul(T.N,neck==='cami'?-5:-4)),mul(u,-d+2)),add(lo(d+2),[0,0])]}
  else if(neck==='off'){pts=[add(T.shL,add(mul(u,-6),mul(T.N,-2))),add(wL,xl),bot[1],bot[0],add(wR,xr),add(T.shR,add(mul(u,-6),mul(T.N,2))),lo(4)]}
  else pts=[add(T.shL,mul(T.N,-1.5)),add(T.shL,add(mul(u,-6),mul(T.N,-2))),add(wL,xl),bot[1],bot[0],add(wR,xr),add(T.shR,add(mul(u,-6),mul(T.N,2))),add(T.shR,mul(T.N,1.5)),add(lo(neck==='collar'?-1:-2),[0,0])];
  blob(c,pts,t.c);
  c.save();smooth(c,pts);c.clip();
  const bx=[C[0]-30,C[1]-10,C[0]+30,T.hiL[1]+20];
  const g=c.createLinearGradient(C[0]-18,0,C[0]+18,0);g.addColorStop(0,'rgba(255,255,255,.18)');g.addColorStop(.6,'rgba(0,0,0,0)');g.addColorStop(1,'rgba(40,20,50,.16)');c.fillStyle=g;c.fillRect(...[bx[0],bx[1],60,80]);
  if(t.pat)pattern(c,t.pat,t.pc,bx);
  if(neck==='cami'&&t.lace){c.strokeStyle='#e6dcd0';c.lineWidth=.8;c.setLineDash([1,1.4]);c.beginPath();c.moveTo(...pts[0]);c.quadraticCurveTo(...lo(9),...pts[5]);c.stroke();c.setLineDash([])}
  if(t.btn){c.fillStyle=dk(t.c,.3);for(let i=0;i<3;i++){const p=add(lo(5+i*9),mul(T.N,T.sv*-3));ell(c,p[0],p[1],.9,.9,dk(t.c,.35))}}
  if(t.knot){const p=add(T.hiR,mul(u,8-lng));ell(c,p[0]-3,p[1]-1,3,2.4,dk(t.c,.08),{line:ol(t.c)})}
  if(L.jumper){/* デニムの むね当て・ベルト */const J=L.jumper,y0=lerp(C,T.waist,.4);
    poly(c,[add(y0,mul(T.N,-9*T.w)),add(y0,mul(T.N,9*T.w)),add(T.waR,mul(T.N,-1)),add(T.hiR,mul(u,6)),add(T.hiL,mul(u,6)),add(T.waL,mul(T.N,1))],J.c);
    pattern(c,'denim',0,bx);c.strokeStyle=dk(J.c,.25);c.lineWidth=1.6;c.beginPath();c.moveTo(...add(y0,mul(T.N,-7*T.w)));c.lineTo(...add(T.shL,mul(T.N,3)));c.moveTo(...add(y0,mul(T.N,7*T.w)));c.lineTo(...add(T.shR,mul(T.N,-3)));c.stroke();
    ell(c,...add(y0,mul(T.N,-7*T.w)),1.3,1.3,'#e8c060');ell(c,...add(y0,mul(T.N,7*T.w)),1.3,1.3,'#e8c060');
    const pk=lerp(y0,T.waist,.5);poly(c,[add(pk,[-4,-3]),add(pk,[4,-3]),add(pk,[4,3]),add(pk,[-4,3])],dk(J.c,.06))}
  c.restore();
  if(t.belt){c.strokeStyle=t.belt;c.lineWidth=2.6;c.beginPath();c.moveTo(...lerp(T.waL,T.hiL,.25));c.lineTo(...lerp(T.waR,T.hiR,.25));c.stroke();if(t.fur){const m=lerp(lerp(T.waL,T.hiL,.25),lerp(T.waR,T.hiR,.25),.5);c.strokeStyle='#e8c060';c.lineWidth=1;c.strokeRect(m[0]-2.2,m[1]-1.8,4.4,3.6)}}
  if(neck==='collar'){const a=lo(-2);c.fillStyle=lt(t.c,.25);c.strokeStyle=ol(t.c);c.lineWidth=.9;
    [[-1],[1]].forEach(([s])=>{c.beginPath();c.moveTo(a[0],a[1]+1);c.lineTo(a[0]+s*7*T.w,a[1]-1);c.lineTo(a[0]+s*5*T.w,a[1]+5);c.closePath();c.fill();c.stroke()})}
  if(t.fur){const a=lo(-1);cap(c,add(a,mul(T.N,-9*T.w)),add(a,mul(T.N,9*T.w)),3.2,3.2,'#ffffff',{lc:'#d8d0d0',grad:false});
    if(t.holly){const p=add(lo(9),mul(T.N,5*T.w));ell(c,p[0]-2,p[1],2.6,1.3,'#2f8a3a',{rot:.5});ell(c,p[0]+2,p[1],2.6,1.3,'#2f8a3a',{rot:-.5});ell(c,p[0],p[1]+1,1.2,1.2,'#e02030')}}
  if(neck==='off'){c.strokeStyle=dk(t.c,.15);c.lineWidth=1;c.beginPath();c.moveTo(...pts[0]);c.quadraticCurveTo(...lo(2),...pts[5]);c.stroke()}}
function apronDraw(c,P,L){const T=torsoFrame(P),A=L.apron,C=P.C,u=T.u,sw=P.sk||0;
  const y0=A.bib?lerp(C,T.waist,.25):T.waist,hipC=lerp(T.hiL,T.hiR,.5),hem=[hipC[0]+sw*.8,hipC[1]+A.len-14],hw=T.w*(B.hiW+3);
  const ap=[add(y0,mul(T.N,-8*T.w)),add(y0,mul(T.N,8*T.w)),add(T.waist,mul(T.N,(B.waW+1)*T.w)),[hem[0]+hw,hem[1]-1],[hem[0],hem[1]+2],[hem[0]-hw,hem[1]-1],add(T.waist,mul(T.N,-(B.waW+1)*T.w))];
  if(A.bib){c.strokeStyle=dk(A.c,.2);c.lineWidth=1.5;c.beginPath();c.moveTo(...ap[0]);c.lineTo(...add(C,mul(T.N,-7*T.w)));c.moveTo(...ap[1]);c.lineTo(...add(C,mul(T.N,7*T.w)));c.stroke()}
  blob(c,ap,A.c);c.save();smooth(c,ap);c.clip();
  if(A.pat==='check')pattern(c,'check',A.pc,[hem[0]-40,y0[1]-10,hem[0]+40,hem[1]+10]);
  if(A.pat==='emb')pattern(c,'emb',A.pc,[0,0,0,0,[add(lerp(y0,T.waist,.5),[0,0]),[hem[0]-hw*.5,hem[1]-10],[hem[0]+hw*.45,hem[1]-14],[hem[0]+hw*.1,hem[1]-4]]]);
  /* ポケット */const pk=lerp(T.waist,hem,.5);c.strokeStyle=dk(A.c,.22);c.lineWidth=.9;c.strokeRect(pk[0]-6,pk[1]-3,12,8);
  c.restore();c.strokeStyle=dk(A.c,.3);c.lineWidth=1.8;c.beginPath();c.moveTo(...add(T.waist,mul(T.N,-(B.waW+1)*T.w)));c.lineTo(...add(T.waist,mul(T.N,(B.waW+1)*T.w)));c.stroke();
  if(!A.bib){/* ひも */}}
/* ----- 頭 ----- */
function headDraw(c,P,L){const v=P.view||0,sv=Math.sin(v),cv=Math.cos(v),back=cv<-.05,H=P.H;
  c.save();c.translate(H[0],H[1]);c.rotate(P.ht||0);
  /* 顔 */
  ell(c,0,0,B.headR,B.headRy,SK,{line:SKL});
  /* あご（すこし とがらせる） */
  c.beginPath();c.moveTo(-14+sv*3,8);c.quadraticCurveTo(sv*5,25,14+sv*3,8);c.fillStyle=SK;c.fill();
  c.strokeStyle=SKL;c.lineWidth=1;c.beginPath();c.moveTo(-13.6+sv*3,10);c.quadraticCurveTo(sv*5,25,13.6+sv*3,10);c.stroke();
  if(!back){face(c,P,L,sv,cv)}
  /* 前髪・横の 髪 */
  if(!back)hairFront(c,P,L,sv);
  acc(c,P,L,sv,cv,back);
  c.restore()}
function face(c,P,L,sv,cv){const F=P.face||{},ox=sv*8.5,squ=1-Math.abs(sv)*.4;
  const eye=(x,near)=>{const w=near?1:1-Math.abs(sv)*.5,e=F.eye||'open',y=4;
    if(e==='closed'||e==='happy'){c.strokeStyle=LINE;c.lineWidth=1.6;c.beginPath();if(e==='happy'){c.moveTo(x-3.6*w,y+1.2);c.quadraticCurveTo(x,y-3.2,x+3.6*w,y+1.2)}else{c.moveTo(x-3.6*w,y+.6);c.quadraticCurveTo(x,y+3.2,x+3.6*w,y+.6)}c.stroke();return}
    if(e==='x'){c.strokeStyle=LINE;c.lineWidth=1.5;c.beginPath();c.moveTo(x-2.6,y-2);c.lineTo(x+2.6*w,y+.4);c.lineTo(x-2.6,y+2.8);c.stroke();return}
    const h=e==='half'?.45:1;
    c.save();c.beginPath();c.ellipse(x,y+1.2,3.9*w,5.8,0,0,TAU);c.clip();
    ell(c,x,y+1.2,3.9*w,5.8,'#ffffff');
    const ix=x+(F.lx||0)*w+sv*.6;ell(c,ix,y+1.8,3.3*w,5,'#4f8f54');ell(c,ix,y+3.4,2.5*w,2.9,'#7ac27a');ell(c,ix,y+1.6,1.6*w,2.5,'#1e3424');
    ell(c,ix+.9*w,y-.4,1.1*w,1.3,'#ffffff');ell(c,ix-1*w,y+4.2,.6*w,.6,'#ffffff');
    if(h<1){c.fillStyle=SK;c.fillRect(x-5,y-5,10,5+5.2*(1-h)*1.6)}
    c.restore();
    /* 上まつげ */
    const top=y-4.6+(h<1?5.2*(1-h)*1.5:0);c.strokeStyle=LINE;c.lineWidth=2;c.beginPath();c.moveTo(x-4.3*w,top+1.8);c.quadraticCurveTo(x,top-1.6,x+4.3*w,top+1.4);c.stroke();
    c.lineWidth=1;c.beginPath();c.moveTo(x+(x>ox?3.9:-3.9)*w,top+1.4);c.lineTo(x+(x>ox?5.4:-5.4)*w,top+.2);c.stroke()};
  const L1=ox-7.6*(1-Math.abs(sv)*.35),R1=ox+7.6*(1-Math.abs(sv)*.35);
  if(F.eye==='wink'){const s=F; P.face=Object.assign({},F,{eye:'open'});eye(L1,sv<=0);P.face=Object.assign({},F,{eye:'happy'});eye(R1,sv>=0);P.face=F}
  else{eye(L1,sv<=0);eye(R1,sv>=0)}
  /* まゆ */
  c.strokeStyle=HAIR2;c.lineWidth=.9;const by=-5.2+(F.brow||0),sd=F.sad?1.4:0;c.beginPath();c.moveTo(L1-3.4,by+.6-sd);c.quadraticCurveTo(L1,by-1.4,L1+3,by+.2+sd);c.moveTo(R1-3,by+.2+sd);c.quadraticCurveTo(R1,by-1.4,R1+3.4,by+.6-sd);c.stroke();
  /* ほお */
  const bl=F.blush==null?.3:F.blush;c.save();c.globalAlpha=bl;ell(c,L1-1.5,11.2,3,1.7,'#ff98a8');ell(c,R1+1.5,11.2,3,1.7,'#ff98a8');
  if(bl>.6){c.strokeStyle='#ff7088';c.lineWidth=.6;for(const x of [L1-3.5,L1-1,R1+.8,R1+3.3]){c.beginPath();c.moveTo(x,10.4);c.lineTo(x-1,12.6);c.stroke()}}c.restore();
  /* はな */
  c.fillStyle=SKL;c.fillRect(ox+sv*2-.4,9.6,1,1);
  /* 口 */
  const m=F.mouth||'smile',mx=ox+sv*1.5,my=15;c.strokeStyle='#8a3a44';c.lineWidth=1.1;
  if(m==='smile'){c.beginPath();c.moveTo(mx-2.6,my-.6);c.quadraticCurveTo(mx,my+2,mx+2.6,my-.6);c.stroke()}
  else if(m==='open'||m==='big'){const w=m==='big'?3.8:2.8,h=m==='big'?5:3.6;c.beginPath();c.moveTo(mx-w,my-1);c.quadraticCurveTo(mx,my-1.6,mx+w,my-1);c.quadraticCurveTo(mx,my+h,mx-w,my-1);c.fillStyle='#b83a4e';c.fill();c.stroke();ell(c,mx,my+h*.45,w*.5,h*.2,'#ff8fa0')}
  else if(m==='o'){ell(c,mx,my+.6,1.5,1.9,'#b83a4e',{line:'#8a3a44'})}
  else if(m==='wavy'){c.beginPath();c.moveTo(mx-3,my);for(let i=0;i<4;i++)c.quadraticCurveTo(mx-2.25+i*1.5,my+(i%2?1.2:-1.2),mx-1.5+i*1.5,my);c.stroke()}
  else if(m==='cat'){c.beginPath();c.moveTo(mx-3,my-1);c.quadraticCurveTo(mx-1.5,my+1.6,mx,my-.4);c.quadraticCurveTo(mx+1.5,my+1.6,mx+3,my-1);c.stroke()}
  else if(m==='eat'){ell(c,mx,my+.6,2.2,1.6,'#b83a4e',{line:'#8a3a44'})}
  else {c.beginPath();c.moveTo(mx-2,my);c.lineTo(mx+2,my);c.stroke()}}
function hairBack(c,P,L,overHead){const H=P.H,v=P.view||0,sv=Math.sin(v),hs=P.hs||0;
  c.save();c.translate(H[0],H[1]);c.rotate(P.ht||0);
  const g=c.createLinearGradient(0,-24,0,30);g.addColorStop(0,HAIRL);g.addColorStop(.4,HAIR);g.addColorStop(1,HAIR2);
  if(L.hair==='bob'){blob(c,[[-23,-6],[-22,-20],[-10,-27],[8,-27],[22,-18],[25,-4],[26+hs*.3,10],[28+hs*.5,19],[22+hs*.5,22],[18+hs*.4,26],[10,24],[0,25],[-10,24],[-18+hs*.4,26],[-22+hs*.5,22],[-28+hs*.5,19],[-26+hs*.3,10],[-25,-4]],g,{lc:HAIR2});
    c.strokeStyle=HAIR2;c.lineWidth=.8;for(const x of [-21,-15,15,21]){c.beginPath();c.moveTo(x*.9,2);c.quadraticCurveTo(x*1.12+hs*.3,14,x*1.1+hs*.4,22);c.stroke()}}
  else if(L.hair==='long'){blob(c,[[-23,-6],[-22,-20],[-10,-27],[8,-27],[22,-18],[25,-4],[27+hs*.5,20],[29+hs,40],[25+hs*1.4,58],[14+hs,66],[0+hs*.8,62],[-14+hs,66],[-25+hs*1.4,58],[-29+hs,40],[-27+hs*.5,20],[-25,-4]],g,{lc:HAIR2});
    c.strokeStyle=HAIR2;c.lineWidth=.8;for(const x of [-20,-12,12,20]){c.beginPath();c.moveTo(x,10);c.quadraticCurveTo(x*1.15+hs,34,x*1.05+hs*1.3,56);c.stroke()}}
  else if(L.hair==='pony'){blob(c,[[-22,-6],[-21,-20],[-10,-27],[8,-27],[21,-18],[22,-4],[21,8],[-21,8]],g,{lc:HAIR2});
    /* しっぽ（顔の 向きと 反対がわ。 正面なら 右うしろ） */
    const dir=Math.abs(sv)>.2?-Math.sign(sv):1,sx=dir*15,sy=-15,sw=P.ps||0;
    c.save();c.translate(sx,sy);c.rotate(-dir*.22-dir*sw);
    blob(c,[[-4,0],[4,-1],[7,10],[7,24],[5,36],[1,46],[-2,36],[-5,24],[-6,10]],g,{lc:HAIR2});
    c.strokeStyle=HAIR2;c.lineWidth=.7;c.beginPath();c.moveTo(0,4);c.quadraticCurveTo(4,22,1,40);c.stroke();c.restore();
    ell(c,sx*.95,sy+1,3.4,2.6,'#e8607a',{line:'#a83a50'})}
  if(overHead){/* うしろ向きの 頭: かみを 上から かぶせる */blob(c,[[-21,-8],[-19,-21],[-8,-27],[8,-27],[19,-21],[21,-8],[20,10],[10,16],[-10,16],[-20,10]],g,{lc:HAIR2})}
  c.restore()}
function hairFront(c,P,L,sv){const g=c.createLinearGradient(0,-26,0,10);g.addColorStop(0,HAIRL);g.addColorStop(1,HAIR);const o=sv*6,hs=P.hs||0;
  /* 頭の 上の かみ（頭の 形に そう） */
  c.beginPath();c.moveTo(-21.5,4);c.bezierCurveTo(-24,-18,-12,-28.5,0+o*.3,-28.5);c.bezierCurveTo(12,-28.5,24,-18,21.5,4);
  /* 前髪（ぎざぎざ） */
  const bx=[-19,-14,-9,-3.5,2,7,12,17,20].map(x=>x+o*.9),by=[2,-6,-3,-8,-2,-7,-3,-6,1];
  for(let i=bx.length-1;i>=0;i--){const x=bx[i],y=by[i]+(i%2?0:1);c.lineTo(x,y)}
  c.closePath();c.fillStyle=g;c.fill();c.strokeStyle=HAIR2;c.lineWidth=1;c.stroke();
  /* 横の 髪（ほおに かかる） */
  const side=(s)=>{const x=s*20.5,ex=s<0?(sv<-.3?.5:1):(sv>.3?.5:1);c.beginPath();c.moveTo(x-s*1,-14);c.quadraticCurveTo(x+s*2.6*ex,4,x+s*(L.hair==='pony'?.4:4.5)+hs*.2,L.hair==='pony'?14:19);c.quadraticCurveTo(x-s*2,13,x-s*3.4,15);c.quadraticCurveTo(x-s*3.6,6,x-s*4.5,-8);c.closePath();c.fillStyle=HAIR;c.fill();c.strokeStyle=HAIR2;c.stroke()};
  side(-1);side(1);
  /* つや */
  c.strokeStyle='rgba(255,235,210,.55)';c.lineWidth=1.6;c.beginPath();c.arc(o*.3,-6,19,-2.45,-1.75);c.stroke();c.beginPath();c.arc(o*.3,-6,19,-1.45,-.95);c.stroke()}
function acc(c,P,L,sv,cv,back){const a=L.acc;if(!a)return;const o=sv*6;
  if(a==='bandana'){c.fillStyle='#ffd23f';c.strokeStyle='#c99a10';c.lineWidth=1;c.beginPath();c.moveTo(-21,-14);c.bezierCurveTo(-16,-27,16,-27,21,-14);c.lineTo(20,-9);c.bezierCurveTo(14,-21,-14,-21,-20,-9);c.closePath();c.fill();c.stroke();
    c.fillStyle='#fff7d0';for(let i=-2;i<=2;i++)ell(c,i*7+o*.4,-19.5+Math.abs(i)*1.3,.9,.9,'#fff7d0');
    const kx=back?-17:20;c.save();c.translate(kx,-12);c.fillStyle='#ffd23f';c.beginPath();c.moveTo(0,0);c.lineTo(7,-4);c.lineTo(6,3);c.closePath();c.fill();c.stroke();c.beginPath();c.moveTo(0,0);c.lineTo(6,5);c.lineTo(2,8);c.closePath();c.fill();c.stroke();c.restore()}
  else if(a==='clip'){if(!back){ell(c,-13+o,-14,3,1.4,'#f2b84a',{line:'#b07a20',rot:-.5})}}
  else if(a==='flower'){const x=back?-16:-17+o*.3;for(let k=0;k<5;k++){const t=k/5*TAU;ell(c,x+Math.cos(t)*3,-15+Math.sin(t)*3,2.6,2.6,'#ff7a6a',{line:'#d04a40'})}ell(c,x,-15,1.6,1.6,'#ffd84a')}
  else if(a==='santa'){const hs=P.hs||0;c.fillStyle='#c8283a';c.strokeStyle='#7a1020';c.lineWidth=1;c.beginPath();c.moveTo(-20,-16);c.bezierCurveTo(-14,-36,8,-44,22+hs,-36);c.bezierCurveTo(26+hs,-30,24,-24,21,-16);c.closePath();c.fill();c.stroke();
    cap(c,[-21,-14],[21,-14],4.2,4.2,'#ffffff',{lc:'#d8d0d0',grad:false});ell(c,24+hs,-33,4.6,4.6,'#ffffff',{line:'#d8d0d0'})}
  else if(a==='towel'){c.fillStyle='#fbfbff';c.strokeStyle='#c8cce0';c.lineWidth=1;c.beginPath();c.moveTo(-22,-6);c.bezierCurveTo(-26,-30,-6,-38,6,-36);c.bezierCurveTo(22,-34,28,-20,22,-6);c.bezierCurveTo(10,-14,-10,-14,-22,-6);c.closePath();c.fill();c.stroke();
    c.beginPath();c.moveTo(-14,-12);c.quadraticCurveTo(0,-26,16,-30);c.moveTo(-10,-30);c.quadraticCurveTo(4,-22,18,-14);c.stroke()}
  else if(a==='cap'){const d=Math.abs(sv)>.3?Math.sign(sv):0;c.fillStyle='#fdfdfb';c.strokeStyle='#b8bcc4';c.lineWidth=1;
    c.beginPath();c.moveTo(-22,-10);c.bezierCurveTo(-22,-32,22,-32,22,-10);c.closePath();c.fill();c.stroke();
    c.strokeStyle='#d8dce4';c.beginPath();c.moveTo(o*.5,-31);c.lineTo(o*.7,-11);c.stroke();
    c.fillStyle='#f2f4f6';c.strokeStyle='#a8acb4';c.beginPath();if(d){c.moveTo(d*8,-12);c.quadraticCurveTo(d*30,-14,d*33,-9);c.quadraticCurveTo(d*20,-6,d*6,-9);}else{c.ellipse(0,-10,21,4.6,0,0,Math.PI)}c.closePath();c.fill();c.stroke();
    ell(c,o*.4,-31,1.6,1.2,'#d8dce4')}}

/* ========== ポーズを 作る 道具 ========== */
/* 立ちポーズの もと: o = {x,y(腰の上下),lean,view,ht,a:[a1,a2],b:[a1,a2],fa:[x,y],fb:[x,y],kne:+1/-1,...} */
function pose(o){o=o||{};const v=o.view||0,sv=Math.sin(v),cv=Math.cos(v),w=.62+.38*Math.abs(cv);
  const P=[(o.x||0),-94+(o.y||0)],lean=o.lean||0;   // lean: 上体の かたむき（+ で 右へ）
  const C=add(P,[Math.sin(lean)*B.torso,-Math.cos(lean)*B.torso]);
  const nk=o.nk||0,H=add(C,[Math.sin(lean+nk)*(B.neck+B.headRy-1)+(o.hx||0),-Math.cos(lean+nk)*(B.neck+B.headRy-1)+(o.hy||0)]);
  const R={P,C,H,view:v,ht:(o.ht||0)+lean*.4,face:o.face||{},hs:o.hs||0,ps:o.ps||0,sk:o.sk||0,hem:o.hem||0,parts:{},prop:o.prop,armFront:o.armFront,armBack:o.armBack};
  const T=torsoFrame(R);
  /* うで */
  ['a','b'].forEach(k=>{if(o['p'+k]){R.parts['a'+k]=o['p'+k](T.shJ(k),T);return}const s=k==='a'?-1:1,A=o[k]||[.12,.08];   // A=[かたの 開き, ひじの 曲げ]（外へ +）
    R.parts['a'+k]=arm(T.shJ(k),s*A[0],s*A[1]);R.parts['h'+k]=o['h'+k]||'fist'});
  ['a','b'].forEach(k=>{if(o['h'+k])R.parts['h'+k]=o['h'+k]});
  /* あし */
  ['a','b'].forEach(k=>{const s=k==='a'?-1:1,hip=T.hipJ(k),f=o['f'+k]||[s*7.5*w+(o.x||0)*(o.fFollow?1:0),-5];
    const kd=o['k'+k]!=null?o['k'+k]:(Math.abs(sv)>.3?Math.sign(sv):s);R.parts['l'+k]=o['L'+k]?o['L'+k]:ik(hip,f,B.thigh,B.shin,-kd);R.parts['f'+k]=o['r'+k]||0});
  return R}
/* ひざの 向きを 直接（画面の +1=右へ 出る） */
function legK(R,k,f,dir){const T=torsoFrame(R);R.parts['l'+k]=ik(T.hipJ(k),f,B.thigh,B.shin,-dir);return R}

G.MIOART={draw,pose,legK,arm,LOOKS,B,TAU,add,sub,mul,lerp,len,nrm,perp,pol,ik,torsoFrame,cap,ell,blob,poly,dk,lt,ol,mix,SK,SKL,HAIR,HAIR2};
})(typeof window!=='undefined'?window:globalThis);
