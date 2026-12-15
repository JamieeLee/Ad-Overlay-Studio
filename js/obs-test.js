async function digest64(text){
 const buf=await crypto.subtle.digest("SHA-256",new TextEncoder().encode(text));
 return btoa(String.fromCharCode(...new Uint8Array(buf)));
}
let sending=false;
async function sendOBS(seconds,fullPass=false){
 const report=msg=>{el("obsState").textContent=msg;if(seconds===null)el("obsConnectState").textContent=msg;};
 if(sending)return;
 el("obsTestConnection").textContent="Checking OBS connection…";
 const host=val("host"),port=Number(val("port")),password=el("password").value;
 const parts=host.split(".").map(Number);
 const [a,b]=parts;
 if(parts.length!==4||parts.some((x,i)=>!Number.isInteger(x)||x<0||x>255||String(x)!==host.split(".")[i])||
 !(host==="127.0.0.1"||a===10||a===192&&b===168||a===172&&b>=16&&b<=31))
 {el("obsTestConnection").textContent="Check OBS connection settings.";return report("Enter the streaming PC’s private IPv4 address or 127.0.0.1.");}
 if(!Number.isInteger(port)||port<1||port>65535||!password){el("obsConnection").open=true;el("obsTestConnection").textContent="Check OBS connection settings.";return report("Enter the OBS WebSocket port and password.")}
 sending=true;
 let ws,finished=false,timeout,stage=0,opened=false;
 const done=msg=>{
  if(finished)return;finished=true;clearTimeout(timeout);sending=false;
  if(stage<2)el("obsTestConnection").textContent="OBS authentication not confirmed. Check connection settings.";
  report(msg);if(ws)ws.close();
 };
 try{
  report("Connecting to OBS…");
  ws=new WebSocket("ws://"+host+":"+port);
  const requestId=crypto.randomUUID();
  const send=(op,d)=>ws.send(JSON.stringify({op,d}));
  const target=host+":"+port;
  function problem(){
   if(stage===2)return "Authenticated with OBS. No reply from the browser plugin.";
   if(stage===1)return "OBS responded, but the login did not finish. Verify the OBS WebSocket password.";
   if(opened)return "Socket opened without an OBS 5 greeting. Verify the port in OBS.";
   return "No WebSocket connection to "+target+". "+(host==="127.0.0.1"?"This address only works on the OBS PC. Confirm the server is enabled and the port matches.":"Try this page on the OBS PC with 127.0.0.1 and the same port. If that passes, check the LAN address and browser network permission.");
  }
  timeout=setTimeout(()=>done("Timed out. "+problem()),10000);
  ws.onopen=()=>{opened=true;report("Socket open. Waiting for OBS…")};
  ws.onclose=e=>done(e.code===4009?"OBS rejected the password. Check Tools → WebSocket Server Settings.":problem()+" (Close code "+e.code+")");
  ws.onerror=()=>{if(!finished)report("Socket error. Waiting for the close code…")};
  ws.onmessage=async e=>{
   if(finished)return;
   try{
    const {op,d}=JSON.parse(e.data);
    if(op===0&&stage===0){
     stage=1;report("OBS reached. Authenticating…");
     const auth=d.authentication;
     if(!auth?.salt||!auth.challenge)return done("Enable authentication in OBS WebSocket Server Settings first.");
     const authentication=await digest64(await digest64(password+auth.salt)+auth.challenge);
     if(!finished)send(1,{rpcVersion:1,eventSubscriptions:0,authentication});
    }else if(op===2&&stage===1){
     stage=2;
     el("obsTestConnection").textContent="Last authenticated with OBS at "+target+".";
     if(seconds===null)return done("Connected and authenticated with OBS at "+target+". No test triggered.");
     report("OBS authenticated. Sending test…");
     send(6,{requestType:"CallVendorRequest",requestId,requestData:{
      vendorName:"obs-browser",requestType:"emit_event",requestData:{
       event_name:fullPass?"JamieLinuxOverlayTestV2_Run":"JamieLinuxOverlayTestV1_"+seconds,event_data:{design:config(),testStartedAt:Date.now(),duration:seconds}
      }
     }});
    }else if(op===7&&stage===2&&d.requestId===requestId){
     if(!d.requestStatus?.result||d.responseData?.responseData?.success===false)
      return done("OBS could not relay the event. Check obs-browser and OBS WebSocket support.");
     done((seconds?"OBS accepted the "+seconds+"s test. Check your OBS preview.":"OBS accepted the stop request.")+" If nothing changes, upgrade and refresh the source.");
    }
   }catch{done("OBS handshake failed. Use OBS WebSocket 5 with authentication enabled.")}
  };
 }catch{done("Browser blocked the connection. Open the local setup file in Edge or Chrome and check network permissions.")}
}
