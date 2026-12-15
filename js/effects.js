// Shared effect validation, text rendering and particles.
const defaults={font:"Arial",slant:"normal",tracking:0,shadow:"#000000",opacity:100,dx:0,dy:3,blur:8,outline:"#000000",stroke:0,light:"#9a70ff",glow:0,fill:"solid",mid:"#ff73e2",end:"#59dcff",angle:90,finish:"none",pace:5,depth:0,side:"#361959",rim:0,rimColor:"#ffffff",particles:"none",pulse:"off"};
function effects(input={}){
 const f={...defaults};
 for(const k of ["shadow","outline","light","mid","end","side","rimColor"])if(/^#[a-f0-9]{6}$/i.test(input[k]))f[k]=input[k];
 for(const [key,[lo,hi]] of Object.entries({tracking:[-4,24],dx:[-24,24],dy:[-24,24],blur:[0,32],opacity:[0,100],stroke:[0,12],glow:[0,36],angle:[0,360],pace:[1,20],depth:[0,16],rim:[0,6]})){
  if(Number.isFinite(Number(input[key])))f[key]=Math.max(lo,Math.min(hi,Number(input[key])));
 }
 const choices={font:["Arial","Arial Black","Impact","Verdana","Trebuchet MS","Segoe UI","Georgia","Consolas"],slant:["normal","italic"],fill:["solid","gradient","flow","metal","spectrum","fire"],finish:["none","shine","scan","dots"],particles:["none","spark","embers","snow"],pulse:["on","off"]};
 for(const [k,list] of Object.entries(choices))if(list.includes(input[k]))f[k]=input[k];
 return f;
}
function stamp(n){
 n=Math.max(0,Math.ceil(n));
 return String(Math.floor(n/60)).padStart(2,"0")+":"+String(n%60).padStart(2,"0");
}
function ink(line,c,total,left,channel){
 const text=c.message.replaceAll("{remaining}",stamp(left)).replaceAll("{duration}",stamp(total)).replaceAll("{channel}",channel||"channel");
 line.firstChild.nodeValue=text;
 line.dataset.ink=text;
}
function setType(line,c,total=90,channel="channel",small=false){
 const f=effects(c.fx),layers=[];
 const color=/^#[a-f0-9]{6}$/i.test(c.textColor)?c.textColor:"#ffffff";
 const a=color,b=f.mid,d=f.end,angle=f.angle+"deg";
 const paints={
 solid:"linear-gradient("+a+","+a+")",
 gradient:"linear-gradient("+angle+","+a+","+b+","+d+")",
 flow:"linear-gradient(90deg,"+[a,b,d,b,a].join(",")+")",
 spectrum:"linear-gradient(90deg,#ff4478,#ffaf3c,#ffff73,#6fffa5,#50dfff,#996fff,#ff5bda,#ff4478)",
 metal:"linear-gradient(180deg,"+d+" 5%,"+b+" 23%,white 38%,"+a+" 48%,"+d+" 50%,"+b+" 66%,white 76%,"+d+" 95%)",
 fire:"radial-gradient(ellipse at 20% 65%,"+a+" 0%,transparent 32%),radial-gradient(ellipse at 68% 25%,#fff4bd 0%,transparent 30%),linear-gradient(115deg,"+[b,d,b,a,b,d,b].join(",")+")"};
 if(f.rim)for(let i=0;i<12;i++){
  const r=f.rim+f.stroke/2,t=i*Math.PI/6;
  layers.push((r*Math.cos(t)).toFixed(2)+"px "+(r*Math.sin(t)).toFixed(2)+"px 0 "+f.rimColor);
 }
 for(let i=1;i<=f.depth;i++)layers.push(i+"px "+i+"px 0 "+f.side);
 if(f.glow)layers.push("0 0 "+Math.ceil(f.glow/3)+"px "+f.light,"0 0 "+f.glow+"px "+f.light);
 if(f.opacity)layers.push((f.dx+f.depth)+"px "+(f.dy+f.depth)+"px "+f.blur+"px "+f.shadow+Math.round(f.opacity*255/100).toString(16).padStart(2,"0"));
 const flow=["flow","spectrum","fire"].includes(f.fill);
 line.className=["ticker","fx",flow?"flow":"",f.finish,f.pulse==="on"?"pulse":""].join(" ");
 Object.assign(line.style,{fontSize:c.textSize,fontWeight:c.textWeight,color:a,fontFamily:'"'+f.font+'",Arial,sans-serif',fontStyle:f.slant,letterSpacing:f.tracking+"px",textShadow:layers.join(",")||"none",webkitTextStroke:f.stroke+"px "+f.outline,paintOrder:"stroke fill"});
 line.style.setProperty("--paint",paints[f.fill]);
 line.style.setProperty("--spread",flow?"200% 100%":"100% 100%");
 line.style.setProperty("--pace",f.pace+"s");
 line.style.setProperty("--halo",f.light);
 line.replaceChildren(document.createTextNode(""));
 ink(line,c,total,total,channel);
 if(small)return;
 if(f.particles!=="none")for(let i=0;i<14;i++){
  const star=document.createElement("i");
  star.className="mote "+f.particles;
  star.textContent=({spark:"✦",embers:"•",snow:"❄"})[f.particles];
  star.setAttribute("aria-hidden","true");
  Object.assign(star.style,{color:i%3?f.light:"#ffffff",left:(2+(i*37)%95)+"%",top:(f.particles==="embers"?65+(i*19)%22:5+(i*43)%78)+"%",animationDelay:(-i*.73)+"s",animationDuration:(1.8+(i*7%11)/7)+"s"});
  line.append(star);
 }
}

// Shared placement and display-name helpers used by the editor and generated runtime.
function placement(c={}){
 const position=["top","center","bottom","left","right"].includes(c.position)?c.position:"center";
 const vertical=position==="left"||position==="right";
 const directions=vertical?["up","down"]:["rtl","ltr"];
 return {position,direction:directions.includes(c.direction)?c.direction:directions[0],padding:Math.max(0,Math.min(500,Number.isFinite(Number(c.padding))?Number(c.padding):24))};
}
function displayChannel(c,t={},verified=""){
 return c.channelDisplay||t.channelDisplay||verified||t.channel||"yourchannel";
}
