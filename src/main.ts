import * as THREE from 'three';
import './style.css';

const canvas = document.querySelector<HTMLCanvasElement>('#game')!;
const loading = document.querySelector<HTMLElement>('#loading')!;
const hud = document.querySelector<HTMLElement>('#hud')!;
const modal = document.querySelector<HTMLElement>('#modal')!;
const moneyEl = document.querySelector<HTMLElement>('#money')!;
const toastEl = document.querySelector<HTMLElement>('#toast')!;
const missionTitle = document.querySelector<HTMLElement>('#mission-title')!;
const missionDescription = document.querySelector<HTMLElement>('#mission-description')!;
const progressEl = document.querySelector<HTMLElement>('#progress')!;
const nearbyEl = document.querySelector<HTMLElement>('#nearby')!;

const scene = new THREE.Scene();
scene.background = new THREE.Color(0x9bc5c7);
scene.fog = new THREE.Fog(0x9bc5c7, 34, 115);
const camera = new THREE.PerspectiveCamera(58, innerWidth / innerHeight, .1, 180);
const renderer = new THREE.WebGLRenderer({canvas, antialias: true, powerPreference:'high-performance'});
renderer.setPixelRatio(Math.min(devicePixelRatio, 1.6));
renderer.setSize(innerWidth, innerHeight);
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.15;

scene.add(new THREE.HemisphereLight(0xd8efff, 0x68543a, 2.0));
const sun = new THREE.DirectionalLight(0xffe0aa, 3.0); sun.position.set(-22,32,18); sun.castShadow=true; sun.shadow.mapSize.set(1024,1024); sun.shadow.camera.left=-35; sun.shadow.camera.right=35; sun.shadow.camera.top=35; sun.shadow.camera.bottom=-35; scene.add(sun);

const mat=(color:number,roughness=0.85)=>new THREE.MeshStandardMaterial({color,roughness});
const materials={road:mat(0x555a53),sidewalk:mat(0xc9b994),wallA:mat(0xc77c50),wallB:mat(0xd7b77e),wallC:mat(0x9baf9a),roof:mat(0x704c3b),white:mat(0xe6e1d2),green:mat(0x3c6b4e),yellow:mat(0xe5bd45),blue:mat(0x477e8b),skin:mat(0x75452f),skin2:mat(0x9a6344),dark:mat(0x252a29),shirt:mat(0xe8dfc9),pants:mat(0x263b36),leaf:mat(0x39764b),trunk:mat(0x64442c),glass:new THREE.MeshStandardMaterial({color:0x79a6aa,roughness:.25,metalness:.1}),metal:mat(0x596267,.5)};
function box(w:number,h:number,d:number,material:THREE.Material,x:number,y:number,z:number,parent:THREE.Object3D=scene){const m=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),material);m.position.set(x,y,z);m.castShadow=true;m.receiveShadow=true;parent.add(m);return m;}
function cylinder(rt:number,rb:number,h:number,material:THREE.Material,x:number,y:number,z:number,parent:THREE.Object3D=scene){const m=new THREE.Mesh(new THREE.CylinderGeometry(rt,rb,h,10),material);m.position.set(x,y,z);m.castShadow=true;parent.add(m);return m;}

// Ground and connected neighborhood streets
box(150,.35,150,mat(0x8b9876),0,-.22,0);
box(13,.12,100,materials.road,0,-.02,0); box(100,.12,12,materials.road,0,-.01,7);
box(2,.16,100,materials.sidewalk,-7.5,.02,0);box(2,.16,100,materials.sidewalk,7.5,.02,0);box(100,.16,2,materials.sidewalk,0,.02,14);box(100,.16,2,materials.sidewalk,0,.02,0);
// road markings
for(let z=-42;z<48;z+=9)box(.16,.025,3,mat(0xe7dfbf),0,.06,z);
for(let x=-42;x<48;x+=9)box(3,.025,.16,mat(0xe7dfbf),x,.06,7);

