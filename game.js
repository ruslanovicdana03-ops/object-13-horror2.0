import * as THREE from 'https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.js';

const root=document.querySelector('#game');
const scene=new THREE.Scene();scene.background=new THREE.Color(0x070b10);scene.fog=new THREE.FogExp2(0x070b10,.045);
const camera=new THREE.PerspectiveCamera(72,innerWidth/innerHeight,.1,90);camera.position.set(0,1.65,7);
const renderer=new THREE.WebGLRenderer({antialias:true});renderer.setPixelRatio(Math.min(devicePixelRatio,1.7));renderer.setSize(innerWidth,innerHeight);renderer.shadowMap.enabled=true;renderer.shadowMap.type=THREE.PCFSoftShadowMap;root.appendChild(renderer.domElement);
scene.add(new THREE.HemisphereLight(0x9aafc2,0x10151a,1.15));
const lamp=new THREE.PointLight(0xb9d7ff,2.2,12);lamp.position.set(0,2.5,0);scene.add(lamp);
const player={x:0,z:7,yaw:0,pitch:0};let started=false,won=false,dead=false,flash=true,battery=100,fuses=0,generator=false,last=performance.now(),near=null,messageTimer=0;
const mat=(c,r=.8,m=0)=>new THREE.MeshStandardMaterial({color:c,roughness:r,metalness:m});
const concrete=mat(0x303940),floorMat=mat(0x20282d),dark=mat(0x10171c),metal=mat(0x59636a,.45,.75),red=mat(0x792c2b),yellow=mat(0xc79b48);
function cube(x,y,z,sx,sy,sz,material,cast=true){const o=new THREE.Mesh(new THREE.BoxGeometry(sx,sy,sz),material);o.position.set(x,y,z);o.castShadow=cast;o.receiveShadow=true;scene.add(o);return o}
cube(0,-.18,0,12,.35,42,floorMat);cube(0,3.2,0,12,.3,42,dark);cube(-6,1.5,0,.35,3,42,concrete);cube(6,1.5,0,.35,3,42,concrete);
for(let z=-19;z<=19;z+=4){cube(0,2.98,z,12,.08,.08,metal,false);cube(-5.72,1.5,z,.15,3,.15,metal);cube(5.72,1.5,z,.15,3,.15,metal);const light=new THREE.PointLight(0x8eb8d6,.55,7);light.position.set(0,2.72,z);scene.add(light);cube(0,2.91,z,1.2,.06,.38,mat(0x8398a5),false)}
// Side rooms and recognizable industrial props
for(const z of [-12,-3,6,15]){cube(-3.9,1,z,3.4,2.1,.18,concrete);cube(3.9,1,z,3.4,2.1,.18,concrete);cube(-4.7,.8,z+1,1.1,1.6,.9,dark);cube(4.7,.7,z-1,.8,1.4,.8,metal)}
// Locked exit at far end
cube(0,1.5,-20.7,3.4,3,.35,metal);const exitLamp=cube(0,2.55,-20.45,1.3,.12,.08,red,false);
const objects=[];
function pickup(x,z){const g=new THREE.Group();const body=new THREE.Mesh(new THREE.BoxGeometry(.42,.28,.18),yellow);g.add(body);const glow=new THREE.PointLight(0xffbd57,.7,3);glow.position.set(0,.3,.2);g.add(glow);g.position.set(x,.65,z);scene.add(g);objects.push({type:'fuse',mesh:g,taken:false});}
pickup(-3.5,-10);pickup(3.5,2);pickup(-3.5,13);
const gen=cube(4.3,.85,-16,1.3,1.7,1.1,metal);objects.push({type:'generator',mesh:gen,used:false});
const exit={type:'exit',mesh:exitLamp};
const monster=new THREE.Group();const body=new THREE.Mesh(new THREE.CapsuleGeometry(.42,1.25,4,8),mat(0x08090b));body.position.y=1.1;monster.add(body);const eyeMat=new THREE.MeshBasicMaterial({color:0xd83a32});for(const x of [-.16,.16]){const eye=new THREE.Mesh(new THREE.SphereGeometry(.055,8,8),eyeMat);eye.position.set(x,1.55,-.35);monster.add(eye)}monster.position.set(0,0,-14);scene.add(monster);let monsterActive=false,monsterSpeed=1.05;
const keys={};addEventListener('keydown',e=>{keys[e.key.toLowerCase()]=true;if(e.key.toLowerCase()==='e')interact()});addEventListener('keyup',e=>keys[e.key.toLowerCase()]=false);
const joy=document.querySelector('#joystick'),stick=document.querySelector('#stick');let joyId=null,jx=0,jy=0;joy.addEventListener('pointerdown',e=>{joyId=e.pointerId;joy.setPointerCapture(joyId);moveJoy(e)});joy.addEventListener('pointermove',e=>{if(e.pointerId===joyId)moveJoy(e)});function moveJoy(e){const r=joy.getBoundingClientRect(),dx=e.clientX-(r.left+r.width/2),dy=e.clientY-(r.top+r.height/2),d=Math.hypot(dx,dy),k=Math.min(1,48/(d||1));jx=dx*k/48;jy=dy*k/48;stick.style.transform=`translate(${jx*35}px,${jy*35}px)`}function endJoy(e){if(e.pointerId===joyId){joyId=null;jx=jy=0;stick.style.transform=''}}joy.addEventListener('pointerup',endJoy);joy.addEventListener('pointercancel',endJoy);
let lookId=null,lx=0,ly=0;renderer.domElement.addEventListener('pointerdown',e=>{if(e.clientX<innerWidth*.38&&matchMedia('(pointer:coarse)').matches)return;lookId=e.pointerId;lx=e.clientX;ly=e.clientY;renderer.domElement.setPointerCapture(lookId)});renderer.domElement.addEventListener('pointermove',e=>{if(e.pointerId!==lookId||!started)return;const dx=e.clientX-lx,dy=e.clientY-ly;lx=e.clientX;ly=e.clientY;player.yaw-=dx*.004;player.pitch=Math.max(-1.1,Math.min(1.1,player.pitch-dy*.0035));});renderer.domElement.addEventListener('pointerup',()=>lookId=null);
document.querySelector('#start').onclick=()=>{document.querySelector('#intro').classList.add('hidden');started=true;flash=true;lamp.intensity=2.4;document.querySelector('#hint').textContent='НАЙДИТЕ ТРИ ПРЕДОХРАНИТЕЛЯ';};
document.querySelector('#restart').onclick=()=>location.reload();
document.querySelector('#flashlight').onclick=()=>{flash=!flash;lamp.intensity=flash?2.4:0;document.querySelector('#flashlight').innerHTML='ФОНАРЬ <b>'+(flash?'ВКЛ':'ВЫКЛ')+'</b>'};
document.querySelector('#interact').onclick=interact;
function say(t){const el=document.querySelector('#message');el.textContent=t;el.classList.remove('hidden');messageTimer=2.2}
function finish(success){won=true;started=false;document.querySelector('#endTitle').textContent=success?'ВЫХОД НАЙДЕН':'СМЕНА ПРЕРВАНА';document.querySelector('#endText').textContent=success?'Вы выбрались из комплекса. Но в журнале появилась новая запись: «Оно всё ещё внутри».':'Связь потеряна. Объект 13 продолжает работу.';document.querySelector('#end').classList.remove('hidden')}
function interact(){if(!started||!near)return;if(near.type==='fuse'&&!near.taken){near.taken=true;scene.remove(near.mesh);fuses++;say('ПРЕДОХРАНИТЕЛЬ ПОЛУЧЕН');document.querySelector('#objective').textContent='ПРЕДОХРАНИТЕЛИ: '+fuses+'/3'}else if(near.type==='generator'&&!generator){if(fuses<3){say('НУЖНЫ ВСЕ ТРИ ПРЕДОХРАНИТЕЛЯ');return}generator=true;exitLamp.material=mat(0x35bd70);monsterActive=true;say('ГЕНЕРАТОР ЗАПУЩЕН. БЕГИТЕ К ВЫХОДУ');document.querySelector('#objective').textContent='ГЕНЕРАТОР ВКЛЮЧЁН: НАЙДИТЕ ВЫХОД'}else if(near.type==='exit'){if(!generator){say('ДВЕРЬ ОБЕСТОЧЕНА');return}finish(true)}}
function update(dt){if(!started)return;const forward=(keys.w||keys.arrowup?-1:0)+(keys.s||keys.arrowdown?1:0)-jy,right=(keys.d||keys.arrowright?1:0)-(keys.a||keys.arrowleft?1:0)+jx;const len=Math.hypot(forward,right)||1,speed=3.15;player.x+=((Math.sin(player.yaw)*forward+Math.cos(player.yaw)*right)/len)*speed*dt;player.z+=((Math.cos(player.yaw)*forward-Math.sin(player.yaw)*right)/len)*speed*dt;player.x=Math.max(-5.2,Math.min(5.2,player.x));player.z=Math.max(-19.5,Math.min(19.5,player.z));camera.position.set(player.x,1.65,player.z);camera.rotation.order='YXZ';camera.rotation.y=player.yaw;camera.rotation.x=player.pitch;lamp.position.copy(camera.position);lamp.position.y+=.15;lamp.position.x+=Math.sin(player.yaw)*.35;lamp.position.z+=Math.cos(player.yaw)*.35;
battery=Math.max(0,battery-dt*(flash?.24:.045));if(battery<=0&&flash){flash=false;lamp.intensity=0;say('БАТАРЕЯ ФОНАРЯ РАЗРЯЖЕНА')}document.querySelector('#battery').textContent='БАТАРЕЯ '+Math.ceil(battery)+'%';
near=null;let best=1.65;for(const o of objects){if(o.taken||o.used)continue;const d=Math.hypot(o.mesh.position.x-player.x,o.mesh.position.z-player.z);if(d<best){best=d;near=o}}if(Math.hypot(player.x,player.z+20)<2.1){near=exit}document.querySelector('#interact').classList.toggle('hidden',!near);
if(monsterActive){const dx=player.x-monster.position.x,dz=player.z-monster.position.z,d=Math.hypot(dx,dz);if(d>1.1){monster.position.x+=dx/d*monsterSpeed*dt;monster.position.z+=dz/d*monsterSpeed*dt}monster.lookAt(player.x,0,player.z);if(d<1.25)finish(false)}
if(messageTimer>0){messageTimer-=dt;if(messageTimer<=0)document.querySelector('#message').classList.add('hidden')}}
function loop(now){requestAnimationFrame(loop);const dt=Math.min((now-last)/1000,.04);last=now;update(dt);renderer.render(scene,camera)}requestAnimationFrame(loop);
addEventListener('resize',()=>{camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix();renderer.setSize(innerWidth,innerHeight)});
