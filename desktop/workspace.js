// Layout and preferences only. No generated overlay state is modified.
function selectSetupPage(name){
 if(!window.studioDesktop)return;
 for(const key of ["Twitch","Files","OBS","Approval"]){
  el("setup"+key+"Page").hidden=key!==name;
  el("setup"+key).setAttribute("aria-pressed",String(key===name));
 }
}
(()=>{
 const native=window.studioDesktop;if(!native?.preferences)return;
 const root=document.documentElement,edit=el("edit"),well=el("canvasWell"),stage=el("stage");
 const key="jamie.overlay.layout.v2";let saved={};try{saved=JSON.parse(localStorage.getItem(key)||"{}")||{}}catch{}
 let dockWidth=Math.max(275,Math.min(560,Number(saved.width)||350)),dock=saved.dock==="materials"?"materials":"properties",collapsed=saved.collapsed===true;
 let zoom=0,panX=0,panY=0,drag=null,split=null,prefs={scale:1,rememberWindow:true},prefBusy=false;
 const persist=()=>{try{localStorage.setItem(key,JSON.stringify({width:dockWidth,dock,collapsed,page:el("propertyPage").value}))}catch{}};
 const clamp=(x,min,max)=>Math.max(min,Math.min(max,x));
 function layoutCanvas(){
  if(edit.hidden||!well.clientWidth||!well.clientHeight)return;
  const fit=Math.min(well.clientWidth/1920,well.clientHeight/1080);
  const scale=zoom||fit,w=1920*scale,h=1080*scale;
  panX=clamp(panX,-Math.max(0,(w-well.clientWidth)/2),Math.max(0,(w-well.clientWidth)/2));
  panY=clamp(panY,-Math.max(0,(h-well.clientHeight)/2),Math.max(0,(h-well.clientHeight)/2));
  Object.assign(stage.style,{width:w+"px",height:h+"px",left:"calc(50% + "+panX+"px)",top:"calc(50% + "+panY+"px)"});
  well.dataset.pannable=String(w>well.clientWidth+.5||h>well.clientHeight+.5);
  el("canvasZoomReadout").textContent=(zoom?"":"Fit · ")+Math.round(scale*100)+"%";
 }
 function setZoom(cmd){
  if(activeWorkspace!=="design")switchWorkspace("design");
  const fit=Math.min(well.clientWidth/1920,well.clientHeight/1080)||.4;
  if(cmd==="canvas-fit"){zoom=0;panX=panY=0}
  else if(cmd==="canvas-actual"){zoom=1;panX=panY=0}
  else zoom=clamp((zoom||fit)*(cmd==="canvas-in"?1.2:1/1.2),.05,4);
  layoutCanvas();
 }
 function showDock(name){
  dock=name;collapsed=false;paintDock();persist();
 }
 function paintDock(){
  root.style.setProperty("--studio-dock-width",dockWidth+"px");
  edit.dataset.dockCollapsed=String(collapsed);
  el("materialDock").hidden=dock!=="materials";
  el("propertyDock").hidden=dock!=="properties";
  el("showMaterials").setAttribute("aria-pressed",String(dock==="materials"));
  el("showProperties").setAttribute("aria-pressed",String(dock==="properties"));
  el("restoreDock").hidden=!collapsed;
  el("dockHandle").setAttribute("aria-valuenow",String(Math.round(dockWidth)));
  requestAnimationFrame(layoutCanvas);
 }
 function selectPropertyPage(name){
  if(!Array.from(el("propertyPage").options).some(o=>o.value===name))name="content";
  el("propertyPage").value=name;
  for(const node of document.querySelectorAll("[data-prop-page]"))node.hidden=node.dataset.propPage!==name;
  persist();
 }
 function setDockWidth(n){dockWidth=clamp(n,275,Math.max(275,Math.min(560,edit.clientWidth-220)));paintDock();persist()}
 el("showProperties").onclick=()=>showDock("properties");el("showMaterials").onclick=()=>showDock("materials");
 el("hideDock").onclick=()=>{collapsed=true;paintDock();persist()};el("restoreDock").onclick=()=>showDock(dock);
 el("propertyPage").onchange=()=>selectPropertyPage(el("propertyPage").value);
 el("dockHandle").addEventListener("pointerdown",e=>{if(e.button!==0)return;split={x:e.clientX,width:dockWidth};e.currentTarget.setPointerCapture(e.pointerId);e.preventDefault()});
 el("dockHandle").addEventListener("pointermove",e=>{if(split)setDockWidth(split.width+split.x-e.clientX)});
 for(const event of ["pointerup","pointercancel","lostpointercapture"])el("dockHandle").addEventListener(event,()=>{split=null});
 el("dockHandle").addEventListener("keydown",e=>{if(["ArrowLeft","ArrowRight"].includes(e.key)){e.preventDefault();setDockWidth(dockWidth+(e.key==="ArrowLeft"?20:-20))}});
 well.addEventListener("pointerdown",e=>{if(e.button!==0||well.dataset.pannable!=="true")return;drag={x:e.clientX,y:e.clientY,px:panX,py:panY};well.setPointerCapture(e.pointerId);e.preventDefault()});
 well.addEventListener("pointermove",e=>{if(drag){panX=drag.px+e.clientX-drag.x;panY=drag.py+e.clientY-drag.y;layoutCanvas()}});
 for(const event of ["pointerup","pointercancel","lostpointercapture"])well.addEventListener(event,()=>{drag=null});
 for(const [id,cmd] of [["canvasFit","canvas-fit"],["canvasActual","canvas-actual"],["canvasZoomIn","canvas-in"],["canvasZoomOut","canvas-out"]])el(id).onclick=()=>setZoom(cmd);
 function prefTab(name){for(const k of ["Interface","Updates","About"]){el("prefs"+k).hidden=k!==name;el("pref"+k).setAttribute("aria-pressed",String(k===name))}}
 function paintPrefs(){el("interfaceScale").value=String(prefs.scale);el("rememberWindow").checked=prefs.rememberWindow}
 async function savePrefs(value){
  if(prefBusy)return;prefBusy=true;
  el("interfaceScale").disabled=el("rememberWindow").disabled=el("resetPreferences").disabled=true;
  try{prefs=await native.setPreferences(value);paintPrefs();el("preferencesStatus").textContent="Preferences saved.";requestAnimationFrame(layoutCanvas)}
  catch{paintPrefs();el("preferencesStatus").textContent="Could not save preferences."}
  finally{prefBusy=false;el("interfaceScale").disabled=el("rememberWindow").disabled=el("resetPreferences").disabled=false}
 }
 function openPrefs(name="Interface"){prefTab(name);if(!el("preferencesDialog").open)el("preferencesDialog").showModal();native.preferences().then(value=>{prefs=value;paintPrefs()}).catch(()=>{})}
 for(const k of ["Interface","Updates","About"])el("pref"+k).onclick=()=>prefTab(k);
 el("openPreferences").onclick=()=>openPrefs();el("updateShortcut").onclick=()=>openPrefs("Updates");el("closePreferences").onclick=()=>el("preferencesDialog").close();
 el("interfaceScale").onchange=()=>savePrefs({...prefs,scale:Number(el("interfaceScale").value)});
 el("rememberWindow").onchange=()=>savePrefs({...prefs,rememberWindow:el("rememberWindow").checked});
 el("resetPreferences").onclick=()=>savePrefs({scale:1,rememberWindow:true});
 el("resetWorkspace").onclick=()=>{dockWidth=350;dock="properties";collapsed=false;selectPropertyPage("content");paintDock();setZoom("canvas-fit");persist()};
 for(const k of ["Twitch","Files","OBS","Approval"])el("setup"+k).onclick=()=>selectSetupPage(k);
 native.onCommand(cmd=>{
  if(cmd.startsWith("canvas-")){setZoom(cmd);return}
  switch(cmd){
   case "import":el("linkSource").click();break;
   case "save":if(!el("saveProject").disabled)el("saveProject").click();break;
   case "discard":if(!el("discardProject").disabled)el("discardProject").click();break;
   case "design":case "source":switchWorkspace(cmd);break;
   case "connect":switchWorkspace("connect");selectSetupPage("OBS");break;
   case "properties":case "materials":switchWorkspace("design");showDock(cmd);break;
   case "toggle-dock":collapsed=!collapsed;paintDock();persist();break;
   case "preferences":openPrefs();break;
   case "updates":openPrefs("Updates");el("desktopUpdateCheck").click();break;
   case "notes":el("studioVersionLink").click();break;
   case "guide":el("studioGuide").click();break;
   case "test":switchWorkspace("design");el("obsTest-full").click();break;
   case "stop":el("obsTest-stop").click();break;
  }
 });
 window.studioWorkspace={layoutCanvas};
 selectPropertyPage(saved.page||"content");paintDock();selectSetupPage("Twitch");
 if(typeof ResizeObserver==="function")new ResizeObserver(layoutCanvas).observe(well);
 window.addEventListener("resize",layoutCanvas);
 native.preferences().then(value=>{prefs=value;paintPrefs()}).catch(()=>{});
})();
