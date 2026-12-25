// Original landscape, deterministic stars, trees, mountain silhouettes and railway.
let seed=94
const rand=()=> (seed=seed*16807%2147483647)/2147483647
let art='<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 660 740" preserveAspectRatio="none" aria-hidden="true"><defs><linearGradient id="dusk" x2="0" y2="1"><stop stop-color="#101c37"/><stop offset=".43" stop-color="#506783"/><stop offset=".61" stop-color="#f2a06e"/><stop offset="1" stop-color="#142b44"/></linearGradient><radialGradient id="glow"><stop stop-color="#ffbf76" stop-opacity=".78"/><stop offset="1" stop-color="#ffbd78" stop-opacity="0"/></radialGradient><linearGradient id="fog" x2="0" y2="1"><stop stop-color="#0d1829" stop-opacity="0"/><stop offset="1" stop-color="#081424"/></linearGradient></defs><rect width="660" height="740" fill="url(#dusk)"/>'
const path=(d,fill,stroke='none',w=1)=>art+='<path d="'+d+'" fill="'+fill+'" stroke="'+stroke+'" stroke-width="'+w+'"/>'
function dot(x,y,r,c){art+='<circle cx="'+x+'" cy="'+y+'" r="'+r+'" fill="'+c+'"/>'}
for(let i=0;i<120;i++)dot(rand()*660,rand()*325,rand()*1.15,'#fff1d8')
dot(516,163,141,'url(#glow)');dot(516,163,51,'#ffe4ad')
for(let i=0;i<38;i++){let x=rand()*660,y=225+rand()*145;path('M'+x+' '+y+'q40 -5 150 2l-60 1Z','#ffd7ad36')}
function ridge(points,c){
 let d='M0 750 '
 for(let i=0;i<points.length-1;i++){
  const [x,y]=points[i],[a,b]=points[i+1]
  for(let j=x;j<a;j+=5)d+='L'+j+' '+(y+(b-y)*(j-x)/(a-x)+rand()*9)+' '
 }
 path(d+'L660 750Z',c)
}
ridge([[0,325],[80,283],[200,338],[365,240],[470,316],[585,254],[660,281]],'#596683')
path('M298 285L365 240L419 284L369 264L382 283L350 262Z','#c3b5b6')
ridge([[0,350],[100,393],[307,306],[429,379],[531,346],[660,295]],'#344965')
ridge([[0,336],[125,418],[265,447],[425,420],[660,362]],'#223a53')
function pine(x,y,h,c){path('M'+x+' '+(y-h)+'l'+(-h*.18)+' '+h+'h'+(h*.36)+'Z',c)}
for(let i=0;i<126;i++){let x=rand()*660;pine(x,465-Math.abs(295-x)*.26,10+rand()*58,'#223a53')}
path('M0 426Q180 480 660 429V740H0Z','#47627a')
for(let i=0;i<140;i++){let x=rand()*660,y=443+rand()*126;path('M'+x+' '+y+'h'+rand()*65,'none','#aabaC54d',1)}
path('M0 432Q155 409 422 560L660 461V740H0Z','#14273b')
path('M0 444L660 498V517L0 463Z','#091829')
for(let i=0;i<9;i++)path('M'+(i*85)+' '+(452+i*7)+'v115h12v-115Z','#0e1e30')
for(let i=0;i<66;i++)pine(rand()*228,545,65+rand()*122,'#0e2032')
path('M0 547Q168 513 348 564L660 414V740H0Z','#0b192b')
path('M45 740Q221 542 487 487M286 740Q297 549 487 491','none','#b29579',5)
for(let i=0;i<16;i++){const t=i/16;path('M'+(468-669*t+218*t*t)+' '+(497+59*t+219*t*t)+'l'+(15+257*t)+' '+(2+31*t),'none','#070f1d',3+t*14)}
path('M449 501V353H572V505Z','#102138');path('M449 353L409 382V501L449 501Z','#1a2c42')
path('M393 387L447 326H563L590 363H445Z','#081421')
path('M457 374h101v48H457Z','#ffbd64')
for(const x of [474,500,526,551])path('M'+x+' 374v48','none','#1e2835',5)
path('M451 399h115M396 437H588M399 454H594','none','#0a1528',6)
path('M468 499v-34h24v34Z','#c9804a');dot(508,399,110,'url(#glow)')
path('M380 513V296M368 338H392','none','#0c1928',7)
dot(380,309,18,'#0b192a');dot(380,309,10,'#ffc979');dot(380,309,44,'url(#glow)')
for(let i=0;i<32;i++)pine(590+rand()*100,552,75+rand()*190,'#0b192b')
art+='<rect y="482" width="660" height="260" fill="url(#fog)"/></svg>'
document.getElementById('sky').innerHTML=art
