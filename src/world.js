import * as THREE from 'three';
import {landmarks,routePoints} from './landmarks.js';

const palette={white:0xf3f6f0,wall:0xe3eced,navy:0x214c60,glass:0x61aab8,glassDark:0x356e83,cyan:0x40e9e0,teal:0x1e9d94,amber:0xffb659,road:0x536b70,walk:0xcbd5cd,grass:0x91b77d,green:0x638d56,roof:0x91aeb3};
const materials={};
function mat(key,color,extra={}){return materials[key]??=(new THREE.MeshStandardMaterial({color,roughness:.68,...extra}));}
const m = {
 white:mat('white',palette.white),wall:mat('wall',palette.wall),navy:mat('navy',palette.navy),
 glass:mat('glass',palette.glass,{roughness:.21,metalness:.28}),darkGlass:mat('dg',palette.glassDark,{roughness:.24,metalness:.25}),
 teal:mat('teal',palette.teal),glow:mat('glow',palette.cyan,{emissive:0x22bfb6,emissiveIntensity:.6}),amber:mat('amber',palette.amber,{emissive:0xe1861b,emissiveIntensity:.55}),
 road:mat('road',palette.road),walk:mat('walk',palette.walk),grass:mat('grass',palette.grass),green:mat('green',palette.green),
 solar:mat('solar',0x244964,{roughness:.28,metalness:.26}),silver:mat('silver',0xa5b8bd,{metalness:.3,roughness:.42}),
 wood:mat('wood',0x9b7251),dark:mat('dark',0x203d46),yellow:mat('robot',0xe8a13c),tire:mat('tire',0x283a3d),
 sand:mat('sand',0xb6b9a3),reflection:mat('reflection',0x93cfda,{roughness:.2,metalness:.1}),light:mat('light',0xfff4d6,{emissive:0xffce82,emissiveIntensity:1})
};
const geos=new Map();
function geometry(key,build){if(!geos.has(key))geos.set(key,build());return geos.get(key)}
function mesh(parent,geo,material,x=0,y=0,z=0,cast=true){const obj=new THREE.Mesh(geo,material);obj.position.set(x,y,z);obj.castShadow=cast;obj.receiveShadow=true;parent.add(obj);return obj}
function box(parent,x,y,z,w,h,d,material,cast=true){return mesh(parent,geometry('b'+[w,h,d],()=>new THREE.BoxGeometry(w,h,d)),material,x,y,z,cast)}
function cyl(parent,x,y,z,r,h,material,sides=32,top=r){return mesh(parent,geometry('c'+[r,h,top,sides],()=>new THREE.CylinderGeometry(top,r,h,sides)),material,x,y,z)}
function roundedShape(w,d,r){const s=new THREE.Shape(),x=-w/2,y=-d/2;r=Math.min(r,w/2,d/2);s.moveTo(x+r,y);s.lineTo(x+w-r,y);s.quadraticCurveTo(x+w,y,x+w,y+r);s.lineTo(x+w,y+d-r);s.quadraticCurveTo(x+w,y+d,x+w-r,y+d);s.lineTo(x+r,y+d);s.quadraticCurveTo(x,y+d,x,y+d-r);s.lineTo(x,y+r);s.quadraticCurveTo(x,y,x+r,y);return s}
function rounded(parent,x,y,z,w,h,d,r,material,cast=true){const g=geometry('r'+[w,h,d,r],()=>{const geo=new THREE.ExtrudeGeometry(roundedShape(w,d,r),{depth:h,bevelEnabled:false,curveSegments:6});geo.rotateX(-Math.PI/2);geo.translate(0,-h/2,0);return geo});return mesh(parent,g,material,x,y,z,cast)}
function sphere(parent,x,y,z,r,material,scale=[1,1,1],detail=1){const o=mesh(parent,geometry('s'+[r,detail],()=>new THREE.IcosahedronGeometry(r,detail)),material,x,y,z);o.scale.set(...scale);return o}
function group(parent,x,y,z){const g=new THREE.Group();g.position.set(x,y,z);parent.add(g);return g}
function panel(parent,x,y,z,w,d){const g=group(parent,x,y,z);box(g,0,0,0,w,.2,d,m.solar);for(let i=1;i<5;i++)box(g,-w/2+i*w/5,.115,0,.035,.025,d,m.silver,false);for(let j=1;j<3;j++)box(g,0,.115,-d/2+j*d/3,w,.025,.035,m.silver,false);box(g,0,-.2,0,w+.14,.09,d+.14,m.silver);return g}
function sign(parent,text,x,y,z,w,h,rotation=0){const cv=document.createElement('canvas');cv.width=1024;cv.height=128;const c=cv.getContext('2d');c.fillStyle='#153b4c';c.fillRect(0,0,1024,128);c.font='bold 53px Arial';c.textAlign='center';c.textBaseline='middle';c.fillStyle='#dffafa';c.fillText(text,512,65,970);let tex=new THREE.CanvasTexture(cv);tex.colorSpace=THREE.SRGBColorSpace;const sign=new THREE.Mesh(new THREE.PlaneGeometry(w,h),new THREE.MeshBasicMaterial({map:tex}));sign.position.set(x,y,z);sign.rotation.y=rotation;parent.add(sign);return sign}
let seed=882;
function rand(){seed=(seed*1664525+1013904223)>>>0;return seed/4294967296}
const treeColors=[0x517b4b,0x6a9b51,0x779f58,0x91b55e,0x466d43].map((c,i)=>mat('tree'+i,c));
function tree(parent,x,z,size=1){const g=group(parent,x,0,z);cyl(g,0,1.1*size,0,.15*size,2.2*size,m.wood,7);const material=treeColors[Math.floor(rand()*treeColors.length)];sphere(g,0,2.6*size,0,1.35*size,material,[.96,1.22,.9]);sphere(g,.65*size,2.3*size,.08*size,.78*size,material,[1,1.1,1]);return g}
function shrub(parent,x,z,size=.5){sphere(parent,x,size*.7,z,size,treeColors[Math.floor(rand()*treeColors.length)],[1.2,.75,.95],0)}
function sidewalk(parent,x,z,w,d){rounded(parent,x,.12,z,w,.24,d,1,m.walk,false)}
function stripes(parent,x,z,w,d,material=m.glass){box(parent,x,.13,z,w,.035,d,material,false)}
function streetlamp(parent,x,z){const g=group(parent,x,0,z);cyl(g,0,1.7,0,.09,3.4,m.silver,12);box(g,.38,3.4,0,.86,.13,.2,m.dark);box(g,.38,3.31,0,.65,.045,.22,m.light,false)}
function house(parent,x,z,heading=0){const g=group(parent,x,0,z);g.rotation.y=heading;sidewalk(g,0,0,12,11);rounded(g,0,.5,0,9.4,1,8.3,.6,m.white);rounded(g,0,2.45,0,9.2,3.1,8.1,.6,m.wall);rounded(g,.7,4.1,-.45,6.6,1.6,6.5,.7,m.white);rounded(g,0,2.8,0,9.3,1.65,8.2,.7,m.glass);
  for(let i=-3;i<=3;i++){box(g,i*1.24,2.8,4.15,.075,1.65,.075,m.silver);box(g,-4.65,2.8,i*1.05,.07,1.65,.09,m.silver)}
  rounded(g,0,3.75,0,9.75,.32,8.6,.7,m.white);rounded(g,.7,4.95,-.45,7.2,.31,6.9,.65,m.white);panel(g,.7,5.16,-.45,6.3,5.4);
  box(g,0,1.4,4.19,1.7,2.25,.12,m.darkGlass);box(g,1.1,1.4,4.23,.11,2.3,.11,m.white);box(g,0,.25,5.2,2.7,.2,2,m.walk);rounded(g,3.6,.6,5.2,1.3,1,.9,.2,m.dark);box(g,3.6,1.05,5.68,.75,.16,.07,m.glow);for(let i=0;i<3;i++){shrub(g,-4.8+i*1.6,4.9,.54)}return g;
}
function office(parent,x,z,w,d,h,floors=3,signText=''){const g=group(parent,x,0,z);sidewalk(g,0,0,w+3,d+3);rounded(g,0,.48,0,w+1,.9,d+1,.8,m.white);
const floor=(h-1.1)/floors;for(let i=0;i<floors;i++){const base=1+i*floor;rounded(g,0,base+floor*.49,0,w,floor*.86,d,.65,i%2?m.darkGlass:m.glass);rounded(g,0,base+floor*.94,0,w+.35,.28,d+.35,.65,m.white);
for(let k=-Math.floor(w/3);k<=Math.floor(w/3);k++){if(Math.abs(k*1.5)<w/2-.7)box(g,k*1.5,base+floor*.48,d/2+.025,.07,floor*.86,.09,m.silver)}
for(let k=-Math.floor(d/3);k<=Math.floor(d/3);k++){if(Math.abs(k*1.5)<d/2-.7)box(g,w/2+.025,base+floor*.48,k*1.5,.09,floor*.86,.07,m.silver)}}
rounded(g,0,h,0,w+.5,.4,d+.5,.75,m.white);rounded(g,0,h+.34,0,w-1,.35,d-1,.5,m.roof??m.silver);panel(g,0,h+.65,-.7,w*.65,d*.6);if(signText)sign(g,signText,0,1.5,d/2+.065,w*.86,.8);return g}
function academy(parent,x,z){const g=group(parent,x,0,z);sidewalk(g,0,0,22,22);cyl(g,0,.48,0,9.8,.9,m.white,64);cyl(g,0,2.1,0,9,2.8,m.darkGlass,64);cyl(g,0,3.55,0,9.35,.38,m.white,64);cyl(g,0,5.1,0,8.6,2.8,m.glass,64);cyl(g,0,6.6,0,8.95,.33,m.white,64);
 for(let i=0;i<28;i++){const a=i*Math.PI/14;const o=box(g,8.64*Math.cos(a),5.1,8.64*Math.sin(a),.15,2.7,.18,m.silver);o.rotation.y=-a}
 const dome=new THREE.SphereGeometry(8.1,48,22,0,Math.PI*2,0,Math.PI/2);const dm=mesh(g,dome,m.glass,0,6.78,0);dm.scale.y=.55;
 for(let i=0;i<12;i++){const a=i*Math.PI/6;const pts=[];for(let j=0;j<=24;j++){const t=j/24*Math.PI/2;pts.push(new THREE.Vector3(Math.sin(t)*8.15*Math.cos(a),6.8+Math.cos(t)*4.5,Math.sin(t)*8.15*Math.sin(a)))}const geo=new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts),24,.055,5,false);mesh(g,geo,m.white,0,0,0,false)}
 cyl(g,0,11.3,0,2.45,.22,m.white,40);cyl(g,0,11.45,0,1.95,.17,m.glow,40);rounded(g,0,1.56,9.2,10,2.9,3.5,.45,m.white);box(g,0,1.5,10.98,7,2.5,.08,m.glass);for(let i=-2;i<=2;i++)box(g,i*1.4,1.55,11.05,.06,2.5,.08,m.silver);
 sign(g,'SMART MANUFACTURING ACADEMY',0,3.15,11.06,9.6,.78);return g}
