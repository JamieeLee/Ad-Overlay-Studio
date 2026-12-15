'use strict';
const assert=require('node:assert/strict');
const {EventEmitter}=require('node:events');
const {closeForUpdate}=require('../desktop/update-install.cjs');
class Window extends EventEmitter{
 constructor(cancel=false){super();this.cancel=cancel;this.destroyed=false}
 isDestroyed(){return this.destroyed}
 close(){if(!this.cancel)setImmediate(()=>{this.destroyed=true;this.emit('closed')})}
}
(async()=>{
 const main=new Window(),preview=new Window();
 await closeForUpdate([main,preview],1000);
 assert(main.isDestroyed()&&preview.isDestroyed());
 const cancelled=new Window(true);
 await assert.rejects(closeForUpdate([cancelled],15),/did not close/);
 assert(!cancelled.isDestroyed());assert.equal(cancelled.listenerCount('closed'),0);
 const fs=require('node:fs'),vm=require('node:vm');
 const source=fs.readFileSync(require('node:path').join(__dirname,'../desktop/update-ui.js'),'utf8');
 const nodes=new Map();const el=id=>{if(!nodes.has(id))nodes.set(id,{dataset:{},removeAttribute(k){delete this[k]}});return nodes.get(id)};
 let paint,downloads=0,installs=0;
 const native={version:async()=> '1.1.0-ptr.7',onUpdate:f=>paint=f,updateStatus:async()=>({kind:'idle',channel:'ptr'}),updateCheck:async()=>paint({kind:'available'}),updateDownload:async()=>{downloads++;paint({kind:'downloading',percent:50});assert.equal(el('desktopUpdateProgress').value,50);assert.equal(el('desktopUpdatePercent').textContent,'50%');assert.equal(el('desktopUpdateProgress').hidden,false);paint({kind:'ready',version:'next'})},updateInstall:async()=>{installs++;paint({kind:'installing'})}};
 vm.runInNewContext(source,{window:{studioDesktop:native},el,writing:false,loading:false,dirtyProject:()=>false});
 await new Promise(r=>setImmediate(r));
 assert.equal(el('desktopUpdateAction').textContent,'Download update');
 await el('desktopUpdateAction').onclick();
 assert.equal(downloads,1);assert.equal(installs,0);assert.equal(el('desktopUpdateAction').textContent,'Close & update');
 await el('desktopUpdateAction').onclick();assert.equal(installs,1);assert.equal(el('desktopUpdateProgress').hidden,false);assert.equal(el('desktopUpdateProgress').value,undefined);
 console.log('Two-stage update, progress, and graceful close tests passed.');
})().catch(e=>{console.error(e);process.exitCode=1});
