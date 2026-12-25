const scenes=[
 {title:'Find the train',place:'Signal box 09',cue:'The last train has gone dark. I’m Mara, the night operator. I hear falling stones and a quarry bell. Which station should I call? Say Quarry or Lantern. Or press one for Quarry, two for Lantern.',choices:['Quarry','Lantern'],correct:0,hint:'Lantern is on the coast. That bell means the train is up in the stone pits. Try Quarry.',words:[['quarry','the quarry station','rocks stone pits','quarry bell','cory','query','corey','first','one'],['lantern','the lantern station','shore light house','coast','second','two']]},
 {title:'Choose the route',place:'Quarry station',cue:'There it is! The engine is moving. Wind has torn the bridge cables, but the tunnel signal is green. Bridge or tunnel? Press one for bridge, two for tunnel.',choices:['Bridge','Tunnel'],correct:1,hint:'The bridge cables are down. We need the covered route through the mountain.',words:[['bridge','across the bridge','one','first','high bridge'],['tunnel','the tunnel','through the mountain','underground','covered route','second','two','tunnels']]},
 {title:'Open the gate',place:'North tunnel',cue:'The gate needs two short signals. After I stop speaking, say hey, pause for half a second, then say hey again. Or press three.',choices:['Send two pulses','Repeat clue'],correct:0,hint:'Two short sounds with a little silence between them. Press three if the line is noisy.'},
 {title:'Train home',place:'Harbor terminus',cue:'I see the carriage lights! The train is home. This is Mara at signal box nine, signing off.'}
]
function tokens(s){
 return s.toLowerCase().replace(/[^a-z0-9 ]/g,' ').split(/ +/).filter(w=>w&&!['the','to','for','station','a','i','go','through','please','we','it','is','take','use','should','choose','lets','call','say'].includes(w))
}
// Nearest exemplar classifier with token and character trigram features.
function vector(s){
 const v=new Set()
 for(const w of tokens(s)){v.add(w);const t='^'+w+'$';for(let i=0;i<t.length-2;i++)v.add('~'+t.slice(i,i+3))}
 return v
}
function classify(step,input){
 const s=scenes[step],q=vector(input)
 if(/^[12]$/.test(input))return Number(input)-1
 if(!s.words||!q.size||/\b(no|not|never|avoid|don.?t|isn.?t|instead|except)\b/i.test(input))return -1
 const scores=s.words.map(group=>Math.max(...group.map(a=>{
  const d=vector(a),overlap=[...d].filter(k=>q.has(k)).length
  return overlap/Math.sqrt(q.size*d.size)
 })))
 if(Math.max(...scores)<.39||Math.abs(scores[0]-scores[1])<.16)return -1
 return scores[0]>scores[1]?0:1
}
function respond(step,choice){
 const s=scenes[step]
 if(step>=3)return {step:3,text:s.cue}
 if(choice===s.correct)return {step:step+1,text:scenes[step+1].cue}
 return {step,text:choice===-1?'I couldn’t tell which one you meant. '+s.cue:s.hint+' '+s.cue}
}
if(typeof module!=='undefined')module.exports={scenes,classify,respond}