function mall(parent,x,z){const g=group(parent,x,0,z);sidewalk(g,0,0,25,19);rounded(g,0,2.25,0,22,4.3,15,.9,m.glass);rounded(g,0,4.55,0,23,.38,16,.95,m.white);rounded(g,0,.55,0,23,1,16,1,m.white);
 const dome=mesh(g,new THREE.SphereGeometry(1,48,24,0,Math.PI*2,0,Math.PI/2),m.reflection,0,4.75,0);dome.scale.set(10.9,6.3,7.5);
 for(let i=-4;i<=4;i++){const nx=i/5;const pts=[];for(let j=0;j<=28;j++){const a=j/28*Math.PI;pts.push(new THREE.Vector3(nx*10.9,4.78+Math.sin(a)*6.33*Math.sqrt(1-nx*nx),Math.cos(a)*7.52*Math.sqrt(1-nx*nx)))}mesh(g,new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts),28,.065,5,false),m.white,0,0,0,false)}
 for(let i=-5;i<=5;i++)box(g,i*1.85,2.6,7.55,.095,4,.09,m.silver);
 rounded(g,0,1.8,8,11,3.6,3,.55,m.white);box(g,0,1.75,9.53,9.6,2.95,.09,m.darkGlass);sign(g,'CHIP CITY MARKET',0,3.5,9.55,10,.85);return g}
