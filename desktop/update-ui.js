(()=>{
 const native=window.studioDesktop;if(!native)return;
 const panel=el('desktopUpdate'),message=el('desktopUpdateMessage'),action=el('desktopUpdateAction'),check=el('desktopUpdateCheck'),progress=el('desktopUpdateProgress'),percent=el('desktopUpdatePercent');
 panel.hidden=false;
 const channel=el('desktopChannel');
 let savedChannel='release',current={kind:'idle'},busy=false;
 native.version().then(v=>{
  const nightly=/-nightly\./.test(v);el('desktopVersion').textContent=nightly?'Desktop Nightly · '+v:v==='1.1.0'?'Desktop 1.0 REL':'Desktop v'+v;
  if(nightly){channel.hidden=true;el('desktopReleaseNotes').hidden=true;}
 }).catch(()=>{});
 function paint(s){
  current=s;
  panel.dataset.state=s.kind;
  const shortcut=el("openPreferences"),tab=el("prefUpdates");
  shortcut.dataset.state=tab.dataset.state=s.kind;
  shortcut.dataset.tip=s.kind==="available"?"Preferences|An update is available.":s.kind==="ready"?"Preferences|Update downloaded and ready to install.":s.kind==="downloading"?"Preferences|Downloading update.":"Preferences|Application settings.";
  tab.textContent=["available","ready","downloading"].includes(s.kind)?"Updates •":"Updates";
  if(s.channel){savedChannel=s.channel;channel.value=s.channel;}
  const blocked=['checking','downloading','ready','installing'].includes(s.kind);
  channel.disabled=busy||blocked;
  const amount=Math.min(100,Math.max(0,Number(s.percent)||0));
  message.textContent=s.kind==='downloading'?'Downloading update…':s.kind==='ready'?(s.message||'Update downloaded · ready to install'):s.kind==='installing'?'Closing Studio · continue in the Windows installer…':s.message||'';
  percent.hidden=s.kind!=='downloading'||!Number.isFinite(s.percent);
  percent.textContent=amount+'%';
  action.hidden=!['available','ready','installing'].includes(s.kind);
  action.disabled=busy||s.kind==='installing';
  action.textContent=s.kind==='ready'?'Close & update':s.kind==='installing'?'Installing…':'Download update';
  check.disabled=busy||['checking','downloading','installing'].includes(s.kind);
  check.hidden=['downloading','installing'].includes(s.kind);
  progress.hidden=!['downloading','ready','installing'].includes(s.kind);
  if(s.kind==='installing'||s.kind==='downloading'&&!Number.isFinite(s.percent))progress.removeAttribute('value');
  else progress.value=s.kind==='downloading'?amount:100;
 }
 async function install(){
  if(writing||loading){message.textContent='Save or load in progress. Click Close & update when it finishes.';return}
  if(dirtyProject()){
   if(!confirm('Save your marquee changes before closing Studio to update?')){message.textContent='Update downloaded. Save or discard changes, then click Close & update.';return}
   if(!await saveLinked()){message.textContent='Your marquee could not be saved. Update postponed.';return}
  }
  if(writing||loading||dirtyProject()){message.textContent='Finish your edits before updating.';return}
  try{await native.updateInstall()}catch{message.textContent='Update not ready or Studio could not close. Check again and retry.'}
 }
 action.onclick=async()=>{
  if(busy||!['available','ready'].includes(current.kind))return;
  busy=true;action.disabled=true;channel.disabled=true;
  try{
   if(current.kind==='ready')await install();
   else await native.updateDownload();
  }catch{message.textContent='Update failed. Try again.'}
  finally{busy=false;action.disabled=current.kind==='installing';channel.disabled=['checking','downloading','ready','installing'].includes(current.kind)}
 };
 check.onclick=()=>native.updateCheck().catch(()=>{message.textContent='Update check failed.'});
 channel.onchange=async()=>{
  const value=channel.value;
  if(value==='ptr'&&!confirm('PTR builds are experimental and may contain bugs. Opt in?')){channel.value=savedChannel;return}
  channel.disabled=true;
  try{savedChannel=await native.updateChannel(value);channel.value=savedChannel;await native.updateCheck()}catch{channel.value=savedChannel;message.textContent='Could not change the update channel.'}
  finally{channel.disabled=['checking','downloading','ready','installing'].includes(current.kind)}
 };
 native.onUpdate(paint);native.updateStatus().then(paint).then(()=>native.updateCheck()).catch(()=>{message.textContent='Update check unavailable.'});
})();
