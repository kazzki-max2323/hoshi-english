/* 釣り場の ミオ（白キャップ・ポニーテール）。 竿を 持つ 動きは P.tip（竿の 先）を のこす → json の tip。
   右向きが もと（face:'right'）。 休みの ポーズ（ヨガ・すわる など）は fish-scene.js の BRK。 */
(function(G){
const A=G.MIOART,MM=G.MIOMOT,{pose,add,sub,mul,lerp,B,TAU,nrm,perp,ik}=A,{reach,ang,smo,ease,cl,L}=MM;
const sin=Math.sin,cos=Math.cos,PI=Math.PI;
const V=.9;   // 右向きの 3/4
/* 竿: 根もと bt から 角度 th（右=0、 上が +）で 長さ RL。 bend で 先が 下へ しなる */
const RL=128;
function rod(bt,th,bend){bend=bend||0;const d=[cos(th),-sin(th)],tip0=add(bt,mul(d,RL)),tip=add(tip0,[bend*.25*RL*sin(th)*.0+bend*8,bend*34]);
  return {bt,d,tip,front:(c)=>{c.save();c.lineCap='round';const mid=add(lerp(bt,tip0,.55),[0,bend*8]);
    c.strokeStyle='#2a2a34';c.lineWidth=3;c.beginPath();c.moveTo(...bt);c.lineTo(...add(bt,mul(d,22)));c.stroke();   // にぎり
    c.strokeStyle='#3a3a48';c.lineWidth=1.8;c.beginPath();c.moveTo(...add(bt,mul(d,20)));c.quadraticCurveTo(...mid,...tip);c.stroke();
    c.strokeStyle='#8a8aa0';c.lineWidth=.6;c.beginPath();c.moveTo(...add(bt,mul(d,30)));c.quadraticCurveTo(...mid,...tip);c.stroke();
    /* リール */const r=add(bt,add(mul(d,16),mul(perp(d),-1)));A.ell(c,r[0]+d[1]*4,r[1]+4,3.4,3.4,'#c8ccd4',{line:'#5a5e68'});c.restore()}}}
function withRod(o,R,hands){const hb=add(R.bt,mul(R.d,hands[0])),ha=add(R.bt,mul(R.d,hands[1]));
  const P=pose(Object.assign({view:V,pb:reach(hb,1),pa:reach(ha,1),armFront:{a:1,b:1}},o));
  P.prop={front:(c,PP,Lk)=>{R.front(c)}};P.tip=R.tip;
  /* 竿は うでの 下（手前の 手で にぎる）: 先に 竿、 その上に 手 → armFront の あとに 描く ので 手を もう一度 */
  const f0=P.prop.front;P.prop.front=(c,PP,Lk)=>{f0(c,PP,Lk);[['a',ha],['b',hb]].forEach(([k,h])=>A.ell(c,h[0],h[1],3.3,3.5,A.SK,{line:A.SKL}))};
  return P}
const M={};
const breath=t=>sin(t*TAU);
/* 立って まつ（竿を 立てて） */
M.stand={n:6,ms:180,face:'right',f:t=>{const b=breath(t);return withRod({y:b*.6,face:{mouth:'smile'},ps:.1+b*.05,fa:[-9,-5],fb:[8,-5]},rod([10,-96+b*.6],.92),[14,34])}};
/* まつ（かた手・もう かたほうは こし） */
M.wait={n:6,ms:200,face:'right',f:t=>{const b=breath(t),R=rod([12,-98+b*.6],.8);const P=withRod({y:b*.6,face:{mouth:'smile',lx:1},fa:[-8,-5],fb:[9,-5]},R,[14,34]);
  P.parts.aa=reach([-14,-102],-1)(A.torsoFrame(P).shJ('a'));return P}};
/* すわって まつ（おしりが 地面） */
const SITY=80;
M.sit={n:6,ms:200,face:'right',f:t=>{const b=breath(t);return withRod({y:SITY+b*.4,lean:-.08,fa:[30,-4],fb:[38,-4],ka:-1,kb:-1,face:{mouth:'smile'},ps:.1},rod([16,-24+b*.4],.62),[12,30])}};
M.sit2={n:6,ms:220,face:'right',f:t=>{const b=breath(t);return withRod({y:SITY+b*.4,lean:-.04,fa:[22,-4],fb:[40,-4],ka:-1,kb:-1,face:{mouth:'smile',eye:'open',lx:1},ps:.12},rod([14,-28+b*.4],.7),[12,30])}};
/* リールを まく */
M.act={n:8,ms:90,face:'right',f:t=>{const p=t*TAU,R=rod([10,-96],.62);const P=withRod({y:sin(2*p)*.4,face:{mouth:'smile'},fa:[-9,-5],fb:[9,-5]},R,[14,34]);
  const rc=add(R.bt,add(mul(R.d,16),[4*sin(p),5+4*cos(p)]));P.parts.aa=reach(rc,-1)(A.torsoFrame(P).shJ('a'));P.prop.front=(c)=>{R.front(c);A.ell(c,rc[0],rc[1],3.3,3.5,A.SK,{line:A.SKL});const hb=add(R.bt,mul(R.d,14));A.ell(c,hb[0],hb[1],3.3,3.5,A.SK,{line:A.SKL})};return P}};
M.reel={n:8,ms:70,face:'right',f:t=>{const p=t*TAU,R=rod([8,-100],1.0,.3);const P=withRod({y:sin(2*p)*.5,lean:-.05,face:{mouth:'open'},fa:[-10,-5],fb:[10,-5]},R,[14,34]);
  const rc=add(R.bt,add(mul(R.d,16),[4*sin(p),5+4*cos(p)]));P.parts.aa=reach(rc,-1)(A.torsoFrame(P).shJ('a'));P.prop.front=(c)=>{R.front(c);A.ell(c,rc[0],rc[1],3.3,3.5,A.SK,{line:A.SKL});const hb=add(R.bt,mul(R.d,14));A.ell(c,hb[0],hb[1],3.3,3.5,A.SK,{line:A.SKL})};return P}};
/* 大物と たたかう（うしろへ ふんばる・竿が しなる） */
M.fight={n:8,ms:80,face:'right',f:t=>{const p=t*TAU,sh=sin(p*2)*1.5;return withRod({x:-4+sh,y:3,lean:-.22+sin(p)*.04,fa:[-20,-5],fb:[12,-5],ka:1,kb:1,face:{eye:'closed',mouth:'big',sad:1,blush:.5},hs:-2,ps:.3+sin(p*2)*.1},rod([6+sh,-90],.85+sin(p)*.06,1+sin(p*2)*.25),[14,32])}};
/* あわせる（からぶり） */
const liftF=(alt)=>(t,i)=>{const k=smo(0,4,i);return withRod({y:0,lean:-.1*k,fa:[-9,-5],fb:[9,-5],face:i>4?{eye:alt?'closed':'open',mouth:alt?'wavy':'o',sad:1}:{mouth:'open'},hs:-k},rod([8,-98],L(.6,1.45,k)),[14,34])};
M.lift={n:8,ms:100,face:'right',f:liftF(0)};
M.lift2={n:8,ms:100,face:'right',f:liftF(1)};
/* つりあげる */
M.happy={n:8,ms:110,face:'right',f:(t,i)=>{const k=smo(0,3,i);return withRod({y:-k*1.5,lean:-.08*k,fa:[-9,-5],fb:[9,-5],face:{eye:k>.5?'happy':'open',mouth:'big',blush:.5}},rod([8,-100],L(.7,1.35,k),k*.4),[14,34])}};
/* えさを つける（しゃがんで） */
M.bait={n:8,ms:150,face:'right',f:(t,i)=>{const w=sin(t*TAU)*1.2;return pose({view:V,y:34,lean:.25,ka:1,kb:1,fa:[-4,-5],fb:[12,-5],pa:reach([30+w,-66],1),pb:reach([34-w,-64],1),armFront:{a:1,b:1},face:{mouth:'smile',lx:1},ps:.4,
  prop:{front:(c)=>{c.strokeStyle='#8a8aa0';c.lineWidth=.7;c.beginPath();c.moveTo(33,-75);c.lineTo(33,-60);c.stroke();A.ell(c,33,-60,1.6,1.2,'#e88a6a')}}})}};
/* のび（立って） */
M.stretch={n:10,ms:130,face:'right',f:(t,i)=>{const up=smo(0,3,i)*(1-smo(7,9,i));return pose({view:.5,y:-up*2,pa:ang(L(-.1,-2.6,up),L(.08,-.55,up)),pb:ang(L(.1,2.6,up),L(-.08,.55,up)),ha:'open',hb:'open',face:up>.4?{eye:'closed',mouth:'o'}:{mouth:'smile'},fa:[-8,-5],fb:[8,-5]})}};
/* すわって のび（前へ） */
M.sitstretch={n:10,ms:140,face:'right',f:(t,i)=>{const k=smo(0,4,i)*(1-smo(7,9,i));return pose({view:V,y:SITY,lean:L(-.05,.7,k),fa:[44,-4],fb:[48,-4],ka:-1,kb:-1,pa:ang(L(.2,1.55,k),0),pb:ang(L(.2,1.7,k),0),ha:'open',hb:'open',face:{eye:k>.5?'closed':'open',mouth:k>.5?'o':'smile'},ps:.3})}};
/* よろこぶ（魚は アプリが 頭の よこに 描く） */
M.yay={n:8,ms:90,face:'front',f:(t,i)=>{const h=-Math.abs(sin(t*TAU))*8;return pose({view:.3,y:h,fa:[-8,-5+h],fb:[8,-5+h],pa:ang(-2.35,-.2),pb:ang(2.35,.2),ha:'open',hb:'open',face:{eye:'happy',mouth:'big',blush:.6},hs:h*.2})}};
M.yay2={n:8,ms:110,face:'front',f:t=>{const w=sin(t*TAU);return pose({view:.3,pb:ang(2.5,-.3+.4*w),hb:'open',pa:reach([-15,-104],-1),face:{eye:'wink',mouth:'open',blush:.5},hs:w})}};
M.fist={n:8,ms:90,face:'front',f:(t,i)=>{const k=i%4<2?1:0;return pose({view:.3,y:k*2,pb:ang(L(1.2,2.2,k),L(1.6,.9,k)),pa:reach([-14,-104],-1),face:{eye:'closed',mouth:'big',blush:.6},hs:k})}};
/* 正面で 立つ・歩く */
M.front={n:8,ms:170,face:'front',f:t=>MM.stand(t)};
M.walk=Object.assign({},MM.M.walk);
/* ひざを かかえて すわる */
M.hug={n:6,ms:220,face:'front',f:t=>{const b=breath(t);return pose({view:.15,y:SITY+b*.4,La:[[-6,-50+b*.4],[-7,-4]],Lb:[[7,-50+b*.4],[7,-4]],pa:reach([-6,-50],-1),pb:reach([6,-50],1),armFront:{a:1,b:1},ht:.08,face:{mouth:'smile',eye:b>.6?'happy':'open'}})}};
/* うしろに 手を ついて すわる（足は 前へ） */
M.rest={n:6,ms:240,face:'right',f:t=>{const b=breath(t);return pose({view:V,y:SITY+b*.3,lean:-.35,fa:[46,-4],fb:[42,-4],ka:-1,kb:-1,pa:reach([-26,-4],-1),pb:reach([-22,-4],-1),face:{eye:'closed',mouth:'smile'},ps:.4,ht:-.15})}};
/* うでの ストレッチ */
M.arm={n:8,ms:170,f:t=>{const b=breath(t);return pose({view:.2,y:b*.5,pb:reach([-14,-130],-1),pa:reach([-4,-124],1),armFront:{a:1,b:1},face:{eye:'closed',mouth:'smile'},ht:.05})}};
/* すわって つま先に タッチ */
M.sitstr={n:8,ms:170,face:'right',f:t=>{const b=(sin(t*TAU)+1)/2;return pose({view:V,y:SITY,lean:L(.5,.85,b),fa:[46,-4],fb:[50,-4],ka:-1,kb:-1,pa:ang(1.35,0),pb:ang(1.5,0),ha:'open',hb:'open',face:{eye:'closed',mouth:'o'},ps:.3})}};
/* 木の ポーズ */
M.tree={n:8,ms:200,f:t=>{const w=sin(t*TAU)*.6;const P=pose({x:w,fa:[-3,-5],fb:[-2,-60],kb:1,pa:reach([-3+w,-192],-1),pb:reach([3+w,-192],1),armFront:{a:1,b:1},ha:'open',hb:'open',face:{eye:'closed',mouth:'smile'}});return P}};
/* 下向きの 犬 */
M.dog={n:6,ms:240,face:'right',f:t=>{const b=breath(t);return pose({view:PI/2,x:-12,y:20+b,lean:2.35,nk:.3,fa:[-40,-4],fb:[-36,-4],ka:1,kb:1,pa:reach([38,-3],1),pb:reach([42,-3],1),ha:'open',hb:'open',face:{eye:'closed',mouth:'smile'},ps:-.6})}};
/* 戦士の ポーズ */
M.warrior={n:6,ms:240,f:t=>{const b=breath(t);return pose({y:14+b*.5,fa:[-30,-5],fb:[28,-5],ka:-1,kb:1,pa:ang(-1.57,0),pb:ang(1.57,0),ha:'open',hb:'open',view:.4,face:{mouth:'smile'},ht:0})}};
M.jump=Object.assign({},MM.M.jump,{once:0});
/* あぐらで めいそう */
M.zen={n:6,ms:260,f:t=>{const b=breath(t);return pose({y:SITY+b*.4,La:[[-30,-8],[8,-5]],Lb:[[30,-8],[-8,-6]],pa:reach([-26,-14],-1),pb:reach([26,-14],1),ha:'open',hb:'open',face:{eye:'closed',mouth:'smile'},ht:.02})}};
/* おやつ（おにぎり） */
const oni=(h)=>({front:(c)=>{A.poly(c,[[h[0]-5,h[1]+3],[h[0]+5,h[1]+3],[h[0],h[1]-6]],'#ffffff',{lc:'#c8c8c8'});c.fillStyle='#2a3a2a';c.fillRect(h[0]-3,h[1],6,3.4)}});
M.snack={n:8,ms:200,face:'right',f:(t,i)=>{const k=i%4<2?1:0,h=[L(18,10,k),L(-42,-78,k)];return pose({view:V,y:SITY,fa:[26,-4],fb:[34,-4],ka:-1,kb:-1,pb:reach(h,1),pa:reach([18,-58],1),armFront:{b:1},prop:oni(add(h,[2,-3])),face:{mouth:k?'eat':'smile',eye:k?'happy':'open',blush:.5}})}};
/* ねこの ポーズ（よつんばい） */
M.cat={n:8,ms:220,face:'right',f:t=>{const b=sin(t*TAU);return pose({view:PI/2,x:-14,y:46,lean:1.57-b*.15,nk:b*.4,fa:[-50,-4],fb:[-46,-4],ka:1,kb:1,pa:reach([30,-3],1),pb:reach([34,-3],1),ha:'open',hb:'open',face:{eye:b>0?'closed':'open',mouth:'cat'},ps:-.8})}};
/* コブラ */
M.cobra={n:6,ms:240,face:'right',f:t=>{const b=breath(t);return pose({view:PI/2,x:-24,y:86,lean:.95+b*.04,nk:-.2,fa:[-78,-4],fb:[-74,-4],ka:-1,kb:-1,pa:reach([10,-3],1),pb:reach([14,-3],1),ha:'open',hb:'open',face:{eye:'closed',mouth:'smile'},ps:-.3})}};
/* げんき ポーズ（ピース） */
M.pose={n:8,ms:120,f:(t,i)=>{const k=smo(0,2,i);return pose({view:.3,y:-k,pb:ang(L(.1,2.6,k),L(0,.5,k)),pa:reach([-16,-103],-1),hb:'open',fa:[-9,-5],fb:[9,-5],face:{eye:'wink',mouth:'big',blush:.5},ht:-.1*k})}};
M.spin=Object.assign({},MM.M.spin,{once:0});
M.hop={n:8,ms:90,f:(t,i)=>{const h=-Math.abs(sin(t*TAU))*6;return pose({view:.3,y:h,fa:[-7,-5+h],fb:[7,-5+h],pa:ang(-.5,.6),pb:ang(.5,-.6),face:{eye:'happy',mouth:'open'},hs:h*.3,ps:h*.05})}};
M.cheer=Object.assign({},MM.M.cheer,{once:0});
G.MIOFISH={M};
})(typeof window!=='undefined'?window:globalThis);