function robot(parent,x,z){const g=group(parent,x,.9,z);cyl(g,0,.15,0,.7,.3,m.navy,12);cyl(g,0,.6,0,.33,.65,m.yellow,12);const arm=group(g,0,.85,0);const b=box(arm,0,.85,0,.38,1.7,.4,m.yellow);b.rotation.z=-.53;sphere(arm,.43,1.54,0,.28,m.dark,[1,1,1],1);const elbow=group(arm,.43,1.54,0);const seg=box(elbow,.68,.18,0,1.48,.3,.34,m.yellow);seg.rotation.z=.25;sphere(elbow,1.34,.39,0,.22,m.dark);box(elbow,1.55,.23,0,.45,.18,.34,m.silver);return arm}
function fab(parent,x,z){const g=group(parent,x,0,z);sidewalk(g,0,0,30,21);rounded(g,0,.5,0,28,1,19,.8,m.white);rounded(g,0,7.15,-1,27,13.4,17,.8,m.white);
 rounded(g,0,9,-.1,25.3,7.6,17.3,.7,m.darkGlass);rounded(g,0,13.08,0,27.5,.65,18,.8,m.white);
 for(let i=-6;i<=6;i++)box(g,i*1.9,9,8.6,.13,7.7,.12,m.silver);box(g,0,10.7,8.68,25.5,.11,.13,m.silver);box(g,0,7.2,8.68,25.5,.11,.13,m.silver);
 // Visible manufacturing bay: remove front edge from opaque block and attach an exhibition-style window.
 rounded(g,0,5.2,8.8,25.1,.8,1.5,.35,m.silver);
 const bay=group(g,0,5.65,8.65);box(bay,0,0,0,24.8,.16,1.4,m.dark);box(bay,0,5.7,0,24.8,.2,1.4,m.white);
 for(let k=0;k<5;k++){robot(bay,-9.7+k*4.7,0);box(bay,-9.7+k*4.7,.35,.4,3.1,.7,1.2,m.silver)}
 for(let i=-6;i<=6;i++)box(bay,i*2.05,2.95,.82,.08,5.7,.09,m.silver);
 rounded(g,0,2.7,9.1,13,5.4,4,.65,m.navy);rounded(g,0,2.8,11.18,11.6,4.6,.4,.6,m.glow);rounded(g,0,2.75,11.42,10.8,4.7,.24,.45,m.darkGlass);
 for(let i=-2;i<=2;i++)box(g,i*2.05,2.7,11.59,.095,4.6,.09,m.silver);
 sign(g,'WAFER FABRICATION',0,5.6,11.36,11,.85);panel(g,-5,13.62,0,12,12);panel(g,8,13.62,-3,8,6);
 for(let i=0;i<4;i++){box(g,7+i*1.7,13.8,5,1.25,1,.9,m.silver);cyl(g,7+i*1.7,14.34,5,.45,.1,m.dark,16)}return g}
