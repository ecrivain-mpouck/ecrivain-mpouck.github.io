/* Menu dépliable de la période (onglet « Analyse ») */
(()=>{
const s=$("#a-per"),choix=$("#a-choix"),liste=$("#a-liste"),debut=$("#a-debut"),fin=$("#a-fin");
const date=(v,o)=>new Date(v+"T12:00:00Z").toLocaleDateString("fr-FR",{...o,timeZone:"UTC"}).replace("avr.","avril").replace("juil.","juillet");
const complet={day:"numeric",month:"short",year:"numeric"};
function ouvrir(oui){liste.hidden=!oui;choix.setAttribute("aria-expanded",oui)}
function afficher(){
  choix.querySelector("b").textContent=s.options[s.selectedIndex].textContent+" ▾";
  const a=debut.value,b=fin.value;
  choix.querySelector("small").textContent=!a||!b?"":a===b?date(a,complet):date(a,complet)+" – "+date(b,complet);
  const h=s.value[0]==="h"?Number(s.value.slice(1)):0;
  if(h){const heure=t=>new Date(t).toLocaleTimeString("fr-FR",{hour:"2-digit",minute:"2-digit",timeZone:"Africa/Brazzaville"});
    choix.querySelector("small").textContent="De "+heure(Date.now()-h*36e5)+" à "+heure(Date.now())}
  $("#a-prec").disabled=!!h;
  $("#a-suiv").disabled=!!h||!!b&&b>=new Date().toLocaleDateString("sv-SE",{timeZone:"Africa/Brazzaville"});
  liste.querySelectorAll("button").forEach(x=>x.setAttribute("aria-current",x.dataset.v===s.value));
}
/* calendrier « Personnalisé » : toucher le début puis la fin */
const boite=el("dialog");boite.id="a-cal";boite.setAttribute("aria-label","Sélectionner une plage de dates");
boite.innerHTML='<header><h2>Sélectionner une plage de dates</h2><button type="button" class="crayon" aria-label="Saisir les dates">✎</button></header><div class="semaine"><span>L</span><span>M</span><span>M</span><span>J</span><span>V</span><span>S</span><span>D</span></div><div class="mois"></div><div class="saisie" hidden><label>Début<input type="text" inputmode="numeric" placeholder="JJ/MM/AAAA"></label><label>Fin<input type="text" inputmode="numeric" placeholder="JJ/MM/AAAA"></label></div><footer><button type="button" class="non">Annuler</button><button type="button" class="oui">OK</button></footer>';
document.body.append(boite);
const q=c=>boite.querySelector(c),mois=q(".mois"),[d1,d2]=boite.querySelectorAll("input");
let de="",au="";
const fr=v=>v?v.split("-").reverse().join("/"):"";
const lire=t=>{const m=t.trim().replace(/^(\d\d)(\d\d)(\d{4})$/,"$1/$2/$3").match(/^(\d\d?)\/(\d\d?)\/(\d{4})$/);if(!m)return "";const v=m[3]+"-"+m[2].padStart(2,"0")+"-"+m[1].padStart(2,"0"),d=new Date(v+"T12:00:00Z");return !isNaN(d)&&d.toISOString().startsWith(v)&&v<=new Date().toLocaleDateString("sv-SE",{timeZone:"Africa/Brazzaville"})?v:""};
const marquer=()=>{
  mois.querySelectorAll("button").forEach(x=>{const v=x.dataset.j;
    x.classList.toggle("bout",v===de||v===au);x.classList.toggle("entre",!!au&&v>de&&v<au);x.setAttribute("aria-pressed",v===de||v===au||(!!au&&v>de&&v<au))});
  d1.value=fr(de);d2.value=fr(au);q(".oui").disabled=!de;
};
function calendrier(){
  const max=new Date().toLocaleDateString("sv-SE",{timeZone:"Africa/Brazzaville"});
  const an=Number(max.slice(0,4)),m=Number(max.slice(5,7))-1;
  mois.replaceChildren();de=au="";
  for(let i=36;i>=0;i--){
    const x=new Date(Date.UTC(an,m-i,1,12)),cle=x.toISOString().slice(0,8);
    const nom=x.toLocaleDateString("fr-FR",{month:"long",year:"numeric",timeZone:"UTC"});
    const g=el("div","","grille-mois"),n=new Date(Date.UTC(an,m-i+1,0,12)).getUTCDate();
    for(let j=1;j<=n;j++){
      const v=cle+String(j).padStart(2,"0"),b=el("button",String(j));b.type="button";b.dataset.j=v;b.disabled=v>max;
      b.setAttribute("aria-label",j+" "+nom);j===1&&(b.style.gridColumnStart=(x.getUTCDay()+6)%7+1);
      b.onclick=()=>{if(!de||au||v<de){de=v;au=""}else au=v;marquer()};g.append(b);
    }
    mois.append(el("h3",nom[0].toUpperCase()+nom.slice(1)),g);
  }
  mois.hidden=q(".semaine").hidden=false;q(".saisie").hidden=true;
  marquer();boite.showModal();mois.scrollTop=mois.scrollHeight;
}
q(".crayon").onclick=()=>{const saisie=q(".saisie").hidden;q(".saisie").hidden=!saisie;mois.hidden=q(".semaine").hidden=saisie};
d1.onchange=d2.onchange=()=>{de=lire(d1.value);au=lire(d2.value);marquer()};
q(".non").onclick=()=>boite.close();
q(".oui").onclick=()=>{
  let a=de,b=au||de;a>b&&([a,b]=[b,a]);boite.close();
  debut.value=a;fin.value=b;fin.dispatchEvent(new Event("change"));afficher();
};
choix.onclick=()=>{afficher();ouvrir(liste.hidden)};
liste.querySelectorAll("button").forEach(x=>x.onclick=()=>{
  ouvrir(false);if(x.dataset.v==="perso"){calendrier();return}
  s.value=x.dataset.v;
  s.dispatchEvent(new Event("change"));afficher();
});
document.addEventListener("click",e=>{e.target.closest("#a-periode")||ouvrir(false);afficher()});
document.addEventListener("keydown",e=>{e.key==="Escape"&&ouvrir(false)});
[debut,fin].forEach(x=>x.addEventListener("change",afficher));
afficher();
})();
