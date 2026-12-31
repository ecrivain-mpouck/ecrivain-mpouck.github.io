/* Boîtes de dialogue aux couleurs du site : listes de choix et confirmations */
(()=>{
const css=document.createElement("style");
css.textContent=`dialog.mp{margin:auto;width:min(360px,90vw);max-height:80vh;padding:20px;border:0;border-top:6px solid #12877d;border-radius:18px;background:#fff;color:#17191c;font:15px/1.5 Inter,sans-serif;box-shadow:0 20px 50px rgba(0,0,0,.3)}
dialog.mp::backdrop{background:rgba(6,35,26,.65)}
dialog.mp h2{margin:0 0 14px;font:700 21px/1.3 "Source Serif 4",Georgia,serif}
dialog.mp button,.mp-champ{font:inherit;cursor:pointer;color:inherit}
dialog.mp .choix{display:block;width:100%;margin:0 0 8px;padding:12px 16px;text-align:left;border:0;border-radius:10px;background:#f4f5f6}
dialog.mp .choix[aria-pressed=true]{background:#12877d;color:#fff;font-weight:600}
dialog.mp .pied{display:flex;justify-content:flex-end;gap:10px;margin-top:16px}
dialog.mp .pied button{padding:10px 20px;border:1px solid #ccd1d6;border-radius:999px;background:#fff}
dialog.mp .pied .oui{background:#b3261e;border-color:#b3261e;color:#fff}
.mp-champ{display:flex;justify-content:space-between;width:100%;margin-top:6px;padding:12px;border:0;border-radius:8px;background:#f4f5f6;text-align:left}
html.sombre dialog{filter:invert(.91) hue-rotate(180deg)}`;
document.head.append(css);
const creer=(balise,texte,classe)=>{const e=document.createElement(balise);e.textContent=texte||"";classe&&(e.className=classe);return e};
function boite(titre){
  const d=creer("dialog","","mp"),h=creer("h2",titre);d.setAttribute("aria-label",titre);d.append(h);
  d.addEventListener("close",()=>d.remove());
  d.addEventListener("click",e=>{e.target===d&&e.offsetY<0&&d.close()});
  document.body.append(d);return d;
}
const bouton=(texte,classe,action)=>{const b=creer("button",texte,classe);b.type="button";b.onclick=action;return b};
window.confirmer=message=>new Promise(fini=>{
  const d=boite(message),pied=creer("div","","pied");let oui=false;
  pied.append(bouton("Annuler","non",()=>d.close()),bouton("Supprimer","oui",()=>{oui=true;d.close()}));
  d.append(pied);d.addEventListener("close",()=>fini(oui));d.showModal();
});
document.querySelectorAll("select[data-perso]").forEach(s=>{
  const nom=s.getAttribute("aria-label")||"Choisir",champ=bouton("","mp-champ",ouvrir),texte=creer("span"),fleche=creer("span","▾");
  fleche.setAttribute("aria-hidden","true");champ.append(texte,fleche);champ.setAttribute("aria-haspopup","dialog");
  const afficher=()=>{texte.textContent=s.options[s.selectedIndex].textContent};
  function ouvrir(){
    const d=boite(nom);
    [...s.options].forEach((o,i)=>{if(!o.value)return;const b=bouton(o.textContent,"choix",()=>{s.selectedIndex=i;s.dispatchEvent(new Event("change",{bubbles:true}));afficher();d.close()});b.setAttribute("aria-pressed",i===s.selectedIndex);d.append(b)});
    d.showModal();
  }
  s.hidden=true;s.style.display="none";s.after(champ);afficher();
  s.form?.addEventListener("reset",()=>setTimeout(afficher));
});
})();
