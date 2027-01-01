// Commentaires des cours : affichage immédiat depuis l'appareil, puis mise à jour en ligne.
addEventListener("DOMContentLoaded",()=>{
const z=document.querySelector("#avis-cours");if(!z)return;
const cle=z.dataset.cours,q=s=>z.querySelector(s),f=q("form"),liste=q(".ac-liste"),miens=q(".ac-miens"),apercu=q(".ac-apercu"),boite=q(".ac-boite"),msg=q(".ac-msg"),info=q(".ac-info");
const el=(t,txt="",c="")=>{const e=document.createElement(t);e.textContent=txt;e.className=c;return e};
const lire=k=>{try{return JSON.parse(localStorage.getItem(k))}catch{return null}};
const garder=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v))}catch{}};
const jetons=()=>lire("mes-jetons")||[];
const json=r=>r.ok?r.json():Promise.reject(r.status);
const carte=c=>{const a=el("article","","ac-com"),h=el("div","","ac-tete"),d=el("div"),nom=(c.nom||"").trim()||"Anonyme",j=new Date(c.cree);
 d.append(el("b",nom));if(!isNaN(j))d.append(el("small",(j.getDate()==1?"1er":j.getDate())+" "+"janv. févr. mars avril mai juin juillet août sept. oct. nov. déc.".split(" ")[j.getMonth()]+" "+j.getFullYear()));
 h.append(el("span",Array.from(nom)[0].toUpperCase(),"ac-rond"),d);a.append(h,el("p",c.texte));return a};
const publics=t=>{q(".ac-nb").textContent=t.length;
 liste.replaceChildren(...t.length?t.map(carte):[el("p","Aucune expérience partagée pour le moment. Sois le premier !","ac-vide")]);
 apercu.replaceChildren(...t.length?t.slice(0,2).map(carte):[el("p","Aucune expérience partagée pour le moment.","ac-vide")])};
const charger=()=>sb("commentaires?select=nom,texte,cree&order=cree.desc&article=eq."+encodeURIComponent(cle)).then(json).then(t=>{garder("com:"+cle,t);publics(t)})
 .catch(()=>{if(!lire("com:"+cle))apercu.replaceChildren(el("p","Vérifie ta connexion pour charger les commentaires.","ac-vide"))});
const mien=c=>{const a=el("article","","ac-com"),o=el("div"),b=el("button","Modifier","ac-lien"),x=el("button","Supprimer","ac-lien ac-suppr");b.type=x.type="button";
 o.append(b,x);a.append(el("small",c.publie?"Publié":"En attente de validation"),el("p",c.texte),o);
 b.onclick=()=>{const t=el("textarea"),ok=el("button","Enregistrer","ac-lien");t.value=c.texte;t.maxLength=2000;t.rows=3;ok.type="button";a.replaceChildren(t,ok);
  ok.onclick=async()=>{const v=t.value.trim();if(!v)return;try{const r=await sb("rpc/modifier_commentaire",{p_jeton:c.jeton,p_texte:v});if(!r.ok)throw 0;a.replaceWith(mien({...c,texte:v}));info.textContent="Modification enregistrée.";charger();mesAvis()}catch{info.textContent="Modification impossible. Réessaie."}}};
 x.onclick=async()=>{if(x.textContent==="Supprimer"){x.textContent="Confirmer la suppression";return}
  x.disabled=true;try{const r=await sb("rpc/supprimer_commentaire",{p_jeton:c.jeton});if(!r.ok||await r.json()!==true)throw 0;
   a.remove();info.textContent="Commentaire supprimé.";charger();mesAvis()
  }catch{info.textContent="Suppression impossible. Réessaie.";x.disabled=false}};
 return a};
const siens=t=>{q(".ac-nbm").textContent=t.length;q(".ac-ouvrir-miens").hidden=!t.length;
 if(!miens.querySelector("textarea"))miens.replaceChildren(...t.length?[el("h3","Tes commentaires"),...t.map(mien)]:[])};
const mesAvis=()=>jetons().length&&sb("rpc/mes_commentaires",{p_article:cle,p_jetons:jetons()}).then(json).then(t=>{garder("miens:"+cle,t);siens(t)}).catch(()=>{});
const ouvrir=mes=>{info.textContent="";liste.hidden=q(".ac-titre").hidden=mes;miens.hidden=!mes;boite.showModal();q(".ac-contenu").scrollTop=0};
q(".ac-ouvrir").onclick=()=>ouvrir(false);q(".ac-ouvrir-miens").onclick=()=>ouvrir(true);
q(".ac-fermer").onclick=()=>boite.close();boite.onclick=e=>{if(e.target===boite)boite.close()};
f.onsubmit=async e=>{e.preventDefault();if(f.site_web.value)return f.reset();
 const b=q(".ac-envoi"),jeton=Array.from(crypto.getRandomValues(new Uint8Array(16)),o=>o.toString(16).padStart(2,"0")).join("");
 b.disabled=true;msg.textContent="Envoi…";
 try{const r=await sb("rpc/commenter",{p_article:cle,p_nom:f.nom.value.trim(),p_email:f.email.value.trim(),p_texte:f.texte.value.trim(),p_jeton:jeton});
  if(!r.ok)throw r.status;
  garder("mes-jetons",[jeton,...jetons()].slice(0,50));
  f.reset();msg.textContent="Merci, ton commentaire est envoyé.";charger();mesAvis()
 }catch(x){msg.textContent="Envoi impossible. Réessaie plus tard. (Code : "+(x.message||x)+")"}
 b.disabled=false};
// d'abord ce qui est déjà sur l'appareil, puis la version en ligne
const c=lire("com:"+cle);if(c)publics(c);else apercu.replaceChildren(el("p","Chargement…","ac-vide"));
siens(lire("miens:"+cle)||[]);
const maj=()=>{charger();mesAvis()};maj();refreshers.push(maj);
});
