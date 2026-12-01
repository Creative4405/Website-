import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';

// Original schematic geometry. The scene is illustrative, not a real site model.
export function mountWorkspaceScene(host, zones, onSelect, onEquipment) {
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const scene = new THREE.Scene(); scene.background = new THREE.Color('#071b26');
  const camera = new THREE.PerspectiveCamera(35, 1, .1, 100); camera.position.set(16, 18, 21);
  const renderer = new THREE.WebGLRenderer({antialias:true,alpha:false,powerPreference:'low-power'});
  renderer.setPixelRatio(Math.min(devicePixelRatio, innerWidth < 768 ? 1 : 1.5)); renderer.outputColorSpace=THREE.SRGBColorSpace;
  host.replaceChildren(renderer.domElement); renderer.domElement.setAttribute('aria-hidden','true');
  const controls = new OrbitControls(camera,renderer.domElement); controls.target.set(0,0,0); controls.enableDamping=false; controls.minDistance=8;controls.maxDistance=40;controls.maxPolarAngle=Math.PI*.49; controls.enablePan=true;
  scene.add(new THREE.HemisphereLight(0xb2edff,0x122b3b,2));const light=new THREE.DirectionalLight(0xffffff,2);light.position.set(10,18,10);scene.add(light);
  const mats={floor:new THREE.MeshStandardMaterial({color:0x23495a,roughness:.7}), trim:new THREE.MeshStandardMaterial({color:0x8adce7,metalness:.5,roughness:.35}), wall:new THREE.MeshStandardMaterial({color:0x7cc8d9,transparent:true,opacity:.19,roughness:.2,depthWrite:false}), dark:new THREE.MeshStandardMaterial({color:0x0a2737,metalness:.3,roughness:.5}), desk:new THREE.MeshStandardMaterial({color:0x91acaf,roughness:.65}),screen:new THREE.MeshStandardMaterial({color:0x246b80,emissive:0x0e4656,emissiveIntensity:.45}), base:new THREE.MeshStandardMaterial({color:0x102e3b,roughness:.7})};
  const box=(group,w,h,d,x,y,z,mat)=>{const m=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),mat);m.position.set(x,y,z);group.add(m);return m};
  const stage=new THREE.Group();scene.add(stage);box(stage,15,.45,12,0,-.35,0,mats.base);
  const positions=[[-4.8,3.6],[-1.6,3.6],[1.6,3.6],[4.8,3.6],[-4.8,0],[-1.6,0],[1.6,0],[4.8,0],[-4.8,-3.6],[-1.6,-3.6],[1.6,-3.6]];
  const roomGroups=new Map(), hit=[], topicMarkers=new Map();
  zones.forEach((zone,i)=>{const [x,z]=positions[i],group=new THREE.Group();group.position.set(x,0,z);stage.add(group);roomGroups.set(zone.id,group);
    const floor=box(group,3,.12,3.2,0,0,0,mats.floor.clone());floor.userData.zone=zone.id;hit.push(floor);
    box(group,3,.08,.05,0,.12,-1.55,mats.trim);box(group,.05,.08,3.1,-1.48,.12,0,mats.trim);
    if(i<8){box(group,3,1.3,.04,0,.7,-1.55,mats.wall);box(group,.04,1.3,3.1,-1.48,.7,0,mats.wall)}
    if(i===2||i===5){for(let k=0;k<3;k++){const rack=box(group,.65,1.5,.58,-.8+k*.8,.8,-.75,mats.dark);rack.userData.zone=zone.id;hit.push(rack);for(let n=0;n<5;n++)box(group,.5,.035,.02,-.8+k*.8,.28+n*.23,-.445,mats.trim)}}
    else if(i===10){for(let k=0;k<3;k++)box(group,.75,.25,.75,-.8+k*.8,.25+k*.23,0,mats.desk)}
    else if(i===8){box(group,2.3,.12,.1,0,.16,.35,mats.trim);for(let k=0;k<4;k++)box(group,.09,.65,.1,-1.1+k*.73,.35,.35,mats.dark)}
    else {const count=i===1?3:i===4?2:1;for(let k=0;k<count;k++){let dx=(k-(count-1)/2)*.85;box(group,.72,.12,.55,dx,.55,0,mats.desk);box(group,.07,.48,.07,dx,.26,0,mats.dark);box(group,.49,.34,.05,dx,.82,-.13,mats.screen);box(group,.35,.08,.35,dx,.27,.65,mats.dark)}}
    // Architectural details remain purpose-built, lightweight geometry.
    const metal=mats.trim, equipment=mats.dark;
    const cylinder=(radius,height,x,y,z,material)=>{const m=new THREE.Mesh(new THREE.CylinderGeometry(radius,radius,height,12),material);m.position.set(x,y,z);group.add(m);return m};
    if(i===0){ // Reception desk, reader and ceiling camera
      box(group,1.7,.75,.48,0,.42,.25,mats.desk);box(group,.16,.27,.04,1.25,1,-1.48,mats.screen);
      const cameraBody=box(group,.38,.18,.16,-1.1,1.15,-1.25,mats.desk);cameraBody.rotation.y=-.4;
      const lens=cylinder(.065,.09,-.91,1.15,-1.17,equipment);lens.rotation.z=Math.PI/2;
    }
    if(i===1||i===3||i===6){for(let k=0;k<3;k++){const dx=-.8+k*.8;box(group,.38,.08,.38,dx,.3,.62,mats.desk);box(group,.34,.55,.06,dx,.57,.8,mats.desk);cylinder(.04,.3,dx,.15,.62,equipment)}}
    if(i===4){box(group,1.9,.1,.85,0,.55,0,mats.desk);for(let k=0;k<4;k++){let x=k<2?-.65:.65,z=k%2?-.78:.78;box(group,.3,.08,.3,x,.3,z,mats.desk);box(group,.28,.5,.05,x,.56,z+(z>0?.15:-.15),equipment)}box(group,1.1,.65,.06,0,1,-1.5,mats.screen)}
    if(i===2||i===5){for(let k=0;k<3;k++)for(let n=0;n<5;n++){const dx=-.8+k*.8;const led=cylinder(.018,.02,dx+.17,.28+n*.23,-.425,metal);led.rotation.x=Math.PI/2}}
    if(i===5){for(let k=0;k<3;k++)box(group,.62,.4,.05,-.75+k*.75,1.1,-1.48,mats.screen)}
    if(i===7){box(group,.8,.55,.65,0,.36,0,mats.desk);box(group,.65,.04,.48,0,.66,0,mats.dark);box(group,.46,.04,.2,0,.7,.05,mats.screen)}
    if(i===8){for(let k=0;k<5;k++){const p=box(group,.05,.7,.05,-1.3+k*.65,.4,-.9,mats.desk);p.rotation.y=.3}box(group,2.6,.04,.04,0,.72,-.9,metal)}
    if(i===9){for(let k=0;k<4;k++){const node=cylinder(.21,.14,-.6+k*.4,.65+k*.12,0,mats.desk);node.rotation.z=Math.PI/2}}
    if(i===10){box(group,1,.75,.55,-.6,.42,0,mats.dark);for(let k=0;k<3;k++)box(group,.7,.04,.03,-.6,.28+k*.18,.29,metal)}
    // Topic markers are selectable with a mouse; equivalent buttons appear in the room panel.
    zone.topics.forEach((topic,n)=>{const beacon=new THREE.Mesh(new THREE.SphereGeometry(.075,12,8),mats.trim);beacon.position.set(-.85+n*.55,1.4,1.03);beacon.userData.zone=zone.id;beacon.userData.topic=n;group.add(beacon);hit.push(beacon);topicMarkers.set(`${zone.id}:${n}`,beacon)});
    const marker=new THREE.Mesh(new THREE.SphereGeometry(.10,12,8),mats.trim);marker.position.set(1.1,1.2,1.1);marker.userData.zone=zone.id;group.add(marker);hit.push(marker);
  });
  // A restrained, static connection map; flow animation runs only during the optional tour.
  const network = new THREE.Group();stage.add(network);
  const flowCurve = new THREE.CatmullRomCurve3(positions.map(([x,z])=>new THREE.Vector3(x,.15,z)));
  const wire = new THREE.Line(new THREE.BufferGeometry().setFromPoints(flowCurve.getPoints(160)),new THREE.LineBasicMaterial({color:0x6cd3e4,transparent:true,opacity:.48}));network.add(wire);
  const dots=[];for(let i=0;i<5;i++){const dot=new THREE.Mesh(new THREE.SphereGeometry(.07,10,6),mats.trim);dot.position.copy(flowCurve.getPoint(i/5));network.add(dot);dots.push(dot)}
  const securityView=new THREE.Group();stage.add(securityView);securityView.visible=true;
  for(const index of [0,5,8]){const [x,z]=positions[index];const ring=new THREE.Mesh(new THREE.RingGeometry(.65,.68,48),new THREE.MeshBasicMaterial({color:0x8bdfeb,transparent:true,opacity:.5,side:THREE.DoubleSide}));ring.rotation.x=-Math.PI/2;ring.position.set(x,.19,z);securityView.add(ring)}
  let flowFrame=0,flowing=false;
  function flow(now){if(!flowing)return;dots.forEach((dot,i)=>dot.position.copy(flowCurve.getPoint(((now*.00005+i/dots.length)%1))));securityView.children.forEach((ring,i)=>{ring.scale.setScalar(1+.12*Math.sin(now*.001+i))});request();flowFrame=requestAnimationFrame(flow)}
  function setAnimated(active){flowing=active&&!reduced.matches;if(flowing&&!flowFrame)flowFrame=requestAnimationFrame(flow);if(!flowing){cancelAnimationFrame(flowFrame);flowFrame=0}}
  let frame=0;function draw(){frame=0;renderer.render(scene,camera)}function request(){if(!frame)frame=requestAnimationFrame(draw)}
  const resize=new ResizeObserver(()=>{const w=host.clientWidth,h=host.clientHeight;if(w&&h){renderer.setSize(w,h,false);camera.aspect=w/h;camera.updateProjectionMatrix();request()}});resize.observe(host);controls.addEventListener('change',request);
  const ray=new THREE.Raycaster(),pointer=new THREE.Vector2();renderer.domElement.addEventListener('click',event=>{const r=renderer.domElement.getBoundingClientRect();pointer.set((event.clientX-r.left)/r.width*2-1,-(event.clientY-r.top)/r.height*2+1);ray.setFromCamera(pointer,camera);const hitObject=ray.intersectObjects(hit.filter(object=>object.visible))[0];if(hitObject){const data=hitObject.object.userData;if(Number.isInteger(data.topic))onEquipment?.(data.zone,data.topic);else onSelect?.(data.zone)}});
  let cameraTween=0;
  function moveCamera(position,target){cancelAnimationFrame(cameraTween);if(reduced.matches){camera.position.copy(position);controls.target.copy(target);controls.update();request();return}const start=performance.now(),fromPosition=camera.position.clone(),fromTarget=controls.target.clone();function tick(now){const t=Math.min(1,(now-start)/550),e=1-Math.pow(1-t,3);camera.position.lerpVectors(fromPosition,position,e);controls.target.lerpVectors(fromTarget,target,e);controls.update();request();if(t<1)cameraTween=requestAnimationFrame(tick)}cameraTween=requestAnimationFrame(tick)}
  controls.addEventListener('start',()=>cancelAnimationFrame(cameraTween));
  function focus(id,topic=null){const target=roomGroups.get(id);if(!target)return;for(const [key,g] of roomGroups){const floor=g.children[0];floor.material.color.set(key===id?0x378099:0x23495a)}const marker=Number.isInteger(topic)?topicMarkers.get(`${id}:${topic}`):null;const point=marker?marker.getWorldPosition(new THREE.Vector3()):target.position.clone();moveCamera(new THREE.Vector3(point.x+(marker?5:8),marker?6:9,point.z+(marker?7:11)),point)}
  function reset(){for(const g of roomGroups.values())g.children[0].material.color.set(0x23495a);moveCamera(new THREE.Vector3(16,18,21),new THREE.Vector3(0,0,0))}
  function layer(id){network.visible=id==='all'||id==='network'||id==='cloud'||id==='communications';securityView.visible=id==='all'||id==='security';for(const zone of zones){const group=roomGroups.get(zone.id);const active=id==='all'||zone.layers.includes(id);group.children[0].material.color.set(active?0x316074:0x172d38);zone.topics.forEach((_,n)=>{const marker=topicMarkers.get(`${zone.id}:${n}`);if(marker)marker.visible=active})}request()}
  request();return {focus,reset,layer,setAnimated,projectTopic(id,index){const marker=topicMarkers.get(`${id}:${index}`);if(!marker)return null;scene.updateMatrixWorld(true);camera.updateMatrixWorld();const point=marker.getWorldPosition(new THREE.Vector3()).project(camera),rect=renderer.domElement.getBoundingClientRect();return {x:rect.left+(point.x+1)*rect.width/2,y:rect.top+(1-point.y)*rect.height/2}},zoom(factor){const offset=camera.position.clone().sub(controls.target);offset.setLength(THREE.MathUtils.clamp(offset.length()*factor,controls.minDistance,controls.maxDistance));moveCamera(controls.target.clone().add(offset),controls.target.clone())},dispose(){setAnimated(false);cancelAnimationFrame(cameraTween);cancelAnimationFrame(frame);resize.disconnect();controls.dispose();scene.traverse(o=>{if(o.geometry)o.geometry.dispose();if(o.material&&o.material!==mats.floor&&!Object.values(mats).includes(o.material))o.material.dispose()});Object.values(mats).forEach(m=>m.dispose());renderer.dispose();renderer.domElement.remove()}};
}
