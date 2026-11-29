/* ミナ先生の 動き（Gemini の GIF → assets/mina/<動き>.webp、1回だけ うごく）
   授業・練習で 正解・まちがいの ときに 左下に 小さく 出てくる。 hoshi_minaMove=off で 出さない */
(()=>{
const M={ok:['clap','thumbsup','nod','cheer'],ng:['worry','think','shake'],streak:['cheer','clap'],hi:['wave','bow'],teach:['point','explain']};
const HAVE=new Set(['point','clap','think','wave','bow','nod','shake','thumbsup','explain','surprise','cheer','worry','laugh']);
const off=()=>{try{return localStorage.getItem('hoshi_minaMove')==='off'}catch(e){return false}};
const inStudy=()=>{const d=document.getElementById('dpov');return !!(d&&d.getClientRects().length)};
let last=0,lastMv='',streak=0,el=null,tm=0;
function play(kind,force){if(off())return false;const now=Date.now();if(!force&&now-last<7000)return false;
  const L=(M[kind]||[kind]).filter(m=>HAVE.has(m)&&m!==lastMv);if(!L.length)return false;const mv=L[Math.random()*L.length|0];last=now;lastMv=mv;
  if(!el){el=document.createElement('div');el.id='minaMove';el.setAttribute('aria-hidden','true');document.body.appendChild(el)}
  const im=new Image();im.alt='';im.draggable=false;im.onload=()=>{if(lastMv!==mv)return;el.innerHTML='';el.appendChild(im);el.className='on';clearTimeout(tm);tm=setTimeout(()=>{el.className=''},3600)};im.src=`assets/mina/${mv}.webp?${now}`;return mv}
function hook(){const S=window.BEACH&&BEACH.sfx;if(!S||S._mm)return;S._mm=1;
  const wrap=(k,fn)=>{const o=S[k];if(typeof o!=='function')return;S[k]=function(){const r=o.apply(this,arguments);try{fn()}catch(e){}return r}};
  wrap('correct',()=>{if(!inStudy())return;streak++;if(streak%3===0)play('streak',true);else if(Math.random()<.45)play('ok')});
  wrap('wrong',()=>{if(!inStudy())return;streak=0;if(Math.random()<.5)play('ng')})}
hook();setTimeout(hook,1500);
/* 授業・練習の 重ねが ひらいたら あいさつ（10分に 1回まで）、 🤔 教えて・わからない で 指さし・説明 */
let hiAt=0;new MutationObserver(()=>{if(inStudy()&&Date.now()-hiAt>600000){hiAt=Date.now();setTimeout(()=>play('hi',true),700)}}).observe(document.body,{childList:true});
addEventListener('click',e=>{const b=e.target.closest&&e.target.closest('button');if(!b||!inStudy())return;if(/🤔|💡/.test(b.textContent||''))setTimeout(()=>play('teach',true),300)},true);
/* ホームの ミナ先生を タップ → たまに 動く */
addEventListener('click',e=>{if(e.target.closest&&e.target.closest('#minaFace')&&Math.random()<.35)play(['wave','laugh','surprise','thumbsup','nod'][Math.random()*5|0],true)},true);
window.MINAMV={play,have:()=>[...HAVE]};
})();
