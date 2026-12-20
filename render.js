const $=s=>document.querySelector(s),all=s=>document.querySelectorAll(s)
const skillIcons=['curve','sling','decoy','boost','parry','dash','switch']
const orbIcons=['hop','smoke','bump','anchor','magnet','sling','slip']
const heroes=['ZOE','KAI','RIN','MAX','LUNA','LEO','FLUX'],skills=[Words.t('CURVE'),Words.t('SLING'),Words.t('DECOY'),Words.t('BOOST'),Words.t('PARRY'),Words.t('DASH'),Words.t('SWITCH')]
const {mat4:M,vec4:V}=glMatrix
const stage=$('#stage'),canvas=$('#scene'),gl=canvas.getContext('webgl2',{alpha:true,antialias:true})
const actors=[],balls=[],guide=[],parts=heroes.map(()=>[]),spheres=[],courts=[]
let status={},court=0,hero=1,view='home',time=0,cam,vp,fan,ground,gatePost,gateKind,breachKind,meteorKind,fire,program,sky,uniform,loaded=false
window.actor=(id,h,x,y,z,yaw,f,g,w,side,shield,power,orb,morph,up,hits,falls,vx,vy,gone,aim)=>actors[id]={id,h,x,y,z,yaw,f,g,w,side,shield,power,orb,morph,up,hits,falls,vx,vy,gone,aim}
window.ball=(id,h,x,y,z,spin,state,power,side,owner)=>balls[id]={id,h,x,y,z,spin,state,power,side,owner}
let cue={}
window.aim=(i,x,y,z,ox,oy)=>guide[i]={pt:[x,y,z],ox,oy}
window.courtFx=(x,y,z,color,power,threat,eta,lock,hint,data,warnings,flash,ballColor,actions,call,emote,dashTime,armed,dashLeft)=>cue={x,y,z,color,power,threat,eta,lock,hint,data,warnings,flash,ballColor,actions,call,emote,dashTime,armed,dashLeft}
window.hud=(blue,red,left,won,over,held,ready,charging,pick,pressure,notice,cd,dash,curve,heading,canMove,countdown)=>status={blue,red,left,won,over,held,ready,charging,pick,pressure,notice,cd,dash,curve,heading,canMove,countdown}
function link(v,f){
 const p=gl.createProgram()
 for(const [type,source] of [[gl.VERTEX_SHADER,v],[gl.FRAGMENT_SHADER,f]]){
  const s=gl.createShader(type);gl.shaderSource(s,source);gl.compileShader(s)
  if(!gl.getShaderParameter(s,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(s))
  gl.attachShader(p,s)
 }
 gl.linkProgram(p);if(!gl.getProgramParameter(p,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(p))
 return p
}
function mesh(points,idx){
 const vao=gl.createVertexArray();gl.bindVertexArray(vao)
 for(const [target,arr] of [[gl.ARRAY_BUFFER,points],[gl.ELEMENT_ARRAY_BUFFER,idx]]){
  gl.bindBuffer(target,gl.createBuffer());gl.bufferData(target,arr,gl.STATIC_DRAW)
 }
 for(let k=0;k<3;k++){gl.enableVertexAttribArray(k);gl.vertexAttribPointer(k,3,gl.FLOAT,false,36,12*k)}
 return {vao,n:idx.length}
}
async function read(file,rig=false){
 const r=await fetch(file+'?v=0940');if(!r.ok)throw Error(file)
 const b=await r.arrayBuffer(),v=new DataView(b);let offset=0
 function int(){let n=v.getUint32(offset,true);offset+=4;return n}
 function bytes(n){let p=offset;offset+=n;return b.slice(p,offset)}
 function model(){let n=int(),k=int();return mesh(new Float32Array(bytes(n*36)),new Uint16Array(bytes(k*2)))}
 if(!rig)return model()
 if(rig==='runners'){for(let j=0;j<9;j++)runners.push(model());return}
 if(rig==='meteor'){spheres[9]=model();fire=model();return}
 if(rig==='wear'){const n=int();for(let i=1;i<=n;i++)wear[i]=model();return}
 let total=int(),poses=int()
 for(let i=0;i<total;i++){
  const name=new TextDecoder().decode(bytes(int())),part=model(),h=heroes.indexOf(name.split(' /')[0])
  part.anim=new Float32Array(bytes(poses*64));part.name=name
  part.palm=name.endsWith(" / glove.L");part.head=name.endsWith(" / head");part.kit=name.endsWith(" / kit")||name.includes(" / sneaker.")
  part.face=['','expression','entrance','focus','loss','blink'].indexOf(name.split(' / ')[1])
  if(name==='Match ball')spheres[8]=part
  else if(name==='Rin / afterimage')spheres[7]=part
  else if(h>=0){if(name.endsWith('ball form'))spheres[h]=part;else parts[h].push(part)}
 }
}
const tucks=new Float32Array(10),lastPose=new Float32Array(10),runners=[],avatars=[],wear=[],wrists=[],feet=new Float32Array(40),gearPreview={h:-1,skin:0,gear:0,trail:0}
const frameTints=['#40e8ff','#ff9246','#d484ff','#ffdc4b','#73ff9e','#a1d8ff','#ff7652','#ffdd55','#9cfeff','#ff9854','#b9a2ff','#ff84ba']
const clamp=(x,a,b)=>Math.min(b,Math.max(a,x)),unit=x=>clamp(x,0,1),smooth=x=>unit(x)**2*(3-2*unit(x))
const mix=(a,b,q)=>a+(b-a)*q,deg=Math.PI/180
function ballSkin(p){
 if(p?.id===0&&view==='game'&&earnedEffects?.heroHits>=500&&!p.skin)return 42
 return p?.skin?paintKit(p):p?.signature||(p?.honors&1)?9:0
}
const ballTeam=side=>side===1?1:side===-1?2:0
const kitPaint=(h,skin)=>skin||(h<7?-1-h:0)
let round={},frameProgram,framed,posePreview=null,frontTime=0,camKey=''
window.motion=(id,out,armor,move,held,outs,catches,shatter,sx,sy,sz,emote,emoteId,skin,gear,trail,lean,turn,stride,across,plant,brake,lift,hitX,hitY,impact,captain,name,frame,echo,echoX,echoY,title,crest,fromX,fromY,honors,armorPulse,daze)=>
 Object.assign(actors[id],{out,armor,move,held,outs,catches,shatter,sx,sy,sz,emote,emoteId,skin,gear,trail,lean,turn,stride,across,plant,brake,lift,hitX,hitY,impact,captain,name,frame,echo,echoX,echoY,title,crest,fromX,fromY,honors,armorPulse,daze})
window.ultimateState=(id,stacks,cost,armed,ward,caster,blitz,overclock,contact,cx,cy,cz)=>Object.assign(actors[id],{stacks,cost,armed,ward,caster,blitz,overclock,contact,cx,cy,cz})
let sea={on:false,half:12,end:34,counts:[0,0,0,0]}
window.ships=(on,half,end,gap,blast,barrel,px,py,counts,pile)=>sea={on,half,end,gap,blast,barrel,px,py,counts,pile}
window.landing=(id,ex,ey,lob)=>Object.assign(balls[id],{ex,ey,lob})
window.flight=(id,source,attack,chain,buddy,hot,flash,ability,signature,fall,ground,ultimate,grip,gx,gy,gz,progress,settle,mist)=>Object.assign(balls[id],{source,attack,chain,buddy,hot,flash,ability,signature,fall,ground,ultimate,grip,gx,gy,gz,progress,settle,mist})
window.roundState=(mode,kind,stage,viewer,now,intro,go,twist,edge,barrier,fuse,chain,crowd,groan,mvp,lab,hits,tosses,blue,red,next,angle,cursor,paused,complete,tag,precision,extra,stars,finish,impact,strength,pickSide,pickHint,ballHint,canCall,holeX,gap,overtime)=>
 round={mode,kind,stage,viewer,now,intro,go,twist,edge,barrier,fuse,chain,crowd,groan,mvp,lab,hits,tosses,blue,red,next,angle,cursor,paused,complete,tag,precision,extra,stars,finish,impact,strength,pickSide,pickHint,ballHint,canCall,holeX,gap,overtime}
const ident=M.create(),tmp=M.create(),joint=M.create()
function transform(x,y,z,a=0,k=1){
 const m=M.create();M.translate(m,m,[x,y,z]);M.rotateZ(m,m,a);M.scale(m,m,[k,k,k]);return m
}
function paintKit(a){
 return a.skin>=27?a.skin+5*Math.min(2,a.grade??(a.id!=null?a.trail:0)??0):a.skin
}
function draw(part,m,kind,team=0,power=0,skin=0){
 gl.uniformMatrix4fv(uniform.model,false,m);gl.uniform1i(uniform.kind,kind);gl.uniform1i(uniform.team,team);gl.uniform1f(uniform.power,power)
 gl.uniform1i(uniform.skin,skin)
 gl.bindVertexArray(part.vao);gl.drawElements(gl.TRIANGLES,part.n,gl.UNSIGNED_SHORT,0)
}
function posePart(p,a){
 const f=16*a.f,g=16*a.g,w=a.w,t=p.anim
 if(a.stride>0){
  const idle=a.held<0?0:242*16
  for(let j=0;j<16;j++)joint[j]=mix(t[idle+j],mix(mix(t[f+j],t[g+j],w),mix(t[f+384+j],t[g+384+j],w),a.across),a.stride)
 }else for(let j=0;j<16;j++)joint[j]=mix(t[f+j],t[g+j],w)
}
function athlete(a,show=false,ghost=false){
 if(a.out||a.orb&&a.morph<=0)return
 let {x,y,z,yaw}=a,k=a.runwayScale||1,squash=1,pitch=0,tilt=0
 z+=.018*Math.sin(time*4.78+(a.id||0))
 if(!show){
  z+=a.lift+(a.stride||0)*(.024+.028*Math.cos(4*Math.PI*a.w/24+4*Math.PI*(a.f-146)/24))+.052*Math.max(a.plant,a.brake)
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
 const face=a.studio||a.intro||show&&a.f>=104&&a.f<123||a.f>=315&&a.f<347||a.f>=379?2:a.f>=347?4:a.morph>0||a.f>=242&&a.f<289?3:(time+a.h*.48)%3.75<.09?5:1
 const side=0
 for(const p of parts[a.h]){
  if(p.face>0&&p.face!==face)continue
  posePart(p,a);M.multiply(tmp,root,joint)
  draw(p,tmp,ghost?6:2,side,ghost?unit(a.echo*2.2):0,p.kit?kitPaint(a.h,paintKit(a)):0)
  if(p.head&&!ghost){
   if(wear[a.gear])draw(wear[a.gear],tmp,2,side)
   const costume=wear[([22,21,20,18,15,17,16,18,16,17,12,22][a.skin-20]??(a.skin+4))];if(a.skin>=10&&costume)draw(costume,tmp,2,side)
  }
  if(!ghost&&p.palm){
   if(show&&a.displayBall)draw(spheres[a.h],transform(tmp[12]-(a.dancing?.035:.085)*k,tmp[13]+(a.dancing?0:.068)*k,tmp[14]+(a.dancing?.48:.596)*k,(12+19*Math.sin(time*1.65))*deg,1.13*k),3,1,.2,kitPaint(a.h,ballSkin(a)))
   else if(!show&&a.held>=0)wrists[a.id]=[tmp[12]-.035*Math.cos(a.yaw),tmp[13]-.026*Math.sin(a.yaw),tmp[14]]
  }
 }
}
function project(pt){
 const p=V.transformMat4([], [...pt,1],vp)
 return p[3]>.1?[(p[0]/p[3]+1)*stage.clientWidth/2,(1-p[1]/p[3])*stage.clientHeight/2,p[3]]:null
}
// The camera can be outside the playable half when following a back-line
// throw, a rolling ball, or a replay. Cull the entire intervening stand.
function standVisible(eye,axis,side,edge){
 return !eye||eye[axis]*side<edge-.65
}
function audience(crowd,groan,eye,home,near){
 const n=home?(court===5?42:34):sea.end,w=home?(court===5?16:12):sea.half,deck=!home&&sea.on // crew stands on the side decks, clear of the sea and masts
 function show(x,y,z,angle,color,tilt){
  const d=vp[3]*x+vp[7]*y+vp[11]*z+vp[15]
  if(d<near||Math.abs(vp[0]*x+vp[4]*y+vp[8]*z+vp[12])>d+.9)return
  const root=transform(x,y,z,angle)
  if(tilt)M.rotateY(root,root,tilt)
  draw(fan,root,2,color)
 }
 for(let side of [-1,1]){
  if(standVisible(eye,1,side,n))for(let row=0;row<2;row++)for(let j=-7;j<=7;j++){
   const beat=time*5.2+j*.74+row*1.8+side,sad=(j+row+9)%2?groan:0
   const z=1.52+row*1.36+Math.abs(Math.sin(beat))*(.18+.57*crowd)*(1-sad)-.22*sad
   show(j*1.58+row*.56,side*(n+1.48+row*1.55),z,side===1?0:Math.PI,(j+row+9)%2,.18*Math.sin(beat))
  }
  if(standVisible(eye,0,side,w))for(let i=-Math.floor(n/2.55);i<=Math.floor(n/2.55);i++){
   const y=i*2.55
   if(court===5&&Math.abs(Math.abs(y)-16)<4)continue
   if(deck&&(Math.abs(y)<sea.gap+.5||Math.abs(Math.abs(y)-n*.5)<1.6))continue
   show(side*(w+(deck?4.4:1.6)),y,1.54+(.24+.58*crowd)*Math.abs(Math.sin(time*5+i*.83))*(i%2?1-groan:1),-side*Math.PI/2,i%2?0:1)
  }
 }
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
  draw(spheres[p.h],transform(x,y,z,17*t,k*(1.14-.205*i)),3,ballTeam(soloMode(round.kind)?(p.id===0?1:-1):p.side),1,kitPaint(p.h,ballSkin(p)))
 }
}
function ballContacts(){
 gl.enable(gl.BLEND);gl.blendFunc(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA);gl.depthMask(false)
 const base=M.create()
 for(const b of balls){
  if(!b||b.state!==0&&b.state!==2||b.fall>0)continue
  const z=b.ground||0,lift=Math.max(0,b.z-z-.41)
  if(lift>3.2)continue
  const strength=(1-.82*unit(lift/2.5))*(b.buddy?unit(1-(actors[b.id-2]?.morph||0)/.62):1)
  const r=(b.buddy?.79:.63)+.10*lift
  base[0]=r/12;base[5]=r/34;base[12]=b.x;base[13]=b.y;base[14]=z+.012
  draw(ground,base,12,0,strength)
 }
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
 for(const limb of [1,2,-2,3,-3]){
  gl.uniform4f(uniform.runner,phase,run,fold,limb)
  draw(runners[limb===1?h:Math.abs(limb)+5],r,3,ballTeam(side),power,kitPaint(h,paint))
 }
 gl.uniform4f(uniform.runner,0,0,0,0)
}
function matchBall(b){
 if(b.state===3)return
 let s=b.buddy?1.15:1.21
 let {x,y,z,spin}=b
 if(b.state===1){
  spin=0
  s+=(actors[b.owner]?.power||0)*.28
  const hand=wrists[b.owner]
  if(hand){
   x=hand[0];y=hand[1];z=hand[2]+(b.buddy?.44:.337)*s+.091
   if(b.grip>0){x+=(b.gx-x)*b.grip;y+=(b.gy-y)*b.grip;z+=(b.gz-z)*b.grip}
  }
 }
 if(b.hot)s*=1.05+.064*Math.sin(time*(round.fuse<3?16:8))
 if(b.buddy&&actors[b.id-2]?.morph>0){
  const u=unit((1-actors[b.id-2].morph/.62-.42)/.58)
  if(u<=.01)return
  s*=smooth(u*2.28)+.16*Math.sin(Math.PI*u)
  z+=(.41+.4*Math.abs(Math.sin(Math.PI*u*1.8)))*(1-u);spin-=4.8*(1-u)**2
 }
 b.pin=b.state===1?[x,y,z]:null
 if((round.kind===meteorKind||sea.on)&&!b.buddy&&b.h===8&&b.id<72){
  if(b.fall>0){
   const radius=.66+.61*b.fall,ring=transform(x,y,b.ground+.06)
   draw(ground,M.scale(ring,ring,[radius/12,radius/34,1]),10)
   const plume=transform(x,y,z,(165*round.now+53*b.id)*deg,s)
   draw(fire,M.scale(plume,plume,[1,1,.43+.7*unit(b.fall*4)]),9)
  }
  const heat=b.state===1?actors[b.owner].power:b.state===2?b.power:b.fall>0?1:.18
  const root=transform(x,y,z,53*b.id*deg,s)
  draw(spheres[9],M.rotate(root,root,spin,[1,0,.11]),8,0,heat)
  return
 }
 if(b.buddy){
  const i=b.id-2,p=actors[i],h=p.h,elapsed=time-lastPose[i]
  lastPose[i]=time
  const target=b.state===0?smooth(b.settle/.095):1
  const fold=tucks[i]=elapsed>.25||b.state!==1?target:Math.min(1,tucks[i]+elapsed*7)
  const run=b.state===0?unit(Math.hypot(p.vx,p.vy)/5):0,phase=round.now*(12.19+.22*h)+i*1.45
  let yaw=(b.state===2?b.attack:p.side)===1?Math.PI:0
  if(b.state===0)yaw=p.yaw+deg*Math.sin(phase)*run*8
  const r=transform(x,y,z,yaw,s)
  if(b.state===2)M.rotateX(r,r,4*Math.PI*smooth((b.progress-.025)/.89))
  drawRunner(h,b.side,ballSkin(p),Math.max(b.power,.17*(b.chain||0)),r,phase,run,fold,b.state===0&&p.trick)
  return
 }
 const root=transform(x,y,z,b.side===1?Math.PI:0,s)
 M.rotate(root,root,spin,[1,0,.11])
 draw(spheres[b.h],root,3,b.h<7?ballTeam(b.side):0,Math.max(b.power,.17*(b.chain||0)),ballSkin(actors[b.buddy?b.id-2:b.state===1?b.owner:b.state===2?b.source:-1]))
}
function frameLayout(a,w,h){
 const n=actors.length/2,scale=Math.min(w/1190,h/720)
 const x=(a.id%n-(n-1)*.5)*215
 const at=3.4-round.intro-.055*(a.id%n),slide=(1-unit(at/.46))**2*-a.side*324
 return {x,y:(a.side===1?-105:250)+slide,scale,at,px:w*.5+x*scale}
}
function lineup(width,height){
 gl.enable(gl.SCISSOR_TEST)
 gl.scissor(0,0,width,height);gl.clearColor(.039,.077,.19,1);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT)
 gl.scissor(0,0,width,Math.ceil(height/2));gl.clearColor(.185,.045,.115,1);gl.clear(gl.COLOR_BUFFER_BIT)
 gl.disable(gl.SCISSOR_TEST);gl.disable(gl.DEPTH_TEST)
 gl.useProgram(frameProgram);gl.bindVertexArray(null);gl.uniform1f(framed.clock,time)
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
function projection(eye){
 gl.enable(gl.DEPTH_TEST);gl.useProgram(program)
 gl.uniformMatrix4fv(uniform.vp,false,vp);gl.uniform3fv(uniform.eye,eye)
 gl.uniform1i(uniform.theme,court);gl.uniform1f(uniform.clock,view==='game'?round.now??time:time)
 gl.uniform2f(uniform.limits,round.edge??12,round.barrier??12);gl.uniform1f(uniform.clearance,0)
 gl.uniform1i(uniform.ship,view!=='game'?0:sea.on?1:soloMode(round.kind)?2:0)
 gl.uniform3f(uniform.badge,0,0,0)
}
function previewActor(ratio){
 const data=posePreview||gearPreview,h=data.h<0?hero:data.h
 const t=data.rise?data.phase:(frontTime*(h===3?14:h===4?22:18))%(data.podium?32:48)
 const f=Math.floor(t),eye=[0,data.studio?-7.36:data.rise?-7.05:view==='setup'&&!posePreview?-5.25:-6.3,1.95]
 const podium=data.podium
 const fov=(ratio<.85?48:41)*deg
 vp=M.perspective(M.create(),fov,ratio,.12,200)
 M.multiply(vp,vp,M.lookAt(M.create(),eye,[0,0,1.54],[0,0,1]))
 projection(eye)
 if(data.studio){
  if(data.trick){
   drawRunner(h,1,data.skin,0,transform(0,0,1.26,.16,2.22),0,0,0,data.trick)
   return
  }
  athlete({...data,h,x:0,y:0,z:0,yaw:.08,stride:0,f:data.dancing?data.f:f%48+98,
    g:data.dancing?data.g:98+(f+1)%48,w:data.dancing?data.w:t-f,displayBall:true},true)
  return
 }
 const base=podium?315:98,cycle=podium?32:48
 const beat=podium&&data.honors&8?frontTime:0
 const leap=data.veteran?.55*Math.sin(Math.PI*unit(frontTime/1.24)):0
 athlete({...data,h,x:0,y:0,z:data.rise?data.riseZ:data.veteran?leap:.3*Math.abs(Math.sin(beat*4)),yaw:data.rise?data.yaw:-.1+.14*Math.sin(frontTime*.93)+Math.PI*(data.veteran?4*smooth(frontTime/1.24):2*smooth(beat/.83)),stride:0,f:f%cycle+base,g:base+(f+1)%cycle,w:t-f,displayBall:!podium},true)
}
function camera(dt,ratio){
 const a=actors[round.viewer]||actors[0],b=balls[a.id+2],onBall=a.orb&&!a.out&&b&&b.state!==3&&a.morph<.62*.62
 const {end,half}=sea
 const flying=onBall&&b.state===2,grounded=onBall&&b.state===0
 // Use the actual viewing axis as the blend key, including the escape view.
 // Interpolating to a carrier facing the other way would cross through the ball.
 const dir=grounded?globalThis.runnerLens.forward:flying?b.attack:onBall&&b.state===1?actors[b.owner]?.side||1:a.side
 let eye,target,fov=46,subject=onBall?[b.x,b.y,b.z]:[a.x,a.y,a.z+1.3]
 if(round.angle===2){
  const distance=Math.max(end*1.84,half*3.2/ratio)
  eye=[0,-end*.42,distance];target=[0,-end*.065,0];fov=70
 }else if(round.angle===1){
  eye=[half+10,clamp(subject[1]-7,-end+4,end-4),10];target=[subject[0]*.6,subject[1],1.1];fov=56
 }else if(soloMode(round.kind)&&!onBall){
  const x=clamp(a.x*.8,-9,9),y=clamp(a.y*.83,4-end,end-4)
  eye=[x,y-5,23];target=[x,y,.18];fov=64
 }else if(grounded){
  const {back,up,look,fov:lens,forward}=globalThis.runnerLens
  const entry=forward===a.side?globalThis.runnerLens.entry:1
  const floor=b.ground||0
  eye=[mix(a.x*.94+1.67*a.side,b.x,entry),mix(a.y-7.05*a.side,b.y-back*forward,entry),floor+mix(4.52,.49+up,entry)]
  target=[mix(a.x*.70,b.x,entry),mix(a.y+10*a.side,b.y+look*forward,entry),floor+mix(.92,.59,entry)]
  fov=mix(46,lens,entry)
 }else if(onBall){
  eye=[b.x+.94*dir,b.y-dir*(flying?3.55:4.22),b.z+(flying?1.1:1.48)]
  target=[b.x,b.y+9*dir,flying?1.48:.74];fov=flying?60:48
 }else{
  const turn=status.charging&&round.viewer===0&&round.mode!==17?Math.sign(status.heading)*Math.max(0,Math.abs(status.heading)-.22)*.58:0
  const sn=Math.sin(turn),cs=Math.cos(turn),side=a.side
  const dx=-a.x*.06+1.67*side,lx=-a.x*.30
  eye=[a.x+dx*cs-7.05*sn,a.y-(7.05*cs+dx*sn)*side,4.52+a.z]
  target=[a.x+lx*cs+10*sn,a.y+(10*cs-lx*sn)*side,.92+a.z*.8]
 }
 if(round.mode===8){
  const fly=smooth((status.countdown-.65)/1.35)
  eye[0]+=fly*6;eye[1]-=fly*4;eye[2]+=fly*11;fov+=fly*9
 }
 const key=[dir,round.viewer,round.angle,!!flying].join('/')
 const jump=cam&&Math.hypot(cam.subject[0]-subject[0],cam.subject[1]-subject[1])>8
 if(cam&&camKey===key&&!flying&&!jump&&!(grounded&&round.angle<=0)){
  const q=1-Math.exp(-dt*12)
  for(let i=0;i<3;i++){eye[i]=mix(cam.eye[i],eye[i],q);target[i]=mix(cam.target[i],target[i],q)}
  fov=mix(cam.fov,fov,q)
 }
 camKey=key;cam={eye,target,fov,subject}
 vp=M.perspective(M.create(),fov*deg,ratio,.12,200)
 const look=M.lookAt(M.create(),eye,target,[0,0,1])
 M.multiply(vp,vp,look)
 backdrop(ratio,clamp(look[10],0,1))
 projection(eye)
 const depth=-(look[2]*subject[0]+look[6]*subject[1]+look[10]*subject[2]+look[14])
 // The player's depth changes with throw angle, replay, sideline and morph.
 // Reject whole fans against that plane, never just a fraction of their faces.
 cam.fanNear=Math.max(4.4,depth+.75)
 return round.angle===2||soloMode(round.kind)&&!onBall?0:Math.max(.8,depth-(onBall?.32:.65))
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
function backdrop(ratio,pitch){
 gl.disable(gl.DEPTH_TEST);gl.useProgram(sky);gl.bindVertexArray(null)
 gl.uniform1i(gl.getUniformLocation(sky,'theme'),court);gl.uniform1f(gl.getUniformLocation(sky,'ratio'),ratio)
 gl.uniform1f(gl.getUniformLocation(sky,'pitch'),pitch);gl.drawArrays(gl.TRIANGLES,0,3)
}
const goalTransforms=[],wallTransforms=[]
function prepareGates(){
 const vertices=[]
 for(let v=0;v<8;v++)vertices.push((v&1)-.5,((v>>1)&1)-.5,((v>>2)&1)-.5,0,0,1,1,1,1)
 gatePost=mesh(new Float32Array(vertices),new Uint16Array([0,1,2,2,1,3,4,6,5,6,7,5,0,4,1,1,4,5,2,3,6,3,7,6,0,2,4,4,2,6,1,5,3,3,5,7]))
 const [kind,w,breach,height,meteor]=catalog('gate',0,0,false)[0],k=.32,tall=2.6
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
function drawArena(clearance,home=false){
 gl.uniform4fv(uniform.feet,feet)
 if(home){
  const base=transform(0,0,-1.65)
  M.scale(base,base,[28,14,1]);draw(ground,base,5)
 }else draw(ground,transform(0,0,-.04,0,16),5)
 const floor=M.create()
 if(!home)M.scale(floor,floor,[sea.half/12,sea.end/34,1])
 else if(court===5)M.scale(floor,floor,[16/12,42/34,1])
 draw(ground,floor,0);gl.uniform1f(uniform.clearance,clearance)
 const ocean=!home&&sea.on
 if(ocean){const water=transform(0,0,-.55);draw(ground,M.scale(water,water,[14,5,1]),0)} // open sea instead of the beach
 else if(courts[court])draw(courts[court],court===5?ident:floor,1)
 gl.uniform1f(uniform.clearance,0)
 if(!home&&round.kind===breachKind){
  gl.uniform2f(uniform.opening,round.holeX,round.gap)
  draw(gatePost,wallTransforms[2*sea.half],7)
 }
 if(!home&&round.kind===gateKind)for(const goal of goalTransforms[sea.end])draw(gatePost,goal,4)
 if(ocean)drawShips()
 const eye=heroLesson?heroLesson.eye:home?sideline:cam?.eye
 const near=heroLesson?Math.max(4.4,clearance+.75):home?10:cam.fanNear
 audience(home?0:round.crowd,home?0:round.groan,eye,home,near)
}
// Pirate Ship Ambush, the same pieces as Stage.ships() on Android.
function box(x,y,z0,sx,sy,sz,r,g,b,a=0,off=0){
 const m=transform(x,y,z0+sz/2,a);if(off)M.translate(m,m,[off,0,0]);M.scale(m,m,[sx,sy,sz])
 gl.uniform3f(uniform.tint,r,g,b);draw(gatePost,m,11)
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
  draw(spheres[9],transform(x+u*Math.cos(a),y+u*Math.sin(a),i===3?1.78:1.5,0,.4),8,0,.18)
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
 gl.uniform1f(uniform.clock,time);gl.uniform2f(uniform.limits,court===5?16:12,12)
 homeRally(reduced.matches?1.36:time)
 feet.fill(0)
 for(const p of rallyPlayers)feet.set([p.x,p.y,1,1],4*p.id)
 drawArena(0,true)
 for(const p of rallyPlayers)athlete(p)
 draw(spheres[8],transform(pass.x,pass.y,pass.z,pass.spin,1.18),3,0,.55)
}
// WebKit can lose the composited image if the drawing buffer is reallocated
// after its first frame. Resize only the viewport, anchored at the GL origin.
// The stage clips the unused pixels. Projection and touch stay in CSS pixels.
const lightDevice=(navigator.deviceMemory||8)<=2||(navigator.hardwareConcurrency||8)<=2
const pixelLimit=lightDevice?1600000:3000000
function pixelRatio(w,h){
 return Math.min(devicePixelRatio||1,lightDevice?2:3,Math.sqrt(pixelLimit/(w*h)))
}
function allocateStage(){
 const long=Math.max(innerWidth,innerHeight,screen.width,screen.height)
 const short=Math.max(Math.min(innerWidth,innerHeight),Math.min(screen.width,screen.height))
 const size=Math.min(gl.getParameter(gl.MAX_RENDERBUFFER_SIZE),lightDevice?1850:2880)
 const density=Math.min(pixelRatio(long,short),size/long,(lightDevice?920:1440)/short)
 canvas.width=Math.round(Math.min(size,Math.max(960,long*density)))
 canvas.height=Math.round(Math.min(size,Math.max(720,short*density)))
}
// The stage can shed 3D pixels under sustained load without reallocating GL,
// moving a control or lowering text resolution. Restore only between games.
let sceneLevel=0,sceneTime=0,sceneFrames=0,samplingMatch=false
function sampleScene(dt,playing){
 if(playing!==samplingMatch||dt<=0){
  sceneTime=sceneFrames=0;samplingMatch=playing
  if(dt<=0)return
 }
 // A hitch counts once. Consecutive capped frames still need relief.
 sceneTime+=Math.min(.1,dt);sceneFrames++
 if(sceneTime<(playing?2.4:9))return
 const fps=sceneFrames/sceneTime
 sceneFrames=sceneTime=0
 if(playing&&fps<46)sceneLevel=Math.min(2,sceneLevel+1)
 else if(!playing&&fps>=57)sceneLevel=Math.max(0,sceneLevel-1)
}
let drawnWidth=0,drawnHeight=0
function render(dt){
 if(view!=='home'&&vertical.matches)return
 time+=dt;frontTime+=dt
 const w=stage.clientWidth,h=stage.clientHeight
 if(!w||!h)return
 const ratio=w/h,native=Math.min(devicePixelRatio||1,canvas.width/w,canvas.height/h)
 const playing=view==='game'&&round.mode===1
 sampleScene(dt,playing)
 const factor=playing&&sceneLevel?(sceneLevel===1?.85:.71):1
 const scale=Math.min(native,Math.max(720/h,native*factor))
 const width=Math.round(w*scale),height=Math.round(h*scale)
 if(width!==drawnWidth||height!==drawnHeight){
  canvas.style.width=(100*canvas.width/width)+'%';canvas.style.height=(100*canvas.height/height)+'%'
  drawnWidth=width;drawnHeight=height
 }
 gl.viewport(0,0,width,height);gl.clearColor(0,0,0,0);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT)
 if(view==='setup'&&heroLesson){renderLesson(dt,w,h,ratio,width,height);return}
 if(view==='setup'&&showcase){renderGallery(ratio);return}
 if(view==='menu'||view==='setup'&&$('#setup').matches('.quick,.rankSearch')&&!posePreview){renderHome(ratio);return}
 if(view==='setup'&&!posePreview&&!awardActive){
  if(tab==='profile'){identityActor(width,height);return}
  if(tab==='store'||tab==='kit'){collectionActor(ratio,tab==='store');return}
 }
 if(view!=='game'&&view!=='break'){previewActor(ratio);return}
 if(!actors.length)return
 if(round.mode===8&&status.countdown>2){lineup(width,height);return}
 drawAthletes(camera(dt,ratio))
}
function drawAthletes(clearance,preview=false){
 feet.fill(0);wrists.length=0
 for(const p of actors)feet.set([p.x,p.y,p.out||p.orb?0:1,p.orb?0:1],4*p.id)
 drawArena(clearance,preview)
 ballContacts()
 for(const p of actors){if(p.up>0)rescueTrail(p);athlete(p)}
 balls.forEach(matchBall)
 for(const p of actors)if(p.echo>0&&!p.orb){
  gl.enable(gl.BLEND);gl.blendFunc(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA);gl.depthMask(false)
  athlete({...p,x:p.echoX,y:p.echoY},false,true)
  gl.depthMask(true);gl.disable(gl.BLEND)
 }
}
function makePortraits(){
 gl.viewport(0,0,96,96)
 vp=M.ortho(M.create(),-.97,.97,-.97,.97,.1,22)
 M.multiply(vp,vp,M.lookAt(M.create(),[0,-10,0],[0,0,0],[0,0,1]))
 projection([0,-10,0])
 gl.uniform3f(uniform.badge,48,48,47.5)
 for(let h=0;h<7;h++){
  gl.clearColor(0,0,0,0);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT)
  const root=transform(0,0,-2.04)
  for(const p of parts[h])if(p.head||p.face===1||p.name.endsWith(' / braid physics')){
   M.multiply(tmp,root,p.anim.subarray(0,16));draw(p,tmp,2)
  }
  const icon=document.createElement('canvas')
  icon.width=icon.height=96;icon.getContext('2d').drawImage(canvas,0,canvas.height-96,96,96,0,0,96,96);avatars[h]=icon
 }
}
async function initScene(){
 if(!gl)throw Error('WebGL 2 required')
 allocateStage()
 program=link(shaders.VS,shaders.FS);sky=link(shaders.SKYV,shaders.SKYF);frameProgram=link(shaders.SKYV,shaders.WINDOW)
 const locate=(shader,keys)=>Object.fromEntries(keys.map(k=>[k,gl.getUniformLocation(shader,k)]))
 framed=locate(frameProgram,['edge','clock','pattern'])
 uniform=locate(program,['vp','model','eye','kind','team','theme','power','clock','feet','clearance','skin','limits','opening','badge','tint','ship','runner'])
 ground=mesh(new Float32Array([[-12,-34],[12,-34],[-12,34],[12,34]].flatMap(p=>[...p,0,0,0,1,1,1,1])),new Uint16Array([0,1,2,1,3,2]))
 prepareGates()
 const results=await Promise.all([read('fans.bin'),read('players.bin',true),read('gear.bin','wear'),read('meteor.bin','meteor'),read('runners.bin','runners')])
 fan=results[0];makePortraits();loaded=true
}
