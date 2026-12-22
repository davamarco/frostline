// A wheel notch starts a flight. Its clock keeps running between wheel events.
// The approach and the landing still track the page, including on the way back.
function rideClock(stage,tl,reduce){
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
 const st=ScrollTrigger.create({trigger:stage,start:'top top',end:'bottom bottom',onUpdate:input,onRefresh:input})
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
export function intro(reduce){
 const $=s=>document.querySelector(s)
 const title=$('#ride h2')
 function stretch(){title.style.transform='none';title.style.transform='scale('+(.968*innerWidth/title.offsetWidth)+','+(.56*innerHeight/title.offsetHeight)+')'}
 stretch();addEventListener('resize',stretch)
 const hero=$('#hero'),stage=$('.sequence'),rider=$('#rider'),quick=$('#quick')
 if(!reduce){
 gsap.from('header,.heroText .mono,#doodle,#play',{opacity:0,duration:.48,stagger:.07,ease:'power2.out'})
 gsap.from('h1 span',{yPercent:22,opacity:0,stagger:.08,duration:.82,ease:'power3.out'})
 gsap.from('h1 .ink path',{strokeDasharray:480,strokeDashoffset:480,delay:.32,duration:.69,ease:'power3.out'})
 const move=gsap.quickTo('.shine','backgroundPositionX',{duration:.75,ease:'power2.out'})
 hero.onpointermove=e=>move(125-e.clientX/innerWidth*120+'%')
 }
 const ride=$('#ride')
 const tl=gsap.timeline({paused:true,defaults:{ease:'none'},onUpdate(){
   const flying=this.progress()>.42
   if(hero.inert!==flying){hero.inert=flying;ride.inert=!flying}
 }})
 tl.to('.heroText,header,#play,#doodle',{opacity:0,duration:.19},0)
 .to('.goggle',{scale:reduce?1:5.6,duration:.5,ease:'power2.inOut'},0)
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
     rider.style.transform=`translate3d(${x}%,${y}%,0) perspective(145vw) rotate(${roll}deg) rotateY(${yaw}deg) rotateX(${pitch}deg) scale(${1-.89*tail})`
   }
   position()
   tl.to(pose,{u:1,duration:.7,onUpdate:position},.30)
 }else tl.to({},{duration:1},0)
 rideClock(stage,tl,reduce)
 if(!reduce){
 gsap.to('.rideExit',{scrollTrigger:{trigger:'#mountain',start:'top bottom',end:'top 12%',scrub:.42},x:'-23vw',y:'22vh',rotation:-7,ease:'power2.in'})
 gsap.from('.panel',{scrollTrigger:{trigger:'#mountain',start:'top 82%',end:'top 20%',scrub:true},xPercent:-15,opacity:0})
 gsap.from('.sport.open .sportInfo',{scrollTrigger:{trigger:'#styles',start:'top 98%',end:'top 30%',scrub:true},y:80,filter:'blur(4px)'})
 gsap.from('#planner .row',{scrollTrigger:{trigger:'#trip',start:'top 72%',end:'top 6%',scrub:true},x:-55,opacity:0,stagger:.08})
 gsap.from('.last',{scrollTrigger:{trigger:'#end',start:'top 95%',end:'top 12%',scrub:true},yPercent:19,opacity:0})
 }
 function show(){
 const y=scrollY/innerHeight
 quick.hidden=y<.95||y>3.99
 quick.style.right=y>3.57?'var(--sportsRight,12vw)':'3.5vw'
 }
 show();addEventListener('scroll',show,{passive:true})
}
export function snow(reduce,pause){
 if(reduce)return
 const fall=document.createElement('canvas')
 fall.className='fall';fall.width=1260;fall.height=788;document.getElementById('end').append(fall)
 const fx=fall.getContext('2d')
 const c=document.querySelector('#powder'),g=c.getContext('2d')
 let w,h;function resize(){w=c.width=innerWidth;h=c.height=innerHeight}
 resize();addEventListener('resize',resize)
 const dots=Array.from({length:930},()=>[Math.random(),Math.random(),Math.random(),Math.random()])
 let last=0
 function frame(t){
 requestAnimationFrame(frame)
 if(!pause()||t-last<26)return;last=t
 if(scrollY>h*4.65){
 fx.clearRect(0,0,1260,788);fx.fillStyle='#f4faff'
 for(let i=0;i<201;i++){let [x,y,z,r]=dots[i];fx.globalAlpha=.32+.52*z;fx.beginPath();fx.arc((x+t*.000014*(.3+z))%1*1260,(y+t*.000065*(.23+z))%1*788,.6+1.7*r*r,0,6.29);fx.fill()}
 }
 if(scrollY>h*2.7)return
 const q=scrollY/h
 g.clearRect(0,0,w,h)
 g.fillStyle='#fff'
 for(let i=0;i<(q<.53?47:930);i++){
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
