// Refresh only the browser input using this marquee; never create duplicate sources.
function normalizedSourcePath(value){
 try{let p=String(value||'');if(/^file:\/\//i.test(p)){const u=new URL(p);if(u.host&&u.host!=='localhost')return '';p=decodeURIComponent(u.pathname).replace(/^\/(?=[a-z]:)/i,'')}p=p.replaceAll('\\','/');return /^[a-z]:\//i.test(p)?p.toLowerCase():p}catch{return ''}
}
function sourcePathName(p){return normalizedSourcePath(p).split('/').pop()||''}
async function withOBSRequests(run){
 const host=val('host'),port=Number(val('port')),password=el('password').value;
 const parts=host.split('.').map(Number),[a,b]=parts;
 if(parts.length!==4||parts.some((x,i)=>!Number.isInteger(x)||x<0||x>255||String(x)!==host.split('.')[i])||!(host==='127.0.0.1'||a===10||a===192&&b===168||a===172&&b>=16&&b<=31)||!Number.isInteger(port)||port<1||port>65535||!password)throw Error('Configure OBS WebSocket in Connect first.');
 return new Promise((resolve,reject)=>{
  let ws,finished=false,stage=0;const pending=new Map();let timer;
  const finish=(err,result)=>{if(finished)return;finished=true;clearTimeout(timer);for(const p of pending.values())p.reject(err||Error('Connection closed'));pending.clear();try{ws?.close()}catch{};err?reject(err):resolve(result)};
  const send=(op,d)=>ws.send(JSON.stringify({op,d}));
  const request=(requestType,requestData={})=>new Promise((resolve,reject)=>{if(finished)return reject(Error('Connection closed'));const requestId=crypto.randomUUID();pending.set(requestId,{resolve,reject});send(6,{requestType,requestId,requestData})});
  try{ws=new WebSocket('ws://'+host+':'+port);timer=setTimeout(()=>finish(Error('OBS refresh timed out.')),15000);
   ws.onerror=()=>finish(Error('Could not connect to OBS.'));ws.onclose=()=>finish(Error('OBS connection closed. Check WebSocket settings.'));
   ws.onmessage=async e=>{if(finished)return;try{const {op,d}=JSON.parse(e.data);
    if(op===0&&stage===0){stage=1;const auth=d.authentication;if(!auth?.salt||!auth.challenge)throw Error('Enable OBS WebSocket authentication.');const authentication=await digest64(await digest64(password+auth.salt)+auth.challenge);if(!finished)send(1,{rpcVersion:1,eventSubscriptions:0,authentication})}
    else if(op===2&&stage===1){stage=2;try{finish(null,await run(request))}catch(e){finish(e)}}
    else if(op===7&&stage===2){const p=pending.get(d.requestId);if(!p)return;pending.delete(d.requestId);if(d.requestStatus?.result)p.resolve(d.responseData||{});else p.reject(Error(d.requestStatus?.comment||'OBS rejected the request.'))}
   }catch(e){finish(e)}};
  }catch(e){finish(e)}
 });
}
async function findMarqueeInput(request,path,name,confirmMatch){
 const {inputs=[]}=await request('GetInputList',{inputKind:'browser_source'});const exact=[],named=[];
 for(const input of inputs){const {inputSettings:s={}}=await request('GetInputSettings',{inputName:input.inputName});const p=s.is_local_file?s.local_file:(/^file:\/\//i.test(s.url||'')?s.url:'');if(!p)continue;
  const item={name:input.inputName,path:p};if(path&&normalizedSourcePath(p)===normalizedSourcePath(path))exact.push(item);else if(sourcePathName(p).toLowerCase()===name.toLowerCase())named.push(item);
 }
 if(exact.length===1)return exact[0];if(exact.length>1)throw Error('More than one OBS source uses this path. Refresh the intended source manually.');
 if(named.length===1&&confirmMatch(named[0]))return named[0];
 throw Error(named.length>1?'Multiple matching OBS sources. Refresh the intended source manually.':'No confirmed existing marquee source. Add it once or refresh it manually.');
}
let refreshingMarquee=false;
function refreshStatus(message){for(const id of ["refreshReport","refreshSourceReport"])el(id).textContent=message;}
async function refreshMarquee(){
 if(refreshingMarquee)return false;if(!imported||!savedHTML){refreshStatus('Save or link your marquee first.');return false}
 refreshingMarquee=true;refreshStatus('Looking for your existing OBS browser source…');
 try{const name=await withOBSRequests(async request=>{const item=await findMarqueeInput(request,dragURL(),linkedName,item=>confirm('Refresh OBS source “'+item.name+'” at '+item.path+'? Confirm it uses the saved marquee and any OneDrive sync has finished.'));await request('PressInputPropertiesButton',{inputName:item.name,propertyName:'refreshnocache'});return item.name});refreshStatus('OBS accepted the refresh for '+name+'. Check OBS for the Twitch connection message.');return true}
 catch(e){refreshStatus(e.message+' In OBS, right-click the existing browser source → Refresh. If not installed, use Add to OBS.');return false}
 finally{refreshingMarquee=false}
}
