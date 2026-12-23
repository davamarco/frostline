import riderURL from './assets/rider.webp'
const photo=new Image()
photo.src=riderURL
import * as T from './lib/three.module.min.js'
import {engine,vec,drag,clamp,ribbon} from './engine.js?v=wide1'
function round(w,h,r){
 const a=w/2,b=h/2,p=new T.Shape()
 p.moveTo(-a+r,-b);p.lineTo(a-r,-b);p.quadraticCurveTo(a,-b,a,-b+r);p.lineTo(a,b-r);p.quadraticCurveTo(a,b,a-r,b);p.lineTo(-a+r,b);p.quadraticCurveTo(-a,b,-a,b-r);p.lineTo(-a,-b+r);p.quadraticCurveTo(-a,-b,-a+r,-b)
 return p
}
const W=4.48,H=6.55
function sticker(c,side){
 const shape=new T.ShapeGeometry(round(W,H,.38))
 const pos=shape.attributes.position,uv=shape.attributes.uv
 for(let i=0;i<uv.count;i++)uv.setXY(i,.5+pos.getX(i)/W,.5+pos.getY(i)/H)
 const tex=new T.CanvasTexture(c)
 tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=6
 const item=new T.Mesh(shape,new T.MeshStandardMaterial({map:tex,roughness:.36,metalness:.025}))
 item.position.z=.125*side;item.rotation.y=side===1?0:Math.PI
 return item
}
function paint(c,data,rear){
 const p=c.getContext('2d'),img=photo
 const frost=p.createLinearGradient(0,0,800,1300)
 frost.addColorStop(0,'#ffffff');frost.addColorStop(.64,'#c3d5e3');frost.addColorStop(1,'#edf8ff')
 p.fillStyle=frost;p.fillRect(0,0,900,1320)
 p.fillStyle='#10130f'
 p.save();p.transform(1,0,-.18,1,87,0)
 p.font='900 88px G';p.letterSpacing='-6px'
 p.fillText('Frostline',156,222)
 p.beginPath()
 p.save();p.translate(0,148);p.scale(2.3,2.3)
 p.fill(new Path2D('M0 31 24 3h10L10 31Zm16 0L40 3h5l13 28H46L39 16 27 31Z'))
 p.restore()
 p.font='400 218px A';p.letterSpacing='-3px';p.fillText(data.label.toUpperCase(),42,472,793)
 p.restore()
 if(!rear&&img.naturalWidth){
 p.fillStyle='#daff18';p.beginPath();p.moveTo(0,970);p.lineTo(900,535);p.lineTo(900,814);p.lineTo(0,1088);p.fill()
 p.fillStyle='#32486080'
 for(let r=0;r<56;r++)for(let i=0;i<94;i++){
 const y=920+Math.cos(i/26)*90-r*9
 p.fillRect(i*10,y,5-r*.087,5-r*.087)
 }
 p.drawImage(img,-81,473,1070,670)
 }else{
 p.fillStyle='#172531';p.fillRect(0,522,900,600)
 p.fillStyle='#cee2ee';p.font='600 33px G';p.letterSpacing='3px'
 p.fillText('YOUR FIRST RUN',54,598)
 p.fillStyle='white';p.font='800 88px G';p.letterSpacing='-3px'
 p.fillText(data.run||'North Bowl',52,703,790)
 p.font='550 38px G';p.letterSpacing='0px'
 p.fillText(data.details||'Summit lift',54,772,790)
 if(data.profile){
   p.beginPath()
   data.profile.forEach((v,i)=>p.lineTo(56+i*788/(data.profile.length-1),820+v*116))
   p.strokeStyle='#daff18';p.lineWidth=7;p.stroke()
   p.lineTo(844,947);p.lineTo(56,947);p.fillStyle='#c9ddee24';p.fill()
 }
 p.fillStyle='#fff';p.font='650 43px G'
 p.fillText(data.n+' '+(data.n===1?'rider':'riders')+'   /   $'+data.price.toLocaleString('en-US')+' USD',54,1040,600)
 p.font='700 31px G';p.fillText('DEMO',747,1040)
 }
 p.fillStyle='#f7fbff';p.fillRect(0,1114,900,206)
 p.fillStyle='#101215'
 for(let i=55;i<468;){const a=2+i%7;p.fillRect(i,1164,a,94);i+=a+(i%11+2)}
 p.font='800 43px monospace';p.letterSpacing='0px';p.fillText(data.date,512,1226,325)
 p.fillStyle='#768996';p.beginPath();p.roundRect(340,32,220,38,17);p.fill()
 p.fillStyle='#182731';p.beginPath();p.roundRect(342,39,216,26,13);p.fill()
}
function strap(){
 const c=document.createElement('canvas');c.width=192;c.height=512;const p=c.getContext('2d')
 p.fillStyle='#1b2730';p.fillRect(0,0,192,512)
 for(let y=0;y<512;y+=5){for(let x=0;x<192;x+=4){p.fillStyle=(x+y)%3?'#9aafc238':'#fff5';p.fillRect(x,y+(x%8?2:0),3,3)}}
 p.fillStyle='#080f1855';p.fillRect(0,0,8,512);p.fillRect(184,0,8,512)
 p.fillStyle='white';p.translate(130,481);p.rotate(-Math.PI/2);p.font='italic 900 86px G';p.fillText('Frostline',0,0,422)
 const tex=new T.CanvasTexture(c);tex.colorSpace=T.SRGBColorSpace;tex.wrapT=T.RepeatWrapping;tex.repeat.set(1,4)
 return new T.MeshStandardMaterial({map:tex,side:T.DoubleSide,roughness:.85})
}
export function makeTicket(el,reduced){
 let data={label:'Day pass',n:1,date:'ALL LIFTS',price:89},card,anchor,tx=0,ty=0,rot=0,tilt=0,swing=0,velocity=0,holding=false,dirty=true,faces=[],time=0
 const textures=[0,1].map(()=>{let c=document.createElement('canvas');c.width=900;c.height=1320;return c})
 function redraw(){
 textures.forEach((c,i)=>{paint(c,data,i);if(faces[i])faces[i].material.map.needsUpdate=true});dirty=true
 }
 photo.addEventListener('load',redraw)
 const turn=(x,y)=>{tx+=x*5.5;ty=clamp(ty+y*2.7,-.68,.68);velocity+=x*4}
 drag(el,(x,y)=>{holding=true;turn(x,y)},()=>{holding=false;ty=0;tx=Math.round(tx/Math.PI)*Math.PI})
 el.onpointermove=e=>{if(!holding&&!reduced){const b=el.getBoundingClientRect();ty=(.5-(e.clientY-b.top)/b.height)*.52;tx=Math.round(tx/Math.PI)*Math.PI+((e.clientX-b.left)/b.width-.5)*.65}}
 el.onpointerleave=()=>{if(!holding){tx=Math.round(tx/Math.PI)*Math.PI;ty=0}}
 el.onkeydown=e=>{if(['ArrowLeft','ArrowRight','Enter'].includes(e.key)){e.preventDefault();tx+=e.key==='ArrowLeft'?-Math.PI:Math.PI}}
 engine(el,({cam,scene,ctx,w,h,t,dt,dirty:changed})=>{
 const enter=clamp(el.getBoundingClientRect().top/h,-1,1)
 if(reduced&&!dirty&&!changed&&Math.abs(rot-tx)<.001&&Math.abs(tilt-ty)<.001)return false
 dirty=false;time+=dt
 rot+=(tx-rot)*(1-Math.exp(-dt*11));tilt+=(ty-tilt)*(1-Math.exp(-dt*9))
 velocity+=(-swing*29-velocity*4.1)*dt;swing+=velocity*dt
 const angle=-.19+(reduced?0:Math.sin(time*1.28)*.047+enter*.42+swing)
 anchor.rotation.z=angle
 card.rotation.y=rot+(reduced?0:-.12+Math.sin(time*.84)*.064+enter*1.2)
 card.rotation.x=tilt+.04
 if(ctx){
 ctx.clearRect(0,0,w,h);ctx.save();ctx.translate(w*.56,h*.19);ctx.rotate(-angle)
 ctx.fillStyle='#203244';ctx.fillRect(-w*.039,-h*.45,.078*w,h*.47);ctx.scale(Math.cos(rot),1)
 ctx.beginPath();ctx.roundRect(-.242*h,0,.484*h,.703*h,35);ctx.clip()
 ctx.drawImage(textures[Math.cos(rot)<0?1:0],-.242*h,0,.484*h,.703*h);ctx.restore()
 }
 },({scene,cam})=>{
 cam.position.set(.25,0,14.65)
 anchor=new T.Group();scene.add(anchor);anchor.position.set(1.04,2.99,0)
 card=new T.Group();anchor.add(card)
 const body=new T.Group();card.add(body);body.position.y=-3.25
 const shell=new T.ExtrudeGeometry(round(W+.07,H+.07,.41),{depth:.1,bevelSize:.065,bevelThickness:.064,bevelSegments:5,curveSegments:10})
 shell.translate(0,0,-.05)
 body.add(new T.Mesh(shell,new T.MeshStandardMaterial({color:0xa1b4c4,metalness:.24,roughness:.22})))
 faces=[sticker(textures[0],1),sticker(textures[1],-1)];body.add(...faces)
 const metal=new T.MeshStandardMaterial({color:0xafb7be,metalness:.68,roughness:.19})
 let hoop=new T.Mesh(new T.TorusGeometry(.22,.048,14,56),metal);hoop.rotation.y=1.1;hoop.position.y=.065;anchor.add(hoop)
 const hook=new T.Mesh(new T.CapsuleGeometry(.09,.33,6,14),metal);hook.position.y=.4;anchor.add(hook)
 anchor.add(ribbon([vec(-.34,.79,0),vec(-.33,.51,0),vec(0,.49,0),vec(.33,.51,0),vec(.34,.79,0),vec(0,.81,0),vec(-.34,.79,0)],.046,metal,46))
 const tape=strap()
 for(let side of [1,-1]){
 const geo=new T.PlaneGeometry(1,1,14,50),pos=geo.attributes.position
 for(let i=0;i<pos.count;i++){
 let u=pos.getX(i),v=.5+pos.getY(i)
 pos.setXYZ(i,.72*u+side*(v*2.65+v*v*5)+v*.15,.7+v*5.5+.16*u*Math.sin(6*v),side*(.05+.4*v)+.08*Math.cos(u*3))
 }
 geo.computeVertexNormals();anchor.add(new T.Mesh(geo,tape))
 }
 scene.add(new T.HemisphereLight(0xffffff,0xf4f6ff,1.91))
 for(const [x,y,z,p] of [[-5,5,6,1.73],[4,2,-6,2.2],[3,6,2,1.4]]){let light=new T.DirectionalLight(0xffffff,p);light.position.set(x,y,z);scene.add(light)}
 redraw()
 })
 // A single PNG keeps the two faces of a demo pass together offline.
 function souvenir(){
   const c=document.createElement('canvas')
   c.width=2048;c.height=1540
   const p=c.getContext('2d')
   const bg=p.createLinearGradient(0,0,c.width,c.height)
   bg.addColorStop(0,'#edf6fb');bg.addColorStop(1,'#acc1d2')
   p.fillStyle=bg;p.fillRect(0,0,c.width,c.height)
   textures.forEach((face,i)=>{
     p.save();p.translate(84+i*980,99)
     p.beginPath();p.roundRect(0,0,900,1320,76)
     p.shadowColor='#0f263944';p.shadowBlur=45;p.shadowOffsetY=24
     p.fillStyle='white';p.fill();p.shadowColor='transparent'
     p.clip();p.drawImage(face,0,0);p.restore()
   })
   p.font='600 24px G';p.fillStyle='#1c2d3a';p.textAlign='center'
   p.fillText('FROSTLINE    /    GUNNISON VALLEY, CO    /    DEMO ONLY',1024,1497)
   const a=document.createElement('a')
   a.download='Frostline-'+data.run.replaceAll(' ','-')+'.png'
   a.href=c.toDataURL();a.click()
 }
 return {redraw,souvenir,flip(back){tx=back?Math.round(tx/(Math.PI*2))*Math.PI*2+Math.PI:(Math.round(tx/Math.PI)+1)*Math.PI;velocity=.85;dirty=true},update(next){data=next;redraw();velocity=.72}}}
