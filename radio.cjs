const http=require('node:http')
const fs=require('node:fs')
const path=require('node:path')
const twilio=require('twilio')
const {WebSocketServer}=require('ws')
const {detector}=require('./pulse')
const server=http.createServer((req,res)=>res.writeHead(426).end())
const wss=new WebSocketServer({server,maxPayload:65536,verifyClient({req}){
 const host=process.env.NIGHTLINE_HOST,token=process.env.TWILIO_AUTH_TOKEN
 const sig=req.headers['x-twilio-signature']
 if(!host||!token||!sig)return false
 // Twilio can sign the WebSocket URL or the HTTPS upgrade URL with a trailing slash.
 const target=host+'/api/radio'
 return ['wss://','https://'].some(protocol=>['','/'].some(suffix=>
  twilio.validateRequest(token,sig,protocol+target+suffix,{})))
}})
const clips={home:fs.readFileSync(path.join(process.cwd(),'voice/home.ulaw')),retry:fs.readFileSync(path.join(process.cwd(),'voice/retry.ulaw')),timeout:fs.readFileSync(path.join(process.cwd(),'voice/timeout.ulaw'))}
wss.on('connection',ws=>{
 let streamSid,detect=detector(),locked=false,ended=false
 const send=data=>{if(ws.readyState===1)ws.send(JSON.stringify({...data,streamSid}))}
 function play(name){
  if(!streamSid||ended)return
  locked=true;ended=name!=='retry'
  const b=clips[name]
  for(let i=0;i<b.length;i+=3200)send({event:'media',media:{payload:b.subarray(i,i+3200).toString('base64')}})
  send({event:'mark',mark:{name}})
 }
 const timers=[setTimeout(()=>{if(!locked)play('retry')},8500),setTimeout(()=>play('timeout'),24000),setTimeout(()=>ws.close(),33000)]
 ws.on('close',()=>timers.forEach(clearTimeout))
 ws.on('error',()=>ws.close())
 ws.on('message',raw=>{
  try{
   const msg=JSON.parse(raw.toString())
   if(msg.event==='start')streamSid=msg.start.streamSid
   if(!streamSid)return
   if(msg.event==='mark'){if(msg.mark.name==='retry'){locked=false;detect=detector()}else ws.close();return}
   if(msg.event==='stop')return ws.close()
   if(locked)return
   if(msg.event==='dtmf'&&msg.dtmf.digit==='3')play('home')
   if(msg.event==='media'&&detect(Buffer.from(msg.media.payload,'base64')))play('home')
  }catch{ws.close()}
 })
})
module.exports=server
