// Prices are in rupees.
// Each colour has its own pictures. The first Black one is shown on the card.
const set=(name,extra=[])=>[name,...extra,name+'-room'].map(n=>n+'.webp');
const BW=[['Black','#222325'],['White','#f4f3ef']];
const PRODUCTS=[
 {name:'Wall Headphone Stand',price:150,tag:'headphone',desc:'A minimal wall-mounted stand that keeps your headphones off the desk.',colors:BW,images:{Black:set('wall-black'),White:set('wall-white')}},
 {name:'Wallet',price:250,tag:'wallet',desc:'A slim sliding wallet that keeps your cash tucked away.',colors:BW,images:{Black:set('wallet-black',['wallet-black-open']),White:set('wallet-white',['wallet-white-open'])}},
 {name:'Under-Desk Headphone Stand',price:140,tag:'headphone',desc:'A headphone holder that sticks to the underside of your desk.',colors:BW,images:{Black:set('desk-black'),White:set('desk-white')}},
 {name:'Custom Keychain',custom:true,price:50,tag:'custom',desc:'A keychain printed with the text of your choice.',colors:[['Graphite','#2d2e31'],['Coral','#e8705f'],['Sage','#8aa68b'],['Ocean','#3f6fa8'],['Sand','#d8b985']],images:{Black:['keychain-black.webp','keychain-back.webp','keychain-black-room.webp']}}
];
const $=id=>document.getElementById(id),panel=$('panel'),track=$('track');
const form=$('order');
let visit=0,countdown;
// blurs the pop-up and plays the green tick after a request goes through
function setSent(on){
 if(!on){visit++;form.querySelector('.btn').disabled=false}
 $('back').disabled=on;
 panel.classList.toggle('sent',on);
 $('doneTitle').textContent=on?'Request sent!':'';
 $('doneText').textContent=on?'Please check your email for more information.':'';
 clearInterval(countdown);
 if(!on)return;
 let left=5;
 const tick=()=>$('timer').textContent=`This window will close automatically in ${left} second${left>1?'s':''}.`;
 tick();
 countdown=setInterval(()=>{if(--left)tick();else{clearInterval(countdown);shut()}},1000);
}
// steps: 'view' (details), 'custom' (keychain designer), 'form'
function step(s){
 const designing=!!current.custom&&s!=='view';
 const media=panel.querySelector('.media'),from=media.offsetHeight;
 $('view').hidden=s!=='view';$('custom').hidden=s!=='custom';form.hidden=s!=='form';
 $('maker').hidden=!designing;track.hidden=designing;
 panel.querySelector('.arrows').hidden=designing||track.children.length<2;
 panel.classList.toggle('designing',designing);
 $('back').textContent=current.custom?'← Back to design':'← Back to details';
 panel.scrollTop=0;
 // glide between the two picture heights instead of jumping (mostly seen on phones)
 const to=media.offsetHeight;
 if(panel.open&&from!==to)media.animate([{height:from+'px',overflow:'hidden'},{height:to+'px',overflow:'hidden'}],{duration:450,easing:'cubic-bezier(.2,.8,.2,1)'});
}
let current;
// room photos fill the frame; cut-out renders sit inside it
function showImages(colour){
 const list=current.images[colour]||current.images.Black;
 track.innerHTML=list.map(s=>`<img src="${s}" alt="${current.name}"${s.includes('-room')?' class="room"':''}>`).join('');
 panel.querySelector('.arrows').hidden=list.length<2;
}
function open_(p){
 current=p;
 $('pName').textContent=p.name;$('pDesc').textContent=p.desc;
 showImages(p.colors[0][0]);
 form.reset();setSent(false);form.elements.product.value=p.name;
 $('pPrice').textContent='₹'+p.price;
 $('colors').querySelectorAll('label').forEach(l=>l.remove());
 p.colors.forEach(([n,c],i)=>$('colors').insertAdjacentHTML('beforeend',`<label title="${n}"><input type="radio" name="swatch" value="${n}" aria-label="${n}" ${i?'':'checked'}><span style="background:${c}"></span></label>`));
 form.elements.colour.value=p.colors[0][0];$('note').textContent='';KC.reset();step('view');
 $('colors').hidden=!!p.custom;$('orderBtn').textContent=p.custom?'Customise':'Request Order';
 panel.showModal();track.scrollLeft=0;
 document.documentElement.style.overflow='hidden';
}
PRODUCTS.forEach(p=>{
 const b=document.createElement('button');
 b.className='card rv';
 b.innerHTML=`<div class="stage"><img src="${p.images.Black[0]}" alt=""></div><h3>${p.name}</h3><p>${p.desc}</p>`;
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
$('colors').onchange=e=>{
 form.elements.colour.value=e.target.value;
 const x=track.scrollLeft;showImages(e.target.value);track.scrollLeft=x; // stay on the same slide
};
// fade and slide out before closing
function shut(){
 if(panel.classList.contains('closing'))return;
 panel.classList.add('closing');
 setTimeout(()=>{panel.close();panel.classList.remove('closing')},350);
}
panel.addEventListener('cancel',e=>{e.preventDefault();shut()});
panel.querySelector('.close').onclick=shut;
panel.onclick=e=>{if(e.target===panel)shut()};
panel.onclose=()=>{clearInterval(countdown);document.documentElement.style.overflow=''};
panel.querySelectorAll('[data-d]').forEach(b=>b.onclick=()=>track.scrollBy({left:b.dataset.d*track.clientWidth,behavior:'smooth'}));
$('orderBtn').onclick=()=>{step(current.custom?'custom':'form');if(current.custom)KC.show()};
$('kcBack').onclick=()=>step('view');
$('kcQuote').onclick=()=>{if(KC.save(form))step('form')};
$('back').onclick=()=>step(current.custom?'custom':'view');
// phone: digits only, 10 at most (drops +91 or a leading 0 from autofill or paste)
form.elements.phone.oninput=e=>{
 let d=e.target.value.replace(/\D/g,'');
 if(d.length>10)d=d.replace(/^(91|0)/,'');
 e.target.value=d.slice(0,10);
};
// sends to Netlify Forms (works only on the deployed site)
form.onsubmit=async e=>{
 e.preventDefault();
 const btn=form.querySelector('.btn'),note=$('note');
 const mine=visit;
 btn.disabled=true;note.textContent='';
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

// a product picked on the home page arrives as products.html#its-name, so open its pop-up
const picked=PRODUCTS.find(p=>'#'+p.name.toLowerCase().replaceAll(' ','-')===location.hash);
if(picked){
 history.replaceState(null,'',location.pathname); // a refresh won't reopen it
 open_(picked);
}
