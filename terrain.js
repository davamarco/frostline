import * as T from './lib/three.module.min.js'
import {engine,vec,drag,ribbon,clamp} from './engine.js?v=wide1'
const lifts=['Summit','Ridge','Meadow','Park']
export const trails=[
 ['North Bowl',1,1.8,1240,0],['First Light',0,.7,320,2],['Pine Bend',0,1.1,470,2],
 ['Coyote Run',1,1.4,940,1],['Cold Snap',2,1.7,1450,0],['High Noon',1,1.2,820,1],
 ['Soft Landing',0,.9,420,2],['Snow Park',1,.8,560,3],['Upper Fork',2,1.6,1390,0],
 ['West Ridge',1,1.5,990,1],['Glacier Cut',2,1.4,1360,0],['Moon Walk',0,.8,380,2],
 ['Silver Spur',1,1.6,1020,1],['Ice Fall',2,1.9,1500,0],['Switchback',1,1.3,710,3]
].map(([name,grade,dist,drop,i])=>({name,grade,dist,drop,lift:lifts[i],i}))
const mix=(a,b,p)=>a+(b-a)*p,fract=x=>x-Math.floor(x),rand=(a,b)=>fract(Math.sin(a*17.47+b*93.42)*7327.13)
function noise(x,y){
 const a=Math.floor(x),b=Math.floor(y),c=x-a,d=y-b,u=c*c*(3-2*c),v=d*d*(3-2*d)
 return mix(mix(rand(a,b),rand(a+1,b),u),mix(rand(a,b+1),rand(a+1,b+1),u),v)
}
const ridges=[[0,-2,5.15,1,1],[-3.4,-1.65,3.91,.92,1.27],[3,-3,4.37,1.1,1.1],[-5.3,.4,2.77,1.2,1.3],[4.1,.1,3.1,.8,1.3],[6,-2.7,3,1,1],[-4,-5,3.6,.9,1.1]]
function height(x,z){
 const u=x+.72*(noise(x*.74,z*.76)-.5),v=z+.62*(noise(z*.6+10,x*.6)-.5)
 let e=0
 for(const [a,b,h,l,k] of ridges){
 const d=Math.hypot((u-a)/l,(v-b)/(k*(v>b?1.38:1)))
 e=Math.max(e,h*Math.pow(Math.max(0,1-d/6.5),1.52))
 }
 let f=.54,r=0,m=.67
 for(let i=0;i<6;i++){const a=1-Math.abs(2*noise(u*f,v*f*.69)-1);r+=m*(a*a-.32);m*=.53;f*=2.12}
 const edge=clamp((11-Math.hypot(x,z))*.43,0,1)
 return (e+(r+.18)*(.38+e*.224))*edge
}
const point=(x,z,offset=.12)=>vec(x,height(x,z)+offset,z)
const S=216,span=23
let base
function ground(){
 if(base)return base
 const geo=new T.PlaneGeometry(span,span,S,S);geo.rotateX(-Math.PI/2)
 const p=geo.attributes.position
 for(let i=0;i<p.count;i++)p.setY(i,height(p.getX(i),p.getZ(i)))
 geo.computeVertexNormals()
 base=geo;return geo
}
function terrainMaterial(end){
 return new T.ShaderMaterial({uniforms:{evening:{value:end?1:0}},vertexShader:`
 varying vec3 world, norm; varying float dist;
 void main(){world=position;norm=normal; vec4 v=modelViewMatrix*vec4(position,1.);dist=-v.z;gl_Position=projectionMatrix*v;}`,
 fragmentShader:`
 uniform float evening;varying vec3 world,norm; varying float dist;
 void main(){
 vec3 n=normalize(mix(normalize(norm),normalize(cross(dFdx(world),dFdy(world))),0.36));
 float light=clamp(dot(n,normalize(vec3(-.67,.52,-.46)))*.5+.38,.0,1.);
 float alt=clamp(world.y*.24,.0,1.);
 vec3 shade=mix(vec3(.145,.205,.25),vec3(.66,.72,.74),light*light);
 shade+=.17*alt-.04*(1.-alt);
 float lines=world.y*8.;
 float w=fwidth(lines);
 float grid=1.-smoothstep(0.,max(.015,w*.92),abs(fract(lines-.5)-.5));
 shade+=vec3(.14,.15,.15)*grid*(1.-smoothstep(.25,.85,w))*smoothstep(.05,.36,world.y);
 float f=smoothstep(6.5,11.3,length(world.xz));
 vec3 haze=mix(vec3(.12,.178,.225),vec3(.46,.53,.58),evening);
 shade=mix(shade,haze,clamp(.1+smoothstep(13.,25.,dist)*.83+evening*.11,0.,1.));
 float grain=fract(sin(dot(gl_FragCoord.xy,vec2(12.9898,78.233)))*43758.5453);
 gl_FragColor=vec4(shade+grain*.019,(1.-f)*smoothstep(.0,.18,world.y));
 }`,transparent:true,side:T.FrontSide})
}
function trajectory(i){
 const {i:k}=trails[i],start=[[.09,-1.88],[-3.4,-1.48],[2.65,1.85],[3.8,.42]][k],dest=[[1.6,5.32],[-1.6,5.8],[3.18,5.85],[4.7,5.32]][k]
 let pts=[]
 const amount=([0,-.38,.55,.52,1.5,-.65,1.2,-.29,-1.36,-1.45,2.4,-1.1,1.4,-2.25,1.06][i])
 for(let j=0;j<=150;j++){
 const a=j/150,turn=Math.sin(a*3.4*Math.PI+i*.93)*.64+amount
 const x=mix(start[0],dest[0],a)+Math.sin(a*Math.PI)*turn
 const z=mix(start[1],dest[1],a)
 pts.push(point(x,z,.115))
 }
 return new T.CatmullRomCurve3(pts)
}
function chairs(scene,cam){
 const group=new T.Group();cam.add(group);scene.add(cam)
 const ink=new T.MeshBasicMaterial({color:0x111d26}),steel=new T.MeshStandardMaterial({color:0x445364,roughness:.46})
 const seat=new T.Group()
 for(let x of [-.62,.62]){
 seat.add(ribbon([vec(x,0,0),vec(x,.12,-.38),vec(x,.72,-.47),vec(x,1,-.4),vec(x,1.28,0)],.03,ink))
 seat.add(ribbon([vec(x,.36,.16),vec(x,.48,-.07),vec(x,.46,-.35)],.022,ink))
 }
 for(let [a,b,c,y,z] of [[1.34,.11,.69,0,-.02],[1.35,.46,.09,.39,-.35],[1.26,.06,.07,1.28,0],[.41,.07,.09,2,0]]){
 const obj=new T.Mesh(new T.BoxGeometry(a,b,c),steel);obj.position.set(0,y,z);seat.add(obj)
 }
 seat.add(ribbon([vec(0,1.27,0),vec(0,1.8,0),vec(-.09,1.94,0),vec(0,2,0)],.038,ink))
 for(const x of [-.27,.27])seat.add(ribbon([vec(x,0,-.36),vec(x,.65,-.36)],.018,ink))
 seat.add(ribbon([vec(-.63,.46,.2),vec(.63,.46,.2)],.03,ink))
 const line=t=>vec(-2+5.25*t,.23+2.5*t-.15*Math.sin(t*Math.PI),-19+13.5*t)
 group.add(ribbon([-.50,-.2,.1,.4,.7,1,1.30].map(line),.023,ink,64))
 const list=Array.from({length:6},()=>{let obj=seat.clone();obj.rotation.y=-.68;group.add(obj);return obj})
 scene.add(new T.HemisphereLight(0xddeeff,0x182433,1.35))
 return time=>{list.forEach((o,j)=>{let a=((j+time*.021+.64)%6)*.35-.8;o.visible=a>-.35;o.scale.setScalar(clamp((a+.35)/.35,0,1));o.position.copy(line(a));o.position.y-=2*o.scale.y;o.rotation.z=.012*Math.sin(1.3*time+j)})}
}
function software(ctx,w,h,cam,route,end){
 ctx.clearRect(0,0,w,h)
 const project=p=>{const a=p.clone().project(cam);return [(a.x+1)*w*.5,(1-a.y)*h*.5]}
 const g=ground().attributes.position
 ctx.lineWidth=.8
 for(let j=0;j<=S;j+=2){
 ctx.beginPath()
 for(let i=0;i<=S;i+=2){
 const k=j*(S+1)+i,pt=vec().fromBufferAttribute(g,k)
 const [x,y]=project(pt);if(!i)ctx.moveTo(x,y);else ctx.lineTo(x,y)
 }
 ctx.lineTo(2*w,2*h);ctx.lineTo(-w,2*h);ctx.closePath()
 ctx.fillStyle=end?'#415769':'#233543';ctx.fill();ctx.strokeStyle='#adbdc8a8';ctx.stroke()
 }
 if(!end){ctx.beginPath();route.getPoints(96).forEach(p=>ctx.lineTo(...project(p)));ctx.strokeStyle='#d5fd33';ctx.lineWidth=4;ctx.stroke()}
}
export function makeMountain(el,end,reduced,phone){
 let yaw=end?.7:.24,tilt=end?.23:.49,dist=end?14.4:17.8,aim=vec(0,1.9,0),flight=null,route=trajectory(0),path,labels=[],active=0,force=true
 const sceneData={},proj=vec()
 function tag(type){
 const elmt=document.createElement('div');elmt.className='marker '+type;elmt.innerHTML='<span></span>';el.append(elmt);labels.push(elmt)
 }
 if(!end){tag('');tag('current');tag('')}
 const flyBtn=document.getElementById('fly')
 function stop(){flight=null;force=true;flyBtn.textContent='▶  Fly the trail'}
 function reset(){stop();yaw=.24;tilt=.49;dist=17.8}
 function zoom(factor){stop();dist=clamp(dist/factor,9,24)}
 function turn(x,y){stop();yaw-=x*3;tilt=clamp(tilt+y*1.8,.2,1.28)}
 if(!end){
 drag(el,turn)
 el.onkeydown=e=>{if(e.key==='ArrowLeft'||e.key==='ArrowRight'){turn(e.key==='ArrowLeft'?.05:-.05,0);e.preventDefault()}}
 }
 function select(i){
 stop();active=i;route=trajectory(i)
 if(path){
 path.geometry.dispose();path.geometry=new T.TubeGeometry(route,170,.032,7,false)
 }
 const tr=trails[i]
 labels.forEach((l,j)=>l.firstChild.textContent=[tr.lift+' lift',tr.name,'Base'][j])
 let line=route.getPoints(40).map((p,j)=>(j?'L':'M')+j*8.5+' '+(51-p.y*8.5)).join(' ')
 document.querySelector('#profile svg').innerHTML='<path d="'+line+'L340 55H0Z" fill="#ffffff12"/><path d="'+line+'" stroke="#e0eaf3" fill="none" stroke-width="2"/><circle cx="0" cy="'+(51-route.getPoint(0).y*8.5)+'" r="4" fill="#daff00"/>'
 reset()
 }
 function fly(){
 if(flight!==null){reset();return}
 flight=0;flyBtn.textContent='■  End flight'
 }
 engine(el,({cam,ctx,w,h,t,dt,dirty},data)=>{
 let baseY=el.getBoundingClientRect().top/h
 const compact=phone.matches
 let a=yaw+(reduced?0:.044*Math.sin(t*.21)+baseY*.23),e=tilt,d=dist
 aim.set(0,end?4.65:1.68,0)
 if(compact&&!end){
   const mid=route.getPoint(.5)
   aim.set(mid.x*.91,1.68,mid.z*.56)
   d*=Math.max(1,Math.min(1.28,.81*h/w))
 }
 if(flight!==null){
 flight+=dt/9.5
 const u=Math.min(1,flight),progress=(1-Math.cos(u*Math.PI))/2
 const blend=Math.min(1,u*6,(1-u)*6),smooth=blend*blend*(3-2*blend)
 const focus=route.getPoint(progress)
 aim.lerp(focus,smooth);d=mix(d,5.2,smooth);e=mix(e,.74,smooth);a+=smooth*(1.1-progress*2)
 if(u>=1)reset()
 }
 if(ctx&&!dirty&&!force&&flight===null&&Math.abs(baseY-sceneData.prev)<.015)return false
 sceneData.prev=baseY;force=false
 cam.position.copy(aim).add(vec(Math.sin(a)*Math.cos(e),Math.sin(e),Math.cos(a)*Math.cos(e)).multiplyScalar(d))
 cam.lookAt(aim);cam.updateProjectionMatrix();cam.projectionMatrix.elements[8]=compact?0:(end?-.13:-.273);cam.updateMatrixWorld()
 if(ctx)software(ctx,w,h,cam,route,end)
 if(end)data.animate(reduced?0:t)
 else labels.forEach((l,i)=>{
 proj.copy(route.getPoint([0,.52,1][i])).project(cam)
 const x=(proj.x+1)*.5,y=(1-proj.y)*.5
 l.hidden=x<(compact?.04:.35)||x>.957||y<.085||y>.899||proj.z>1
 if(compact&&w>h*1.2&&((y<.26&&x>.51)||y>.82))l.hidden=true
 if(compact)l.firstChild.style.left=clamp(x*w,68,w-68)-x*w+'px'
 else if(l.firstChild.style.left)l.firstChild.style.removeProperty('left')
 l.style.transform='translate('+Math.round(x*w)+'px,'+Math.round(y*h)+'px)'
 })
 },({scene,cam})=>{
 scene.add(new T.Mesh(ground(),terrainMaterial(end)))
 if(end)return {animate:chairs(scene,cam)}
 path=new T.Mesh(new T.TubeGeometry(route,170,.032,7,false),new T.MeshBasicMaterial({color:0xd8ff14,depthTest:false,transparent:true}))
 path.renderOrder=5;scene.add(path)
 for(let i of [0,3,1,7]){
 const p=trajectory(i),line=new T.Mesh(new T.TubeGeometry(p,115,.012,5,false),new T.MeshBasicMaterial({color:0xe4eef8,transparent:true,opacity:.57}))
 scene.add(line)
 }
 return {}
 })
 return {select,fly,reset,zoom}
}
