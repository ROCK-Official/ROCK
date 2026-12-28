// PASTE YOUR LINKS HERE
const LINKS={whatsapp:'',instagram:'',terms:'',feedback:'',contact:''};
document.querySelectorAll('[data-link]').forEach(a=>{const u=LINKS[a.dataset.link];if(u)a.href=u;else a.onclick=e=>e.preventDefault()});

const calm=matchMedia('(prefers-reduced-motion: reduce)').matches;
const nav=document.querySelector('nav'),btn=document.querySelector('.menu');
// Smooth scrolling for mouse wheels and trackpads (touch screens keep their own)
let target=scrollY,pos=scrollY,running=false,then=0;
const max=()=>document.documentElement.scrollHeight-innerHeight;
function glide(now){
 const k=1-Math.pow(.9,Math.min(now-then,50)/16.7);then=now;
 pos+=(target-pos)*k;
 if(Math.abs(target-pos)<.5){pos=target;running=false}
 scrollTo(0,pos);
 if(running)requestAnimationFrame(glide);
}
function go(y){
 if(!running)pos=scrollY;
 target=Math.max(0,Math.min(max(),y));
 if(!running){running=true;then=performance.now();requestAnimationFrame(glide)}
}
if(!calm)addEventListener('wheel',e=>{
 if(document.querySelector('dialog[open]')||e.ctrlKey||Math.abs(e.deltaX)>Math.abs(e.deltaY))return;
 e.preventDefault();
 const step=e.deltaMode===1?e.deltaY*32:e.deltaY;
 go((running?target:scrollY)+step);
},{passive:false});
// keyboard, scrollbar or touch takes over immediately
['keydown','mousedown','touchstart'].forEach(t=>addEventListener(t,()=>running=false,{passive:true}));

const menu=o=>{nav.classList.toggle('open',o);btn.setAttribute('aria-expanded',o)};
btn.onclick=()=>menu(!nav.classList.contains('open'));
addEventListener('keydown',e=>e.key==='Escape'&&menu(false));
document.querySelectorAll('a[href^="#"]:not([data-link])').forEach(a=>a.onclick=e=>{e.preventDefault();menu(false);const t=document.querySelector(a.hash);calm?t.scrollIntoView():go(t.getBoundingClientRect().top+scrollY)});

document.documentElement.classList.add('js');
const io=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){e.target.classList.add('in');io.unobserve(e.target)}}),{threshold:.12});
document.querySelectorAll('.rv').forEach(el=>io.observe(el));

const p=document.getElementById('words');
if(p)p.innerHTML=p.textContent.split(' ').map(w=>`<i>${w}</i>`).join(' ');
const words=p?[...p.children]:[];
const scroll=()=>{
 const y=scrollY;
 nav.classList.toggle('scrolled',y>40);
 nav.classList.toggle('on-dark',[...document.querySelectorAll('[data-dark]')].some(s=>{const r=s.getBoundingClientRect();return r.top<50&&r.bottom>50}));
 if(!p)return;
 const r=p.getBoundingClientRect(),n=(innerHeight*.85-r.top)/(r.height+innerHeight*.3)*words.length;
 words.forEach((w,i)=>w.style.opacity=calm||i<n?1:.18);
};
addEventListener('scroll',scroll,{passive:true});scroll();

// Terms gate: shown until accepted, on every page except the terms page itself
(()=>{
 if(/\/terms(\.html)?$/.test(location.pathname))return;
 const KEY='rock-tos-v3';
 try{if(localStorage.getItem(KEY))return}catch(e){}
 const gate=document.createElement('dialog');
 gate.className='gate';
 gate.setAttribute('aria-labelledby','gateTitle');
 gate.innerHTML=`<h2 id="gateTitle">Welcome to ROCK.</h2>
 <p>By visiting this site you agree to our <a href="terms.html">Terms and Conditions</a>.</p>
 <hr>
 <button type="button">Accept &amp; Continue</button>`;
 document.body.append(gate);
 let accepted=false;
 const open=()=>{gate.showModal();gate.tabIndex=-1;gate.focus();document.documentElement.classList.add('gated');gate.offsetWidth;gate.classList.add('show')};
 gate.addEventListener('cancel',e=>e.preventDefault()); // Esc does not skip it
 gate.addEventListener('close',()=>{if(!accepted)open()});
 gate.querySelector('button').onclick=e=>{
  accepted=true;
  e.target.disabled=true;
  try{localStorage.setItem(KEY,new Date().toISOString())}catch(err){}
  // short pause, then a slow fade
  setTimeout(()=>gate.classList.remove('show'),250);
  setTimeout(()=>{gate.close();gate.remove();document.documentElement.classList.remove('gated')},1350);
 };
 setTimeout(open,900); // let the page settle first
})();
