const prefs=projectPrefs();el("autoSave").checked=prefs.auto===true;el("dragPath").value=typeof prefs.path==="string"?prefs.path:"";
let activeWorkspace="connect";
function switchWorkspace(name){
 if(!["connect","design","source","test"].includes(name))return;
 if(name==="source"&&!imported){name="connect";projectStatus("Connect Twitch first. Studio will generate your marquee; importing a file is only for existing users.")}
 activeWorkspace=name;
 for(const panel of document.querySelectorAll("[data-panel]"))panel.hidden=panel.dataset.panel!==name;
 for(const btn of document.querySelectorAll("[data-workspace]")){const selected=btn.dataset.workspace===name;btn.setAttribute("aria-pressed",String(selected));if(selected)btn.setAttribute("aria-current","step");else btn.removeAttribute("aria-current")}
 el("passLength").textContent="("+config().seconds+"s)";
 if(name==="design")requestAnimationFrame(sample);
 try{localStorage.setItem("jamie.overlay.workspace",name)}catch{}
 window.scrollTo({top:0,behavior:"instant"});
}
for(const btn of document.querySelectorAll("[data-workspace]"))btn.onclick=()=>switchWorkspace(btn.dataset.workspace);
projectReady=true;projectStatus();
let lastWorkspace="design";try{lastWorkspace=localStorage.getItem("jamie.overlay.workspace")||"design"}catch{}
switchWorkspace("connect");restoreProject().then(()=>{if(imported&&activeWorkspace==="connect"&&["design","source","test"].includes(lastWorkspace))switchWorkspace(lastWorkspace)});
