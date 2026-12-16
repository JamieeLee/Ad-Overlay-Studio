'use strict';
const fs=require('node:fs');
const path=require('node:path');
const modes=['auto','d3d11','d3d11on12','vulkan','software'];
function normalizeBackend(raw,legacy=true){
 return modes.includes(raw)?raw:legacy===false?'software':'auto';
}
function supportedBackend(mode,platform){
 return platform!=='win32'&&['d3d11','d3d11on12'].includes(mode)?'auto':mode;
}
function fallbackBackend(mode){return mode==='d3d11'?'software':mode==='software'?'software':'d3d11'}
function nextBackend(requested,unfinished,platform,safe=false){
 if(safe)return 'software';
 const mode=supportedBackend(requested,platform);
 if(mode===unfinished&&mode!=='auto'&&mode!=='software')return supportedBackend(fallbackBackend(mode),platform);
 return mode;
}
function applyBackend(app,mode){
 if(mode==='software')app.disableHardwareAcceleration();
 else if(mode!=='auto'){
  app.commandLine.appendSwitch('use-gl','angle');
  app.commandLine.appendSwitch('use-angle',mode);
 }
}
function startupGuard(root){
 const file=path.join(root,'studio-graphics-startup.json');
 return {
  read(){try{return normalizeBackend(JSON.parse(fs.readFileSync(file,'utf8')).backend)}catch{return null}},
  begin(backend){try{fs.mkdirSync(root,{recursive:true});fs.writeFileSync(file,JSON.stringify({backend}),{mode:0o600});return true}catch{return false}},
  clear(){try{fs.rmSync(file,{force:true})}catch{}}
 };
}
function activeBackend(renderer){
 const value=String(renderer||'');
 if(/SwiftShader|WARP|software rasterizer|Microsoft Basic Render/i.test(value))return 'software';
 if(/Direct3D11on12|D3D11on12|D3D11.?on.?12/i.test(value))return 'd3d11on12';
 if(/Vulkan/i.test(value))return 'vulkan';
 if(/Direct3D11|D3D11/i.test(value))return 'd3d11';
 if(/OpenGL/i.test(value))return 'opengl';
 if(/Metal/i.test(value))return 'metal';
 return 'unknown';
}
module.exports={modes,normalizeBackend,supportedBackend,nextBackend,applyBackend,startupGuard,activeBackend};
