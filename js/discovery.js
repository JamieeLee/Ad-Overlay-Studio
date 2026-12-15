// File System Access grants access to handles, not absolute paths. Keep the
// approved directory separately and only infer a path when explicitly identified.
let marqueeFolder=null, folderBesideStudio=false;
const DEFAULT_MARQUEE='Twitch Ad Marquee.html';
function siblingURL(name){return location.protocol==='file:'?new URL(encodeURIComponent(name),location.href).href:''}
async function folderRecord(){try{const r=await projectRecord('readonly',undefined,'folder');if(r?.handle){marqueeFolder=r.handle;folderBesideStudio=!!r.beside}else if(window.desktopHandles){marqueeFolder=await window.desktopHandles.defaultFolder();folderBesideStudio=false}}catch{}}
async function rememberFolder(handle,beside){marqueeFolder=handle;folderBesideStudio=beside;try{await projectRecord('readwrite',{handle,beside},'folder')}catch{}}
function setKnownPath(path){el('dragPath').value=path||'';storeProjectPrefs();updateDrag()}
async function folderContains(handle){if(!marqueeFolder||!handle)return false;try{const relative=await marqueeFolder.resolve(handle);return relative?.length===1}catch{return false}}
async function inferLinkedPath(handle){if(handle?.desktopRef?.path){setKnownPath(handle.desktopRef.path);return}if(folderBesideStudio&&await folderContains(handle))setKnownPath(siblingURL(handle.name))}
async function discoverMarquee(ask=false){
 if(!marqueeFolder)await folderRecord();if(!marqueeFolder)return false;
 try{
  if(await marqueeFolder.queryPermission({mode:'read'})!=='granted'&&(!ask||await marqueeFolder.requestPermission({mode:'read'})!=='granted'))return false;
  const preferred=[...new Set([rememberedPairing()?.name,DEFAULT_MARQUEE,'Twitch_Ad_Source.html'].filter(Boolean))];
  const candidates=[];
  for(const name of preferred){try{const h=await marqueeFolder.getFileHandle(name);const f=await h.getFile();if(f.size<=200000){parseSource(await f.text());candidates.push(h)}}catch{}}
  // If there is no conventional name, search the approved folder only, not subfolders.
  if(!candidates.length){let checked=0;for await(const h of marqueeFolder.values()){if(h.kind!=='file'||! /\.html?$/i.test(h.name)||++checked>100)continue;try{const f=await h.getFile();if(f.size<=200000){parseSource(await f.text());candidates.push(h)}}catch{}}}
  const remembered=preferred[0]===rememberedPairing()?.name?candidates.find(h=>h.name===preferred[0]):null;
  const match=remembered||(candidates.length===1?candidates[0]:null);
  if(!match){projectStatus(candidates.length?'Multiple marquees found. Choose the intended HTML.':'No marquee found in the approved folder. Link an existing HTML or pair a new account.');return false}
  const prior=linkedHandle||rememberedHandle;let same=false;try{same=!!prior&&await match.isSameEntry(prior)}catch{}
  await readSource(await match.getFile(),match);if(!same)setKnownPath("");await inferLinkedPath(match);return true;
 }catch(e){projectStatus('Folder search unavailable. Link your existing HTML.');return false}
}
async function chooseMarqueeFolder(){
 if(!window.showDirectoryPicker){projectStatus('Folder access is not supported. Use Link existing HTML.');return}
 if(dirtyProject()&&!confirm('Search another folder and discard unsaved edits?'))return;
 try{const options={id:'marquee-files',mode:'readwrite'};if(marqueeFolder)options.startIn=marqueeFolder;else if(linkedHandle||rememberedHandle)options.startIn=linkedHandle||rememberedHandle;
 const h=await showDirectoryPicker(options);
 const beside=!window.desktopHandles&&location.protocol==='file:'&&confirm('Is this the folder containing the Setup.html you are running now? This lets Studio prepare the drag-and-drop path automatically.');
 await rememberFolder(h,beside);if(linkedHandle&&await folderContains(linkedHandle)){await inferLinkedPath(linkedHandle);projectStatus('Marquee folder remembered.');return}
 await discoverMarquee(true);
 }catch(e){if(e.name!=='AbortError')projectStatus('Folder access unavailable. '+e.message)}
}
el('chooseFolder').onclick=chooseMarqueeFolder;
