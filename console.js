const $=id=>document.getElementById(id)
let cursor=0,log=[],message='',strikes=0,completed=false
const modal=document.querySelector('dialog')
function stop(){
 if('speechSynthesis' in window)speechSynthesis.cancel()
 $('listen').textContent='▷  Listen';$('spectrum').classList.remove('active')
}
function render(){
 const s=scenes[cursor]
 $('title').textContent=s.title;$('location').textContent=s.place
 $('step').textContent=cursor===3?'Arrival  /  00:03':'Transmission 0'+(cursor+1)+' / 03'
 $('lights').innerHTML=$('line').innerHTML=scenes.map((_,i)=>'<i class="'+(i<=cursor?'on':'')+'"></i>').join('')
 $('message').textContent=message
 $('spectrum').innerHTML=Array.from({length:61},(_,i)=>'<i style="height:'+(10+Math.abs(Math.cos(i*.18)*Math.sin(i*2.5))*86)+'%;animation-delay:-'+(i%11)*.12+'s"></i>').join('')
 $('count').textContent=strikes+' '+(strikes===1?'reply':'replies')
 $('choices').replaceChildren()
 for(const [i,name] of (s.choices||['Play again ↻']).entries()){
  const b=document.createElement('button')
  b.innerHTML=(cursor===3?'':'<kbd>'+(cursor===2?(i===0?'3':'?'):i+1)+'</kbd>')+name
  b.onclick=()=>{if(cursor===3)return reset();if(cursor===2&&i===0)return pulse();reply(i,name)}
  $('choices').append(b)
 }
 $('speech').hidden=cursor>=2
}
function pulse(){
 stop()
 const button=$('choices').firstChild
 button.disabled=true;button.textContent='●  Signal one'
 $('spectrum').classList.add('active')
 const timer=setTimeout(()=>{if(button.isConnected)button.textContent='●  ●  Signal two'},550)
 setTimeout(()=>{clearTimeout(timer);if(button.isConnected)reply(0,'Two pulses')},1150)
}
function reply(n,text){
 stop();log.push('You · '+text);strikes++
 const next=respond(cursor,n);cursor=next.step;message=next.text;log.push('Mara · '+message);render()
}
function reset(){stop();cursor=0;message=scenes[0].cue;log=['Mara · '+message];strikes=0;$('answer').value='';render()}
$('speech').onsubmit=e=>{e.preventDefault();const v=$('answer').value.trim();if(!v||cursor>=2)return;$('answer').value='';reply(classify(cursor,v),v)}
$('reset').onclick=reset
$('listen').onclick=()=>{
 if(!('speechSynthesis' in window))return
 if(speechSynthesis.speaking){stop();return}
 const u=new SpeechSynthesisUtterance(message)
 u.lang='en-US';u.rate=.96;u.onend=stop;u.onerror=()=>{$('listen').textContent='Text only';$('spectrum').classList.remove('active')}
 $('spectrum').classList.add('active');$('listen').textContent='Ⅱ  Stop';speechSynthesis.speak(u)
}
function show(title,items){
 $('dialogtitle').textContent=title
 $('content').replaceChildren(...items.map(text=>{const p=document.createElement('p');p.textContent=text;return p}))
 modal.showModal()
}
$('close').onclick=()=>modal.close()
$('history').onclick=()=>show('Transmission log',log)
$('help').onclick=()=>show('How to play',['Read or listen to Mara’s clues. Type a short reply or pick a station and a route. Ask for a repeat by typing “repeat”.','In the browser, the last button simulates two signals. On the phone you make two short sounds or press 3. Browser replies stay in this tab.','This is a fictional railway puzzle. Calls use Twilio speech recognition and audio processing. No caller audio is saved by the app.'])
reset()
if(!('speechSynthesis' in window))$('listen').hidden=true
fetch('/api/call').then(r=>r.json()).then(({number,configured})=>{
 if(!number&&configured){
  $('phone').textContent='Trial line for verified callers. Use the number in the judging instructions.'
  return
 }
 if(!number)throw Error()
 const a=document.createElement('a');a.className='dial';a.href='tel:'+number;a.textContent='Call '+number;$('phone').replaceChildren(a,'  Carrier rates may apply.')
}).catch(()=>{$('phone').textContent='Phone line offline. Try all three scenes in the browser.'})
const fit=()=>{
 const svg=$('sky').firstChild
 svg.setAttribute('viewBox',innerWidth<=850?'0 104 660 495':'0 0 660 740')
}
fit();addEventListener('resize',fit)

const recording=$('recording'),clip=recording.querySelector('video')
function watchCall(){
 stop()
 if(!recording.open)recording.showModal()
 clip.currentTime=0
 clip.play().catch(()=>{})
}
$('watch').onclick=watchCall
$('dismiss').onclick=()=>recording.close()
recording.onclose=()=>{
 clip.pause()
 if(location.hash==='#call')history.replaceState(null,'',location.pathname+location.search)
 $('watch').focus()
}
if(location.hash==='#call') watchCall()
addEventListener('hashchange',()=>{if(location.hash==='#call')watchCall()})
