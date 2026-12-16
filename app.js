'use strict';
const $=(s,root=document)=>root.querySelector(s);
const $$=(s,root=document)=>Array.from(root.querySelectorAll(s));
const reduced=matchMedia('(prefers-reduced-motion: reduce)');
const mast=$('#mast'), menu=$('#dropdown'), hero=$('.hero'), feature=$('#feature'), shelf=$('.shelf');
const panel=$('#panel'), body=$('.body',panel), title=$('#panel-title'), back=$('.return',panel);
const chapters=[
 ['morning','Morning clarity','sun','forest','coffee','Mushroom coffee'],
 ['pause','Take a breather','air','writing','intake','Intake Breathing'],
 ['snacks','Snack break','spark','sunset','pocky','Chocolate Pocky'],
 ['evening','Slow evenings','moon','store','lotus','Blue lotus']
];
const groups={all:'All',morning:'Adaptogens & nootropics',pause:'Breathing',snacks:'Snacks & drinks',evening:'Evening',saved:'Saved'};
const all=Object.keys(catalog);
let saved=new Set(),view='',prev=null,clock=null,slide=0;
try{saved=new Set(JSON.parse(localStorage.getItem('urban-list-v1')||'[]').filter(id=>all.includes(id)))}catch{}
function reflectSaved(){
 $('.count').textContent=saved.size||'';
 $$('.heart')[0].setAttribute('aria-label','Saved products, '+saved.size);
 $$('[data-save]').forEach(el=>{
  let id=el.dataset.save,has=saved.has(id);
  el.setAttribute('aria-pressed',has);
  el.setAttribute('aria-label',(has?'Remove ':'Save ')+catalog[id][0]+(has?' from saved products':''));
  if(el.classList.contains('save')){
   el.classList.toggle('saved-fill',has);
   el.innerHTML=icon('heart')+(has?'Saved':'Save product');
  }
 });
}
$$('[data-items]').forEach(el=>el.innerHTML=listing(el.dataset.items.split(',')));
reflectSaved();
let ribbon=['Adaptogens','Blue lotus','Snacks & drinks','Nootropics','Teas & hot chocolate','Intake Breathing'].map(s=>'<span>'+s+icon('spark')+'</span>').join('');
$('.marquee>div').innerHTML=ribbon.repeat(4);
function menuState(open){
 menu.hidden=!open;
 $$('[aria-controls="dropdown"]').forEach(el=>el.setAttribute('aria-expanded',open));
 $('#burger').innerHTML=icon(open?'close':'menu');
 $('#burger').setAttribute('aria-label',open?'Close menu':'Open menu');
}
document.addEventListener('keydown',e=>{
 if(e.key==='Escape'&&!menu.hidden){
 menuState(false);$(matchMedia('(max-width:850px)').matches?'#burger':'.ritual-toggle').focus();
 }
});
mast.addEventListener('focusout',e=>{if(e.relatedTarget&&!mast.contains(e.relatedTarget))menuState(false)});
function move(i){
 slide=(i+4)%4;
 const [id,name,symbol,file,pid,label]=chapters[slide];
 hero.dataset.slide=id;
 const scene=$('.scene');
 if(!$('.hero-art[data-art="'+file+'"]')){
  const p=document.createElement('picture');p.className='hero-art';p.dataset.art=file;
  p.innerHTML='<source media="(max-width:740px)" srcset="assets/'+file+'-small.webp">'+art(file,'','eager');
  scene.append(p);
 }
 const selected=$('[data-art="'+file+'"]');
 function reveal(){
  if(chapters[slide][3]!==file)return;
  $$('.hero-art').forEach(x=>x.classList.toggle('live',x===selected));
 }
 const photo=$('img',selected);
 if(photo.complete)reveal();else photo.addEventListener('load',reveal,{once:true});
 feature.href='#'+id;$('.feature-icon').innerHTML=icon(symbol);$('.feature-copy b').textContent=name;
 $('#num').textContent='0'+(slide+1);$('.progress i').style.width=(slide+1)*25+'%';
 const points=slide===0?[[pid,label,55,49],['tea','Explore teas',89,58]]:[[pid,label,74,55]];
 $('#hotspots').innerHTML=points.map(([p,t,x,y])=>'<button class="spot" style="left:'+x+'%;top:'+y+'%" data-product="'+p+'" aria-label="'+t+'">'+icon('plus')+'<span>'+t+'</span></button>').join('');
}
$('.hero-art').dataset.art='forest';move(0);
$('.next').onclick=()=>move(slide+1);$('.back').onclick=()=>move(slide-1);
let touch;
hero.addEventListener('touchstart',e=>{touch=e.touches[0]},{passive:true});
hero.addEventListener('touchend',e=>{
 const end=e.changedTouches[0];if(!touch||!end)return;
 const delta=end.clientX-touch.clientX;
 if(Math.abs(delta)>65&&Math.abs(delta)>2*Math.abs(end.clientY-touch.clientY))move(slide+(delta>0?-1:1));
 touch=null;
},{passive:true});
function pagePosition(){
 mast.classList.toggle('solid',scrollY>42);
 if(scrollY<hero.offsetHeight*1.1&&!reduced.matches)hero.style.setProperty('--scroll',Math.min(scrollY*.15,115)+'px');
}
window.addEventListener('scroll',pagePosition,{passive:true});pagePosition();
hero.addEventListener('pointermove',e=>{
 if(reduced.matches||e.pointerType!=='mouse')return;
 hero.style.setProperty('--dx',(e.clientX/innerWidth-.5)*-17+'px');
 hero.style.setProperty('--dy',(e.clientY/innerHeight-.5)*-14+'px');
},{passive:true});
function checkShelf(){
 $('.prev-snack').disabled=shelf.scrollLeft<3;
 $('.next-snack').disabled=shelf.scrollWidth-shelf.scrollLeft-shelf.clientWidth<4;
}
shelf.addEventListener('scroll',checkShelf,{passive:true});window.addEventListener('resize',checkShelf);checkShelf();
function shiftShelf(n){
 const step=shelf.children[1].offsetLeft-shelf.children[0].offsetLeft;
 shelf.scrollBy({left:n*step,behavior:reduced.matches?'instant':'smooth'});
}
$('.prev-snack').onclick=()=>shiftShelf(-1);$('.next-snack').onclick=()=>shiftShelf(1);
function render(label,html,returnTo=null){
 clearInterval(clock);
 title.textContent=label;body.innerHTML=html;prev=returnTo;back.hidden=!prev;
 if(!panel.open)panel.showModal();
 panel.scrollTop=0;$('.dismiss').focus({preventScroll:true});reflectSaved();
}
back.onclick=()=>{if(prev)prev()};$('.dismiss').onclick=()=>panel.close();
panel.addEventListener('close',()=>{clearInterval(clock);prev=null;view='';body.innerHTML=''});
panel.addEventListener('click',e=>{if(e.target===panel&&e.clientX<panel.getBoundingClientRect().left)panel.close()});
let group='all',term='';
function inGroup(k){
 const r=catalog[k][2];
 return group==='all'||(group==='saved'?saved.has(k):r===group||(group==='snacks'&&r==='drinks')||(group==='morning'&&k==='mango'));
}
function results(){
 const items=all.filter(k=>inGroup(k)&&[k,...catalog[k]].join(' ').toLowerCase().includes(term.toLowerCase().trim()));
 const empty=group==='saved'&&!saved.size;
 $('.results').innerHTML=items.length?listing(items):'<div class="empty"><h3>'+(empty?'Your list is empty':'No matches')+'</h3><p>'+(empty?'Tap the heart on a product to keep it here for your next visit.':'Try a different name or explore the whole collection.')+'</p><button data-shop="all" class="cta dark">Browse all products '+icon('arrow')+'</button></div>';
 $('.result-count').textContent=items.length+' products';
 reflectSaved();
}
function shop(filter='all',query='',top=0){
 view='shop';group=filter;term=query;
 render(group==='saved'?'Saved products':'Our products','<label class="search">'+icon('lens')+'<input type="search" aria-label="Search products" placeholder="Search products or ingredients"></label><div class="filters">'+Object.entries(groups).map(([k,v])=>'<button aria-pressed="'+(group===k)+'" data-filter="'+k+'">'+v+'</button>').join('')+'</div><p class="sr result-count" role="status"></p><div class="results"></div>');
 const input=$('input',panel);input.value=term;input.oninput=()=>{term=input.value;results()};
 results();panel.scrollTop=top;
}
function detail(id,returnTo){
 view='detail';
 const [name,brand,,color,copy,type]=catalog[id];
 render('Product details','<div class="detail" style="--card:'+color+'">'+productArt(id)+'<small>'+brand+' · '+type+'</small><h3>'+name+'</h3><p>'+copy+'</p><div class="detail-actions"><a class="cta dark" href="#visit">Plan a visit '+icon('arrow','ne')+'</a><button class="cta save" data-save="'+id+'">Save product</button></div><p class="note">Selection changes. Call the shop for today’s options, pricing, and availability.</p><a class="under" href="tel:+13123754448">Call (312) 375-4448 '+icon('arrow','ne')+'</a></div>',returnTo);
}
const quizOptions=[
 [['Something warm','coffee'],['A small pouch to go','focus'],['Something fruity','mango']],
 [['A band for my routine','intake'],['A quiet cup','tea']],
 [['Something savory','lays'],['A sweet bite','pocky'],['A cold drink','matcha']],
 [['A botanical to explore','lotus'],['A pot of tea','tea'],['Something chocolatey','cocoa']]
];
function quiz(n){
 view='quiz';
 let step=n===undefined?1:2;
 const choices=step===1?['A morning at my desk','A midday pause','An afternoon snack','An evening at home']:quizOptions[n].map(o=>o[0]);
 const shumi=step===1?'shumi':['morning','breath','snack','evening'][n];
 render('Ritual finder','<div class="question">'+art(shumi,'','eager')+'<small>Question '+step+' of 2</small><h3>'+(step===1?'Which moment is yours?':'What sounds good?')+'</h3>'+choices.map((t,i)=>'<button class="choice" data-choice="'+i+'">'+t+icon('arrow')+'</button>').join('')+'</div>',step===1?null:()=>quiz());
 $$('.choice').forEach((el,i)=>el.onclick=()=>step===1?quiz(i):match(n,quizOptions[n][i][1]));
}
function match(n,k){
 const [id,label]=chapters[n];const [name,brand,,,copy]=catalog[k];
 render('Your ritual','<div class="question">'+productArt(k)+'<small>'+label+' · '+brand+'</small><h3>'+name+'</h3><p>'+copy+'</p><a href="#'+id+'" class="cta dark">Explore this ritual '+icon('arrow','down')+'</a><button class="see">View product '+icon('arrow','ne')+'</button><button data-quiz>Retake quiz '+icon('arrow')+'</button></div>',()=>quiz(n));
 $('.see').onclick=()=>detail(k,()=>match(n,k));
}
function breathe(){
 view='timer';
 render('One-minute pause','<div class="minute"><p>Follow the circle at a comfortable pace or just take a quiet minute.</p><div class="orb" aria-live="polite">Ready?</div><p class="remaining">1:00</p><button class="cta dark start">Start</button><button class="under reset">Reset</button></div>');
 const orb=$('.orb'),btn=$('.start'),remaining=$('.remaining');
 let elapsed=0,started=0,running=false;
 function tick(){
 const ms=elapsed+(running?performance.now()-started:0),secs=Math.max(0,60-Math.floor(ms/1000));
 remaining.textContent=secs===60?'1:00':'0:'+String(secs).padStart(2,'0');
 const hint=secs?(ms%10000<4000?'Breathe in':'Breathe out'):'All done';
 if(orb.textContent!==hint)orb.textContent=hint;
 if(!secs){clearInterval(clock);running=false;elapsed=0;orb.classList.remove('running');btn.textContent='Start again'}
 }
 btn.onclick=()=>{
 if(running){elapsed+=performance.now()-started;clearInterval(clock);orb.style.animationPlayState='paused';btn.textContent='Resume';running=false;return}
 started=performance.now();running=true;orb.classList.add('running');orb.style.animationPlayState='running';btn.textContent='Pause';tick();clock=setInterval(tick,150);
 };
 $('.reset').onclick=breathe;
}
$('#breathe').onclick=breathe;
document.addEventListener('click',e=>{
 const el=e.target.closest('a,button');
 if(el?.hasAttribute('aria-controls')){menuState(menu.hidden);return}
 if(!menu.hidden)menuState(false);
 if(!el)return;
 const d=el.dataset;
 if(panel.open&&el.hash&&el.tagName==='A')panel.close();
 if(d.shop)shop(d.shop);
 if(d.filter){const f=d.filter;shop(f,term);$('[data-filter="'+f+'"]').focus()}
 if(d.save){
 const id=d.save;if(saved.has(id))saved.delete(id);else saved.add(id);
 try{localStorage.setItem('urban-list-v1',JSON.stringify([...saved]))}catch{}
 if(view==='shop'&&group==='saved')results();else reflectSaved();
 }
 if(d.product){
 const oldTop=panel.scrollTop;
 detail(d.product,view==='shop'?()=>shop(group,term,oldTop):null);
 }
 if('quiz' in d)quiz();
});
function storeHours(){
 const local=Object.fromEntries(new Intl.DateTimeFormat('en-US',{timeZone:'America/Chicago',weekday:'short',hour:'2-digit',hourCycle:'h23',year:'numeric'}).formatToParts(new Date()).map(p=>[p.type,p.value]));
 const [start,end]=({Sat:[12,24],Sun:[11,21],Fri:[10,24]})[local.weekday]||[10,22];
 $('#status').textContent=local.hour>=start&&local.hour<end?'Open now':'Closed now';
 $('#year').textContent=local.year;
}
storeHours();setInterval(storeHours,60000);
