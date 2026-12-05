/* 12/5 ⛏️ 鉱山の 入口は 浜辺から（お店の 中の 入口は なくした）。
   絵は beach/scene.js の mineDraw（海の むこうの 火山の 右すそ）。 ここは その上に 見えない ボタンを かさねるだけ */
(function(){const $=id=>document.getElementById(id),H=window.HE,sf=k=>{try{SFX[k]&&SFX[k]()}catch(e){}};
function place(){const w=$('window');if(!w)return;let b=$('mineGate');
  if(!b){b=document.createElement('button');b.id='mineGate';b.setAttribute('aria-label','単語の 鉱山の 入口');w.appendChild(b);
    b.onclick=e=>{e.stopPropagation();if(H.screen!=='home')return;sf('open');try{MINE.open()}catch(_){}}}
  let bx,d;try{bx=SCENE.mineBox();d=SCENE.dbg()}catch(e){return}
  if(!bx){b.hidden=true;return}b.hidden=false;
  const mw=Math.max(48,bx[2]),mh=Math.max(48,bx[3]),cx=bx[0]+bx[2]/2,by=bx[1]+bx[3];   // 遠くて 小さいので タップの 広さは 48px 以上
  b.style.width=mw+'px';b.style.height=mh+'px';b.style.left=Math.round(cx-mw/2-d.WL)+'px';b.style.top=Math.round(by-mh-d.WT)+'px';
  b.classList.toggle('off',H.screen!=='home')}
setTimeout(place,700);addEventListener('resize',()=>setTimeout(place,250));setInterval(place,2500);
H.on('home',()=>setTimeout(place,80));
})();
