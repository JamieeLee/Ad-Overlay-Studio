async function digest64(text){
 const buf=await crypto.subtle.digest("SHA-256",new TextEncoder().encode(text));
 return btoa(String.fromCharCode(...new Uint8Array(buf)));
}
let activeOBSTest=null,liveTimer,liveHeartbeat,obsQueue=Promise.resolve(),obsGeneration=0,lastLiveDesign="";
function clearOBSTest(){clearTimeout(liveTimer);clearInterval(liveHeartbeat);activeOBSTest=null;lastLiveDesign=""}
function obsEmit(event_name,event_data,target=imported?.id){
 return withOBSRequests(async request=>{
  const result=await request("CallVendorRequest",{vendorName:"obs-browser",requestType:"emit_event",requestData:{event_name,event_data:{...event_data,target}}});
  if(result?.responseData?.success===false)throw Error("OBS browser plugin rejected the event.");
 });
}
function enqueueOBS(fn){const job=obsQueue.then(fn,fn);obsQueue=job.catch(()=>{});return job}
function queueLiveOBS(force=false){
 if(!activeOBSTest||loading||!el("liveOBSTest").checked&&!force)return;
 clearTimeout(liveTimer);
 liveTimer=setTimeout(()=>void updateLiveOBS(force),force?0:180);
}
async function updateLiveOBS(force=false){
 const test=activeOBSTest;if(!test)return;
 if(test.updating){test.pending=true;test.pendingForce=!!test.pendingForce||force;return}
 if(test.target!==imported?.id){clearOBSTest();el("obsState").textContent="Marquee changed. Previous endless test will expire automatically.";return}
 if(!test.endless&&Date.now()>=test.startedAt+test.duration*1000){clearOBSTest();return}
 const live=el("liveOBSTest").checked,design=live?config():test.design;
 const serialized=JSON.stringify(design);if(!force&&serialized===lastLiveDesign)return;
 test.updating=true;
 try{await enqueueOBS(async()=>{
  if(activeOBSTest!==test)return;
  await obsEmit("JamieLinuxOverlayTestV3_Live",{id:test.id,startedAt:test.startedAt,duration:test.duration,endless:test.endless,design},test.target);
  lastLiveDesign=serialized;
 })}catch(e){if(activeOBSTest===test){clearOBSTest();el("obsState").textContent="Live test connection lost. Endless test expires automatically. "+e.message}}finally{
  test.updating=false;
  if(activeOBSTest===test&&test.pending){
   const pendingForce=test.pendingForce;test.pending=false;test.pendingForce=false;
   queueLiveOBS(pendingForce);
  }
 }
}
async function sendOBS(seconds,fullPass=false){
 const generation=++obsGeneration;clearOBSTest();
 const report=msg=>{if(generation!==obsGeneration)return;el("obsState").textContent=msg;if(seconds===null)el("obsConnectState").textContent=msg};
 el("obsTestConnection").textContent="Checking OBS connection…";
 try{
  await enqueueOBS(async()=>{
   if(generation!==obsGeneration)return;
   if(seconds===null){await withOBSRequests(async()=>{});return}
   if(seconds===0){await obsEmit("JamieLinuxOverlayTestV1_0",{});return}
   const endless=seconds==="endless",duration=endless?0:Number(seconds),design=config(),startedAt=Date.now();
   if(!endless&&(!Number.isFinite(duration)||duration<2||duration>300))throw Error("Invalid test duration.");
   if(seconds===96&&!fullPass){await obsEmit("JamieLinuxOverlayTestV1_96",{design});return}
   const test={id:crypto.randomUUID(),startedAt,duration,endless,design,target:imported?.id};
   await obsEmit("JamieLinuxOverlayTestV3_Start",test,test.target);
   if(generation!==obsGeneration)return;
   activeOBSTest=test;lastLiveDesign=JSON.stringify(design);
   // Edits during the initial OBS request must not be lost.
   if(el("liveOBSTest").checked&&JSON.stringify(config())!==lastLiveDesign)queueLiveOBS();
   if(endless)liveHeartbeat=setInterval(()=>void updateLiveOBS(true),5000);
  });
  if(generation!==obsGeneration)return;
  el("obsTestConnection").textContent="OBS authenticated at "+val("host")+":"+val("port")+".";
  report(seconds===null?"OBS connection authenticated.":seconds===0?"Stop request sent to OBS.":seconds==="endless"?"Endless test sent · Stop to finish. Design changes update live without saving.": "Test sent to OBS. Design changes update live without saving. OBS must have a compatible source runtime.");
 }catch(e){if(generation===obsGeneration){clearOBSTest();el("obsTestConnection").textContent="OBS connection not confirmed.";report(e.message)}}
}
el("liveOBSTest").onchange=()=>{if(activeOBSTest){activeOBSTest.design=config();if(el("liveOBSTest").checked)queueLiveOBS(true)}};
