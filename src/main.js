import * as THREE from 'three';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
import {buildWorld} from './world.js';
import {skyGradient} from './landscape.js';
import './style.css';
import {mountWaferDetective} from './missions/wafer-detective.js';

const $=id=>document.getElementById(id);
const app=$('app'),canvas=$('world');
const directMission=new URLSearchParams(location.search).get('mission')==='wafer-detective';
const mission=mountWaferDetective({onClose:()=>{if(directMission){const url=new URL(location.href);url.searchParams.delete('mission');location.replace(url.href);return}$('enter-lab').focus();$('enter-lab').textContent=mission.completed()?'Revisit Wafer Detective':'Enter Wafer Detective';}});
$('retry').onclick=()=>location.reload();
async function initialize(){
 let renderer;
 try{renderer=new THREE.WebGLRenderer({canvas,antialias:true,powerPreference:'high-performance'})}
 catch(error){$('loading').classList.add('hidden');$('fallback').classList.remove('hidden');return}
 const mobile=()=>innerWidth<700;
 renderer.setPixelRatio(Math.min(window.devicePixelRatio||1,mobile()?1.4:1.75));
 renderer.outputColorSpace=THREE.SRGBColorSpace;renderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.toneMappingExposure=1.03;
 renderer.shadowMap.enabled=true;renderer.shadowMap.type=THREE.PCFSoftShadowMap;
 const scene=new THREE.Scene();scene.background=skyGradient();scene.fog=new THREE.Fog(0xcce2e7,300,440);
 const camera=new THREE.PerspectiveCamera(43,1,.12,450);const hemi=new THREE.HemisphereLight(0xe7f6ff,0xa7ba88,2.05);scene.add(hemi);
 const sun=new THREE.DirectionalLight(0xffeeca,3.1);sun.position.set(-53,87,57);sun.castShadow=true;sun.shadow.mapSize.set(mobile()?1024:2048,mobile()?1024:2048);
 sun.shadow.camera.left=-75;sun.shadow.camera.right=75;sun.shadow.camera.top=60;sun.shadow.camera.bottom=-60;sun.shadow.camera.near=4;sun.shadow.camera.far=200;sun.shadow.bias=-.00035;sun.shadow.normalBias=.095;scene.add(sun);
 // Load authors' original offline model file. A missing GLB is retriable, not silently replaced.
 let models;
 try {models=(await new GLTFLoader().loadAsync(import.meta.env.BASE_URL+'assets/chip-city-hero.glb')).scene}
 catch(error){console.error('Landmark asset failed to load',error);$('loading').classList.add('hidden');$('fallback').querySelector('h2').textContent='Could not load Chip City';$('fallback').querySelector('p').textContent='The 3D landmark file did not load. Check the connection and retry.';$('fallback').classList.remove('hidden');return}
 const world=buildWorld(scene,models);
 let mode='map',zoom=1,progress=0,target=null,selected=null,direction=1,manual=0,muted=true,audio=null,arrived=null,visitTimer;
 let noticeTimer,menuOpen=false;
 const pos=new THREE.Vector3(),tangent=new THREE.Vector3(),focus=new THREE.Vector3(),desiredCam=new THREE.Vector3(),desiredFocus=new THREE.Vector3(),head=new THREE.Vector3(),prevPosition=new THREE.Vector3();
 const p=t=>world.curve.getPointAt(THREE.MathUtils.clamp(t,0,1));
 const pathLength=world.curve.getLength();
 camera.position.set(86,92,110);focus.set(-6,0,1);camera.lookAt(focus);
 const mq=matchMedia('(prefers-reduced-motion: reduce)');let reduced=mq.matches;mq.addEventListener('change',event=>reduced=event.matches);
 const markers=world.landmarks.map(l=>{const b=document.createElement('button');b.className='marker'+(l.id==='fab'?' mission':'');b.dataset.kind=l.kind;b.dataset.id=l.id;b.innerHTML='<span class="mini">'+(l.id==='fab'?'◇':'')+'</span><span></span>';b.lastElementChild.textContent=l.short;b.setAttribute('aria-label','Explore '+l.name);b.onclick=()=>select(l);$('markers').append(b);return{l,b,location:new THREE.Vector3(l.position[0],l.height,l.position[1])}});
 for(const l of world.landmarks){const b=document.createElement('button');b.className='stop-entry';b.dataset.id=l.id;const symbol=({home:'⌂',academy:'◇',fab:'▣'})[l.id];b.innerHTML='<span class="stop-symbol" aria-hidden="true">'+symbol+'</span><span></span><span aria-hidden="true">›</span>';b.children[1].textContent=l.name;b.setAttribute('aria-label','Select '+l.name);b.onclick=()=>{closeMenu(false);select(l);$('ride-to').focus()};$('stop-items').append(b);const dot=document.createElement('span');dot.textContent=l.short;dot.style.setProperty('--location',(l.route*100)+'%');$('route-labels').append(dot)}
 function ping(){if(muted)return;try{audio??=new (window.AudioContext||window.webkitAudioContext)();if(audio.state==='suspended')audio.resume();const o=audio.createOscillator(),g=audio.createGain();o.type='sine';o.frequency.setValueAtTime(610,audio.currentTime);o.frequency.exponentialRampToValueAtTime(820,audio.currentTime+.13);g.gain.setValueAtTime(.0001,audio.currentTime);g.gain.exponentialRampToValueAtTime(.035,audio.currentTime+.015);g.gain.exponentialRampToValueAtTime(.0001,audio.currentTime+.2);o.connect(g).connect(audio.destination);o.start();o.stop(audio.currentTime+.22)}catch{}}
 function announce(message){clearTimeout(noticeTimer);$('notice').textContent=message;$('notice').classList.remove('hidden');noticeTimer=setTimeout(()=>$('notice').classList.add('hidden'),2600)}
 function updateUI(){app.classList.toggle('mode-riding',mode==='ride');$('map').classList.toggle('selected',mode==='map');$('map').setAttribute('aria-pressed',String(mode==='map'));$('intro').classList.toggle('hidden',mode!=='map'||!!selected||menuOpen);$('riding-ui').classList.toggle('hidden',mode!=='ride'||!!selected||menuOpen);$('route-strip').classList.toggle('hidden',mode!=='ride'||!!selected||menuOpen);$('destination').classList.toggle('hidden',!selected||menuOpen);$('stop-list').classList.toggle('hidden',!menuOpen);$('stops').setAttribute('aria-expanded',String(menuOpen));$('district').textContent=mode==='map'?'CITY OVERVIEW':arrived?arrived.short.toUpperCase():target?'EN ROUTE':'SMART BIKEWAY'}
 function setMode(next){mode=next;zoom=1;updateUI()}
 function dismiss(){selected=null;updateUI()}
 function openMenu(){menuOpen=true;updateUI();$('stop-items').querySelector('button').focus()}
 function closeMenu(focus=true){menuOpen=false;updateUI();if(focus)$('stops').focus()}
 function select(l){ping();selected=l;const here=mode==='ride'&&Math.abs(progress-l.route)<.014;$('enter-lab').classList.toggle('hidden',!(l.id==='fab'&&here));$('enter-lab').textContent=mission.completed()?'Revisit Wafer Detective':'Enter Wafer Detective';$('landmark-type').textContent=here?'YOU ARE HERE':({live:'LIVE',learn:'LEARN',work:'WORK'})[l.kind];$('landmark-name').textContent=l.name;$('landmark-description').textContent=l.description;$('ride-to').firstElementChild.textContent=here?'Continue ride':'Ride there';updateUI()}
 function nextDestination(){return world.landmarks.find(l=>l.route>progress+.035)||world.landmarks[0]}
 function stopRide(){clearTimeout(visitTimer);target=null;$('ride-label').textContent='SMART BIKEWAY';$('ride-target').textContent=arrived?arrived.name:'Explore Chip City';$('auto').firstElementChild.textContent='Take me there';updateUI()}
 function autoRide(l){clearTimeout(visitTimer);dismiss();menuOpen=false;arrived=null;if(mode!=='ride')setMode('ride');target=l;direction=l.route>=progress?1:-1;manual=0;$('ride-label').textContent='AUTO-RIDE';$('ride-target').textContent=l.name;$('auto').firstElementChild.textContent='Stop riding';updateUI();announce('Heading to '+l.short);ping()}
 $('start').onclick=()=>{dismiss();menuOpen=false;arrived=null;setMode('ride');announce('Ride manually or choose a destination');ping()};
 $('map').onclick=()=>{stopRide();arrived=null;selected=null;menuOpen=false;setMode('map');ping()};
 $('stops').onclick=()=>menuOpen?closeMenu():openMenu();$('close-stops').onclick=()=>closeMenu();
 $('ride-to').onclick=()=>{if(selected){const here=mode==='ride'&&Math.abs(progress-selected.route)<.014;autoRide(here?nextDestination():selected)}};
 $('enter-lab').onclick=()=>{manual=0;stopRide();mission.open()};
 $('close-destination').onclick=dismiss;$('auto').onclick=()=>target?stopRide():autoRide(nextDestination());
 function toggleSound(){muted=!muted;$('sound').setAttribute('aria-label',muted?'Sound off':'Sound on');$('sound').title=muted?'Sound off':'Sound on';$('sound').innerHTML=muted?'<svg viewBox="0 0 24 24"><path d="M4 9h4l5-4v14l-5-4H4zM17 9l5 6m0-6-5 6"/></svg>':'<svg viewBox="0 0 24 24"><path d="M4 9h4l5-4v14l-5-4H4zM17 8a6 6 0 0 1 0 8m2-10a9 9 0 0 1 0 12"/></svg>';$('sound-state').textContent=muted?'Off':'On';$('list-sound').setAttribute('aria-pressed',String(!muted));ping()}
 $('sound').onclick=toggleSound;$('list-sound').onclick=toggleSound;
 function changeZoom(a){zoom=THREE.MathUtils.clamp(zoom+a,mode==='map'?.75:.80,mode==='map'?1.55:1.48)}
 $('minus').onclick=()=>changeZoom(-.15);$('plus').onclick=()=>changeZoom(.15);canvas.addEventListener('wheel',e=>{e.preventDefault();changeZoom(e.deltaY>0?-.09:.09)},{passive:false});
 let pinch=null;canvas.addEventListener('touchstart',e=>{if(e.touches.length===2)pinch=Math.hypot(e.touches[0].clientX-e.touches[1].clientX,e.touches[0].clientY-e.touches[1].clientY)},{passive:true});
 canvas.addEventListener('touchmove',e=>{if(e.touches.length===2&&pinch){const n=Math.hypot(e.touches[0].clientX-e.touches[1].clientX,e.touches[0].clientY-e.touches[1].clientY);changeZoom((n-pinch)*.0035);pinch=n}},{passive:true});canvas.addEventListener('touchend',()=>pinch=null);
 function setManual(value){if(menuOpen||selected)return;if(mode==='map')setMode('ride');if(target)stopRide();arrived=null;manual=value;if(value)direction=value;updateUI()}
 for(const [id,v] of [['back',-1],['forward',1]]){const b=$(id);b.addEventListener('pointerdown',e=>{e.preventDefault();b.setPointerCapture(e.pointerId);setManual(v);if(manual===v)progress=THREE.MathUtils.clamp(progress+v*.008,0,1)});b.addEventListener('pointerup',()=>manual=0);b.addEventListener('pointercancel',()=>manual=0);b.addEventListener('lostpointercapture',()=>manual=0);b.addEventListener('click',e=>{if(e.detail===0){setManual(v);progress=THREE.MathUtils.clamp(progress+v*.02,0,1);manual=0}})}
 const forwards=['ArrowUp','ArrowRight','w','d'],backwards=['ArrowDown','ArrowLeft','s','a'];
 window.addEventListener('keydown',e=>{if(mission.isOpen())return;if(e.key==='Escape'){if(menuOpen){closeMenu();return}if(selected){dismiss();return}if(target){stopRide();return}setMode('map');return}if((forwards.includes(e.key)||backwards.includes(e.key))&&!menuOpen&&!selected){e.preventDefault();const v=forwards.includes(e.key)?1:-1;setManual(v);if(!e.repeat&&manual===v)progress=THREE.MathUtils.clamp(progress+v*.008,0,1)}});
 window.addEventListener('keyup',e=>{if(forwards.includes(e.key)||backwards.includes(e.key))manual=0});window.addEventListener('blur',()=>manual=0);
 function resize(){renderer.setSize(innerWidth,innerHeight,false);camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix()}addEventListener('resize',resize);resize();
 function updateMarkers(){
  const W=innerWidth,H=innerHeight,used=[],proj=new THREE.Vector3();
  for(const item of markers){const {l,b,location}=item;proj.copy(location).project(camera);let x=(proj.x*.5+.5)*W,y=(-proj.y*.5+.5)*H;let show=proj.z<1&&proj.z>-1&&x>5&&x<W-5&&y>90&&y<H-(mode==='map'?140:160)&&!selected&&!menuOpen;
   if(mode==='ride')show&&=Math.abs(l.route-progress)<.32&&y<H*.64;
   if(show){x=THREE.MathUtils.clamp(x,72,W-72);if(used.some(v=>Math.abs(v.x-x)<(mobile()?132:155)&&Math.abs(v.y-y)<55))y-=50;if(y<90||used.some(v=>Math.abs(v.x-x)<(mobile()?130:150)&&Math.abs(v.y-y)<47))show=false;else used.push({x,y})}
   b.style.left=x+'px';b.style.top=y+'px';b.style.display=show?'flex':'none';
  }
 }
 let last=performance.now(),tick=0,distTravelled=0,prevProgress=0,lastRenderedState='';
 function frame(now){requestAnimationFrame(frame);if(mission.isOpen()){last=now;lastRenderedState='';return}const elapsed=Math.min((now-last)/1000,.35),dt=Math.min(elapsed,.22);last=now;tick+=dt;
  if(manual)progress=THREE.MathUtils.clamp(progress+manual*dt*5.8/pathLength,0,1);
  if(target){const diff=target.route-progress,step=dt*9.8/pathLength;if(Math.abs(diff)<=step){const a=target;progress=a.route;arrived=a;stopRide();announce('Arrived at '+a.short);ping();visitTimer=setTimeout(()=>{if(mode==='ride'&&arrived===a&&!target)select(a)},600)}else{direction=Math.sign(diff);progress+=direction*step}}
  pos.copy(p(progress));tangent.copy(world.curve.getTangentAt(progress)).multiplyScalar(direction);
  if(arrived&&mode==='ride'){head.set(arrived.entry[0]-pos.x,0,arrived.entry[1]-pos.z).normalize();if(head.lengthSq()>.01)tangent.copy(head)}
  world.rider.position.copy(pos);world.rider.position.y=.245;world.rider.rotation.y=Math.atan2(tangent.x,tangent.z);
  distTravelled+=Math.abs(progress-prevProgress)*pathLength;world.animateRider(distTravelled,!reduced&&Math.abs(progress-prevProgress)>.000001);prevProgress=progress;
  if(mode==='map'){const portrait=innerWidth/innerHeight<.82,d=(portrait?1.44:1.04)/zoom;desiredFocus.set(-6,portrait?-4:-2,0);desiredCam.set((portrait?155:86)*d,(portrait?139:91)*d,(portrait?52:113)*d);const f=portrait?43:43;if(camera.fov!==f){camera.fov=f;camera.updateProjectionMatrix()}}
  else{const d=1/zoom;desiredFocus.copy(pos).addScaledVector(tangent,3.25*d).add(new THREE.Vector3(0,1.9,0));desiredCam.copy(pos).addScaledVector(tangent,-7.9*d);desiredCam.y+=4.7*d;desiredCam.x+=tangent.z*.68*d;desiredCam.z-=tangent.x*.68*d;const f=mobile()?54:51;if(camera.fov!==f){camera.fov=f;camera.updateProjectionMatrix()}}
  const k=reduced?1:1-Math.exp(-elapsed*6);camera.position.lerp(desiredCam,k);focus.lerp(desiredFocus,k);camera.lookAt(focus);camera.updateMatrixWorld();world.update(tick,reduced);updateMarkers();
  $('route-progress').style.width=(progress*100)+'%';
  // With reduced motion, idle scenes are static: skip redundant GPU draws but redraw on navigation, zoom or resize.
  const renderState=[mode,progress,zoom,direction,arrived?.id,innerWidth,innerHeight,reduced].join('|');
  if(!reduced||renderState!==lastRenderedState){renderer.render(scene,camera);lastRenderedState=renderState;}
 }
 $('loading').classList.add('hidden');updateUI();requestAnimationFrame(frame);
 window.__chipCity={get mode(){return mode},get progress(){return progress},get target(){return target?.id??null},get zoom(){return zoom},get arrived(){return arrived?.id??null},get metrics(){return {drawCalls:renderer.info.render.calls,triangles:renderer.info.render.triangles,textures:renderer.info.memory.textures}},get pathLength(){return pathLength}};
}
if(directMission){app.classList.add('hidden');mission.open()}else initialize().catch(error=>{console.error(error);$('loading').classList.add('hidden');$('fallback').classList.remove('hidden')})
