(()=>{
const zone=document.querySelector("#liste-avis");if(!zone)return;
const max=Number(zone.dataset.max)||3,form=document.querySelector("#avis"),msg=document.querySelector("#amsg");
const el=(t,c="",x="")=>{const e=document.createElement(t);e.className=c;e.textContent=x;return e};
let affiche="";
const duree=(Number(zone.dataset.defile)||0)*1000,cle=duree?"avis_defile":max>3?"avis_page":"avis";
let minuteur,pause=false;
function defiler(){
  clearInterval(minuteur);
  const cartes=[...zone.querySelectorAll(".card")];
  zone.classList.toggle("defile",!!duree&&cartes.length>0);
  if(!duree||!cartes.length)return;
  let i=0,t=0;
  const barre=el("div","barre"),trait=el("i");barre.append(trait);zone.append(barre);
  cartes[0].classList.add("actif");barre.hidden=cartes.length<2;
  if(cartes.length<2)return;
  minuteur=setInterval(()=>{
    if(pause||document.hidden)return;
    t+=100;
    if(t>=duree){t=0;cartes[i].classList.remove("actif");i=(i+1)%cartes.length;cartes[i].classList.add("actif")}
    trait.style.width=t/duree*100+"%";
  },100);
}
if(duree){
  zone.onpointerdown=zone.onmouseenter=()=>pause=true;
  zone.onmouseleave=()=>pause=false;
  addEventListener("pointerup",()=>pause=false);
  addEventListener("pointercancel",()=>pause=false);
}
function dessiner(liste){
  affiche=JSON.stringify(liste);
  if(!liste.length){zone.replaceChildren(el("p","","Aucun avis publié pour le moment. Donnez le vôtre !"));return}
  zone.replaceChildren(...liste.slice(0,max).map(a=>{
    const carte=el("blockquote","card"),pied=el("footer"),photo=el("span","av");
    pied.append(photo,el("span","",a.nom));carte.append(el("p","",a.texte),pied);
    window.avatar?.(photo,a.nom);return carte}));
  defiler();
}
const actualiser=()=>sb("avis?select=nom,texte&publie=eq.true&order=cree.desc&limit="+max)
  .then(r=>r.ok?r.json():Promise.reject(r.status))
  .then(l=>{save(cle,l);JSON.stringify(l)!==affiche&&dessiner(l)}).catch(()=>{});
if(form)form.onsubmit=async e=>{
  e.preventDefault();
  const nom=form.nom.value.trim(),texte=form.texte.value.trim(),bouton=form.querySelector(".btn");
  if(form.site_web.value){form.reset();return}
  if(!nom||texte.length<3){msg.textContent="Indiquez votre nom et votre avis.";return}
  if(/(https?:\/\/|www\.)/i.test(texte)){msg.textContent="Les liens ne sont pas acceptés dans un avis.";return}
  bouton.disabled=true;msg.textContent="Envoi…";
  try{const r=await sb("avis",{nom,texte});if(!r.ok&&r.status!==409)throw r.status;form.reset();msg.textContent="Merci ! Votre avis sera publié après validation."}
  catch{msg.textContent="Envoi impossible. Réessayez plus tard."}
  bouton.disabled=false;
};
addEventListener("DOMContentLoaded",()=>{const l=load(cle);Array.isArray(l)&&dessiner(l);actualiser()});
refreshers.push(actualiser);
})();