const collisionBoxes:{minX:number;maxX:number;minZ:number;maxZ:number}[]=[];
function addCollider(x:number,z:number,w:number,d:number,padding=.45){collisionBoxes.push({minX:x-w/2-padding,maxX:x+w/2+padding,minZ:z-d/2-padding,maxZ:z+d/2+padding});}
function makeHouse(x:number,z:number,w:number,d:number,color:THREE.Material,store=false){addCollider(x,z,w,d);const g=new THREE.Group();g.position.set(x,0,z);scene.add(g);box(w,4.3,d,color,0,2.15,0,g);box(w+.3,.25,d+.3,materials.roof,0,4.35,0,g);box(w*.24,2.1,.12,materials.dark,-w*.22,1.2,d/2+.07,g);box(w*.2,1.2,.1,materials.glass,w*.22,2.1,d/2+.08,g);box(w*.2,.12,.14,materials.white,w*.22,1.48,d/2+.09,g);if(store){box(w*.75,.25,.6,materials.yellow,0,3.45,d/2+.28,g);box(w*.72,.08,.12,materials.dark,0,3.58,d/2+.6,g);}return g;}
makeHouse(-15,-12,9,8,materials.wallA,true);makeHouse(16,-13,10,9,materials.wallB);makeHouse(-18,12,10,9,materials.wallC);makeHouse(18,17,11,9,materials.wallA,true);makeHouse(-28,-2,8,10,materials.wallB);makeHouse(29,0,9,11,materials.wallC);
// shops / maquis with recognizable awnings
const maquis=makeHouse(0,-27,12,8,materials.wallC,true);maquis.position.x=0;
// Replace the solid building collider with wall sections that leave a real doorway.
collisionBoxes.pop();
addCollider(-4.45,-27,3.1,8,.12); addCollider(4.45,-27,3.1,8,.12);
addCollider(0,-30.85,5.8,.3,.12); addCollider(-3.1,-23.05,3.8,.28,.12); addCollider(3.1,-23.05,3.8,.28,.12);
box(12,.18,2,materials.green,0,2.8,-22.7);for(let i=0;i<4;i++){cylinder(.12,.12,.8,materials.dark,-4+i*2.6,1,-22.7);}
box(2,.8,1.3,materials.yellow,-5,.45,-20);box(2,.8,1.3,materials.yellow,0,.45,-20);box(2,.8,1.3,materials.yellow,5,.45,-20);
// street stalls, tables and chairs
for(let i=0;i<3;i++){const x=-11+i*4;box(2.1,.18,1.2,materials.yellow,x,.9,4);for(const dx of [-.8,.8])for(const dz of [-.4,.4])cylinder(.045,.045,.9,materials.dark,x+dx,.45,4+dz);box(2.2,.12,1.3,materials.green,x,1.65,4);}
// tropical trees
function tree(x:number,z:number){cylinder(.25,.38,3.2,materials.trunk,x,1.6,z);for(let i=0;i<7;i++){const leaf=new THREE.Mesh(new THREE.SphereGeometry(1.15,8,6),materials.leaf);leaf.scale.set(.75,.55,1);leaf.position.set(x+Math.cos(i)*.7,3.5+Math.sin(i*.7)*.4,z+Math.sin(i)*.7);leaf.castShadow=true;scene.add(leaf);}}
for(const [x,z] of [[-10,-20],[10,-18],[-24,20],[24,22],[-31,-25],[31,-24],[-9,26],[10,29]] as number[][])tree(x,z);

