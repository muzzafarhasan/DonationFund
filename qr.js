/* Minimal offline QR Code generator (byte mode, ECC L/M/Q/H, versions 1-20, auto mask).
   Exposes window.QR = { make(text, ecc), svg(qr, opts), canvas(qr, px, border) } */
(function(){
'use strict';
const ECC={L:0,M:1,Q:2,H:3},FMT={L:1,M:0,Q:3,H:2};
// index: ecc level (L,M,Q,H) -> per version 0..20
const ECPB=[
 [-1,7,10,15,20,26,18,20,24,30,18,20,24,26,30,22,24,28,30,28,28],
 [-1,10,16,26,18,24,16,18,22,22,26,30,22,22,24,24,28,28,26,26,26],
 [-1,13,22,18,26,18,24,18,22,20,24,28,26,24,20,30,24,28,28,26,30],
 [-1,17,28,22,16,22,28,26,26,24,28,24,28,22,24,24,30,28,28,26,28]];
const NBLK=[
 [-1,1,1,1,1,1,2,2,2,2,4,4,4,4,4,6,6,6,6,7,8],
 [-1,1,1,1,2,2,4,4,4,5,5,5,8,9,9,10,10,11,13,14,16],
 [-1,1,1,2,2,4,4,6,6,8,8,8,10,12,16,12,17,16,18,21,20],
 [-1,1,1,2,4,4,4,5,6,8,8,11,11,16,16,18,16,19,21,25,25]];
function rawModules(v){let r=(16*v+128)*v+64;if(v>=2){const n=Math.floor(v/7)+2;r-=(25*n-10)*n-55;if(v>=7)r-=36;}return r;}
function dataCodewords(v,e){return Math.floor(rawModules(v)/8)-ECPB[e][v]*NBLK[e][v];}
// GF(256)
const EXP=new Uint8Array(512),LOG=new Uint8Array(256);
(function(){let x=1;for(let i=0;i<255;i++){EXP[i]=x;LOG[x]=i;x<<=1;if(x&256)x^=0x11d;}for(let i=255;i<512;i++)EXP[i]=EXP[i-255];})();
const gmul=(a,b)=>a&&b?EXP[LOG[a]+LOG[b]]:0;
function rsGen(deg){let r=[1];for(let i=0;i<deg;i++){const n=new Array(r.length+1).fill(0);for(let j=0;j<r.length;j++){n[j]^=r[j];n[j+1]^=gmul(r[j],EXP[i]);}r=n;}return r;}
function rsRem(data,deg){const g=rsGen(deg),res=new Array(deg).fill(0);for(const b of data){const f=b^res.shift();res.push(0);for(let i=0;i<deg;i++)res[i]^=gmul(g[i+1],f);}return res;}
function utf8(s){return Array.from(new TextEncoder().encode(s));}
function makeBits(bytes,v){const bits=[];const put=(val,n)=>{for(let i=n-1;i>=0;i--)bits.push((val>>>i)&1);};put(4,4);put(bytes.length,v<=9?8:16);bytes.forEach(b=>put(b,8));return{bits,put};}
function make(text,ecc){
  ecc=ecc||'M';const e=ECC[ecc];const bytes=utf8(String(text));
  let v=1;for(;v<=20;v++){const cap=dataCodewords(v,e)*8;const need=4+(v<=9?8:16)+bytes.length*8;if(need<=cap)break;}
  if(v>20)throw new Error('QR: text too long');
  const {bits,put}=makeBits(bytes,v);const cap=dataCodewords(v,e)*8;
  put(0,Math.min(4,cap-bits.length));while(bits.length%8)bits.push(0);
  const data=[];for(let i=0;i<bits.length;i+=8){let b=0;for(let j=0;j<8;j++)b=b<<1|bits[i+j];data.push(b);}
  for(let p=0xEC;data.length<cap/8;p^=0xEC^0x11)data.push(p);
  // split blocks
  const nb=NBLK[e][v],ec=ECPB[e][v],raw=Math.floor(rawModules(v)/8),short=nb-raw%nb,sl=Math.floor(raw/nb);
  const blocks=[];let k=0;
  for(let i=0;i<nb;i++){const len=sl-ec+(i<short?0:1);const d=data.slice(k,k+len);k+=len;blocks.push({d,e:rsRem(d,ec)});}
  const out=[];const maxD=Math.max(...blocks.map(b=>b.d.length));
  for(let i=0;i<maxD;i++)blocks.forEach(b=>{if(i<b.d.length)out.push(b.d[i]);});
  for(let i=0;i<ec;i++)blocks.forEach(b=>out.push(b.e[i]));
  // matrix
  const n=v*4+17;const m=[],fn=[];for(let i=0;i<n;i++){m.push(new Array(n).fill(false));fn.push(new Array(n).fill(false));}
  const set=(x,y,d)=>{if(x>=0&&x<n&&y>=0&&y<n){m[y][x]=!!d;fn[y][x]=true;}};
  for(let i=0;i<n;i++){set(6,i,i%2===0);set(i,6,i%2===0);}
  const finder=(cx,cy)=>{for(let dy=-4;dy<=4;dy++)for(let dx=-4;dx<=4;dx++){const d=Math.max(Math.abs(dx),Math.abs(dy));set(cx+dx,cy+dy,d!==2&&d!==4);}};
  finder(3,3);finder(n-4,3);finder(3,n-4);
  if(v>1){const na=Math.floor(v/7)+2,step=v===32?26:Math.ceil((v*4+4)/(na*2-2))*2;const pos=[6];for(let p=n-7;pos.length<na;p-=step)pos.splice(1,0,p);
    for(let i=0;i<na;i++)for(let j=0;j<na;j++){if((i===0&&j===0)||(i===0&&j===na-1)||(i===na-1&&j===0))continue;
      for(let dy=-2;dy<=2;dy++)for(let dx=-2;dx<=2;dx++)set(pos[i]+dx,pos[j]+dy,Math.max(Math.abs(dx),Math.abs(dy))!==1);}}
  const drawFormat=mask=>{const dd=FMT[ecc]<<3|mask;let r=dd;for(let i=0;i<10;i++)r=(r<<1)^((r>>>9)*0x537);const bitsF=((dd<<10)|r)^0x5412;const g=i=>((bitsF>>>i)&1)!==0;
    for(let i=0;i<=5;i++)set(8,i,g(i));set(8,7,g(6));set(8,8,g(7));set(7,8,g(8));for(let i=9;i<15;i++)set(14-i,8,g(i));
    for(let i=0;i<8;i++)set(n-1-i,8,g(i));for(let i=8;i<15;i++)set(8,n-15+i,g(i));set(8,n-8,true);};
  const drawVersion=()=>{if(v<7)return;let r=v;for(let i=0;i<12;i++)r=(r<<1)^((r>>>11)*0x1F25);const bitsV=v<<12|r;
    for(let i=0;i<18;i++){const b=((bitsV>>>i)&1)!==0,a=n-11+i%3,c=Math.floor(i/3);set(a,c,b);set(c,a,b);}};
  drawFormat(0);drawVersion();
  // place data
  const bitsAll=[];out.forEach(b=>{for(let i=7;i>=0;i--)bitsAll.push((b>>>i)&1);});
  let bi=0;for(let right=n-1;right>=1;right-=2){if(right===6)right=5;for(let vert=0;vert<n;vert++)for(let j=0;j<2;j++){const x=right-j,upward=((right+1)&2)===0,y=upward?n-1-vert:vert;
    if(!fn[y][x]&&bi<bitsAll.length){m[y][x]=bitsAll[bi++]===1;}}}
  const maskFn=[(x,y)=>(x+y)%2===0,(x,y)=>y%2===0,(x,y)=>x%3===0,(x,y)=>(x+y)%3===0,(x,y)=>(Math.floor(x/3)+Math.floor(y/2))%2===0,(x,y)=>x*y%2+x*y%3===0,(x,y)=>(x*y%2+x*y%3)%2===0,(x,y)=>((x+y)%2+x*y%3)%2===0];
  const applyMask=k=>{for(let y=0;y<n;y++)for(let x=0;x<n;x++)if(!fn[y][x]&&maskFn[k](x,y))m[y][x]=!m[y][x];};
  const penalty=()=>{let p=0;
    for(let pass=0;pass<2;pass++){for(let a=0;a<n;a++){let run=1,hist=[];let last=pass?m[0][a]:m[a][0];const line=[];for(let b=0;b<n;b++)line.push(pass?m[b][a]:m[a][b]);
      for(let b=1;b<n;b++){if(line[b]===line[b-1]){run++;if(run===5)p+=3;else if(run>5)p++;}else run=1;}
      const s=line.map(x=>x?'1':'0').join('');const re=/(?:0000)?1011101(?:0000)?/g;let mm;while((mm=re.exec(s))){const hasL=mm[0].startsWith('0000'),hasR=mm[0].endsWith('0000');if(hasL||hasR)p+=40;re.lastIndex=mm.index+1;}}}
    for(let y=0;y<n-1;y++)for(let x=0;x<n-1;x++){const c=m[y][x];if(c===m[y][x+1]&&c===m[y+1][x]&&c===m[y+1][x+1])p+=3;}
    let dark=0;m.forEach(r=>r.forEach(c=>{if(c)dark++;}));const tot=n*n;p+=(Math.ceil(Math.abs(dark*20-tot*10)/tot)-1)*10;return p;};
  let best=0,bestP=Infinity;
  for(let k=0;k<8;k++){applyMask(k);drawFormat(k);const p=penalty();if(p<bestP){bestP=p;best=k;}applyMask(k);}
  applyMask(best);drawFormat(best);
  return{size:n,version:v,modules:m,get:(x,y)=>m[y][x]};
}
function svg(qr,o){o=o||{};const b=o.border==null?2:o.border,n=qr.size+b*2,fg=o.fg||'#000',bg=o.bg===undefined?'#fff':o.bg;let d='';
  for(let y=0;y<qr.size;y++){let x=0;while(x<qr.size){if(qr.modules[y][x]){let w=1;while(x+w<qr.size&&qr.modules[y][x+w])w++;d+=`M${x+b} ${y+b}h${w}v1h-${w}z`;x+=w;}else x++;}}
  const sz=o.size?` width="${o.size}" height="${o.size}"`:'';
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${n} ${n}"${sz} shape-rendering="crispEdges">${bg?`<rect width="${n}" height="${n}" fill="${bg}"/>`:''}<path d="${d}" fill="${fg}"/></svg>`;}
function draw(ctx,qr,x0,y0,px,border){border=border==null?0:border;const cell=px/(qr.size+border*2);ctx.fillStyle='#fff';ctx.fillRect(x0,y0,px,px);ctx.fillStyle='#000';
  for(let y=0;y<qr.size;y++)for(let x=0;x<qr.size;x++)if(qr.modules[y][x])ctx.fillRect(Math.round(x0+(x+border)*cell),Math.round(y0+(y+border)*cell),Math.ceil(cell),Math.ceil(cell));}
window.QR={make,svg,draw};
})();
