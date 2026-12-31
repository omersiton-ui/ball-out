const $=s=>document.querySelector(s),all=s=>document.querySelectorAll(s)
const skillIcons=['curve','sling','decoy','boost','parry','dash','switch','yoyo','freeze','vanish','echo','jump','forget','bounce','tiny','slowair','flash','egg','cheeks','highnote']
const orbIcons=['hop','smoke','bump','dome','magnet','dive','sprint','tie','snow','boo','dance','turbo','puff','sticky','tunnel','yawn','case','wake','bite','shout']
const heroes=['ZOE','KAI','RIN','MAX','LUNA','LEO','FLUX','NANA','YETI','WISP','REMI','TALI','GOLDIE','WOBBLE','GNORM','SNOOZE','GARY','CLUCK','NIBBLES','DIVA'],skills=[Words.t('CURVE'),Words.t('SLING'),Words.t('DECOY'),Words.t('BOOST'),Words.t('PARRY'),Words.t('DASH'),Words.t('SWITCH')]
const {mat4:M,vec4:V}=glMatrix
// The game, effects and hit targets use the same visible rectangle on a phone.
const touchScreen=navigator.maxTouchPoints>0||'ontouchstart' in window||matchMedia('(pointer:coarse)').matches||/iPhone|iPod/.test(navigator.userAgent)
const phoneScreen=()=>touchScreen&&Math.min(innerWidth,innerHeight)<=560
const stage=$('#stage'),canvas=$('#scene'),gl=canvas.getContext('webgl2',{alpha:true,antialias:true})
const DECOY=32,NEUTRAL=33,ROCK=34 // a ball that is no hero: the copy of Rin, the ball of the match, the meteor. As in Bridge.java
const actors=[],balls=[],guide=[],parts=heroes.map(()=>[]),spheres=[],courts=[]
let status={},court=0,hero=1,view='home',time=0,cam,vp,fan,ground,gatePost,gateKind,breachKind,meteorKind,fire,sky,heaven,loaded=false
window.actor=(id,h,x,y,z,yaw,f,g,w,side,shield,power,orb,morph,up,hits,falls,vx,vy,gone,aim)=>actors[id]={id,h,x,y,z,yaw,f,g,w,side,shield,power,orb,morph,up,hits,falls,vx,vy,gone,aim}
window.ball=(id,h,x,y,z,spin,state,power,side,owner)=>balls[id]={id,h,x,y,z,spin,state,power,side,owner}
let cue={}
window.onLine=0 // one bit for each rival the aim touches
window.aim=(i,x,y,z,ox,oy)=>guide[i]={pt:[x,y,z],ox,oy}
window.courtFx=(x,y,z,color,power,threat,eta,lock,hint,data,warnings,flash,ballColor,actions,call,emote,dashTime,armed,dashLeft)=>cue={x,y,z,color,power,threat,eta,lock,hint,data,warnings,flash,ballColor,actions,call,emote,dashTime,armed,dashLeft}
window.hud=(blue,red,left,won,over,held,ready,charging,pick,pressure,notice,cd,dash,curve,heading,canMove,countdown)=>status={blue,red,left,won,over,held,ready,charging,pick,pressure,notice,cd,dash,curve,heading,canMove,countdown}
// Asking for a result waits for the compiler, so nothing asks before finish().
function compile(v,f,flag=''){
 const p=gl.createProgram()
 for(const [type,source] of [[gl.VERTEX_SHADER,v],[gl.FRAGMENT_SHADER,f]]){
  const s=gl.createShader(type);gl.shaderSource(s,source.replace('\n','\n'+flag));gl.compileShader(s);gl.attachShader(p,s)
 }
 gl.linkProgram(p)
 return p
}
function finish(p){
 if(gl.isContextLost())throw Error('Graphics context lost')
 if(!gl.getProgramParameter(p,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(p)||(gl.getAttachedShaders(p)||[]).map(s=>gl.getShaderInfoLog(s)).join()||'Shader link failed')
 return p
}
const link=(...source)=>finish(compile(...source))
// Points once, and one list of triangles for every level of detail behind the other. steps[level]=[first byte, how many indices]
function mesh(points,...lists){
 const vao=gl.createVertexArray(),idx=lists.length>1?new lists[0].constructor(lists.reduce((n,l)=>n+l.length,0)):lists[0],steps=[];let at=0
 for(const l of lists){steps.push([at*idx.BYTES_PER_ELEMENT,l.length]);if(l!==idx)idx.set(l,at);at+=l.length}
 gl.bindVertexArray(vao)
 for(const [target,arr] of [[gl.ARRAY_BUFFER,points],[gl.ELEMENT_ARRAY_BUFFER,idx]]){
  gl.bindBuffer(target,gl.createBuffer());gl.bufferData(target,arr,gl.STATIC_DRAW)
 }
 for(let k=0;k<3;k++){gl.enableVertexAttribArray(k);gl.vertexAttribPointer(k,3,gl.FLOAT,false,36,12*k)}
 return {vao,steps,type:idx instanceof Uint32Array?gl.UNSIGNED_INT:gl.UNSIGNED_SHORT}
}
// Many parts in one mesh, so a hero is one or two draws and not twenty. mark: joint, material and runner limb of a part, for its every point.
// spans[level][part]=[first byte, how many indices]
function assemble(list,mark){
 const from=[];let count=0
 for(const p of list){from.push(count);count+=p.points.length/9}
 const points=new Float32Array(9*count),marks=new Uint8Array(4*count),Index=count>65535?Uint32Array:Uint16Array,size=Index.BYTES_PER_ELEMENT,spans=[]
 list.forEach((p,i)=>{points.set(p.points,9*from[i]);const m=mark(p,i);for(let k=from[i];k<from[i]+p.points.length/9;k++)marks.set(m,4*k)})
 let begin=0
 const lists=list[0].lists.map((_,level)=>{
  const idx=new Index(list.reduce((n,p)=>n+p.lists[level].length,0));let at=0
  spans.push(list.map((p,i)=>{const l=p.lists[level],start=at;for(const v of l)idx[at++]=v+from[i];return [(begin+start)*size,l.length]}))
  begin+=at;return idx
 })
 const whole=mesh(points,...lists)
 gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ARRAY_BUFFER,marks,gl.STATIC_DRAW)
 gl.enableVertexAttribArray(5);gl.vertexAttribPointer(5,4,gl.UNSIGNED_BYTE,false,4,0)
 return Object.assign(whole,{spans})
}
// The lists with fewer triangles of lods.mjs, three for every model of players.bin, runners.bin and fans.bin.
let fewer
async function readFewer(){
 const r=await fetch('lods.bin?v=0954');if(!r.ok)throw Error('lods.bin')
 const b=await r.arrayBuffer(),v=new DataView(b),lists=[]
 for(let o=0;o<b.byteLength;){const n=v.getUint32(o,true);lists.push(new Uint16Array(b.slice(o+4,o+4+2*n)));o+=4+2*n}
 return i=>lists.slice(3*i,3*i+3||undefined)
}
async function read(file,rig=false){
 const r=await fetch(file+'?v=0954');if(!r.ok)throw Error(file)
 const b=await r.arrayBuffer(),few=rig===true||rig==='runners'||rig==='fans'?await fewer:null,v=new DataView(b);let offset=0
 function int(){let n=v.getUint32(offset,true);offset+=4;return n}
 function bytes(n){let p=offset;offset+=n;return b.slice(p,offset)}
 function model(){let n=int(),k=int();return {points:new Float32Array(bytes(n*36)),lists:[new Uint16Array(bytes(k*2))]}}
 const whole=p=>Object.assign(mesh(p.points,...p.lists),rig?p:{})
 if(!rig){ // a court. Its second list is without what stands right behind my own back line: seen from behind, that would hide the play. As Shapes.open
  const p=model(),[all]=p.lists,line=file==='court5.bin'?-42:-34.3
  p.lists.push(all.filter((_,i)=>[0,1,2].some(k=>{const j=9*all[i-i%3+k];return p.points[j+1]>line||Math.abs(p.points[j])>12.8})))
  return whole(p)
 }
 if(rig==='fans'){const p=model();p.lists.push(...few(-1));return whole(p)}
 if(rig==='runners'){
  const all=Array.from({length:9},(_,j)=>{const p=model();p.lists.push(...few(j-10));return p})
  limbs=all.slice(7);for(let j=0;j<7;j++)runners[j]=runnerOf(all[j])
  return
 }
 if(rig==='meteor'){spheres[ROCK]=whole(model());fire=whole(model());return}
 if(rig==='wear'){const n=int();for(let i=1;i<=n;i++)wear[i]=whole(model());return}
 if(rig==='rigs'){
  const n=int(),frames=int(),joints=int(),q=new Int16Array(bytes(24*n*frames*joints));let o=0
  for(let h=7;h<7+n;h++){
   const list=RIG.map(name=>{
    const anim=new Float32Array(16*frames)
    for(let f=0;f<frames;f++,o+=12){for(let j=0;j<12;j++)anim[16*f+j+(j/3|0)]=q[o+j]/(j<9?16384:8192);anim[16*f+15]=1}
    return {name:heroes[h]+' / '+name,anim,kit:/^(kit|sneaker|thigh|upper)/.test(name),head:name==='head',palm:name==='glove.L',glove:name.startsWith('glove'),face:0}
   })
   list.sort((a,b)=>(a.kit?0:1)-(b.kit?0:1));list.forEach((p,i)=>p.joint=i);rigs[h]=list
  }
  return
 }
 if(rig>6){ // ball-H.bin: the model and its smaller lists. WISP has no feet
  const p=model();p.stuff=6;for(let i=0;i<3;i++)p.lists.push(new Uint16Array(bytes(2*int())))
  spheres[rig]=whole(p);runners[rig]=runnerOf(p,rig!==9);return
 }
 let total=int(),poses=int()
 for(let i=0;i<total;i++){
  const name=new TextDecoder().decode(bytes(int())),part=model(),h=heroes.indexOf(name.split(' /')[0])
  part.lists.push(...few(i));part.anim=new Float32Array(bytes(poses*64));part.name=name
  part.palm=name.endsWith(" / glove.L");part.glove=name.includes(" / glove.");part.head=name.endsWith(" / head");part.kit=/ \/ (kit$|sneaker|thigh|upper arm)/.test(name)
  part.face=['','expression','entrance','focus','loss','blink'].indexOf(name.split(' / ')[1])
  part.stuff=/ball/i.test(name)?6:part.face>0?3:/forearm|glove/.test(name)?4:/sneaker/.test(name)?5:/head|braid/.test(name)?2:1
  if(name.endsWith('forearm.L'))flesh[h]=[...part.points.subarray(6,9)]
  if(name==='Match ball')spheres[NEUTRAL]=whole(part)
  else if(name==='Rin / afterimage')spheres[DECOY]=whole(part)
  else if(h>=0){if(name.endsWith('ball form'))spheres[h]=whole(part);else parts[h].push(part)}
 }
 parts.slice(0,7).forEach((list,h)=>{
  // What wears the kit, then the rest, then the faces, of which one is drawn. They share the last joint.
  list.sort((a,b)=>(a.face>0?2:a.kit?0:1)-(b.face>0?2:b.kit?0:1))
  const body=list.filter(p=>!(p.face>0));list.forEach((p,i)=>p.joint=Math.min(i,body.length))
  bodies[h]=Object.assign(assemble(list,heroMark),{kit:list.filter(p=>p.kit).length,bare:body.length,faces:Object.fromEntries(list.map((p,i)=>[p.face,i]))})
 })
}
const bodies=[]
// The heroes from NANA on come after the first picture, each in files of his own: the poses of all five in rigs.bin, his body in Classic, his ball.
// Until body and poses are here he has those of somebody of the same build in `parts` and `bodies`. The joints as they lie in rigs.bin:
const RIG=['kit','head','upper arm.L','forearm.L','thigh.L','calf.L','glove.L','sneaker.L','upper arm.R','forearm.R','thigh.R','calf.R','glove.R','sneaker.R','expression']
const STAND_IN={7:2,8:3,9:5,10:1,11:6,12:1,13:3,14:0,15:6,16:3,17:2,18:0,19:4},FLESH={7:[.969,.784,.643],10:[.486,.290,.204],11:[.663,.400,.239],14:[1,.788,.639],16:[.949,.706,.549],19:[.953,.749,.627]} // fur, scales, jelly and a ghost have no skin
const rigs=[],asked=new Set();let limbs=[],coming
// Torso, both arms, both feet. The numbers are the limbs of the vertex shader.
const runnerOf=(torso,feet=true)=>assemble([torso,limbs[0],limbs[0],...feet?[limbs[1],limbs[1]]:[]],(p,i)=>[0,0,[1,3,4,5,6][i]])
function standIn(){for(const h in STAND_IN)for(const list of [parts,bodies,spheres,runners,flesh])list[h]=list[STAND_IN[h]]}
function bring(h){
 for(const [file,rig] of [['rigs.bin','rigs'],['ball-'+h+'.bin',+h]])if(!asked.has(file)&&(loaded||rig==='rigs')){ // later() names him by a string. The ball needs what initScene brings
  asked.add(file);read(file,rig).catch(()=>setTimeout(()=>asked.delete(file),9000))
 }
}
// While nobody plays they come one after the other, the own hero first. A weak device, or one that saves data, takes only its own.
function later(){
 clearTimeout(coming)
 const few=lightDevice||navigator.connection?.saveData,h=loaded&&view!=='game'&&!document.hidden&&[hero,...few?[]:Object.keys(STAND_IN)].find(h=>h>6&&!(h+'-0' in suits&&asked.has('rigs.bin')&&asked.has('ball-'+h+'.bin')))
 if(h)suit(h,0)
 coming=setTimeout(later,3000)
}
// One pose: every joint of a hero, for the chip and one by one. The heroes of a match keep theirs for a frame, by id.
const pose16=()=>{const all=new Float32Array(16*16);return {all,of:Array.from({length:16},(_,i)=>all.subarray(16*i,16*i+16)),at:-1}}
const spare=pose16(),poses=[]
const heroMark=p=>[p.joint,p.stuff+(p.kit?8:0),0] // 8: this part wears the kit
const flesh=[],tucks=new Float32Array(10),lastPose=new Float32Array(10),runners=[],avatars=[],wear=[],wrists=[],feet=new Float32Array(40),gearPreview={h:-1,skin:0,gear:0,trail:0}
const frameTints=['#40e8ff','#ff9246','#d484ff','#ffdc4b','#73ff9e','#a1d8ff','#ff7652','#ffdd55','#9cfeff','#ff9854','#b9a2ff','#ff84ba']
const clamp=(x,a,b)=>Math.min(b,Math.max(a,x)),unit=x=>clamp(x,0,1),smooth=x=>unit(x)**2*(3-2*unit(x))
const mix=(a,b,q)=>a+(b-a)*q,deg=Math.PI/180
function ballSkin(p){
 if(p?.id===0&&view==='game'&&earnedEffects?.heroHits>=500&&!p.skin)return 42
 return p?.skin?paintKit(p):p?.signature||(p?.honors&1)?9:0
}
const ballTeam=side=>side===1?1:side===-1?2:0
const kitPaint=(h,skin)=>h>=DECOY?skin:skin?skin+64*(h+1):-1-h
let round={},frameProgram,framed,horizon=null,posePreview=null,frontTime=0,camKey='',camDir=1
window.motion=(id,out,armor,move,held,outs,catches,shatter,sx,sy,sz,emote,emoteId,skin,gear,trail,lean,turn,stride,across,plant,brake,lift,hitX,hitY,impact,captain,name,frame,echo,echoX,echoY,title,crest,fromX,fromY,honors,armorPulse,daze)=>
 Object.assign(actors[id],{out,armor,move,held,outs,catches,shatter,sx,sy,sz,emote,emoteId,skin,gear,trail,lean,turn,stride,across,plant,brake,lift,hitX,hitY,impact,captain,name,frame,echo,echoX,echoY,title,crest,fromX,fromY,honors,armorPulse,daze})
