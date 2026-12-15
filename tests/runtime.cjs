const fs=require('fs'),vm=require('vm'),assert=require('assert');
const js=fs.readFileSync(require('path').join(require('os').tmpdir(),'twitch-marquee-test-runtime.js'),'utf8');const elements=new Map(),listeners={};
function elem(id){return {id,style:{setProperty(){}},dataset:{},offsetWidth:500,firstChild:null,replaceChildren(...n){this.firstChild=n[0]},append(){},setAttribute(){}}}
const document={getElementById(id){if(!elements.has(id))elements.set(id,elem(id));return elements.get(id)},createTextNode:nodeValue=>({nodeValue}),createElement:()=>elem(''),addEventListener(){},visibilityState:'visible'};
const m=new Map(),localStorage={getItem:k=>m.get(k)||null,setItem:(k,v)=>m.set(k,v),removeItem:k=>m.delete(k)};
let now=1e12;const clock=class extends Date{static now(){return now}};const ctx=vm.createContext({document,window:{addEventListener:(k,f)=>listeners[k]=f},navigator:{userAgent:'Test'},localStorage,Date:clock,setInterval:()=>1,clearInterval(){},setTimeout:()=>1,clearTimeout(){},console,URL,AbortSignal});
vm.runInContext(js,ctx);function run(x){return vm.runInContext(x,ctx)}
run(`testEvent(10,{detail:{design:{...CONFIG,seconds:50,message:'ADS {remaining}'},testStartedAt:Date.now()}})`);assert.match(document.getElementById('marquee').style.animation,/crossScreen 50s linear/);assert.equal(document.getElementById('marquee').dataset.ink,'ADS 00:10');
now+=4000;run('recoverTest(true)');assert.match(document.getElementById('marquee').style.animation,/-4s/);assert.equal(document.getElementById('marquee').dataset.ink,'ADS 00:06');
run(`testEvent(50,{detail:{design:{...CONFIG,seconds:50},testStartedAt:Date.now()}})`);assert.match(document.getElementById('marquee').style.animation,/50s linear 0s 1 both/);
run(`showAds(90,{persist:true,startedAt:Date.now(),storedDurationSeconds:90})`);now+=20000;run('recoverSavedAd(true)');assert.match(document.getElementById('marquee').style.animation,/-20s/);assert.equal(run('activeAdEndsAt-Date.now()'),70000);run('testEvent(10,{})');assert.equal(run('activeAdEndsAt-Date.now()'),70000);console.log('Runtime: exact speed, full pass, test recovery, real ad priority PASS');