// Player: enhanced stylized 3D citizen, assembled from independent meshes.
// These are genuine 3D meshes (not a 2D illustration); GLB replacement hooks are documented in assets/README.md.
const player=new THREE.Group();scene.add(player);player.position.set(0,0,22);
const torso=new THREE.Group();torso.position.y=1.35;player.add(torso);
const skinMain=mat(0x75452f),skinLight=mat(0x986044),hairMat=mat(0x171513),shirtMain=mat(0xe9e4d8),pantsMain=mat(0x203a34),shoeMat=mat(0xeee9dc),detailDark=mat(0x272321),soleMat=mat(0xb8b4a9);
function ellipsoid(parent:THREE.Object3D,material:THREE.Material,x:number,y:number,z:number,sx:number,sy:number,sz:number){const m=new THREE.Mesh(new THREE.SphereGeometry(1,16,12),material);m.position.set(x,y,z);m.scale.set(sx,sy,sz);m.castShadow=true;m.receiveShadow=true;parent.add(m);return m;}
// Shirt body, collar, seams and hem
const body=new THREE.Mesh(new THREE.CapsuleGeometry(.37,.66,6,12),shirtMain);body.position.y=.25;body.castShadow=true;torso.add(body);
const collar=new THREE.Mesh(new THREE.TorusGeometry(.145,.045,8,18),detailDark);collar.position.set(0,.78,0);collar.rotation.x=Math.PI/2;torso.add(collar);
box(.018,.72,.012,mat(0xc7c2b8),0,.22,.365,torso);
// Neck and shaped head
cylinder(.115,.13,.22,skinMain,0,.88,0,torso);
ellipsoid(torso,skinMain,0,1.12,0,.285,.355,.265);
ellipsoid(torso,skinLight,-.29,1.13,0,.045,.075,.07);ellipsoid(torso,skinLight,.29,1.13,0,.045,.075,.07);
// Short textured afro / hair cap
ellipsoid(torso,hairMat,0,1.365,-.005,.292,.155,.275);
for(let i=0;i<9;i++){const a=i*Math.PI*2/9;ellipsoid(torso,hairMat,Math.cos(a)*.205,1.37,Math.sin(a)*.19,.075,.065,.075);}
// Face: eyes, brows, nose, mouth
const eyeWhite=mat(0xf0e9dc),iris=mat(0x211914),mouthMat=mat(0x3d201b);
for(const x of [-.105,.105]){ellipsoid(torso,eyeWhite,x,1.16,.235,.043,.027,.018);ellipsoid(torso,iris,x,1.16,.251,.016,.019,.009);ellipsoid(torso,detailDark,x,1.205,.238,.052,.012,.014);}
ellipsoid(torso,skinLight,0,1.105,.267,.038,.075,.045);ellipsoid(torso,mouthMat,0,1.015,.246,.065,.012,.012);
// Sleeves and arms with separate forearms/hands
const limbs:{mesh:THREE.Mesh;phase:number;side:number;kind:string}[]=[];
for(const side of [-1,1]){
  const sleeve=ellipsoid(torso,shirtMain,side*.39,.49,0,.155,.22,.16);sleeve.rotation.z=side*-.12;
  const upper=new THREE.Mesh(new THREE.CapsuleGeometry(.105,.34,5,10),skinMain);upper.position.set(side*.49,1.42,.015);upper.rotation.z=side*-.08;upper.castShadow=true;player.add(upper);limbs.push({mesh:upper,phase:0,side,kind:'arm'});
  const fore=new THREE.Mesh(new THREE.CapsuleGeometry(.095,.30,5,10),skinMain);fore.position.set(side*.51,1.02,.02);fore.castShadow=true;player.add(fore);limbs.push({mesh:fore,phase:0,side,kind:'forearm'});
  ellipsoid(player,skinLight,side*.51,.80,.04,.105,.115,.105);
  const leg=new THREE.Mesh(new THREE.CapsuleGeometry(.145,.59,5,10),pantsMain);leg.position.set(side*.205,.48,0);leg.castShadow=true;player.add(leg);limbs.push({mesh:leg,phase:0,side,kind:'leg'});
  box(.31,.14,.49,soleMat,side*.205,.105,.095,player);box(.30,.13,.47,shoeMat,side*.205,.18,.09,player);
}
// Small shirt pocket and belt detail
box(.16,.19,.025,mat(0xd5d0c5),.19,.42,.355,torso);
box(.77,.075,.39,detailDark,0,-.03,0,player);

// Independent secondary citizens with distinct skin tones, clothing and silhouettes.
function makeNpc(x:number,z:number,shirt:THREE.Material,skin:THREE.Material,variant=0){
 const g=new THREE.Group();g.position.set(x,0,z);scene.add(g);
 const torsoNpc=new THREE.Group();torsoNpc.position.y=1.35;g.add(torsoNpc);
 const top=new THREE.Mesh(new THREE.CapsuleGeometry(.32,.62,5,10),shirt);top.position.y=.18;top.castShadow=true;torsoNpc.add(top);
 cylinder(.105,.12,.2,skin,0,.65,0,torsoNpc);
 ellipsoid(torsoNpc,skin,0,.96,0,.255,.32,.24);
 const hmat=mat(variant===1?0x251b18:0x171513);ellipsoid(torsoNpc,hmat,0,1.205,0,.26,.14,.25);
 for(const side of [-1,1]){
  const arm=new THREE.Mesh(new THREE.CapsuleGeometry(.095,.48,4,8),skin);arm.position.set(side*.43,.05,0);arm.rotation.z=side*-.12;arm.castShadow=true;g.add(arm);
  const leg=new THREE.Mesh(new THREE.CapsuleGeometry(.13,.58,4,8),mat(variant===2?0x49382b:0x263a34));leg.position.set(side*.17,.48,0);leg.castShadow=true;g.add(leg);
  box(.26,.12,.4,shoeMat,side*.17,.12,.08,g);
 }
 if(variant===1){const scarf=ellipsoid(torsoNpc,mat(0xe0a33a),0,1.08,.18,.29,.09,.09);scarf.rotation.z=.08;}
 if(variant===2){box(.5,.12,.3,mat(0x2c3030),0,.5,.25,torsoNpc);}
 return g;
}
const npcs=[makeNpc(-4,-20,materials.yellow,materials.skin2,1),makeNpc(8,-23,materials.green,materials.skin,0),makeNpc(-12,7,materials.blue,materials.skin2,2),makeNpc(13,5,materials.white,materials.skin,0)];

