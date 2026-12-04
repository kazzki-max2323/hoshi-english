/* ⛏️ 鉱山だけの 効果音（12/5 ユーザー「効果音が 浜辺と 一緒だから、鉱山だけの 音を 作って」）
   浜辺は 木琴・木の 音。 鉱山は 金属（つるはし・かなとこ）・岩・じゃり・水の しずく ＋ 洞窟の こだま。
   しくみ: BEACH.sfx の 同じ 名前（correct・wrong・tap…）を 包んで、 画面が 鉱山（パネルに .dgp）の ときだけ 鉱山の 音に かえる。
   鉱山の ための 新しい 音: mHit/mCrit/mGraze（こうげき）・mGuard（盾）・mKill（たおした）・mStairs（階段）・mTrap（わな）。
   鉱山の 外で 新しい 音を よんでも 鳴る（そのまま 鉱山の 音）。 beach/scene.js は 手で 書きかえない。 */
(()=>{const X=window.BEACH&&BEACH.sfx;if(!X||typeof tone!=='function')return;
const P=a=>a[Math.random()*a.length|0],R=(a,b)=>a+Math.random()*(b-a);
/* こだま: 同じ 音を 小さく おくらせて 2〜3回（洞窟の ひびき） */
const echo=(fn,n=2,gap=.14,k=.33)=>{fn(0,1);for(let i=1;i<=n;i++)fn(gap*i,Math.pow(k,i))};
/* 金属: つるはしが 石に あたる 「キン」。 ずれた 倍音で ベルより かたい 音 */
const kin=(f,v=.04,dl=0,d=.22)=>{tone(f,d,'triangle',v,dl);tone(f*2.41,d*.45,'sine',v*.45,dl);tone(f*3.87,d*.22,'sine',v*.25,dl);noise(.012,{v:v*.9,type:'highpass',f:4500,delay:dl})};
/* 岩: ゴツッ（ひくい 胴の 音 ＋ くだける ざらざら） */
const rock=(v=.06,dl=0,f=130)=>{tone(f,.12,'sine',v,dl,f*.55);noise(.09,{v:v*.8,type:'lowpass',f:700,f2:250,delay:dl,attack:.003})};
/* じゃり: ザッ */
const grav=(v=.03,dl=0)=>{noise(R(.04,.07),{v,f:R(900,1500),q:1.4,delay:dl,attack:.003});noise(.03,{v:v*.5,type:'highpass',f:3000,delay:dl+.015})};
/* 水の しずく: ポチャン */
const drip=(v=.03,dl=0)=>{const f=R(1100,1500);tone(f,.07,'sine',v,dl,f*1.7)};

const M={
 /* 正解: つるはしで 「キン・コーン」（毎回 ちがう 高さ・こだま つき） */
 correct:()=>{const s=P([[784,1175],[880,1319],[698,1047],[784,988,1319],[659,988]]);s.forEach((f,i)=>echo((d,k)=>kin(f,.045*k,i*.08+d,.3),2,.16,.3))},
 /* まちがい: 岩に はねかえされて ゴッ…ぱらぱら */
 wrong:()=>{rock(.07,0,150);rock(.05,.13,110);noise(.35,{v:.025,type:'lowpass',f:900,f2:200,delay:.18,attack:.05})},
 /* 一歩・タップ: じゃりを ふむ 音 */
 tap:()=>grav(.028),
 step:()=>{grav(.032);grav(.022,.11)},
 /* ひろう: 石を ひろって ポケットへ 「カチッ・コロ」 */
 pickup:()=>{kin(R(1300,1600),.03,0,.12);rock(.025,.07,260);echo((d,k)=>kin(R(1900,2200),.02*k,.1+d,.1),1,.15,.35)},
 /* コイン: 金属の 小さい 「チン」が 洞窟に ひびく */
 coin:()=>echo((d,k)=>{kin(P([1568,1760,1976]),.028*k,d,.18)},2,.13,.35),
 coinIn:()=>{kin(R(1500,1900),.016,0,.08);noise(.02,{v:.02,type:'highpass',f:4000})},
 /* ひらく（🎒・地図）: 革の かばんを あける 音 */
 open:()=>{noise(.1,{v:.045,type:'lowpass',f:1400,f2:600,attack:.01});rock(.03,.06,200)},
 /* もどる: うつろな 下がる 音 */
 back:()=>{const f=R(420,480);tone(f,.12,'triangle',.03,0,f*.6);noise(.05,{v:.015,type:'lowpass',f:600,delay:.05})},
 /* ほる（つるはしの 一撃）: キン ＋ ゴツッ ＋ こだま */
 knock:()=>{kin(R(1050,1250),.05,0,.2);rock(.06,.015,140);echo((d,k)=>kin(1150,.02*k,d,.12),2,.17,.4)},
 /* ポン → しずくの 音 */
 pop:()=>echo((d,k)=>drip(.03*k,d),2,.2,.3),
 /* できあがり・小さな クリア: かなとこを 3回 たたく ＋ こだま */
 done:()=>{const b=P([523,587,494]);[0,4,7].forEach((n,i)=>{const f=b*Math.pow(2,n/12);echo((d,k)=>kin(f,.045*k,i*.12+d,.35),2,.16,.3)});rock(.03,.36,120)},
 /* モンスターが せまる: ひくい うなり ＋ 石が ずれる */
 tease:()=>{tone(85,.45,'sawtooth',.018,0,62);noise(.4,{v:.035,type:'lowpass',f:300,attack:.1})},
 /* おいわい（レベルアップ・区切り・宝）: かなとこの 和音を 上へ。 大きな おいわい(3)だけ 上に 小さな きらめき */
 fanfare:lv=>{lv=lv|0;const b=[392,440,494,523][Math.min(3,lv)];[0,4,7,12,16].slice(0,3+Math.min(2,lv)).forEach((n,i)=>{const f=b*Math.pow(2,n/12);echo((d,k)=>kin(f,.05*k,i*.1+d,.45),2,.18,.32)});
  rock(.05,0,110);if(lv>=3)[2093,2637,3136].forEach((f,i)=>tone(f,.4,'sine',.012,.55+i*.07))},
 /* ⚔️ こうげき（正解）: ザシュッ ＋ ガツン */
 mHit:()=>{noise(.08,{v:.06,f:2600,f2:900,q:1,attack:.004});kin(R(900,1100),.04,.04,.15);rock(.06,.05,160)},
 /* 会心の いちげき: 2れんだ ＋ ひびき */
 mCrit:()=>{noise(.1,{v:.08,f:3200,f2:800,q:1,attack:.003});kin(1320,.05,.04,.3);rock(.08,.05,170);kin(1760,.045,.16,.35);rock(.06,.17,120);echo((d,k)=>kin(1760,.025*k,.3+d,.2),2,.17,.35)},
 /* ずれた こうげき（まちがい・少しだけ あたる）: かすった 音 */
 mGraze:()=>{noise(.07,{v:.03,f:1800,f2:1200,q:2});tone(300,.08,'triangle',.02,.03,240)},
 /* 🛡️ 盾で ふせいだ: ガン！ と 金属が なる */
 mGuard:()=>{noise(.02,{v:.06,type:'highpass',f:3000});kin(587,.05,0,.5);kin(831,.03,0,.4);rock(.04,.01,180)},
 /* たおした: くずれて ポンと 消える ＋ こだま */
 mKill:()=>{noise(.5,{v:.07,type:'lowpass',f:1500,f2:150,attack:.01});tone(330,.3,'triangle',.03,0,110);echo((d,k)=>kin(P([1047,1175,1319]),.03*k,.25+d,.25),2,.16,.35)},
 /* 階段を おりる: 足音が だんだん ひくく ＋ こだま */
 mStairs:()=>{[0,1,2,3].forEach(i=>{grav(.03-i*.004,i*.18);rock(.025-i*.004,i*.18+.01,180-i*22)});echo((d,k)=>tone(220,.4,'sine',.02*k,.8+d,160),2,.2,.4)},
 /* わな: カチッ → ヒュッ */
 mTrap:()=>{tone(2400,.02,'square',.025);noise(.015,{v:.04,type:'highpass',f:5000});noise(.3,{v:.05,f:3000,f2:500,q:2,delay:.12,attack:.02});tone(700,.3,'sawtooth',.012,.12,180)}};

/* 鉱山の 中か: パネルが 鉱山の 画面（.dgp）の とき */
const pn=document.getElementById('panel');
const inMine=()=>{try{return !!(pn||document).querySelector('.dgp')}catch(e){return false}};
Object.keys(M).forEach(k=>{const b=X[k];X[k]=b?(...a)=>inMine()?M[k](...a):b(...a):M[k]});
window.MINESE={on:inMine,sfx:M};
})();
