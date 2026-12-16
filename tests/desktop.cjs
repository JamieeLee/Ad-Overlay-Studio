'use strict';
const assert=require('node:assert/strict');
const fs=require('node:fs/promises');
const os=require('node:os');
const path=require('node:path');
const {FileStore,isMarquee,assertName}=require('../desktop/file-store.cjs');
(async()=>{
 const tmp=await fs.mkdtemp(path.join(os.tmpdir(),'studio-test-'));
 try{
  const store=new FileStore(path.join(tmp,'state'));await store.init();
  const folder=await store.remember(tmp,'directory');
  assert.throws(()=>assertName('../other.html'));assert.throws(()=>assertName('CON.html'));assert.throws(()=>assertName('x.exe'));
  const src='const ticket='+JSON.stringify({id:'11111111-1111-1111-1111-111111111111',client:'dummy',device:'',channel:'demo'})+';\nconst CONFIG='+JSON.stringify({message:'ADS IN PROGRESS',seconds:50})+';';
  assert(isMarquee(src));assert(!isMarquee('<html>unrelated</html>'));
  const f=await store.child(folder.id,'Custom Marquee.html',true);await store.write(f.id,src);assert.equal((await store.read(f.id)).text,src);assert.deepEqual(store.relative(folder.id,f.id),['Custom Marquee.html']);
  // A font-bearing overlay must round-trip, while oversized and unrelated files remain blocked.
  const fontSource=src+'\n<!--'+ 'x'.repeat(300000) +'-->';
  assert(isMarquee(fontSource));await store.write(f.id,fontSource);assert.equal((await store.read(f.id)).text,fontSource);
  const oversized=src+'\n<!--'+ 'x'.repeat(2*1024*1024) +'-->';
  assert(!isMarquee(oversized));await assert.rejects(store.write(f.id,oversized));
  await store.write(f.id,src);
  await assert.rejects(store.write(f.id,'unrelated'));await assert.rejects(store.read('unknown'));
  await fs.writeFile(path.join(tmp,'unrelated.html'),'keep me');const unrelated=await store.child(folder.id,'unrelated.html');await assert.rejects(store.write(unrelated.id,src));assert.equal(await fs.readFile(path.join(tmp,'unrelated.html'),'utf8'),'keep me');
  const reopened=new FileStore(path.join(tmp,'state'));await reopened.init();assert.equal((await reopened.read(f.id)).text,src);assert.equal((await reopened.list(folder.id)).length,2);
  console.log('Desktop file permissions, overwrite protection and persistence passed.');
 }finally{await fs.rm(tmp,{recursive:true,force:true})}
})().catch(e=>{console.error(e);process.exitCode=1});

const {zoomCommand,installZoom}=require('../desktop/zoom.cjs');
const key=(key,extra={})=>({type:'keyDown',control:true,key,...extra});
for(const k of ['+','='])assert.equal(zoomCommand(key(k)),1);
assert.equal(zoomCommand(key('Add',{code:'NumpadAdd'})),1);
assert.equal(zoomCommand(key('-')),-1);
assert.equal(zoomCommand(key('Subtract',{code:'NumpadSubtract'})),-1);
assert.equal(zoomCommand(key('0')),0);
assert.equal(zoomCommand(key('Insert',{code:'Numpad0'})),0);
assert.equal(zoomCommand(key('+',{control:false})),null);
assert.equal(zoomCommand(key('+',{alt:true})),null);
assert.equal(zoomCommand(key('+',{type:'keyUp'})),null);
let handle,prevented=0;const commands=[];
installZoom({on(name,fn){assert.equal(name,'before-input-event');handle=fn}},cmd=>commands.push(cmd));
const press=input=>handle({preventDefault(){prevented++}},input);
press(key('-'));press(key('+'));press(key('0'));press(key('a'));
assert.deepEqual(commands,['canvas-out','canvas-in','canvas-fit']);assert.equal(prevented,3);
const {normalizePreferences,restoreBounds}=require('../desktop/preferences.cjs');
assert.equal(normalizePreferences({scale:99}).scale,1);
assert.equal(normalizePreferences({scale:1.25}).scale,1.25);
const pref=normalizePreferences({bounds:{x:10,y:10,width:900,height:700},maximized:true});
assert.deepEqual(restoreBounds(pref,[{workArea:{x:0,y:0,width:1920,height:1080}}]),pref.bounds);
assert.deepEqual(restoreBounds(pref,[{workArea:{x:9000,y:0,width:1920,height:1080}}]),{});
const {buildStudioMenu}=require('../desktop/menu.cjs');
const menus=buildStudioMenu(cmd=>commands.push(cmd),()=>commands.push('close'));
menus[0].submenu[1].click();assert.equal(commands.at(-1),'save');
console.log('Native menu commands, interface preferences and canvas shortcuts passed.');
const {installCloseGate}=require('../desktop/close-gate.cjs');
let closeHook,closeRequests=0,closed=0,installing=false;
const fakeWindow={webContents:{isDestroyed:()=>false,send:name=>{assert.equal(name,'studio:close-requested');closeRequests++}},on(name,fn){assert.equal(name,'close');closeHook=fn},close(){let prevented=false;closeHook({preventDefault(){prevented=true}});if(!prevented)closed++}};
installCloseGate(fakeWindow,()=>installing);
fakeWindow.close();assert.equal(closed,0);assert.equal(closeRequests,1);
fakeWindow.close();assert.equal(closed,0);assert.equal(closeRequests,2);
fakeWindow.confirmStudioExit();assert.equal(closed,1);
fakeWindow.close();assert.equal(closed,1);assert.equal(closeRequests,3);
installing=true;fakeWindow.close();assert.equal(closed,2);
console.log('Native window close requires confirmation, explicit update remains supported.');

const {normalizeFamilies}=require('../desktop/font-catalog.cjs');
assert.deepEqual(normalizeFamilies([' Arial ','arial','Coiny','',null,'Bad\nName']),['Arial','Coiny']);
