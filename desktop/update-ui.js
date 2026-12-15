(()=>{
 const native=window.studioDesktop;if(!native)return;
 const panel=el('desktopUpdate'),message=el('desktopUpdateMessage'),action=el('desktopUpdateAction'),check=el('desktopUpdateCheck');
 panel.hidden=false;
 const channel=el('desktopChannel');
 // Intentional desktop-only update-test marker. Remove after first PTR install is confirmed.
 const heading=document.querySelector('header h1');
 if(heading)heading.innerHTML='Ad Overaly <em>Studio</em>';
 let savedChannel='release';
 let current={kind:'idle'},restartWhenReady=false,installing=false;
 native.version().then(v=>el('desktopVersion').textContent='v'+v).catch(()=>{});
 function paint(s){current=s;channel.disabled=['checking','downloading','ready'].includes(s.kind);if(s.channel){savedChannel=s.channel;channel.value=s.channel;}if(s.kind==='error')restartWhenReady=false;message.textContent=s.message||'';action.hidden=!['available','ready'].includes(s.kind);action.textContent=s.kind==='ready'?'Restart & install':'Update & restart';check.disabled=['checking','downloading','ready'].includes(s.kind);check.hidden=['available','downloading','ready'].includes(s.kind);if(s.kind==='ready'&&restartWhenReady){restartWhenReady=false;void install()}}
 async function install(){
  if(installing)return;if(writing){message.textContent='Save in progress. Click Restart & install when it finishes.';return}
  if(dirtyProject()){if(!confirm('Save your marquee changes before restarting Studio?')){message.textContent='Update ready. Save or discard changes, then restart.';return}if(!await saveLinked()){message.textContent='Update ready. Your marquee could not be saved; restart cancelled.';return}}
  installing=true;
  try{await native.updateInstall()}catch{installing=false;message.textContent='Could not restart. Try again.'}
 }
 action.onclick=async()=>{if(current.kind==='ready')return install();if(current.kind!=='available')return;restartWhenReady=true;action.disabled=true;try{await native.updateDownload()}catch{restartWhenReady=false;message.textContent='Download failed. Try again.'}finally{action.disabled=false}};
 check.onclick=()=>native.updateCheck().catch(()=>{message.textContent='Update check failed.'});
 channel.onchange=async()=>{const value=channel.value;if(value==='ptr'&&!confirm('PTR builds are experimental and may contain bugs. Opt in?')){channel.value=savedChannel;return}channel.disabled=true;try{savedChannel=await native.updateChannel(value);channel.value=savedChannel;await native.updateCheck()}catch{channel.value=savedChannel;message.textContent='Could not change the update channel.'}finally{channel.disabled=['checking','downloading','ready'].includes(current.kind)}};
 native.onUpdate(paint);native.updateStatus().then(paint).then(()=>native.updateCheck()).catch(()=>{message.textContent='Update check unavailable.'});
})();
