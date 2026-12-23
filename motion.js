// A wheel notch starts a flight. Its clock keeps running between wheel events.
// The approach and the landing still track the page, including on the way back.
function rideClock(stage,tl,reduce,phone){
 const clamp=gsap.utils.clamp(0,1)
 let target=0,scroll=0,velocity=0,air=0,forward=false,ready=false
 const render=()=>{
   const approach=Math.min(scroll,.29)
   const flight=.50*(.5-.5*Math.cos(Math.PI*air))
   const landing=.21*clamp((scroll-.36)/.64)*air*air
   tl.progress(approach+flight+landing)
 }
 function input(trigger){
   target=trigger.progress
   if(reduce){tl.progress(target);return}
   // A little hysteresis prevents direction chatter around takeoff.
   if(target>=.30)forward=true
   if(target<=.255)forward=false
   if(!ready||scrollY>=stage.offsetHeight){
     scroll=target;velocity=0;air=forward?1:0;ready=true
     render()
   }
 }
 const st=ScrollTrigger.create({trigger:stage,start:'top top',end:()=>phone.matches?'+='+(stage.offsetHeight-stage.firstElementChild.clientHeight):'bottom bottom',onUpdate:input,onRefresh:input})
 input(st)
 if(reduce)return
 gsap.ticker.add((_,ms)=>{
   if(scroll===target&&air===Number(forward))return
   const dt=Math.min(.05,ms*.001)
   // Exact critically damped response, independent of monitor refresh rate.
   const rate=15,delta=scroll-target,b=velocity+rate*delta,d=Math.exp(-rate*dt)
   velocity=(velocity-rate*b*dt)*d
   scroll=target+(delta+b*dt)*d
   if(Math.abs(scroll-target)<.00001&&Math.abs(velocity)<.0002){scroll=target;velocity=0}
   air=clamp(air+dt*(forward?1/1.55:-1/(target===0?.46:.98)))
   render()
 })
}
export function intro(reduce,phone){
 const $=s=>document.querySelector(s)
 const title=$('#ride h2')
 function stretch(){
   const parent=title.parentElement
   const portrait=phone.matches&&parent.clientHeight>parent.clientWidth
   const x=(portrait?.92:.94)*Math.min(parent.clientWidth,1.74*parent.clientHeight)/title.offsetWidth
   const y=(portrait?.208*parent.clientHeight:Math.min(.49*parent.clientHeight, .33*parent.clientWidth))/title.offsetHeight
   title.style.left=((parent.clientWidth-x*title.offsetWidth)/2)+'px'
   title.style.transform='scale('+x+','+y+')'
 }
 stretch();new ResizeObserver(stretch).observe(title.parentElement)
 const hero=$('#hero'),stage=$('.sequence'),rider=$('#rider'),quick=$('#quick')
 if(!reduce){
 gsap.from('h1 span',{yPercent:22,opacity:0,stagger:.08,duration:.82,ease:'power3.out'})
 gsap.from('.heroText .pill,.heroText .mono',{opacity:0,duration:.7,delay:.2,clearProps:'opacity'})
 }
 if(!reduce&&matchMedia('(hover:hover)').matches){
   const image=$('.goggle img')
   const x=gsap.quickTo(image,'xPercent',{duration:1,ease:'power3.out'})
   const y=gsap.quickTo(image,'yPercent',{duration:1,ease:'power3.out'})
   gsap.set(image,{scale:1.024})
   hero.addEventListener('pointermove',e=>{
     x(1-e.clientX/innerWidth*2);y(1-e.clientY/innerHeight*2)
   })
   hero.addEventListener('pointerleave',()=>{x(0);y(0)})
 }
 const ride=$('#ride')
 const tl=gsap.timeline({paused:true,defaults:{ease:'none'},onUpdate(){
   const flying=this.progress()>.42
   if(hero.inert!==flying){hero.inert=flying;ride.inert=!flying}
 }})
 tl.fromTo('.heroText,header,#play,.scrollCue',{autoAlpha:1},{autoAlpha:0,duration:.21},.025)
 .to('.goggle',{scale:reduce?1:2.35,duration:.47,ease:'power1.inOut'},0)
 .to('#hero',{autoAlpha:0,duration:.17},.30)
 .fromTo('#rideCopy',{opacity:0},{opacity:1,duration:.17},.59)
 if(!reduce){
   // One continuous arc. The board rolls into the turn just after the apex.
   const pose={u:0}
   function position(){
     const u=pose.u,lift=4*u*(1-u),tail=(1-u)**2
     const x=22-25*(1-.55*tail-.45*(1-u)),y=1-u-11*lift
     const roll=21*tail*(1-u)-9.6*lift*u
     const yaw=-14*lift*(1-u),pitch=8*lift
     rider.style.transform=`translate3d(${x}%,${y}%,0) perspective(145cqw) rotate(${roll}deg) rotateY(${yaw}deg) rotateX(${pitch}deg) scale(${1-.89*tail})`
   }
   position()
   tl.to(pose,{u:1,duration:.7,onUpdate:position},.30)
 }else tl.to({},{duration:1},0)
 rideClock(stage,tl,reduce,phone)
 if(!reduce){
 gsap.to('.rideExit',{scrollTrigger:{trigger:'#mountain',start:'top bottom',end:'top 12%',scrub:.42},xPercent:-28,yPercent:26,rotation:-7,ease:'power2.in'})
 // Keep responsive CSS translations independent of the entrance animation on rotation.
 gsap.fromTo('.panel',{'--enter-x':'-15%',opacity:0},{scrollTrigger:{trigger:'#mountain',start:'top 82%',end:'top 20%',scrub:true},'--enter-x':'0%',opacity:1})
 gsap.fromTo('.sportInfo',{'--enter-y':'60px'},{scrollTrigger:{trigger:'#styles',start:'top 98%',end:'top 30%',scrub:true},'--enter-y':'0px'})
 gsap.from('#planner .row',{scrollTrigger:{trigger:'#trip',start:'top 72%',end:'top 6%',scrub:true},x:-55,opacity:0,stagger:.08})
 gsap.fromTo('.last',{'--enter-y':'19%',opacity:0},{scrollTrigger:{trigger:'#end',start:'top 95%',end:'top 12%',scrub:true},'--enter-y':'0%',opacity:1})
 }
 function show(){
 if(phone.matches){
   const map=$('#mountain').getBoundingClientRect()
   quick.hidden=scrollY<stage.firstElementChild.clientHeight*.94||map.top< -18
  
   return
 }
 const y=scrollY/innerHeight
 quick.hidden=y<.95||y>3.65

 }
 show();addEventListener('scroll',show,{passive:true});phone.addEventListener('change',show)
 addEventListener('resize',()=>{if(phone.matches)show()})
}
export function snow(reduce,pause,phone){
 if(reduce)return
 const fall=document.createElement('canvas')
 fall.className='fall';fall.width=1260;fall.height=788;document.getElementById('end').append(fall)
 function fitSnow(){
   const width=phone.matches?Math.round(788*fall.clientWidth/fall.clientHeight):1260
   if(fall.width!==width)fall.width=width
 }
 new ResizeObserver(fitSnow).observe(fall)
 const fx=fall.getContext('2d')
 const c=document.querySelector('#powder'),g=c.getContext('2d')
 let w,h;function resize(){
   const ratio=Math.min(1,1600/c.clientWidth,1100/c.clientHeight)
   w=c.width=Math.round(c.clientWidth*ratio);h=c.height=Math.round(c.clientHeight*ratio)
   g.setTransform(w/c.clientWidth,0,0,h/c.clientHeight,0,0)
   w=c.clientWidth;h=c.clientHeight
 }
 resize();new ResizeObserver(resize).observe(c)
 const dots=Array.from({length:930},()=>[Math.random(),Math.random(),Math.random(),Math.random()])
 let last=0
 function frame(t){
 requestAnimationFrame(frame)
 if(!pause()||t-last<26)return;last=t
 if(phone.matches?fall.getBoundingClientRect().top<innerHeight:scrollY>h*4.65){
 fx.clearRect(0,0,fall.width,788);fx.fillStyle='#f4faff'
 for(let i=0;i<(phone.matches?110:201);i++){let [x,y,z,r]=dots[i];fx.globalAlpha=.32+.52*z;fx.beginPath();fx.arc((x+t*.000014*(.3+z))%1*fall.width,(y+t*.000065*(.23+z))%1*788,.6+1.7*r*r,0,6.29);fx.fill()}
 }
 if(scrollY>h*2.7)return
 const q=scrollY/h
 g.clearRect(0,0,w,h)
 g.fillStyle='#fff'
 for(let i=0;i<(q<.53?47:phone.matches?340:930);i++){
 let [x,y,z,r]=dots[i],px,py
 if(i<47){px=((x+.018*t/1000*z)%1)*w;py=((y+.03*t/1000*(.2+z))%1)*h;g.globalAlpha=.37*z}
 else{
 let f=(y+t/3000*(.3+z))%1
 px=w*(.34+.48*x+f*(x-.45)*.69)
 py=h*(1-.44*x-f*(.88*z)+.7*f*f-(q-1.7)*.24)
 g.globalAlpha=(1-f)*Math.min(1,(q-.53)*4)*.94
 }
 g.beginPath();g.arc(px,py,.5+r*r*2.8,0,Math.PI*2);g.fill()
 }
 }requestAnimationFrame(frame)
}
