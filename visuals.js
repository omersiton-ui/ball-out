// The personal settings of this device: picture, camera, sound. Android keeps the same list in Visuals.java.
// A picture level: 3D pixels, short side, models, shadows, floor. AUTO is the level this device always had, and it sheds pixels under load.
const lightDevice=(navigator.deviceMemory||8)<=2||(navigator.hardwareConcurrency||8)<=2
// Match Android's HIGH lighting at native phone density. Auto can shed the
// shadow pass separately from resolution. Manual presets always take priority.
const phoneLighting=phoneScreen()&&!lightDevice&&(devicePixelRatio||1)>=2
const levels3d={
 auto:lightDevice?[1.6e6,920,'high','simple','matte']:[3e6,1440,'high',phoneLighting?'real':'simple','matte'],
 low:[1.1e6,720,'low','simple','matte'],
 medium:[2.6e6,1080,'high','simple','matte'],
 high:[5e6,1440,'high','real','matte'],
 ultra:[1.4e7,2880,'ultra','real','glossy']}
const choices={graphics:Object.keys(levels3d),models:['low','high','ultra'],shadows:['simple','real'],floor:['matte','glossy'],rate:['30','60','max'],lens:['near','normal','far']}
const setAs={graphics:'auto',rate:'max',lens:'normal',motion:true,crowd:true,flashes:localStorage.reduceFlashes!=='yes',punch:true,names:true,counter:false,
 music:localStorage.music==='no'?0:100,effects:100,voice:localStorage.voice==='no'?0:100,pads:100}
let chosen={}
try{chosen=JSON.parse(localStorage.visuals)||{}}catch{}
function setting(key){
 const v=chosen[key],list=choices[key]
 if(list)return list.includes(v)?v:setAs[key]??levels3d[setting('graphics')][{models:2,shadows:3,floor:4}[key]]
 return typeof v===typeof setAs[key]?typeof v==='number'?clamp(v,0,100):v:setAs[key]
}
// The settings the renderer asks for in every frame, read once.
let pic={}
const calmDevice=matchMedia('(prefers-reduced-motion: reduce)')
const reduced={get matches(){return calmDevice.matches||!pic.motion}}
const quietFlashes=()=>!pic.flashes||reduced.matches
function readSettings(){
 const [pixels,short]=levels3d[setting('graphics')],was=pic
 pic={pixels,short,rate:+setting('rate')||0,lens:{near:.84,normal:1,far:1.2}[setting('lens')]}
 for(const k of ['graphics','models','shadows','floor','motion','crowd','flashes','punch','names','counter'])pic[k]=setting(k)
 pic.rich=pic.models==='ultra'?'#define RICH\n#define RELIEF\n':pic.shadows==='real'||pic.floor==='glossy'?'#define RICH\n':''
 // Rules for a calm device also serve the player who asks for less motion.
 if(was.motion!==pic.motion)for(const sheet of document.styleSheets)for(const rule of sheet.cssRules)
  if(rule.media&&(rule.motionRule??=/reduced-motion: ?(\w+)/.exec(rule.media.mediaText)?.[1]))
   rule.media.mediaText=pic.motion?'(prefers-reduced-motion:'+rule.motionRule+')':rule.motionRule==='reduce'?'all':'not all'
 $('#rate').hidden=!pic.counter
 document.documentElement.style.setProperty('--padInk',.2+.8*setting('pads')/100)
 return was
}
function prefer(key,value){
 if(key==='graphics')for(const k of ['models','shadows','floor'])delete chosen[k]
 chosen[key]=value
 try{localStorage.visuals=JSON.stringify(chosen)}catch{}
 const was=readSettings()
 if(was.graphics!==pic.graphics||was.rich!==pic.rich)repicture()
 if(volumes)mixVolumes()
}
// Frames in the last half second, for the counter.
let rateFrom=0,rateFrames=0
function countRate(t){
 rateFrames++
 if(t-rateFrom<500)return
 if(pic.counter)$('#rate').textContent=Math.round(rateFrames*1000/(t-rateFrom))+' FPS'
 rateFrom=t;rateFrames=0
}
// Three volumes in front of the speaker.
let volumes=null
function mixVolumes(){
 volumes??=Object.fromEntries(['music','effects','voice'].map(k=>{const g=ctx.createGain();g.connect(ctx.destination);return [k,g]}))
 for(const k in volumes)volumes[k].gain.setTargetAtTime((setting(k)/100)**1.6,ctx.currentTime,.03)
}

