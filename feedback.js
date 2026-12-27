// Sends to Netlify Forms without leaving the page (works only on the deployed site)
document.getElementById('fb').onsubmit=async e=>{
 e.preventDefault();
 const form=e.target,note=document.getElementById('note'),btn=form.querySelector('.btn');
 btn.disabled=true;note.textContent='Sending…';
 try{
  const res=await fetch('/',{method:'POST',headers:{'Content-Type':'application/x-www-form-urlencoded'},body:new URLSearchParams(new FormData(form)).toString()});
  if(!res.ok)throw new Error(res.status);
  form.reset();note.textContent='Thank you! Your feedback has been sent.';
 }catch(err){note.textContent='That didn’t send. Please try again in a moment.'}
 btn.disabled=false;
};
