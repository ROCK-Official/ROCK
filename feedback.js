// YOUR WHATSAPP NUMBER with country code, digits only (e.g. 91XXXXXXXXXX)
const WHATSAPP='';
document.getElementById('fb').onsubmit=e=>{
 e.preventDefault();
 const d=new FormData(e.target),note=document.getElementById('note');
 if(!WHATSAPP){note.textContent='Feedback isn’t set up yet. Please try again later.';return}
 const text=`Feedback from ${d.get('name')}\nProduct: ${d.get('product')||'-'}\nRating: ${d.get('rating')}/5\n${d.get('message')}`;
 window.open(`https://wa.me/${WHATSAPP}?text=${encodeURIComponent(text)}`,'_blank','noopener');
 note.textContent='WhatsApp is opening. Press send there to finish.';
};
