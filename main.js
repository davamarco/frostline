import {makeTicket} from './pass.js?v=wide1'
import {makeMountain,trails} from './terrain.js?v=phone1'
import {intro,snow} from './motion.js?v=phone1'
const $=id=>document.getElementById(id), $$=s=>Array.from(document.querySelectorAll(s)), {gsap,ScrollTrigger}=window
gsap.registerPlugin(ScrollTrigger)
const reduce=matchMedia('(prefers-reduced-motion:reduce)').matches
const phone=matchMedia($('phoneLayout').media)
const pause=()=>!$('modal').open&&!document.hidden
let scrolling
function go(id,play=false){
 if($('modal').open)$('modal').close()
 const target=id==='ride'?(phone.matches?$('home').offsetHeight-document.querySelector('.stage').clientHeight*1.1:1.64*innerHeight):$(id).getBoundingClientRect().top+scrollY
 scrolling?.kill()
 if(!play||reduce){
   if(!reduce&&!['end','mountain'].includes(id)&&Math.abs(target-scrollY)<innerHeight*1.3){
     const state={y:scrollY}
     scrolling=gsap.to(state,{y:target,duration:.78,ease:'power3.inOut',onUpdate:()=>scrollTo(0,state.y)})
   }else{scrollTo(0,target);ScrollTrigger.update()}
   return
 }
 const obj={v:scrollY}
 scrolling=gsap.to(obj,{v:target,duration:2.65,ease:'power1.inOut',onUpdate:()=>scrollTo(0,obj.v)})
}
for(let ev of ['wheel','touchstart','pointerdown','keydown'])addEventListener(ev,()=>scrolling?.kill(),{passive:true})
$$('a[href^="#"]').forEach(a=>a.onclick=e=>{
 e.preventDefault()
 const id=a.hash.slice(1)
 if(id==='lessons'){expand(2);go('styles');return}
 go(id,id==='ride'&&scrollY<innerHeight)
})
const dialog=$('modal')
const menu=document.createElement('button')
menu.id='phoneMenu'
menu.setAttribute('aria-label','Open navigation')
menu.setAttribute('aria-haspopup','dialog')
menu.innerHTML='<svg width="25" height="18" viewBox="0 0 25 18" aria-hidden="true"><path d="M1 4H24M1 14H24" fill="none" stroke="currentColor" stroke-width="2.5"/></svg>'
menu.onclick=()=>{
 const links=[['ride','Play the ride'],['mountain','Trail map'],['styles','Riding & lessons'],['trip','Build your day'],['orders','My passes'],['contact','Contact']]
 pop('Explore',links.map(([id,name])=>'<button class="item" data-link="'+id+'">'+name+'<span>↗</span></button>').join(''))
 $$('[data-link]').forEach(btn=>btn.onclick=()=>{
   const id=btn.dataset.link
   dialog.close()
   if(id==='orders'||id==='contact')$(id).click()
   else go(id,id==='ride')
 })
}
function mobileHeader(){
 if(phone.matches)document.querySelector('header').append(menu)
 else{menu.remove();if(dialog.querySelector('[data-link]'))dialog.close()}
}
mobileHeader();phone.addEventListener('change',mobileHeader)
// Keep the same section in view across orientation changes, even when the
// browser changes scrollY to fit the new, shorter document.
const sections=[$('home'),$('mountain'),$('styles'),$('trip'),$('end')]
let previousWidth=innerWidth,sectionIndex=0,sectionProgress=0
function rememberSection(){
 if(!phone.matches||innerWidth!==previousWidth)return
 sectionIndex=0
 while(sectionIndex+1<sections.length&&sections[sectionIndex+1].offsetTop<=scrollY+2)sectionIndex++
 const current=sections[Math.max(sectionIndex,0)]
 sectionProgress=Math.max(0,(scrollY-current.offsetTop)/current.offsetHeight)
}
function realign(){
 if(innerWidth===previousWidth)return
 previousWidth=innerWidth
 if(!phone.matches)return
 scrolling?.kill()
 const current=sections[sectionIndex],progress=sectionProgress
 requestAnimationFrame(()=>{
   ScrollTrigger.refresh()
   scrollTo(0,current.offsetTop+progress*current.offsetHeight)
   ScrollTrigger.update()
 })
}
if(phone.matches)rememberSection()
addEventListener('scroll',rememberSection,{passive:true})
addEventListener('resize',realign)
function pop(title,body,tag='Frostline / Colorado'){
 $('content').innerHTML='<div class="mono">'+tag+'</div><h2 id="dTitle">'+title+'</h2>'+body
 if(!dialog.open)dialog.showModal()
 dialog.scrollTop=0
}
dialog.querySelector('.cross').onclick=()=>dialog.close()
dialog.onclick=e=>{if(e.target===dialog){const b=dialog.getBoundingClientRect();if(e.clientX<b.left||e.clientX>b.right||e.clientY<b.top||e.clientY>b.bottom)dialog.close()}}
const sports=$$('.sport')
const tabs=$$('.switchSport')
let sportIndex=0
function expand(k){
 sportIndex=(k+sports.length)%sports.length
 document.querySelector('.sportTabs').style.setProperty('--shift',(sportIndex*100)+'%')
 sports.forEach((s,i)=>{
   const active=i===sportIndex
   s.classList.toggle('open',active);s.inert=!active
   tabs[i].setAttribute('aria-pressed',active)
 })
}
tabs.forEach((el,i)=>el.onclick=()=>expand(i))
const gallery=$('styles')
let start
gallery.onpointerdown=e=>{
 if(e.target.closest('button')||!e.isPrimary)return
 start=[e.clientX,e.clientY];gallery.setPointerCapture(e.pointerId)
}
gallery.onpointerup=e=>{
 if(!start)return
 const dx=e.clientX-start[0],dy=e.clientY-start[1]
 if(Math.abs(dx)>40&&Math.abs(dx)>Math.abs(dy))expand(sportIndex-Math.sign(dx))
 start=null
}
gallery.onpointercancel=()=>{start=null}
function options(title,desc,items,choose){
 pop(title,'<p>'+desc+'</p>'+items.map(([a,b],i)=>'<button class="item option" data-id="'+i+'"><span>'+a+'</span><b>'+b+' &nbsp;↗</b></button>').join(''))
 $$('.option').forEach((b,i)=>b.onclick=()=>{dialog.close();choose(i)})
}
const scene=makeMountain($('terrain'),false,reduce,phone)
makeMountain($('valley'),true,reduce,phone)
let current=0
const mount=makeTicket($('ticket'),reduce)
$('flip').onclick=()=>mount.flip()
$('onPass').addEventListener('click',()=>mount.flip(true))
$('prevRun').onclick=()=>trail((current+trails.length-1)%trails.length)
$('nextRun').onclick=()=>trail((current+1)%trails.length)
function trail(i){
 current=i;const t=trails[i]
 $('trailName').innerHTML=t.name.replace(' ',phone.matches?' <br>':'<br>')
 $('level').innerHTML='<i class="diff d'+t.grade+'"></i>'+['Beginner','Intermediate','Advanced'][t.grade]
 $('length').textContent=t.dist.toFixed(1)+' mi'
 $('vert').textContent=t.drop.toLocaleString('en-US')+' ft'
 $('lift').textContent=t.lift+' lift'
 scene.select(i)
 update()
 if(!reduce)gsap.fromTo('.trailDetails',{opacity:.4,filter:'blur(7px)'},{opacity:1,filter:'blur(0px)',duration:.4,overwrite:true,clearProps:'filter,opacity'})
}
phone.addEventListener('change',()=>trail(current))
$('fly').onclick=()=>scene.fly()
$('reset').onclick=()=>scene.reset()
$('zoomIn').onclick=()=>scene.zoom(1.18)
$('zoomOut').onclick=()=>scene.zoom(.85)
$('trails').onclick=()=>options('Choose a trail','Select a route to see its lift, distance and vertical drop.',trails.map(t=>['<i class="diff d'+t.grade+'"></i>'+t.name,t.dist.toFixed(1)+' mi']),trail)
document.querySelector('[data-do=free]').onclick=()=>{go('mountain');$('trails').click()}
document.querySelector('[data-do=park]').onclick=()=>options('Snow Park','12 features, included with your lift pass. Start small at the top of the park, then work your way down the jump line.',[['View the park on the map','Terrain'],['Choose a day pass','$89']],i=>{if(!i){trail(7);go('mountain')}else{type.selectedIndex=0;update();go('trip')}})
const lessons=[['Group lesson',59,'2 hours'],['Private lesson',129,'2 hours'],['Kids camp',99,'Full day · ages 6–12']]
const fees=[89,239,749],labels=['Day pass','3-day pass','Season pass'],rentals=[['Board + boots',45],['Full kit',65],['Helmet only',15]]
const type=$('passType'),date=$('date'),number=n=>'$'+n.toLocaleString('en-US')
let n=1,lessonIndex=0,gearIndex=0
const enabled=k=>$(k).getAttribute('aria-pressed')==='true',enable=(k,b)=>$(k).setAttribute('aria-pressed',b)
function dateMin(){
 const c=new Intl.DateTimeFormat('en-CA',{timeZone:'America/Denver',year:'numeric',month:'2-digit',day:'2-digit'}).formatToParts().reduce((a,x)=>({...a,[x.type]:x.value}),{})
 return c.year+'-'+c.month+'-'+c.day
}
date.min=dateMin()
const when=()=>date.value?new Date(date.value+'T12:00').toLocaleDateString('en-US',{month:'short',day:'numeric',year:'numeric'}):'Select date'
const info=()=>{
 const idx=type.selectedIndex
 const lines=[[labels[idx],fees[idx]]]
 if(enabled('gear'))lines.push([rentals[gearIndex][0]+' · 1 day',rentals[gearIndex][1]])
 if(enabled('lesson'))lines.push([lessons[lessonIndex][0]+' · '+lessons[lessonIndex][2],lessons[lessonIndex][1]])
 return {lines,run:trails[current].name,people:n,day:when(),total:lines.reduce((sum,[,v])=>sum+v*n,0)}
}
function update(){
 const {total}=info()
 $('qty').textContent=n;$('minus').disabled=n===1
 $('pass').textContent=number(fees[type.selectedIndex]*n)
 $('price').textContent=number(total)
 $('day').textContent=when()
 for(let [k,list,i] of [['gear',rentals,gearIndex],['lesson',lessons,lessonIndex]]){
 const row=$(k);row.querySelector('small').textContent=(enabled(k)?'':'+')+number(list[i][1]*n)
 row.querySelector('svg').nextSibling.textContent=list[i][0]+' '
 }
 $('note').className=''
 $('note').innerHTML='<button id="change">More rental &amp; lesson options</button> · Demo only'
 $('change').onclick=extras
 const tr=trails[current]
 mount.update({run:tr.name,profile:scene.profile(),details:tr.lift+' lift   /   '+tr.dist.toFixed(1)+' mi   /   '+tr.drop.toLocaleString('en-US')+' ft drop',label:labels[type.selectedIndex],n,price:total,date:date.value?when().toUpperCase():'ALL LIFTS'})
}
function extras(){
 pop('Customize your trip','<p>Optional extras cover your first day and apply to each rider. Prices are per person.</p>'+[['Rental',rentals,gearIndex,'gear'],['Lesson',lessons,lessonIndex,'lesson']].map(([title,list,idx,k])=>'<h3>'+title+'</h3>'+[['None',0],...list].map(([a,v,d],j)=>'<button class="item extra" data-kind="'+k+'" data-idx="'+(j-1)+'">'+(j-1===(enabled(k)?idx:-1)?'✓ ':'')+a+(d?' · '+d:'')+'<b>'+number(v)+'</b></button>').join('')).join('')+'<button class="black" id="save">Done · '+number(info().total)+'</button>')
 $$('.extra').forEach(b=>b.onclick=()=>{let i=+b.dataset.idx,k=b.dataset.kind;enable(k,i>=0);if(i>=0){if(k==='gear')gearIndex=i;else lessonIndex=i}update();extras()})
 $('save').onclick=()=>dialog.close()
}
document.querySelector('[data-do=learn]').onclick=()=>options('Choose a lesson','Per rider, on the first day of your pass.',lessons.map(([label,fee,d])=>[label+' · '+d,number(fee)]),i=>{lessonIndex=i;enable('lesson',true);update();go('trip')})
date.onchange=date.oninput=type.onchange=update
date.onclick=()=>{try{date.showPicker()}catch{}}
$('minus').onclick=()=>{n=Math.max(1,n-1);update()}
$('plus').onclick=()=>{n++;update()}
for(let k of ['gear','lesson'])$(k).onclick=()=>{enable(k,!enabled(k));update()}
let saved=[]
try{saved=JSON.parse(localStorage.getItem('frost-v1')||'[]')}catch{}
function receipt(r){
 const plain=x=>String(x).replace(/[&<>"]/g,'')
 return '<p>'+plain(r.day)+' · '+Number(r.people)+(r.people===1?' rider':' riders')+(r.run?'<br>First run · '+plain(r.run):'')+'</p>'+r.lines.map(([name,fee])=>'<div class="item"><span>'+plain(name)+' × '+Number(r.people)+'</span><b>'+number(fee*r.people)+'</b></div>').join('')+'<div class="total">Total <b>'+number(+r.total)+'</b></div>'
}
$('review').onclick=()=>{
 date.min=dateMin()
 if(!date.value||!date.validity.valid){$('note').className='warn';$('note').textContent='Choose today or a future date.';date.focus();try{date.showPicker()}catch{};return}
 const r=info()
 pop('Review your trip',receipt(r)+'<p>Demo only. Your pass stays in this browser. No payment or reservation will be made.</p><button class="black" id="confirm">Confirm demo pass</button><button class="back" id="edit">Edit selection</button>')
 $('edit').onclick=()=>dialog.close()
 $('confirm').onclick=()=>{
 saved.unshift(r);try{localStorage.setItem('frost-v1',JSON.stringify(saved))}catch{}
 go('end');pop('See you up there.',receipt(r)+'<p>Your demo pass is in My passes. No payment was taken.</p><button id="download" class="black">Download my pass ↓</button><button class="back" id="done">Done</button>')
 $('download').onclick=mount.souvenir
 $('done').onclick=()=>dialog.close()
 }
}
$('orders').onclick=()=>{
 pop('My passes',(saved.length?saved.map(receipt).join(''):'<p>You haven’t saved a pass yet.</p>')+'<p>Demo passes in this browser only.</p><button class="black" id="newTrip">Plan a day</button>')
 $('newTrip').onclick=()=>go('trip')
}
$('contact').onclick=()=>pop('Get in touch','<p>Frostline Resort<br>4200 Powder Ridge Road<br>Silver Hollow, CO 81224</p><p>Daily lifts &nbsp; 8 AM – 4:30 PM<br>Lodge open until 9 PM</p><p>(970) 555-0148<br>hello@frostlineresort.com</p><small>Fictional resort · Demo contact details</small>')
trail(0)
document.fonts.ready.then(()=>{intro(reduce,phone);mount.redraw();ScrollTrigger.refresh()})
snow(reduce,pause,phone)
if(['#ride','#trip','#styles','#mountain','#end'].includes(location.hash))go(location.hash.slice(1))
if(location.hash==='#contact')$('contact').click()
