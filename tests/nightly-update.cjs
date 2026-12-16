'use strict';
const assert=require('node:assert/strict');
const {numberOf,selectRuns,validateManifest,findNightly,installerArgs}=require('../desktop/nightly-update.cjs');
(async()=>{
 const run=(number,branch='nightly',conclusion='success')=>({id:100+number,run_number:number,head_branch:branch,conclusion,head_sha:'a'.repeat(40)});
 const rows=[run(9),run(10),run(11,'dev'),run(12,'nightly','failure'),run(8)];
 assert.equal(numberOf('1.1.0-nightly.9'),9);
 assert.deepEqual(selectRuns(rows,8).map(r=>r.run_number),[10,9]);
 const calls=[];const command=async args=>{calls.push(args);return JSON.stringify(args[1].includes('/workflows/')?{workflow_runs:rows}:{artifacts:[{name:'Ad-Overlay-Studio-Nightly',expired:args[1].includes('/110/'),size_in_bytes:100}]})};
 const selected=await findNightly('1.1.0-nightly.8',command);
 assert.equal(selected.number,9);assert.equal(calls.length,3);
 const m={runId:109,runNumber:9,commit:'a'.repeat(40),installer:'Ad_Overlay_Studio_Nightly_Setup.exe',sha256:'b'.repeat(64)};
 validateManifest(m,selected);assert.throws(()=>validateManifest({...m,runId:110},selected));assert.throws(()=>validateManifest({...m,installer:'../other.exe'},selected));assert.throws(()=>validateManifest({...m,sha256:'bad'},selected));
 const args=installerArgs('C:\\Program Files\\Ad Overlay Studio Nightly');
 assert.deepEqual(args,['--updated','--force-run','/D=C:\\Program Files\\Ad Overlay Studio Nightly']);
 assert(!args.includes('/S'),'Installation progress must not be hidden by silent mode');
 console.log('Nightly artifact selection, expiry, manifest validation and visible installer arguments passed.');
})().catch(e=>{console.error(e);process.exitCode=1});
