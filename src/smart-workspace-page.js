import config from './smart-workspace-zones.json';
import services from './homepage-services.json';
import { mountWorkspaceFloorplan } from './smart-workspace-floorplan.js';
const host=document.querySelector('[data-workspace-plan]'),stage=document.querySelector('[data-workspace-stage]');
if(host&&stage){
 let scene,loading,tourTimer,tourIndex=-1,tourStarted=false;const reduced=matchMedia('(prefers-reduced-motion: reduce)');const status=document.querySelector('[data-workspace-status]');
 const stopTour=()=>{clearInterval(tourTimer);tourTimer=null;scene?.setAnimated(false);if(tour)tour.textContent=tourStarted?'Resume guided tour':'Start guided tour'};
 const plan=mountWorkspaceFloorplan(host,config,services,{onSelectZone:id=>{stopTour();scene?.focus(id)},onSelectTopic:(id,topic)=>{stopTour();scene?.focus(id,topic)},onLayerChange:id=>scene?.layer(id),onReset:()=>scene?.reset()});
 const open=document.querySelector('[data-workspace-open]'),reset=document.querySelector('[data-workspace-reset]'),zoomIn=document.querySelector('[data-workspace-zoom-in]'),zoomOut=document.querySelector('[data-workspace-zoom-out]'),tour=document.querySelector('[data-workspace-tour]'),next=document.querySelector('[data-workspace-next]'),previous=document.querySelector('[data-workspace-previous]'),exitTour=document.querySelector('[data-workspace-tour-exit]'),fullscreen=document.querySelector('[data-workspace-fullscreen]'),close=document.querySelector('[data-workspace-close]');
 open.addEventListener('click',async()=>{if(scene)return;open.disabled=true;status.textContent='Preparing the 3D view. The room navigator is available below.';try{loading ||= import('/assets/smart-workspace-scene.js');const m=await loading;scene=m.mountWorkspaceScene(stage,config.zones,id=>{stopTour();plan.selectZone(id);scene.focus(id)},(id,topic)=>{stopTour();plan.selectZone(id,topic);scene.focus(id,topic)});stage.hidden=false;reset.hidden=zoomIn.hidden=zoomOut.hidden=tour.hidden=next.hidden=previous.hidden=exitTour.hidden=fullscreen.hidden=close.hidden=false;tour.disabled=reduced.matches;open.hidden=true;status.textContent='Illustrative 3D view ready. Drag to rotate; use the room navigator to explore.';}catch{loading=null;open.disabled=false;status.textContent='The 3D view is unavailable. Use the room navigator below.';}});
 function showStop(index){tourIndex=Math.max(0,Math.min(config.zones.length-1,index));const zone=config.zones[tourIndex];plan.selectZone(zone.id);scene?.focus(zone.id);status.textContent=`${tourIndex+1} of ${config.zones.length}: ${zone.title}. Explore ${zone.topics.join(', ')}.`;}
 function advance(){if(tourIndex>=config.zones.length-1){stopTour();tourStarted=false;tour.textContent='Start guided tour';status.textContent='Guided tour complete. Explore any room or restart the tour.';return}showStop(tourIndex+1)}
 tour.addEventListener('click',()=>{if(tourTimer){stopTour();return}if(!tourStarted){tourStarted=true;showStop(0)}scene?.setAnimated(true);tour.textContent='Pause guided tour';tourTimer=setInterval(advance,4500)});
 next.addEventListener('click',()=>{stopTour();tourStarted=true;showStop(Math.min(tourIndex+1,config.zones.length-1))});
 previous.addEventListener('click',()=>{stopTour();tourStarted=true;showStop(Math.max(tourIndex-1,0))});
 exitTour.addEventListener('click',()=>{stopTour();tourStarted=false;tourIndex=-1;tour.textContent='Start guided tour';scene?.reset();status.textContent='Tour exited. Explore a room or restart the tour.'});
 fullscreen.addEventListener('click',async()=>{try{if(document.fullscreenElement)await document.exitFullscreen();else await stage.parentElement.requestFullscreen()}catch{status.textContent='Fullscreen is unavailable in this browser.'}});
 reduced.addEventListener('change',()=>{if(reduced.matches)stopTour();tour.disabled=reduced.matches});
 close.addEventListener('click',()=>{stopTour();scene?.dispose();scene=null;stage.hidden=true;reset.hidden=zoomIn.hidden=zoomOut.hidden=tour.hidden=next.hidden=previous.hidden=exitTour.hidden=fullscreen.hidden=close.hidden=true;open.hidden=false;open.disabled=false;status.textContent='3D view closed. The room navigator remains available.';open.focus()});
 reset.addEventListener('click',()=>{stopTour();scene?.reset()});zoomIn.addEventListener('click',()=>scene?.zoom(.8));zoomOut.addEventListener('click',()=>scene?.zoom(1.25));
 document.addEventListener('visibilitychange',()=>{if(document.hidden)stopTour()});
 addEventListener('pagehide',e=>{if(!e.persisted){stopTour();scene?.dispose()}});
}