// veiled: nothing may give him away. veil: how his body looks, up to 1 half see-through, 2 not at all. state: the bits of Bridge.state. floor: how high the ground under him is.
window.ultimateState=(id,stacks,cost,armed,ward,caster,blitz,overclock,contact,cx,cy,cz,quick,spark,jig,step,veiled,veil,state,floor,grown)=>Object.assign(actors[id],{stacks,cost,armed,ward,caster,blitz,overclock,contact,cx,cy,cz,quick,spark,jig,step,veiled,veil,state,floor,grown})
// Heist, by attacking side: bars left on the rival gate and seconds its vault stays open.
window.heist=(a,b,c,d)=>Object.assign(round,{bars:[a,b],vault:[c,d]})
let sea={on:false,half:12,end:34,counts:[0,0,0,0]}
window.ships=(on,half,end,gap,blast,barrel,px,py,counts,pile)=>sea={on,half,end,gap,blast,barrel,px,py,counts,pile}
window.flight=(id,source,attack,chain,buddy,hot,flash,ability,signature,fall,ground,ultimate,grip,gx,gy,gz,progress,settle,veiled,mark,take,bulk)=>Object.assign(balls[id],{source,attack,chain,buddy,hot,flash,ability,signature,fall,ground,ultimate,grip,gx,gy,gz,progress,settle,veiled,mark,take,bulk})
window.roundState=(mode,kind,stage,viewer,now,intro,go,twist,edge,barrier,fuse,chain,crowd,groan,mvp,lab,hits,tosses,blue,red,rest,angle,cursor,paused,complete,tag,precision,extra,stars,finish,impact,strength,pickSide,pickHint,ballHint,canCall,holeX,gap,overtime)=>
 round={mode,kind,stage,viewer,now,intro,go,twist,edge,barrier,fuse,chain,crowd,groan,mvp,lab,hits,tosses,blue,red,rest,angle,cursor,paused,complete,tag,precision,extra,stars,finish,impact,strength,pickSide,pickHint,ballHint,canCall,holeX,gap,overtime}
const ident=M.create(),tmp=M.create(),joint=M.create()
function transform(x,y,z,a=0,k=1){
 const m=M.create();M.translate(m,m,[x,y,z]);M.rotateZ(m,m,a);M.scale(m,m,[k,k,k]);return m
}
function paintKit(a){
 return a.skin>=EXCLUSIVE?0:a.skin>=32?a.skin+16:a.skin>=27?a.skin+5*Math.min(2,a.grade??(a.id!=null?a.trail:0)??0):a.skin
}
// One shader source, cut to one job each. A chip is fast when it knows what it draws and nothing may drop a point.
// Only `rest` still asks what it draws: gates, nets, boxes, meteors, marks on the floor, ghosts, portraits and the roof of court 5.
const jobs={rest:'-1',floor:'0',scene:'1',land:'5',body:'2\n#define PLAIN',art:'2\n#define WORN',crowd:'2\n#define CROWD',ball:'3\n#define PLAIN',ballArt:'3',depth:'-1\n#define DEPTH',suit:'2\n#define PLAIN\n#define WORN'}
const uniforms={vp:'Matrix4fv',bones:'Matrix4fv',sunVP:'Matrix4fv',eye:'3fv',flesh:'3fv',tint:'3fv',badge:'3fv',runner:'3fv',feet:'4fv',rimTint:'4fv',limits:'2fv',opening:'2fv',
 power:'1fv',clock:'1fv',dim:'1fv',sunOn:'1fv',kind:'1iv',team:'1iv',theme:'1iv',lookCode:'1iv',ship:'1iv'}
