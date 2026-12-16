const assert=require('node:assert/strict');
const {selectRelease,feedFor,installedChannel,validChannel,channelAllowsDowngrade,expectedFeedVersion}=require('../desktop/update-channel.cjs');
const mk=(tag_name,prerelease,assets=true,draft=false)=>({tag_name,prerelease,draft,assets:assets?[{name:'latest.yml'},{name:'Ad_Overlay_Studio_Setup_'+tag_name.slice(1)+'.exe'}]:[]});
assert.equal(installedChannel('1.1.0-nightly.44'),'nightly');assert(validChannel('nightly'));assert(!validChannel('main'));assert(channelAllowsDowngrade('1.1.0-nightly.44','release'));assert(!channelAllowsDowngrade('1.1.0','release'));assert(!channelAllowsDowngrade('1.1.0','nightly'));
const releases=[mk('v1.0',false,false),mk('v1.1.0-ptr.2',true),mk('v1.1.0-ptr.10',true),mk('v1.1.0-ptr.20',true,true,true),mk('v1.1.0',false)];
assert.equal(selectRelease(releases,'release').tag_name,'v1.1.0');
assert.equal(selectRelease(releases,'ptr').tag_name,'v1.1.0-ptr.10');
assert.equal(selectRelease([releases[0]],'release'),null);assert.equal(selectRelease(releases,'nightly'),null);assert.equal(selectRelease([{...mk('v1.2.0',false),assets:[{name:'latest.yml'},{name:'Ad_Overlay_Studio_Setup_1.1.0.exe'}]}],'release'),null);
feedFor('ptr',async()=>({ok:true,json:async()=>releases})).then(f=>{assert.match(f.url,/v1\.1\.0-ptr\.10\/$/);assert.equal(expectedFeedVersion(f),'1.1.0-ptr.10');console.log('Update channels isolated; newest complete PTR selected.')}).catch(e=>{console.error(e);process.exitCode=1});
