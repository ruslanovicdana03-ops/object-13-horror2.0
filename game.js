import * as THREE from 'https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.js';
const $=s=>document.querySelector(s),scene=new THREE.Scene();scene.background=new THREE.Color(0x71838a);scene.fog=new THREE.Fog(0x71838a,65,230);
const camera=new THREE.PerspectiveCamera(76,innerWidth/innerHeight,.1,220);camera.position.set(0,2.05,0.1);
const renderer=new THREE.WebGLRenderer({antialias:true,powerPreference:'high-performance'});renderer.setPixelRatio(Math.min(devicePixelRatio,2));renderer.setSize(innerWidth,innerHeight);renderer.shadowMap.enabled=true;renderer.shadowMap.type=THREE.PCFSoftShadowMap;renderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.toneMappingExposure=1.55;$('#game').appendChild(renderer.domElement);
scene.add(new THREE.HemisphereLight(0xd9efff,0x59636a,2.0));const cabLight=new THREE.PointLight(0xe4f6ff,3.0,18);cabLight.position.set(0,3,2);scene.add(cabLight);
const mat=(c,r=.7,m=0)=>new THREE.MeshStandardMaterial({color:c,roughness:r,metalness:m});
const M={white:mat(0xf0f3ef,.32),blue:mat(0x087b9b,.3,.22),dark:mat(0x53636a,.82),rubber:mat(0x20282b),metal:mat(0xaab9bd,.24,.78),glass:new THREE.MeshStandardMaterial({color:0x4c7889,metalness:.28,roughness:.16}),seat:mat(0x17627b,.48),floor:mat(0x707a7d,.82),wall:mat(0xd9ddda,.88),yellow:mat(0xe2b74e),red:mat(0xc83f34),green:mat(0x38c78b)};
function cube(parent,x,y,z,w,h,d,material){const o=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),material);o.position.set(x,y,z);o.castShadow=true;o.receiveShadow=true;parent.add(o);return o}
function light(x,y,z,color,intensity,dist){const l=new THREE.PointLight(color,intensity,dist);l.position.set(x,y,z);scene.add(l);return l}
// Driver cab around the camera
cube(scene,-2.8,1.5,1.2,.12,3.1,5,M.dark);cube(scene,2.8,1.5,1.2,.12,3.1,5,M.dark);cube(scene,0,3,1.2,5.7,.12,5,M.dark);cube(scene,0,.25,1.2,5.7,.2,5,M.floor);
cube(scene,0,2.05,-2.15,5.5,1.55,.16,M.dark);cube(scene,0,1.93,-2.04,5.1,1.15,.04,M.glass);
cube(scene,-2.65,1.8,-.3,.12,2.5,2.8,M.blue);cube(scene,2.65,1.8,-.3,.12,2.5,2.8,M.blue);
cube(scene,0,.85,2.7,5.3,.85,.25,M.dark);cube(scene,0,1.3,2.54,5.1,.08,.22,M.metal);
for(let x=-2.3;x<=2.31;x+=.46){cube(scene,x,2.78,1.5,.035,.035,3.1,M.metal)}
for(let x of [-2.2,2.2]){cube(scene,x,2.55,-1.7,.35,.04,.4,M.metal);light(x,2.5,-1.5,0xb9e9ff,.7,4)}
// Driver console, analog controls and illuminated gauges
cube(scene,0,.83,.25,4.9,.25,1.15,M.dark);cube(scene,0,1.02,-.05,4.5,.12,.75,M.blue);
for(let x=-1.8;x<=1.81;x+=.6){const g=new THREE.Mesh(new THREE.CylinderGeometry(.17,.17,.06,24),M.metal);g.rotation.x=Math.PI/2;g.position.set(x,1.14,-.15);scene.add(g);const n=cube(scene,x,1.24,-.12,.025,.18,.035,M.yellow);n.rotation.z=(x%1)*.4}
const display=cube(scene,0,1.48,-.4,1.4,.48,.08,new THREE.MeshStandardMaterial({color:0x17434b,emissive:0x0b5663,emissiveIntensity:1.1,roughness:.2}));light(0,1.5,-.3,0x42c9df,.55,3);
// Passenger saloon behind the cab, doors, seats and handrails
cube(scene,0,1.7,5.2,5.4,2.9,.2,M.wall);cube(scene,0,.22,5.2,5.4,.18,.2,M.floor);
for(let side of [-1,1]){cube(scene,side*2.62,1.65,6.7,.13,2.8,3.1,M.wall);for(let z=5.7;z<8.2;z+=1.2){cube(scene,side*2.25,.72,z,.65,.8,.65,M.seat);cube(scene,side*2.25,1.13,z,.65,.12,.65,M.blue)}}
for(let z=5.7;z<8.7;z+=1.2){cube(scene,-1.65,1.55,z,.05,1.2,.05,M.metal);cube(scene,1.65,1.55,z,.05,1.2,.05,M.metal)}
for(let x=-2.1;x<=2.11;x+=.7)cube(scene,x,2.83,6.5,.035,.035,3.2,M.yellow);
// Track tunnel and repeating tunnel lamps. Scenery is recycled as train moves.
const daylight=new THREE.DirectionalLight(0xfff3dc,2.2);daylight.position.set(-7,12,5);daylight.castShadow=true;daylight.shadow.mapSize.set(1024,1024);scene.add(daylight);const world=new THREE.Group();scene.add(world);const segmentLength=24,segments=[];
for(let i=0;i<12;i++){const g=new THREE.Group();g.position.z=-i*segmentLength-8;world.add(g);cube(g,-5.8,2,0,.35,4.2,segmentLength,M.dark);cube(g,5.8,2,0,.35,4.2,segmentLength,M.dark);cube(g,0,4.1,0,11.5,.35,segmentLength,M.dark);cube(g,0,-.15,0,11.5,.35,segmentLength,M.floor);cube(g,-.85,-.02,0,.12,.2,segmentLength,M.metal);cube(g,.85,-.02,0,.12,.2,segmentLength,M.metal);for(let z=-9;z<=9;z+=3){cube(g,0,-.22,z,2.4,.12,.18,M.metal);cube(g,0,3.88,z,1.2,.08,.25,M.metal)}for(let z=-9;z<=9;z+=8){cube(g,0,3.65,z,.45,.1,1.1,M.white);light(0,3.45,z,2.5,2.1,19)}segments.push(g)}
// station platform model placed ahead; it approaches with the tunnel
const stationGroup=new THREE.Group();scene.add(stationGroup);stationGroup.position.set(0,0,-520);
cube(stationGroup,-4.1,.15,0,3.2,.3,48,M.floor);cube(stationGroup,-4.1,.38,0,3.25,.15,48,M.yellow);cube(stationGroup,-4.1,2.5,-23,3.1,4, .35,M.dark);
for(let z=-19;z<22;z+=5){cube(stationGroup,-4.1,1.9,z,2.6,.08,.08,M.metal);cube(stationGroup,-4.1,3.7,z,.1,.1,.1,M.white);light(-4,3.3,z,0xffe9c2,1.5,12)}
// train progress and controls
const stations=['ХОЛОДНАЯ ГОРА','ВОКЗАЛЬНАЯ','ЦЕНТРАЛЬНЫЙ РЫНОК','МАЙДАН КОНСТИТУЦИИ','АРХИТЕКТОРА БЕКЕТОВА','ЗАЩИТНИКОВ УКРАИНЫ'];let stationIndex=0,meters=0,speed=0,power=0,brake=0,doors=false,lights=true,started=false,last=performance.now(),toastTimer=0;
const maxSpeed=72,stationGap=520;
function toast(t){$('#toast').textContent=t;$('#toast').classList.add('show');toastTimer=2.8}
function ui(){const v=Math.round(speed);$('#speed').textContent=v;$('#dialSpeed').textContent=v;$('#powerRead').textContent=Math.round(power*100)+'%';$('#brakeRead').textContent=Math.round(brake*100)+'%';$('#doorRead').textContent=doors?'ОТКРЫТЫ':'ЗАКРЫТЫ';$('#station').textContent='СТАНЦИЯ: '+stations[stationIndex];$('#nextStation').textContent='СЛЕДУЮЩАЯ: '+stations[(stationIndex+1)%stations.length];$('#distance').textContent='ДО СТАНЦИИ: '+Math.max(0,Math.round(-stationGroup.position.z))+' м';$('#status').textContent=doors?'ПОСАДКА ПАССАЖИРОВ':speed<1?'СОСТАВ ОСТАНОВЛЕН':'СОСТАВ В ДВИЖЕНИИ'}
function setPower(v){if(!started)return;power=THREE.MathUtils.clamp(v,0,1);if(power>0){brake=0;doors=false}}
function setBrake(v){if(!started)return;brake=THREE.MathUtils.clamp(v,0,1);if(brake>0)power=0}
$('#startBtn').onclick=()=>{$('#startScreen').style.display='none';started=true;toast('ПОЕЗД ГОТОВ. ОТКРОЙТЕ ДВЕРИ ДЛЯ ПОСАДКИ');doors=true;ui()};
$('#doorBtn').onclick=()=>{if(speed>1){toast('НЕЛЬЗЯ ОТКРЫТЬ ДВЕРИ НА ХОДУ');return}doors=!doors;toast(doors?'ДВЕРИ ОТКРЫТЫ':'ДВЕРИ ЗАКРЫТЫ');ui()};
$('#hornBtn').onclick=()=>{if(started)toast('СИГНАЛ МАШИНИСТА')};
$('#lightBtn').onclick=()=>{lights=!lights;cabLight.intensity=lights?2.1:.35;toast(lights?'ОСВЕЩЕНИЕ ВКЛЮЧЕНО':'ОСВЕЩЕНИЕ ПРИГЛУШЕНО')};
const hold=(id,fn)=>{const b=$(id);let active=false;b.addEventListener('pointerdown',e=>{e.preventDefault();active=true;b.setPointerCapture(e.pointerId);fn(true)});const stop=()=>{if(active){active=false;fn(false)}};b.addEventListener('pointerup',stop);b.addEventListener('pointercancel',stop);b.addEventListener('lostpointercapture',stop)};
hold('#throttleBtn',v=>setPower(v?1:0));hold('#brakeBtn',v=>setBrake(v?1:0));
addEventListener('keydown',e=>{if(e.repeat)return;if(e.key==='ArrowUp'||e.key.toLowerCase()==='w')setPower(1);if(e.key==='ArrowDown'||e.key.toLowerCase()==='s')setBrake(1);if(e.key.toLowerCase()==='e')$('#doorBtn').click()});
addEventListener('keyup',e=>{if(e.key==='ArrowUp'||e.key.toLowerCase()==='w')setPower(0);if(e.key==='ArrowDown'||e.key.toLowerCase()==='s')setBrake(0)});
function update(dt){if(!started)return;const accel=power*2.25-brake*5.8-(speed>0?.12:0);speed=THREE.MathUtils.clamp(speed+accel*dt,0,maxSpeed);if(speed<.15)speed=0;meters+=speed/3.6*dt;const move=speed/3.6*dt;for(const g of segments){g.position.z+=move;if(g.position.z>segmentLength)g.position.z-=segmentLength*12}stationGroup.position.z+=move;
if(-stationGroup.position.z<125&&stationGroup.position.z<0&&speed>42)$('#status').textContent='ВНИМАНИЕ: СНИЗЬТЕ СКОРОСТЬ ПЕРЕД СТАНЦИЕЙ';
if(stationGroup.position.z>-8&&stationGroup.position.z<12&&speed<2&&!doors){speed=0;doors=true;toast('СТАНЦИЯ. ДВЕРИ ОТКРЫТЫ. ПОСАДКА');}
if(stationGroup.position.z>16){stationGroup.position.z-=stationGap;stationIndex=(stationIndex+1)%stations.length;meters=0;doors=false;toast('СЛЕДУЮЩАЯ СТАНЦИЯ: '+stations[(stationIndex+1)%stations.length]);}
if(toastTimer>0){toastTimer-=dt;if(toastTimer<=0)$('#toast').classList.remove('show')}ui()}
function loop(now){requestAnimationFrame(loop);const dt=Math.min((now-last)/1000,.05);last=now;update(dt);renderer.render(scene,camera)}requestAnimationFrame(loop);
addEventListener('resize',()=>{camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix();renderer.setSize(innerWidth,innerHeight)});
