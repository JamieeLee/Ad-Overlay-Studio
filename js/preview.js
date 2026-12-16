let timer,latest;
let popupPreview;
function openPreview(duration){
 const report=msg=>{el("previewState").textContent=msg};
 const c=config();duration=Math.min(300,Math.max(2,Number(duration)||c.seconds));
 if(popupPreview&&!popupPreview.closed)popupPreview.close();
 const w=window.open("","TwitchAdMarqueePreview","popup,width=1000,height=580,resizable=yes");
 if(!w){report("Pop-up blocked. Allow pop-ups for this page and try again.");if(activeWorkspace!=="design")switchWorkspace("design");return}
 try{
  const marker={duration,background:val("back")};
  const ticket={id:"studio-local-preview",client:"preview",channel:displayChannel(c,{channel:val("channel")}),device:"",expires:0,interval:5};
  const html=render(ticket,c).replace("if(window.__studioPreview){",()=>"window.__studioPreview="+JSON.stringify(marker).replaceAll("<","\\u003c")+";\nif(window.__studioPreview){");
  w.document.open();w.document.write(html);w.document.close();w.focus();popupPreview=w;report("Local preview opened. OBS is not affected.");
 }catch(e){w.close();report("Could not open preview: "+e.message);if(activeWorkspace!=="design")switchWorkspace("design")}
}
// Independent from public release numbering: identifies the exported OBS runtime.
// Fingerprint the actual exported template, not the desktop build number.
// This is a change detector, not an authentication or integrity check.
function rendererRevision(source){
 let hash=2166136261;
 for(let i=0;i<source.length;i++)hash=Math.imul(hash^source.charCodeAt(i),16777619);
 return (hash>>>0).toString(16).padStart(8,"0");
}
const RENDERER_MARKER="<!-- Studio renderer: "+rendererRevision(template)+" -->";
function render(ticket,c){
 const safe=o=>JSON.stringify(o).replaceAll("<","\\u003c");
 return template.replace("__TICKET__",()=>safe(ticket)).replace("__CONFIG__",()=>safe(c)).replace("<!doctype html>","<!doctype html>\n<!-- Twitch Ad Overlay Studio 1.1 -->\n"+RENDERER_MARKER);
}
function attach(id,ticket){
 const link=el(id);
 if(link.href)URL.revokeObjectURL(link.href);
 link.href=URL.createObjectURL(new Blob([render(ticket,config())],{type:"text/html"}));
 link.hidden=false;
}
