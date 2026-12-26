const twilio=require('twilio')
const {scenes,respond,classify}=require('../story')
function twiml(step,body,host,tries=0){
 const xml=new twilio.twiml.VoiceResponse()
 if(tries>=8){xml.say('The line is breaking up. Please call again.');xml.hangup();return xml.toString()}
 const answer=body.Digits||body.SpeechResult||''
 let text=scenes[step].cue
 if(step<2&&answer){
  const match=respond(step,classify(step,answer))
  step=match.step;text=match.text
 }
 if(step<2){
  const gather=xml.gather({input:'speech dtmf',speechTimeout:'auto',numDigits:1,timeout:5,language:'en-US',hints:scenes[step].choices.join(', '),action:'/api/call?step='+step+'&tries='+(tries+1),method:'POST',actionOnEmptyResult:true})
  gather.say({voice:'woman'},text)
 }else{
  xml.say({voice:'woman'},scenes[2].cue)
  xml.connect().stream({url:'wss://'+host+'/api/radio'})
  xml.hangup()
 }
 return xml.toString()
}
function handler(req,res){
 const host=process.env.NIGHTLINE_HOST,token=process.env.TWILIO_AUTH_TOKEN
 if(req.method==='GET'){
  const number=process.env.PUBLISH_LINE==='yes'&&host&&token&&/^\+\d{8,15}$/.test(process.env.TWILIO_NUMBER||'')?process.env.TWILIO_NUMBER:null
  return res.status(200).json({number,configured:Boolean(host&&token&&process.env.TWILIO_NUMBER)})
 }
 if(req.method!=='POST'||!host||!token||!twilio.validateRequest(token,req.headers['x-twilio-signature']||'','https://'+host+req.url,req.body||{}))return res.status(403).end()
 // Signed Twilio Client calls arrive over WebRTC without a PSTN destination.
 const client=/^client:[^\s]+$/.test(req.body?.From||'')
 const phone=process.env.TWILIO_NUMBER&&req.body?.To===process.env.TWILIO_NUMBER
 if(req.body?.Direction!=='inbound'||(!phone&&!client))return res.status(403).end()
 const q=new URL(req.url,'https://'+host).searchParams
 const step=q.get('step')==='1'?1:0
 const tries=Number(q.get('tries')||0)
 res.setHeader('Content-Type','text/xml')
 res.end(twiml(step,req.body||{},host,tries))
}
module.exports=handler
module.exports.twiml=twiml

