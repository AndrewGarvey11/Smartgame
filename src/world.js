import * as THREE from 'three';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';
import {landmarks,routePoints} from './landmarks.js';
import {grassMap,pavementMap,asphaltMap,bicycleDecal} from './landscape.js';

const palette={white:0xf3f6f0,wall:0xe3eced,navy:0x214c60,glass:0x61aab8,glassDark:0x356e83,cyan:0x40e9e0,teal:0x1e9d94,amber:0xffb659,road:0x536b70,walk:0xcbd5cd,grass:0x91b77d,green:0x638d56,roof:0x91aeb3};
const materials={};
function mat(key,color,extra={}){return materials[key]??=(new THREE.MeshStandardMaterial({color,roughness:.68,...extra}));}
const m = {
 white:mat('white',palette.white),wall:mat('wall',palette.wall),navy:mat('navy',palette.navy),
 glass:mat('glass',palette.glass,{roughness:.21,metalness:.28}),darkGlass:mat('dg',palette.glassDark,{roughness:.24,metalness:.25}),
 teal:mat('teal',palette.teal),glow:mat('glow',palette.cyan,{emissive:0x22bfb6,emissiveIntensity:.6}),amber:mat('amber',palette.amber,{emissive:0xe1861b,emissiveIntensity:.55}),
 road:mat('road',0x586367),walk:mat('walk',0xe9e6dc,{map:pavementMap()}),grass:mat('grass',palette.grass),green:mat('green',palette.green),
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
function sign(parent,text,x,y,z,w,h,rotation=0,light=false){const cv=document.createElement('canvas');cv.width=1024;cv.height=128;const c=cv.getContext('2d');c.fillStyle=light?'#f2f4ed':'#153b4c';c.fillRect(0,0,1024,128);c.font='bold 53px Arial';c.textAlign='center';c.textBaseline='middle';c.fillStyle=light?'#0f3d5e':'#dffafa';c.fillText(text,512,65,970);let tex=new THREE.CanvasTexture(cv);tex.colorSpace=THREE.SRGBColorSpace;const sign=new THREE.Mesh(new THREE.PlaneGeometry(w,h),new THREE.MeshBasicMaterial({map:tex}));sign.position.set(x,y,z);sign.rotation.y=rotation;parent.add(sign);return sign}
let seed=882;
function rand(){seed=(seed*1664525+1013904223)>>>0;return seed/4294967296}
const treeColors=[0x517b4b,0x6a9b51,0x779f58,0x91b55e,0x466d43].map((c,i)=>mat('tree'+i,c));
// Batch repeating trees, shrubs and trunks into a few instanced materials.
const plantBatches=new Map(), transform=new THREE.Object3D();
function plantInstance(parent,geo,material,x,y,z,sx,sy,sz,angle=0){const key=geo.uuid+material.uuid;if(!plantBatches.has(key))plantBatches.set(key,{parent,geo,material,matrices:[]});transform.position.set(x,y,z);transform.scale.set(sx,sy,sz);transform.rotation.set(0,angle,0);transform.updateMatrix();plantBatches.get(key).matrices.push(transform.matrix.clone())}
const crownGeo=geometry('realisticCrown',()=>new THREE.IcosahedronGeometry(1,2)),trunkGeo=geometry('treeTrunk',()=>new THREE.CylinderGeometry(.105,.18,2.6,6));
function tree(parent,x,z,size=1){const t=treeColors[Math.floor(rand()*treeColors.length)];plantInstance(parent,trunkGeo,m.wood,x,1.3*size,z,size,size,size);const clusters=[[-.54,2.75,-.3,1.1], [.55,2.9,.3,.98],[0,3.48,0,1.02],[-.1,2.45,.68,.83]];for(const [dx,h,dz,r] of clusters)plantInstance(parent,crownGeo,t,x+dx*size,h*size,z+dz*size,r*size,r*1.22*size,r*size,rand()*Math.PI)}
function shrub(parent,x,z,size=.5){const t=treeColors[Math.floor(rand()*treeColors.length)];plantInstance(parent,crownGeo,t,x,size*.6,z,size*1.2,size*.8,size,rand()*6.28)}
function flushPlants(){for(const batch of plantBatches.values()){const inst=new THREE.InstancedMesh(batch.geo,batch.material,batch.matrices.length);batch.matrices.forEach((mat,i)=>inst.setMatrixAt(i,mat));inst.castShadow=true;inst.receiveShadow=true;inst.computeBoundingSphere();batch.parent.add(inst)}plantBatches.clear()}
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
function routeRibbon(parent,curve,width,offset,y,material){const points=curve.getSpacedPoints(200),arr=[],indices=[],uvs=[];for(let i=0;i<points.length;i++){const tangent=curve.getTangentAt(i/(points.length-1));const n=new THREE.Vector3(-tangent.z,0,tangent.x);const center=points[i].clone().addScaledVector(n,offset);for(const dir of [-1,1]){arr.push(center.x+n.x*width/2*dir,y,center.z+n.z*width/2*dir);uvs.push(dir===-1?0:1,i/8)}if(i<points.length-1){const a=i*2;indices.push(a,a+1,a+2,a+1,a+3,a+2)}}const geo=new THREE.BufferGeometry();geo.setAttribute('position',new THREE.Float32BufferAttribute(arr,3));geo.setAttribute('uv',new THREE.Float32BufferAttribute(uvs,2));geo.setIndex(indices);geo.computeVertexNormals();const o=mesh(parent,geo,material,0,0,0,false);o.material.side=THREE.DoubleSide;return o}
function pathLine(parent,a,b,width=1.6){const av=new THREE.Vector3(...a),bv=new THREE.Vector3(...b);const len=av.distanceTo(bv);const o=box(parent,(a[0]+b[0])/2,.08,(a[2]+b[2])/2,width,.12,len,m.walk,false);o.rotation.y=Math.atan2(b[0]-a[0],b[2]-a[2]);return o}
function bike(parent){
 const g=group(parent,0,.12,0),frame=group(g,0,0,0),wheels=[],legs=[];
 const steel=mat('bikeSteel',0x91a2ad,{metalness:.35,roughness:.3}), bikeTeal=mat('bikeTeal',0x139c9b,{metalness:.25,roughness:.3});
 const hoodie=mat('riderJacket',0xd9e7e3),pants=mat('riderPants',0x26383e),helmet=mat('riderHelmet',0xeff5f1),skin=mat('riderSkin',0xb77d58);
 function rod(parent,a,b,r,material){const start=new THREE.Vector3(...a),end=new THREE.Vector3(...b),v=end.clone().sub(start),mid=start.addScaledVector(v,.5);const obj=mesh(parent,new THREE.CylinderGeometry(r,r,v.length(),9),material,mid.x,mid.y,mid.z);obj.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),v.normalize());return obj}
 for(const z of [-.83,.83]){const w=group(frame,0,.52,z);wheels.push(w);const tire=mesh(w,geometry('newTire',()=>new THREE.TorusGeometry(.445,.07,9,32)),m.tire);tire.rotation.y=Math.PI/2;const rim=mesh(w,geometry('newRim',()=>new THREE.TorusGeometry(.38,.034,5,24)),steel);rim.rotation.y=Math.PI/2;
  for(let i=0;i<8;i++){const a=i*Math.PI/4,b=a+.22;rod(w,[0,Math.cos(a)*.06,Math.sin(a)*.06],[0,Math.cos(b)*.37,Math.sin(b)*.37],.012,steel)}const hub=cyl(w,0,0,0,.082,.23,m.dark,10);hub.rotation.z=Math.PI/2}
 rod(frame,[0,.52,-.83],[0,1.00,.0],.075,bikeTeal);rod(frame,[0,.52,.83],[0,1.14,.44],.07,steel);rod(frame,[0,1.2,.43],[0,.64,-.02],.085,bikeTeal);rod(frame,[0,.64,-.02],[0,1.28,-.34],.082,bikeTeal);rod(frame,[0,1.28,-.34],[0,.52,-.83],.07,bikeTeal);rod(frame,[0,1.28,-.34],[0,1.14,.44],.065,bikeTeal);
 rounded(frame,0,.82,.13,.25,.35,.52,.065,m.navy);rounded(frame,0,1.35,-.31,.35,.085,.46,.065,m.dark);
 rod(frame,[0,.52,.83],[0,1.4,.48],.055,steel);box(frame,0,1.4,.48,.78,.06,.13,m.dark);box(frame,0,1.34,.57,.16,.10,.16,m.light);
 box(frame,0,1.13,-.72,.2,.1,.13,mat('rearLight',0xca4e44,{emissive:0xc53e34,emissiveIntensity:.6}));
 const rider=group(frame,0,.03,0);
 sphere(rider,0,1.55,-.28,.26,pants,[.9,.72,.87],2);
 const torso=sphere(rider,0,1.97,-.05,.34,hoodie,[.88,1.28,.71],2);torso.rotation.x=.33;
 sphere(rider,0,2.36,.13,.19,skin,[.94,1.08,.93],2);
 sphere(rider,0,2.52,.08,.26,helmet,[1,.72,1.04],2);
 box(rider,0,2.55,.08,.19,.055,.37,m.navy);
 const backpack=rounded(rider,0,1.97,-.34,.47,.63,.24,.11,m.navy);backpack.rotation.x=.30;box(rider,0,1.85,-.48,.11,.29,.035,m.glow);
 for(const xx of [-.25,.25]){const leg=group(rider,xx*.62,1.52,-.18);legs.push(leg);rod(leg,[0,0,0],[xx*.42,-.46,.28],.123,pants);rod(leg,[xx*.42,-.46,.28],[xx*.2,-.82,-.04],.091,pants);rounded(leg,xx*.2,-.84,.015,.20,.13,.35,.04,m.dark);rod(rider,[xx*.9,2.21,.03],[xx*1.38,1.76,.28],.088,hoodie);rod(rider,[xx*1.38,1.76,.28],[xx*1.5,1.40,.48],.067,hoodie);sphere(rider,xx*1.5,1.40,.48,.075,skin,[1,.95,.9],1)}
 const animate=(distance,moving)=>{for(const w of wheels)w.rotation.x=-distance/.46;legs.forEach((l,i)=>{l.rotation.x=moving?Math.sin(distance*2.5+i*Math.PI)*.17:0});frame.rotation.z=moving?Math.sin(distance*2)*.018:0};
 return {object:g,animate}
}
function heroModel(parent,models,name,x,z,rotate=0,scale=1){const g=group(parent,x,0,z),source=models?.getObjectByName(name);g.rotation.y=rotate;g.scale.setScalar(scale);if(!source)return null;const model=source.clone(true);model.position.set(0,0,0);model.traverse(o=>{if(o.isMesh){o.castShadow=true;o.receiveShadow=true;}});g.add(model);return g}
function bench(parent,x,z,angle=0){const g=group(parent,x,.05,z);g.rotation.y=angle;for(let i=0;i<4;i++)box(g,0,.48,-.25+i*.17,1.7,.11,.13,m.wood);box(g,0,.85,-.38,1.7,.12,.12,m.wood);box(g,0,1.04,-.38,1.7,.12,.12,m.wood);for(const i of [-.63,.63]){box(g,i,.23,0,.11,.46,.37,m.silver);box(g,i,.8,-.38,.11,.76,.12,m.silver)}}
function planter(parent,x,z,w=2,d=1){rounded(parent,x,.23,z,w,.46,d,.14,m.white);rounded(parent,x,.49,z,w-.12,.12,d-.12,.1,m.grass);for(let i=0;i<4;i++)shrub(parent,x-w*.32+i*w*.21,z,.27+rand()*.16)}
function softHill(parent,x,z,r,h){const o=mesh(parent,geometry('hill',()=>new THREE.SphereGeometry(1,24,10,0,Math.PI*2,0,Math.PI/2)),mat('hill'+Math.round(h),h>11?0x82a770:0x9ab783),x,-.27,z,false);o.scale.set(r,h,r*.58);o.receiveShadow=false}
function diamondBeacon(parent,x,z){const g=group(parent,x,2.7,z);const o=mesh(g,new THREE.OctahedronGeometry(.62),m.amber);const inner=mesh(g,new THREE.OctahedronGeometry(.33),m.light,0,0,0,false);const ring=mesh(g,new THREE.TorusGeometry(.75,.045,6,32),m.amber,0,-2.37,0,false);ring.rotation.x=-Math.PI/2;return{g,o,ring}}
export function buildWorld(scene,models) {
 const city=group(scene,0,0,0);
 // Continuous land, no cutaway island. Real 3D shapes form a soft distant landscape.
 const turf=mesh(scene,new THREE.PlaneGeometry(500,500),new THREE.MeshStandardMaterial({map:grassMap(),color:0xffffff,roughness:.98}),0,-.065,0,false);turf.rotation.x=-Math.PI/2;
 for(let i=0;i<14;i++){softHill(scene,-190+i*29,-96-rand()*50,29+rand()*27,8+rand()*17)}
 for(let i=0;i<7;i++){softHill(scene,-111-i*9,-25+i*24,29+rand()*15,7+rand()*13)}
 // Continuous asphalt road network, sidewalks and pocket gardens.
 rounded(city,0,.10,-36.0,143,.2,7,2,m.road,false);rounded(city,63,.10,1,7,.2,73,2,m.road,false);
 rounded(city,-59,.10,-4,5,.2,70,2,m.road,false);
 for(let x=-66;x<66;x+=6)stripes(city,x,-36,2.3,.13,m.white);
 for(let z=-32;z<35;z+=6)stripes(city,63,z,.13,2.3,m.white);
 sidewalk(city,-50,32,12.8,11.2);sidewalk(city,-35,34,12,11);sidewalk(city,-9,-10,25,23);sidewalk(city,34,-20,32,24);
 sidewalk(city,-33,10,19,15);sidewalk(city,9,23,26,20);
 rounded(city,-44,.12,-23,21,.18,17,2,mat('garden',0x91b071),false);
 pathLine(city,[-52,0,-23],[-36,0,-23],2.1);pathLine(city,[-44,0,-30],[-44,0,-17],2.2);
 for(let i=0;i<6;i++){tree(city,-53+i*3.6,-29,.89+rand()*.3);tree(city,-53+i*3.6,-17,.85+rand()*.25)}
 rounded(city,-44,.22,-23,6,.38,5.5,1.6,m.white);cyl(city,-44,.44,-23,2.4,.11,mat('pond',0x57acbe,{roughness:.22,metalness:.12}),42);
 // Active bike route and three arrival points.
 const curve=new THREE.CatmullRomCurve3(routePoints.map(([x,z])=>new THREE.Vector3(x,.24,z)),false,'catmullrom',.33);
 const bikeSurface=mat('bikeSurface',0x73b0a7,{map:asphaltMap(),roughness:.92});
 routeRibbon(city,curve,7.35,0,.18,m.walk);routeRibbon(city,curve,4.8,0,.205,bikeSurface);routeRibbon(city,curve,.13,-2.26,.228,m.white);routeRibbon(city,curve,.13,2.26,.228,m.white);
 routeRibbon(city,curve,.17,-2.54,.223,m.glow);routeRibbon(city,curve,.17,2.54,.223,m.glow);
 for(let i=1;i<43;i++){let t=i/44;let p=curve.getPointAt(t),dir=curve.getTangentAt(t);const line=box(city,p.x,.239,p.z,.11,.028,.9,m.white,false);line.rotation.y=Math.atan2(dir.x,dir.z)}
 const decal=bicycleDecal();for(let i=0;i<7;i++){const t=.055+i*.147,p=curve.getPointAt(t),dir=curve.getTangentAt(t);const o=mesh(city,new THREE.PlaneGeometry(1.15,1.5),decal,p.x,.24,p.z,false);o.rotation.set(-Math.PI/2,0,Math.atan2(dir.x,dir.z))}
 // Original hero assets; the surrounding buildings remain contextual.
 const home=heroModel(city,models,'SolarHome',-50,32,Math.PI)||house(city,-50,32,Math.PI);
 sign(home,'HOME',0,2.9,4.1,2.0,.46);
 heroModel(city,models,'SolarHome',-36,34,Math.PI+.13,.86)||house(city,-36,34,Math.PI+.13);
 house(city,-49,8,Math.PI*.8);house(city,-49,-5,.08);house(city,-66,30,Math.PI/2);
 for(let x=-68;x<-26;x+=4.2)tree(city,x,42,.83+rand()*.37);
 office(city,-32,8,15,11,7.6,2,'NEIGHBORHOOD SCHOOL');
 rounded(city,-30,.14,-5,11,.22,8,.55,mat('court',0x679ca8));stripes(city,-30,-5,.11,7,m.white);stripes(city,-30,-8.5,10,.10,m.white);stripes(city,-30,-1.5,10,.10,m.white);stripes(city,-35,-5,.11,7,m.white);stripes(city,-25,-5,.11,7,m.white);
 const academyHero=heroModel(city,models,'InnovationAcademy',-9,-9)||academy(city,-9,-9);
 sign(academyHero,'SMART MANUFACTURING ACADEMY',0,4.5,9.55,10.4,.9);
 planter(city,-17,1.8,2.0,1);planter(city,-.8,1.8,2.0,1);bench(city,-18,2.6,0);bench(city,0,2.6,0);
 mall(city,10,24);
 const fabHero=heroModel(city,models,'WaferFab',34,-20)||fab(city,34,-20);
 sign(fabHero,'WAFER FABRICATION',0,8.58,8.8,16,1.02,true);
 sign(fabHero,'PUBLIC DEMO HALL',8.3,5.65,8.72,7,.8);
 // Demonstration display: machinery models are fictional stylized exhibits, not workplace procedures.
 const exhibit=group(fabHero,7.9,1.15,9.32);box(exhibit,0,.38,0,7.7,.72,1.55,m.silver);const robotics=[];for(let i=0;i<2;i++){const a=robot(exhibit,-1.8+i*3.6,0);robotics.push(a)}
 // Context landmarks at far edge are not active missions.
 office(city,55,9,16,12,9,2,'ROBOTICS');office(city,44,-42,18,10,7.6,2,'PACKAGING');office(city,13,-30,16,10,9.0,3,'RESEARCH');
 const tower=group(city,65,0,-24);cyl(tower,0,1,0,3.6,2,m.white,8);cyl(tower,0,7.15,0,2.7,11,m.darkGlass,8,2);cyl(tower,0,13,0,2.1,1,m.white,8,1.4);cyl(tower,0,15.5,0,.5,4.2,m.silver,8,.1);
 for(let x=-5;x<=60;x+=9){rounded(city,x,3.4,-30,1.2,6.8,1.2,.15,m.silver);box(city,x,6.9,-30,3.6,.5,4.1,m.white)}
 box(city,27.5,7.3,-30,70,.8,3.3,m.white);box(city,27.5,7.77,-30,70,.12,1.9,m.navy,false);
 const train=group(city,0,8.4,-30);for(let i=0;i<3;i++){rounded(train,i*6.7,0,0,6.35,1.5,2.5,.6,m.white);rounded(train,i*6.7,.18,0,5.8,.63,2.56,.4,m.darkGlass);box(train,i*6.7,-.5,0,5.8,.09,2.6,m.teal)}
 // Park, planted streets, benches, lighting and original decorative detail.
 pathLine(city,[-24,0,36],[1,0,36],2.4);pathLine(city,[22,0,26],[22,0,39],2.1);
 rounded(city,29,.10,25,18,.2,18,4,mat('park',0x91b071),false);
 cyl(city,29,.22,25,3.7,.23,m.white,40);cyl(city,29,.38,25,3.25,.1,mat('water',0x3da5bb,{roughness:.24,metalness:.15}),40);cyl(city,29,.62,25,.35,.45,m.white,20);
 for(let i=0;i<10;i++){let a=i*2*Math.PI/10;tree(city,29+7.4*Math.cos(a),25+7.4*Math.sin(a),.85+rand()*.31)}
 const buildingBounds=[[-50,32,7,6],[-36,34,7,6],[-49,8,6,6],[-49,-5,6,6],[-66,30,6,6],[-32,8,10,8],[-9,-9,13,11],[10,24,13,10],[34,-20,16,13],[55,9,10,8],[44,-42,10,6],[13,-30,9,6]];
 const avoid=(x,z)=>buildingBounds.some(([a,b,w,d])=>Math.abs(x-a)<w&&Math.abs(z-b)<d);
 for(let i=0;i<28;i++){const t=(i+.5)/28,p=curve.getPointAt(t),v=curve.getTangentAt(t),n=new THREE.Vector3(-v.z,0,v.x);for(let side of [-1,1]){const q=p.clone().addScaledVector(n,4.4*side);if(!avoid(q.x,q.z)&&i%2===0)tree(city,q.x,q.z,.68+rand()*.42);const r=p.clone().addScaledVector(n,3.58*side);if(!avoid(r.x,r.z)&&!landmarks.some(l=>Math.hypot(r.x-l.routePoint[0],r.z-l.routePoint[1])<10)&&i%3===0){streetlamp(city,r.x,r.z);if(i%6===0){const b=p.clone().addScaledVector(n,4.4*side);bench(city,b.x,b.z,Math.atan2(v.x,v.z))}}}}
 for(let i=0;i<72;i++){const x=-68+rand()*130,z=-46+rand()*93;const onPath=curve.getSpacedPoints(40).some(p=>Math.hypot(x-p.x,z-p.z)<5.2);if(!avoid(x,z)&&!onPath&&Math.abs(z+36)>5&&Math.abs(x-63)>5&&Math.abs(x+59)>4)tree(city,x,z,.69+rand()*.5)}
 for(let i=0;i<74;i++){const x=-50+rand()*88,z=39+rand()*9;tree(city,x,z,.75+rand()*.44)}
 for(let i=0;i<27;i++){const x=-64+rand()*128,z=-49+rand()*4;tree(city,x,z,.8+rand()*.4)}
 planter(city,22,-11,3.2,1.1);planter(city,46,-11,3.2,1.1);bench(city,21,-9,0);bench(city,47,-9,0);
 flushPlants();
 const beacon=diamondBeacon(city,34,-7.7);
 const rider=bike(city);
 // Find exact stops on the curve from their route coordinates, independently of path length.
 const samples=curve.getSpacedPoints(500);
 const stops=landmarks.map(l=>{let closest=0,best=Infinity;for(let i=0;i<samples.length;i++){const d=(samples[i].x-l.routePoint[0])**2+(samples[i].z-l.routePoint[1])**2;if(d<best){best=d;closest=i}}return {...l,route:closest/(samples.length-1)}});
 // Bake compatible stationary meshes into spatially local batches; preserve animated actors and instanced planting.
 const exclude=new Set([rider.object,train,beacon.g,...robotics]);
 city.updateMatrixWorld(true);
 const batches=new Map();
 city.traverse(o=>{if(!o.isMesh||o.isInstancedMesh||Array.isArray(o.material)||o.material.transparent||Object.keys(o.geometry.morphAttributes).length)return;
  for(let a=o;a&&a!==city;a=a.parent)if(exclude.has(a))return;
  const g=o.geometry, pos=o.getWorldPosition(new THREE.Vector3());
  const signature=Object.keys(g.attributes).sort().map(k=>{const a=g.attributes[k];return k+':'+a.itemSize+':'+a.normalized+':'+a.array.constructor.name}).join(',');
  const key=[o.material.uuid,o.castShadow,o.receiveShadow,g.index!==null,signature,Math.floor(pos.x/40),Math.floor(pos.z/40)].join('|');
  if(!batches.has(key))batches.set(key,[]);batches.get(key).push(o);
 });
 for(const objects of batches.values()){if(objects.length<2)continue;const copies=objects.map(o=>o.geometry.clone().applyMatrix4(o.matrixWorld));const baked=mergeGeometries(copies,false);copies.forEach(g=>g.dispose());if(!baked)continue;const first=objects[0],batch=new THREE.Mesh(baked,first.material);batch.castShadow=first.castShadow;batch.receiveShadow=first.receiveShadow;objects.forEach(o=>o.removeFromParent());city.add(batch)}
 const update=(t,reduce=false)=>{if(reduce)return;train.position.x=2+Math.sin(t*.11)*16;beacon.g.position.y=2.8+Math.sin(t*1.8)*.18;beacon.o.rotation.y=t*.6;beacon.ring.scale.setScalar(1+Math.sin(t*1.8)*.055);robotics.forEach((arm,i)=>arm.rotation.y=Math.sin(t*.8+i)*.16)};
 return {city,curve,rider:rider.object,animateRider:rider.animate,update,landmarks:stops};
}
