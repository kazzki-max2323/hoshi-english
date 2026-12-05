/* the poker game switched these off after building them; keep them off here too */
resVisit=function(){};
/* game clock: one in-game day lasts three real hours, same as the original */
/* 12/4 ユーザー「授業や単語帳、鉱山など、時間が止まらないようにして」: 前は document.hidden の間（スリープの見張りが「画面が止まった」と
   みなした間・スマホの画面が自動で消えた間も）時計を止め、もどっても30びょう分しか進めなかった。 どの画面でも 本当に過ぎた時間で進める。
   アプリを開いている間の画面オフ・切りかえは10分まで（ゲーム内80分）数える。アプリを閉じて開きなおしたときは今までどおり続きから */
setInterval(()=>{const nw=Date.now(),dt=Math.min(600,Math.max(0,(nw-(window._gT||nw-1000))/1000));window._gT=nw;const g0=S.gameMin||0;S.gameMin=(g0+dt*1440/10800)%1440;if(S.gameMin<g0)S.gday=(S.gday||0)+1;document.body.classList.toggle('bright',DK()<.45)},1000);
setInterval(save,15000);
window.BEACH={on:(n,f)=>{(BEACH_EV[n]=BEACH_EV[n]||[]).push(f)},scene:SCENE,sfx,S,save,ambient,startMusic,stopMusic,applyVol,FX};
