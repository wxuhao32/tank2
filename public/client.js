const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const hud = document.getElementById('hud');
const ws = new WebSocket(location.origin.replace('http','ws'));

let state = null;
let input = {up:0,down:0,left:0,right:0,fire:0};

ws.onopen = ()=>hud.textContent='已连接服务器';
ws.onmessage = e=>{
  const msg = JSON.parse(e.data);
  if(msg.type==='state') state = msg.state;
};

window.addEventListener('keydown',e=>{
  if(e.code==='KeyW') input.up=1;
  if(e.code==='KeyS') input.down=1;
  if(e.code==='KeyA') input.left=1;
  if(e.code==='KeyD') input.right=1;
});
window.addEventListener('keyup',e=>{
  if(e.code==='KeyW') input.up=0;
  if(e.code==='KeyS') input.down=0;
  if(e.code==='KeyA') input.left=0;
  if(e.code==='KeyD') input.right=0;
});
canvas.addEventListener('mousedown',()=>input.fire=1);
canvas.addEventListener('mouseup',()=>input.fire=0);

setInterval(()=>{
  if(ws.readyState===1) ws.send(JSON.stringify({type:'input',input}));
},50);

function loop(){
  ctx.clearRect(0,0,512,512);
  if(state){
    for(const p of state.players){
      ctx.fillStyle=p.color;
      ctx.fillRect(p.x-10,p.y-10,20,20);
    }
  }
  requestAnimationFrame(loop);
}
loop();
