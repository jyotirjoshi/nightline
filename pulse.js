function expand(u){
 u=(~u)&255
 const m=(((u&15)<<3)+132)<<((u>>4)&7)
 return u&128?132-m:m-132
}
function detector(){
 let quiet=0,speech=0,armed=false,noise=120
 return chunk=>{
  let energy=0
  for(const byte of chunk)energy+=expand(byte)**2
  const rms=Math.sqrt(energy/chunk.length),ms=chunk.length/8
  if(rms>Math.max(480,noise*3)){
   if(quiet>=200&&quiet<=2200&&armed&&speech===0){speech=ms;quiet=0}
   else{if(quiet>2200)armed=false;speech+=ms;quiet=0}
   if(speech>=100&&speech<=850&&armed)return true
   if(speech>850)armed=false
  }else{
   noise=.97*noise+.03*rms;quiet+=ms
   if(quiet>=200&&speech){armed=speech>=100&&speech<=850;speech=0}
   if(quiet>2200)armed=false
  }
  return false
 }
}
module.exports={detector,expand}
