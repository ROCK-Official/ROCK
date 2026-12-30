// Live keychain designer. The outline is taken from the Blender template (50 x 35 mm by default).
const KC={
 fonts:[['Outfit',600],['Poppins',600],['Fredoka',600],['Bebas Neue',400],['Roboto Slab',700],['Pacifico',400],['Lobster',400],['Dancing Script',700]],
 body:[['Black','#222325'],['White','#f4f3ef'],['Graphite','#5b5d61'],['Coral','#e8705f'],['Sage','#8aa68b'],['Ocean','#3f6fa8'],['Sand','#d8b985']],
 ink:[['White','#f4f3ef'],['Black','#1b1b1d'],['Grey','#8b8d90'],['Red','#c62828']]
};
(()=>{
 const q=id=>document.getElementById(id),input=q('kcText'),out=q('kcOut'),body=q('kcBody');
 let font,colour,ink;
 const swatch=(group,[name,hex],on)=>`<label title="${name}"><input type="radio" name="${group}" value="${name}" data-hex="${hex}" aria-label="${name}"${on?' checked':''}><span style="background:${hex}"></span></label>`;
 q('kcFonts').insertAdjacentHTML('beforeend',KC.fonts.map(([n,w],i)=>`<label><input type="radio" name="kcFont" value="${n}"${i?'':' checked'}><span style="font-family:'${n}';font-weight:${w}">${n}</span></label>`).join(''));
 q('kcBodies').insertAdjacentHTML('beforeend',KC.body.map((c,i)=>swatch('kcBody',c,!i)).join('')+'<label class="any" title="Any colour"><input type="color" id="kcAny" value="#7b4fa0" aria-label="Any colour"><span></span><em>Any colour</em></label>');
 q('kcInks').insertAdjacentHTML('beforeend',KC.ink.map((c,i)=>swatch('kcInk',c,!i)).join(''));

 // two lines when the text is long and has a space, then shrink until it fits
 function split(t){
  if(t.length<=10||!t.includes(' '))return[t];
  const gaps=[...t].map((c,i)=>c===' '?i:-1).filter(i=>i>0),at=gaps.sort((a,b)=>Math.abs(a-t.length/2)-Math.abs(b-t.length/2))[0];
  return at?[t.slice(0,at),t.slice(at+1)]:[t];
 }
 function draw(){
  const W=+q('kcW').value,H=+q('kcH').value;
  body.setAttribute('x',-W/2);body.setAttribute('width',W);body.setAttribute('height',H);
  out.setAttribute('y',3.12+H/2);
  q('kcWOut').textContent=W+' mm';q('kcHOut').textContent=H+' mm';
  const weight=KC.fonts.find(f=>f[0]===font)[1],lines=split(input.value.trim()||'Your text');
  out.style.cssText=`font-family:'${font}';font-weight:${weight};font-size:10px;fill:${ink[1]}`;
  out.innerHTML='';
  lines.forEach((t,i)=>{
   const s=document.createElementNS('http://www.w3.org/2000/svg','tspan');
   s.setAttribute('x',0);s.setAttribute('dy',i?'1.15em':`${(1-lines.length)*.575}em`);s.textContent=t;out.append(s);
  });
  const box=out.getBBox();
  if(box.width)out.style.fontSize=Math.min(14,10*(W-8)/box.width,10*(H-9)/box.height)+'px';
  body.parentNode.style.fill=colour[1]; // tag and loop together
  q('kcCount').textContent=input.value.length+' / 20';
 }
 function read(){
  font=document.querySelector('[name=kcFont]:checked').value;
  const pick=n=>{const r=document.querySelector(`[name=${n}]:checked`);return r&&[r.value,r.dataset.hex]};
  colour=pick('kcBody')||['Custom '+q('kcAny').value,q('kcAny').value];
  ink=pick('kcInk');
  draw();
  document.fonts.load(`20px '${font}'`,input.value||'a').then(draw,()=>{});
 }
 q('custom').addEventListener('input',e=>{
  if(e.target.id==='kcAny')document.querySelectorAll('[name=kcBody]').forEach(r=>r.checked=false);
  read();
 });
 KC.reset=()=>{
  input.value='';q('kcW').value=50;q('kcH').value=35;q('kcAny').value='#7b4fa0';
  ['kcFont','kcBody','kcInk'].forEach(n=>document.querySelector(`[name=${n}]`).checked=true);
 };
 KC.show=read;
 // copies the design into the order form; false if there is no text yet
 KC.save=form=>{
  input.value=input.value.trim();
  if(!input.reportValidity())return false;
  read();
  const f=form.elements;
  f.colour.value=colour[0];f.custom_text.value=input.value;f.text_colour.value=ink[0];f.font.value=font;f.size.value=`${q('kcW').value} × ${q('kcH').value} mm`;
  return true;
 };
})();
