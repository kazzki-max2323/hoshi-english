/* ミオの 立ち絵（動きなし・12/31）。 SVG で ていねいに 描いて、 still.js が 4倍で 描いてから 小さく して PNG に する。
   座標は できあがりの ドット（はば 90・高さ 210、 足もと y=205）。 光は 左上から（右下に かげ）。 */
(function(G){
const f=n=>Math.round(n*100)/100;
/* 点を なめらかに つなぐ（Catmull-Rom → ベジェ） */
function smooth(pts,closed=true,t=1){const n=pts.length;let d=`M${f(pts[0][0])} ${f(pts[0][1])}`;const P=i=>closed?pts[(i+n)%n]:pts[Math.max(0,Math.min(n-1,i))];
  for(let i=0;i<(closed?n:n-1);i++){const p0=P(i-1),p1=P(i),p2=P(i+1),p3=P(i+2);const c1=[p1[0]+(p2[0]-p0[0])/6*t,p1[1]+(p2[1]-p0[1])/6*t],c2=[p2[0]-(p3[0]-p1[0])/6*t,p2[1]-(p3[1]-p1[1])/6*t];
    d+=`C${f(c1[0])} ${f(c1[1])} ${f(c2[0])} ${f(c2[1])} ${f(p2[0])} ${f(p2[1])}`}return d+(closed?'Z':'')}
const mir=pts=>pts.map(([x,y])=>[90-x,y]).reverse();
function hx(c){c=c.replace('#','');return [0,2,4].map(i=>parseInt(c.substr(i,2),16))}
function mix(a,b,t){const A=hx(a),B=hx(b);return '#'+A.map((v,i)=>Math.round(v+(B[i]-v)*t).toString(16).padStart(2,'0')).join('')}
const dk=(c,t=.2)=>mix(c,'#4a2a48',t),lt=(c,t=.35)=>mix(c,'#ffffff',t),ln=c=>mix(c,'#3a1e30',.6);
let uid=0;
/* かげつきの 形: 本体 → 右下の かげ（形を 左上へ ずらした 外がわ）→ 左上の つや → ふちどり */
function shape(d,c,o={}){const id='k'+(uid++),sx=o.sx==null?-2.4:o.sx,sy=o.sy==null?-1.4:o.sy;
  let s=`<clipPath id="${id}"><path d="${d}"/></clipPath><g clip-path="url(#${id})"><path d="${d}" fill="${o.sh||dk(c,o.st||.18)}"/><path d="${d}" fill="${c}" transform="translate(${sx} ${sy})"/>`;
  if(o.hl!==false)s+=`<path d="${d}" fill="${lt(c,.28)}" opacity="${o.ho||.55}" transform="translate(${-sx*.9+ (o.hx||0)} ${-sy*.9+(o.hy||0)}) scale(1)" clip-path="url(#${id})" style="mix-blend-mode:normal"/><path d="${d}" fill="${c}" transform="translate(${-sx*.4} ${-sy*.4})"/>`;
  if(o.inner)s+=o.inner;
  s+=`</g>`;if(o.line!==false)s+=`<path d="${d}" fill="none" stroke="${o.lc||ln(c)}" stroke-width="${o.lw||.8}" stroke-linejoin="round"/>`;return s}
const line=(d,c,w=.6,op=1)=>`<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" opacity="${op}"/>`;
const E=(x,y,rx,ry,c,extra='')=>`<ellipse cx="${f(x)}" cy="${f(y)}" rx="${f(rx)}" ry="${f(ry)}" fill="${c}" ${extra}/>`;

/* ---------- 体 ---------- */
let SK='#ffe4d2',SKS='#f6c2a8',SKL='#c98a72';
const HEAD={cx:45,cy:31};
/* 足（左＝画面の左。 右足は すこし 内またで ひざを まげる） */
const LEGL=[[31.5,104],[32.6,124],[34.2,146],[35.6,160],[36.2,178],[36.8,196],[40.6,197],[43.4,196],[42.6,178],[43.2,160],[44.4,146],[45.2,124],[45.2,106]];
const LEGR=[[44.8,106],[45,124],[46.2,146],[47.6,160],[47.4,178],[47.2,196],[50.4,197],[53.8,196],[54.6,178],[55.2,160],[56.2,146],[57.6,124],[58.6,104]];
/* うで（ひじを すこし はなし、 手は おなかの 前で かさねる） */
const ARML=[[29.6,62],[26.6,72],[25.6,84],[27.4,96],[33,104.6],[39,108],[41.2,105],[36,100.6],[31.8,94.6],[31.4,84],[33.4,72],[34.6,64]];
const ARMR=mir(ARML);
const TORSO=[[38.8,55],[38.6,59],[31,62.2],[29,66],[30.6,76],[32.4,86],[32.6,94],[31.4,104],[45,106],[58.6,104],[57.4,94],[57.6,86],[59.4,76],[61,66],[59,62.2],[51.4,59],[51.2,55]];

function legs(L){const b=L.bot||{};let s='';
  const legC=b.t==='pants'?b.c:SK;
  [LEGL,LEGR].forEach((P,i)=>{s+=shape(smooth(P),legC,{lc:b.t==='pants'?ln(b.c):SKL,sh:b.t==='pants'?dk(b.c,.2):SKS,sx:i?-1.8:-1.6,inner:b.t==='pants'&&b.pat?dots(b.pc,30,104,62,200,6.5):''})
    if(b.t!=='pants')s+=line(i?'M51.6 146.5q1.6 1.2 3.4 .2':'M36 146.5q1.6 1.2 3.4 .2',SKL,.45,.7)});
  return s}
function shoes(L){const s0=L.shoe;let s='';
  const one=(x,i)=>{if(s0.t==='sandal')return shape(smooth([[x-4.6,201.5],[x-3.6,198.4],[x,197.6],[x+4,198.6],[x+5,201.6],[x+4,204.4],[x,205],[x-4,204.4]]),SK,{lc:SKL,sh:SKS,hl:false})+
      `<path d="M${x-4.6} 203.4h9.6l.6 1.6h-10.8z" fill="${s0.c}"/>`+line(`M${x-4} 199.8q4 -2.4 8.2 .2`,s0.c,1.5)+line(`M${x} 197.8v3`,s0.c,1);
    if(s0.t==='slipper')return shape(smooth([[x-5,201],[x-4,197.4],[x,196.6],[x+4,197.4],[x+5.4,201],[x+4.4,204.6],[x,205.2],[x-4.4,204.6]]),s0.c,{hl:false})+E(x,199.6,3.6,1.6,lt(s0.c,.4));
    if(s0.t==='boot')return shape(smooth([[x-4.4,186],[x+4.4,186],[x+4.8,199],[x+5.6,203.4],[x+3.6,205.2],[x-4,205.2],[x-5.2,203],[x-4.8,196]]),s0.c,{})+shape(smooth([[x-5.4,184],[x+5.4,184],[x+5.6,188.6],[x-5.6,188.6]]),'#ffffff',{lc:'#d8d0d4',sh:'#e8e2e6'});
    return shape(smooth([[x-5,201],[x-4.2,197],[x,196.4],[x+4.4,197.4],[x+5.8,201.4],[x+4.6,205],[x-4.6,205]]),s0.c,{})+`<path d="M${x-5.2} 203h10.8" stroke="${s0.c2||'#6aa'}" stroke-width="1.2"/>`+line(`M${x-2} 198.4l3 .8M${x-2.4} 200.2l3.4 .8`,'#9aa',.5)};
  return one(39.8,0)+one(50.4,1)}
const ARMLS=[[29.6,62],[26.8,72],[25.4,86],[25.8,98],[26.6,104.4],[28.6,108.4],[31.6,106.6],[31.8,98],[31.4,86],[33.4,72],[34.6,64]];
function armsSide(L){const t=L.top;let s='';
  [ARMLS,mir(ARMLS)].forEach((P,i)=>{s+=shape(smooth(P),SK,{lc:SKL,sh:SKS,sx:i?-1.6:-1.2});
    if(t.sl==='short'||t.sl==='puff'){const pts=t.sl==='puff'?[[29.4,60.6],[24.2,66],[24,74],[28,77.4],[33.6,74.6],[35.4,64]]:[[29.4,61],[25.6,68],[25,77],[29.8,78.6],[33.6,76.4],[34.8,64]];s+=shape(smooth(i?mir(pts):pts),t.c,{sx:i?-1.6:-1,inner:t.pat==='flower'?flowers(t.pc,20,58,70,80,7):''})}
    if(t.sl==='long'||t.sl==='roll'){const pts=t.sl==='roll'?[[29.4,61],[26.2,72],[25.2,84],[25.4,88],[31.6,88.6],[31.4,84],[33.4,72],[35,63.6]]:[[29.4,61],[26.2,72],[25,86],[25.4,100],[32,100.6],[31.6,86],[33.4,72],[35,63.6]];
      s+=shape(smooth(i?mir(pts):pts),t.c,{sx:i?-1.6:-1,inner:t.pat==='dots'?dots(t.pc,20,60,70,104,6):''});
      if(t.cuff||t.fur){const c=[[25.2,96.4],[32,96.8],[32.2,101.4],[25.2,101]];s+=shape(smooth(i?mir(c):c,true,.4),t.fur?'#ffffff':dk(t.c,.08),{hl:false})}}
    const h=i?[61.4,107]:[28.6,107];s+=E(h[0],h[1],3.2,3.6,SK,`stroke="${SKL}" stroke-width=".6"`)});
  return s}
function arms(L){if(L.arms==='side')return armsSide(L);const t=L.top;let s='';
  [ARML,ARMR].forEach((P,i)=>{s+=shape(smooth(P),SK,{lc:SKL,sh:SKS,sx:i?-1.6:-1.2});
    const x0=i?90:0,m=v=>i?90-v:v;
    if(t.sl==='short'||t.sl==='puff'){const pts=t.sl==='puff'?[[29.4,60.6],[24.2,66],[24,74],[28,77.4],[33.6,74.6],[35.4,64]]:[[29.4,61],[25.6,68],[25,77],[29.8,78.6],[33.6,76.4],[34.8,64]];s+=shape(smooth(i?mir(pts):pts),t.c,{sx:i?-1.6:-1})+(t.sl==='puff'?line(i?`M${m(26)} 76.6q${-3} -1 -${-0}${0} 0`:'',ln(t.c),0):'')}
    if(t.sl==='long'||t.sl==='roll'){const pts=t.sl==='roll'?[[29.4,61],[26.2,72],[25.2,84],[25.6,90.6],[31.8,91.4],[31.2,84],[33.4,72],[35,63.6]]:[[29.4,61],[26.2,72],[25.2,84],[26.6,96],[32.6,104.4],[36.6,100.6],[31.6,94],[31.2,84],[33.4,72],[35,63.6]];
      s+=shape(smooth(i?mir(pts):pts),t.c,{sx:i?-1.6:-1,inner:t.pat?dots(t.pc,20,60,70,110,6):''});
      if(t.fur||t.sl==='long'&&t.cuff){const c=i?[[64.6,96.6],[59,105.6],[55,102.4],[60,93]]:[[25.4,96.6],[31,105.6],[35,102.4],[30,93]];s+=shape(smooth(c),t.fur?'#ffffff':lt(t.c,.15),{lc:'#d6ccd0',sh:'#ece6ea',hl:false})}
      if(t.sl==='roll'){const c=i?[[64.6,86],[64.4,91.6],[58,91.6],[58.6,86.4]]:[[25.4,86],[25.6,91.6],[32,91.6],[31.4,86.4]];s+=shape(smooth(c),lt(t.c,.1),{hl:false})}}});
  /* かさねた 手 */
  s+=shape(smooth([[37.8,104],[41.6,101.8],[45.8,103],[47,106.6],[44.6,110],[40,110],[37.4,107.4]]),SK,{lc:SKL,sh:SKS,hl:false});
  s+=shape(smooth([[43.6,103],[48,101.6],[52.2,104],[52.6,107.6],[49.4,110.2],[45.2,109.4],[43.2,106.4]]),SK,{lc:SKL,sh:SKS,hl:false});
  s+=line('M46.6 104.4q1.6 1.6 1 4M49 103.6q1.6 1.8 .8 4.4',SKL,.45,.8);
  return s}
function dots(c,x0,y0,x1,y1,g){let s='';for(let y=y0,r=0;y<y1;y+=g,r++)for(let x=x0+(r%2)*g/2;x<x1;x+=g)s+=E(x,y,.9,.9,c);return s}
function flowers(c,x0,y0,x1,y1,g){let s='';for(let y=y0,r=0;y<y1;y+=g,r++)for(let x=x0+(r%2)*g/2;x<x1;x+=g){for(let k=0;k<5;k++){const a=k/5*Math.PI*2;s+=E(x+Math.cos(a)*1.25,y+Math.sin(a)*1.25,1,1,c)}s+=E(x,y,.7,.7,'#ffe08a')}return s}
function check(c,x0,y0,x1,y1){let s='';for(let x=x0;x<x1;x+=5.2)s+=`<rect x="${x}" y="${y0}" width="2.2" height="${y1-y0}" fill="${c}" opacity=".35"/>`;for(let y=y0;y<y1;y+=5.2)s+=`<rect x="${x0}" y="${y}" width="${x1-x0}" height="2.2" fill="${c}" opacity=".35"/>`;return s}
function denim(c){let s='';for(let x=0;x<90;x+=1.8)s+=`<path d="M${x} 50l20 160" stroke="#fff" stroke-width=".35" opacity=".12"/>`;return s}
/* ---------- 服 ---------- */
function bottom(L){const b=L.bot||{},J=L.jumper;let s='';
  if(b.t==='skirt'||J){const c=J?J.c:b.c,ln_=b.len||34,fl=b.fl||12,hem=104+ln_;
    const P=[[33,92],[57,92],[59.6,102],[62+fl*.55,hem-6],[64+fl*.6,hem],[58,hem+2],[52,hem+1],[45,hem+2.4],[38,hem+1],[32,hem+2],[26-fl*.6,hem],[28-fl*.55,hem-6],[30.4,102]];
    let inner=J?denim(c):b.pat==='flower'?flowers(b.pc,22,95,72,hem+4,7.5):'';
    /* ひだ */
    const nP=b.pleat?7:4;for(let k=1;k<nP;k++){const t=k/nP,x0=33+24*t,x1=26-fl*.6+(38+fl*1.2)*t;inner+=line(`M${f(x0)} 96 Q${f((x0+x1)/2+(t-.5)*2)} ${f((96+hem)/2)} ${f(x1)} ${hem+1}`,dk(c,b.pleat?.34:.16),b.pleat?.6:.5)}
    if(b.fur)inner+=`<path d="M10 ${hem-4}h70v12h-70z" fill="#fff"/>`+line(`M${26-fl*.6} ${hem-3.6}Q45 ${hem-1} ${64+fl*.6} ${hem-3.6}`,'#ddd',.5);
    if(b.lace)inner+=line(`M${27-fl*.6} ${hem-1.6}Q45 ${hem+.6} ${63+fl*.6} ${hem-1.6}`,dk(c,.14),.5,.9).replace('stroke-linecap','stroke-dasharray=".9 1.1" stroke-linecap');
    s+=shape(smooth(P),c,{sx:-3,sy:-1,inner,st:.14});
    if(b.tie)s+=shape(smooth([[56,96],[60,99],[62.4,112],[59.6,113],[56.4,103]]),c,{inner:flowers(b.pc,50,90,70,120,6)})+E(57,97.6,2.6,2,dk(c,.12),`stroke="${ln(c)}" stroke-width=".6"`)}
  if(b.t==='shorts'){const y=104+b.len;s+=shape(smooth([[32.4,92],[57.6,92],[59.2,102],[60.2,y],[53.6,y+1.4],[46.4,y-1.6],[45,104],[43.6,y-1.6],[36.4,y+1.4],[29.8,y],[30.8,102]],true,.6),b.c,{inner:(b.pat==='denim'?denim(b.c):'')+(b.stripe?`<path d="M29.4 ${y-2.4}l7 1.4M60.6 ${y-2.4}l-7 1.4" stroke="${b.stripe}" stroke-width="1"/>`:'')+line(`M45 94v10`,dk(b.c,.3),.5)});
    if(b.pat==='denim')s+=line(`M30 ${y-.4}l6.4 1.4M60 ${y-.4}l-6.4 1.4`,'#dfe8f6',.6).replace('stroke-linecap','stroke-dasharray="1 1" stroke-linecap')}
  if(b.t==='pants')s+=shape(smooth([[32.4,92],[57.6,92],[59,104],[45.4,108],[31,104]]),b.c,{inner:b.pat?dots(b.pc,30,92,62,110,6.5):''});
  return s}
function top(L){const t=L.top;let s='';
  /* はだ（首・かた・むね元） */
  s+=shape(smooth(TORSO,true,.7),SK,{lc:SKL,sh:SKS,sx:-1.2,sy:-1.2});
  s+=line('M41 59.6q4 2.4 8 0',SKL,.5,.6);   // さこつ
  const lng=t.long?10:t.loose?6:0,low=104+lng;
  let P;
  if(t.neck==='cami'||t.neck==='tank'){const d=t.neck==='cami'?[35.4,66.6]:[36.6,63.4];P=[[d[0],d[1]],[34.6,74],[32.6,86],[32.6,94],[31,low],[45,low+1.6],[59,low],[57.4,94],[57.4,86],[90-d[0]+.8,74],[90-d[0],d[1]],[45,d[1]+6]]}
  else if(t.neck==='vopen')P=[[38.6,58.6],[31,62],[29.6,66],[31.2,76],[32.6,86],[32.6,94],[30.6,low],[45,low+1.6],[59.4,low],[57.4,94],[57.8,86],[58.8,76],[60.4,66],[59,62],[51.4,58.6],[45,61.6]];
  else if(t.neck==='off')P=[[29.8,64.4],[33,72],[32.6,86],[32.6,94],[30.6,low],[45,low+1.6],[59.4,low],[57.4,94],[57,86],[57,72],[60.2,64.4],[45,67.6]];
  else P=[[38.6,58.6],[31,62],[29.6,66],[31.2,76],[32.6,86],[32.6,94],[30.6,low],[45,low+1.6],[59.4,low],[57.4,94],[57.8,86],[58.8,76],[60.4,66],[59,62],[51.4,58.6],[45,61.6]];
  let inner=t.pat==='dots'?dots(t.pc,28,56,64,low+4,6):t.pat==='flower'?flowers(t.pc,26,56,66,low+4,7.5):'';
  inner+=line('M38 76q7 3.4 14 0',dk(t.c,.12),.5,.7);   // むねの しわ
  if(t.btn)for(let k=0;k<4;k++)inner+=E(45.4,66+k*9.6,.8,.8,dk(t.c,.4));
  if(t.btn)inner+=line(`M45.4 62v${low-62}`,dk(t.c,.15),.5);
  if(t.knot)inner+=shape(smooth([[52,102],[57,100.4],[59,104],[55.4,108],[53,112],[51,108.6]]),dk(t.c,.04),{hl:false});
  if(t.neck==='vopen')inner+=`<path d="M40 58.6L45 84L50 58.6Z" fill="${t.in||'#fff'}"/>`+line('M40 58.6L45 84L50 58.6',dk(t.c,.3),.7)+line(`M45 84v${low-84}`,dk(t.c,.3),.7)+E(45.4,88,.8,.8,dk(t.c,.4))+E(45.4,96,.8,.8,dk(t.c,.4));
  s+=shape(smooth(P,true,.8),t.c,{inner,sx:-2.6,sy:-1});
  if(t.neck==='cami'){s+=line('M36 66.4L37.4 58.6M54 66.4l-1.4 -7.8',lt(t.c,0),1)+line('M36 66.4L37.4 58.6M54 66.4l-1.4 -7.8',ln(t.c),.3);if(t.lace)s+=line('M35.6 66.8Q45 74.6 54.4 66.8',dk(t.c,.14),.6).replace('stroke-linecap','stroke-dasharray="1 1.2" stroke-linecap')}
  if(t.neck==='collar'){s+=shape(smooth([[45,62],[38.4,58.6],[36.6,62.6],[42,67]],true,.5),lt(t.c,.25),{hl:false})+shape(smooth([[45,62],[51.6,58.6],[53.4,62.6],[48,67]],true,.5),lt(t.c,.25),{hl:false})}
  if(t.neck==='round')s+=line('M38.8 58.8Q45 64.4 51.2 58.8',dk(t.c,.25),.7);
  if(t.neck==='off')s+=line('M30.4 64.8Q45 70.8 59.6 64.8',dk(t.c,.18),.7)+line('M34 66.6q2 1.6 4 .4M48 67.2q2 1.2 4-.2',dk(t.c,.1),.4);
  if(t.fur){s+=shape(smooth([[37.4,57.4],[45,62.4],[52.6,57.4],[56,60.6],[45,67.4],[34,60.6]]),'#ffffff',{lc:'#d8ced2',sh:'#ebe5e8',hl:false});
    s+=E(42.6,72,2.2,1.1,'#2f8a3a','transform="rotate(30 42.6 72)"')+E(46.6,72,2.2,1.1,'#2f8a3a','transform="rotate(-30 46.6 72)"')+E(44.6,73.6,1.1,1.1,'#e02030')+E(43.2,74.2,.9,.9,'#e02030')}
  if(t.belt){s+=`<path d="M32.2 91.6Q45 93.6 57.8 91.6v2.6Q45 96.2 32.2 94.2z" fill="${t.belt}"/>`;if(t.fur)s+=`<rect x="42.4" y="91.2" width="5.2" height="4" rx=".6" fill="none" stroke="#e8c060" stroke-width=".8"/>`}
  /* デニムの ジャンパースカートの むね当て */
  if(L.jumper){const c=L.jumper.c;s+=shape(smooth([[35.6,74],[54.4,74],[56,92],[45,93.6],[34,92]],true,.4),c,{inner:denim(c)+`<rect x="41.6" y="78.4" width="6.8" height="5.4" rx="1" fill="${dk(c,.08)}" stroke="${dk(c,.3)}" stroke-width=".5"/>`});
    s+=line('M36.6 75L35.6 61.6M53.4 75l1 -13.4',dk(c,.15),1.8)+E(36.6,75.6,1,1,'#e8c060')+E(53.4,75.6,1,1,'#e8c060')}
  return s}
function apron(L){const A=L.apron;if(!A)return '';const y0=A.bib?70:92,hem=104+A.len;let s='';
  if(A.bib)s+=line('M37.6 71L36.4 60M52.4 71l1.2 -11',dk(A.c,.2),1.4);
  const P=A.bib?[[37,70],[53,70],[54,90],[60.4,hem-2],[45,hem+1.4],[29.6,hem-2],[36,90]]:[[33.6,92],[56.4,92],[60.6,hem-2],[45,hem+1.4],[29.4,hem-2]];
  let inner=A.pat==='check'?check(A.pc,20,y0,72,hem+4):'';
  if(A.pat==='emb'){const fl=(x,y)=>{let r='';for(let k=0;k<5;k++){const a=k/5*Math.PI*2;r+=E(x+Math.cos(a)*1.7,y+Math.sin(a)*1.7,1.25,1.25,A.pc)}return r+E(x,y,.9,.9,'#ffd36a')+line(`M${x} ${y+2}q1.6 3 3.4 4.4`,'#7aa86a',.6)};inner+=fl(45,80)+fl(37,124)+fl(53,130)+fl(46,138)}
  inner+=`<rect x="39.6" y="${f((92+hem)/2-2)}" width="10.8" height="7" rx="1" fill="none" stroke="${dk(A.c,.25)}" stroke-width=".55"/>`;
  s+=shape(smooth(P,true,.45),A.c,{inner,sx:-2.4,sy:-1});
  s+=`<path d="M31.6 91.2Q45 93.4 58.4 91.2v2.2Q45 95.6 31.6 93.4z" fill="${dk(A.c,.28)}"/>`;
  return s}
/* ---------- 頭 ---------- */
let HC='#a0603a',HD='#6a3420',HL='#d8a070',IR=['#2e6a3a','#4fa05a','#8ad890','#18301f'];
function hairBack(L){const h=L.hair;
  const g=`<linearGradient id="hg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${HL}"/><stop offset=".35" stop-color="${HC}"/><stop offset="1" stop-color="${HD}"/></linearGradient>`;
  let P;
  if(h==='long'&&L.pony)P=[[45,6.4],[58,9],[65,20],[65,34],[62,46],[45,50],[28,46],[25,34],[25,20],[32,9]];
  else if(h==='bob')P=[[45,6.4],[58,9],[65.6,20],[66.4,34],[67.6,46],[70,53.4],[64.4,54],[60,57.6],[54,55],[45,57],[36,55],[30,57.6],[25.6,54],[20,53.4],[22.4,46],[23.6,34],[24.4,20],[32,9]];
  else if(h==='long')P=[[45,6.4],[58,9],[65.6,20],[66.6,36],[68.4,58],[70.6,80],[67,96],[60,99],[54,92],[45,96],[36,92],[30,99],[23,96],[19.4,80],[21.6,58],[23.4,36],[24.4,20],[32,9]];
  else if(h==='short'||h==='spiky')P=[[45,6.4],[58,9],[65,20],[65.6,32],[63.4,40],[45,38],[26.6,40],[24.4,32],[25,20],[32,9]];
  else if(h==='bun')P=[[45,6.4],[58,9],[65,20],[65.4,34],[63,42],[45,40],[27,42],[24.6,34],[25,20],[32,9]];
  else P=[[45,6.4],[58,9],[65,20],[65,34],[62,46],[45,50],[28,46],[25,34],[25,20],[32,9]];
  let s=`<defs>${g}</defs>`+shape(smooth(P),'url(#hg)',{sh:HD,lc:HD,hl:false,sx:-1.4,sy:0});
  if(h==='long')s+=line('M27 60q-3 18 -1 32M33 62q-2 16 1 30M57 62q2 16 -1 30M63 60q3 18 1 32',HD,.55,.7);
  if(h==='bun')s+=shape(smooth([[37,8],[40,0.4],[45,-1.6],[50,0.4],[53,8],[45,10]]),HC,{sh:HD,lc:HD,hl:false});
  if(h==='lowpony'||h==='blackpony'){}
  if(h==='pony'||L.pony){/* うしろの しっぽ（右に ゆれる） */s+=shape(smooth([[60,14],[66,12],[71.6,20],[73.6,34],[72,50],[68.4,62],[66.6,52],[67,38],[64,26]]),HC,{sh:HD,lc:HD,hl:false})+line('M68 22q3.6 14 1.4 34',HD,.5,.7)}
  return s}
function face(L){const ex=L.eye||{};let s='';const C=HEAD;
  /* りんかく */
  const F=[[45,11],[58,14],[63.6,26],[63,38],[60,46],[53.4,52.6],[45,55],[36.6,52.6],[30,46],[27,38],[26.4,26],[32,14]];
  s+=shape(smooth(F),SK,{lc:SKL,sh:SKS,sx:-1.6,sy:-1.2,hl:false});
  s+=E(26.6,36,2.6,3.6,SK,`stroke="${SKL}" stroke-width=".6"`)+E(63.4,36,2.6,3.6,SK,`stroke="${SKL}" stroke-width=".6"`);
  /* 目（大きめ・グリーン） */
  const eye=(x,o)=>{const y=37.4;let e='';
    e+=`<path d="M${x-4.6} ${y-2.6}Q${x} ${y-6.4} ${x+4.6} ${y-2.4}L${x+4.4} ${y+4.6}Q${x} ${y+7.6} ${x-4.4} ${y+4.6}Z" fill="#fff"/>`;
    e+=`<clipPath id="ec${o}"><path d="M${x-4.6} ${y-2.6}Q${x} ${y-6.4} ${x+4.6} ${y-2.4}L${x+4.4} ${y+4.6}Q${x} ${y+7.6} ${x-4.4} ${y+4.6}Z"/></clipPath><g clip-path="url(#ec${o})">`+
      `<ellipse cx="${x+o*.3}" cy="${y+1.6}" rx="3.9" ry="5.4" fill="url(#ir)"/><ellipse cx="${x+o*.3}" cy="${y+1.4}" rx="1.9" ry="2.8" fill="${IR[3]}"/>`+
      `<ellipse cx="${x+o*.3}" cy="${y+4.6}" rx="2.6" ry="1.4" fill="${lt(IR[2],.3)}" opacity=".7"/><path d="M${x-5} ${y-3}Q${x} ${y-6.8} ${x+5} ${y-3}v3Q${x} ${y-3.6} ${x-5} ${y}z" fill="#2a4a34" opacity=".45"/>`+
      E(x+1.6,y-1,1.5,1.7,'#fff')+E(x-1.6,y+4,.75,.75,'#fff')+`</g>`;
    e+=`<path d="M${x-5} ${y-2}Q${x} ${y-7} ${x+5} ${y-2.6}" fill="none" stroke="#3a2232" stroke-width="1.7" stroke-linecap="round"/>`;
    e+=`<path d="M${x+o*4.8} ${y-2.4}l${o*1.8} -1.4M${x+o*4.6} ${y-.6}l${o*1.6} -.4" stroke="#3a2232" stroke-width=".7" stroke-linecap="round"/>`;
    e+=`<path d="M${x-3.4} ${y+6.6}Q${x} ${y+7.8} ${x+3.4} ${y+6.6}" fill="none" stroke="#c98a72" stroke-width=".45"/>`;return e};
  s+=`<defs><linearGradient id="ir" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${IR[0]}"/><stop offset=".55" stop-color="${IR[1]}"/><stop offset="1" stop-color="${IR[2]}"/></linearGradient></defs>`;
  if(L.m){const me=(x,o)=>{const y=38.4;return `<path d="M${x-3.8} ${y-1.6}Q${x} ${y-4.4} ${x+3.8} ${y-1.4}L${x+3.6} ${y+3.6}Q${x} ${y+5.4} ${x-3.6} ${y+3.6}Z" fill="#fff"/>`+E(x+o*.2,y+1,2.7,3.6,`url(#ir)`)+E(x+o*.2,y+.9,1.3,1.9,IR[3])+E(x+1.1,y-.6,1.1,1.2,'#fff')+
      `<path d="M${x-4.2} ${y-1.2}Q${x} ${y-5} ${x+4.2} ${y-1.6}" fill="none" stroke="#3a2232" stroke-width="1.3" stroke-linecap="round"/>`};s+=me(36.4,-1)+me(53.6,1)}
  else s+=eye(36.4,-1)+eye(53.6,1);
  if(L.old)s+=line('M31.4 43.4q2 1 4 .4M54.6 43.8q2 .6 4-.4',SKL,.45,.7);
  /* まゆ */
  s+=L.m?line('M32 30.6Q36 28.6 40 29.6M50 29.6Q54 28.6 58 30.6',HD,1.3,.9):line('M32.6 29.6Q36 27.6 39.6 28.8M50.4 28.8Q54 27.6 57.4 29.6',HD,.8,.85);
  /* ほお */
  s+=E(33,45.4,3.6,1.9,'#ffa0b0',`opacity="${L.m?.22:.55}"`)+E(57,45.4,3.6,1.9,'#ffa0b0',`opacity="${L.m?.22:.55}"`);
  s+=line('M31.6 44.6l-.8 1.6M33.4 44.6l-.8 1.6M56.6 44.6l-.8 1.6M58.4 44.6l-.8 1.6','#ff7a90',.4,.8);
  /* はな・口 */
  s+=line('M45.4 43.2l.5 .8',SKL,.7);
  if(L.beard)s+=shape(smooth([[30,44],[36,49],[45,50],[54,49],[60,44],[60,50],[54,57],[45,59.6],[36,57],[30,50]]),L.beard,{lc:dk(L.beard,.3),hl:false});
  if(L.stub)s+=`<path d="M33 47Q45 58 57 47Q57 53 45 56Q33 53 33 47Z" fill="${SKL}" opacity=".18"/>`;
  if(L.m||L.beard)s+=line(L.beard?'M41.6 49.4Q45 51.4 48.4 49.4':'M41.4 48.4Q45 51 48.6 48.4','#8a3040',.8);
  else s+=`<path d="M41.4 48Q45 51.8 48.6 48Q45 49.4 41.4 48Z" fill="#c04a5a" stroke="#8a3040" stroke-width=".5" stroke-linejoin="round"/>`+E(45,49.8,1.4,.6,'#ff98a8');
  if(L.glass)s+=`<g fill="rgba(255,255,255,.18)" stroke="${L.glass===1?'#5a4a4a':L.glass}" stroke-width=".8"><circle cx="36.4" cy="38.6" r="5.6"/><circle cx="53.6" cy="38.6" r="5.6"/></g>`+line('M42 38.4q3 -1.4 6 0M30.8 37.6l-4 -1M59.2 37.6l4 -1',L.glass===1?'#5a4a4a':L.glass,.8);
  return s}
function hairFront(L){const h=L.hair;let s='';
  /* 頭の 上と 前髪（毛束を かさねる） */
  let top=[[45,5.6],[58.6,8.6],[65.6,18.6],[66.6,32],[64.4,30],[62.4,22],[60.4,30.6],[57,24.4],[53.4,32.6],[50.6,24],[46.4,31.6],[43.6,23.4],[38.6,31.4],[36.4,23.6],[31.6,30.4],[29.4,22.6],[26.4,30],[23.6,32],[24.4,18.6],[31.4,8.6]];
  if(h==='short'||h==='bun')top=[[45,5.6],[58.6,8.6],[65.6,18.6],[65.6,30],[63.4,26],[61.6,19.6],[57,23.6],[52.4,19],[47,24.4],[43,18.6],[37.4,23.4],[33,19],[28.4,24],[26.6,26],[24.4,30],[24.4,18.6],[31.4,8.6]];
  if(h==='spiky')top=[[45,1.6],[52,0],[54,5],[61,2.4],[60.6,8.6],[67,10],[65.6,18.6],[65.6,30],[63.4,26],[61.6,19.6],[57,23.6],[52.4,19],[47,24.4],[43,18.6],[37.4,23.4],[33,19],[28.4,24],[24.4,30],[24.4,18.6],[22.4,10],[29,8.4],[28,2.6],[36,4.6],[38,0]];
  s+=shape(smooth(top,true,.65),'url(#hg)',{sh:HD,lc:HD,hl:false,sx:-1.2,sy:-.6});
  /* 毛束の 線 */
  s+=line('M37 12Q33 18 31.6 28M45 9.4Q43 18 43.4 26M53 12Q57 18 57.6 28M41 11Q38 20 37.4 28M50 10.4Q51 18 51 26',HD,.45,.6);
  /* 横の 髪 */
  const sideL=h==='short'||h==='spiky'||h==='bun'?[[25,22],[23.6,30],[24.6,37.4],[27.2,38],[28.6,30]]:h==='pony'?[[25.4,22],[22.6,34],[23.8,46],[26.4,50.6],[27.8,42],[28.4,30]]:[[25,22],[21.8,34],[22,46],[20.4,54],[25.4,53.6],[28.8,49],[28.6,36],[29.4,26]];
  s+=shape(smooth(sideL),HC,{sh:HD,lc:HD,hl:false})+shape(smooth(mir(sideL)),HC,{sh:HD,lc:HD,hl:false});
  if(h==='bob'||h==='long')s+=line('M24 40q-.6 8 -2 12M66 40q.6 8 2 12',HD,.45,.7);
  /* つや（天使の わ） */
  s+=line('M30.4 16.4Q36 12 42 11.2',HL,1.6,.85)+line('M48 11.2Q54 12 59.6 16.4',HL,1.6,.85)+line('M31.6 17.6Q34 15.6 36.6 14.6M53.4 14.6Q56 15.6 58.4 17.6','#fff2dc',.7,.8);
  /* アホ毛 */
  if(!L.noAho)s+=line('M46 6Q49 1 52.6 3.4',HC,.9)+line('M46 6Q49 1 52.6 3.4',HD,.3);
  return s}
function acc(L){let r='';const as=Array.isArray(L.acc)?L.acc:[L.acc];for(const a of as)if(a)r+=acc1(L,a);return r}
function acc1(L,a){const ac=L.ac||'#c84a3a';
  if(a==='strawhat')return shape(smooth([[8,22],[20,15.4],[45,13],[70,15.4],[82,22],[70,26],[45,27],[20,26]],true,.8),'#f0d48a',{lc:'#a8843a'})+shape(smooth([[27,18],[29,6],[45,2],[61,6],[63,18],[45,20]],true,.7),'#f4dc96',{lc:'#a8843a'})+`<path d="M27.4 14Q45 18 62.6 14v3.6Q45 21.4 27.4 17.6z" fill="${ac}"/>`;
  if(a==='capc')return shape(smooth([[23.6,24],[25,10],[45,3.6],[65,10],[66.4,24]],true,.7),ac,{})+shape(smooth([[22,23],[45,20],[68,23],[70,27.4],[45,25],[20,27.4]],true,.6),dk(ac,.08),{hl:false})+E(45,4.6,1.6,1.2,dk(ac,.2));
  if(a==='beanie')return shape(smooth([[23,24],[24,10],[45,2.4],[66,10],[67,24],[45,22]],true,.7),ac,{inner:[30,36,42,48,54,60].map(x=>line(`M${x} 6v14`,dk(ac,.2),.5)).join('')})+shape(smooth([[22,20],[45,17],[68,20],[68.4,26.4],[45,24],[21.6,26.4]],true,.5),dk(ac,.12),{hl:false});
  if(a==='beret')return shape(smooth([[20,16],[30,6],[48,3],[66,8],[70,16],[60,19],[40,19]],true,.8),ac,{})+E(46,3.4,1.2,1.6,dk(ac,.3));
  if(a==='flatcap')return shape(smooth([[23,22],[26,9],[45,4.6],[64,9],[67,20],[60,24],[45,23],[30,24]],true,.7),ac,{})+shape(smooth([[28,22],[45,20],[62,22],[60,26],[45,25],[30,26]],true,.6),dk(ac,.15),{hl:false});
  if(a==='headband')return shape(smooth([[24,24],[30,12],[45,8.6],[60,12],[66,24],[64.4,25.6],[60,15],[45,12],[30,15],[25.6,25.6]],true,.6),ac,{hl:false});
  if(a==='towelband')return shape(smooth([[22.4,22],[30,9.4],[45,5.4],[60,9.4],[67.6,22],[66,27.4],[60,17],[45,13],[30,17],[24,27.4]],true,.6),'#f8f8f6',{lc:'#b8bcc0',sh:'#dfe2e6'})+shape(smooth([[63,20],[70,22],[68.4,27]]),'#f8f8f6',{lc:'#b8bcc0',hl:false});
  if(a==='kerchief')return shape(smooth([[23,24],[24,10],[45,3],[66,10],[67,24],[45,17]],true,.7),'#fbfbf6',{lc:'#c0bcb0',sh:'#e6e2d8'})+shape(smooth([[63,22],[70,26],[66,29]]),'#fbfbf6',{lc:'#c0bcb0',hl:false});
  if(a==='phones')return `<path d="M33 60Q45 70 57 60" fill="none" stroke="${ac}" stroke-width="2.2"/>`+E(32.6,59,3.4,4,ac,`stroke="${dk(ac,.3)}" stroke-width=".6"`)+E(57.4,59,3.4,4,ac,`stroke="${dk(ac,.3)}" stroke-width=".6"`);
  if(a==='bag'){const c=L.bagc||'#a06a3a';return line('M33.6 62L57 104',dk(c,.1),1.8)+shape(smooth([[51,98],[63,97],[63.6,110],[51.4,111]],true,.3),c,{inner:`<path d="M51 98h12.6v4.6H51z" fill="${dk(c,.15)}"/>`})}
  if(a==='camera')return line('M36 62Q45 74 54 62',ln('#333333'),1)+shape(smooth([[39,74],[51,74],[51.4,82],[38.6,82]],true,.3),'#3a3a40',{inner:E(45,78,3,3,'#606070')+E(45,78,1.6,1.6,'#9ab')})
  if(a==='toolbelt')return `<path d="M31 92.6h28v3H31z" fill="#7a4a2a"/>`+shape(smooth([[33,95],[40,95],[40,103],[33,103]],true,.3),'#9a6a3a',{hl:false})+shape(smooth([[50,95],[57,95],[57,102],[50,102]],true,.3),'#9a6a3a',{hl:false})+line('M58 96l3 10',`#888`,1.2);

  if(a==='bandana')return shape(smooth([[24,22],[30,12],[45,8.6],[60,12],[66,22],[64.6,25.6],[60,17],[45,13.6],[30,17],[25.4,25.6]],true,.6),'#ffd23f',{lc:'#b88a10',inner:[30,36,42,48,54,60].map((x,i)=>E(x,i%2?15.8:16.6,.8,.8,'#fff6c8')).join('')})+
    shape(smooth([[63.8,20],[70.4,15.6],[71.6,21],[66,23.4]]),'#ffd23f',{lc:'#b88a10',hl:false})+shape(smooth([[64,22.4],[69.6,26.4],[66.4,28.4]]),'#ffd23f',{lc:'#b88a10',hl:false});
  if(a==='clip')return shape(smooth([[29.6,22.4],[35.6,19.4],[36.4,21],[30.4,24]]),'#f2b84a',{lc:'#a8741c',hl:false});
  if(a==='flower'){let r='';for(let k=0;k<5;k++){const t=k/5*Math.PI*2;r+=E(28+Math.cos(t)*2.8,20+Math.sin(t)*2.8,2.4,2.4,'#ff7a6a','stroke="#d04a40" stroke-width=".5"')}return r+E(28,20,1.5,1.5,'#ffd84a')}
  if(a==='santa')return shape(smooth([[23.4,18],[30,6],[44,1.4],[58,4],[70,9.4],[74,18],[70.4,16],[66,18.6]],true,.6),'#c8283a',{lc:'#7a1020'})+shape(smooth([[22,16],[45,11.4],[68,16],[68.6,21.4],[45,17.4],[21.4,21.4]],true,.7),'#ffffff',{lc:'#d6ccd0',sh:'#ebe5e8',hl:false})+E(73.6,19.4,4,4,'#fff','stroke="#d6ccd0" stroke-width=".6"');
  if(a==='towel')return shape(smooth([[22.6,24],[24,8],[38,1.6],[56,2.4],[67.6,10],[67.4,24],[60,17.6],[45,15],[30,17.6]],true,.7),'#fbfbff',{lc:'#b8bed6',sh:'#dfe3f2'})+line('M30 15Q42 6 58 4M36 4Q50 10 64 16',' #c8cce0'.trim(),.6);
  if(a==='cap')return shape(smooth([[23.6,24],[25,10],[45,3.6],[65,10],[66.4,24]],true,.7),'#fdfdfb',{lc:'#a8acb4'})+shape(smooth([[22,23],[45,20],[68,23],[70,27.4],[45,25],[20,27.4]],true,.6),'#f2f4f6',{lc:'#a0a4ac',hl:false});
  return ''}
/* ---------- ぜんぶ ---------- */
function setPal(L){const sk=L.skin||'#ffe4d2';SK=sk;SKS=mix(sk,'#d86a5a',.22);SKL=mix(sk,'#7a3a30',.42);
  const h=L.hc||'#a0603a';HC=h;HD=mix(h,'#2a1020',.42);HL=mix(h,'#fff0d0',.38);
  const e=L.ec||'#4fa05a';IR=[mix(e,'#102010',.45),e,mix(e,'#ffffff',.35),mix(e,'#000000',.7)]}
function svg(L){uid=0;setPal(L);const wide=L.m?`<g transform="translate(45 0) scale(1.09 1) translate(-45 0)">`:'<g>';
  let body=hairBack(L)+legs(L)+shoes(L)+wide+bottom(L)+top(L)+apron(L)+arms(L)+'</g>'+face(L)+hairFront(L)+acc(L);
  if(L.scale)body=`<g transform="translate(45 205) scale(${L.scale}) translate(-45 -205)">${body}</g>`;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 90 210" width="360" height="840">${body}</svg>`}
const LOOKS={
 whiteskirt_bob:{hair:'bob',top:{c:'#fbf8f1',neck:'cami',lace:1},bot:{t:'skirt',c:'#fbf8f1',len:34,fl:12,lace:1},shoe:{c:'#8a5a3a',t:'sandal'}},
 whiteskirt_longwave:{hair:'long',top:{c:'#fbf8f1',neck:'cami',lace:1},bot:{t:'skirt',c:'#fbf8f1',len:34,fl:12,lace:1},shoe:{c:'#8a5a3a',t:'sandal'}},
 tankdenim_longwave:{hair:'long',top:{c:'#fbf8f1',neck:'tank'},bot:{t:'shorts',c:'#5a7fb0',len:10,pat:'denim'},shoe:{c:'#8a5a3a',t:'sandal'}},
 denimjumper_bobband:{hair:'bob',acc:'bandana',top:{c:'#fbf6ea',neck:'round',sl:'short'},jumper:{c:'#4f74a6'},bot:{len:38,fl:8},shoe:{c:'#8a5a3a',t:'sandal'}},
 pajama_bob:{hair:'bob',top:{c:'#bcd6f0',neck:'collar',sl:'long',pat:'dots',pc:'#eef5ff',btn:1,cuff:1},bot:{t:'pants',c:'#bcd6f0',pat:'dots',pc:'#eef5ff'},shoe:{c:'#f4f4fa',t:'slipper'}},
 flowerdress_bob:{hair:'bob',top:{c:'#fbeedd',neck:'collar',sl:'puff',pat:'flower',pc:'#eaa2a2',belt:'#c98a6a'},bot:{t:'skirt',c:'#fbeedd',len:38,fl:15,pat:'flower',pc:'#eaa2a2'},shoe:{c:'#8a5a3a',t:'sandal'}},
 apron_bob:{hair:'bob',acc:'clip',top:{c:'#fbfbf7',neck:'round',sl:'short'},bot:{t:'skirt',c:'#2c3a62',len:30,fl:9,pleat:1},apron:{c:'#ecd8b2',pat:'check',pc:'#a88a5e',len:38},shoe:{c:'#7a4a2a',t:'sandal'}},
 seatee_bob:{hair:'bob',acc:'flower',top:{c:'#ffffff',neck:'round',sl:'short',loose:1,knot:1},bot:{t:'skirt',c:'#ff9a5c',len:30,fl:8,pat:'flower',pc:'#ffd06a',tie:1},shoe:{c:'#e8b070',t:'sandal'}},
 flowerapron_pony:{hair:'pony',top:{c:'#f6eee2',neck:'off',sl:'long'},bot:{t:'skirt',c:'#3a2c30',len:36,fl:10},apron:{c:'#efe4d2',pat:'emb',pc:'#e48a8a',len:42,bib:1},shoe:{c:'#5a3a2a',t:'sandal'}},
 santacoat_bob:{hair:'bob',acc:'santa',top:{c:'#c8283a',neck:'fur',sl:'long',fur:1,belt:'#2a1a1a'},bot:{t:'skirt',c:'#c8283a',len:36,fl:13,fur:1},shoe:{c:'#7a1a24',t:'boot'}},
 bath:{hair:'bob',acc:'towel',top:{c:'#a9c8f0',neck:'collar',sl:'long',pat:'dots',pc:'#ffffff',btn:1,cuff:1},bot:{t:'pants',c:'#a9c8f0',pat:'dots',pc:'#ffffff'},shoe:{c:'#bcd0f0',t:'slipper'}},
 shirt:{hair:'bob',top:{c:'#fdfdfb',neck:'collar',sl:'roll',long:1,btn:1},bot:{t:'shorts',c:'#9aa0a8',len:24},shoe:{c:'#f2c6c6',t:'slipper'}},
};
/* お客さん（assets/guest/<id>/stand.png）。 手は 下ろす（arms:'side'） */
const S='side';
const GUESTS={
 gen:{m:1,old:1,arms:S,hair:'short',hc:'#d8d8d8',skin:'#e8b890',ec:'#6a5040',beard:'#f2f2f2',acc:'towelband',noAho:1,top:{c:'#2e3a5a',neck:'round',sl:'long'},apron:{c:'#e8b830',len:50,bib:1},bot:{t:'pants',c:'#3a3a44'},shoe:{c:'#2a2a30',t:'boot'},scale:1.0},
 anna:{arms:S,hair:'long',hc:'#e8c070',ec:'#4a8ac8',acc:'strawhat',ac:'#ff7a8a',top:{c:'#8ad8c4',neck:'collar',sl:'short',btn:1},bot:{t:'skirt',c:'#fbf8f0',len:34,fl:12},shoe:{c:'#ff8a7a',t:'sandal'}},
 ken:{m:1,arms:S,hair:'spiky',hc:'#2a2430',ec:'#4a3a30',acc:'bag',bagc:'#a06a3a',top:{c:'#f4c84a',neck:'round',sl:'short'},bot:{t:'pants',c:'#2e3e62'},shoe:{c:'#f6f6f6',t:'sneaker',c2:'#c8c8c8'}},
 haru:{old:1,arms:S,hair:'bun',hc:'#b8b8bc',ec:'#6a5040',glass:1,noAho:1,top:{c:'#c8a8dc',neck:'vopen',sl:'long',in:'#f8f2ea'},bot:{t:'skirt',c:'#6a4a7a',len:52,fl:8},shoe:{c:'#4a3a3a',t:'sneaker',c2:'#3a2a2a'},scale:.95},
 joe:{m:1,arms:S,hair:'spiky',hc:'#e0b050',skin:'#e8b890',ec:'#3a7ab0',top:{c:'#ff8a7a',neck:'collar',sl:'short',pat:'flower',pc:'#fff4e0',btn:1},bot:{t:'shorts',c:'#6a6e80',len:18},shoe:{c:'#3a3a3a',t:'sandal'}},
 luna:{arms:S,hair:'long',hc:'#2a2028',ec:'#5a4030',acc:'beret',ac:'#b8303a',top:{c:'#a8c8ec',neck:'collar',sl:'long'},apron:{c:'#f6f4ee',len:56,bib:1},bot:{t:'skirt',c:'#3a3a48',len:56,fl:8},shoe:{c:'#5a3a2a',t:'sneaker',c2:'#3a2a1a'}},
 taku:{m:1,arms:S,hair:'short',hc:'#2a2028',ec:'#4a3a30',acc:'capc',ac:'#d8403a',top:{c:'#fbfbf8',neck:'round',sl:'short'},bot:{t:'pants',c:'#3a5a8a'},shoe:{c:'#d8403a',t:'sneaker',c2:'#ffffff'}},
 mei:{arms:S,hair:'bob',hc:'#e8cc80',ec:'#5a8a4a',acc:'kerchief',noAho:1,top:{c:'#9ad09a',neck:'round',sl:'short'},apron:{c:'#e8d8b4',len:48,bib:1},bot:{t:'skirt',c:'#6a5a4a',len:48,fl:8},shoe:{c:'#7a5a3a',t:'sneaker',c2:'#5a3a2a'}},
 paul:{m:1,arms:S,hair:'short',hc:'#5a3a2a',ec:'#4a6a8a',acc:['capc','bag'],ac:'#c83a3a',bagc:'#c84a3a',top:{c:'#4a72b0',neck:'collar',sl:'short',btn:1},bot:{t:'pants',c:'#2e3448'},shoe:{c:'#2a2a2a',t:'sneaker',c2:'#444'}},
 sara:{arms:S,hair:'long',pony:1,hc:'#2a2024',ec:'#5a4030',top:{c:'#fbfbfd',neck:'collar',sl:'short'},bot:{t:'skirt',c:'#9ac0e4',len:34,fl:10},shoe:{c:'#ffffff',t:'sneaker',c2:'#ccc'}},
 dai:{m:1,arms:S,hair:'short',hc:'#2a2024',skin:'#e0aa80',ec:'#4a3a30',stub:1,acc:['beanie','toolbelt'],ac:'#2e3e5e',noAho:1,top:{c:'#e8823a',neck:'round',sl:'short'},bot:{t:'pants',c:'#6a4e36'},shoe:{c:'#4a3020',t:'boot'},scale:1.02},
 lily:{arms:S,hair:'pony',hc:'#d8643a',ec:'#4a8a4a',acc:'headband',ac:'#ff8aa8',top:{c:'#ffd0dc',neck:'collar',sl:'puff'},bot:{t:'skirt',c:'#7ab07a',len:40,fl:10},shoe:{c:'#a0704a',t:'sandal'}},
 tom:{m:1,arms:S,hair:'short',hc:'#b8945a',ec:'#5a6a4a',acc:['flatcap','camera'],ac:'#5a5a5e',noAho:1,top:{c:'#7a8a5a',neck:'collar',sl:'long',btn:1},bot:{t:'pants',c:'#c8b48a'},shoe:{c:'#5a3a22',t:'boot'}},
 /* 通りすがりの お客さん（名前は 見た目から。 game/guest-gif.js の POOL） */
 p1:{m:1,arms:S,hair:'short',hc:'#6a4a32',ec:'#4a3a30',top:{c:'#4a8ad0',neck:'round',sl:'short'},bot:{t:'pants',c:'#3a4a6a'},shoe:{c:'#f2f2f2',t:'sneaker',c2:'#888'}},
 p2:{arms:S,hair:'bob',hc:'#3a2a2a',ec:'#5a4030',top:{c:'#f6a8c0',neck:'round',sl:'puff'},bot:{t:'skirt',c:'#f6a8c0',len:40,fl:12},shoe:{c:'#fbfbfb',t:'sandal'}},
 p3:{m:1,arms:S,hair:'short',hc:'#2a2028',ec:'#4a3a30',glass:1,top:{c:'#9aa0aa',neck:'round',sl:'long'},bot:{t:'pants',c:'#2a2a30'},shoe:{c:'#2a2a2a',t:'sneaker',c2:'#555'}},
 p4:{arms:S,hair:'long',hc:'#8a5a3a',ec:'#4a7a4a',acc:'beret',ac:'#4a9a5a',top:{c:'#fbfbf6',neck:'round',sl:'short'},bot:{t:'skirt',c:'#5a7fb0',len:30,fl:8},shoe:{c:'#6a4a2a',t:'sandal'}},
 p5:{m:1,arms:S,hair:'spiky',hc:'#4a3020',skin:'#e8b890',ec:'#4a3a30',top:{c:'#2e3e62',neck:'collar',sl:'short',btn:1},bot:{t:'shorts',c:'#c8b48a',len:18},shoe:{c:'#3a3a3a',t:'sandal'}},
 p6:{arms:S,hair:'pony',hc:'#7a4a2a',ec:'#5a4030',top:{c:'#fbfbfd',neck:'collar',sl:'short'},bot:{t:'skirt',c:'#f2c84a',len:36,fl:10},shoe:{c:'#ffffff',t:'sneaker',c2:'#ccc'}},
 yuki:{arms:S,hair:'bob',hc:'#2a2028',ec:'#5a4a6a',glass:'#4a3a3a',acc:'phones',ac:'#f4f4f0',top:{c:'#c8b4ec',neck:'round',sl:'long',cuff:1},bot:{t:'skirt',c:'#3a3a44',len:58,fl:9},shoe:{c:'#3a3a44',t:'sneaker',c2:'#222'}},
};
G.MIOSTILL={svg,LOOKS,GUESTS};
if(typeof module!=='undefined')module.exports={svg,LOOKS,GUESTS};
})(typeof window!=='undefined'?window:globalThis);
