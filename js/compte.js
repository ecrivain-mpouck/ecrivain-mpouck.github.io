/* Comptes lecteurs : inscription, profil, historique */
(()=>{
const OUVERT=true; /* Base/17 et Base/19 vérifiés le 1er janvier 2027 */
const SB="https://xofdganijxuroxfeefsw.supabase.co",CLE="sb_publishable_2XRqp7wOPfjsSjyQgBcl9A_xsNrgvyh",
racine=/\/(pages|articles|lecon)\//.test(location.pathname)?"../":"",K="compte-session",brut=window.fetch.bind(window);
const lire=()=>{try{return JSON.parse(localStorage.getItem(K))}catch{return null}},garder=s=>{try{s?localStorage.setItem(K,JSON.stringify(s)):localStorage.removeItem(K)}catch{}};
const h=(t,a={},...c)=>{const e=document.createElement(t);Object.assign(e,a);e.append(...c);return e};
const auth=async(chemin,corps,jeton,methode="POST")=>{const r=await brut(SB+"/auth/v1/"+chemin,{method:methode,headers:{apikey:CLE,"Content-Type":"application/json",...(jeton&&{Authorization:"Bearer "+jeton})},body:corps&&JSON.stringify(corps)});const d=await r.json().catch(()=>({}));if(!r.ok)throw d;return d};
const poser=d=>{garder({jeton:d.access_token,suite:d.refresh_token,fin:Date.now()+(d.expires_in||3600)*1000,id:d.user?.id,email:d.user?.email,prenom:d.user?.user_metadata?.prenom||""})};
async function session(){let s=lire();if(!s)return null;if(s.fin-Date.now()<60000){try{poser(await auth("token?grant_type=refresh_token",{refresh_token:s.suite}))}catch(e){if(e.code===400||e.error)garder(null)}s=lire()}return s}
async function api(chemin,o={}){const s=await session();if(!s)throw 0;const r=await brut(SB+"/rest/v1/"+chemin,{...o,headers:{apikey:CLE,Authorization:"Bearer "+s.jeton,"Content-Type":"application/json",...o.headers}});if(!r.ok)throw r.status;const t=await r.text();return t?JSON.parse(t):null}
const noter=(type,titre,url,note="")=>lire()&&api("activites?on_conflict=user_id,type,url",{method:"POST",headers:{Prefer:"resolution=merge-duplicates"},body:JSON.stringify({type,titre:titre.slice(0,200),url,note:note.slice(0,300),maj:new Date().toISOString()})}).catch(()=>{});

document.head.append(h("style",{textContent:`
header>.cpt-rond{flex:none;width:40px;height:40px;border-radius:50%;display:grid;place-items:center;background:#12877d center/cover;color:#fff;font:700 17px Inter,sans-serif;text-decoration:none}
@media(min-width:901px){header>.btn{display:inline-flex;align-items:center;height:40px;box-sizing:border-box;padding-top:0;padding-bottom:0}}@media(max-width:900px){header>.cpt-rond{display:none}}.cpt-menu{display:none}@media(max-width:900px){#nav .cpt-menu{display:block}}
.cpt{max-width:760px;margin:24px auto 48px}.cpt h1{margin:0 0 16px}.cpt form{display:grid;gap:12px;max-width:420px}
.cpt input:not([type=checkbox]):not([type=file]){font:16px Inter,sans-serif;padding:12px 14px;border:1.5px solid #d5dedd;border-radius:10px;width:100%;box-sizing:border-box}
.cpt button{font:600 15px Inter,sans-serif;min-height:44px;padding:0 18px;border-radius:999px;border:1.5px solid #12877d;background:#12877d;color:#fff;cursor:pointer}
.cpt button.clair{background:#fff;color:#0a6b62}.cpt-chiffres{display:grid;grid-template-columns:repeat(2,1fr);gap:12px;margin:20px 0}@media(min-width:700px){.cpt-chiffres{grid-template-columns:repeat(4,1fr)}}
.cpt-chiffres div,.cpt section{border:1px solid #e6e9ec;border-radius:16px;padding:16px;background:#fff}.cpt-chiffres b{display:block;font-size:26px;color:#12877d}
.cpt section{margin-bottom:16px}.cpt h2{margin:0 0 8px;font-size:20px}.cpt ul{margin:0;padding-left:18px}.cpt li{margin:8px 0}.cpt small{color:#5d646c}.cpt-tete{display:flex;gap:16px;align-items:center}
.cpt-tete .cpt-gros{width:72px;height:72px;border-radius:50%;background:#12877d center/cover;color:#fff;display:grid;place-items:center;font-size:28px;flex:none}
.succes{display:grid;gap:14px;justify-items:center;text-align:center}.cpt .succes h1{margin:0;font-size:26px;line-height:1.25}.succes p{margin:0;font-size:16px;line-height:1.6;overflow-wrap:anywhere}.succes small{font-size:13px;line-height:1.5}
.succes-icone{width:72px;height:72px;border-radius:50%;background:#12877d;display:grid;place-items:center}.succes-icone svg{width:38px;height:38px;fill:none;stroke:#fff;stroke-width:3}
.succes-bouton,.cpt .succes button{width:100%;min-height:48px;border-radius:6px;box-sizing:border-box}.succes-bouton{display:grid;place-items:center;background:#12877d;color:#fff;font:600 15px Inter,sans-serif}a.succes-bouton:hover{color:#fff}
.cpt-tete>div{min-width:0}.cpt .cpt-tete h1{font-size:28px;line-height:1.2;margin:0 0 4px}.cpt-tete small{display:block;font-size:14px;overflow-wrap:anywhere}
.cpt-photo{position:relative;flex:none;cursor:pointer}.cpt-photo>span{position:absolute;right:-4px;bottom:-4px;width:30px;height:30px;border-radius:50%;background:#fff;border:1.5px solid #12877d;display:grid;place-items:center}
.cpt-photo svg{width:16px;height:16px;fill:none;stroke:#12877d;stroke-width:2}.cpt-photo input{position:absolute;opacity:0;width:1px;height:1px}.cpt-photo:focus-within{outline:2px solid #12877d;outline-offset:4px;border-radius:50%}
.cpt-actions{display:grid;gap:12px;margin-top:24px}.cpt-actions button{width:100%;min-height:48px}@media(min-width:700px){.cpt-actions{grid-template-columns:1fr 1fr}}
.cpt section,.cpt-chiffres div{font-size:15px;line-height:1.5}.cpt-chiffres b{line-height:1.2}.cpt ul.cpt-cours{list-style:none;padding:0}.cpt-cours li{display:grid;gap:4px}.cpt-cours progress{width:100%;height:8px;accent-color:#12877d}
.cpt.cpt-acces{max-width:820px;width:calc(100% - 32px);padding:0}
.acces{display:grid;border-radius:14px;overflow:hidden;background:#fff;box-shadow:0 18px 44px #0b3b362e}
.acces-accueil{position:relative;overflow:hidden;isolation:isolate;padding:32px 24px 44px;color:#fff;background:#12877d}
.acces-accueil i{position:absolute;z-index:-1;border-radius:50%;background:#0f766d;box-shadow:0 10px 24px #0004}
.acces-accueil i:first-of-type{width:150px;height:150px;right:-40px;bottom:-70px}.acces-accueil i:last-of-type{width:80px;height:80px;right:120px;bottom:-34px}
.acces-accueil strong{display:block;font:800 26px/1.25 Inter,sans-serif;margin-bottom:12px}.acces-accueil b{display:block;margin:6px 0 12px;font-size:15px}.acces-accueil p{margin:0;font-size:14px;line-height:1.6;max-width:260px}
.acces-saisie{padding:28px 22px;min-width:0}.acces-saisie h1{font:700 28px Inter,sans-serif;margin:0 0 16px}.cpt .acces-saisie form{max-width:none}
.champ{position:relative;display:flex;align-items:center}.champ>svg{position:absolute;left:14px;width:18px;height:18px;fill:none;stroke:#17191c;stroke-width:2;pointer-events:none}
.cpt .champ input:not([type=checkbox]){padding-left:44px;border-color:transparent;background:#eef3f2;border-radius:6px}.cpt .champ input[type=password],.cpt .champ input.mdp{padding-right:90px}
.cpt .champ button,.cpt button.texte-lien{border:0;background:none;color:#0a6b62;min-height:44px;padding:0 10px;font-size:13px}.champ button{position:absolute;right:2px}.cpt button.texte-lien{justify-self:end;padding:0}
.acces-saisie label{display:flex;gap:8px;align-items:flex-start;font-size:13px;line-height:1.5}.acces-saisie label input{flex:none;width:18px;height:18px;accent-color:#12877d}
.cpt .acces-saisie form>button:not(.texte-lien),.cpt .acces-autre button{width:100%;border-radius:6px}.cpt .acces-saisie form>button:not(.texte-lien){background:#12877d;border-color:#12877d}
.acces-autre{margin-top:10px}
.cpt .acces-autre button.clair{color:#12877d;border-color:#12877d}.acces-saisie [role=status]:not(:empty){margin-top:16px;font-size:14px}
@media(min-width:700px){.acces{grid-template-columns:1fr 1fr;min-height:440px}.acces-accueil{display:flex;flex-direction:column;justify-content:center;padding:36px}.acces-accueil i:first-of-type{width:210px;height:210px;left:-60px;right:auto;bottom:-70px}.acces-accueil i:last-of-type{width:120px;height:120px;left:130px;right:auto;bottom:24px}.acces-accueil{padding-bottom:130px}.acces-saisie{padding:32px 36px;align-self:center}}`}));

/* En-tête et menu */
const s=lire(),initiale=(s?.prenom||s?.email||"?")[0].toUpperCase(),nav=document.querySelector("#nav"),
vieux=document.querySelector('header > .btn[href$="#newsletter"]');
if(vieux){const b=h("a",{className:"btn",href:racine+(s?"pages/profil.html":"pages/inscription.html"),textContent:s?"Inscrit ✓":"Inscription"});vieux.replaceWith(b);
 if(s){const rond=h("a",{className:"cpt-rond",href:racine+"pages/profil.html",textContent:initiale,title:"Mon profil"});rond.setAttribute("aria-label","Mon profil");b.after(rond);
  api("comptes?select=photo").then(d=>{if(d?.[0]?.photo){rond.style.backgroundImage=`url("${d[0].photo}")`;rond.textContent=""}}).catch(()=>{})}}
nav&&nav.append(h("a",{className:"cpt-menu",href:racine+(s?"pages/profil.html":"pages/inscription.html"),textContent:s?"Profil":"Inscription"}));

/* Historique des articles et des cours */
const titre=document.querySelector(".art h1, main.cp h1")?.textContent.trim(),url=location.pathname.replace(/^\//,"");
if(titre&&s){
 if(url.startsWith("lecon/")){(async()=>{
  let max=0;try{const d=await api("activites?select=note&type=eq.consulte&url=eq."+encodeURIComponent(url));max=Number(d?.[0]?.note)||0}catch{return}
  const zone=document.querySelector("#exercices")||document.querySelector("main.cp"),haut=()=>zone.getBoundingClientRect().bottom+scrollY;
  const reprise=Math.min(100,Number(new URLSearchParams(location.search).get("reprise"))||0);
  if(reprise)scrollTo({top:Math.max(0,haut()*reprise/100-innerHeight),behavior:"instant"});
  let minuteur;const mesurer=()=>{const v=Math.min(100,Math.round((scrollY+innerHeight)/haut()*100));if(v>max){max=v;clearTimeout(minuteur);minuteur=setTimeout(()=>noter("consulte",titre,url,String(max)),800)}};
  noter("consulte",titre,url,String(max));addEventListener("scroll",mesurer,{passive:true});mesurer();
 })()}else noter("consulte",titre,url);
 let lu=false;const fin=document.querySelector("#newsletter, #exercices")||document.querySelector("footer");
 fin&&new IntersectionObserver(e=>{if(!lu&&e[0].isIntersecting&&scrollY>200){lu=true;noter("lu",titre,url)}}).observe(fin);
 window.fetch=async(u,o)=>{const r=await brut(u,o),a=String(u);if(r.ok&&a.includes("rpc/noter"))noter("aime",titre,url);if(r.ok&&a.includes("rpc/commenter")){let t="";try{t=JSON.parse(o.body).p_texte||""}catch{}noter("commente",titre,url,t)}return r}}

/* Relie les notes de cet appareil au compte : la photo apparaît alors sur les cartes */
const lier=()=>{const v=localStorage.getItem("visiteur");if(s&&v)api("rpc/lier_visiteur",{method:"POST",body:JSON.stringify({p_visiteur:v})}).catch(()=>{})};
lier();
document.addEventListener("click",e=>{e.target.closest("#rate button, .ac-aime")&&setTimeout(lier,3000)});

/* Pages Inscription et Profil */
const zone=document.querySelector("#compte-page");if(!zone)return;
const msg=h("p",{role:"status"});
const champ=(type,ph,extra={})=>h("input",{type,placeholder:ph,ariaLabel:ph,required:true,...extra});
const ICONES={text:'<circle cx="12" cy="8" r="4"/><path d="M4 21c0-4 4-6 8-6s8 2 8 6"/>',email:'<rect x="3" y="5" width="18" height="14" rx="2"/><path d="m3 7 9 6 9-6"/>',password:'<rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/>'};
const habiller=i=>{const d=h("div",{className:"champ"});d.innerHTML=`<svg viewBox="0 0 24 24" aria-hidden="true">${ICONES[i.type]}</svg>`;d.append(i);
 if(i.type==="password")d.append(h("button",{type:"button",textContent:"Afficher",onclick:e=>{const voir=i.type==="password";i.type=voir?"text":"password";i.classList.toggle("mdp",voir);e.target.textContent=voir?"Masquer":"Afficher"}}));return d};

if(zone.dataset.page==="inscription"){
 const jetonRecup=new URLSearchParams(location.hash.slice(1));
 const retour="?redirect_to="+encodeURIComponent(location.origin+location.pathname);
 const confirmer=adresse=>{
  const d=adresse.split("@")[1].toLowerCase(),boite=d==="gmail.com"?"https://mail.google.com/":/^(outlook|hotmail|live)\./.test(d)?"https://outlook.live.com/mail/":/^yahoo\./.test(d)?"https://mail.yahoo.com/":"";
  const icone=h("div",{className:"succes-icone"});icone.innerHTML='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m5 12 5 5 9-10"/></svg>';
  const titre=h("h1",{textContent:"Inscription enregistrée !",tabIndex:-1});
  const carte=h("div",{className:"succes"},icone,titre,h("p",{},"Consulte ta boîte mail pour confirmer ton inscription. Nous avons écrit à ",h("b",{textContent:adresse}),"."),
   ...(boite?[h("a",{className:"succes-bouton",href:boite,target:"_blank",rel:"noopener",textContent:"Ouvrir ma boîte mail"})]:[h("p",{textContent:"Ouvre ton application de messagerie."})]),
   h("small",{textContent:"Rien reçu ? Regarde dans les spams. Tu es peut-être déjà inscrit : touche « Me connecter », puis « Mot de passe oublié »."}),
   h("button",{type:"button",className:"clair",textContent:"Me connecter",onclick:()=>montrer("entrer")}));
  zone.querySelector(".acces-saisie").replaceChildren(carte);titre.focus({preventScroll:true});carte.scrollIntoView({block:"center"})};
 const montrer=mode=>{msg.textContent="";const f=h("form"),prenom=champ("text","Ton prénom",{maxLength:40}),mail=champ("email","Adresse e-mail"),mdp=champ("password",mode==="nouveau"?"Nouveau mot de passe (8 caractères)":"Mot de passe",{minLength:8});
  const conf=champ("password","Confirme le mot de passe",{minLength:8}),lettre=h("input",{type:"checkbox"}),accord=h("input",{type:"checkbox",required:true});
  const T={inscrire:"Créer mon compte",entrer:"Me connecter",oubli:"Recevoir le lien",nouveau:"Changer le mot de passe"};
  f.append(...(mode==="inscrire"?[habiller(prenom),habiller(mail),habiller(mdp),habiller(conf),h("label",{},accord," J’ai lu la page Confidentialité. Si j’ai moins de 18 ans, un parent est d’accord."),h("label",{},lettre," Recevoir les nouveaux articles par e-mail")]:mode==="entrer"?[habiller(mail),habiller(mdp)]:mode==="oubli"?[habiller(mail)]:[habiller(mdp),habiller(conf)]),h("button",{textContent:T[mode]}));
  f.onsubmit=async e=>{e.preventDefault();if(conf.isConnected&&conf.value!==mdp.value){msg.textContent="Les deux mots de passe ne sont pas identiques.";conf.focus();return}msg.textContent="Envoi…";try{
    if(mode==="inscrire"){if(!OUVERT){msg.textContent="Les inscriptions ouvrent bientôt.";return}
      const d=await auth("signup"+retour,{email:mail.value.trim(),password:mdp.value,data:{prenom:prenom.value.trim()}});
      if(lettre.checked)brut(SB+"/rest/v1/abonnes",{method:"POST",headers:{apikey:CLE,"Content-Type":"application/json"},body:JSON.stringify({email:mail.value.trim().toLowerCase()})});
      if(d.access_token){poser(d);location.href="profil.html"}else confirmer(mail.value.trim())}
    else if(mode==="entrer"){poser(await auth("token?grant_type=password",{email:mail.value.trim(),password:mdp.value}));location.href="profil.html"}
    else if(mode==="oubli"){await auth("recover"+retour,{email:mail.value.trim()});msg.textContent="Si ce compte existe, un lien vient d’être envoyé."}
    else{const j=jetonRecup.get("access_token");await auth("user",{password:mdp.value},j,"PUT");history.replaceState(null,"",location.pathname);montrer("entrer");msg.textContent="Mot de passe changé. Connecte-toi."}
  }catch{msg.textContent="Cela n’a pas marché. Vérifie tes informations et ta connexion."}};
  const lien=(m,t)=>h("button",{type:"button",className:"clair",textContent:t,onclick:()=>montrer(m)});
  if(mode==="entrer")f.lastChild.before(h("button",{type:"button",className:"texte-lien",textContent:"Mot de passe oublié ?",onclick:()=>montrer("oubli")}));
  const ins=mode==="inscrire",accueil=h("div",{className:"acces-accueil"},h("strong",{},"Bienvenue sur",h("br"),"ÉCRIVAIN-MPOUCK"),h("p",{textContent:"École, société, littérature : retrouve tes lectures et suis ta progression dans les cours."}),h("i"),h("i"));
  zone.classList.add("cpt-acces");
  zone.replaceChildren(h("div",{className:"acces"},accueil,h("div",{className:"acces-saisie"},h("h1",{textContent:ins?"Inscription":mode==="entrer"?"Connexion":"Mot de passe"}),f,msg,h("div",{className:"acces-autre"},ins?lien("entrer","J’ai déjà un compte"):lien("inscrire","Créer un compte")))))};
 const retourMail=jetonRecup.get("type");
 montrer(retourMail==="recovery"?"nouveau":retourMail==="signup"?"entrer":"inscrire");
 if(retourMail==="signup"){history.replaceState(null,"",location.pathname);msg.textContent="Compte confirmé. Connecte-toi."}
}else(async()=>{
 const u=await session();if(!u){location.replace("inscription.html");return}
 let liste=[],moi={};try{[liste,[moi={}]]=await Promise.all([api("activites?select=type,url,titre,note,maj&order=maj.desc&limit=500"),api("comptes?select=prenom,photo,creee")])}catch{msg.textContent="Historique indisponible pour le moment."}
 const prenom=moi.prenom||u.prenom||"Lecteur",de=t=>liste.filter(a=>a.type===t),cours=a=>a.url.startsWith("lecon/");
 const enregistrer=v=>api("comptes?on_conflict=id",{method:"POST",headers:{Prefer:"resolution=merge-duplicates"},body:JSON.stringify({id:u.id,prenom,...v})});
 const rond=h("div",{className:"cpt-gros",textContent:moi.photo?"":prenom[0].toUpperCase()});if(moi.photo)rond.style.backgroundImage=`url("${moi.photo}")`;
 const photo=h("input",{type:"file",accept:"image/*",ariaLabel:"Changer ma photo",onchange:async()=>{try{const i=await createImageBitmap(photo.files[0]),c=h("canvas",{width:128,height:128}),m=Math.min(i.width,i.height);c.getContext("2d").drawImage(i,(i.width-m)/2,(i.height-m)/2,m,m,0,0,128,128);await enregistrer({photo:c.toDataURL("image/jpeg",.8)});location.reload()}catch{msg.textContent="Photo refusée."}}});
 const bloc=(t,l)=>h("section",{},h("h2",{textContent:t+" ("+l.length+")"}),l.length?h("ul",{},...l.map(a=>h("li",{},h("a",{href:"../"+a.url,textContent:a.titre}),h("small",{textContent:" · "+new Date(a.maj).toLocaleDateString("fr-FR")+(a.note?" · « "+a.note+" »":"")})))):h("p",{textContent:"Rien pour le moment."}));
 const cours_suivis=l=>h("section",{},h("h2",{textContent:"Mes cours ("+l.length+")"}),l.length?h("ul",{className:"cpt-cours"},...l.map(a=>{const n=Math.min(100,Number(a.note)||0),fini=n>=98;
  return h("li",{},h("a",{href:"../"+a.url+(fini||!n?"":"?reprise="+n),textContent:a.titre}),h("progress",{max:100,value:n,ariaLabel:"Avancement"}),h("small",{textContent:fini?"Cours lu en entier · 100 %":n+" % lu · touche le titre pour continuer"}))})):h("p",{textContent:"Rien pour le moment."}));
 const consultes=de("consulte"),lus=de("lu"),aimes=de("aime"),com=de("commente"),der=consultes[0];
 const chiffre=(n,t)=>h("div",{},h("b",{textContent:n}),t);
 const appareil=h("span");appareil.innerHTML='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 8h3l2-3h6l2 3h3v11H4z"/><circle cx="12" cy="13" r="3.5"/></svg>';
 zone.replaceChildren(h("div",{className:"cpt-tete"},h("label",{className:"cpt-photo",title:"Changer ma photo"},rond,appareil,photo),h("div",{},h("h1",{textContent:"Bonjour "+prenom}),h("small",{textContent:u.email}))),
  h("div",{className:"cpt-chiffres"},chiffre(consultes.filter(cours).length,"leçons consultées"),chiffre(lus.filter(a=>!cours(a)).length,"articles lus"),chiffre(aimes.length,"j’aime"),chiffre(com.length,"commentaires")),
  ...(der?[h("section",{},h("h2",{textContent:"Reprendre"}),h("a",{href:"../"+der.url+(cours(der)&&Number(der.note)>0&&Number(der.note)<98?"?reprise="+Number(der.note):""),textContent:der.titre}))]:[]),
  cours_suivis(consultes.filter(cours)),bloc("Mes articles",consultes.filter(a=>!cours(a))),bloc("J’ai aimé",aimes),bloc("Mes commentaires",com),
  h("div",{className:"cpt-actions"},h("button",{textContent:"Me déconnecter",onclick:async()=>{await auth("logout?scope=local",null,u.jeton).catch(()=>{});garder(null);location.href="../"}}),
   h("button",{className:"clair",textContent:"Supprimer mon compte",onclick:async e=>{const b=e.target;if(b.textContent!=="Confirmer la suppression"){b.textContent="Confirmer la suppression";return}try{await api("rpc/supprimer_mon_compte",{method:"POST",body:"{}"});garder(null);location.href="../"}catch{msg.textContent="Suppression impossible."}}})),msg)})();
})();
