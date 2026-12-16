'use strict';
// Handle both the shifted + key and unshifted =, including numeric keypad.
function zoomCommand(input){
 if(input.type!=='keyDown'||!(input.control||input.meta)||input.alt)return null;
 if(input.key==='+'||input.key==='='||input.code==='NumpadAdd')return 1;
 if(input.key==='-'||input.key==='_'||input.code==='NumpadSubtract')return -1;
 if(input.key==='0'||input.code==='Numpad0')return 0;
 return null;
}
function installZoom(webContents){
 webContents.on('before-input-event',(event,input)=>{
  const command=zoomCommand(input);
  if(command===null)return;
  event.preventDefault();
  const current=webContents.getZoomFactor();
  const next=command===0?1:Math.max(.5,Math.min(3,current*Math.pow(1.2,command)));
  webContents.setZoomFactor(next);
 });
}
module.exports={zoomCommand,installZoom};
