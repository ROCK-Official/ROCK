// Deterrent only: blocks right-click and the usual save / inspect shortcuts
addEventListener('contextmenu',e=>{
 if(!e.target.closest('input,textarea'))e.preventDefault(); // keep paste in form boxes
});
addEventListener('keydown',e=>{
 const k=e.code,cmd=e.ctrlKey||e.metaKey;
 if(k==='F12'||(cmd&&(k==='KeyS'||k==='KeyU'))||(cmd&&(e.shiftKey||e.altKey)&&['KeyI','KeyJ','KeyC','KeyU'].includes(k)))e.preventDefault();
},true);
