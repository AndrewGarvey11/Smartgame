// Original synthetic diagrams — not micrographs or actual chip layouts.
const colors={base:'#123b50',track:'#6899a5',light:'#acd4d2',accent:'#efca70',dark:'#071f30'};
function line(ctx,x,y,x2,y2,width=2,stroke=colors.track){ctx.strokeStyle=stroke;ctx.lineWidth=width;ctx.lineCap='round';ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(x2,y2);ctx.stroke()}
function basePattern(ctx,w,h,notches=false){
 ctx.fillStyle=colors.base;ctx.fillRect(0,0,w,h);
 for(let x=-15;x<w+30;x+=36)for(let y=-12;y<h+30;y+=34){
  ctx.strokeStyle='#497e8e';ctx.lineWidth=1;ctx.strokeRect(x,y,24,23);
  ctx.fillStyle='#246073';ctx.fillRect(x+3,y+3,18,17);
  for(let i=0;i<3;i++)line(ctx,x+6+i*5,y+5,x+6+i*5,y+18,1.4,'#82b8bd');
  line(ctx,x+24,y+11,x+36,y+11,2,'#b3b77b');
  if(notches){ctx.fillStyle=colors.dark;ctx.fillRect(x+17,y+3,4,4);}
 }
}
function feature(ctx,kind,reference,w,h){
 const x=w/2,y=h/2;
 if(kind==='fiducial'){line(ctx,x-12,y,x+12,y,5,colors.accent);line(ctx,x,y-12,x,y+12,5,colors.accent)}
 if(reference)return;
 if(kind==='particle'){ctx.fillStyle='#e7c996';ctx.beginPath();ctx.moveTo(x-7,y-3);ctx.lineTo(x-1,y-9);ctx.lineTo(x+7,y-4);ctx.lineTo(x+10,y+4);ctx.lineTo(x+1,y+9);ctx.lineTo(x-8,y+4);ctx.fill()}
 if(kind==='scratch'){line(ctx,w*.13,h*.76,w*.87,h*.20,3,'#e7d7af');line(ctx,w*.18,h*.78,w*.88,h*.24,1,'#f1e8d0')}
 if(kind==='bridge'){line(ctx,x-17,y-11,x+12,y-11,6,'#9dd2cf');line(ctx,x-17,y+8,x+12,y+8,6,'#9dd2cf');line(ctx,x+3,y-11,x+3,y+8,6,'#e7cb7c')}
 if(kind==='glare'){const glow=ctx.createRadialGradient(x-5,y-3,1,x-5,y-3,h*.48);glow.addColorStop(0,'rgba(245,248,230,.93)');glow.addColorStop(.4,'rgba(200,225,237,.60)');glow.addColorStop(1,'rgba(196,228,238,0)');ctx.fillStyle=glow;ctx.fillRect(0,0,w,h)}
 if(kind==='crop'){ctx.fillStyle='#071f30';ctx.fillRect(w*.60,0,w*.4,h);ctx.strokeStyle='#99b8c1';ctx.setLineDash([4,4]);ctx.beginPath();ctx.moveTo(w*.60,0);ctx.lineTo(w*.60,h);ctx.stroke();ctx.setLineDash([])}
 if(kind==='blur'){ctx.fillStyle='rgba(115,176,197,.38)';ctx.fillRect(0,0,w,h)}
}
export function drawEvidence(canvas,kind,reference=false){
 const ctx=canvas.getContext('2d'),w=canvas.width,h=canvas.height;
 ctx.clearRect(0,0,w,h);ctx.save();
 if(kind==='blur'&&!reference)ctx.filter='blur(3px)';
 if(kind==='shift'&&!reference){ctx.fillStyle=colors.dark;ctx.fillRect(0,0,w,h);ctx.translate(15,11);}
 basePattern(ctx,w,h,kind==='repeat');ctx.restore();feature(ctx,kind,reference,w,h);
 const k=w*.08;ctx.strokeStyle='#e2ca88';ctx.lineWidth=1.5;ctx.strokeRect(w/2-k*1.4,h/2-k*1.4,k*2.8,k*2.8);
}
export function drawWafer(canvas){
 const ctx=canvas.getContext('2d'),w=canvas.width,h=canvas.height,c=w/2,r=w*.465;
 ctx.clearRect(0,0,w,h);
 const bright=ctx.createLinearGradient(0,0,w,h);
 bright.addColorStop(0,'#698da9');bright.addColorStop(.23,'#71aab1');bright.addColorStop(.48,'#d2b99a');bright.addColorStop(.73,'#4f92a6');bright.addColorStop(1,'#586d9c');
 ctx.save();ctx.beginPath();ctx.arc(c,c,r,0,Math.PI*2);ctx.clip();
 ctx.fillStyle=bright;ctx.fillRect(0,0,w,h);
 for(let y=16;y<h;y+=34)for(let x=15;x<w;x+=39){
  ctx.fillStyle=((x+y)%3===0?'rgba(7,38,54,.15)':'rgba(255,255,255,.045)');ctx.fillRect(x+1,y+1,36,31);
  ctx.strokeStyle='rgba(15,66,80,.65)';ctx.lineWidth=1;ctx.strokeRect(x,y,39,34);
  ctx.strokeStyle='rgba(223,244,236,.45)';ctx.lineWidth=.65;ctx.strokeRect(x+4,y+4,30,26);
  for(let k=0;k<3;k++)line(ctx,x+7+k*9,y+7,x+7+k*9,y+25,.8,'rgba(220,245,241,.50)');
  line(ctx,x+7,y+16,x+31,y+16,.8,'rgba(11,61,79,.65)');
 }
 ctx.restore();ctx.beginPath();ctx.arc(c,c,r,0,Math.PI*2);ctx.lineWidth=4;ctx.strokeStyle='#a4c9d4';ctx.stroke();ctx.beginPath();ctx.arc(c,c,r-8,0,Math.PI*2);ctx.lineWidth=1.2;ctx.strokeStyle='#d8e8d9';ctx.stroke();
 // Notch illustrated solely as a visual orientation cue.
 ctx.fillStyle='#0d2134';ctx.beginPath();ctx.moveTo(c-5,c+r-1);ctx.lineTo(c,c+r-10);ctx.lineTo(c+5,c+r-1);ctx.closePath();ctx.fill();
}
