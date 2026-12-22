import {makeTicket} from './pass.js?v=wide1'
import {makeMountain,trails} from './terrain.js?v=wide1'
import {intro,snow} from './motion.js?v=wide1'
const $=id=>document.getElementById(id), $$=s=>Array.from(document.querySelectorAll(s)), {gsap,ScrollTrigger}=window
gsap.registerPlugin(ScrollTrigger)
const reduce=matchMedia('(prefers-reduced-motion:reduce)').matches
const pause=()=>!$('modal').open&&!document.hidden
let scrolling
function go(id,play=false){
 if($('modal').open)$('modal').close()
 const target=id==='ride'?1.55*innerHeight:$(id).getBoundingClientRect().top+scrollY
 scrolling?.kill()
 if(!play||reduce){scrollTo(0,target);ScrollTrigger.update();return}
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
function pop(title,body,tag='Frostline / Colorado'){
 $('content').innerHTML='<div class="mono">'+tag+'</div><h2 id="dTitle">'+title+'</h2>'+body
 if(!dialog.open)dialog.showModal()
 dialog.scrollTop=0
}
dialog.querySelector('.cross').onclick=()=>dialog.close()
dialog.onclick=e=>{if(e.target===dialog){const b=dialog.getBoundingClientRect();if(e.clientX<b.left||e.clientX>b.right||e.clientY<b.top||e.clientY>b.bottom)dialog.close()}}
const sports=$$('.sport')
function expand(k){document.documentElement.style.setProperty("--sportsRight",["23%","12%","2.4%"][k]);sports.forEach((s,i)=>{s.classList.toggle('open',i===k);s.firstElementChild.nextElementSibling.setAttribute('aria-expanded',i===k)})}
sports.forEach((el,k)=>el.querySelector('.switchSport').onclick=()=>expand(k))
function options(title,desc,items,choose){
 pop(title,'<p>'+desc+'</p>'+items.map(([a,b],i)=>'<button class="item option" data-id="'+i+'"><span>'+a+'</span><b>'+b+' &nbsp;↗</b></button>').join(''))
 $$('.option').forEach((b,i)=>b.onclick=()=>{dialog.close();choose(i)})
}
const scene=makeMountain($('terrain'),false,reduce)
makeMountain($('valley'),true,reduce)
let current=0
function trail(i){
 current=i;const t=trails[i]
 $('trailName').innerHTML=t.name.replace(' ','<br>')
 $('level').innerHTML='<i class="diff d'+t.grade+'"></i>'+['Beginner','Intermediate','Advanced'][t.grade]
 $('length').textContent=t.dist.toFixed(1)+' mi'
 $('vert').textContent=t.drop.toLocaleString('en-US')+' ft'
 $('lift').textContent=t.lift+' lift'
 scene.select(i)
}
trail(0)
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
const mount=makeTicket($('ticket'),reduce)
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
 return {lines,people:n,day:when(),total:lines.reduce((sum,[,v])=>sum+v*n,0)}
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
 mount.update({label:labels[type.selectedIndex],n,price:total,date:date.value?when().toUpperCase():'ALL LIFTS'})
}
function extras(){
 pop('Customize your trip','<p>Optional extras cover your first day and apply to each rider. Prices are per person.</p>'+[['Rental',rentals,gearIndex,'gear'],['Lesson',lessons,lessonIndex,'lesson']].map(([title,list,idx,k])=>'<h3>'+title+'</h3>'+[['None',0],...list].map(([a,v,d],j)=>'<button class="item extra" data-kind="'+k+'" data-idx="'+(j-1)+'">'+(j-1===(enabled(k)?idx:-1)?'✓ ':'')+a+(d?' · '+d:'')+'<b>'+number(v)+'</b></button>').join('')).join('')+'<button class="black" id="save">Done · '+number(info().total)+'</button>')
 $$('.extra').forEach(b=>b.onclick=()=>{let i=+b.dataset.idx,k=b.dataset.kind;enable(k,i>=0);if(i>=0){if(k==='gear')gearIndex=i;else lessonIndex=i}update();extras()})
 $('save').onclick=()=>dialog.close()
}
document.querySelector('[data-do=learn]').onclick=()=>options('Choose a lesson','Per rider, on the first day of your pass.',lessons.map(([label,fee,d])=>[label+' · '+d,number(fee)]),i=>{lessonIndex=i;enable('lesson',true);update();go('trip')})
date.onchange=type.onchange=update
date.onclick=()=>{try{date.showPicker()}catch{}}
$('minus').onclick=()=>{n=Math.max(1,n-1);update()}
$('plus').onclick=()=>{n++;update()}
for(let k of ['gear','lesson'])$(k).onclick=()=>{enable(k,!enabled(k));update()}
let saved=[]
try{saved=JSON.parse(localStorage.getItem('frost-v1')||'[]')}catch{}
function receipt(r){
 const plain=x=>String(x).replace(/[&<>"]/g,'')
 return '<p>'+plain(r.day)+' · '+Number(r.people)+(r.people===1?' rider':' riders')+'</p>'+r.lines.map(([name,fee])=>'<div class="item"><span>'+plain(name)+' × '+Number(r.people)+'</span><b>'+number(fee*r.people)+'</b></div>').join('')+'<div class="total">Total <b>'+number(+r.total)+'</b></div>'
}
$('review').onclick=()=>{
 date.min=dateMin()
 if(!date.value||!date.validity.valid){$('note').className='warn';$('note').textContent='Choose today or a future date.';date.focus();try{date.showPicker()}catch{};return}
 const r=info()
 pop('Review your trip',receipt(r)+'<p>Demo only. Your pass stays in this browser. No payment or reservation will be made.</p><button class="black" id="confirm">Confirm demo pass</button><button class="back" id="edit">Edit selection</button>')
 $('edit').onclick=()=>dialog.close()
 $('confirm').onclick=()=>{
 saved.unshift(r);try{localStorage.setItem('frost-v1',JSON.stringify(saved))}catch{}
 go('end');pop('See you up there.',receipt(r)+'<p>Your demo pass is in My passes. No payment was taken.</p><button id="done" class="black">Done</button>')
 $('done').onclick=()=>dialog.close()
 }
}
$('orders').onclick=()=>{
 pop('My passes',(saved.length?saved.map(receipt).join(''):'<p>You haven’t saved a pass yet.</p>')+'<p>Demo passes in this browser only.</p><button class="black" id="newTrip">Plan a day</button>')
 $('newTrip').onclick=()=>go('trip')
}
$('contact').onclick=()=>pop('Get in touch','<p>Frostline Resort<br>4200 Powder Ridge Road<br>Silver Hollow, CO 81224</p><p>Daily lifts &nbsp; 8 AM – 4:30 PM<br>Lodge open until 9 PM</p><p>(970) 555-0148<br>hello@frostlineresort.com</p><small>Fictional resort · Demo contact details</small>')
update()
document.fonts.ready.then(()=>{intro(reduce);mount.redraw();ScrollTrigger.refresh()})
snow(reduce,pause)
if(location.hash==='#ride')go('ride')
if(location.hash==='#contact')$('contact').click()