// Models. LOW joins the points of a cell, ULTRA rounds every edge: both are made from the one file every player has.
function coarse({points,idx}){
 let size=0;const cells=new Map(),to=new Uint16Array(points.length/9),low=[9,9,9],high=[-9,-9,-9]
 for(let i=0;i<points.length;i+=9)for(let k=0;k<3;k++){low[k]=Math.min(low[k],points[i+k]);high[k]=Math.max(high[k],points[i+k])}
 for(let k=0;k<3;k++)size=Math.max(size,high[k]-low[k])
 for(let i=0;i<to.length;i++){
  const o=9*i,key=[0,1,2].map(k=>Math.round((points[o+k]-low[k])/size*13)).join()+points[o+6]+points[o+7]+points[o+8]
  if(!cells.has(key))cells.set(key,i);to[i]=cells.get(key)
 }
 const out=[]
 for(let i=0;i<idx.length;i+=3){const a=to[idx[i]],b=to[idx[i+1]],c=to[idx[i+2]];if(a!==b&&b!==c&&a!==c)out.push(a,b,c)}
 return mesh(points,new Uint16Array(out))
}
function rounded({points,idx}){
 const n=points.length/9,out=new Float32Array(points.length+9*idx.length),tri=new Uint32Array(4*idx.length),mid=new Map(),place=new Map(),hard=new Uint8Array(n)
 out.set(points);let count=n,at=0
 // Two normals at one place are a crease. Its edge stays straight, so no gap opens.
 for(let i=0;i<n;i++){
  const o=9*i,key=Math.round(points[o]*2e4)+','+Math.round(points[o+1]*2e4)+','+Math.round(points[o+2]*2e4),j=place.get(key)
  if(j==null)place.set(key,i)
  else if(points[o+3]*points[9*j+3]+points[o+4]*points[9*j+4]+points[o+5]*points[9*j+5]<.99)hard[i]=hard[j]=1
 }
 function half(i,j){
  const key=i<j?i*n+j:j*n+i;let m=mid.get(key)
  if(m!=null)return m
  m=count++;mid.set(key,m)
  const a=9*i,b=9*j,o=9*m;let u=0,v=0,l=0
  if(!(hard[i]&&hard[j]))for(let k=0;k<3;k++){const d=points[b+k]-points[a+k];u+=d*points[a+3+k];v-=d*points[b+3+k]}
  for(let k=0;k<3;k++){
   out[o+k]=(points[a+k]+points[b+k])/2-(u*points[a+3+k]+v*points[b+3+k])/8
   l+=(out[o+3+k]=points[a+3+k]+points[b+3+k])**2;out[o+6+k]=points[a+6+k]
  }
  l=Math.sqrt(l)||1;for(let k=3;k<6;k++)out[o+k]/=l
  return m
 }
 for(let i=0;i<idx.length;i+=3){
  const a=idx[i],b=idx[i+1],c=idx[i+2],d=half(a,b),e=half(b,c),f=half(c,a)
  tri.set([a,d,f,d,b,e,f,e,c,d,e,f],at);at+=12
 }
 return mesh(out.subarray(0,9*count),tri)
}
let shapeTurn=0 // a few parts a frame, so a change never stops the picture
function shape(p,close=true){
 if(!p.points||pic.models==='high'||pic.models==='ultra'&&!close)return p
 const k=pic.models
 return p[k]??(shapeTurn-->0?p[k]=k==='low'?coarse(p):rounded(p):p)
}

// The SETTINGS pages. The hero and the court beside them show every choice at once.
let settingsTab='visuals'
const spelled={auto:Words.t('AUTO'),low:Words.t('LOW'),medium:Words.t('MEDIUM'),high:Words.t('HIGH'),ultra:Words.t('ULTRA'),simple:Words.t('SIMPLE'),real:Words.t('REAL'),
 matte:Words.t('MATTE'),glossy:Words.t('GLOSSY'),max:Words.t('MAX'),near:Words.t('NEAR'),normal:Words.t('NORMAL'),far:Words.t('FAR'),floating:Words.t('FLOATING'),fixed:Words.t('FIXED')}
