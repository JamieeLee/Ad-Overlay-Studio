// Shared effect validation, text rendering and particles.
const defaults={font:"Arial",slant:"normal",tracking:0,shadow:"#000000",opacity:100,dx:0,dy:3,blur:8,outline:"#000000",stroke:0,light:"#9a70ff",glow:0,fill:"solid",mid:"#ff73e2",end:"#59dcff",angle:90,finish:"none",pace:5,depth:0,side:"#361959",rim:0,rimColor:"#ffffff",particles:"none",pulse:"off"};
function effects(input={}){
 const f={...defaults};
 for(const k of ["shadow","outline","light","mid","end","side","rimColor"])if(/^#[a-f0-9]{6}$/i.test(input[k]))f[k]=input[k];
 for(const [key,[lo,hi]] of Object.entries({tracking:[-4,24],dx:[-24,24],dy:[-24,24],blur:[0,32],opacity:[0,100],stroke:[0,12],glow:[0,36],angle:[0,360],pace:[1,20],depth:[0,16],rim:[0,6]})){
  if(Number.isFinite(Number(input[key])))f[key]=Math.max(lo,Math.min(hi,Number(input[key])));
 }
 const choices={font:["Arial","Arial Black","Impact","Verdana","Trebuchet MS","Segoe UI","Georgia","Consolas"],slant:["normal","italic"],fill:["solid","gradient","flow","metal","spectrum","fire","molten","sludge","chrome","carbon","candy","block"],finish:["none","shine","scan","dots"],particles:["none","spark","embers","snow"],pulse:["on","off"]};
 for(const [k,list] of Object.entries(choices))if(list.includes(input[k]))f[k]=input[k];
 return f;
}
// Deterministic, seamless volcanic crust tile. Generated once per palette; no network or texture files.
const moltenTiles=new Map();
function moltenPaint(hot,middle,deep){
 const key=[hot,middle,deep].join('/');
 if(moltenTiles.has(key))return moltenTiles.get(key);
 let seed=219487;
 const random=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296};
 const W=240,H=120,points=[];
 for(let y=0;y<5;y++)for(let x=0;x<10;x++){
  points.push({x:(x+.14+random()*.72)*24,y:(y+.14+random()*.72)*24,shade:Math.floor(random()*4)});
 }
 const sites=[];
 for(let tile=-1;tile<=1;tile++)for(const p of points)sites.push({...p,x:p.x+tile*W});
 function cut(poly,nx,ny,c){
  const next=[];
  for(let i=0;i<poly.length;i++){
   const a=poly[i],b=poly[(i+1)%poly.length],da=a[0]*nx+a[1]*ny-c,db=b[0]*nx+b[1]*ny-c;
   if(da<=0)next.push(a);
   if((da<=0)!==(db<=0)){const t=da/(da-db);next.push([a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t])}
  }
  return next;
 }
 const fmt=n=>n.toFixed(2);
 const polygons=[];
 for(const p of sites){
  if(p.x < -45||p.x>W+45)continue;
  let poly=[[p.x-60,-30],[p.x+60,-30],[p.x+60,H+30],[p.x-60,H+30]];
  for(const q of sites){
   if(p===q||Math.abs(p.x-q.x)>65||Math.abs(p.y-q.y)>65)continue;
   poly=cut(poly,q.x-p.x,q.y-p.y,(q.x*q.x+q.y*q.y-p.x*p.x-p.y*p.y)/2);
   if(!poly.length)break;
  }
  if(!poly.length)continue;
  // Jagged boundaries, identical on the horizontally repeated tile.
  const d='M'+poly.map((a,i)=>{
   const b=poly[(i+1)%poly.length],mx=(a[0]+b[0])/2,my=(a[1]+b[1])/2;
   const jag=Math.sin((mx%W+W)%W*.19+my*.37)*1.6;
   const dx=b[0]-a[0],dy=b[1]-a[1],len=Math.hypot(dx,dy)||1;
   return fmt(a[0])+','+fmt(a[1])+'L'+fmt(mx-dy/len*jag)+','+fmt(my+dx/len*jag);
  }).join('L')+'Z';
  polygons.push('<path d="'+d+'" fill="url(#rock'+p.shade+')" stroke="url(#edge)" stroke-width="2.1" stroke-linejoin="round"/>');
 }
 const shades=['#252321','#39302b','#18191b','#44332c'];
 const gradients=shades.map((s,i)=>'<linearGradient id="rock'+i+'" x1="0" y1="0" x2=".28" y2="1" gradientUnits="objectBoundingBox"><stop stop-color="'+s+'"/><stop offset=".33" stop-color="#171416"/><stop offset=".77" stop-color="#3b201a"/><stop offset="1" stop-color="#73200e"/></linearGradient>').join('');
 const svg='<svg xmlns="http://www.w3.org/2000/svg" width="240" height="120" viewBox="0 0 240 120" preserveAspectRatio="none"><defs>'+gradients+
 '<linearGradient id="lava" x2=".15" y2="1"><stop stop-color="'+deep+'"/><stop offset=".48" stop-color="'+middle+'"/><stop offset=".84" stop-color="'+hot+'"/><stop offset="1" stop-color="#fffbd9"/></linearGradient>'+
 '<linearGradient id="edge" gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="0" y2="120"><stop stop-color="#75453a"/><stop offset=".32" stop-color="'+deep+'"/><stop offset=".70" stop-color="'+middle+'"/><stop offset=".95" stop-color="'+hot+'"/><stop offset="1" stop-color="#fffad4"/></linearGradient>'+
 '<filter id="grain" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency=".42 .48" numOctaves="3" seed="17" stitchTiles="stitch"/><feColorMatrix type="saturate" values="0"/></filter>'+
 '<linearGradient id="baseheat" x2="0" y2="1"><stop offset=".50" stop-color="'+middle+'" stop-opacity="0"/><stop offset=".82" stop-color="'+middle+'" stop-opacity=".32"/><stop offset=".95" stop-color="'+hot+'" stop-opacity=".72"/><stop offset="1" stop-color="#fff9cd" stop-opacity=".9"/></linearGradient></defs>'+
 '<rect width="240" height="120" fill="url(#lava)"/>'+polygons.join('')+
 '<rect width="240" height="120" filter="url(#grain)" opacity=".20" style="mix-blend-mode:overlay"/><rect width="240" height="120" fill="url(#baseheat)"/></svg>';
 const paint='url("data:image/svg+xml,'+encodeURIComponent(svg)+'")';
 if(moltenTiles.size>=24)moltenTiles.clear();
 moltenTiles.set(key,paint);return paint;
}
// Small, deterministic, self-contained liquid material. The texture is
// fixed to the text, with an independently animated gas layer in CSS.
const sludgeTiles=new Map();
function sludgePaint(hot,middle,deep){
 const key=[hot,middle,deep].join('/');
 if(sludgeTiles.has(key))return sludgeTiles.get(key);
 let seed=76291;
 const random=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296};
 const bubbles=[];
 for(let i=0;i<26;i++){
  const x=random()*240,y=10+random()*100,r=4+random()*13;
  for(const shift of [-240,0,240]){
   const cx=(x+shift).toFixed(1),cy=y.toFixed(1);
   bubbles.push('<circle cx="'+cx+'" cy="'+cy+'" r="'+r.toFixed(1)+'" fill="url(#bubble)" stroke="'+middle+'" stroke-opacity=".7" stroke-width=".8"/>');
   bubbles.push('<ellipse cx="'+(x+shift-r*.28).toFixed(1)+'" cy="'+(y-r*.39).toFixed(1)+'" rx="'+(r*.31).toFixed(1)+'" ry="'+(r*.12).toFixed(1)+'" fill="#f4ffe1" opacity=".72" transform="rotate(-22 '+cx+' '+cy+')"/>');
  }
 }
 const svg='<svg xmlns="http://www.w3.org/2000/svg" width="240" height="120" viewBox="0 0 240 120"><defs>'+
 '<linearGradient id="liquid" x2="0" y2="1"><stop stop-color="'+deep+'"/><stop offset=".18" stop-color="'+middle+'"/><stop offset=".40" stop-color="'+hot+'"/><stop offset=".57" stop-color="'+middle+'"/><stop offset=".81" stop-color="'+deep+'"/><stop offset="1" stop-color="'+middle+'"/></linearGradient>'+
 '<radialGradient id="bubble" cx=".32" cy=".25" r=".76"><stop stop-color="'+hot+'"/><stop offset=".22" stop-color="'+middle+'"/><stop offset=".55" stop-color="'+deep+'"/><stop offset=".82" stop-color="'+deep+'"/><stop offset=".94" stop-color="'+middle+'"/><stop offset="1" stop-color="'+hot+'"/></radialGradient>'+
 '</defs><rect width="240" height="120" fill="url(#liquid)"/>'+
 '<path d="M0 42 C22 42 20 13 53 18 S82 57 115 40 S150 10 181 26 S209 42 240 42 V58 C210 58 205 78 174 64 S143 49 113 64 S79 85 46 68 S18 58 0 58Z" fill="'+deep+'" opacity=".64"/>'+
 '<path d="M0 83 C25 83 28 62 55 72 S86 104 116 91 S149 71 179 85 S213 83 240 83 V109 C215 109 201 119 176 107 S140 99 116 111 S78 117 50 102 S17 109 0 109Z" fill="'+hot+'" opacity=".42"/>'+
 '<path d="M0 42 C22 42 20 13 53 18 S82 57 115 40 S150 10 181 26 S209 42 240 42" fill="none" stroke="'+hot+'" stroke-width="2.5" opacity=".78"/>'+
 bubbles.join('')+'</svg>';
 const paint='url("data:image/svg+xml,'+encodeURIComponent(svg)+'")';
 if(sludgeTiles.size>=24)sludgeTiles.clear();
 sludgeTiles.set(key,paint);return paint;
}
// Alternating woven bundles, with fine filaments and a satin resin finish.
function carbonPaint(a,b,d){
 const svg='<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24"><defs>'+
 '<linearGradient id="h" x2="0" y2="1"><stop stop-color="'+d+'"/><stop offset=".24" stop-color="'+b+'"/><stop offset=".47" stop-color="'+a+'"/><stop offset=".62" stop-color="'+b+'"/><stop offset="1" stop-color="'+d+'"/></linearGradient>'+
 '<linearGradient id="v"><stop stop-color="'+d+'"/><stop offset=".27" stop-color="'+b+'"/><stop offset=".48" stop-color="'+a+'"/><stop offset=".66" stop-color="'+b+'"/><stop offset="1" stop-color="'+d+'"/></linearGradient></defs>'+
 '<rect width="24" height="24" fill="'+d+'"/><path d="M0 0H12V12H0ZM12 12H24V24H12Z" fill="url(#h)"/><path d="M12 0H24V12H12ZM0 12H12V24H0Z" fill="url(#v)"/>'+
 '<path d="M0 2H12M0 5H12M0 8H12M0 11H12M12 14H24M12 17H24M12 20H24M12 23H24M14 0V12M17 0V12M20 0V12M23 0V12M2 12V24M5 12V24M8 12V24M11 12V24" stroke="'+d+'" stroke-width=".65" opacity=".75"/><path d="M0 0H24M0 12H24M0 24H24M0 0V24M12 0V24M24 0V24" stroke="'+d+'" stroke-width="1.2"/></svg>';
 return 'url("data:image/svg+xml,'+encodeURIComponent(svg)+'")';
}
// Curved reflected bands, unlike the regular striped metal material.
function chromePaint(a,b,d){
 const svg='<svg xmlns="http://www.w3.org/2000/svg" width="320" height="120" viewBox="0 0 320 120"><defs>'+
 '<linearGradient id="body" x2="0" y2="1"><stop stop-color="'+d+'"/><stop offset=".14" stop-color="'+a+'"/><stop offset=".28" stop-color="#ffffff"/><stop offset=".45" stop-color="'+b+'"/><stop offset=".56" stop-color="'+d+'"/><stop offset=".78" stop-color="'+a+'"/><stop offset="1" stop-color="'+d+'"/></linearGradient>'+
 '<linearGradient id="reflect" x2="0" y2="1"><stop stop-color="#ffffff"/><stop offset=".35" stop-color="'+a+'"/><stop offset=".50" stop-color="'+d+'"/><stop offset=".73" stop-color="'+b+'"/><stop offset="1" stop-color="#ffffff"/></linearGradient></defs>'+
 '<rect width="320" height="120" fill="url(#body)"/><path d="M0 44 C39 7 65 10 108 36 S170 76 215 48 S281 7 320 44 V77 C281 40 265 64 218 87 S146 79 104 60 S43 43 0 77Z" fill="url(#reflect)"/>'+
 '<path d="M0 44 C39 7 65 10 108 36 S170 76 215 48 S281 7 320 44" stroke="#ffffff" stroke-width="2.6" fill="none"/>'+
 '<path d="M0 77 C43 43 62 43 104 60 S177 110 218 87 S281 40 320 77" stroke="'+d+'" stroke-width="2.3" fill="none"/></svg>';
 return 'url("data:image/svg+xml,'+encodeURIComponent(svg)+'")';
}
// Attach a few short liquid drops to measured glyph bottoms, not to spaces or arbitrary positions.
let moltenCanvas;
function moltenDrops(line,text,sludge=false){
 for(const node of line.querySelectorAll?.('.lava-drop,.sludge-drop')||[])node.remove();
 if(!text||typeof getComputedStyle!=="function")return;
 const ctx=(moltenCanvas||=document.createElement("canvas")).getContext?.("2d");
 if(!ctx)return;
 const s=getComputedStyle(line),size=parseFloat(s.fontSize),tracking=parseFloat(s.letterSpacing)||0;
 ctx.font=s.fontStyle+" "+s.fontWeight+" "+s.fontSize+" "+s.fontFamily;
 const metrics=ctx.measureText(text),ascent=metrics.fontBoundingBoxAscent||size*.8,descent=metrics.fontBoundingBoxDescent||size*.2;
 const baseline=((parseFloat(s.lineHeight)||size*1.15)-ascent-descent)/2+ascent;
 const chars=Array.from(text),eligible=[];
 let prefix="";
 for(const char of chars){
  const w=ctx.measureText(char).width;
  if(/[A-Z0-9]/.test(char)&&w>size*.13){
   const frac=/[IT1]/.test(char)?.50:/[ELFHPNRKMAB]/.test(char)?.23:.65;
   const glyph=ctx.measureText(char);
   eligible.push({x:ctx.measureText(prefix).width+tracking*Array.from(prefix).length+w*frac,y:baseline+(glyph.actualBoundingBoxDescent||0)-size*.026});
  }
  prefix+=char;
 }
 const stride=Math.max(4,Math.ceil(eligible.length/5));
 for(let i=Math.min(1,eligible.length-1);i>=0&&i<eligible.length;i+=stride){
  const d=document.createElement("i");d.className=sludge?"sludge-drop":"lava-drop";d.setAttribute("aria-hidden","true");
  Object.assign(d.style,{left:eligible[i].x+"px",top:eligible[i].y+"px",height:(sludge ? .16+(i%4)*.055 : .095+(i%3)*.035)+"em",animationDelay:-(i*.91)+"s"});
  line.append(d);
 }
}
function stamp(n){
 n=Math.max(0,Math.ceil(n));
 return String(Math.floor(n/60)).padStart(2,"0")+":"+String(n%60).padStart(2,"0");
}
function ink(line,c,total,left,channel){
 const text=c.message.replaceAll("{remaining}",stamp(left)).replaceAll("{duration}",stamp(total)).replaceAll("{channel}",channel||"channel");
 const previous=line.dataset.ink;
 line.firstChild.nodeValue=text;
 line.dataset.ink=text;
 if(previous!==text&&(line.dataset.moltenDrips==="yes"||line.dataset.sludgeDrips==="yes"))moltenDrops(line,text,line.dataset.sludgeDrips==="yes");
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
 molten:f.fill==="molten"?moltenPaint(a,b,d):"",
 sludge:f.fill==="sludge"?sludgePaint(a,b,d):"",
 chrome:f.fill==="chrome"?chromePaint(a,b,d):"",
 carbon:f.fill==="carbon"?carbonPaint(a,b,d):"",
 candy:"radial-gradient(ellipse at 25% 22%,#ffffffd9 0%,transparent 23%),radial-gradient(ellipse at 75% 25%,#ffffffad 0%,transparent 18%),linear-gradient(180deg,"+d+" 0%,"+a+" 18%,"+b+" 48%,"+d+" 85%,"+a+" 100%)",
 block:"linear-gradient(180deg,"+a+" 0%,"+a+" 48%,"+b+" 49%,"+b+" 78%,"+d+" 100%)",
 fire:"radial-gradient(ellipse at 20% 65%,"+a+" 0%,transparent 32%),radial-gradient(ellipse at 68% 25%,#fff4bd 0%,transparent 30%),linear-gradient(115deg,"+[b,d,b,a,b,d,b].join(",")+")"};
 if(f.rim)for(let i=0;i<12;i++){
  const r=f.rim+f.stroke/2,t=i*Math.PI/6;
  layers.push((r*Math.cos(t)).toFixed(2)+"px "+(r*Math.sin(t)).toFixed(2)+"px 0 "+f.rimColor);
 }
 for(let i=1;i<=f.depth;i++)layers.push(i+"px "+i+"px 0 "+f.side);
 if(f.glow)layers.push("0 0 "+Math.ceil(f.glow/3)+"px "+f.light,"0 0 "+f.glow+"px "+f.light);
 if(f.opacity)layers.push((f.dx+f.depth)+"px "+(f.dy+f.depth)+"px "+f.blur+"px "+f.shadow+Math.round(f.opacity*255/100).toString(16).padStart(2,"0"));
 const flow=["flow","spectrum","fire"].includes(f.fill);
 line.className=["ticker","fx",flow?"flow":"",["molten","sludge","chrome","carbon","candy","block"].includes(f.fill)?f.fill:"",f.finish,f.pulse==="on"?"pulse":""].join(" ");
 Object.assign(line.style,{fontSize:c.textSize,fontWeight:c.textWeight,color:a,fontFamily:'"'+f.font+'",Arial,sans-serif',fontStyle:f.slant,letterSpacing:f.tracking+"px",textShadow:layers.join(",")||"none",webkitTextStroke:f.stroke+"px "+f.outline,paintOrder:"stroke fill"});
 line.style.setProperty("--paint",paints[f.fill]);
 line.style.setProperty("--spread",flow?"200% 100%":"100% 100%");
 line.style.setProperty("--pace",f.pace+"s");
 line.style.setProperty("--halo",f.light);
 line.style.setProperty("--lava-hot",a);
 line.style.setProperty("--lava-mid",b);
 line.style.setProperty("--lava-deep",d);
 line.dataset.moltenDrips=f.fill==="molten"&&!small?"yes":"no";
 line.dataset.sludgeDrips=f.fill==="sludge"&&!small?"yes":"no";
 line.replaceChildren(document.createTextNode(""));
 delete line.dataset.ink;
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
const screenAnchors=["top-left","top","top-right","left","center","right","bottom-left","bottom","bottom-right"];
const transitionNames=["none","fade","dissolve","slide","zoom","reveal"];
function placement(c={}){
 const position=screenAnchors.includes(c.position)?c.position:"center";
 const motion=c.motion==="static"?"static":"scroll";
 const direction=["rtl","ltr","up","down"].includes(c.direction)?c.direction:(position==="left"||position==="right"?"up":"rtl");
 const duration=n=>Math.max(.2,Math.min(10,Number.isFinite(Number(n))&&n!==""&&n!==null&&n!==undefined?Number(n):2));
 const enterEffect=transitionNames.includes(c.enterEffect)?c.enterEffect:"none";
 const enterSeconds=duration(c.enterSeconds);
 const syncTransitions=c.syncTransitions!==false;
 return {position,direction,motion,mirrorHorizontal:c.mirrorHorizontal===true,mirrorVertical:c.mirrorVertical===true,padding:Math.max(0,Math.min(500,Number.isFinite(Number(c.padding))?Number(c.padding):24)),syncTransitions,enterEffect,enterSeconds,exitEffect:syncTransitions?enterEffect:transitionNames.includes(c.exitEffect)?c.exitEffect:"none",exitSeconds:syncTransitions?enterSeconds:duration(c.exitSeconds)};
}
function anchorAxes(position){
 const i=Math.max(0,screenAnchors.indexOf(position));
 return {x:i%3-1,y:Math.floor(i/3)-1};
}
function scrollGeometry(p){
 const {x,y}=anchorAxes(p.position),vertical=["up","down"].includes(p.direction);
 // Preserve legacy side marquee orientation. Other vertical scrolls remain horizontal text.
 return {x,y,vertical,angle:vertical&&x!==0&&y===0?x*90:0};
}
function anchorLayout(p,width,height,textWidth,textHeight,preview=false){
 const {x,y}=anchorAxes(p.position);
 const rotate=p.motion==="scroll"?scrollGeometry(p).angle:p.direction==="down"?90:p.direction==="up"?-90:0;
 const tw=Math.max(1,rotate?textHeight:textWidth),th=Math.max(1,rotate?textWidth:textHeight);
 const padding=p.padding*(preview?Math.min(width/1920,height/1080):1);
 const px=x===0?0:Math.min(padding,Math.max(0,width/2-4));
 const py=y===0?0:Math.min(padding,Math.max(0,height/2-4));
 // Fit text on screen without changing its configured font size or material.
 const scale=Math.max(.001,Math.min(1,Math.max(1,width-2*px-8)/tw,Math.max(1,height-2*py-8)/th));
 return {x:width/2+x*Math.max(0,width/2-px-4-tw*scale/2),y:height/2+y*Math.max(0,height/2-py-4-th*scale/2),scale,angle:rotate};
}
function transitionTiming(p,full,endless=false){
 let enter=p.enterEffect==="none"?0:p.enterSeconds,exit=endless||p.exitEffect==="none"?0:p.exitSeconds;
 if(endless)return {enter,exit:0};
 const budget=Math.max(0,full),sum=enter+exit;
 if(sum>budget&&sum>0){const ratio=budget/sum;enter*=ratio;exit*=ratio}
 return {enter,exit};
}
function transitionAnimations(p,full,elapsed,endless=false){
 const {enter,exit}=transitionTiming(p,full,endless),out=[];
 const name=effect=>"studio"+effect[0].toUpperCase()+effect.slice(1);
 if(enter>0&&elapsed<enter)out.push(name(p.enterEffect)+" "+enter+"s ease-in-out "+(-elapsed)+"s 1 normal backwards");
 if(exit>0)out.push(name(p.exitEffect)+" "+exit+"s ease-in-out "+(full-exit-elapsed)+"s 1 reverse forwards");
 return out;
}
// Mirroring duplicates the readable text, never flips glyphs. A single reflection
// reverses travel (including opposite vertical side marquees); two restore it.
function mirroredPlacements(c){
 const p=placement(c),a=anchorAxes(p.position),reverse={rtl:"ltr",ltr:"rtl",up:"down",down:"up"};
 const result=[],seen=new Set();
 for(const h of p.mirrorHorizontal?[false,true]:[false])for(const v of p.mirrorVertical?[false,true]:[false]){
  const x=h?-a.x:a.x,y=v?-a.y:a.y;
  const position=screenAnchors[(y+1)*3+x+1];
  if(seen.has(position))continue;seen.add(position);
  result.push({...p,position,direction:h!==v?reverse[p.direction]:p.direction});
 }
 // A horizontal scroll has only three horizontal lanes; likewise vertical.
 // Deduplicate equivalent lanes moving in the same direction.
 const lanes=new Set();
 return result.filter(q=>{
  const g=scrollGeometry(q);
  const key=q.motion==="static"?q.position:[g.vertical?g.x:g.y,q.direction,g.angle].join("/");
  if(lanes.has(key))return false;lanes.add(key);return true;
 });
}
function layoutTicker(line,p,width,height,textSize){
 const g=scrollGeometry(p),tw=Number(line.offsetWidth)||1,th=Number(line.offsetHeight)||parseFloat(textSize)||1;
 line.style.setProperty("--ticker-viewport-width",width+"px");
 line.style.setProperty("--ticker-viewport-height",height+"px");
 if(p.motion==="static"){
  const a=anchorLayout(p,width,height,tw,th);
  line.style.left=a.x+"px";line.style.top=a.y+"px";
  line.style.transform="translate(-50%,-50%) rotate("+a.angle+"deg) scale("+a.scale+")";
 }else{
  line.style.transform="";
  const half=g.angle?th/2:g.vertical?tw/2:th/2;
  const cross=g.vertical?width:height,edge=Math.min(cross/2,p.padding+half);
  line.style.left=g.vertical?(g.x<0?edge+"px":g.x>0?"calc(100% - "+edge+"px)":"50%"):"0";
  line.style.top=g.vertical?"0":g.y<0?edge+"px":g.y>0?"calc(100% - "+edge+"px)":"50%";
  line.style.setProperty("--ticker-angle",g.angle+"deg");
  line.style.setProperty("--ticker-half",Math.ceil((g.angle?tw:th)/2)+24+"px");
 }
}
function tickerAnimations(p,passSeconds,full,elapsed,endless=false){
 const motion={rtl:"crossScreen",ltr:"crossScreenReverse",up:"crossVertical",down:"crossVerticalReverse"}[p.direction];
 const passes=Math.max(1,Math.ceil(full/passSeconds));
 const result=p.motion==="static"?[]:[motion+" "+passSeconds+"s linear "+(-elapsed)+"s "+(endless?"infinite":passes)+" both"];
 result.push(...transitionAnimations(p,full,elapsed,endless));
 return result.join(", ")||"none";
}
// One renderer for inline preview, local pop-out and OBS. The caller supplies
// its canvas and shared clock. A single group owns all mirrored instances.
function createTickerGroup(surface,primary,c,channel,full,elapsed=0,endless=false,dimensions){
 const passSeconds=Math.max(2,Math.min(300,Number(c.seconds)||50));
 const items=mirroredPlacements(c).map((p,i)=>{
  const line=i?document.createElement("span"):primary;
  if(i){line.setAttribute("aria-hidden","true");surface.append(line)}
  setType(line,c,full,channel);
  line.className+=" studioTicker"+(i?" mirrorTicker":"");
  return {line,p};
 });
 const layout=()=>{
  const {width,height}=dimensions();
  for(const {line,p} of items)layoutTicker(line,p,width,height,c.textSize);
 };
 layout();
 for(const {line,p} of items){
  line.style.animation="none";void line.offsetWidth;
  line.style.animation=tickerAnimations(p,passSeconds,full,elapsed,endless);
 }
 return {
  layout,
  ink(left){for(const {line} of items)ink(line,c,full,left,channel);layout()},
  dispose(){for(const {line} of items){line.style.animation="none";line.style.transform="";line.className="ticker";line.replaceChildren();if(line!==primary)line.remove?.()}}
 };
}
function displayChannel(c,t={},verified=""){
 return c.channelDisplay||t.channelDisplay||verified||t.channel||"yourchannel";
}
