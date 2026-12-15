let current="chrome",demoTimer,cycle=0;
function getEffects(){
 const values={};
 for(const k of Object.keys(defaults))values[k]=val(k);
 return effects(values);
}
function loadEffects(f){
 for(const [k,v] of Object.entries(effects(f)))el(k).value=String(v);
 sample();
}
function sample(){
 const c=config(),text=el("sample"),area=el("stage");
 syncVars();
 previewCSS(c);
 setType(text,c,90,displayChannel(c,{channel:val("channel")}));
 area.style.background=val("back");
 el("sampleDim").style.background="rgba(0,0,0,"+c.dimOpacity+")";
 const vertical=c.position==="left"||c.position==="right",w=area.clientWidth,h=area.clientHeight;
 const p=c.padding*Math.min(w/1920,h/1080);
 const scale=Math.max(.001,Math.min(1,((vertical?h:w)-24)/Math.max(text.offsetWidth,1),((vertical?w:h)-2*p-8)/Math.max(text.offsetHeight,1)));
 const half=text.offsetHeight*scale/2;
 const x=c.position==="left"?Math.min(w/2,p+half):c.position==="right"?Math.max(w/2,w-p-half):w/2;
 const y=c.position==="top"?Math.min(h/2,p+half):c.position==="bottom"?Math.max(h/2,h-p-half):h/2;
 text.style.left=x+"px";text.style.top=y+"px";
 text.style.transform="translate(-50%,-50%) rotate("+(vertical?(c.position==="left"?-90:90):0)+"deg) scale("+scale+")";
 el("paddingPx").disabled=el("paddingRange").disabled=c.position==="center";
 el("passLength").textContent="("+c.seconds+"s)";
 queueLiveOBS();
 if(imported)prepareSave(false);
 if(latest)attach("save",latest);
 projectChanged();
}
function selectLook(name){
 current=name;
 for(const k of names)el("look-"+k).setAttribute("aria-pressed",String(k===name));
 el("lookTitle").textContent=looks[name]?.[0]||"Custom";
}
function preset(name){
 const [,color,fx]=looks[name];
 selectLook(name);
 el("color").value=color;el("weight").value="700";loadEffects(fx);
}
function shuffle(){
 const rest=names.filter(n=>n!==current);
 preset(rest[Math.floor(Math.random()*rest.length)]);
}
const messageVars={remaining:"Time left",duration:"Duration",channel:"Channel"};
function syncVars(){
 const text=el("message").value;
 for(const [key,label] of Object.entries(messageVars)){
  const active=text.includes("{"+key+"}"),button=el("var-"+key);
  button.setAttribute("aria-pressed",String(active));
  button.textContent=(active?"✓ ":"+ ")+label;
 }
 el("clearVars").disabled=!Object.keys(messageVars).some(key=>text.includes("{"+key+"}"));
}
function removeVar(text,key){
 const token="{"+key+"}";
 // Remove only the selected placeholder and the separator attached to it.
 while(text.includes(token)){
  const i=text.indexOf(token), before=text.slice(0,i),after=text.slice(i+token.length);
  if(/\s*•\s*$/.test(before))text=before.replace(/\s*•\s*$/,"")+after;
  else if(!before.trim())text=after.replace(/^\s*•\s*/,"");
  else text=before+after;
 }
 return text.trim();
}
function toggleVar(key){
 if(!Object.hasOwn(messageVars,key))return;
 const input=el("message"),token="{"+key+"}";
 if(input.value.includes(token))input.value=removeVar(input.value,key);
 else{
  const next=input.value.trimEnd()+(input.value.trim()?"  •  ":"")+token;
  if(next.length>180){el("varsNote").textContent="Message is too long to add this extra (180 characters max).";return}
  input.value=next;
 }
 el("varsNote").textContent="Click to add or remove an extra.";sample();
}
function clearVars(){
 const input=el("message");
 for(const key of Object.keys(messageVars))input.value=removeVar(input.value,key);
 el("varsNote").textContent="Extras cleared. Your message is unchanged.";sample();
}
function exportLook(){
 const data=JSON.stringify({version:1,style:config()},null,2);
 const a=el("export");
 if(a.href)URL.revokeObjectURL(a.href);
 a.href=URL.createObjectURL(new Blob([data],{type:"application/json"}));
}
el("theme").onchange=async e=>{
 try{
 const file=e.target.files[0];if(!file||file.size>32000)throw Error();
 const {style:c,version}=JSON.parse(await file.text());
 if(version!==1||typeof c.message!=="string"||!/^#[0-9a-f]{6}$/i.test(c.textColor)||!/^\d{1,3}px$/.test(c.textSize)||!Number.isFinite(c.seconds)||!Number.isFinite(c.dimOpacity)||!["400","700","900"].includes(c.textWeight))throw Error();
 for(const [id,v] of Object.entries({message:c.message.slice(0,180),size:parseInt(c.textSize),speed:c.seconds,color:c.textColor,weight:c.textWeight,dim:c.dimOpacity*100}))el(id).value=String(v);
 selectLook("");loadPlacement(c);el("channelDisplay").value=typeof c.channelDisplay==="string"?c.channelDisplay.slice(0,25):"";loadCSS(c);loadEffects(c.fx);el("themeNote").textContent="Theme loaded. Save your source to keep it.";
 }catch{el("themeNote").textContent="Choose a theme JSON exported from this editor."}
};
for(const name of names){
 const [title,textColor,fx]=looks[name];
 const b=document.createElement("button");b.id="look-"+name;b.className="tile";b.onclick=()=>preset(name);
 const chip=document.createElement("span");chip.style.background="linear-gradient(115deg,"+textColor+","+(fx.mid||fx.light||fx.outline||"#a3aab8")+","+(fx.end||fx.side||fx.shadow||"#555b6a")+")";
 b.append(chip,document.createTextNode(title));el("gallery").append(b);
}
document.addEventListener("input",e=>{
 if(e.target.closest("#edit")){
  const id=e.target.id;
  if(id==="position"){syncDirections()}
  if(id==="paddingRange")el("paddingPx").value=el("paddingRange").value;
  if(id==="paddingPx")el("paddingRange").value=String(placement({padding:val("paddingPx")}).padding);
  if(!["message","channelDisplay","back","speed","size","dim","position","direction","paddingRange","paddingPx","liveOBSTest"].includes(id))selectLook("");
  sample()
 }
});
el("cssExample").onclick=()=>{el("cssEnabled").checked=true;el("customCSS").value=".ticker { letter-spacing: 6px !important; }\n.ticker::before { filter: saturate(1.6); }";selectLook("");sample()};
el("cssClear").onclick=()=>{el("customCSS").value="";el("cssEnabled").checked=false;sample()};
function syncDirections(){
 const p=placement({position:val("position"),direction:val("direction")});
 for(const option of Array.from(el("direction").options||[])){option.hidden=(p.position==="left"||p.position==="right")?!["up","down"].includes(option.value):!["rtl","ltr"].includes(option.value);option.disabled=option.hidden}
 el("direction").value=p.direction;
}
function loadPlacement(c){const p=placement(c);el("position").value=p.position;el("direction").value=p.direction;el("paddingPx").value=el("paddingRange").value=String(p.padding);syncDirections()}
el("paddingPx").onchange=()=>{el("paddingPx").value=el("paddingRange").value=String(placement({padding:val("paddingPx")}).padding);sample()};
loadPlacement({});
window.addEventListener("resize",sample);
preset("chrome");
