import * as THREE from 'https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.js';

const $=s=>document.querySelector(s),root=$('#game');
const scene=new THREE.Scene();scene.background=new THREE.Color(0x05080c);scene.fog=new THREE.FogExp2(0x080d12,.023);
const camera=new THREE.PerspectiveCamera(76,innerWidth/innerHeight,.08,115);
const renderer=new THREE.WebGLRenderer({antialias:true,powerPreference:'high-performance'});renderer.setPixelRatio(Math.min(devicePixelRatio,1.6));renderer.setSize(innerWidth,innerHeight);renderer.shadowMap.enabled=true;renderer.shadowMap.type=THREE.PCFSoftShadowMap;renderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.toneMappingExposure=1.05;root.appendChild(renderer.domElement);
scene.add(new THREE.HemisphereLight(0x9aafc4,0x14191d,.65));
const ambient=new THREE.AmbientLight(0x52616c,.25);scene.add(ambient);
const flashlight=new THREE.SpotLight(0xc9e3ff,42,24,Math.PI/7,.55,1.5);flashlight.castShadow=true;flashlight.shadow.mapSize.set(512,512);scene.add(flashlight,flashlight.target);
const fill=new THREE.PointLight(0x8da7bd,1.2,7);scene.add(fill);
const mats={
 wall:new THREE.MeshStandardMaterial({color:0x343b3e,roughness:.95}),
 floor:new THREE.MeshStandardMaterial({color:0x252c30,roughness:.9}),
 ceiling:new THREE.MeshStandardMaterial({color:0x171e23,roughness:1}),
 dark:new THREE.MeshStandardMaterial({color:0x10171b,roughness:.85}),
 steel:new THREE.MeshStandardMaterial({color:0x59636a,metalness:.72,roughness:.42}),
 rust:new THREE.MeshStandardMaterial({color:0x633a2c,metalness:.35,roughness:.8}),
 red:new THREE.MeshStandardMaterial({color:0x9e302b,emissive:0x6d100b,emissiveIntensity:1.4}),
 green:new THREE.MeshStandardMaterial({color:0x42a978,emissive:0x125c34,emissiveIntensity:1.5}),
 yellow:new THREE.MeshStandardMaterial({color:0xd0a14b,emissive:0x6d3c0b,emissiveIntensity:.6})
};
function box(x,y,z,w,h,d,material,shadow=true){const m=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),material);m.position.set(x,y,z);m.castShadow=shadow;m.receiveShadow=true;scene.add(m);return m}
function point(x,y,z,color,intensity=1,dist=9){const l=new THREE.PointLight(color,intensity,dist);l.position.set(x,y,z);scene.add(l);return l}
function label(text,x,y,z,rot=0){const c=document.createElement('canvas');c.width=512;c.height=128;const ctx=c.getContext('2d');ctx.fillStyle='#172027';ctx.fillRect(0,0,512,128);ctx.fillStyle='#c4d0d4';ctx.font='bold 43px Arial';ctx.fillText(text,22,82);const tex=new THREE.CanvasTexture(c);const m=new THREE.Mesh(new THREE.PlaneGeometry(2.3,.58),new THREE.MeshBasicMaterial({map:tex}));m.position.set(x,y,z);m.rotation.y=rot;scene.add(m)}
// Modular underground facility: central spine, connected laboratories and service rooms.
box(0,-.22,0,12,.42,58,mats.floor);box(0,3.35,0,12,.35,58,mats.ceiling);
box(-6,1.55,0,.35,3.2,58,mats.wall);box(6,1.55,0,.35,3.2,58,mats.wall);
for(let z=-27;z<=27;z+=4){box(0,3.12,z,11.8,.08,.12,mats.steel,false);box(-5.72,1.5,z,.16,3,.16,mats.steel);box(5.72,1.5,z,.16,3,.16,mats.steel)}
// side rooms with door gaps and inner walls
function room(side,z,title){const x=side*10.2;box(x,1.5,z,8.1,.25,9,mats.floor);box(x,3,z,8.1,.25,9,mats.ceiling);box(x-side*4,1.5,z,.25,3,9,mats.wall);box(x,1.5,z-4.5,8,.25,.25,mats.wall);box(x,1.5,z+4.5,8,.25,.25,mats.wall);box(x+side*4,1.5,z,.25,3,9,mats.wall);box(side*6.15,1.5,z-4.5, .3,3,.25,mats.wall);box(side*6.15,1.5,z+4.5,.3,3,.25,mats.wall);label(title,x,2.55,z-4.35,side===1?0:Math.PI)}
room(-1,-17,'АРХИВ 02');room(1,-7,'ЛАБОРАТОРИЯ');room(-1,6,'МЕДБЛОК');room(1,18,'ТЕХНИЧЕСКИЙ СЕКТОР');
label('СЕКТОР B',0,2.55,24);label('ВЫХОД →',0,2.55,-27);
for(const z of [-23,-11,1,13,25]){box(-5.55,1.3,z,.22,2.6,.22,mats.steel);box(5.55,1.3,z,.22,2.6,.22,mats.steel);box(0,2.99,z,1.5,.07,.42,mats.steel,false);const l=point(0,2.7,z,0x8db7d3,.85,10);l.userData.flicker=true}
// Ceiling pipes, vents, wall panels and warning lamps
for(let z=-25;z<=25;z+=5){box(-2.3,3.08,z,.12,.12,3.8,mats.steel,false);box(2.3,3.08,z,.12,.12,3.8,mats.steel,false);box(-5.77,2.4,z,.08,.08,1.8,mats.rust,false);box(5.77,2.4,z,.08,.08,1.8,mats.rust,false)}
for(const [x,z] of [[-4,-17],[13,-7],[-13,6],[13,18]]){box(x,.65,z,2.2,1.25,1.2,mats.dark);box(x,.3,z,.3,.12,1.25,mats.steel);box(x,1.31,z,.6,.08,.25,mats.red,false);point(x,1.6,z,0xb52d25,.45,3)}
// Security desk and racks in the rooms
for(const [x,z] of [[-9,-17],[10,-7],[-10,6],[10,18]]){for(let i=0;i<3;i++){box(x+(i-1)*.9,1.05,z+1.6,.65,2.1,.12,mats.steel);for(let j=0;j<3;j++)box(x+(i-1)*.9,.5+j*.62,z+1.48,.5,.035,.25,mats.rust,false)}}
// exit bulkhead
box(0,1.55,-28.25,4.1,3.1,.4,mats.steel);const exitPanel=box(0,2.55,-27.98,1.1,.15,.08,mats.red,false);point(0,2.6,-27.4,0xa82b25,.8,5);
const player={x:0,z:24,yaw:0,pitch:0};camera.position.set(0,1.65,24);
let started=false,ended=false,flashOn=true,battery=100,fuses=0,power=false,enemyAwake=false,near=null,noticeTime=0,stepClock=0,enemyPhase=0;
const pickups=[];
function fuse(x,z){const g=new THREE.Group();const b=new THREE.Mesh(new THREE.BoxGeometry(.48,.25,.2),mats.yellow);b.rotation.z=-.18;g.add(b);const p=new THREE.PointLight(0xffb64e,1,3);p.position.y=.45;g.add(p);g.position.set(x,.68,z);scene.add(g);pickups.push({kind:'fuse',mesh:g,used:false})}
fuse(-10,-17);fuse(10,-7);fuse(-10,6);
const gen=box(10,.95,18,1.5,1.9,1.1,mats.steel);const genLight=point(10,2,18,0xc53c30,.7,5);pickups.push({kind:'generator',mesh:gen,used:false});
const monster=new THREE.Group();const creatureMat=new THREE.MeshStandardMaterial({color:0x090c0e,roughness:.4});const torso=new THREE.Mesh(new THREE.CapsuleGeometry(.39,.95,5,8),creatureMat);torso.position.y=1.2;monster.add(torso);const head=new THREE.Mesh(new THREE.SphereGeometry(.34,12,10),creatureMat);head.position.y=2;monster.add(head);for(const s of [-1,1]){const eye=new THREE.Mesh(new THREE.SphereGeometry(.052,8,8),new THREE.MeshBasicMaterial({color:0xff332a}));eye.position.set(s*.13,2.04,-.29);monster.add(eye);const arm=new THREE.Mesh(new THREE.CapsuleGeometry(.12,.9,3,6),creatureMat);arm.position.set(s*.48,1.1,.05);arm.rotation.z=s*.22;monster.add(arm)}monster.position.set(-10,0,-17);scene.add(monster);monster.visible=false;
const keys={};addEventListener('keydown',e=>{keys[e.key.toLowerCase()]=true;if(e.key.toLowerCase()==='e')interact()});addEventListener('keyup',e=>keys[e.key.toLowerCase()]=false);
let joyId=null,jx=0,jy=0;const joy=$('#joystick'),stick=$('#stick');joy.addEventListener('pointerdown',e=>{joyId=e.pointerId;joy.setPointerCapture(joyId);joyMove(e)});joy.addEventListener('pointermove',e=>{if(e.pointerId===joyId)joyMove(e)});function joyMove(e){const r=joy.getBoundingClientRect(),dx=e.clientX-r.left-r.width/2,dy=e.clientY-r.top-r.height/2,d=Math.hypot(dx,dy),k=Math.min(1,49/(d||1));jx=dx*k/49;jy=dy*k/49;stick.style.transform=`translate(${jx*38}px,${jy*38}px)`}function joyEnd(e){if(e.pointerId===joyId){joyId=null;jx=jy=0;stick.style.transform=''}}joy.addEventListener('pointerup',joyEnd);joy.addEventListener('pointercancel',joyEnd);
let lookId=null,lx=0,ly=0;renderer.domElement.addEventListener('pointerdown',e=>{if(matchMedia('(pointer:coarse)').matches&&e.clientX<innerWidth*.4)return;lookId=e.pointerId;lx=e.clientX;ly=e.clientY;renderer.domElement.setPointerCapture(lookId)});renderer.domElement.addEventListener('pointermove',e=>{if(e.pointerId!==lookId||!started)return;const dx=e.clientX-lx,dy=e.clientY-ly;lx=e.clientX;ly=e.clientY;player.yaw-=dx*.004;player.pitch=THREE.MathUtils.clamp(player.pitch-dy*.003,-1.18,1.18)});renderer.domElement.addEventListener('pointerup',()=>lookId=null);
function say(t){$('#message').textContent=t;$('#message').classList.remove('hidden');noticeTime=2.5}
$('#start').onclick=()=>{$('#intro').classList.add('hidden');started=true;flashOn=true;flashlight.intensity=42;say('СВЯЗЬ ПОТЕРЯНА. ИЩИТЕ ПРЕДОХРАНИТЕЛИ.')};
$('#restart').onclick=()=>location.reload();
$('#flashlight').onclick=()=>{flashOn=!flashOn;flashlight.intensity=flashOn?42:0;$('#flashlight').innerHTML='ФОНАРЬ <b>'+(flashOn?'ВКЛ':'ВЫКЛ')+'</b>'};
$('#interact').onclick=interact;
function end(success){ended=true;started=false;$('#endTitle').textContent=success?'ЭВАКУАЦИЯ УСПЕШНА':'ОБЪЕКТ ВАС НАШЁЛ';$('#endText').textContent=success?'Вы покинули комплекс. На внешнем мониторе появляется новая отметка движения внутри сектора.':'Сигнал аварийного маяка погас. В журнале смены осталась только одна строка: «Не открывать сектор B». ';$('#end').classList.remove('hidden')}
function interact(){if(!started||!near)return;if(near.kind==='fuse'&&!near.used){near.used=true;scene.remove(near.mesh);fuses++;$('#objective').textContent='ПРЕДОХРАНИТЕЛИ '+fuses+'/3';say('ПРЕДОХРАНИТЕЛЬ ДОБАВЛЕН В ИНВЕНТАРЬ')}else if(near.kind==='generator'&&!power){if(fuses<3){say('НЕ ХВАТАЕТ ПРЕДОХРАНИТЕЛЕЙ: '+fuses+'/3');return}power=true;enemyAwake=true;monster.visible=true;monster.position.set(-10,0,-17);exitPanel.material=mats.green;genLight.color.setHex(0x36c878);$('#objective').textContent='ПИТАНИЕ ВОССТАНОВЛЕНО · К ВЫХОДУ';say('ГЕНЕРАТОР ЗАПУЩЕН. ДВИЖЕНИЕ В АРХИВЕ. БЕГИТЕ!')}else if(near.kind==='exit'){if(!power){say('ДВЕРЬ ЗАБЛОКИРОВАНА. НУЖНО ПИТАНИЕ.');return}end(true)}}
function inRoom(x,z){return Math.abs(x)>6.3&&Math.abs(x)<14.2&&z>-22&&z<23}
function update(dt,t){if(!started)return;
let f=(keys.w||keys.arrowup?-1:0)+(keys.s||keys.arrowdown?1:0)-jy,r=(keys.d||keys.arrowright?1:0)-(keys.a||keys.arrowleft?1:0)+jx;const sprint=keys.shift?1.65:1,mag=Math.hypot(f,r)||1,speed=3.1*sprint;let nx=player.x+(Math.sin(player.yaw)*f+Math.cos(player.yaw)*r)/mag*speed*dt,nz=player.z+(Math.cos(player.yaw)*f-Math.sin(player.yaw)*r)/mag*speed*dt;
// keep movement inside connected halls and rooms
nx=THREE.MathUtils.clamp(nx,-13.6,13.6);nz=THREE.MathUtils.clamp(nz,-27.2,27);
if(Math.abs(nx)>6.0&&!inRoom(nx,nz))nx=player.x;if(Math.abs(nx)>6.0&&Math.abs(player.x)<=6.0&&Math.abs(nz)>22)nx=player.x;
player.x=nx;player.z=nz;camera.position.set(player.x,1.65,player.z);camera.rotation.order='YXZ';camera.rotation.y=player.yaw;camera.rotation.x=player.pitch;
flashlight.position.copy(camera.position);flashlight.position.y+=.1;const dir=new THREE.Vector3(0,0,-1).applyEuler(camera.rotation);flashlight.target.position.copy(camera.position).add(dir.multiplyScalar(8));fill.position.set(player.x,1.4,player.z);
battery=Math.max(0,battery-dt*(flashOn?.16:.018));if(battery<=0&&flashOn){flashOn=false;flashlight.intensity=0;say('БАТАРЕЯ РАЗРЯЖЕНА')}$('#battery').textContent='ФОНАРЬ '+Math.ceil(battery)+'%';
near=null;let best=2.05;for(const o of pickups){if(o.used)continue;const d=Math.hypot(o.mesh.position.x-player.x,o.mesh.position.z-player.z);if(d<best){best=d;near=o}}
if(Math.hypot(player.x,player.z+28)<2.5)near={kind:'exit'};$('#interact').classList.toggle('hidden',!near);
if(enemyAwake){const dx=player.x-monster.position.x,dz=player.z-monster.position.z,d=Math.hypot(dx,dz);const sp=1.45+(sprint?0.05:0);if(d>1.15){monster.position.x+=dx/d*sp*dt;monster.position.z+=dz/d*sp*dt}monster.lookAt(player.x,0,player.z);if(d<1.35)end(false)}
stepClock+=dt*(sprint?1.5:1);if(stepClock>1.8){stepClock=0;if(Math.random()<.22)point(player.x,1,player.z,0x9bb7c8,.18,2)}
scene.traverse(o=>{if(o.isPointLight&&o.userData.flicker){o.intensity=.55+Math.sin(t*.003+o.position.z)*.18+(Math.random()<.008?-.45:0)}});
if(noticeTime>0){noticeTime-=dt;if(noticeTime<=0)$('#message').classList.add('hidden')}
}
let last=performance.now();function loop(now){requestAnimationFrame(loop);const dt=Math.min((now-last)/1000,.045);last=now;update(dt,now);renderer.render(scene,camera)}requestAnimationFrame(loop);
addEventListener('resize',()=>{camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix();renderer.setSize(innerWidth,innerHeight)});
