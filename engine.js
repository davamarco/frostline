import * as T from './lib/three.module.min.js'
export function engine(el,render,init){
 const canvas=document.createElement('canvas')
 el.prepend(canvas)
 let gl=null
 try{
 const context=canvas.getContext('webgl2',{alpha:true,antialias:true,powerPreference:'high-performance'})
 if(context)gl=new T.WebGLRenderer({canvas,context,alpha:true,antialias:true})
 }catch(e){console.warn(e)}
 const scene=new T.Scene(),cam=new T.PerspectiveCamera(38,1,.1,140)
 let w,h,seen=false,last=0,dirty=true
 const ctx=gl?null:canvas.getContext('2d')
 function size(){
 w=el.clientWidth;h=el.clientHeight
 if(gl){gl.setPixelRatio(Math.min(devicePixelRatio,1.45));gl.setSize(w,h,false)}
 else{canvas.width=w;canvas.height=h}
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
 new IntersectionObserver(([entry])=>{seen=entry.isIntersecting;if(seen)dirty=true},{rootMargin:'65px'}).observe(el)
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
