import * as THREE from 'three';
import {buildWorld} from './world.js';
import './style.css';

const $=(id)=>document.getElementById(id);
const app=$('app'), canvas=$('world');
let renderer;
try {renderer=new THREE.WebGLRenderer({canvas,antialias:true,powerPreference:'high-performance'});}
catch(error){$('fallback').classList.remove('hidden');throw error}
renderer.setPixelRatio(Math.min(window.devicePixelRatio||1,innerWidth<700?1.45:1.8));
renderer.outputColorSpace=THREE.SRGBColorSpace;
renderer.toneMapping=THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure=1.12;
renderer.shadowMap.enabled=true;
renderer.shadowMap.type=THREE.PCFSoftShadowMap;
const scene=new THREE.Scene();
scene.background=new THREE.Color(0xe5eeed);
scene.fog=new THREE.Fog(0xe5eeed,330,580);
const camera=new THREE.PerspectiveCamera(43,1,.2,450);
const hemi=new THREE.HemisphereLight(0xe8f8ff,0xb8c8a0,1.65);scene.add(hemi);
const sun=new THREE.DirectionalLight(0xfff2d7,2.7);sun.position.set(-72,115,45);sun.castShadow=true;
sun.shadow.mapSize.set(innerWidth<700?1024:2048,innerWidth<700?1024:2048);
sun.shadow.camera.left=-95;sun.shadow.camera.right=95;sun.shadow.camera.top=84;sun.shadow.camera.bottom=-84;
sun.shadow.camera.near=4;sun.shadow.camera.far=240;sun.shadow.bias=-.0004;sun.shadow.normalBias=.15;scene.add(sun);
const floor=new THREE.Mesh(new THREE.PlaneGeometry(750,750),new THREE.MeshStandardMaterial({color:0xe1ebea,roughness:1}));floor.rotation.x=-Math.PI/2;floor.position.y=-5.3;floor.receiveShadow=true;scene.add(floor);
const world=buildWorld(scene);
let mode='map', zoom=1, progress=0, target=null, selected=null, direction=1, manual=0, muted=true, audio=null, visitTimer;
let dirtyMarkers=true, noticeTimer;
const position=new THREE.Vector3(), tangent=new THREE.Vector3(), focus=new THREE.Vector3(), desiredCam=new THREE.Vector3(), desiredFocus=new THREE.Vector3();
camera.position.set(105,113,115);focus.set(0,0,1);
const moving=new THREE.Vector3();const look=new THREE.Vector3();
const p=(t)=>world.curve.getPointAt(THREE.MathUtils.clamp(t,0,1));
const markers=world.landmarks.map((landmark)=>{const b=document.createElement('button');b.className='marker'+(landmark.id==='fab'?' mission':'');b.dataset.kind=landmark.kind;b.dataset.id=landmark.id;b.innerHTML='<span class="mini">'+(landmark.id==='fab'?'!':'')+'</span><span></span>';b.lastElementChild.textContent=landmark.name;b.setAttribute('aria-label','Explore '+landmark.name);b.onclick=()=>select(landmark);$('markers').append(b);return {landmark,b,location:new THREE.Vector3(landmark.position[0],landmark.height,landmark.position[1])}});
function ping(){if(muted)return;try{audio??=new (window.AudioContext||window.webkitAudioContext)();if(audio.state==='suspended')audio.resume();const o=audio.createOscillator(),g=audio.createGain();o.type='sine';o.frequency.setValueAtTime(610,audio.currentTime);o.frequency.exponentialRampToValueAtTime(860,audio.currentTime+.13);g.gain.setValueAtTime(.0001,audio.currentTime);g.gain.exponentialRampToValueAtTime(.05,audio.currentTime+.015);g.gain.exponentialRampToValueAtTime(.0001,audio.currentTime+.2);o.connect(g).connect(audio.destination);o.start();o.stop(audio.currentTime+.22)}catch{}}
function announce(message){clearTimeout(noticeTimer);$('notice').textContent=message;$('notice').classList.remove('hidden');noticeTimer=setTimeout(()=>$('notice').classList.add('hidden'),2600)}
function setMode(next){mode=next;app.classList.toggle('mode-riding',next==='ride');$('map').classList.toggle('selected',next==='map');$('intro').classList.toggle('hidden',next!=='map'||selected!==null);$('riding-ui').classList.toggle('hidden',next!=='ride'||selected!==null);$('district').textContent=next==='map'?'CITY OVERVIEW':'SMART BIKEWAY';zoom=1;dirtyMarkers=true}
function dismiss(){selected=null;$('destination').classList.add('hidden');$('intro').classList.toggle('hidden',mode!=='map');$('riding-ui').classList.toggle('hidden',mode!=='ride');}
function select(d){ping();selected=d;$('intro').classList.add('hidden');$('riding-ui').classList.add('hidden');$('destination').classList.remove('hidden');$('landmark-type').textContent=({live:'LIVE',learn:'LEARN',play:'SHOP & PLAY',work:'WORK'})[d.kind];$('landmark-name').textContent=d.name;$('landmark-description').textContent=d.description;$('ride-to').textContent='Ride there →'}
function autoRide(d){dismiss();if(mode!=='ride')setMode('ride');target=d;direction=d.route>=progress?1:-1;manual=0;$('ride-label').textContent='AUTO-RIDE';$('ride-target').textContent=d.name;$('auto').firstElementChild.textContent='Stop riding';announce('On the way to '+d.name);ping()}
function stopRide(){target=null;$('ride-label').textContent='SMART BIKEWAY';$('ride-target').textContent='Explore Chip City';$('auto').firstElementChild.textContent='Take me there'}
function nextDestination(){return world.landmarks.find(d=>d.route>progress+.055)||world.landmarks[0]}
$('start').onclick=()=>{dismiss();setMode('ride');announce('Use ← / → or choose Take me there');ping()};
$('map').onclick=()=>{stopRide();dismiss();setMode('map');ping()};
$('ride-to').onclick=()=>{if(selected)autoRide(selected)};
$('close-destination').onclick=dismiss;
$('auto').onclick=()=>{if(target)stopRide();else autoRide(nextDestination())};
$('sound').onclick=()=>{muted=!muted;$('sound').setAttribute('aria-label',muted?'Sound off':'Sound on');$('sound').title=muted?'Sound off':'Sound on';$('sound').innerHTML=muted?'<svg viewBox="0 0 24 24"><path d="M4 9h4l5-4v14l-5-4H4zM17 9l5 6m0-6-5 6"/></svg>':'<svg viewBox="0 0 24 24"><path d="M4 9h4l5-4v14l-5-4H4zM17 8a6 6 0 0 1 0 8m2-10a9 9 0 0 1 0 12"/></svg>';ping()};
function changeZoom(amount){zoom=THREE.MathUtils.clamp(zoom+amount,mode==='map'?.67:.57,mode==='map'?1.58:1.9);dirtyMarkers=true}
$('minus').onclick=()=>changeZoom(-.16);$('plus').onclick=()=>changeZoom(.16);
canvas.addEventListener('wheel',e=>{e.preventDefault();changeZoom(e.deltaY>0?-.095:.095)},{passive:false});
let pinch=null;
canvas.addEventListener('touchstart',e=>{if(e.touches.length===2)pinch=Math.hypot(e.touches[0].clientX-e.touches[1].clientX,e.touches[0].clientY-e.touches[1].clientY)},{passive:true});
canvas.addEventListener('touchmove',e=>{if(e.touches.length===2&&pinch){let n=Math.hypot(e.touches[0].clientX-e.touches[1].clientX,e.touches[0].clientY-e.touches[1].clientY);changeZoom((n-pinch)*.0035);pinch=n}},{passive:true});canvas.addEventListener('touchend',()=>pinch=null);
function setManual(value){if(mode==='map'){dismiss();setMode('ride')}if(target)stopRide();manual=value;if(value)direction=value}
for(const [id,v] of [['back',-1],['forward',1]]){const b=$(id);b.addEventListener('pointerdown',e=>{e.preventDefault();b.setPointerCapture(e.pointerId);setManual(v)});b.addEventListener('pointerup',()=>manual=0);b.addEventListener('pointercancel',()=>manual=0);b.addEventListener('lostpointercapture',()=>manual=0);b.addEventListener('click',e=>{if(e.detail===0){setManual(v);progress=THREE.MathUtils.clamp(progress+v*.02,0,1);manual=0}})}
window.addEventListener('keydown',e=>{if(['ArrowUp','ArrowRight','w','d','ArrowDown','ArrowLeft','s','a'].includes(e.key)){e.preventDefault();setManual(['ArrowUp','ArrowRight','w','d'].includes(e.key)?1:-1)}if(e.key==='Escape'){dismiss();stopRide();setMode('map')}});
window.addEventListener('keyup',e=>{if(['ArrowUp','ArrowRight','w','d','ArrowDown','ArrowLeft','s','a'].includes(e.key))manual=0});window.addEventListener('blur',()=>manual=0);
function resize(){renderer.setSize(innerWidth,innerHeight,false);camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix();dirtyMarkers=true}
addEventListener('resize',resize);resize();
function updateMarkers(){const W=innerWidth,H=innerHeight;const visible=[];const projected=new THREE.Vector3();
for(const item of markers){const {landmark,b,location}=item;projected.copy(location).project(camera);let x=(projected.x*.5+.5)*W,y=(-projected.y*.5+.5)*H;let show=projected.z<1&&projected.z>-1&&x>18&&x<W-18&&y>80&&y<H-60;if(mode==='ride')show&&=Math.abs(landmark.route-progress)<.30&&y<H*.71;if(mode==='map'&&H>W){show&&=(landmark.id!=='automation'||zoom>1.1);if(landmark.id==='school'&&zoom<=1.1)show=false}
 if(show){const blocked=visible.some(v=>Math.abs(v.x-x)<(W<700?78:92)&&Math.abs(v.y-y)<25);if(blocked&&landmark.id!=='fab')y-=31;visible.push({x,y});x=THREE.MathUtils.clamp(x,70,W-70)}
 b.style.left=x+'px';b.style.top=y+'px';b.style.display=show?'flex':'none';}
}
let last=performance.now(), tick=0;const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
function frame(now){requestAnimationFrame(frame);const elapsed=Math.min((now-last)/1000,.4);const dt=Math.min(elapsed,.1);last=now;tick+=dt;
 if(manual)progress=THREE.MathUtils.clamp(progress+manual*dt*.075,0,1);
 if(target){const diff=target.route-progress;const step=dt*.13;if(Math.abs(diff)<=step){const arrival=target;progress=arrival.route;stopRide();$('district').textContent=arrival.name.toUpperCase();announce('Arrived at '+arrival.name);ping();clearTimeout(visitTimer);visitTimer=setTimeout(()=>select(arrival),500)}else{direction=Math.sign(diff);progress+=direction*step}}
 position.copy(p(progress));tangent.copy(world.curve.getTangentAt(progress)).multiplyScalar(direction);world.rider.position.copy(position);world.rider.position.y=.32;world.rider.rotation.y=Math.atan2(tangent.x,tangent.z);
 if(mode==='map'){
  const mobile=innerWidth/innerHeight<.82;
  const dist=(mobile?1.84:1.06)/zoom;
  desiredFocus.set(0,mobile?-16:-4,mobile?1:2);desiredCam.set((mobile?135:99)*dist,113*dist,(mobile?87:121)*dist);
 }else{
  const dist=1/zoom;
  desiredFocus.copy(position).addScaledVector(tangent,3.8*dist).add(new THREE.Vector3(0,1.6,0));
  desiredCam.copy(position).addScaledVector(tangent,-14*dist);
  desiredCam.y+=11.5*dist;desiredCam.x+=tangent.z*4.3*dist;desiredCam.z-=tangent.x*4.3*dist;
 }
 const k=reduced?1:1-Math.exp(-elapsed*5.1);camera.position.lerp(desiredCam,k);focus.lerp(desiredFocus,k);camera.lookAt(focus);camera.updateMatrixWorld();world.update(tick);
 if(dirtyMarkers||!reduced){updateMarkers();dirtyMarkers=false}
 renderer.render(scene,camera);
}
requestAnimationFrame(frame);
window.__chipCity={get mode(){return mode},get progress(){return progress},get target(){return target?.id??null},get zoom(){return zoom}};