// More recognizable maquis frontage: signboard, awning stripes, serving counter and stools.
function makeSign(text:string,x:number,y:number,z:number,width:number,color='#f4c24e'){
 const c=document.createElement('canvas');c.width=512;c.height=128;const ctx=c.getContext('2d')!;ctx.fillStyle='#17352d';ctx.fillRect(0,0,512,128);ctx.fillStyle=color;ctx.font='bold 58px Arial';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText(text,256,66);
 const tex=new THREE.CanvasTexture(c);tex.colorSpace=THREE.SRGBColorSpace;const panel=new THREE.Mesh(new THREE.PlaneGeometry(width,.85),new THREE.MeshStandardMaterial({map:tex,roughness:.8,side:THREE.DoubleSide}));panel.position.set(x,y,z);scene.add(panel);return panel;
}
makeSign('CHEZ AWA',0,3.55,-22.82,5.5);
for(let i=0;i<6;i++){const stripe=box(1.9,.12,.9,i%2?materials.white:materials.yellow,-5.3+i*2.12,2.95,-22.55);stripe.rotation.z=.02;}
// Serving counter and stools
box(5.8,1.05,.75,mat(0x9a603b),0,.55,-21.8);box(6,.12,.9,mat(0x4b3023),0,1.12,-21.8);
for(let i=0;i<4;i++){const sx=-2.4+i*1.6;cylinder(.24,.24,.12,materials.yellow,sx,.48,-20.2);cylinder(.035,.035,.48,materials.dark,sx,.23,-20.2);}
// Distinct plastic chairs along the street stalls
for(let i=0;i<4;i++){const x=-13+i*2.4;const chairMat=i%2?mat(0x245b9a):mat(0xc93631);box(.58,.1,.58,chairMat,x,.52,5.7);box(.58,.65,.1,chairMat,x,.86,5.98);for(const dx of [-.22,.22])for(const dz of [-.22,.22])cylinder(.025,.025,.48,materials.dark,x+dx,.25,5.7+dz);}
// mission / save data
interface SaveData{money:number;mission:number;x:number;z:number}
let save:SaveData={money:2500,mission:0,x:0,z:22};try{const s=localStorage.getItem('abidjan-life-save');if(s)save={...save,...JSON.parse(s)};}catch{}
player.position.set(save.x,0,save.z);moneyEl.textContent=save.money.toLocaleString('fr-FR');
const missions=[{title:'Un coup de main au maquis',description:'Approche-toi de l’entrée du maquis Chez Awa, puis appuie sur AGIR.',target:new THREE.Vector3(0,0,-21.2),reward:1500},{title:'Rencontre au quartier',description:'Va saluer le commerçant près du carrefour, puis appuie sur AGIR.',target:new THREE.Vector3(-12,0,7),reward:1000},{title:'Première économie',description:'Retourne devant le maquis Chez Awa et appuie sur AGIR.',target:new THREE.Vector3(0,0,-21.2),reward:2000}];
function updateMission(){const completed=save.mission>=missions.length;const m=missions[Math.min(save.mission,missions.length-1)];missionTitle.textContent=completed?'Premières missions terminées !':m.title;missionDescription.textContent=completed?'Bravo ! Tu as terminé les premières activités de Yop City. D’autres aventures arrivent bientôt.':m.description;document.querySelector('#mission-number')!.textContent=completed?'✓':String(save.mission+1).padStart(2,'0');progressEl.style.width=completed?'100%':(save.mission===0?'12%':'45%');}
updateMission();
const objectiveMarker=new THREE.Group();const markerRing=new THREE.Mesh(new THREE.TorusGeometry(1.05,.09,8,28),new THREE.MeshStandardMaterial({color:0xf0bf4d,emissive:0x8b5a10,emissiveIntensity:.45}));markerRing.rotation.x=Math.PI/2;markerRing.position.y=.16;objectiveMarker.add(markerRing);const markerBeam=new THREE.Mesh(new THREE.CylinderGeometry(.035,.12,2.2,8,1,true),new THREE.MeshBasicMaterial({color:0xf0bf4d,transparent:true,opacity:.28,side:THREE.DoubleSide}));markerBeam.position.y=1.25;objectiveMarker.add(markerBeam);scene.add(objectiveMarker);
function persist(){localStorage.setItem('abidjan-life-save',JSON.stringify(save));moneyEl.textContent=save.money.toLocaleString('fr-FR');}

