// Genere les icones PNG (sans dependance) dans le dossier de ce script.
const zlib=require('zlib'),fs=require('fs'),path=require('path');
const crc=b=>{let c=-1;for(const x of b){c^=x;for(let k=0;k<8;k++)c=(c>>>1)^(0xEDB88320&-(c&1))}return(c^-1)>>>0};
const chunk=(t,d)=>{const l=Buffer.alloc(4);l.writeUInt32BE(d.length);const td=Buffer.concat([Buffer.from(t),d]);const c=Buffer.alloc(4);c.writeUInt32BE(crc(td));return Buffer.concat([l,td,c])};
const seg=(px,py,ax,ay,bx,by)=>{const dx=bx-ax,dy=by-ay;let t=((px-ax)*dx+(py-ay)*dy)/(dx*dx+dy*dy);t=Math.max(0,Math.min(1,t));return Math.hypot(px-ax-t*dx,py-ay-t*dy)};
function color(u,v,k){
  const cx=.5,cy=.56,r=.20*k,hy=cy+.2*r;
  if(Math.hypot(u-cx,v-cy)<r&&v<hy)return[255,255,255];
  if(v>=hy&&v<=hy+.03&&Math.abs(u-.5)<=.32*k)return[255,255,255];
  for(const a of[-130,-90,-50]){const g=a*Math.PI/180;
    if(seg(u,v,cx+Math.cos(g)*r*1.35,cy+Math.sin(g)*r*1.35,cx+Math.cos(g)*r*1.85,cy+Math.sin(g)*r*1.85)<.0175)return[255,255,255]}
  return[47,111,94];
}
function png(n,k){
  const S=3,rows=[];
  for(let y=0;y<n;y++){const row=Buffer.alloc(1+n*3);
    for(let x=0;x<n;x++){let R=0,G=0,B=0;
      for(let i=0;i<S;i++)for(let j=0;j<S;j++){const c=color((x+(i+.5)/S)/n,(y+(j+.5)/S)/n,k);R+=c[0];G+=c[1];B+=c[2]}
      row[1+x*3]=R/(S*S);row[2+x*3]=G/(S*S);row[3+x*3]=B/(S*S)}
    rows.push(row)}
  const h=Buffer.alloc(13);h.writeUInt32BE(n,0);h.writeUInt32BE(n,4);h[8]=8;h[9]=2;
  return Buffer.concat([Buffer.from([137,80,78,71,13,10,26,10]),chunk('IHDR',h),chunk('IDAT',zlib.deflateSync(Buffer.concat(rows))),chunk('IEND',Buffer.alloc(0))]);
}
for(const [f,n,k] of [['icon-192.png',192,1],['icon-512.png',512,1],['icon-maskable-512.png',512,.8]])
  fs.writeFileSync(path.join(__dirname,f),png(n,k));
console.log('icones generees');