const optionRow=(name,cmd,list,now)=>'<div class="option" role="group" aria-label="'+name+'"><span>'+name+'</span>'+list.map(v=>slab(cmd,v,spelled[v]||v,'',false,v===now)).join('')+'</div>'
const optionOf=(name,key)=>optionRow(name,'set.'+key,choices[key],setting(key))
const flip=(cmd,key,name,on)=>slab(cmd,key,symbol(key)+'<span>'+name+'<small>'+(on?Words.t('ON'):Words.t('OFF'))+'</small></span>','',false,on)
const flips=list=>'<div class="settingGrid" style="--n:'+list.length+'">'+list.map(([key,name])=>flip('flip',key,name,setting(key))).join('')+'</div>'
const slide=(name,key,value,low=0,high=100)=>'<label class="option"><span>'+name+'</span><input type="range" data-slide="'+key+'" min="'+low+'" max="'+high+'" step="5" value="'+value+'"><output>'+value+'%</output></label>'
const settingPages={
 visuals:()=>optionOf(Words.t('GRAPHICS'),'graphics')+
  '<div class="optionPair">'+optionOf(Words.t('MODELS'),'models')+optionOf(Words.t('SHADOWS'),'shadows')+'</div>'+
  '<div class="optionPair">'+optionOf(Words.t('FRAME RATE'),'rate')+optionOf(Words.t('FLOOR'),'floor')+'</div>'+
  optionOf(Words.t('CAMERA'),'lens')+
  flips([['motion',Words.t('ANIMATIONS')],['crowd',Words.t('CROWD')],['flashes',Words.t('FLASHES')],['punch',Words.t('HIT ZOOM')],['counter',Words.t('SHOW FPS')]]),
 controls:()=>optionRow(Words.t('STICK'),'stickMode',['floating','fixed'],localStorage.stick||'floating')+
  slide(Words.t('AIM'),'aim',aimGain(),50,150)+slide(Words.t('BUTTONS'),'pads',setting('pads'))+
  '<div class="settingGrid" style="--n:2">'+flip('toggle','rumble',Words.t('HAPTICS'),localStorage.rumble!=='no')+flip('toggle','lab',Words.t('AIM LAB'),localStorage.lab==='yes')+'</div>'+
  strip(slab('pads',0,Words.t('EDIT CONTROLS')))+
  helper(Words.t('Swipe on open court on the right to dash. With a ball, swipe toward a teammate to pass.')+' <span class="keyHelp">'+Words.t('Keyboard: Shift and T.')+'</span>'),
 sound:()=>'<div class="settingGrid" style="--n:1">'+flip('toggle','sound',Words.t('ALL SOUND'),enabled)+'</div>'+
  slide(Words.t('MUSIC'),'music',setting('music'))+slide(Words.t('EFFECTS'),'effects',setting('effects'))+slide(Words.t('VOICE'),'voice',setting('voice')),
 game:()=>(saveProblem?'<div class="row"><span>'+saveText()+'</span>'+(saveProblem==='unreadable'?slab('resetSave',0,Words.t('RESET SAVE'),'red'):'')+'</div>':'')+
  flips([['names',Words.t('PLAYER NAMES')]])+
  strip(slab('tutorial',0,Words.t('TUTORIAL'))+slab('goto','guide',Words.t('ALL LESSONS')))+
  strip(slab('plainSettings',0,Words.t('RESET ALL SETTINGS')))+
  (ultLab.unlocked?strip(button('ultOpen',0,ultLab.active?Words.t('ULT LAB   /   TESTING ON'):Words.t('ULT LAB   /   TESTING OFF'),ultLab.active)):'')
}
const settingsSheet=()=>ultLab.open?ultLabSheet():settingPages[settingsTab]()
for(const key in choices)actions['set.'+key]=(id,value)=>{prefer(key,value);return true}
actions.flip=(id,key)=>{
 prefer(key,!setting(key))
 if(key==='crowd'&&setting(key))fx(15)
 return true
}
actions.plainSettings=async()=>{
 if(!await ask(Words.t('RESET ALL SETTINGS'),Words.t('Picture, sound and controls go back to how the game came. Your heroes, coins and bags stay.'),Words.t('RESET')))return
 chosen={}
 for(const k of ['visuals','reduceFlashes','music','voice','aim','stick','rumble','lab','controls9'])localStorage.removeItem(k)
 Object.assign(setAs,{flashes:true,music:100,voice:100})
 prefer('graphics','auto');placePads();openSheet()
}
document.addEventListener('input',e=>{
 const key=e.target.dataset?.slide,value=+e.target.value
 if(!key)return
 e.target.nextSibling.textContent=value+'%'
 if(key==='aim')localStorage.aim=value
 else{const silent=!setting('music');prefer(key,value);if(key==='music'&&silent===!!value)music()}
})
document.addEventListener('change',e=>{if(['effects','voice'].includes(e.target.dataset?.slide))fx(e.target.dataset.slide==='voice'?28:2)})
readSettings()