function routeRibbon(parent,curve,width,offset,y,material){const points=curve.getSpacedPoints(200),arr=[],indices=[];for(let i=0;i<points.length;i++){const tangent=curve.getTangentAt(i/(points.length-1));const n=new THREE.Vector3(-tangent.z,0,tangent.x);const center=points[i].clone().addScaledVector(n,offset);for(const dir of [-1,1])arr.push(center.x+n.x*width/2*dir,y,center.z+n.z*width/2*dir);if(i<points.length-1){const a=i*2;indices.push(a,a+1,a+2,a+1,a+3,a+2)}}const geo=new THREE.BufferGeometry();geo.setAttribute('position',new THREE.Float32BufferAttribute(arr,3));geo.setIndex(indices);geo.computeVertexNormals();const o=mesh(parent,geo,material,0,0,0,false);o.material.side=THREE.DoubleSide;return o}
function pathLine(parent,a,b,width=1.6){const av=new THREE.Vector3(...a),bv=new THREE.Vector3(...b);const len=av.distanceTo(bv);const o=box(parent,(a[0]+b[0])/2,.08,(a[2]+b[2])/2,width,.12,len,m.walk,false);o.rotation.y=Math.atan2(b[0]-a[0],b[2]-a[2]);return o}
function bike(parent){const g=group(parent,0,.12,0);const frame=group(g,0,0,0);
 const torus=geometry('bikeTire',()=>new THREE.TorusGeometry(.51,.105,8,21));for(const z of [-.78,.78]){const wheel=mesh(frame,torus,m.tire,0,.58,z);wheel.rotation.y=Math.PI/2;const rim=mesh(frame,geometry('rim',()=>new THREE.TorusGeometry(.34,.048,5,14)),m.silver,0,.58,z);rim.rotation.y=Math.PI/2;const hub=cyl(frame,0,.58,z,.1,.23,m.silver,12);hub.rotation.z=Math.PI/2;for(let i=0;i<6;i++){let a=i*Math.PI/3;const spoke=box(frame,0,.58+Math.cos(a)*.19,z+Math.sin(a)*.19,.025,.38,.025,m.silver);spoke.rotation.x=a}}
 function rod(a,b,r,material){const v=new THREE.Vector3(...b).sub(new THREE.Vector3(...a));const p=new THREE.Vector3(...a).addScaledVector(v,.5);const o=mesh(frame,new THREE.CylinderGeometry(r,r,v.length(),9),material,p.x,p.y,p.z);o.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),v.normalize());return o}
 rod([0,.58,-.78],[0,1.04,.13],.105,m.teal);rod([0,.58,.78],[0,1.15,.36],.08,m.teal);rod([0,1.04,.13],[0,.58,.78],.08,m.teal);rod([0,1.04,.13],[0,1.4,-.28],.09,m.teal);rod([0,1.4,-.28],[0,.58,-.78],.08,m.teal);
 box(frame,0,1.47,-.3,.33,.12,.53,m.dark);rod([0,.58,.78],[0,1.45,.54],.06,m.silver);box(frame,0,1.45,.54,.86,.07,.13,m.dark);
 const rider=group(frame,0,0,0);sphere(rider,0,2.12,.04,.32,mat('hoodie',0x167b83),[.87,1.25,.8]);sphere(rider,0,2.55,.13,.26,mat('helmet',0x183c4d),[1.05,.83,1.1]);sphere(rider,0,2.46,.22,.19,mat('skin',0xb97f52),[.9,1,.95]);
 box(rider,0,2.03,-.26,.43,.5,.21,m.navy);for(const xx of [-.25,.25]){rod([xx*.55,1.83,-.12],[xx,1.17,.2],.125,m.navy);rod([xx,1.17,.2],[xx*.85,.73,-.08],.095,m.navy);rod([xx*.8,2.28,.04],[xx*1.1,1.79,.36],.085,mat('hoodie',0x167b83));rod([xx*1.1,1.79,.36],[xx*1.6,1.45,.54],.075,mat('hoodie',0x167b83));}
 const halo=mesh(frame,geometry('halo',()=>new THREE.TorusGeometry(1.3,.045,5,35)),m.glow,0,.02,0,false);halo.rotation.x=-Math.PI/2;return g}
