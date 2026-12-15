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
 setType(text,c,90,val("channel")||"yourchannel");
 area.style.background=val("back");
 el("sampleDim").style.background="rgba(0,0,0,"+c.dimOpacity+")";
 const scale=Math.min(1,(area.clientWidth-64)/Math.max(text.offsetWidth,1),(area.clientHeight-64)/Math.max(text.offsetHeight,1));
 text.style.transform="translate(-50%,-50%) scale("+Math.max(0.001,scale)+")";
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
 selectLook("");loadCSS(c);loadEffects(c.fx);el("themeNote").textContent="Theme loaded. Save your source to keep it.";
 }catch{el("themeNote").textContent="Choose a theme JSON exported from this editor."}
};
for(const name of names){
 const [title,textColor,fx]=looks[name];
 const b=document.createElement("button");b.id="look-"+name;b.className="tile";b.onclick=()=>preset(name);
 const chip=document.createElement("span");chip.style.background="linear-gradient(115deg,"+textColor+","+(fx.mid||fx.light||fx.outline||"#a3aab8")+","+(fx.end||fx.side||fx.shadow||"#555b6a")+")";
 b.append(chip,document.createTextNode(title));el("gallery").append(b);
}
document.addEventListener("input",e=>{
 if(e.target.closest("#edit")){if(!["message","back","speed","size","dim"].includes(e.target.id))selectLook("");sample()}
});
el("cssExample").onclick=()=>{el("cssEnabled").checked=true;el("customCSS").value=".ticker { letter-spacing: 6px !important; }\n.ticker::before { filter: saturate(1.6); }";selectLook("");sample()};
el("cssClear").onclick=()=>{el("customCSS").value="";el("cssEnabled").checked=false;sample()};
window.addEventListener("resize",sample);
preset("chrome");
