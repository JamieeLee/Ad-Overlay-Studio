'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm'),path=require('node:path');
(async()=>{
 let design={message:'first'},requestResolve,block=false;
 const sent=[],timers=new Map();let next=0;
 const nodes=new Map(),el=id=>{if(!nodes.has(id))nodes.set(id,{checked:true});return nodes.get(id)};
 const ctx=vm.createContext({el,config:()=>({...design}),imported:{id:'source'},loading:false,crypto:{randomUUID:()=>'test-id'},val:()=>'',Date,JSON,Promise,
 setTimeout:fn=>{timers.set(++next,fn);return next},clearTimeout:id=>timers.delete(id),setInterval:()=>++next,clearInterval(){},
 withOBSRequests:async fn=>fn(async(_type,data)=>{sent.push(data.requestData);if(block){block=false;await new Promise(r=>requestResolve=r)}return {responseData:{success:true}}})
 });
 vm.runInContext(fs.readFileSync(path.join(__dirname,'../js/obs-test.js'),'utf8'),ctx);
 const run=s=>vm.runInContext(s,ctx),flush=async()=>{for(let i=0;i<12;i++)await Promise.resolve()};
 const fire=()=>{const pending=[...timers.values()];timers.clear();pending.forEach(f=>f())};
 block=true;const starting=run('sendOBS(60)');await flush();
 assert.equal(sent.length,1);design={message:'edited during start'};requestResolve();await starting;fire();await flush();
 assert.equal(sent.at(-1).event_data.design.message,'edited during start');
 block=true;design={message:'second'};const live=run('updateLiveOBS()');await flush();
 assert.equal(sent.at(-1).event_data.design.message,'second');
 design={message:'latest'};await run('updateLiveOBS()');requestResolve();await live;fire();await flush();
 assert.equal(sent.at(-1).event_data.design.message,'latest');
 assert.equal(sent[0].event_data.startedAt,sent.at(-1).event_data.startedAt);
 assert.equal(sent.at(-1).event_data.id,'test-id');
 console.log('Live OBS updates retain latest edits during start and in-flight requests, without resetting deadline.');
})().catch(e=>{console.error(e);process.exitCode=1});
