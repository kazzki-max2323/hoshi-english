/* ミオの 動き（お店・2階）。 1つの 動き = {n:コマ数, ms, face, once, f(t,i)→ポーズ}。 t は 0〜1（ループは さいごの つぎが 0）
   ポーズの 道具は mio-art.js の MIOART.pose。 */
(function(G){
const A=G.MIOART,{pose,arm,ik,add,sub,mul,lerp,B,TAU}=A;
const sin=Math.sin,cos=Math.cos,PI=Math.PI,cl=(v,a,b)=>Math.max(a,Math.min(b,v)),ease=t=>t<.5?2*t*t:1-2*(1-t)*(1-t),smo=(a,b,t)=>{t=cl((t-a)/(b-a),0,1);return t*t*(3-2*t)};
const L=(a,b,t)=>a+(b-a)*t;
/* うでを 手の 位置で きめる（ひじは bend 方向: +1=画面の 右へ） */
const reach=(tg,bend)=>(sh)=>{const [e,h]=ik(sh,tg,B.uarm,B.farm,-bend);return [e,h]};
const ang=(a1,a2)=>(sh)=>arm(sh,a1,a2);   // 画面の 角度で（0=真下、 +=右へ）
const HEAD0=[0,-173.5],CH0=[0,-140];

/* ---------- 立ち ---------- */
function stand(t,o){o=o||{};const b=sin(t*TAU);return pose(Object.assign({y:b*.7,hs:b*.4,pa:ang(-.1+b*.01,.08),pb:ang(.1-b*.01,-.08),face:{}},o))}
const M={};
M.stand={n:8,ms:170,f:t=>stand(t)};
M.blink={n:4,ms:55,f:(t,i)=>stand(0,{face:{eye:['half','closed','closed','half'][i]}})};
M.wave={n:8,ms:110,f:t=>{const w=sin(t*TAU);return stand(t,{pb:ang(2.45,-.35+.45*w),hb:'open',ht:-.06,face:{mouth:'open',eye:'open',blush:.4},hs:w*.6})}};
/* 歩く（右向き。 左へは アプリが 反転） */
M.walk={n:8,ms:105,face:'right',f:t=>{const p=t*TAU,st=11,v=.85,w=.62+.38*Math.abs(cos(v));
  const ft=ph=>[st*sin(ph),-5-Math.max(0,cos(ph))*4.5];const fa=ft(p),fb=ft(p+PI);
  return pose({view:v,y:1.6*cos(2*p)-1,fa:[fa[0]-4*w,fa[1]],fb:[fb[0]+4*w,fb[1]],ka:1,kb:1,ra:Math.max(0,cos(p))*-.2,rb:Math.max(0,cos(p+PI))*-.2,
    pa:ang(-.38*sin(p),.3),pb:ang(.38*sin(p),.3),hs:-1.5,ps:.15+.08*sin(2*p),sk:-1.2,face:{mouth:'smile'},lean:.04})}};
/* ばんざい（1回） */
M.cheer={n:10,ms:85,once:1,f:(t,i)=>{const k=[0,.5,1,1,1,1,1,1,1,1][i],jy=[0,4,5,-6,-12,-9,-3,1,0,0][i];
  const up=[0,0,.2,1,1,1,1,1,1,1][i];
  return pose({y:jy,fa:[-7.5,-5+Math.min(0,jy)],fb:[7.5,-5+Math.min(0,jy)],ka:-1,kb:1,pa:ang(L(-.15,-2.35,up),L(.1,-.25,up)),pb:ang(L(.15,2.35,up),L(-.1,.25,up)),ha:up>.5?'open':'fist',hb:up>.5?'open':'fist',
    face:{eye:up>.5?'happy':'open',mouth:up>.5?'big':'smile',blush:.55},hs:jy<0?-2:1,hem:jy<-3?-3:jy>2?2:0,sk:0})}};
/* ほうきで はく */
const broom=(F,top)=>({front:(c,P,Lk)=>{c.save();c.lineCap='round';c.strokeStyle='#6e4426';c.lineWidth=3.2;c.beginPath();c.moveTo(...F);c.lineTo(...top);c.stroke();c.strokeStyle='#a8724a';c.lineWidth=1.8;c.beginPath();c.moveTo(...F);c.lineTo(...top);c.stroke();
  const d=A.nrm(sub(top,F)),n=A.perp(d);A.poly(c,[add(F,add(mul(n,5),mul(d,8))),add(F,add(mul(n,-5),mul(d,8))),add(F,add(mul(n,-9),[0,1])),add(F,add(mul(n,9),[0,1]))],'#e2c25a',{lc:'#9a7a2a'});
  c.strokeStyle='#b8962e';c.lineWidth=.7;for(let k=-3;k<=3;k++){c.beginPath();c.moveTo(...add(F,add(mul(n,k*1.3),mul(d,7))));c.lineTo(...add(F,add(mul(n,k*2.6),[0,1])));c.stroke()}
  c.strokeStyle='#c84a3a';c.lineWidth=1.6;c.beginPath();c.moveTo(...add(F,add(mul(n,5.4),mul(d,6))));c.lineTo(...add(F,add(mul(n,-5.4),mul(d,6))));c.stroke();c.restore()}});
M.sweep={n:8,ms:130,f:t=>{const p=t*TAU,F=[-22+9*sin(p),-1],d=A.nrm([30,-100]),top=add(F,mul(d,128)),U=add(F,mul(d,112)),Lo=add(F,mul(d,90));
  return pose({view:.3,y:1+sin(2*p)*.6,lean:-.05+.03*sin(p),pa:reach(Lo,-1),pb:reach(U,1),armFront:{a:1,b:1},prop:broom(F,top),face:{mouth:'smile',lx:-.8},hs:sin(p)*.8,ht:-.05})}};
/* うとうと */
M.doze={n:8,ms:230,f:t=>{const p=t*TAU,nod=Math.max(0,sin(p));return pose({y:.6+nod*.6,ht:.12+nod*.14,hy:nod*2.5,hx:nod*1.5,pa:ang(-.06,.05),pb:ang(.06,-.05),face:{eye:'closed',mouth:'o',blush:.35},hs:nod})}};
/* てれる（ほおに 手） */
M.shy={n:6,ms:170,f:t=>{const p=t*TAU,sw=sin(p);return pose({x:sw*1.2,ht:-.08+sw*.06,y:.5,pa:reach([-17+sw*1.2,-157],-1),pb:reach([17+sw*1.2,-157],1),ha:'open',hb:'open',armFront:{a:1,b:1},face:{eye:'happy',mouth:'wavy',blush:1},hs:sw*.8,ka:-1,kb:-1,fa:[-4,-5],fb:[5,-5]})}};
/* つまずく → てへっ（1回） */
M.oops={n:12,ms:90,once:1,f:(t,i)=>{const R=[0,.18,.32,.36,.3,.18,.06,0,0,0,0,0][i],fl=i>=1&&i<=6;const end=smo(7,9,i);
  return pose({x:R*14,y:R*8,lean:R,ht:R*.5,fa:[-7.5,-5],fb:i>=1&&i<=4?[16,-14]:[7.5+R*20,-5],kb:1,ka:-1,
    pa:fl?ang(-2.2+sin(i*1.7)*.5,.4):ang(L(-.1,-.1,end),.08),pb:fl?ang(2.4+sin(i*2.1)*.4,-.5):i>=7?reach([22,-182],1):ang(.1,-.08),hb:i>=7?'open':'fist',armFront:i>=7?{b:1}:null,
    face:fl?{eye:'x',mouth:'o',blush:.5}:{eye:i>=8?'wink':'open',mouth:i>=8?'cat':'o',blush:.8},hs:fl?3:1,hem:fl?-2:0})}};
/* しゃがんで 下の たなを ととのえる（1回・さいごは しゃがんだ まま） */
M.crouch={n:9,ms:100,once:1,f:(t,i)=>{const d=smo(0,5,i),wig=i>=6?sin(i*2.2)*2:0;return pose({view:.45,y:d*34,lean:d*.22,ka:1,kb:1,fa:[-6,-5],fb:[9,-5],ra:0,
  pa:d>.5?reach([22+wig,-58+d*4],1):ang(-.1,.1),pb:d>.5?reach([30-wig,-54],1):ang(.1,-.1),ha:'open',hb:'open',face:{mouth:'smile',lx:1},hs:d*1.5,hem:d*2})}};
/* のび（1回） */
M.stretch={n:12,ms:115,once:1,f:(t,i)=>{const up=smo(0,3,i)*(1-smo(8,11,i)),sw=i>=4&&i<=8?sin((i-4)/4*TAU)*.14:0;
  return pose({y:-up*2,lean:sw,pa:ang(L(-.1,-2.6,up),L(.08,-.55,up)),pb:ang(L(.1,2.6,up),L(-.08,.55,up)),ha:up>.5?'open':'fist',hb:up>.5?'open':'fist',fa:[-7.5,-5],fb:[7.5,-5],ra:0,
    face:up>.4?{eye:'closed',mouth:'o',blush:.4}:{mouth:'smile'},hs:sw*8})}};
/* くるっと 回る（1回） */
M.spin={n:12,ms:70,once:1,f:(t,i)=>{const v=ease(cl(i/10,0,1))*TAU;return pose({view:v,y:-sin(i/10*PI)*2,pa:ang(-.7,.3),pb:ang(.7,-.3),ha:'open',hb:'open',face:{eye:i>=10?'wink':'happy',mouth:'big',blush:.5},hs:sin(v)*-3,ps:sin(v)*.4,hem:i<10?-3:0,sk:-sin(v)*3})}};
/* えっへん（こしに 手・1回） */
M.proud={n:8,ms:100,once:1,f:(t,i)=>{const k=smo(0,3,i);return pose({y:-k*1,ht:-.1*k,pa:k>.3?reach([-17,-103],-1):ang(-.1,.08),pb:k>.3?reach([17,-103],1):ang(.1,-.08),fa:[-9,-5],fb:[9,-5],face:{eye:k>.5?'closed':'open',mouth:k>.5?'big':'smile',blush:.4}})}};
/* ぼうしを なおす（サンタ服・1回） */
M.hat={n:10,ms:100,once:1,f:(t,i)=>{const k=smo(0,3,i)*(1-smo(7,9,i)),w=i>=3&&i<=7?sin(i*1.9)*1.5:0;return pose({ht:w*.03,pa:k>.2?reach([-19+w,L(-120,-188,k)],-1):ang(-.1,.08),pb:k>.2?reach([19+w,L(-120,-188,k)],1):ang(.1,-.08),ha:'open',hb:'open',armFront:{a:1,b:1},face:{mouth:'smile',eye:k>.6?'happy':'open'}})}};
/* 手で ハート（1回） */
const heartP={front:(c,P)=>{const h=lerp(P.parts.aa[1],P.parts.ab[1],.5);c.save();c.strokeStyle='#ff6f91';c.fillStyle='rgba(255,140,170,.35)';c.lineWidth=1.3;c.beginPath();const x=h[0],y=h[1]-4;c.moveTo(x,y+5);c.bezierCurveTo(x-8,y-1,x-4,y-8,x,y-3);c.bezierCurveTo(x+4,y-8,x+8,y-1,x,y+5);c.fill();c.stroke();c.restore()}};
M.heart={n:8,ms:110,once:1,f:(t,i)=>{const k=smo(0,3,i);return pose({ht:-.1*k,pa:k>.2?reach([-4,L(-100,-124,k)],-1):ang(-.1,.08),pb:k>.2?reach([4,L(-100,-124,k)],1):ang(.1,-.08),armFront:{a:1,b:1},ha:'open',hb:'open',prop:k>.9?heartP:null,face:{eye:k>.5?'wink':'open',mouth:'smile',blush:.85}})}};
/* 大ジャンプ（1回） */
M.jump={n:12,ms:80,once:1,f:(t,i)=>{const jy=[0,5,8,-10,-22,-28,-26,-18,-6,3,1,0][i],air=jy<-4,up=i>=3?1:0;
  return pose({y:jy,fa:[-8,-5+(air?jy+8:Math.min(0,jy))],fb:[8,-5+(air?jy+8:Math.min(0,jy))],ka:-1,kb:1,pa:ang(L(-.3,-2.3,up),-.2*up),pb:ang(L(.3,2.3,up),.2*up),ha:up?'open':'fist',hb:up?'open':'fist',
    face:{eye:up?'happy':'open',mouth:up?'big':'smile',blush:.5},hs:air?-3:2,ps:air?-.3:.2,hem:air?-4:jy>3?3:0})}};
/* スキップ（その場で・1回） */
M.skip={n:14,ms:85,once:1,f:(t,i)=>{const p=i/14*TAU*2,s=sin(p),hop=-Math.abs(sin(p))*7;
  return pose({view:.35,y:hop,fa:s>0?[-6,-5+hop-14*s]:[-7,-5+hop],fb:s<0?[7,-5+hop+14*s]:[7,-5+hop],ka:1,kb:1,pa:ang(-.5*s-.2,.4),pb:ang(-.5*s+.2,-.4),face:{eye:'happy',mouth:'open',blush:.5},hs:-hop*.2,ps:s*.3})}};
/* 2階: パジャマの 動き などは 同じ ものを 使う */
G.MIOMOT={M,stand,pose,reach,ang,smo,ease,cl,L};
})(typeof window!=='undefined'?window:globalThis);
