const assert=require('node:assert/strict')
const {classify,respond}=require('./story')
const {twiml}=require('./api/call')
const twilio=require('twilio')
const {detector}=require('./pulse')
const WebSocket=require('ws')
const server=require('./radio.cjs')
for(const [step,s,n] of [[0,'quarry',0],[0,'call the quarry',0],[0,'lantern',1],[1,'take the tunnel',1],[1,'bridge',0],[0,'quarry or lantern',-1],[1,'do not take the bridge',-1],[1,'repeat',-1],[1,'banana',-1],[0,'2',1]])assert.equal(classify(step,s),n,s)
assert.equal(respond(0,1).step,0)
assert.equal(respond(1,1).step,2)
assert.match(twiml(1,{Digits:'2'},'example.com'),/wss:..example.com\/api\/radio/)
assert.match(twiml(0,{SpeechResult:'quarry'},'example.com'),/Bridge or tunnel/)
const pulse=Buffer.alloc(160,36),rest=Buffer.alloc(160,255)
const tones=(a,b,c)=>[...Array(a).fill(pulse),...Array(b).fill(rest),...Array(c).fill(pulse)]
for(const [seq,v] of [[tones(8,16,9),true],[tones(2,15,8),false],[tones(10,1,20),false],[tones(10,130,8),false],[tones(51,14,5),false]])assert.equal(seq.some(detector()),v)
const token='unit-test-only';process.env.TWILIO_AUTH_TOKEN=token
server.listen(0,'127.0.0.1',()=>{
 const host=process.env.NIGHTLINE_HOST='127.0.0.1:'+server.address().port
 const sig=twilio.getExpectedTwilioSignature(token,'https://'+host+'/api/radio',{})
 const socket=new WebSocket('ws://'+host+'/api/radio',{headers:{'X-Twilio-Signature':sig}})
 let bytes=0,marked=false
 socket.on('open',()=>{
  socket.send(JSON.stringify({event:'start',start:{streamSid:'test'}}))
  for(const b of tones(10,21,11))socket.send(JSON.stringify({event:'media',media:{payload:b.toString('base64')}}))
 })
 socket.on('message',raw=>{
  const m=JSON.parse(raw)
  if(m.event==='media')bytes+=Buffer.from(m.media.payload,'base64').length
  if(m.event==='mark'){assert.equal(m.mark.name,'home');marked=true;socket.send(raw)}
 })
 socket.on('close',()=>{assert(marked&&bytes>10000);server.close();console.log('Intent, dialogue, signal, TwiML and signed local WebSocket tests passed')})
})
const inbound=require('./api/call')
process.env.NIGHTLINE_HOST='example.com'
process.env.TWILIO_NUMBER='+12025550101'
function simulate(data,signature){
 const url='/api/call'
 let status=200
 const headers={'x-twilio-signature':signature??twilio.getExpectedTwilioSignature(token,'https://example.com/api/call',data)}
 inbound({method:'POST',body:data,url,headers},{status(n){status=n;return this},setHeader(){},end(){}})
 return status
}
const valid={To:process.env.TWILIO_NUMBER,Direction:'inbound'}
assert.equal(simulate(valid),200)
assert.equal(simulate(valid,'invalid'),403)
assert.equal(simulate({...valid,Direction:'outbound-api'}),403)
assert.equal(simulate({...valid,To:'+12025550102'}),403)
const clientCall={Direction:'inbound',From:'client:operator'}
assert.equal(simulate(clientCall),200)
assert.equal(simulate(clientCall,'invalid'),403)
assert.equal(simulate({...clientCall,Direction:'outbound-api'}),403)
assert.equal(simulate({...clientCall,From:'anonymous'}),403)