function showModal(title:string,text:string,action='CONTINUER →',callback?:()=>void){modal.classList.remove('hidden');document.querySelector('#modal-title')!.textContent=title;document.querySelector('#modal-text')!.textContent=text;const btn=document.querySelector<HTMLButtonElement>('#modal-action')!;btn.textContent=action;btn.onclick=()=>{modal.classList.add('hidden');callback?.();};}
function toast(text:string){toastEl.textContent=text;toastEl.classList.remove('hidden');window.setTimeout(()=>toastEl.classList.add('hidden'),2200);}
document.querySelector('#close-modal')!.addEventListener('click',()=>modal.classList.add('hidden'));

// Start screen
showModal('Bienvenue à Yop City','Tu viens d’arriver dans le quartier. Awa, la gérante du maquis, a besoin d’un coup de main. Explore les rues, approche les habitants et découvre ta première mission.','ENTRER DANS YOP CITY →',()=>{hud.classList.remove('hidden');});

// movement controls
const keys=new Set<string>();addEventListener('keydown',e=>{keys.add(e.key.toLowerCase());if([' ','ArrowUp','ArrowDown','ArrowLeft','ArrowRight'].includes(e.key))e.preventDefault();});addEventListener('keyup',e=>keys.delete(e.key.toLowerCase()));
let joy={x:0,y:0},dragging=false,lastX=0,lastY=0,cameraYaw=0,cameraPitch=.22;
const stick=document.querySelector<HTMLElement>('#stick')!,knob=document.querySelector<HTMLElement>('#knob')!;
function joyStart(e:PointerEvent){e.preventDefault();dragging=true;stick.setPointerCapture(e.pointerId);joyMove(e);}function joyMove(e:PointerEvent){if(!dragging)return;const r=stick.getBoundingClientRect();let x=e.clientX-(r.left+r.width/2),y=e.clientY-(r.top+r.height/2);const max=35,len=Math.hypot(x,y);if(len>max){x=x/len*max;y=y/len*max;}joy.x=x/max;joy.y=y/max;knob.style.transform=`translate(${x}px,${y}px)`;}function joyEnd(){dragging=false;joy={x:0,y:0};knob.style.transform='translate(0,0)';}
stick.addEventListener('pointerdown',joyStart);stick.addEventListener('pointermove',joyMove);stick.addEventListener('pointerup',joyEnd);stick.addEventListener('pointercancel',joyEnd);
let lookPointer:number|null=null;canvas.addEventListener('pointerdown',e=>{if(e.clientY>innerHeight*.35){lookPointer=e.pointerId;lastX=e.clientX;lastY=e.clientY;}});canvas.addEventListener('pointermove',e=>{if(lookPointer===e.pointerId){cameraYaw-=(e.clientX-lastX)*.006;cameraPitch=THREE.MathUtils.clamp(cameraPitch+(e.clientY-lastY)*.003,-.05,.65);lastX=e.clientX;lastY=e.clientY;}});canvas.addEventListener('pointerup',()=>lookPointer=null);canvas.addEventListener('pointercancel',()=>lookPointer=null);
let running=false;document.querySelector('#run')!.addEventListener('pointerdown',()=>running=true);document.querySelector('#run')!.addEventListener('pointerup',()=>running=false);document.querySelector('#run')!.addEventListener('pointerleave',()=>running=false);
function interact(){if(save.mission>=missions.length){toast('Toutes les premières missions sont terminées.');return;}const m=missions[save.mission];const dist=player.position.distanceTo(m.target);if(dist<5.4){showModal('Mission accomplie !','Bien joué vieux père ! Tu as rendu service au quartier. Voici ta récompense : '+m.reward.toLocaleString('fr-FR')+' FCFA.','RÉCUPÉRER →',()=>{save.money+=m.reward;save.mission=Math.min(save.mission+1,missions.length);persist();updateMission();toast('+'+m.reward+' FCFA · Mission réussie');});return;}const near=npcs.find(n=>n.position.distanceTo(player.position)<3.8);if(near){showModal('Discussion au quartier','Eh vieux père ! Ça dit quoi ? Bienvenue à Yop City. Ici, on est ensemble !');return;}toast('Tu es trop loin. Suis le repère jaune jusqu’au maquis Chez Awa.');}
document.querySelector('#interact')!.addEventListener('click',interact);addEventListener('keydown',e=>{if((e.key.toLowerCase()==='e'||e.key.toLowerCase()==='f')&&!e.repeat){e.preventDefault();interact();}});document.querySelector('#map')!.addEventListener('click',()=>showModal('Plan du quartier','Tu es dans le secteur Sicogi de Yop City. Le maquis Chez Awa se trouve au nord du carrefour. La carte détaillée sera ajoutée dans une prochaine version.'));document.querySelector('#journal')!.addEventListener('click',()=>showModal('Journal des missions',missions.map((m,i)=>(i<save.mission?'✓ ':'○ ')+(i+1)+'. '+m.title).join('\n')));

