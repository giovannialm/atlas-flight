'use strict'
const udp=require('node:dgram')
const refs=['latitude','longitude','psi','elevation','groundspeed'].map(n=>'sim/flightmodel/position/'+n)
function request(index,hz){
 const packet=Buffer.alloc(413)
 packet.write('RREF');packet.writeInt32LE(hz,5);packet.writeInt32LE(index,9);packet.write(refs[index],13)
 return packet
}
function read(packet,values,dates,now){
 if(packet.length<13||(packet.length-5)%8!==0||packet.toString('ascii',0,4)!=='RREF')return
 for(let offset=5;offset<packet.length;offset+=8){
  const index=packet.readInt32LE(offset),v=packet.readFloatLE(offset+4)
  if(index>=0&&index<refs.length&&Number.isFinite(v)){values[index]=v;dates[index]=now}
 }
 if(dates.every(t=>t>0&&now-t<2000))return [values[0],values[1],values[2],values[3]*3.28084,values[4]*1.943844]
}
function connect(pos,status){
 const socket=udp.createSocket('udp4'),values=[],dates=refs.map(()=>0)
 let closed=false,ready=false,last=0
 const send=hz=>refs.forEach((_,i)=>socket.send(request(i,hz),49000,'127.0.0.1'))
 const timer=setInterval(()=>{if(ready&&!closed&&Date.now()-last>5500){status('Sem dados UDP do X-Plane na porta local 49000.');send(1)}},6000)
 function close(){
  if(closed)return
  closed=true;clearInterval(timer)
  if(ready){send(0);setTimeout(()=>{try{socket.close()}catch{}},200)}
 }
 socket.on('error',()=>{if(!closed){status('UDP local indisponível');close()}})
 socket.on('message',(b,from)=>{
  if(closed||from.address!=='127.0.0.1')return
  const t=Date.now(),data=read(b,values,dates,t)
  if(data&&t-last>=750){pos(data);last=t}
 })
 socket.bind(0,'127.0.0.1',()=>{if(closed)return socket.close();ready=true;send(1)})
 return {close}
}
module.exports={connect,request,read}
