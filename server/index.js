import { WebSocketServer } from 'ws';
import http from 'http';
import express from 'express';

const app = express();
app.use(express.static('../public'));

const server = http.createServer(app);
const wss = new WebSocketServer({ server });

let players = new Map();

wss.on('connection', ws=>{
  const id = Math.random().toString(36).slice(2);
  players.set(id,{id,x:256,y:256,color:'lime'});

  ws.on('message', data=>{
    const msg = JSON.parse(data);
    if(msg.type==='input'){
      const p = players.get(id);
      if(!p) return;
      const s=3;
      if(msg.input.up) p.y-=s;
      if(msg.input.down) p.y+=s;
      if(msg.input.left) p.x-=s;
      if(msg.input.right) p.x+=s;
    }
  });

  ws.on('close',()=>players.delete(id));
});

setInterval(()=>{
  const state = {players:[...players.values()]};
  const packet = JSON.stringify({type:'state',state});
  for(const c of wss.clients){
    if(c.readyState===1) c.send(packet);
  }
},50);

server.listen(process.env.PORT||3000,()=>{
  console.log('Server running');
});
