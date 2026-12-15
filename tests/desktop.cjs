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
  await assert.rejects(store.write(f.id,'unrelated'));await assert.rejects(store.read('unknown'));
  await fs.writeFile(path.join(tmp,'unrelated.html'),'keep me');const unrelated=await store.child(folder.id,'unrelated.html');await assert.rejects(store.write(unrelated.id,src));assert.equal(await fs.readFile(path.join(tmp,'unrelated.html'),'utf8'),'keep me');
  const reopened=new FileStore(path.join(tmp,'state'));await reopened.init();assert.equal((await reopened.read(f.id)).text,src);assert.equal((await reopened.list(folder.id)).length,2);
  console.log('Desktop file permissions, overwrite protection and persistence passed.');
 }finally{await fs.rm(tmp,{recursive:true,force:true})}
})().catch(e=>{console.error(e);process.exitCode=1});