const clock=new THREE.Clock();let elapsed=0;
function animate(){requestAnimationFrame(animate);const dt=Math.min(clock.getDelta(),.04);elapsed+=dt;
const forward=(keys.has('w')||keys.has('z')||keys.has('arrowup')?1:0)-(keys.has('s')||keys.has('arrowdown')?1:0)-joy.y;const strafe=(keys.has('d')||keys.has('arrowright')?1:0)-(keys.has('a')||keys.has('q')||keys.has('arrowleft')?1:0)+joy.x;
const input=new THREE.Vector2(strafe,forward);if(input.length()>1)input.normalize();const speed=(running||keys.has('shift')?7.2:4.2);const dir=new THREE.Vector3(input.x,0,-input.y).applyAxisAngle(new THREE.Vector3(0,1,0),cameraYaw);const nextX=THREE.MathUtils.clamp(player.position.x+dir.x*speed*dt,-43,43);const nextZ=THREE.MathUtils.clamp(player.position.z+dir.z*speed*dt,-43,43);const radius=.42;const blocked=(x:number,z:number)=>collisionBoxes.some(b=>x+radius>b.minX&&x-radius<b.maxX&&z+radius>b.minZ&&z-radius<b.maxZ);if(!blocked(nextX,player.position.z))player.position.x=nextX;if(!blocked(player.position.x,nextZ))player.position.z=nextZ;
const moving=input.length()>.08;if(moving){player.rotation.y=Math.atan2(dir.x,dir.z);}
const swing=moving?Math.sin(elapsed*(running||keys.has('shift')?12:8))*.55:Math.sin(elapsed*2)*.025;for(const l of limbs){l.mesh.rotation.x=l.kind==='leg'?swing*(l.side===1?1:-1): -swing*(l.side===1?1:-1)*.7;}
torso.position.y=1.35+(moving?Math.abs(Math.sin(elapsed*9))*.025:0);
// gentle NPC ambient movement
npcs.forEach((n,i)=>{n.rotation.y=Math.sin(elapsed*.35+i)*.12;});
const camOffset=new THREE.Vector3(Math.sin(cameraYaw)*9,4.1+cameraPitch*5,Math.cos(cameraYaw)*9);const desired=player.position.clone().add(camOffset);camera.position.lerp(desired,1-Math.pow(.001,dt));camera.lookAt(player.position.x,player.position.y+1.3,player.position.z);
if(save.mission<missions.length){const m=missions[save.mission];const distance=player.position.distanceTo(m.target);progressEl.style.width=distance<5.4?'100%':distance<12?'55%':'12%';objectiveMarker.visible=true;objectiveMarker.position.set(m.target.x,0,m.target.z);objectiveMarker.position.y=.04+Math.sin(elapsed*2.4)*.08;nearbyEl.textContent=distance<5.4?'TU ES À DESTINATION · APPUIE SUR AGIR':distance<12?'CONTINUE · APPROCHE-TOI DU REPÈRE JAUNE':'SUIVEZ LE REPÈRE JAUNE';nearbyEl.classList.toggle('ready',distance<5.4);}else{objectiveMarker.visible=false;nearbyEl.textContent='MISSIONS TERMINÉES';nearbyEl.classList.remove('ready');}
renderer.render(scene,camera);
}
animate();
addEventListener('resize',()=>{camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix();renderer.setSize(innerWidth,innerHeight);renderer.setPixelRatio(Math.min(devicePixelRatio,1.6));});
setTimeout(()=>{loading.style.opacity='0';setTimeout(()=>loading.remove(),550);},500);
