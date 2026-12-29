// Prices and colours below are SAMPLES. Replace them before going live.
// Add or edit products here. The first image is shown on the card.
const PRODUCTS=[
 {name:'Wall Headphone Stand',price:349,tag:'headphone',desc:'A minimal wall-mounted stand that keeps your headphones off the desk.',images:['wall-headphone-stand.png','card-wall-stand.jpg']},
 {name:'Controller Stand',price:299,tag:'gaming',desc:'A slim angled stand that holds your game controller upright.',images:['controller-stand.png','card-controller-stand.jpg']},
 {name:'Under-Desk Headphone Stand',price:329,tag:'headphone',desc:'A headphone holder that sticks to the underside of your desk.',images:['under-desk-headphone-stand.png']},
 {name:'Custom Keychain',price:149,tag:'custom',desc:'A keychain printed with the text of your choice.',images:['custom-keychain.png','card-keychain.jpg']}
];
const COLORS=[['Graphite','#2d2e31'],['Coral','#e8705f'],['Sage','#8aa68b'],['Ocean','#3f6fa8'],['Sand','#d8b985']];
const $=id=>document.getElementById(id),panel=$('panel'),track=$('track');
const form=$('order');
let visit=0;
// blurs the pop-up and plays the green tick after a request goes through
function setSent(on){
 if(!on){visit++;form.querySelector('.btn').disabled=false}
 $('back').disabled=on;
 panel.classList.toggle('sent',on);
 $('doneTitle').textContent=on?'Order sent!':'';
 $('doneText').textContent=on?'Please check your email for more information.':'';
}
function showForm(on){form.hidden=!on;$('view').hidden=on;panel.scrollTop=0}
function open_(p){
 $('pName').textContent=p.name;$('pDesc').textContent=p.desc;
 track.innerHTML=p.images.map(s=>`<img src="${s}" alt="${p.name}">`).join('');
 panel.querySelector('.arrows').hidden=p.images.length<2;
 form.reset();setSent(false);form.elements.product.value=p.name;
 $('pPrice').textContent='₹'+p.price;
 $('colors').querySelectorAll('label').forEach(l=>l.remove());
 COLORS.forEach(([n,c],i)=>$('colors').insertAdjacentHTML('beforeend',`<label title="${n}"><input type="radio" name="swatch" value="${n}" aria-label="${n}" ${i?'':'checked'}><span style="background:${c}"></span></label>`));
 form.elements.colour.value=COLORS[0][0];$('note').textContent='';showForm(false);
 panel.showModal();track.scrollLeft=0;
 document.documentElement.style.overflow='hidden';
}
PRODUCTS.forEach(p=>{
 const b=document.createElement('button');
 b.className='card rv';
 b.innerHTML=`<div class="stage"><img src="${p.images[0]}" alt=""></div><h3>${p.name}</h3><p>${p.desc}</p>`;
 b.onclick=()=>open_(p);
 p.el=b;$('grid').append(b);
});
// smooth filtering: cards glide to their new places
PRODUCTS.forEach((p,i)=>p.el.style.viewTransitionName='product-'+i);
$('search').oninput=e=>{
 const q=e.target.value.trim().toLowerCase();
 const apply=()=>{
  let n=0;
  PRODUCTS.forEach(p=>{const hit=(p.name+p.tag+p.desc).toLowerCase().includes(q);p.el.hidden=!hit;if(hit){n++;p.el.classList.add('in')}});
  $('empty').hidden=n>0;
 };
 const calm=matchMedia('(prefers-reduced-motion: reduce)').matches;
 document.startViewTransition&&!calm?document.startViewTransition(apply):apply();
};
$('colors').onchange=e=>form.elements.colour.value=e.target.value;
// fade and slide out before closing
function shut(){
 if(panel.classList.contains('closing'))return;
 panel.classList.add('closing');
 setTimeout(()=>{panel.close();panel.classList.remove('closing')},350);
}
panel.addEventListener('cancel',e=>{e.preventDefault();shut()});
panel.querySelector('.close').onclick=shut;
panel.onclick=e=>{if(e.target===panel)shut()};
panel.onclose=()=>document.documentElement.style.overflow='';
panel.querySelectorAll('[data-d]').forEach(b=>b.onclick=()=>track.scrollBy({left:b.dataset.d*track.clientWidth,behavior:'smooth'}));
$('orderBtn').onclick=()=>showForm(true);
$('back').onclick=()=>showForm(false);
// sends to Netlify Forms (works only on the deployed site)
form.onsubmit=async e=>{
 e.preventDefault();
 const btn=form.querySelector('.btn'),note=$('note');
 const mine=visit;
 btn.disabled=true;note.textContent='Sending…';
 try{
  const res=await fetch('/',{method:'POST',headers:{'Content-Type':'application/x-www-form-urlencoded'},body:new URLSearchParams(new FormData(form)).toString()});
  if(!res.ok)throw new Error(res.status);
  if(mine!==visit)return; // pop-up was reopened while this was sending
  note.textContent='';panel.scrollTop=0;setSent(true);panel.querySelector('.close').focus();
 }catch(err){
  if(mine!==visit)return;
  note.textContent='That didn’t send. Please try again in a moment.';btn.disabled=false;
 }
};
