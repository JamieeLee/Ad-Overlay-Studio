(()=>{
 const native=window.studioDesktop;if(!native)return;
 const panel=el('desktopUpdate'),message=el('desktopUpdateMessage'),action=el('desktopUpdateAction'),check=el('desktopUpdateCheck');
 panel.hidden=false;
 let current={kind:'idle'},restartWhenReady=false,installing=false;
 native.version().then(v=>el('desktopVersion').textContent='v'+v).catch(()=>{});
 function paint(s){current=s;message.textContent=s.message||'';action.hidden=!['available','ready'].includes(s.kind);action.textContent=s.kind==='ready'?'Restart & install':'Update & restart';check.disabled=['checking','downloading','ready'].includes(s.kind);check.hidden=['available','downloading','ready'].includes(s.kind);if(s.kind==='ready'&&restartWhenReady){restartWhenReady=false;void install()}}
 async function install(){
  if(installing)return;if(writing){message.textContent='Save in progress. Click Restart & install when it finishes.';return}
  if(dirtyProject()){if(!confirm('Save your marquee changes before restarting Studio?')){message.textContent='Update ready. Save or discard changes, then restart.';return}if(!await saveLinked()){message.textContent='Update ready. Your marquee could not be saved; restart cancelled.';return}}
  installing=true;
  try{await native.updateInstall()}catch{installing=false;message.textContent='Could not restart. Try again.'}
 }
 action.onclick=async()=>{if(current.kind==='ready')return install();if(current.kind!=='available')return;restartWhenReady=true;action.disabled=true;try{await native.updateDownload()}catch{restartWhenReady=false;message.textContent='Download failed. Try again.'}finally{action.disabled=false}};
 check.onclick=()=>native.updateCheck().catch(()=>{message.textContent='Update check failed.'});
 native.onUpdate(paint);native.updateStatus().then(paint).then(()=>native.updateCheck()).catch(()=>{message.textContent='Update check unavailable.'});
})();