export function buildWorld(scene) {
 const city=group(scene,0,0,0);
 rounded(city,0,-2.6,0,145,5,103,4.5,mat('platform',0x80998a));rounded(city,0,-.325,0,144,.65,102,4.5,m.grass,false);
 // Primary road corridor and landscaped parcels.
 rounded(city,0,.13,-37.5,132,.2,7.5,2,m.road,false);rounded(city,62,.13,1,8,.2,73,2,m.road,false);
 rounded(city,-57,.13,-5,7,.2,75,2,m.road,false);for(let x=-61;x<64;x+=5.4)stripes(city,x,-37.5,2,.18,m.white);
 for(let z=-31;z<35;z+=5.4)stripes(city,62,z,.18,2,m.white);
 sidewalk(city,-51,19,36,57);sidewalk(city,-27,-13,31,33);sidewalk(city,9,18,35,31);sidewalk(city,40,-18,37,30);sidewalk(city,48,14,24,19);
 // A landscaped civic garden fills the western green belt.
 rounded(city,-44,.16,-24,20,.27,16,2.2,mat('garden',0x81aa73));
 pathLine(city,[-52,0,-24],[-36,0,-24],2.4);pathLine(city,[-44,0,-30],[-44,0,-18],2.2);
 for(let i=0;i<7;i++){tree(city,-53+i*3.0,-30,.85+rand()*.3);tree(city,-53+i*3.0,-18,.74+rand()*.34)}
 rounded(city,-44,.35,-24,5.8,.55,5.8,1.6,m.white);cyl(city,-44,.66,-24,2.1,.09,mat('pond',0x32a2be),32);
 const curve=new THREE.CatmullRomCurve3(routePoints.map(([x,z])=>new THREE.Vector3(x,.28,z)),false,'catmullrom',.36);
 routeRibbon(city,curve,6.2,0,.27,m.walk);routeRibbon(city,curve,4.7,0,.29,m.road);routeRibbon(city,curve,.13,-2.2,.315,m.glow);routeRibbon(city,curve,.13,2.2,.315,m.glow);routeRibbon(city,curve,.16,-2.56,.31,m.teal);routeRibbon(city,curve,.16,2.56,.31,m.teal);
 for(let i=1;i<42;i++){let t=i/43;let p=curve.getPointAt(t),dir=curve.getTangentAt(t);let line=box(city,p.x,.325,p.z,.13,.037,1.05,m.glow,false);line.rotation.y=Math.atan2(dir.x,dir.z)}
 // Housing district.
 house(city,-50,33);house(city,-35,36);house(city,-49,9,Math.PI);house(city,-49,-4,.0);house(city,-67,30,Math.PI/2);house(city,-67,12,Math.PI/2);
 for(let x=-69;x<-29;x+=4.6)for(let z of [43,-2])tree(city,x,z,.85+rand()*.37);
 // School and its outdoor court.
 office(city,-32,9,15,11,7.6,2,'NEIGHBORHOOD SCHOOL');rounded(city,-34,.15,-5,12,.23,8,.6,mat('court',0x5f917c));stripes(city,-34,-5,.12,7,m.white);stripes(city,-34,-8.5,11,.12,m.white);stripes(city,-34,-1.5,11,.12,m.white);stripes(city,-39.5,-5,.12,7,m.white);stripes(city,-28.5,-5,.12,7,m.white);
 academy(city,-10,-11);mall(city,9,22);
 fab(city,34,-21);office(city,54,8,18,13,10.2,3,'ROBOTICS & AUTOMATION');office(city,44,-40,18,10,7.5,2,'PACKAGING');office(city,15,-33,19,13,10,3,'RESEARCH & CONTROL');
 // Distinctive futuristic tower and transport infrastructure.
 const tower=group(city,65,0,-24);cyl(tower,0,1,0,4.4,2,m.white,8);cyl(tower,0,7.2,0,3.2,11,m.darkGlass,8,2.3);cyl(tower,0,13,0,2.35,1,m.white,8,1.7);cyl(tower,0,15.5,0,.7,4.2,m.silver,8,.12);
 for(let i=0;i<8;i++){const a=i*Math.PI/4;const frame=box(tower,2.42*Math.cos(a),7.2,2.42*Math.sin(a),.15,11.5,.15,m.white);frame.rotation.z=.045*Math.cos(a);frame.rotation.x=.045*Math.sin(a)}
 for(let x=-5;x<=60;x+=9){rounded(city,x,3.4,-31,1.2,6.8,1.2,.15,m.silver);box(city,x,6.9,-31,3.6,.5,4.1,m.white)}
 box(city,27.5,7.3,-31,70,.8,3.3,m.white);box(city,27.5,7.77,-31,70,.12,1.9,m.navy,false);
 const train=group(city,0,8.35,-31);for(let i=0;i<3;i++){rounded(train,i*6.7,0,0,6.35,1.5,2.5,.6,m.white);rounded(train,i*6.7,.18,0,5.8,.63,2.56,.4,m.darkGlass);box(train,i*6.7,-.5,0,5.8,.09,2.6,m.teal)}
 // Landscaped park and walkways.
 pathLine(city,[-24,0,36],[2,0,36],2.5);pathLine(city,[-22,0,31],[-15,0,38],2);pathLine(city,[22,0,24],[22,0,42],2.1);
 rounded(city,26,.1,27,16,.2,17,4,mat('park',0x7dae77));cyl(city,27,.24,28,3.7,.24,m.white,40);cyl(city,27,.4,28,3.25,.1,mat('water',0x38b4c7,{roughness:.2,metalness:.15}),40);cyl(city,27,.6,28,.35,.45,m.white,20);
 for(let i=0;i<9;i++){let a=i*Math.PI*2/9;tree(city,27+7*Math.cos(a),28+7*Math.sin(a),.9+rand()*.25)}
 for(let i=0;i<22;i++){let p=curve.getPointAt((i+.5)/22),t=curve.getTangentAt((i+.5)/22),n=new THREE.Vector3(-t.z,0,t.x);if(i%2===0){let q=p.clone().addScaledVector(n,3.6);streetlamp(city,q.x,q.z)}}
 for(let i=0;i<35;i++){const x=-27+rand()*49,z=39+rand()*7;tree(city,x,z,.66+rand()*.35)}
 for(let i=0;i<24;i++){const x=-23+rand()*35,z=-25-rand()*6;tree(city,x,z,.7+rand()*.5)}
 for(let i=0;i<19;i++){const x=36+rand()*19,z=37+rand()*8;tree(city,x,z,.8+rand()*.4)}
 for(let i=0;i<18;i++){let x=-69+rand()*135,z=-46+rand()*2;tree(city,x,z,.8+rand()*.5)}
 for(let i=0;i<19;i++){let x=-24+rand()*19,z=22+rand()*10;tree(city,x,z,.64+rand()*.3)}
 for(let z=-39;z<45;z+=6)if(z<-32||z>20)tree(city,68,z,.9);
 // Small roof, pavement and landscaping details complete the visual language.
 for(let i=0;i<12;i++){let x=-26+i*3.4;shrub(city,x,-17,.59);shrub(city,x,45,.7)}
 // Amber mission beacon.
 const beacon=group(city,34,14,-8);const stem=cyl(beacon,0,1.7,0,.58,3.4,m.amber,20);const dot=sphere(beacon,0,-.8,0,.6,m.amber,[1,1,1],2);const ring=mesh(beacon,geometry('beaconring',()=>new THREE.TorusGeometry(1.1,.09,7,32)),m.amber,0,-1.6,0,false);ring.rotation.x=-Math.PI/2;
 const rider=bike(city);
 const update=(t)=>{train.position.x=-5+Math.sin(t*.077)*22;beacon.position.y=14.8+Math.sin(t*2.1)*.33;ring.scale.setScalar(1+Math.sin(t*2)*.09)};
 return {city,curve,rider,update,landmarks};
}
