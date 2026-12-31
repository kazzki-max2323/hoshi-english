/* ミオの 絵を PNG に 書き出す: node tools/mio_claude/render.js [見た目...]
   assets/mio/<見た目>/<動き>.png（横に コマを ならべた 1まい）と .json（n,w,h,fx,fy,ms,face,frames,l,r,g,tip）を 作る */
const {chromium}=require('playwright');const fs=require('fs'),path=require('path');
const ROOT=path.join(__dirname,'../..'),OUT=process.env.MIO_OUT||path.join(ROOT,'assets/mio');
const SETS=require('./sets.js');
(async()=>{const want=process.argv.slice(2);const b=await chromium.launch();const pg=await b.newPage();
  await pg.setContent('<body></body>');
  for(const f of ['mio-art.js','motions.js','motions-fish.js'])if(fs.existsSync(path.join(__dirname,f)))await pg.addScriptTag({path:path.join(__dirname,f)});
  for(const [look,cfg] of Object.entries(SETS)){if(want.length&&!want.includes(look))continue;
    const dir=path.join(OUT,cfg.dir||look);fs.mkdirSync(dir,{recursive:true});
    for(const mo of cfg.motions){
      const r=await pg.evaluate(([look,mo,cfg])=>{const A=MIOART,src=(window.MIOFISH&&MIOFISH.M[mo]&&cfg.fish)?MIOFISH.M:MIOMOT.M,m=src[mo];if(!m)return null;
        const LK=Object.assign({},A.LOOKS[cfg.look||look]),S=cfg.scale||1,W=300,H=300,OX=150,OY=286,frames=[],tips=[];
        const NN=cfg.single?1:m.n;for(let i=0;i<NN;i++){const cv=document.createElement('canvas');cv.width=W;cv.height=H;const c=cv.getContext('2d');c.translate(OX,OY);c.scale(S,S);
          const P=m.f(i/m.n,i);A.draw(c,P,LK);frames.push(cv);tips.push(P.tip?[OX+P.tip[0]*S,OY+P.tip[1]*S]:null)}
        let x0=W,y0=H,x1=0,y1=0;
        frames.forEach(cv=>{const d=cv.getContext('2d').getImageData(0,0,W,H).data;for(let y=0;y<H;y++)for(let x=0;x<W;x++)if(d[(y*W+x)*4+3]>8){if(x<x0)x0=x;if(x>x1)x1=x;if(y<y0)y0=y;if(y>y1)y1=y}});
        x0=Math.max(0,x0-1);y0=Math.max(0,y0-1);x1=Math.min(W-1,x1+1);y1=Math.max(OY+2,y1+1);const w=x1-x0+1,h=y1-y0+1;
        const st=document.createElement('canvas');st.width=w*NN;st.height=h;const sc=st.getContext('2d');frames.forEach((cv,i)=>sc.drawImage(cv,x0,y0,w,h,i*w,0,w,h));
        /* からだの 左右の はし（足もとの 行あたりで） */
        const fx=OX-x0,fy=OY-y0;
        const j={n:m.n,w,h,fx,fy,ms:m.ms,face:m.face||'front',img:mo+'.png',src:'claude',frames:[...Array(m.n).keys()],l:1,r:w-2,g:fy};
        if(tips.some(Boolean))j.tip=tips.map(p=>p?[Math.round(p[0]-x0),Math.round(p[1]-y0)]:[w,0]);
        if(m.extra)Object.assign(j,m.extra(S));
        return {png:st.toDataURL('image/png'),j}},[look,mo,cfg]);
      if(!r){console.log('skip',look,mo);continue}
      fs.writeFileSync(path.join(dir,mo+'.png'),Buffer.from(r.png.split(',')[1],'base64'));
      if(!cfg.nojson)fs.writeFileSync(path.join(dir,mo+'.json'),JSON.stringify(r.j));
      process.stdout.write(look+'/'+mo+' ')}
    console.log()}
  await b.close()})();
