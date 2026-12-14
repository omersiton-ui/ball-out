const heroes=['ZOE','KAI','RIN','MAX','LUNA','LEO','FLUX'],skills=['CURVE','SKIP','DECOY','BOOST','PARRY','DASH','PHASE']
const {mat4:M,vec4:V}=glMatrix
const canvas=document.querySelector('#scene'),gl=canvas.getContext('webgl2',{alpha:true,antialias:true})
const actors=[],balls=[],guide=[],parts=heroes.map(()=>[]),spheres=[],courts=[]
let status={},court=0,hero=1,view='home',time=0,cam,vp,fan,ground,program,sky,uniform,loaded=false
window.actor=(id,h,x,y,z,yaw,f,g,w,side,shield,power,orb,morph,up,hits,falls,vx,vy)=>actors[id]={id,h,x,y,z,yaw,f,g,w,side,shield,power,orb,morph,up,hits,falls,vx,vy}
window.ball=(id,h,x,y,z,spin,state,power,side,owner)=>balls[id]={id,h,x,y,z,spin,state,power,side,owner}
window.aim=(i,x,y,z)=>guide[i]=[x,y,z]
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
 const r=await fetch(file);if(!r.ok)throw Error(file)
 const b=await r.arrayBuffer(),v=new DataView(b);let offset=0
 function int(){let n=v.getUint32(offset,true);offset+=4;return n}
 function bytes(n){let p=offset;offset+=n;return b.slice(p,offset)}
 function model(){let n=int(),k=int();return mesh(new Float32Array(bytes(n*36)),new Uint16Array(bytes(k*2)))}
 if(!rig)return model()
 let total=int(),poses=int()
 for(let i=0;i<total;i++){
  const name=new TextDecoder().decode(bytes(int())),part=model(),h=heroes.indexOf(name.split(' /')[0])
  part.anim=new Float32Array(bytes(poses*64));part.name=name
  if(name==='Match ball')spheres[8]=part
  else if(name==='Rin / afterimage')spheres[7]=part
  else if(h>=0){if(name.endsWith('ball form'))spheres[h]=part;else parts[h].push(part)}
 }
}
const ident=M.create(),tmp=M.create(),joint=M.create()
function transform(x,y,z,a=0,k=1){
 const m=M.create();M.translate(m,m,[x,y,z]);M.rotateZ(m,m,a);M.scale(m,m,[k,k,k]);return m
}
function draw(part,m,kind,team=0,power=0){
 gl.uniformMatrix4fv(uniform.model,false,m);gl.uniform1i(uniform.kind,kind);gl.uniform1i(uniform.team,team);gl.uniform1f(uniform.power,power)
 gl.bindVertexArray(part.vao);gl.drawElements(gl.TRIANGLES,part.n,gl.UNSIGNED_SHORT,0)
}
function athlete(a,show=false){
 let k=a.orb?Math.max(0,a.morph/.62):a.up>0?Math.min(1,(.84-a.up)*2):1
 if(k<.01)return
 const root=transform(a.x,a.y,a.z,a.yaw,k)
 if(a.shield)M.rotateX(root,root,-.2)
 for(const p of parts[a.h]){
  if(p.name.endsWith(show&&a.f>=104&&a.f<123?' / expression':' / entrance'))continue
  for(let j=0;j<16;j++)joint[j]=(1-a.w)*p.anim[a.f*16+j]+a.w*p.anim[a.g*16+j]
  M.multiply(tmp,root,joint)
  draw(p,tmp,2,show?0:a.side===1?1:2)
  if(show&&p.name.endsWith(' / glove.L'))draw(spheres[a.h],transform(tmp[12]-.075,tmp[13]+.055,tmp[14]+.49,Math.sin(time*2.4)*.57,.96),3)
 }
}
function project(pt){
 const p=V.transformMat4([], [...pt,1],vp)
 return p[3]>.1?[(p[0]/p[3]+1)*canvas.clientWidth/2,(1-p[1]/p[3])*canvas.clientHeight/2,p[3]]:null
}
function render(dt){
 time+=dt
 const ratio=canvas.clientWidth/canvas.clientHeight,scale=Math.min(devicePixelRatio,1.6,1600/canvas.clientWidth)
 const width=Math.round(canvas.clientWidth*scale),height=Math.round(canvas.clientHeight*scale)
 if(canvas.width!==width||canvas.height!==height){canvas.width=width;canvas.height=height}
 gl.viewport(0,0,width,height);gl.clearColor(0,0,0,0);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT)
 const show=view==='home'||view==='setup',a=actors[0]
 let eye,target,fov=46
 if(show){eye=[0,-6.25,1.7];target=[0,0,1.5];fov=ratio<.85?48:41}
 else{
  const b=balls[2],onBall=a.orb&&b&&b.state!==3&&a.morph<.16
  let turn=status.charging?Math.sign(status.heading)*Math.max(0,Math.abs(status.heading)-.22)*.58:0
  if(onBall&&b.state===0){
   const limit=(pos,vel,bound)=>Math.max(-bound,Math.min(bound,pos+Math.max(-3,Math.min(3,vel*.30))))
   const x=limit(b.x,a.vx,court===5?14:10),y=limit(b.y,a.vy,court===5?40:32)
   eye=[x,y-6.2,b.z+8.4];target=[x,y,b.z];fov=55
  }else if(onBall){eye=[b.x+.8,b.y-4.4,b.z+1.9];target=[b.x,b.y+8,1];fov=57}
  else{eye=[a.x*.94+1.67-7*Math.sin(turn),a.y-7.05*Math.cos(turn),4.52+a.z];target=[a.x*.70+10*Math.sin(turn),a.y+10*Math.cos(turn),.92+a.z*.8]}
  if(cam&&!(onBall&&b.state===2)){
   const smooth=eye.map((v,i)=>cam[i]+(v-cam[i])*(1-Math.exp(-dt*14)))
   if(onBall&&b.state===0)target=target.map((v,i)=>v+smooth[i]-eye[i])
   eye=smooth
  }
  cam=eye
  gl.disable(gl.DEPTH_TEST);gl.useProgram(sky);gl.bindVertexArray(null)
  gl.uniform1i(gl.getUniformLocation(sky,'theme'),court);gl.uniform1f(gl.getUniformLocation(sky,'ratio'),ratio)
  gl.uniform1f(gl.getUniformLocation(sky,'pitch'),.45);gl.drawArrays(gl.TRIANGLES,0,3)
 }
 vp=M.perspective(M.create(),fov*Math.PI/180,ratio,.12,200)
 M.multiply(vp,vp,M.lookAt(M.create(),eye,target,[0,0,1]))
 gl.enable(gl.DEPTH_TEST);gl.useProgram(program);gl.uniformMatrix4fv(uniform.vp,false,vp);gl.uniform3fv(uniform.eye,eye)
 gl.uniform1i(uniform.theme,court);gl.uniform1f(uniform.clock,time)
 if(show){
  const pose=(time*17)%48,f=Math.floor(pose)
  athlete({h:hero,x:0,y:0,z:0,yaw:-.18,f:f+98,g:98+(f+1)%48,w:pose-f},true)
  return
 }
 const feet=new Float32Array(40)
 for(const p of actors)feet.set([p.x,p.y,p.orb?0:1,1],4*p.id)
 gl.uniform4fv(uniform.feet,feet);gl.uniform1f(uniform.clearance,2)
 draw(ground,transform(0,0,-.04,0,16),5)
 let floor=M.create();if(court===5)M.scale(floor,floor,[16/12,42/34,1])
 draw(ground,floor,0);draw(courts[court],ident,1)
 gl.uniform1f(uniform.clearance,0)
 for(const p of actors)athlete(p)
 balls.forEach(b=>{
  if(b.state===3)return
  let s=b.h===8?1.21:1.15
  if(b.state===1)s+=(actors[b.owner]?.power||0)*.28
  if(b.id>=2&&b.id<12&&actors[b.id-2]?.morph>.35)return
  const m=transform(b.x,b.y,b.z,b.side===1?Math.PI:0,s)
  if(b.state!==1)M.rotateX(m,m,b.spin)
  draw(spheres[b.h],m,3,b.side===1?1:b.side===-1?2:0,b.power)
 })
}
async function initScene(){
 if(!gl)throw Error('WebGL 2 required')
 program=link(shaders.VS,shaders.FS);sky=link(shaders.SKYV,shaders.SKYF)
 uniform=Object.fromEntries(['vp','model','eye','kind','team','theme','power','clock','feet','clearance'].map(k=>[k,gl.getUniformLocation(program,k)]))
 ground=mesh(new Float32Array([[-12,-34],[12,-34],[-12,34],[12,34]].flatMap(p=>[...p,0,0,0,1,1,1,1])),new Uint16Array([0,1,2,1,3,2]))
 await read('players.bin',true);loaded=true
}