// A value is told once. Every program takes what changed since its own last draw.
const told=Object.fromEntries(Object.keys(uniforms).map(k=>[k,{v:[],n:-1}]))
function tell(name,...v){
 const t=told[name]
 if(v[0].length)v=v[0]
 else if(v.length===t.v.length&&v.every((x,i)=>x===t.v[i]))return
 t.v=v;t.n++
}
let level=0,material=-1,passing=false,glass=false // level: 0 all triangles, 2 the fewest, 3 for shadows. passing: this is the picture for the sun. glass: whoever is half see-through
function ready(kind,team,power,code){
 tell('kind',kind);tell('team',team);tell('power',power);tell('lookCode',code)
 const job=programs[passing?'depth':told.badge.v[2]?'rest':kind===0?'floor':kind===1&&court!==5?'scene':kind===5?'land':kind===2?team===4?'crowd':code<-7?'suit':code>0?'art':'body':kind===3?code>0?'ballArt':'ball':'rest']
 gl.useProgram(job.id)
 for(const u of job.uses){
  const t=told[u.name]
  if(u.n===t.n)continue
  u.n=t.n
  if(u.matrix)gl.uniformMatrix4fv(u.at,false,t.v);else gl[u.send](u.at,t.v)
 }
}
function draw(part,m,kind,team=0,power=0,skin=0){
 tell('bones',m);ready(kind,team,power,skin)
 const s=shape(part),[from,n]=s.steps[Math.min(level,s.steps.length-1)]
 if(material!==(part.stuff||0))gl.vertexAttrib4f(5,0,material=part.stuff||0,0,0)
 gl.bindVertexArray(s.vao);gl.drawElements(gl.TRIANGLES,n,s.type,from)
}
// The exclusive skins, and the Classic of the heroes from NANA on. Each is a whole body in a file of its own (Android/tools/costumes.py), read when somebody wears it. Until it is here he is in Classic.
// Null: it is on the way. Nothing: he needs none.
const EXCLUSIVE=48,WORN=-99,suits={}
// Gear sits on the head, where such a skin has something already. It is not drawn there, and a page shows it on Classic.
const under=skin=>skin<EXCLUSIVE?skin:0
function suit(h,skin){
 if(h>6){bring(h);if(!(skin>=EXCLUSIVE))skin=0} // a look of the shop is only paint
 else if(!(skin>=EXCLUSIVE))return
 const key=h+'-'+skin
 if(!(key in suits)){
  suits[key]=null
  fetch('skin-'+key+'.bin?v=0954').then(r=>r.ok?r.arrayBuffer():Promise.reject(Error(key))).then(b=>{suits[key]=tailor(b)}).catch(()=>setTimeout(()=>delete suits[key],9000))
 }
 return h>6&&!rigs[h]?null:suits[key]
}
// Points of 20 bytes, kept column by column. Then the lists: four levels of detail and, if he has eyes of his own, five faces. Written by lods.mjs.
function tailor(b){
 const [n,...counts]=new Uint32Array(b,0,10),vao=gl.createVertexArray(),lists=[],from=new Uint8Array(b),points=new Uint8Array(20*n);let at=0,o=40,last=0
 for(const k of counts){lists.push([at*2,k]);at+=k}
 for(const c of [0,1,2,3,4,5,8,9,10,12,13,14,16,17,19])for(let j=c;j<20*n;j+=20)points[j]=from[o++]
 const index=Uint16Array.from({length:at},(_,i)=>last=last+from[o+i]+256*from[o+at+i]&65535)
 gl.bindVertexArray(vao)
 gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ARRAY_BUFFER,points,gl.STATIC_DRAW)
 for(const [i,size,type,unit,start] of [[0,3,gl.HALF_FLOAT,false,0],[1,3,gl.BYTE,true,8],[2,3,gl.UNSIGNED_BYTE,true,12],[5,4,gl.UNSIGNED_BYTE,false,16]]){
  gl.enableVertexAttribArray(i);gl.vertexAttribPointer(i,size,type,unit,20,start)
 }
 gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,index,gl.STATIC_DRAW)
 gl.bindVertexArray(null)
 return {vao,steps:lists.slice(0,4).filter(l=>l[1]),faces:[null,...lists.slice(4)]}
}
const drawSpan=(s,first,last)=>gl.drawElements(gl.TRIANGLES,(last[0]-first[0])/(s.type===gl.UNSIGNED_INT?4:2)+last[1],s.type,first[0])
// A hero in the pose that is in `m`. code: his paint, everywhere: also on what is no kit.
function drawHero(h,m,kind,power,code,everywhere,face,worn){
 tell('bones',m)
 if(worn){
  const [from,n]=worn.steps[Math.min(level,worn.steps.length-1)],own=worn.faces[face]
  ready(kind,0,power,code);gl.bindVertexArray(worn.vao);gl.drawElements(gl.TRIANGLES,n,gl.UNSIGNED_SHORT,from)
  if(own[1]){gl.drawElements(gl.TRIANGLES,own[1],gl.UNSIGNED_SHORT,own[0]);return}
 }
 const s=wholeHero(h),spans=s.spans[Math.min(level,s.spans.length-1)],at=s.faces[face],end=at===s.bare?at:s.bare-1
 gl.bindVertexArray(s.vao)
 if(worn){ready(kind,0,power,-1-h);drawSpan(s,spans[at],spans[at]);return}
 const split=code>0&&!everywhere // a Classic kit is told apart by the mark
 ready(kind,0,power,code);drawSpan(s,spans[0],spans[split?s.kit-1:end])
 if(split){ready(kind,0,power,0);drawSpan(s,spans[s.kit],spans[end])}
 if(at>end)drawSpan(s,spans[at],spans[at])
}
// How far the surface of a level may be off, as in lods.mjs. On the screen that stays below a pixel.
const WRONG=[.010,.024]
function detail(x,y,z,k=1){
 if(passing)return pic.models==='ultra'?2:3
 const dense=drawnHeight/2*Math.hypot(vp[1],vp[5],vp[9])*k/Math.max(.1,vp[3]*x+vp[7]*y+vp[11]*z+vp[15])
 return Math.min(2,(dense*WRONG[1]<1?2:dense*WRONG[0]<1?1:0)+(pic.models==='low'?1:0))
}
// Is a ball of radius r around this point on the picture?
function inSight(x,y,z,r){
 const w=vp[3]*x+vp[7]*y+vp[11]*z+vp[15]
 return w>-r&&[0,1].every(i=>Math.abs(vp[i]*x+vp[4+i]*y+vp[8+i]*z+vp[12+i])<w+r*(1+Math.hypot(vp[i],vp[4+i],vp[8+i])))
}
// Nothing nearer than n is drawn: a near plane there, with the depth that everything else has. Zero takes it away.
function cut(n){
 if(!n){tell('vp',vp);gl.depthRange(0,1);return}
 const m=M.clone(vp),a=-(m[2]*m[3]+m[6]*m[7]+m[10]*m[11]),b=m[14]+a*m[15],far=b/(a+1),A=-(far+n)/(far-n),k=-2*far*n/(far-n)/b
 for(let i=2;i<16;i+=4)m[i]=k*m[i]+(k*a-A)*m[i+1]
 tell('vp',m);gl.depthRange((1-a+b/n)/2,1)
}
function posePart(p,a){
 if(a.rig){const at=16*(p.limb??=dancePart(p.name));joint.set(danceRig.subarray(at,at+16));return}
 const f=16*a.f,g=16*a.g,w=a.w,t=p.anim
 if(a.stride>0){
  const idle=a.held<0?0:242*16
  for(let j=0;j<16;j++)joint[j]=mix(t[idle+j],mix(mix(t[f+j],t[g+j],w),mix(t[f+384+j],t[g+384+j],w),a.across),a.stride)
 }else for(let j=0;j<16;j++)joint[j]=mix(t[f+j],t[g+j],w)
 if(a.jig>0){const at=16*(p.limb??=dancePart(p.name));for(let j=0;j<16;j++)joint[j]=mix(joint[j],danceRig[at+j],a.jig)}
}
const rival=a=>soloMode(round.kind)?a.id!==0:a.side!==1
// 0 beside the camera, 1 at the far end of the court
const away=a=>unit((Math.hypot(a.x-cam.eye[0],a.y-cam.eye[1])-14)/48)
const grownBy=[] // Person.figure of every player, but it takes a moment
const growOn=dt=>{for(const a of actors)grownBy[a.id]=mix(a.grown||1,grownBy[a.id]||1,Math.exp(-dt*8))}
const tall=a=>(grownBy[a.id]||1)*(a.id===round.viewer||view!=='game'?1:1+.25*away(a))
const heroLight=[[.15,.9,.95],[1,.74,.16],[1,.28,.66],[1,.47,.12],[.68,.42,1],[.72,.94,1],[.25,1,.75],[1,.6,.52],[.5,.7,1],[.45,1,.38],[.88,.35,1],[.8,1,.18],[1,.62,.2],[1,.3,.42],[.62,.85,.3],[.85,.68,.5],[.25,.8,.68],[1,.92,.72],[.98,.7,.35],[.62,.36,1]]
let frameCount=0
const clear=[] // by player, 0 to 1
const inWay=a=>view==='game'&&clear[a.id]||0
const sheer=a=>a.veil>0&&a.veil<2||inWay(a)>0 // one can see through him
// A teammate between the lens and my hero turns half see-through: nobody can dodge with a hero they cannot see. Never a rival, that would say GHOST TIME. As Stage.camera.
function clearWay(dt){
 const me=actors[round.viewer]||actors[0],[ex,ey]=cam.eye,dx=cam.subject[0]-ex,dy=cam.subject[1]-ey,l=Math.hypot(dx,dy)||1
 for(const a of actors){
  const x=a.x-ex,y=a.y-ey,t=(x*dx+y*dy)/l
  const on=round.mode<3&&a!==me&&a.side===me.side&&!soloMode(round.kind)&&t>0&&t<l+.1&&Math.abs(x*dy-y*dx)/l<.95
  clear[a.id]=clamp((clear[a.id]||0)+(on?7:-7)*dt,0,1)
 }
}
// The middle of the head of a hero who stands.
const headOf=h=>rigs[h]?.find(p=>p.head).anim[14]??1.93
// Where the place over his head begins, for his name and his sticker, as Stage.top: over the hair of YETI, WISP and TALI.
const overHead=h=>({8:3.19,9:3.12,11:3.47,13:3.60,14:2.67,18:2.50,19:3.64})[h]||3.10
function athlete(a,show=false,ghost=false){
 if(a.out||a.orb&&a.morph<=0||a.veil>1&&!passing)return // of a rival who vanished only the shadow stays
 const own=suit(a.h,a.skin),worn=own||rigs[a.h]&&suits[a.h+'-0'],joints=worn&&rigs[a.h]||parts[a.h]
 if(show&&view==='setup'&&a.h>6&&!worn)return // on a page nobody stands in for him
 tell('flesh',worn&&a.h>6?FLESH[a.h]||[-1,-1,-1]:flesh[a.h])
 let {x,y,z,yaw}=a,k=a.runwayScale||1,squash=1,pitch=0,tilt=0
 z+=.018*Math.sin(time*4.78+(a.id||0))
 if(!show){
  z+=a.lift+(a.stride||0)*(.010+.009*Math.cos(4*Math.PI*a.w/24+4*Math.PI*(a.f-146)/24))+.052*Math.max(a.plant,a.brake)
  if(a.morph>0){
   const hit=1-a.morph/.62,recoil=Math.sin(Math.PI*unit(hit/.66)),fold=smooth((hit-.24)/.44),force=Math.max(.59,a.impact)
   k=1-fold;x+=a.hitX*recoil*.83*force;y+=(a.hitY||-a.side)*recoil*.68*force
   z+=.46*recoil+.71*fold;tilt=a.side*18*recoil*(a.hitX+.33);pitch=-31*recoil*force*(a.hitY*a.side<=0?1:-1)
   yaw+=(a.id%2?-1:1)*fold*2.85;squash=1-.24*recoil+.12*Math.sin(hit*14)
  }else if(a.up>0){
   const up=1-a.up/.84,rise=smooth((up-.24)/.34),air=unit((up-.28)/.51)
   k=rise+.12*Math.sin(Math.PI*unit((up-.4)/.32));z+=.94*Math.sin(air*Math.PI)+.6*(1-rise)
   squash=1+.21*Math.sin(air*Math.PI)-.23*Math.sin(Math.PI*unit((up-.745)/.2));yaw-=1.6*(1-rise)
  }
  if(k<.025)return
 }
 const root=transform(x,y,z,yaw,k)
 if(!show){
  M.rotateX(root,root,deg*(pitch-22*a.lift));M.rotateY(root,root,tilt*deg)
  M.scale(root,root,[1/Math.sqrt(squash),1/Math.sqrt(squash),squash])
  if(!a.power&&!(a.f>=289&&a.f<315)){
   M.rotateY(root,root,-(6.5+5*a.plant-7*a.brake)*a.lean*deg)
   M.rotateX(root,root,(4.2+9*a.plant-13*a.brake)*a.turn*deg)
  }
 }
 if(!show&&!ghost&&view==='game'&&cam&&a.id!==round.viewer){
  const far=away(a)
  tell('rimTint',...(rival(a)?[1,.17,.30]:[.16,.60,1]),rival(a)?mix(.14,.32,far):mix(.50,.96,far))
 }
 if(!show&&(cam||heroLesson)){const grow=tall(a);M.scale(root,root,[grow,grow,grow])}
 if(a.jig>0)danceJig(a.h,a.emoteId,a.step)
 const face=a.face?a.face:a.jig>0||a.studio||a.intro||show&&a.f>=104&&a.f<123||a.f>=315&&a.f<347||a.f>=379?2:a.f>=347?4:a.morph>0||a.f>=242&&a.f<289?3:(time+a.h*.48)%3.75<.09?5:1
 // The picture for the sun was just made of the same pose.
 const live=!show&&!ghost,m=live?poses[a.id]??=pose16():spare,kept=live&&m.at===frameCount
 const drawn=show||passing||(ghost||glass===sheer(a))&&inSight(x,y,z+1.7*k,3.4*k);level=detail(x,y,z+1.5*k,k)
 for(const p of joints)if(!kept&&(!(p.face>0)||p.face===face)){posePart(p,a);M.multiply(m.of[p.joint],root,joint)}
 m.at=frameCount
 if(drawn){
  if(worn)tell('runner',0,unit(a.stride||0),0)
  drawHero(a.h,m.all,ghost?6:2,ghost?unit(a.echo*2.2):0,own&&a.skin>=EXCLUSIVE?WORN:kitPaint(a.h,paintKit(a)),a.skin>=42&&a.skin<EXCLUSIVE,face,worn)
 }
 for(const p of joints)if(p.head||p.palm||p.glove){
  const tmp=m.of[p.joint]
  if(p.head&&!ghost&&drawn){
   if(wear[a.gear]&&!(a.skin>=EXCLUSIVE))draw(wear[a.gear],tmp,2)
   const costume=wear[[22,21,20,18,15,17,16,18,16,17,12,22][a.skin-20]??(a.skin<32?a.skin+4:a.skin-8)];if(a.skin>=10&&a.skin<EXCLUSIVE&&costume)draw(costume,tmp,2)
  }
  if(!show&&!ghost&&!passing&&!glass&&a.quick&&p.glove)fxQuick(tmp[12],tmp[13],tmp[14],a.id)
  if(!ghost&&p.palm){
   if(show&&a.displayBall){
    const at=[tmp[12]-(a.dancing?.035:.085)*k,tmp[13]+(a.dancing?0:.068)*k,tmp[14]+(a.dancing?.48:.596)*k]
    draw(spheres[a.h],transform(...at,(12+19*Math.sin(time*1.65))*deg,1.13*k),3,1,.2,kitPaint(a.h,ballSkin(a)))
    if(a.skin>=EXCLUSIVE&&!passing&&!(unveil?.dark>0)){
     const [x,y,z]=at,seen=pageView.target&&!unveil?pageView:{eye:[x,y-18,z],target:at} // a flat picture is seen straight from the front
     fxAxes(seen);aura(a.h,a.skin,at,1.13*k,true,seen.eye);fxFlush()
    }
   }
   else if(!show&&a.held>=0)wrists[a.id]=[tmp[12]-.035*Math.cos(a.yaw),tmp[13]-.026*Math.sin(a.yaw),tmp[14]]
  }
 }
 tell('rimTint',0,0,0,0);level=0
}
// The size of the last drawn frame. Asking the page for it between two writes would force a layout every time.
let stageWide=0,stageTall=0
function project([x,y,z]){
 const m=vp,w=m[3]*x+m[7]*y+m[11]*z+m[15]
 return w>.1?[((m[0]*x+m[4]*y+m[8]*z+m[12])/w+1)*stageWide/2,(1-(m[1]*x+m[5]*y+m[9]*z+m[13])/w)*stageTall/2,w]:null
}
// The camera can be outside the playable half when following a back-line
// throw, a rolling ball, or a replay. Cull the entire intervening stand.
function standVisible(eye,axis,side,edge){
 return !eye||eye[axis]*side<edge-.65
}
// All spectators in one draw. Per seat: x, y, z, turn, then tilt, nod and side (1 our end, 2 the rivals).
const crowd=[0,1,2].map(()=>new Float32Array(160*7)) // one list for every level of detail
let crowdSeats
function seatCrowd(){
 gl.bindVertexArray(fan.vao);crowdSeats=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,crowdSeats);gl.bufferData(gl.ARRAY_BUFFER,3*crowd[0].byteLength,gl.DYNAMIC_DRAW)
 for(const i of [3,4]){gl.enableVertexAttribArray(i);gl.vertexAttribDivisor(i,1)}
 gl.bindVertexArray(null)
}
function drawCrowd(crowdLevel,groan,eye,home,near){
 const n=home?(court===5?42:34):sea.end,w=home?(court===5?16:12):sea.half,deck=!home&&sea.on // crew stands on the side decks, clear of the sea and masts
 const seats=[0,0,0]
 function show(x,y,z,angle,side,tilt=0,nod=0){
  const d=vp[3]*x+vp[7]*y+vp[11]*z+vp[15]
  if(d<near||Math.abs(vp[0]*x+vp[4]*y+vp[8]*z+vp[12])>d+.9)return
  const l=detail(x,y,z);crowd[l].set([x,y,z,angle,tilt,nod,side],7*seats[l]++)
 }
 for(let side of [-1,1]){
  if(standVisible(eye,1,side,n))for(let row=0;row<2;row++)for(let j=-7;j<=7;j++){
   const beat=time*5.2+j*.74+row*1.8+side,sad=(j+row+9)%2?groan:0
   const z=1.52+row*1.36+Math.abs(Math.sin(beat))*(.18+.57*crowdLevel)*(1-sad)-.22*sad
   show(j*1.58+row*.56,side*(n+1.48+row*1.55),z,side===1?0:Math.PI,side<0?1:2,.18*Math.sin(beat),.44*sad)
  }
  if(standVisible(eye,0,side,w))for(let i=-Math.floor(n/2.55);i<=Math.floor(n/2.55);i++){
   const y=i*2.55
   if(court===5&&Math.abs(Math.abs(y)-16)<4)continue
   if(deck&&(Math.abs(y)<sea.gap+.5||Math.abs(Math.abs(y)-n*.5)<1.6))continue
   show(side*(w+(deck?4.4:1.6)),y,1.54+(.24+.58*crowdLevel)*Math.abs(Math.sin(time*5+i*.83))*(i%2?1-groan:1),-side*Math.PI/2,y<0?1:2)
  }
 }
 if(!pic.crowd)return
 tell('bones',ident);ready(2,4,0,0);gl.bindVertexArray(fan.vao);gl.bindBuffer(gl.ARRAY_BUFFER,crowdSeats)
 seats.forEach((n,l)=>{
  if(!n)return
  const at=l*crowd[l].byteLength,[from,count]=fan.steps[l]
  gl.bufferSubData(gl.ARRAY_BUFFER,at,crowd[l].subarray(0,7*n))
  gl.vertexAttribPointer(3,4,gl.FLOAT,false,28,at);gl.vertexAttribPointer(4,3,gl.FLOAT,false,28,at+16)
  gl.drawElementsInstanced(gl.TRIANGLES,count,fan.type,from,n)
 })
}
function rescuePosition(p,lag=0){
 const t=1-p.up/.84-lag
 if(t<0||t>.41)return null
 const u=smooth(t/.30),k=1-smooth((t-.26)/.15)
 return [mix(p.fromX,p.x,u),mix(p.fromY,p.y,u),mix(1.4,.85,u)+3*Math.sin(u*Math.PI),t,k]
}
function rescueTrail(p){
 for(let i=4;i>=0;i--){
  const pt=rescuePosition(p,i*.013)
  if(!pt)continue
  const [x,y,z,t,k]=pt
  level=detail(x,y,z,k)
  draw(spheres[p.h],transform(x,y,z,17*t,k*(1.14-.205*i)),3,ballTeam(soloMode(round.kind)?(p.id===0?1:-1):p.side),1,kitPaint(p.h,ballSkin(p)))
 }
}
function ballContacts(){
 gl.enable(gl.BLEND);gl.blendFunc(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA);gl.depthMask(false)
 const base=M.create()
 const ring=(x,y,z,r,self,foe,strength)=>{
  base[0]=r/12;base[5]=r/34;base[12]=x;base[13]=y;base[14]=z+.018
  tell('rimTint',...(self?[.34,1,.6,.7]:foe?[1,.22,.34,.95]:[.18,.62,1,.95]))
  draw(ground,base,14,foe&&!self?2:1,strength)
 }
 if(view==='game'&&cam)for(const p of actors){
  if(p.gone||p.out||p.orb||p.morph>0||p.veil>1)continue
  const self=p.id===round.viewer
  ring(p.x,p.y,p.floor||0,self?.82:.98*(1+.5*away(p)),self,rival(p),1)
 }
 for(const b of balls){
  if(!b||b.state!==0&&b.state!==2||b.fall>0)continue
  const z=b.ground||0,lift=Math.max(0,b.z-z-.41)
  if(lift>=6)continue
  const strength=(1-.48*unit(lift/2.5))*(1-unit((lift-3)/3))*(b.buddy?unit(1-(actors[b.id-2]?.morph||0)/.62):1)
  const r=Math.max((b.buddy?.81:.68)+.15*Math.min(lift,3),1.5*(b.bulk||0))
  base[0]=r/12;base[5]=1.32*r/34;base[12]=b.x;base[13]=b.y;base[14]=z+.012
  draw(ground,base,12,0,strength)
  if(b.state===0&&b.buddy&&!b.bulk&&round.kind!==18&&view==='game'&&!b.veiled)ring(b.x,b.y,z,1.12,b.id-2===round.viewer,b.side<0,strength)
 }
 tell('rimTint',0,0,0,0)
 const self=actors[0],ball=balls[2],{mx,my}=globalThis.runnerLens||{}
 const length=Math.hypot(mx,my)
 if(round.mode===1&&round.viewer===0&&self?.orb&&!self.out&&self.morph<=0&&ball?.state===0&&ball.settle<=0&&length>.05){
  const dx=mx/length,dy=my/length
  const reach=1.27+1.85*Math.max(0,dy*globalThis.runnerLens.forward)
  const marker=transform(ball.x+dx*reach,ball.y+dy*reach,(ball.ground||0)+.026,Math.atan2(-dx,dy))
  draw(ground,M.scale(marker,marker,[.49/12,.57/34,1]),13)
 }
 gl.depthMask(true);gl.disable(gl.BLEND)
}
window.trickSample=(id,yaw,pitch,roll,lift,stretch,flap,fold,beat)=>{
 const actor=id<0?posePreview:actors[id]
 if(actor)actor.trick={yaw,pitch,roll,lift,stretch,flap,fold,beat}
}
function drawRunner(h,side,paint,power,r,phase,run,fold,trick){
 if(trick){
  const k=trick.stretch
  M.translate(r,r,[0,0,trick.lift+.43*(k-1)])
  M.rotateZ(r,r,trick.yaw);M.rotateX(r,r,trick.pitch);M.rotate(r,r,trick.roll,[0,1,0])
  M.scale(r,r,[1.5-.5*k,1.5-.5*k,k])
  if(run<.12){phase=trick.beat;run=trick.flap}
  fold=Math.max(fold,trick.fold)
 }
 tell('runner',phase,run,fold);draw(runners[h],r,3,ballTeam(side),power,kitPaint(h,paint))
}
const drawn=[] // every ball of this picture at its final place, with the radius of its body
const rings=[] // the balls of this picture that somebody with a skin of his own holds, or is
function matchBall(b){
 if(b.state===3||b.state===1&&actors[b.owner]?.veil>1&&!passing)return
 let s=b.buddy?1.15:1.21
 let {x,y,z,spin}=b
 if(b.state===1){
  spin=0
  s+=(actors[b.owner]?.power||0)*.28
  const hand=wrists[b.owner]
  if(hand){
   x=hand[0];y=hand[1];z=hand[2]+(b.buddy?.44:.337)*s+.091
  }
 }
 if(b.grip>0&&(b.state===0||wrists[b.owner])){x+=(b.gx-x)*b.grip;y+=(b.gy-y)*b.grip;z+=(b.gz-z)*b.grip}
 if(b.hot)s*=1.05+.064*Math.sin(time*(round.fuse<3?16:8))
 if(b.buddy&&actors[b.id-2]?.morph>0){
  const u=unit((1-actors[b.id-2].morph/.62-.42)/.58)
  if(u<=.01)return
  s*=smooth(u*2.28)+.16*Math.sin(Math.PI*u)
  z+=(.41+.4*Math.abs(Math.sin(Math.PI*u*1.8)))*(1-u);spin-=4.8*(1-u)**2
 }
 b.pin=b.state===1?[x,y,z]:null;level=detail(x,y,z,s)
 if(b.bulk>0&&b.state===0){ // SNOWBALL: a giant without hands and feet, turned by the way it has rolled. OrbArt.java puts the snow on it
  const p=actors[b.id-2],k=b.bulk/.45,root=transform(x,y,(b.ground||0)+b.bulk,p.yaw,k);level=detail(x,y,b.bulk,k)
  draw(spheres[b.h],M.rotateX(root,root,.34*spin),3,ballTeam(b.side),0,kitPaint(b.h,ballSkin(p)))
  if(!passing)drawn.push([b.id,x,y,(b.ground||0)+b.bulk,b.bulk]);return
 }
 if(!passing)drawn.push([b.id,x,y,z,s*(b.buddy?.45:.335)])
 if((round.kind===meteorKind||sea.on)&&!b.buddy&&b.h===NEUTRAL&&b.id<72){
  if(b.fall>0){
   const radius=.66+.61*b.fall,ring=transform(x,y,b.ground+.06)
   draw(ground,M.scale(ring,ring,[radius/12,radius/34,1]),10)
   const plume=transform(x,y,z,(165*round.now+53*b.id)*deg,s)
   draw(fire,M.scale(plume,plume,[1,1,.43+.7*unit(b.fall*4)]),9)
  }
  const heat=b.state===1?actors[b.owner].power:b.state===2?b.power:b.fall>0?1:.18
  const root=transform(x,y,z,53*b.id*deg,s)
  draw(spheres[ROCK],M.rotate(root,root,spin,[1,0,.11]),8,0,heat)
  return
 }
 // Whoever holds it gives it the ring of his skin. A hero who is the ball has his own.
 const by=actors[b.state===1?b.owner:b.state===0&&b.buddy?b.id-2:-1]
 if(by?.skin>=EXCLUSIVE&&!passing)rings.push([by,[x,y,z],s])
 if(b.buddy){
  const i=b.id-2,p=actors[i],h=p.h,elapsed=time-lastPose[i]
  lastPose[i]=time
  const target=b.state===0?smooth(b.settle/.095):1
  const fold=tucks[i]=elapsed>.25||b.state!==1?target:Math.min(1,tucks[i]+elapsed*7)
  const run=b.state===0?unit(Math.hypot(p.vx,p.vy)/5):0,phase=(heroLesson?time:round.now)*(10.2+.2*h)+i*1.45
  let yaw=(b.state===2?b.attack:p.side)===1?Math.PI:0
  if(b.state===0)yaw=p.yaw+deg*Math.sin(phase)*run*8
  const r=transform(x,y,z,yaw,s)
  if(b.state===2)M.rotateX(r,r,4*Math.PI*smooth((b.progress-.025)/.89))
  if(round.kind===18&&p.orb)tell('rimTint',.50,1,.05,p.daze>0?.7:.95)
  drawRunner(h,b.side,ballSkin(p),Math.max(b.power,.17*(b.chain||0)),r,phase,run,fold,b.state===0&&p.trick)
  tell('rimTint',0,0,0,0)
  return
 }
 const root=transform(x,y,z,b.side===1?Math.PI:0,s)
 M.rotate(root,root,spin,[1,0,.11])
 draw(spheres[b.h],root,3,b.h<DECOY?ballTeam(b.side):0,Math.max(b.power,.17*(b.chain||0)),kitPaint(b.h,ballSkin(actors[b.buddy?b.id-2:b.state===1?b.owner:b.state===2?b.source:-1])))
}
function lineup(width,height){
 gl.enable(gl.SCISSOR_TEST)
 gl.scissor(0,0,width,height);gl.clearColor(.039,.077,.19,1);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT)
 gl.scissor(0,0,width,Math.ceil(height/2));gl.clearColor(.185,.045,.115,1);gl.clear(gl.COLOR_BUFFER_BIT)
 gl.disable(gl.SCISSOR_TEST);gl.disable(gl.DEPTH_TEST)
 gl.useProgram(frameProgram);gl.bindVertexArray(null);gl.uniform1f(framed.clock,time)
 for(const top of [1,0]){
  gl.uniform1i(framed.pattern,12);gl.uniform3f(framed.edge,...(top?[.12,.48,1]:[1,.20,.34]))
  gl.viewport(0,top?Math.floor(height/2):0,width,Math.ceil(height/2));gl.drawArrays(gl.TRIANGLES,0,3)
 }
 const scale=frameLayout(actors[0],width,height).scale
 for(const a of actors){
  const {px,y}=frameLayout(a,width,height),color=parseInt(frameTints[a.frame].slice(1),16)
  gl.uniform1i(framed.pattern,a.frame)
  gl.uniform3f(framed.edge,(color>>16)/255,((color>>8)&255)/255,(color&255)/255)
  gl.viewport(Math.round(px-scale*94),Math.round(height*.5-y*scale),Math.round(188*scale),Math.round(207*scale))
  gl.drawArrays(gl.TRIANGLES,0,3)
 }
 gl.viewport(0,0,width,height)
 const hw=width/(122*scale),hh=height/(122*scale)
 vp=M.ortho(M.create(),-hw,hw,-hh,hh,.1,60)
 M.multiply(vp,vp,M.lookAt(M.create(),[0,-18,0],[0,0,0],[0,0,1]))
 projection([0,-18,0])
 for(const a of actors){
  const {x,y,at}=frameLayout(a,width,height)
  const f=57+40*unit((at-(a.side<0?.09:0))/3)
  if(a.orb){level=0;tell('rimTint',.50,1,.05,.85);drawRunner(a.h,a.side,ballSkin(a),0,transform(x/61,0,(3-y)/61+1.12,-x/61*.027,2.05),time*5,0,0);tell('rimTint',0,0,0,0);continue}
  if(a.skin>=27){
   const beat=(f-57)/40,lift=Math.sin(beat*Math.PI),theme=a.skin-27
   athlete({...a,x:x/61+.13*lift*(theme-2),y:0,z:(3-y)/61+(.18+.038*theme)*lift,
    f:Math.floor(f),g:Math.min(97,Math.floor(f)+1),w:f%1,stride:0,
    yaw:-x/61*.027+(theme%2?-2:2)*Math.PI*smooth(beat/(.42+.1*theme)),intro:true},true)
   continue
  }
  const beat=a.honors&2?(f-57)/40:0
  athlete({...a,x:x/61,y:0,z:(3-y)/61+.23*Math.abs(Math.sin(beat*Math.PI*3)),f:Math.floor(f),g:Math.min(97,Math.floor(f)+1),w:f%1,stride:0,yaw:-x/61*.027+2*Math.PI*smooth(beat/.53),intro:true},true)
 }
}
let pageView={} // of a page with a hero: where the eye is and what it looks at
function projection(eye,target){
 pageView={eye,target}
 gl.enable(gl.DEPTH_TEST)
 tell('vp',vp);tell('eye',eye)
 tell('theme',court);tell('clock',view==='game'?round.now??time:time)
 tell('limits',round.edge??12,round.barrier??12)
 tell('ship',view!=='game'&&!finale()?0:sea.on?1:soloMode(round.kind)?2:0)
 tell('badge',0,0,0);tell('dim',courtDim());tell('sunOn',0)
}
// The free place for the hero on the open page: the empty box .heroSpace between the name and the texts below it.
// Middle, top and bottom are measured on the stage, from -1 to 1. Null: this page keeps its own camera.
function heroRoom(){
 const box=view==='setup'&&!posePreview&&[...document.querySelectorAll('.heroSpace')].find(e=>e.offsetHeight>40)
 if(!box)return null
 const r=box.getBoundingClientRect(),s=stage.getBoundingClientRect()
 return {x:(r.left+r.right-2*s.left)/s.width-1,top:1-2*(r.top-s.top)/s.height,low:1-2*(r.bottom-s.top)/s.height,wide:2*r.width/s.width}
}
// Hero with hat, from the floor to the highest accessory, and the width with the ball in the hand. YETI and TALI are taller.
// The highest point of each model as Stage.TALL has it, in metres of the figure. Under a hat or a skin a hero is higher.
const bareTop=[3.92,3.40,3.08,3.50,3.35,3.25,3.52,3.35,3.75,3.66,3.49,4.09,3.52,4.27,2.95,3.24,3.40,3.30,2.75,4.32]
const figure={high:(h,bare)=>bare?bareTop[h]/1.21:h===8||h===11?3.7:h===13||h===19?3.9:3.38,wide:3.2}
const bareHead=a=>!(a.skin>=10)&&!a.gear
// The finale: the whole team in a row on the court of the match, the lens in front of it. Same places and same clock as Stage.team on Android.
const FINALE=7.2,finale=()=>view==='end'&&!!posePreview?.team
function ceremony(ratio){
 const {team,side,mood,seed,spin}=posePreview,t=frontTime,n=team.length,y=danceLine(side),away=danceAway(n,ratio)
 const swing=.62*(1-smooth(t/1.1))+.07*Math.sin(t*.7),lens=40
 const eye=[away*Math.sin(swing),y+side*away*Math.cos(swing),2.15+.9*Math.abs(swing)],target=[0,y,2.12]
 cam={eye,target,fov:lens,subject:target,fanNear:away+.75};camKey=''
 vp=M.perspective(M.create(),lens*deg,ratio,.12,200)
 const look=M.lookAt(M.create(),eye,target,[0,0,1]);M.multiply(vp,vp,look)
 backdrop(ratio,look[10]/Math.hypot(look[2],look[6])/Math.tan(lens*deg/2));projection(eye)
 const row=team.map((a,at)=>({...a,x:-side*danceSlot(at,n),y:y-side*.45*Math.abs(at-(n>>1)),seat:at-(n>>1)}))
 feet.fill(0);row.forEach((a,at)=>feet.set([a.x,a.y,1,1],4*at))
 const dancers=()=>{for(const a of row){
  danceTeam(a.h,a.dance,seed,a.seat,mood,t,FINALE)
  // Earned finales open the dance.
  const leap=mood>0&&spin&&a.id===0,turn=leap?4*Math.PI*smooth(t/1.24):mood>0&&a.honors&8?2*Math.PI*smooth(t/.83):0
  athlete({...a,z:leap?.55*Math.sin(Math.PI*unit(t/1.24)):0,yaw:(side>0?Math.PI:0)+turn,rig:true,face:danceFace(a.h,mood),stride:0,out:false,orb:false,morph:0,up:0},true)
 }}
 drawArena(Math.max(.8,away-1.6),false,dancers);dancers()
}
function previewActor(ratio){
 if(finale())return ceremony(ratio)
 const data=posePreview||gearPreview,h=data.h<0?hero:data.h
 const t=data.rise?data.phase:(frontTime*(h===3||h===8?14:h===4||h>9?22:18))%(data.podium?32:48)
 const f=Math.floor(t),eye=[0,data.studio?-7.36:data.rise?-7.05:view==='setup'&&!posePreview?-5.25:-6.3,1.95]
 const podium=data.podium
 const fov=(ratio<.85?48:41)*deg
 vp=M.perspective(M.create(),fov,ratio,.12,200)
 M.multiply(vp,vp,M.lookAt(M.create(),eye,[0,0,1.54],[0,0,1]))
 const room=heroRoom()
 if(room){ // zoom and move the finished picture, so the ring stands on the floor of the room and the hat ends below its top
  const at=(y,z)=>{const p=V.transformMat4([],[0,y,z,1],vp);return p[1]/p[3]}
  const low=at(-.75,0),k=Math.min((room.top-room.low)/(at(0,figure.high(h,bareHead(data)))-low),room.wide*ratio*Math.abs(eye[1])*Math.tan(fov/2)/figure.wide)
  M.multiply(vp,[k,0,0,0, 0,k,0,0, 0,0,1,0, room.x,room.low-k*low,0,1],vp)
 }
 projection(eye,[0,0,1.54])
 if(data.studio){
  if(data.trick){
   level=0
   drawRunner(h,1,data.skin,0,transform(0,0,1.26,.16,2.22),0,0,0,data.trick)
   return
  }
  if(data.rig){if(globalThis.danceRig)athlete({...data,h,x:0,y:0,z:0,yaw:0,face:danceFace(h,1),stride:0},true);return}
  athlete({...data,h,x:0,y:0,z:0,yaw:.08,stride:0,f:data.dancing?data.f:f%48+98,
    g:data.dancing?data.g:98+(f+1)%48,w:data.dancing?data.w:t-f,displayBall:true},true)
  return
 }
 if(!podium&&!data.rise&&view!=='end')fxStage(0,0,heroLight[h],view==='setup'&&!posePreview?1.06:1.9)
 if(data.mood!=null){ // the own hero on the results page
  danceStand(h,data.seed,data.mood,reduced.matches?1.34:frontTime)
  athlete({...data,h,x:0,y:0,z:0,yaw:.14*Math.sin(frontTime*.9),rig:true,face:danceFace(h,data.mood),stride:0},true);return
 }
 const base=podium?315:98,cycle=podium?32:48
 const beat=podium&&data.honors&8?frontTime:0
 const leap=data.veteran?.55*Math.sin(Math.PI*unit(frontTime/1.24)):0
 athlete({...data,h,x:0,y:0,z:data.rise?data.riseZ:data.veteran?leap:.3*Math.abs(Math.sin(beat*4)),yaw:data.rise?data.yaw:-.1+.14*Math.sin(frontTime*.93)+Math.PI*(data.veteran?4*smooth(frontTime/1.24):2*smooth(beat/.83)),stride:0,f:f%cycle+base,g:base+(f+1)%cycle,w:t-f,displayBall:!podium},true)
}
// A prize on its way out: the light and the shadow of it, as Stage.unveiled. prize.js draws the ball, the words and the plate over it.
function unveilStage(w,h){
 const u=unveil,unit=Math.min(w/1190,h/720),ink=[16,8,0].map(b=>(u.ink>>>b&255)/255)
 gl.disable(gl.DEPTH_TEST);gl.useProgram(frameProgram);gl.bindVertexArray(null);gl.uniform1f(framed.clock,time);gl.uniform1i(framed.pattern,14)
 gl.uniform3f(framed.spot,2*u.x*unit/w,(360-u.feet)*2*unit/h,(360-u.mid)*2*unit/h);gl.uniform3f(framed.edge,...ink)
 gl.uniform4f(framed.show,u.glow,u.rays,u.ring,u.white*(quietFlashes()||reduced.matches?.12:1));gl.drawArrays(gl.TRIANGLES,0,3)
 if(!u.model||!dressed(u.h,u.skin)||u.high<=0)return
 const s=462/u.tall*unit,hw=w/(2*s),hh=h/(2*s) // pixels of one metre
 vp=M.ortho(M.create(),-hw,hw,-hh,hh,.1,60);M.multiply(vp,vp,M.lookAt(M.create(),[0,-18,0],[0,0,0],[0,0,1]))
 projection([0,-18,0],[0,0,0]);tell('eye',[0,-18,2])
 if(u.dark>0){tell('dim',1+u.dark);tell('rimTint',...ink,u.dark)}
 const shown={h:u.h,skin:u.skin,gear:u.gear,x:u.x*unit/s,y:0,z:(360-u.feet+u.lift)*unit/s,yaw:u.yaw,runwayScale:1.21*u.high/462,stride:0}
 if(u.dancing>=0){
  danceShow(u.h,u.dance,reduced.matches?1.34:u.dancing)
  athlete({...shown,rig:true,face:danceFace(u.h,1)},true)
 }else{
  const t=(time*(u.h===3||u.h===8?14:u.h===4||u.h>9?22:18))%48,f=Math.floor(t)
  if(u.dark===0&&u.landed)shown.yaw+=.10*Math.sin((time-(u.rest??=time))*.86);else u.rest=time
  athlete({...shown,f:98+f,g:98+(f+1)%48,w:t-f,displayBall:true},true)
 }
 tell('dim',0)
}
const dressed=(h,skin)=>h>6||skin>=EXCLUSIVE?!!(suit(h,skin)||suits[h+'-'+skin]):true
let grown=0 // how much larger than a ball the snowball is that the viewer rides, eased
function camera(dt,ratio){
 growOn(dt)
 const a=actors[round.viewer]||actors[0],b=balls[a.id+2],onBall=a.orb&&!a.out&&b&&b.state!==3&&a.morph<.62*.62
 const {end,half}=sea
 const flying=onBall&&b.state===2,grounded=onBall&&b.state===0
 // Use the actual viewing axis as the blend key, including the escape view.
 // Interpolating to a carrier facing the other way would cross through the ball.
 let dir=grounded?globalThis.runnerLens.forward:flying?b.attack:onBall&&b.state===1?actors[b.owner]?.side||1:a.side
 let eye,target,fov=46,subject=onBall?[b.x,b.y,b.z]:[a.x,a.y,a.z+1.3]
 // A JUMP of TALI: the lens goes a third of the way with her, so the picture shows that she flies.
 const high=a.h===11?mix(a.floor||0,a.z,reduced.matches?0:.35):a.z
 grown=mix(grounded?Math.max(0,(b.bulk||0)-.48):0,grown,Math.exp(-dt*6))
 if(round.angle===2){
  const distance=Math.max(end*1.84,half*3.2/ratio)
  eye=[0,-end*.42,distance];target=[0,-end*.065,0];fov=70
 }else if(round.angle===1){
  eye=[half+10,clamp(subject[1]-7,-end+4,end-4),10];target=[subject[0]*.6,subject[1],1.1];fov=56
 }else if(soloMode(round.kind)&&!onBall){
  eye=[a.x*.70,a.y-11,13+high];target=[a.x*.70,a.y+3,.5+high*.8];fov=62
 }else if(grounded){
  const {back,up,look,fov:lens,forward}=globalThis.runnerLens
  const entry=forward===a.side?globalThis.runnerLens.entry:1
  const floor=b.ground||0
  eye=[mix(a.x*.94+1.67*a.side,b.x,entry),mix(a.y-8.9*a.side,b.y-(back+1.5*grown)*forward,entry),floor+mix(4.60,.49+up+2.1*grown,entry)] // over a giant snowball
  target=[mix(a.x*.70,b.x,entry),mix(a.y+10*a.side,b.y+look*forward,entry),floor+mix(1.10,.59,entry)]
  fov=mix(38,lens,entry)
 }else if(onBall){
  eye=[b.x+.94*dir,b.y-dir*(flying?3.55:4.22),b.z+(flying?1.1:1.48)]
  target=[b.x,b.y+9*dir,flying?1.48:.74];fov=flying?60:48
 }else{
  const turn=status.charging&&round.viewer===0&&round.mode!==17?Math.sign(status.heading)*Math.max(0,Math.abs(status.heading)-.22)*.58:0
  const sn=Math.sin(turn),cs=Math.cos(turn),side=a.side
  const dx=-a.x*.06+1.67*side,lx=-a.x*.30
  const aim=smooth(a.power)
  eye=[a.x+dx*cs-8.9*sn,a.y-(8.9*cs+dx*sn)*side,4.60+high]
  target=[a.x+lx*cs+10*sn,a.y+(10*cs-lx*sn)*side,1.10-.30*aim+high*.8];fov=38-4.1*aim
 }
 if(round.mode===8){
  const fly=smooth((status.countdown-.65)/1.35)
  eye[0]+=fly*6;eye[1]-=fly*4;eye[2]+=fly*11;fov+=fly*9
 }
 // Leave room for two thumbs and the nearest balls. Keep manual camera
 // selection relative to the phone framing, including while charging.
 if(!onBall&&round.angle<=0){
  const phone=phoneScreen()&&!soloMode(round.kind)
  const distance=pic.lens*(phone?1.24:1)*(1+.45*Math.max(0,grownBy[a.id]-1))
  if(distance!==1)eye=eye.map((v,i)=>subject[i]+(v-subject[i])*distance)
  if(phone){
   eye[2]+=1.05
   target[2]+=.55
   fov+=4+2.2*smooth(a.power)
  }
 }else if(onBall&&round.angle<=0&&phoneScreen()){
  eye=eye.map((v,i)=>subject[i]+(v-subject[i])*1.16)
  fov+=4
 }
 const rest=round.mode===16,shot=FX.shot
 // A fallen viewer sees whoever won the round, from the front. Until the cut the lens stays where the last hit happened. 1.35 is Match.LINEUP.
 const star=rest&&round.rest>1.35&&round.angle<1&&actors[shot?.star],aired=!!star&&time-shot.t>.45
 if(aired){
  subject=[star.x,star.y,star.z+1.3];dir=-shot.way
  eye=[star.x+1.3,star.y+6.4*shot.way,(soloMode(round.kind)?3.6:1.9)+star.z];target=[star.x,star.y,1.84+star.z];fov=42
 }else if(star&&cam){eye=[...cam.eye];target=[...cam.target];fov=cam.fov;subject=cam.subject;dir=camDir}
 else if(shot?.on&&!reduced.matches&&pic.punch){
  const t=time-shot.t,q=smooth(t/.3)*(1-smooth((t-1.4)/.35))
  // A hit beside or behind the lens only nudges the view.
  target[0]+=q*clamp(.35*(shot.x-target[0]),-2.5,2.5);target[1]+=q*dir*clamp(.35*(shot.y-target[1])*dir,-2,9);fov-=6*q
 }
 const key=[dir,aired,round.viewer,round.angle,!!flying].join('/')
 const jump=cam&&Math.hypot(cam.subject[0]-subject[0],cam.subject[1]-subject[1])>8
 if(cam&&(rest&&!reduced.matches&&dir===camDir&&!(aired&&camKey!==key)||camKey===key&&!flying&&!jump&&!(grounded&&round.angle<=0))){
  const q=1-Math.exp(-dt*(rest?5:12)) // the walk back to the line is a glide, not a cut
  for(let i=0;i<3;i++){eye[i]=mix(cam.eye[i],eye[i],q);target[i]=mix(cam.target[i],target[i],q)}
  fov=mix(cam.fov,fov,q)
 }
 camKey=key;camDir=dir;cam={eye,target,fov,subject}
 const kick=1-(time-FX.kick)/.18 // the lens punches in on your own hit
 vp=M.perspective(M.create(),(fov-(kick>0&&kick<=1&&!quietFlashes()&&pic.punch?2.4*kick:0))*deg,ratio,.12,200)
 const look=M.lookAt(M.create(),eye,target,[0,0,1])
 M.multiply(vp,vp,look)
 // the horizon of the sky is where the floor would end, as on Android
 backdrop(ratio,look[10]/Math.hypot(look[2],look[6])/Math.tan(fov*deg/2))
 projection(eye)
 const depth=-(look[2]*subject[0]+look[6]*subject[1]+look[10]*subject[2]+look[14])
 // The player's depth changes with throw angle, replay, sideline and morph.
 // Reject whole fans against that plane, never just a fraction of their faces.
 // From high above, in the countdown, a cut right at the player would leave a hole in the ground and half a stand.
 const near=round.mode===8?1-.19*smooth((eye[2]-subject[2]-5)/7):1
 cam.fanNear=Math.max(4.4,near*(depth+.75))
 // Over the court, or behind my own line where the stand is left out, nothing can hide the play: then the benches at the sides stay whole beside the hero.
 const free=court!==5&&round.mode!==8&&Math.abs(eye[0])<sea.half+.8&&eye[1]<sea.end?3:0
 return round.angle===2||soloMode(round.kind)&&!onBall&&court!==5?0:Math.max(.8,near*(depth-(onBall?.32:.65))-free)
}
// The Android six-pass loop lives apart from the live actors, inputs, stats and replay.
const rallyPlayers=[],pass={},courtRequests=new Map()
function loadCourt(id){
 if(courts[id])return Promise.resolve(courts[id])
 if(!courtRequests.has(id)){
  courtRequests.set(id,read('court'+id+'.bin').then(mesh=>courts[id]=mesh).finally(()=>courtRequests.delete(id)))
 }
 return courtRequests.get(id)
}
window.rallyBall=(x,y,z,spin)=>Object.assign(pass,{x,y,z,spin})
window.rallyPlayer=(id,x,y,yaw,t,cycle,stride,lean,turn)=>{
 const p=rallyPlayers[id]??={id,h:id,z:0,side:id<3?1:-1,held:-1,skin:0,gear:0,lift:0,plant:0,brake:0}
 const own=hero<7||suits[hero+'-0']&&spheres[hero]!==spheres[STAND_IN[hero]]?hero:1;p.h=id===1?own:id===own?1:id // the chosen hero plays in the place of KAI
 let f=0,g=0,w=0,run=0
 // Catch, gather, wind-up, release and follow through use the same keys as Stage.
 if(t>5.78){g=20;w=smooth((t-5.78)/.22)}
 else if(t<.18){f=20;g=13;w=smooth(t/.18)}
 else if(t<.39){f=13;g=14;w=smooth((t-.18)/.21)}
 else if(t<.49){f=14;g=15;w=smooth((t-.39)/.10)}
 else if(t<.68){f=15;w=smooth((t-.49)/.19)}
 else if(stride>.015){
  const step=Math.min(23.999,cycle*24)
  f=146+Math.floor(step);g=146+(Math.floor(step)+1)%24;w=step%1;run=stride
 }
 const across=Math.abs(lean)/(Math.abs(lean)+Math.abs(turn)+.001)
 Object.assign(p,{x,y,yaw,f,g,w,lean,turn,stride:run,across})
}
const courtDim=()=>view==='game'?fxDim():finale()&&posePreview.mood<0?.42:0
const backdrop=(ratio,pitch)=>horizon=[ratio,pitch] // drawArena paints it last, where nothing else is
function drawSky(){
 const [ratio,pitch]=horizon;horizon=null
 gl.depthFunc(gl.LEQUAL);gl.useProgram(sky);gl.bindVertexArray(null)
 gl.uniform1i(heaven.theme,court);gl.uniform1f(heaven.ratio,ratio);gl.uniform1f(heaven.pitch,pitch);gl.uniform1f(heaven.dim,courtDim());gl.drawArrays(gl.TRIANGLES,0,3)
 gl.depthFunc(gl.LESS)
}
const goalTransforms=[],wallTransforms=[]
function prepareGates(){
 const vertices=[]
 for(let v=0;v<8;v++)vertices.push((v&1)-.5,((v>>1)&1)-.5,((v>>2)&1)-.5,0,0,1,1,1,1)
 gatePost=mesh(new Float32Array(vertices),new Uint16Array([0,1,2,2,1,3,4,6,5,6,7,5,0,4,1,1,4,5,2,3,6,3,7,6,0,2,4,4,2,6,1,5,3,3,5,7]))
 const [kind,w,breach,height,meteor]=catalog('gate',0,0,false)[0].map(Number),k=.32,tall=2.6
 gateKind=kind;breachKind=breach;meteorKind=meteor
 // Court length is shared by several team sizes. Scale the wall by actual width.
 for(const span of [18,19.5,21,22.5,24,32]){
  const wall=transform(0,0,height/2)
  wallTransforms[span]=M.scale(wall,wall,[span,.5,height])
 }
 for(const end of [21,26,31,34,36,29,39,42,44,24,35,38,41,32,37,43,46,49]){
  const list=goalTransforms[end]=[]
  for(const side of [-1,1]){
   const goal=transform(0,side*(end-k/2),(tall+k)/2)
   list.push(M.scale(goal,goal,[2*(w+k),k,tall+k]))
  }
 }
}
let sunFrame,sunDepth,noDepth,sunSize=0
function depthTexture(size){
 const t=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,t);gl.texStorage2D(gl.TEXTURE_2D,1,gl.DEPTH_COMPONENT24,size,size)
 for(const [k,v] of [[gl.TEXTURE_MIN_FILTER,gl.LINEAR],[gl.TEXTURE_MAG_FILTER,gl.LINEAR],[gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE],[gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE],
  [gl.TEXTURE_COMPARE_MODE,gl.COMPARE_REF_TO_TEXTURE],[gl.TEXTURE_COMPARE_FUNC,gl.LEQUAL]])gl.texParameteri(gl.TEXTURE_2D,k,v)
 return t
}
// The court from the sun: what it does not see lies in the shade.
function castShadows(half,end,floor,figures){
 const size=Math.min(pic.graphics==='ultra'?3072:phoneScreen()&&pic.graphics==='auto'?1536:2048,gl.getParameter(gl.MAX_TEXTURE_SIZE))
 if(sunSize!==size){
  if(sunDepth){gl.deleteTexture(sunDepth);gl.deleteFramebuffer(sunFrame)}
  sunSize=size;sunDepth=depthTexture(size);sunFrame=gl.createFramebuffer()
  gl.bindFramebuffer(gl.FRAMEBUFFER,sunFrame);gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.DEPTH_ATTACHMENT,gl.TEXTURE_2D,sunDepth,0)
 }
 const w=half+6,h=.83*(end+5)+5,sun=M.ortho(M.create(),-w,w,-h,h,1,161)
 M.multiply(sun,sun,M.lookAt(M.create(),[.429*80,.569*80,.702*80],[0,0,0],[0,1,0]))
 gl.bindTexture(gl.TEXTURE_2D,noDepth);gl.bindFramebuffer(gl.FRAMEBUFFER,sunFrame)
 gl.viewport(0,0,size,size);gl.colorMask(false,false,false,false);gl.clear(gl.DEPTH_BUFFER_BIT);gl.enable(gl.POLYGON_OFFSET_FILL);gl.polygonOffset(1.5,3)
 tell('vp',sun)
 figures();level=0;if(floor)draw(courts[court],floor,1)
 gl.disable(gl.POLYGON_OFFSET_FILL);gl.colorMask(true,true,true,true);gl.bindFramebuffer(gl.FRAMEBUFFER,null);gl.viewport(0,0,drawnWidth,drawnHeight)
 gl.bindTexture(gl.TEXTURE_2D,sunDepth);tell('sunVP',sun);tell('sunOn',1);tell('vp',vp)
}
function drawArena(clearance,home=false,figures=null){
 tell('feet',feet)
 const floor=M.create()
 if(!home)M.scale(floor,floor,[sea.half/12,sea.end/34,1])
 else if(court===5)M.scale(floor,floor,[16/12,42/34,1])
 const ocean=!home&&sea.on
 passing=true
 const savePass=phoneScreen()&&pic.graphics==='auto'&&sceneLevel>0&&view==='game'&&chosen.shadows!=='real'
 if(figures&&pic.shadows==='real'&&!savePass)castShadows(home?12:sea.half,home?34:sea.end,!ocean&&courts[court]&&(court===5?ident:floor),figures)
 passing=false
 // From the front to the back: a point that is hidden is never painted. The floor and the sky are the most work.
 const eye=heroLesson?heroLesson.eye:home?sideline:cam?.eye
 if(!ocean&&courts[court]){cut(clearance);level=!home&&round.mode!==8&&eye[1]<-sea.end-.6?1:0;draw(courts[court],court===5?ident:floor,1);level=0;cut(0)}
 if(!home&&round.kind===breachKind){
  tell('opening',round.holeX,round.gap)
  draw(gatePost,wallTransforms[2*sea.half],7)
 }
 if(!home&&(round.kind===gateKind||round.kind===17))for(const goal of goalTransforms[sea.end])draw(gatePost,round.kind===17?M.scale(M.create(),goal,[(VAULT+.32)/1.72,1,1]):goal,4)
 if(!home&&round.kind===17)drawBars()
 if(ocean)drawShips()
 const near=heroLesson?Math.max(4.4,clearance+.75):home?10:cam.fanNear
 drawCrowd(home?0:round.crowd,home?0:round.groan,eye,home,near)
 draw(ground,floor,0)
 if(home){
  const base=transform(0,0,-1.65)
  M.scale(base,base,[28,14,1]);draw(ground,base,5)
 }else if(court<5&&!ocean)draw(ground,transform(0,0,court%4?-.35:-.07,0,court%4?3:16),5) // the ground goes on behind the court. As Stage.
 if(ocean){const water=transform(0,0,-.55);draw(ground,M.scale(water,water,[14,5,1]),0)} // open sea instead of the beach
 if(horizon)drawSky()
}
// Heist: three steel bars per gate. A cracked one leaves its two stumps, an open vault has none.
const VAULT=2 // Circuit.GATE
function drawBars(){
 for(const i of [0,1]){
  const s=i?-1:1,y=s*(sea.end-.45),left=round.vault?.[i]>0?0:round.bars?.[i]??3
  if((cam.eye[1]-y)*s>-1)continue
  for(let k=0;k<3;k++){
   const z=.42+.78*k
   if(k<left){box(0,y,z,2*VAULT+.1,.24,.30,.40,.45,.58);box(0,y-s*.10,z+.10,2*VAULT+.1,.16,.09,.92,.66,.12)}
   else for(const side of [-1,1])box(side*(VAULT-.18),y,z,.42,.24,.30,.30,.33,.45)
  }
 }
}
// Pirate Ship Ambush, the same pieces as Stage.ships() on Android.
function box(x,y,z0,sx,sy,sz,r,g,b,a=0,off=0){
 const m=transform(x,y,z0+sz/2,a);if(off)M.translate(m,m,[off,0,0]);M.scale(m,m,[sx,sy,sz])
 tell('tint',r,g,b);draw(gatePost,m,11)
}
function crates(x,y){
 box(x,y,0,1.3,1.3,1.2,.6,.4,.2);box(x,y,.5,1.36,1.36,.16,.3,.19,.1)
 box(x+.1,y+.15,1.2,.9,.9,.85,.66,.45,.24);box(x+.1,y+.15,1.5,.95,.95,.12,.3,.19,.1)
}
function barrel(x,y,full){
 const R=sea.barrel
 for(let i=0;i<10;i++){
  const a=i*36*deg
  box(x,y,0,.11,R*.69,1.6,i%2?.44:.5,i%2?.27:.31,.14,a,R)
  for(const z of [.3,1.3])box(x,y,z-.06,.05,R*.72,.12,.2,.2,.22,a,R+.06)
 }
 box(x,y,1.36,1.4*R,1.4*R,.03,.09,.05,.03)
 if(full)for(let i=0;i<4;i++){
  const a=i*Math.PI/2+.6,u=i===3?0:.38
  draw(spheres[ROCK],transform(x+u*Math.cos(a),y+u*Math.sin(a),i===3?1.78:1.5,0,.4),8,0,.18)
 }
}
function drawShips(){
 const H=sea.half,E=sea.end,S=sea.gap-.2,W=H+5,B=E+3.8,len=B-S,rail=.35
 for(const s of [-1,1]){
  const mid=s*(S+len/2)
  box(0,mid,-1.4,2*W,len,1.37,.52,.33,.17)
  box(0,mid,-1.4,2*W+.1,len+.1,.8,.27,.15,.08)
  for(const k of [-1,1])box(k*(W-rail/2),mid,-.03,rail,len,1.05,.39,.23,.12)
  box(0,s*(B-rail/2),-.03,2*W,rail,1.6,.36,.21,.11)
  box(0,s*(S+rail/2),-.03,2*W,rail,.8,.39,.23,.12)
  for(const k of [-1,1]){
   const x=k*(H+2.2),y=s*E*.5,blue=s<0 // blue (side 1) plays at y<0
   box(x,y,0,.55,.55,13,.42,.26,.13);box(x,y,10.4,.3,8,.3,.42,.26,.13)
   box(x,y,4.6,.12,7.2,5.6,blue?.2:.93,blue?.4:.25,blue?.95:.28);box(x,y,4.6,.14,7.4,.5,.97,.95,.88)
   crates(x,s*(S+3.2));crates(x,s*(E-3.5))
   for(let i=0;i<4;i++)box(x+(i%2)*.1,s*(S+7),i*.22,1.5,4.2-.3*i,.2,.66-.04*i,.47-.03*i,.27)
   box(x,s*(E+1.6),0,1.8,1.4,1.1,.27,.36,.21);box(x,s*(E+1.6),1.1,1.5,1.1,.18,.33,.43,.25)
  }
 }
 for(let k=0;k<4;k++)barrel(k%2?sea.px:-sea.px,k<2?-sea.py:sea.py,sea.counts[k]>0)
}
const sideline=[17,-11,9.4]
let framing=null
function homeCamera(ratio){
 const w=stage.clientWidth,h=stage.clientHeight
 if(framing?.w===w&&framing.h===h)return framing
 // Fit all six running lanes inside the safe area, including phones with a notch.
 const left=$('.menuMain').getBoundingClientRect().right,right=$('.menuSide').getBoundingClientRect().left
 const scale=Math.max(1,1.07*h/Math.max(w*.28,right-left))
 const shift=1-(left+right)/w
 const matrix=M.perspective(M.create(),2*Math.atan(Math.tan(21*deg)*scale),ratio,.13,300)
 const pitch=matrix[5]*(9.4-1.45)/Math.hypot(17,11)
 matrix[8]=shift;matrix[9]=.04
 M.multiply(matrix,matrix,M.lookAt(M.create(),sideline,[0,0,1.45],[0,0,1]))
 return framing={w,h,matrix,pitch}
}
function renderHome(ratio){
 const shot=homeCamera(ratio)
 vp=shot.matrix;backdrop(ratio,shot.pitch);projection(sideline)
 tell('clock',time);tell('limits',court===5?16:12,12)
 homeRally(reduced.matches?1.36:time)
 feet.fill(0)
 for(const p of rallyPlayers)feet.set([p.x,p.y,1,1],4*p.id)
 const figures=()=>{for(const p of rallyPlayers)athlete(p);level=detail(pass.x,pass.y,pass.z);draw(spheres[NEUTRAL],transform(pass.x,pass.y,pass.z,pass.spin,1.18),3,0,.55)}
 drawArena(0,true,figures);figures()
}
// WebKit can lose the composited image if the drawing buffer is reallocated
// after its first frame. Resize only the viewport, anchored at the GL origin.
// The stage clips the unused pixels. Projection and touch stay in CSS pixels.
function pixelRatio(w,h){
 const cap=lightDevice?2:phoneScreen()&&pic.graphics==='auto'?3:4
 return Math.min(devicePixelRatio||1,cap,Math.sqrt(pic.pixels/(w*h)))
}
function allocateStage(){
 drawnWidth=drawnHeight=0
 const long=Math.max(innerWidth,innerHeight,screen.width,screen.height)
 const short=Math.max(Math.min(innerWidth,innerHeight),Math.min(screen.width,screen.height))
 glLimit=gl.getParameter(gl.MAX_RENDERBUFFER_SIZE)
 const size=Math.min(glLimit,lightDevice?1850:pic.graphics==='ultra'?4096:2880)
 const density=Math.min(pixelRatio(long,short),size/long,pic.short/short)
 canvas.width=Math.round(Math.min(size,Math.max(960,long*density)))
 canvas.height=Math.round(Math.min(size,Math.max(720,short*density)))
}
// The stage can shed 3D pixels under sustained load without reallocating GL,
// moving a control or lowering text resolution. Restore only between games.
function repicture(){
 if(!loaded)return
 allocateStage();drawnWidth=0;sceneLevel=0;buildPicture()
}
let stableWindows=0,sceneLevel=0,sceneTime=0,sceneFrames=0,samplingMatch=false
function sampleScene(dt,playing){
 if(playing!==samplingMatch||dt<=0){
  sceneTime=sceneFrames=stableWindows=0;samplingMatch=playing
  if(dt<=0)return
 }
 // A hitch counts once. Consecutive capped frames still need relief.
 sceneTime+=Math.min(.1,dt);sceneFrames++
 if(sceneTime<(playing?2.4:9))return
 const fps=sceneFrames/sceneTime
 sceneFrames=sceneTime=0
 if(playing&&fps<(pic.rate===30?23:46)&&!['high','ultra'].includes(pic.graphics)){
  stableWindows=0;sceneLevel=Math.min(2,sceneLevel+1)
 }else if(playing&&sceneLevel&&phoneScreen()&&pic.graphics==='auto'){
  stableWindows=fps>=(pic.rate===30?29:57)?stableWindows+1:0
  if(stableWindows>=3){sceneLevel--;stableWindows=0}
 }
 else if(!playing&&fps>=(pic.rate===30?28:57))sceneLevel=Math.max(0,sceneLevel-1)
}
let drawnWidth=0,drawnHeight=0,glLimit=4096
function render(dt){
 if(view!=='home'&&vertical.matches)return
 time+=dt;frontTime+=dt;frameCount++
 const w=stageWide=stage.clientWidth,h=stageTall=stage.clientHeight
 if(!w||!h)return
 const fitted=phoneScreen()&&view==='game'
 // Safari can change its visible height without changing screen.height.
 // Never stretch the leftover part of a larger GL surface over the match.
 const ratio=w/h,native=fitted?Math.min(pixelRatio(w,h),pic.short/h,glLimit/w):Math.min(devicePixelRatio||1,canvas.width/w,canvas.height/h)
 const playing=view==='game'&&round.mode===1
 if(parallel&&wanted!==programs&&Object.values(wanted).every(job=>gl.getProgramParameter(job.id,parallel.COMPLETION_STATUS_KHR)))takePicture()
 shapeTurn=3
 sampleScene(dt,playing)
 const factor=playing&&sceneLevel?(sceneLevel===1?.85:.71):1
 const scale=Math.min(native,Math.max((fitted?Math.min(720,h*2):720)/h,native*factor))
 let width=Math.round(w*scale),height=Math.round(h*scale)
 if(fitted){
  if(canvas.width!==width||canvas.height!==height)drawnWidth=drawnHeight=0
  if(canvas.width!==width)canvas.width=width
  if(canvas.height!==height)canvas.height=height
  width=gl.drawingBufferWidth;height=gl.drawingBufferHeight
  if(!width||!height)return
 }
 if(width!==drawnWidth||height!==drawnHeight){
  canvas.style.width=fitted?'100%':(100*canvas.width/width)+'%'
  canvas.style.height=fitted?'100%':(100*canvas.height/height)+'%'
  drawnWidth=width;drawnHeight=height
 }
 gl.viewport(0,0,width,height);gl.clearColor(0,0,0,0);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT)
 if(lookWait.length)paintThumbs()
 if(unveil){unveilStage(w,h);return}
 if(view==='setup'&&heroLesson){renderLesson(dt,w,h,ratio,width,height);return}
 if(view==='setup'&&showcase){renderGallery(ratio);return}
 if(view==='menu'||view==='setup'&&$('#setup').matches('.quick,.rankSearch,.leaderboard,.goalsPage')&&!posePreview){renderHome(ratio);return}
 if(view==='setup'&&!posePreview&&!awardActive){
  if(tab==='profile'){identityActor(width,height);return}
  if(['store','kit','settings'].includes(tab)){collectionActor(ratio,tab==='store');return}
 }
 if(view!=='game'&&view!=='break'){previewActor(ratio);return}
 if(!actors.length)return
 if(round.mode===8&&status.countdown>2){lineup(width,height);return}
 const clearance=camera(dt,ratio);clearWay(dt)
 fxWatch();drawAthletes(clearance)
}
function drawAthletes(clearance,preview=false){
 feet.fill(0);wrists.length=0
 for(const p of actors)feet.set([p.x,p.y,p.out||p.orb?0:1,p.orb?0:1],4*p.id)
 drawArena(clearance,preview,()=>{actors.forEach(p=>athlete(p));balls.forEach(matchBall)})
 ballContacts();rings.length=drawn.length=0
 if(view==='game')fxBack()
 for(const p of actors){if(p.up>0)rescueTrail(p);athlete(p)}
 balls.forEach(matchBall)
 for(const p of actors)if(p.echo>0&&!p.orb){
  gl.enable(gl.BLEND);gl.blendFunc(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA);gl.depthMask(false)
  athlete({...p,x:p.echoX,y:p.echoY},false,true)
  gl.depthMask(true);gl.disable(gl.BLEND)
 }
 // Half see-through: first only the depth of the body, so that nothing inside it shows, then its nearest points over the picture.
 const thin=actors.filter(sheer)
 if(thin.length){
  glass=true;gl.enable(gl.BLEND);gl.blendFunc(gl.CONSTANT_ALPHA,gl.ONE_MINUS_CONSTANT_ALPHA)
  for(const p of thin){
   gl.colorMask(false,false,false,false);athlete(p);gl.colorMask(true,true,true,true)
   // VANISH is thinner than Ghost Time, and the end of that one flickers. As Stage.solid.
   gl.blendColor(0,0,0,Math.min(mix(1,.5,inWay(p)),mix(1,p.state&4?.42:.55+(p.blitz<1.5&&!quietFlashes()?.14*Math.sin(p.blitz*14):0),p.veil)));gl.depthFunc(gl.LEQUAL);athlete(p);gl.depthFunc(gl.LESS)
  }
  gl.disable(gl.BLEND);glass=false
 }
 if(view==='game')fxFront()
}
function makePortraits(){
 gl.viewport(0,0,96,96)
 vp=M.ortho(M.create(),-.97,.97,-.97,.97,.1,22)
 M.multiply(vp,vp,M.lookAt(M.create(),[0,-10,0],[0,0,0],[0,0,1]))
 projection([0,-10,0])
 tell('badge',48,48,47.5)
 for(let h=0;h<7;h++){
  gl.clearColor(0,0,0,0);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT)
  const root=transform(0,0,-2.04),s=bodies[h]
  parts[h].forEach((p,i)=>{if(p.head||p.face===1||p.name.endsWith(' / braid physics')){
   M.multiply(spare.of[p.joint],root,p.anim.subarray(0,16));tell('bones',spare.all);ready(2,0,0,0)
   gl.bindVertexArray(s.vao);drawSpan(s,s.spans[0][i],s.spans[0][i])
  }})
  const icon=document.createElement('canvas')
  icon.width=icon.height=96;icon.getContext('2d').drawImage(canvas,0,canvas.height-96,96,96,0,0,96,96);avatars[h]=icon
 }
 // The models of the others are not here yet. Android has the same pictures.
 for(let h=7;h<heroes.length;h++){const face=new Image();const ask=()=>face.src='athlete_'+h+'.png?v=0954';face.onload=()=>{avatars[h]=face;mountPortraits()};face.onerror=()=>setTimeout(ask,9000);ask()}
}
canvas.addEventListener('webglcontextlost',e=>{e.preventDefault();loaded=false})
canvas.addEventListener('webglcontextrestored',async()=>{
 FX.program=null;FX.events=[];for(const k in suits)delete suits[k];asked.clear();rigs.length=0
 courts.length=bodies.length=0;courtRequests.clear();for(const p of parts)p.length=0
 runners.length=wear.length=spheres.length=0
 try{await initScene();await loadCourt(court)}catch{location.reload()}
})
const locate=(shader,keys)=>Object.fromEntries(keys.map(k=>[k,gl.getUniformLocation(shader,k)]))
// ULTRA takes seconds to compile on some computers. The old picture stays until the new one is ready.
let pictures={},wanted,programs,parallel
function buildPicture(){
 wanted=pictures[pic.rich]??=Object.fromEntries(Object.entries(jobs).map(([job,kind])=>[job,{id:compile(shaders.VS,shaders.FS,'#define KIND '+kind+'\n'+pic.rich)}]))
 if(!programs||!parallel)takePicture()
}
function takePicture(){
 for(const job of Object.values(wanted))if(!job.uses){
  finish(job.id)
  job.uses=Object.entries(uniforms).map(([name,type])=>({name,send:'uniform'+type,matrix:type==='Matrix4fv',at:gl.getUniformLocation(job.id,name),n:-1})).filter(u=>u.at)
 }
 programs=wanted
 if(pic.rich&&!noDepth)noDepth=depthTexture(1)
}
async function initScene(){
 if(!gl)throw Error('WebGL 2 required')
 parallel=gl.getExtension('KHR_parallel_shader_compile');pictures={};programs=null;material=-1;for(const k in told)Object.assign(told[k],{v:[],n:-1})
 allocateStage();fewer=readFewer();sunSize=0;sunDepth=noDepth=null;buildPicture()
 sky=link(shaders.SKYV,shaders.SKYF);frameProgram=link(shaders.SKYV,shaders.WINDOW)
 heaven=locate(sky,['theme','ratio','pitch','dim'])
 framed=locate(frameProgram,['edge','clock','pattern','spot','show'])
 ground=mesh(new Float32Array([[-12,-34],[12,-34],[-12,34],[12,34]].flatMap(p=>[...p,0,0,0,1,1,1,1])),new Uint16Array([0,1,2,1,3,2]))
 prepareGates()
 const results=await Promise.all([read('fans.bin','fans'),read('players.bin',true),read('gear.bin','wear'),read('meteor.bin','meteor'),read('runners.bin','runners')])
 fan=results[0];seatCrowd();standIn();makePortraits();loaded=true;later()
}
// World effects in one buffer, two draw calls: behind and in front of the players. Stage.java draws the same on Android.
// 10 floats per vertex: position, (u,v,type), colour with alpha. The types are in Stage.FXF.
const FX={cap:4096,n:0,data:new Float32Array(4096*10),events:[],last:0,was:[],spots:[],now:0,kick:-9,shot:null}
function fxInit(){
 FX.program=link(shaders.FXV,shaders.FXF);FX.vp=gl.getUniformLocation(FX.program,'vp');FX.cut=gl.getUniformLocation(FX.program,'cut')
 FX.vao=gl.createVertexArray();gl.bindVertexArray(FX.vao)
 FX.vbo=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,FX.vbo);gl.bufferData(gl.ARRAY_BUFFER,FX.data.byteLength,gl.DYNAMIC_DRAW)
 for(const [i,n,o] of [[0,3,0],[1,3,12],[2,4,24]]){gl.enableVertexAttribArray(i);gl.vertexAttribPointer(i,n,gl.FLOAT,false,40,o)}
 gl.bindVertexArray(null)
}
function fxV(x,y,z,u,v,t,c,a){if(FX.n>FX.cap-3&&FX.n%3===0)fxFlush();const o=10*FX.n++,d=FX.data;d[o]=x;d[o+1]=y;d[o+2]=z;d[o+3]=u;d[o+4]=v;d[o+5]=t;d[o+6]=c[0];d[o+7]=c[1];d[o+8]=c[2];d[o+9]=a}
let fxR=[1,0,0],fxU=[0,0,1]
// What circles a ball of this size, drawn by SkinArt.java. It comes after the ball, which hides what is behind it.
function aura(h,skin,[x,y,z],size,near,eye){
 if(!FX.program)fxInit()
 if(FX.n>FX.cap-2200)fxFlush() // SkinArt.MOST
 paintSkin(h,skin,x,y,z,.5*size,reduced.matches?1.3:time,near,...eye)
}
const fxRings=eye=>{for(const [a,at,size] of rings)aura(a.h,a.skin,at,size,a.id===round.viewer||!!heroLesson,eye)}
function fxQuad(x,y,z,A,B,t,c,a){
 for(const [u,v] of [[-1,-1],[1,-1],[-1,1],[-1,1],[1,-1],[1,1]])fxV(x+A[0]*u+B[0]*v,y+A[1]*u+B[1]*v,z+A[2]*u+B[2]*v,u,v,t,c,a)
}
const fxScale=(v,k)=>[v[0]*k,v[1]*k,v[2]*k]
const board=(x,y,z,s,t,c,a)=>fxQuad(x,y,z,fxScale(fxR,s),fxScale(fxU,s),t,c,a)
const flat=(x,y,z,s,t,c,a)=>fxQuad(x,y,z,[s,0,0],[0,s,0],t,c,a)
const rnd=n=>{const q=Math.sin(n*127.1)*43758.5453;return q-Math.floor(q)}
const out3=t=>1-(1-t)**3
// The brush of BurstArt.java, where the hit effects of the shop are written once for both clients.
let fxRgb=[1,1,1]
Object.assign(window,{
 fxInk:(r,g,b)=>{fxRgb=[r,g,b]},
 fxSpot:(x,y,z,u,v,s,t,type,a)=>fxQuad(x+fxR[0]*u+fxU[0]*v,y+fxR[1]*u+fxU[1]*v,z+fxR[2]*u+fxU[2]*v,fxScale(fxR,s),fxScale(fxU,t),type,fxRgb,a),
 fxCorner:(x,y,z,u,v,type,a)=>fxV(x,y,z,u,v,type,fxRgb,a),
 fxFloor:(x,y,s,type,a)=>flat(x,y,.05,s,type,fxRgb,a),
 fxFacet:(x,y,z,a,b,c,d,e,f,k)=>{for(const [u,v] of [[a,b],[c,d],[e,f]])fxV(x+fxR[0]*u+fxU[0]*v,y+fxR[1]*u+fxU[1]*v,z+fxR[2]*u+fxU[2]*v,0,0,4,fxRgb,k)},
 fxRise:(x,y,r,h,a)=>fxWall(x,y,r,h,fxRgb,a,0,40,.2)
})
// The ring and the star of an impact. Drawn without depth, or the floor cuts them in half.
function fxFlare(e){
 const s=e.age,q=e.k,mint=[.34,1,.62],cyan=[.35,.95,1]
 if(e.spark)paintBurst(e.spark,e.seed,e.x,e.y,e.z,s,q,true)
 else if(e.type==='hit'){
  if(s<.13)board(e.x,e.y,e.z,q*(1.4+5*s),3,[1,.95,.74],1)
  if(s<.36){const t=s/.36;board(e.x,e.y,e.z,q*(.35+2.4*out3(t)),2,[1,.40,.16],.95*(1-t))}
 }else if(e.type==='catch'){
  if(s<.16){const t=s/.16;board(e.x,e.y,e.z,1.75-1.05*out3(t),2,mint,.35+.6*t)}
  if(s>=.10&&s<.34){const t=(s-.10)/.24;board(e.x,e.y,e.z,.6+1.9*out3(t),2,[1,1,1],.9*(1-t));if(t<.5)board(e.x,e.y,e.z,1.5*(1-t),3,mint,1-t)}
 }else if(e.type==='block'){
  if(s<.14)board(e.x,e.y,e.z,1.3+5*s,3,[1,1,1],1)
  if(s<.38){const t=s/.38;board(e.x,e.y,e.z,.5+2.2*out3(t),2,cyan,.95*(1-t))}
 }
}
function fxHit(e){
 const s=e.age,q=e.k,gold=[1,.80,.24],hot=[1,.40,.16]
 if(e.spark)return paintBurst(e.spark,e.seed,e.x,e.y,e.z,s,q,false)
 if(s<.46){const t=s/.46;flat(e.x,e.y,.05,q*(.5+3.4*out3(t)),2,gold,.8*(1-t))}
 if(s<.62)for(let i=0;i<14;i++){
  const a=6.283*rnd(e.seed+i),b=.35+.65*rnd(e.seed+i+40),v=q*(5+5*rnd(e.seed+i+80)),k=.17*q*(1-s/.62)
  const x=e.x+Math.cos(a)*v*s*b,y=e.y+Math.sin(a)*v*s*b,z=Math.max(.06,e.z+v*.8*s*(1.2-b)+1.1*s-11*s*s)
  const r=a+s*14,A=[fxR[0]*Math.cos(r)+fxU[0]*Math.sin(r),fxR[1]*Math.cos(r)+fxU[1]*Math.sin(r),fxR[2]*Math.cos(r)+fxU[2]*Math.sin(r)]
  const B=[-fxR[0]*Math.sin(r)+fxU[0]*Math.cos(r),-fxR[1]*Math.sin(r)+fxU[1]*Math.cos(r),-fxR[2]*Math.sin(r)+fxU[2]*Math.cos(r)]
  const c=i%3===0?gold:i%3===1?hot:[1,1,1]
  fxV(x+A[0]*k*1.7,y+A[1]*k*1.7,z+A[2]*k*1.7,0,0,4,c,1);fxV(x-A[0]*k+B[0]*k*.6,y-A[1]*k+B[1]*k*.6,z-A[2]*k+B[2]*k*.6,0,0,4,c,1);fxV(x-A[0]*k-B[0]*k*.6,y-A[1]*k-B[1]*k*.6,z-A[2]*k-B[2]*k*.6,0,0,4,c,1)
 }
 fxDust(e.x,e.y,s,q,e.seed)
}
function fxDust(x,y,s,q,seed){
 if(s<.55)for(let i=0;i<7;i++){const a=i*.9+rnd(seed+i)*.5,t=s/.55,d=q*(.35+1.5*out3(t));board(x+Math.cos(a)*d,y+Math.sin(a)*d,.18+.35*t,q*(.24+.42*t),1,[.86,.86,.92],.42*(1-t))}
}
function fxCatch(e){
 const s=e.age,mint=[.34,1,.62]
 if(s<.5)for(let i=0;i<8;i++){const a=i*.7854+.3,t=s/.5,d=.5+1.9*out3(t);board(e.x+(fxR[0]*Math.cos(a)+fxU[0]*Math.sin(a))*d,e.y+(fxR[1]*Math.cos(a)+fxU[1]*Math.sin(a))*d,e.z+(fxR[2]*Math.cos(a)+fxU[2]*Math.sin(a))*d,.30*(1-t),3,mint,1)}
}
function fxWall(x,y,r,h,c,a,from=0,steps=40,wave=0){
 for(let i=from;i<from+steps;i++){
  const p=i*Math.PI/20,q=(i+1)*Math.PI/20,X=x+r*Math.cos(p),Y=y+r*Math.sin(p),Z=x+r*Math.cos(q),W=y+r*Math.sin(q),k=a*(1-wave+wave*Math.sin(p*6+time*3))
  fxV(X,Y,.04,0,0,5,c,k);fxV(Z,W,.04,0,0,5,c,k);fxV(X,Y,h,0,1,5,c,k);fxV(X,Y,h,0,1,5,c,k);fxV(Z,W,.04,0,0,5,c,k);fxV(Z,W,h,0,1,5,c,k)
 }
}
function fxCrown(x,y,z,s){
 const g=[1,.80,.16],d=[.86,.52,.05],w=[1,.95,.62]
 for(let i=0;i<10;i++){
  const a=i*.6283+time*1.2,b=a+.6283,A=[x+s*Math.cos(a),y+s*Math.sin(a)],B=[x+s*Math.cos(b),y+s*Math.sin(b)],c=Math.sin(a+.3)*fxR[1]+Math.cos(a+.3)*fxR[0]>0?g:d
  const h=i%2?1.05:.5,j=i%2?.5:1.05
  fxV(A[0],A[1],z,0,0,4,c,1);fxV(B[0],B[1],z,0,0,4,c,1);fxV(A[0],A[1],z+s*h,0,0,4,c,1);fxV(A[0],A[1],z+s*h,0,0,4,c,1);fxV(B[0],B[1],z,0,0,4,c,1);fxV(B[0],B[1],z+s*j,0,0,4,c,1)
  if(i%2)board(A[0],A[1],z+s*1.12,s*.17,1,w,1)
 }
}
function fxHalos(){
 for(const p of actors){
  if(p.gone||p.out||p.orb||p.morph>0||p.id===round.viewer)continue
  if(rival(p))continue
  const d=Math.hypot(p.x-cam.eye[0],p.y-cam.eye[1]),k=unit((d-16)/30)
  if(!k)continue
  const g=tall(p),f=[p.x-cam.eye[0],p.y-cam.eye[1]],l=Math.hypot(...f),b=.5
  const c=[.10,.42,1]
  const x=p.x+f[0]/l*b,y=p.y+f[1]/l*b,z=(p.z||0)+1.5*g
  fxQuad(x,y,z,fxScale(fxR,1.70*g),fxScale(fxU,2.00*g),6,[.035,.05,.13],.62*k)
  fxQuad(x,y,z,fxScale(fxR,1.40*g),fxScale(fxU,1.70*g),6,c,.50*k)
 }
}
function fxAxes({eye,target}=cam){
 const f=[target[0]-eye[0],target[1]-eye[1],target[2]-eye[2]],l=Math.hypot(...f),d=fxScale(f,1/l),h=Math.hypot(d[0],d[1])
 fxR=[d[1]/h,-d[0]/h,0];fxU=[-d[0]*d[2]/h,-d[1]*d[2]/h,h]
}
// cloud: the puffs are one body. A first pass leaves the depth of the nearest, a second draws only those.
function fxFlush(cloud=false){
 if(!FX.n)return
 gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE_MINUS_SRC_ALPHA);gl.depthMask(false)
 gl.useProgram(FX.program);gl.uniformMatrix4fv(FX.vp,false,vp);gl.bindVertexArray(FX.vao);gl.bindBuffer(gl.ARRAY_BUFFER,FX.vbo)
 gl.bufferSubData(gl.ARRAY_BUFFER,0,FX.data.subarray(0,FX.n*10))
 if(cloud){
  gl.uniform1f(FX.cut,.98);gl.depthMask(true);gl.colorMask(false,false,false,false);gl.drawArrays(gl.TRIANGLES,0,FX.n)
  gl.colorMask(true,true,true,true);gl.depthMask(false);gl.depthFunc(gl.LEQUAL)
 }
 gl.uniform1f(FX.cut,0);gl.drawArrays(gl.TRIANGLES,0,FX.n);gl.depthFunc(gl.LESS)
 gl.depthMask(true);gl.disable(gl.BLEND);FX.used=FX.n;FX.n=0
}
function fxRevive(e){ // team pillar, opening ring and rising stars at the place of return
 const t=unit(e.age/.84),c=e.c
 if(quietFlashes()){flat(e.x,e.y,.05,1.4,2,c,.8*(1-t));return}
 fxWall(e.x,e.y,.95-.25*t,4.4*Math.min(1,t*5),c,.62*(1-t))
 flat(e.x,e.y,.05,.7+2.1*out3(t),2,c,.95*(1-t))
 for(let i=0;i<10;i++){const a=6.283*rnd(e.seed+i),d=.35+.9*rnd(e.seed+i+30),k=(e.age*1.9+rnd(e.seed+i+60))%1;board(e.x+Math.cos(a)*d,e.y+Math.sin(a)*d,.2+3.2*k,.26*(1-k),3,c,1-t)}
}
// disc: half size of the floor light. The canvas cuts it above 1.06 m in fit and bag, 1.97 m in the prize scene.
function fxStage(x,y,c,disc,burst=-1,k=1){
 if(!FX.program)fxInit()
 FX.n=0;fxR=[1,0,0];fxU=[0,0,1]
 fxQuad(x,y+1.3,2.5*k,[2.2*k,0,0],[0,0,2.5*k],7,c,.60)
 for(const s of [-1,1])fxQuad(x+s*.55*k,y+1.5,2.4*k,[.95*k,0,0],[s*1.15*k,0,2.4*k],7,c.map(v=>v*.6+.4),.34)
 flat(x,y,0,disc,8,c,1);flat(x,y,.004,.42*disc,1,[.008,.012,.045],.70)
 for(let i=0;i<14;i++){const a=6.283*rnd(i),d=k*(.9+1.3*rnd(i+20)),q=(time*.16+rnd(i+50))%1;board(x+Math.cos(a)*d,y+.4+Math.sin(a)*.5,k*(.1+3.1*q),.055*k,1,c.map(v=>v*.5+.5),.9*Math.sin(3.14*q))}
 if(burst>=0){ // prize: two rings and stars open behind the hero
  const t=unit(burst/.7)
  board(x,y+.9,1.55*k,k*(.6+3.2*out3(t)),2,c.map(v=>v*.5+.5),.9*(1-t));board(x,y+.9,1.55*k,k*(1.6+1.2*t),3,[1,1,1],.8*(1-t))
  for(let i=0;i<18;i++){const a=i*.349+rnd(i)*.2,d=k*(.8+2.3*out3(t)*(.6+.4*rnd(i+9)));board(x+Math.cos(a)*d,y+.7,k*1.5+Math.sin(a)*d*.86-1.2*t*t,k*.17*(1.2-t),3,i%2?c:[1,.86,.22],1-t*.7)}
 }
 fxFlush()
}
function fxUlt(e){ // ultimate: floor wave, hero pillar, rising stars
 const t=unit(e.age/.55),c=e.c
 flat(e.x,e.y,.05,.8+6.5*out3(t),2,c,.95*(1-t));if(quietFlashes())return
 flat(e.x,e.y,.05,.8+3.4*out3(t),2,[1,1,1],.8*(1-t))
 fxWall(e.x,e.y,1.15,5.2*Math.min(1,t*4),c,.55*(1-t*.8),0,40,.28)
 for(let i=0;i<16;i++){const a=i*.3927+rnd(i),d=1.1+2.2*out3(t)*rnd(i+7);board(e.x+Math.cos(a)*d,e.y+Math.sin(a)*d,.4+3.6*t*(.4+rnd(i+3)),.34*(1-t),3,c,1)}
}
// A block: splinters, the cracks in the shield.
function fxBlock(e){
 const s=e.age,cyan=[.35,.95,1]
 if(s<.30)for(let i=0;i<6;i++){
  const a=1.047*i+rnd(e.seed+i),t=s/.30,l=.5+1.2*out3(t),k=.07*(1-t),C=Math.cos(a),D=Math.sin(a),at=(u,v)=>[e.x+fxR[0]*u+fxU[0]*v,e.y+fxR[1]*u+fxU[1]*v,e.z+fxR[2]*u+fxU[2]*v]
  fxV(...at(C*l,D*l),0,0,4,[1,1,1],1-t);fxV(...at(C*.2-D*k,D*.2+C*k),0,0,4,cyan,1-t);fxV(...at(C*.2+D*k,D*.2-C*k),0,0,4,cyan,1-t)
 }
}
// Parry: a curved half shield on the side Luna faces, for as long as the window is open.
function fxShield(p,left){
 const g=tall(p),face=p.yaw-Math.PI/2,a=.95*unit(left/.15),z=(p.z||0)+.12,at=(u,v)=>{
  const q=face+1.31*u,r=g*(1.02+.36*Math.cos(1.25*(v-.1)));return [p.x+r*Math.cos(q),p.y+r*Math.sin(q),z+1.6*g*(v+1),u,v,9,[.30,.88,1],a]
 }
 for(let i=0;i<10;i++)for(let j=0;j<3;j++){
  const u=i/5-1,U=u+.2,v=j/1.5-1,W=v+2/3
  for(const [x,y] of [[u,v],[U,v],[u,W],[u,W],[U,v],[U,W]])fxV(...at(x,y))
 }
}
// The next throw charges faster: sparks run around both gloves.
function fxQuick(x,y,z,id){
 board(x,y,z,.55,1,[1,.62,.10],.55)
 for(let i=0;i<4;i++){const a=time*9+i*1.571+id,d=.30+.10*Math.sin(time*13+i*2);board(x+(fxR[0]*Math.cos(a)+fxU[0]*Math.sin(a))*d,y+(fxR[1]*Math.cos(a)+fxU[1]*Math.sin(a))*d,z+(fxR[2]*Math.cos(a)+fxU[2]*Math.sin(a))*d,.20+.06*Math.sin(time*17+i*3),3,i%2?[1,.86,.2]:[1,.5,.12],1)}
}
// Boosted throw: a white-hot core and embers on the line it came from.
function fxHeat(b){
 const old=FX.spots[b.id],d=old&&[b.x-old[0],b.y-old[1],b.z-old[2]],l=d&&Math.hypot(...d)
 if(l>.02&&l<6)old.way=fxScale(d,1/l)
 const w=old?.way||[0,b.attack,0]
 for(let i=7;i>0;i--)board(b.x-w[0]*.62*i+.10*Math.sin(i*5+time*31),b.y-w[1]*.62*i,b.z-w[2]*.62*i+.10*Math.cos(i*7+time*27),.95-.085*i,1,[1,.62-.07*i,.10],.78-.09*i)
 board(b.x,b.y,b.z,1.15,1,[1,.42,.06],.9);board(b.x,b.y,b.z,1.05+.12*Math.sin(time*40),3,[1,.88,.45],1)
}
// Infected balls: a toxic halo, a puddle of light and spores. A stunned one goes dim.
function fxInfected(p,b){
 const k=p.daze>0?.6:1,green=[.62,1,.04],z=b.ground||0
 board(b.x,b.y,b.z+.1,1.7+.15*Math.sin(time*6+p.id),1,green,.80*k);flat(b.x,b.y,z+.04,1.6,2,green,.95*k)
 for(let i=0;i<5;i++){const q=(time*.7+rnd(p.id*9+i))%1,a=i*1.257+time;board(b.x+.75*Math.cos(a),b.y+.75*Math.sin(a),b.z-.2+1.7*q,.24*(1-q),1,[.86,1,.35],k)}
}
// King of Court. Each half belongs to one team: filled while that team scores, grey while both stand inside.
const RING=4.2 // Circuit.RING
function fxRing(){
 let inside=0
 for(const p of actors)if(!p.orb&&!p.gone&&Math.hypot(p.x,p.y)<RING)inside|=p.side>0?1:2
 for(const side of [1,-1]){
  const mine=side>0?1:2,c=inside===3?[.72,.75,.84]:side>0?[.12,.52,1]:[1,.18,.30],on=inside===mine,a=on?.86+.10*Math.sin(time*5):inside===3?.34:.20,s=-side*RING
  fxV(-RING,0,.03,-1,0,10,c,a);fxV(RING,0,.03,1,0,10,c,a);fxV(-RING,s,.03,-1,-side,10,c,a)
  fxV(-RING,s,.03,-1,-side,10,c,a);fxV(RING,0,.03,1,0,10,c,a);fxV(RING,s,.03,1,-side,10,c,a)
  fxWall(0,0,RING*.957,on?1.9:1.1,c,on?.8:.6,side>0?20:0,20,.28)
 }
}
// Heist: light pours out of an open vault and blinks for its last two seconds.
function fxVault(){
 for(const i of [0,1]){
  const left=round.vault?.[i]||0,s=i?-1:1,y=s*(sea.end-.5),gold=[1,.80,.22]
  if(!left||(cam.eye[1]-y)*s>-1)continue
  const k=left<2&&!quietFlashes()?.55+.45*Math.sin(time*14):1
  fxQuad(0,y,1.3,[VAULT,0,0],[0,0,1.3],4,[1,.74,.16],.80*k);fxQuad(0,y-s*.1,1.4,[4.4,0,0],[0,0,4.4],1,gold,.75*k);flat(0,y-s*3,.04,4.2,1,gold,.6*k)
  for(let j=0;j<9;j++){const q=(time*.5+rnd(j))%1;board((rnd(j+9)*2-1)*VAULT,y-s*.4,.2+3*q,.34*(1-q),3,gold,1)}
 }
}
// Match.burst() tells what happened through its colour: hits, the Pirate blast, catches, and balls turned away.
const fxKind={0xff7142:'hit',0xff7a2a:'hit',0x6dffb2:'catch',0x74faff:'catch',0x50faff:'block'}
const fxOwns=color=>!quietFlashes()&&!!fxKind[color&0xffffff]
function fxWatch(){
 // A seek, a new match or a rewatch must not look like an event.
 const steady=round.now>=FX.now&&round.now-FX.now<.5,color=cue.color&0xffffff,parried=p=>FX.was[p.id]?.guard>0&&!p.orb&&Math.hypot(p.x-cue.x,p.y-cue.y)<1.6
 let struck=false
 if(!steady)FX.events=[]
 const strike=(type,x,y,z,spark=0)=>FX.events.push({type,x,y,z,spark,t:time,seed:Math.floor(time*50+x*9)&1023,k:clamp(.55+.35*cue.power,.7,1.35)})
 for(const a of actors){
  const p=FX.was[a.id]
  if(p?.hits<a.hits)FX.ace=a.id // before the break is read: the last hit and the end of the round come in one frame
  if(steady&&a.contact>(p?.contact??9)){struck=true;if(!quietFlashes())strike('hit',a.cx,a.cy,a.cz,a.spark)}
 }
 if(steady&&round.impact>FX.last+.01){
  if(fxOwns(color)&&!(struck&&fxKind[color]==='hit'))strike(fxKind[color]==='catch'&&actors.some(parried)?'block':fxKind[color],cue.x,cue.y,cue.z)
  if((struck||fxKind[color]==='hit')&&FX.was[round.viewer]?.hits<actors[round.viewer].hits)FX.kick=time
 }
 // The round is decided: look at the last hit for a moment, then glide back behind the player.
 if(round.mode!==16)FX.shot=null
 else if(FX.mode!==16){
  const up=a=>a&&!a.orb&&!a.gone,near=a=>Math.hypot(a.x-cue.x,a.y-cue.y),me=actors[round.viewer]
  const won=actors.filter(a=>up(a)&&(soloMode(round.kind)||a.side*status.won>=0))
  let star=won.find(a=>a.id===FX.ace)||won.sort((a,b)=>near(a)-near(b))[0]
  const way=star?.y>0?-1:1
  // Whoever stands between the winner and the lens takes the picture instead.
  for(let a=star;a;a=won.find(a=>{const d=(a.y-star.y)*way;return d>0&&d<8&&Math.abs(a.x-star.x-.2*d)<2.2}))star=a
  FX.shot={x:cue.x,y:cue.y,t:time,on:round.impact>0,star:up(me)?-1:star?.id,way}
 }
 for(const a of actors){
  const p=FX.was[a.id]
  if(steady&&p){
   if(a.up>0&&!(p.up>0))FX.events.push({type:'revive',x:a.x,y:a.y,t:time,seed:a.id*7,c:rival(a)?[1,.22,.34]:[.22,.66,1]})
   // Thrown ultimates arm the ball. The others spend their stacks at once.
   if(p.cost&&!a.orb&&(a.armed&&!p.armed||!a.stacks&&p.stacks>=p.cost&&!p.armed))FX.events.push({type:'ult',x:a.x,y:a.y,t:time,c:heroLight[a.h]})
  }
  FX.was[a.id]={up:a.up,armed:a.armed,stacks:a.stacks,cost:a.cost,hits:a.hits,contact:a.contact||0,guard:guard(a)}
 }
 FX.last=round.impact;FX.now=round.now;FX.mode=round.mode
 FX.events=FX.events.filter(e=>(e.age=time-e.t)<(e.spark?burstLife():.86)&&e.age>=0)
}
// Seconds left of a parry. The bridge sends the longer of recoil and parry, and only recoil lifts the player.
const guard=p=>p.move===4&&!p.orb&&!p.out&&!p.lift?p.shield:0
function fxDim(){ // the world steps back for a third of a second when the viewer casts
 const me=actors[round.viewer],e=FX.events.find(e=>e.type==='ult'&&Math.hypot(e.x-me.x,e.y-me.y)<3)
 return e&&!quietFlashes()?.45*Math.max(0,1-e.age/.34):0
}
function fxBack(){
 if(!FX.program)fxInit()
 FX.n=0;fxAxes()
 if(round.kind===16)fxRing()
 fxHalos();fxFlush()
}
// Over everything: the floor would cut an impact in half, and a mark says whose ball it is also behind somebody.
function fxOver(eye){
 gl.disable(gl.DEPTH_TEST)
 const pixel=2/(lens()*Math.max(720,1190*canvas.height/canvas.width))
 for(const [id,x,y,z,r] of drawn)paintMark(id,x,y,z,r,pixel,...eye)
 fxFlush();gl.enable(gl.DEPTH_TEST)
}
function fxFront(){
 paintOrbs(true,time,...cam.eye)
 for(const e of FX.events)({hit:fxHit,catch:fxCatch,block:fxBlock,revive:fxRevive,ult:fxUlt})[e.type](e)
 if(round.kind===17)fxVault()
 for(const p of actors)if(p.captain&&!p.out&&!p.orb&&!(p.morph>0)&&!(p.veil>1))fxCrown(p.x,p.y,(p.z||0)+(headOf(p.h)+.79)*tall(p),.40+.22*away(p))
 for(const p of actors){const left=guard(p);if(left>0)fxShield(p,left)}
 for(const b of balls)if(b){
  if(b.state===2&&b.ability===3&&!quietFlashes())fxHeat(b)
  if(round.kind===18&&b.buddy&&b.state!==3&&actors[b.id-2].orb)fxInfected(actors[b.id-2],b)
  FX.spots[b.id]=Object.assign([b.x,b.y,b.z],{way:FX.spots[b.id]?.way})
 }
 fxRings(cam.eye);paintOrbs(false,time,...cam.eye);fxFlush()
 FX.events.forEach(fxFlare);fxOver(cam.eye)
}
