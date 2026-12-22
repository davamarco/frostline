import * as T from './lib/three.module.min.js'
export function engine(el,render,init){
 const canvas=document.createElement('canvas')
 canvas.width=canvas.height=1
 el.prepend(canvas)
 let gl=null
 try{
 const context=canvas.getContext('webgl2',{alpha:true,antialias:true,powerPreference:'high-performance'})
 if(context)gl=new T.WebGLRenderer({canvas,context,alpha:true,antialias:true})
 }catch(e){console.warn(e)}
 const scene=new T.Scene(),cam=new T.PerspectiveCamera(38,1,.1,140)
 let w,h,seen=false,last=0,dirty=true
 const ctx=gl?null:canvas.getContext('2d')
 // Keep CSS coordinates for projection and pointer input. Cap only the GPU buffers.
 function size(){
 if(!seen)return
 w=el.clientWidth;h=el.clientHeight
 if(!w||!h)return
 const ratio=Math.min(devicePixelRatio,1.45,Math.sqrt(2500000/(w*h)),2240/w,1680/h)
 if(gl)gl.setDrawingBufferSize(w,h,ratio)
 else{
   canvas.width=Math.round(w*ratio);canvas.height=Math.round(h*ratio)
   ctx.setTransform(canvas.width/w,0,0,canvas.height/h,0,0)
 }
 cam.aspect=w/h;cam.updateProjectionMatrix();dirty=true
 }
 size();new ResizeObserver(size).observe(el)
 el.dataset.renderer=gl?'webgl2':'software'
 const data=init({scene,cam,gl})
 function draw(t){
 if(!seen||document.hidden||t-last<13)return
 const dt=Math.min(.05,(t-last)/1000);last=t
 if(render({cam,scene,ctx,w,h,t:t/1000,dt,dirty},data)!==false){
 if(gl)gl.render(scene,cam)
 dirty=false
 }
 }
 let release
 new IntersectionObserver(([entry])=>{
   seen=entry.isIntersecting
   clearTimeout(release)
   if(seen)size()
   else release=setTimeout(()=>{
     if(gl)gl.setDrawingBufferSize(1,1,1)
     else canvas.width=canvas.height=1
   },1500)
 },{rootMargin:'140px 0px'}).observe(el)
 gsap.ticker.add(()=>{if(seen)draw(performance.now())})
}
export function drag(el,move,end){
 let ptr,x,y
 el.addEventListener('pointerdown',e=>{ptr=e.pointerId;el.setPointerCapture(ptr);x=e.clientX;y=e.clientY})
 el.addEventListener('pointermove',e=>{if(e.pointerId===ptr){move((e.clientX-x)/el.clientWidth,(e.clientY-y)/el.clientHeight);x=e.clientX;y=e.clientY}})
 el.addEventListener('lostpointercapture',()=>{ptr=null;end?.()})
}
export const clamp=T.MathUtils.clamp
export const vec=(x,y,z)=>new T.Vector3(x,y,z)
export function ribbon(path,r,material,segments=16){
 return new T.Mesh(new T.TubeGeometry(new T.CatmullRomCurve3(path),segments,r,6,false),material)
}
