/* 立ち絵を PNG に: node tools/mio_claude/still.js [見た目...]（MIO_OUT で 出し先） */
const {chromium}=require('playwright');const fs=require('fs'),path=require('path');
const OUT=process.env.MIO_OUT||path.join(__dirname,'../../assets/mio');
const {svg,LOOKS,GUESTS}=require('./mio-still.js');const GOUT=process.env.GUEST_OUT||path.join(__dirname,'../../assets/guest');
(async()=>{const want=process.argv.slice(2);const b=await chromium.launch();const pg=await b.newPage();await pg.setContent('<body></body>');
const ALL=Object.keys(LOOKS).map(k=>[k,LOOKS[k],OUT]).concat(Object.keys(GUESTS).map(k=>[k,GUESTS[k],GOUT]));
for(const [k,LK,OD] of ALL){if(want.length&&!want.includes(k))continue;
  const r=await pg.evaluate(async(sv)=>{const im=new Image();im.src='data:image/svg+xml;base64,'+btoa(unescape(encodeURIComponent(sv)));await im.decode();
    const big=document.createElement('canvas');big.width=360;big.height=840;big.getContext('2d').drawImage(im,0,0,360,840);
    const mid=document.createElement('canvas');mid.width=180;mid.height=420;const m=mid.getContext('2d');m.imageSmoothingQuality='high';m.drawImage(big,0,0,180,420);
    const sm=document.createElement('canvas');sm.width=90;sm.height=210;const s=sm.getContext('2d');s.imageSmoothingQuality='high';s.drawImage(mid,0,0,90,210);
    const d=s.getImageData(0,0,90,210).data;let x0=90,x1=0,y0=210;for(let y=0;y<210;y++)for(let x=0;x<90;x++)if(d[(y*90+x)*4+3]>6){x0=Math.min(x0,x);x1=Math.max(x1,x);y0=Math.min(y0,y)}
    x0=Math.max(0,x0-1);x1=Math.min(89,x1+1);y0=Math.max(0,y0-1);const w=x1-x0+1,h=207-y0;const o=document.createElement('canvas');o.width=w;o.height=h;o.getContext('2d').drawImage(sm,x0,y0,w,h,0,0,w,h);
    return {png:o.toDataURL(),j:{n:1,w,h,fx:45-x0,fy:205-y0,ms:1000,face:'front',img:'stand.png',src:'claude-still',frames:[0],l:1,r:w-2,g:205-y0},big:big.toDataURL()}},svg(LK));
  fs.mkdirSync(path.join(OD,k),{recursive:true});fs.writeFileSync(path.join(OD,k,'stand.png'),Buffer.from(r.png.split(',')[1],'base64'));
  if(!['bath','shirt'].includes(k))fs.writeFileSync(path.join(OD,k,'stand.json'),JSON.stringify(r.j));
  if(process.env.MIO_BIG)fs.writeFileSync(path.join(process.env.MIO_BIG,k+'.png'),Buffer.from(r.big.split(',')[1],'base64'));
  process.stdout.write(k+' ')}
await b.close()})();
