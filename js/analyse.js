/* Onglet « Analyse » : Trafic, Tendances, Abonnés et fiche de chaque article */
(()=>{
const TZ="Africa/Brazzaville",JOURS=["lundi","mardi","mercredi","jeudi","vendredi","samedi","dimanche"];
const zone=$("#a-corps"),msg=$("#a-msg");
const iso=x=>x.toISOString().slice(0,10);
const jour=s=>new Date(s+"T12:00:00Z");
const aujourdhui=()=>jour(new Date().toLocaleDateString("sv-SE",{timeZone:TZ}));
const plus=(x,n)=>{const y=new Date(x);y.setUTCDate(y.getUTCDate()+n);return y};
const fmt=(s,o={day:"numeric",month:"short",year:"numeric"})=>s?jour(s).toLocaleDateString("fr-FR",{...o,timeZone:"UTC"}).replace("avr.","avril").replace("juil.","juillet"):"–";
const fiches=()=>Object.entries(window.DEMO||{}).map(([titre,f])=>({titre,cat:f.cat,url:f.url,page:f.url.split("/").pop()}));
const titre=p=>fiches().find(f=>f.page===p)?.titre||nomPage(p);
const somme=l=>l.reduce((s,x)=>s+x.n,0);
let onglet="trafic",article=null,D=null,limites={},fenetre=0,numero=0;

/* ---------- briques ---------- */
const boite=(t,...enfants)=>{const s=el("section");t&&s.append(el("h2",t));s.append(...enfants);return s};
const vide=()=>el("p","Aucune donnée pour le moment.","vide");
const bouton=(t,action,cls="")=>{const b=el("button",t,cls);b.type="button";b.onclick=action;return b};
function ecart(a,b){
  if(!b)return el("em",a?"Nouveau":"0 %",a?"up":"");
  const d=a-b,p=Math.round(d/b*1000)/10;
  return el("em",(d>0?"+":"")+nombre(d)+" ("+(d>0?"+":"")+nombre(p)+" %)",d>0?"up":d<0?"down":"");
}
const chiffres=liste=>{const g=el("div","","a-chiffres");liste.forEach(([nom,val,avant])=>{const c=el("div");c.append(el("span",nom),el("b",typeof val==="number"?nombre(val):val));avant!==undefined&&c.append(ecart(val,avant));g.append(c)});return g};
/* liste avec barre de proportion, « Tout afficher » et clic facultatif */
function liste(t,entete,lignes){
  if(!lignes.length)return boite(t,vide());
  const s=boite(t),z=el("div"),max=Math.max(1,...lignes.map(l=>l.n));
  const tete=el("div","","a-tete");tete.append(el("span",entete[0]),el("span",entete[1]));
  const dessiner=()=>z.replaceChildren(...lignes.slice(0,limites[t]||5).map(l=>{
    const r=el(l.action?"button":"div","","a-ligne");l.action&&(r.type="button",r.onclick=l.action);
    r.style.setProperty("--part",l.n/max*100+"%");
    const b=el("b",nombre(l.n));l.avant!==undefined&&b.append(ecart(l.n,l.avant));
    r.append(el("span",l.nom+(l.action?" ›":"")),b);return r}));
  s.append(tete,z);dessiner();
  if(lignes.length>5){const v=bouton("Tout afficher ›",()=>{limites[t]=limites[t]?0:999;v.textContent=limites[t]?"Réduire":"Tout afficher ›";dessiner()},"a-voir");limites[t]&&(v.textContent="Réduire");s.append(v)}
  return s;
}
/* histogramme : toucher une barre affiche ses valeurs */
function barres(points){
  const z=el("div"),g=el("div","","a-barres"),info=el("p","Touchez une barre pour voir le détail.","a-info");
  const max=Math.max(1,...points.map(p=>p.v));
  points.forEach(p=>{const b=bouton("",()=>{info.textContent=p.texte;[...g.children].forEach(x=>x.classList.toggle("actif",x===b))});
    b.setAttribute("aria-label",p.texte);if(p.v){const n=el("span",nombre(p.v));n.style.bottom=p.v/max*100+"%";b.append(n)}const i=el("i");i.style.height=p.v/max*100+"%";b.append(i);
    if(p.u!==undefined){const u=el("u");u.style.height=p.u/max*100+"%";b.append(u)}g.append(b)});
  const axe=el("div","","a-axe");axe.append(el("span",points[0]?.nom),el("span",points[points.length-1]?.nom));
  z.append(el("small","Maximum : "+nombre(max)),g,axe,info);
  /* longue période : on fait défiler jusqu'à la dernière barre non vide */
  requestAnimationFrame(()=>{const d=g.children[points.map(p=>p.v>0).lastIndexOf(true)];d&&(g.scrollLeft=d.offsetLeft+d.offsetWidth-g.clientWidth)});
  return z;
}

/* ---------- période ---------- */
function regler(){
  const t=aujourdhui(),p=$("#a-per").value;let a=t;
  if(p==="perso")return;
  if(p[0]==="h"){$("#a-debut").value=$("#a-fin").value=iso(t);return}
  if(p==="semaine")a=plus(t,-((t.getUTCDay()+6)%7));
  else if(p==="mois")a=jour(iso(t).slice(0,8)+"01");
  else if(p==="annee")a=jour(iso(t).slice(0,5)+"01-01");
  else a=plus(t,1-Number(p));
  $("#a-debut").value=iso(a);$("#a-fin").value=iso(t);
}
function decaler(sens){
  const a=jour($("#a-debut").value),b=jour($("#a-fin").value),n=Math.round((b-a)/864e5)+1;
  if(sens>0&&b>=aujourdhui())return;
  $("#a-per").value="perso";$("#a-debut").value=iso(plus(a,sens*n));$("#a-fin").value=iso(plus(b,sens*n));charger();
}
/* tous les points de la période, y compris ceux à zéro */
function points(){
  const a=$("#a-debut").value,b=$("#a-fin").value,val=Object.fromEntries(D.serie.map(x=>[x.k,x])),cles=[];
  if(D.grain==="tranche")return D.serie.map(x=>({nom:x.k,v:x.vues,u:x.visiteurs,texte:"À partir de "+x.k+" : "+x.vues+" vue(s), "+x.visiteurs+" visiteur(s)"}));
  if(D.grain==="heure")for(let h=0;h<24;h++)cles.push([String(h).padStart(2,"0"),h+" h"]);
  else if(D.grain==="jour")for(let x=jour(a);x<=jour(b);x=plus(x,1))cles.push([iso(x),fmt(iso(x),{day:"numeric",month:"short"})]);
  else for(let x=jour(a.slice(0,8)+"01");x<=jour(b);x.setUTCMonth(x.getUTCMonth()+1))cles.push([iso(x).slice(0,7),fmt(iso(x),{month:"short",year:"2-digit"})]);
  return cles.map(([k,nom])=>{const v=val[k]||{vues:0,visiteurs:0};return{nom,v:v.vues,u:v.visiteurs,texte:nom+" : "+v.vues+" vue(s), "+v.visiteurs+" visiteur(s)"}});
}

/* ---------- vues ---------- */
function trafic(){
  const g=boite("Visites",chiffres([["Vues",D.periode.vues,D.avant.vues],["Visiteurs",D.periode.visiteurs,D.avant.visiteurs]]),
    el("small","Comparaison avec la période précédente de même durée. Vert : vues. Orange : visiteurs."),barres(points()));
  const drapeau=c=>(c?.length===2&&/^[A-Z]+$/.test(c)?String.fromCodePoint(...[...c].map(l=>127397+l.charCodeAt()))+" ":"");
  const regions=new Intl.DisplayNames(["fr"],{type:"region"}),pays=c=>{try{return c?regions.of(c):"Inconnu"}catch{return c}};
  return[g,
    liste("Articles et pages",["Titre","Vues"],D.pages.filter(p=>p.vues).map(p=>({nom:titre(p.page),n:p.vues,avant:p.avant,action:()=>ouvrir(p.page)}))),
    liste("Référents",["Provenance","Vues"],D.referents.map(x=>({nom:x.nom==="direct"?"Accès direct":x.nom,n:x.n}))),
    ...(article||!D.recherches?[]:[liste("Recherches sur le site",["Terme","Recherches"],D.recherches)]),
    liste("Pays",["Emplacement","Vues"],D.pays.map(x=>({nom:drapeau(x.nom)+pays(x.nom),n:x.n}))),
    liste("Clics",["Bouton ou lien","Clics"],D.clics.map(x=>({nom:x.nom,n:x.n})))];
}
function record(){return D.jours.reduce((m,x)=>x.n>(m?.n||0)?x:m,null)}
function populaire(){
  const sem=Array(7).fill(0);D.jours.forEach(x=>sem[(jour(x.j).getUTCDay()+6)%7]+=x.n);
  const j=sem.indexOf(Math.max(...sem)),h=D.heures.reduce((m,x)=>x.n>(m?.n||0)?x:m,null),part=n=>Math.round(n/D.total.vues*100)+" % des vues";
  return D.total.vues?chiffres([["Meilleur jour · "+part(sem[j]),JOURS[j]],["Meilleure heure"+(h?" · "+part(h.n):""),h?h.h+" h":"–"]]):vide();
}
/* grille des mois et années (total ou moyenne par jour) */
function calendrier(t,moyenne){
  if(!D.jours.length)return boite(t,vide());
  const m={};D.jours.forEach(x=>m[x.j.slice(0,7)]=(m[x.j.slice(0,7)]||0)+x.n);
  const fin=aujourdhui(),debut=D.jours[0].j;
  const val=k=>{if(!moyenne)return m[k];const[y,mm]=k.split("-").map(Number);
    const dernier=k===iso(fin).slice(0,7)?fin.getUTCDate():new Date(Date.UTC(y,mm,0)).getUTCDate(),premier=k===debut.slice(0,7)?Number(debut.slice(8)):1;
    return Math.round(m[k]/Math.max(1,dernier-premier+1)*10)/10};
  const max=Math.max(1,...Object.keys(m).map(val)),s=boite(t);
  for(let y=fin.getUTCFullYear();y>=Number(debut.slice(0,4));y--){
    const g=el("div","","a-grille mois");
    for(let i=1;i<=12;i++){const k=y+"-"+String(i).padStart(2,"0"),c=el("div");c.append(el("small",fmt(k+"-01",{month:"short"})),case_(m[k]?val(k):0,max));g.append(c)}
    s.append(el("h3",String(y)),g)}
  const n=somme(D.jours),jours=Math.round((fin-jour(debut))/864e5)+1;
  s.append(el("p",moyenne?"Moyenne : "+nombre(Math.round(n/jours*10)/10)+" vue(s) par jour":"Total : "+nombre(n),"a-total"));return s;
}
const case_=(n,max)=>{const c=el("b",n?nombre(n):"","a-case");n&&(c.style.background="rgba(18,125,115,"+(.18+.82*n/max)+")",n/max>.45&&(c.style.color="#fff"));return c};
function semaines(){
  const t=aujourdhui(),lundi=plus(t,-((t.getUTCDay()+6)%7)),val=Object.fromEntries(D.jours.map(x=>[x.j,x.n]));
  const dates=[...Array(6)].map((_,s)=>[...Array(7)].map((_,i)=>iso(plus(lundi,i-7*s))));
  const max=Math.max(1,...dates.flat().map(j=>val[j]||0)),g=el("div","","a-grille sem");
  g.append(el("span"),..."LMMJVSD".split("").map(x=>el("small",x)));
  dates.forEach(l=>{g.append(el("small",fmt(l[0],{day:"numeric",month:"short"})));l.forEach(j=>{const c=case_(val[j]||0,max);c.title=fmt(j)+" : "+(val[j]||0);g.append(c)})});
  return boite("Dernières semaines",g,el("p","Total : "+nombre(dates.flat().reduce((s,j)=>s+(val[j]||0),0)),"a-total"));
}
function tendances(){
  const an=String(aujourdhui().getUTCFullYear()),r=record();
  const cats={};D.pages.forEach(p=>{const c=fiches().find(f=>f.page===p.page)?.cat;c&&p.vues&&(cats[c]=(cats[c]||0)+p.vues)});
  const mots=el("p","Lecture des articles…","vide"),retro=boite("Rétrospective "+an,mots),dernier=boite("Dernier article",el("p","Chargement…","vide"));
  lireArticles().then(l=>{
    const ans=l.filter(a=>a.date?.startsWith(an));
    mots.replaceWith(chiffres([["Articles publiés",ans.length],["Mots",ans.reduce((s,a)=>s+a.mots,0)],["Vues",somme(D.jours.filter(x=>x.j.startsWith(an)))]]));
    const d=[...l].sort((a,b)=>(b.date||"").localeCompare(a.date||""))[0];if(!d)return;
    const p=D.pages.find(x=>x.page===d.page),n=D.notes.find(x=>x.article===d.titre),c=D.commentaires.find(x=>x.article===d.titre);
    dernier.replaceChildren(el("h2","Dernier article"),bouton(d.titre+" ›",()=>ouvrir(d.page),"a-lien"),el("small",fmt(d.date)),chiffres([["Vues",p?.total||0],["Note",n?n.moyenne+"/5":"–"],["Commentaires",c?.n||0]]));
    total.querySelector("[data-mots]").textContent="Mots publiés : environ "+nombre(l.reduce((s,a)=>s+a.mots,0));
  });
  const total=boite("Statistiques depuis le début",chiffres([["Vues",D.total.vues],["Visiteurs",D.total.visiteurs],["Articles",fiches().length],["Commentaires",somme(D.commentaires)],["Notes",somme(D.notes)]]),el("small","Première visite enregistrée : "+fmt(D.total.depuis)));
  const m=el("p");m.dataset.mots=1;total.append(m);
  return[retro,total,dernier,
    boite("Jour record",r?chiffres([[fmt(r.j),r.n]]):vide()),
    boite("Jour et heure les plus populaires",populaire()),
    calendrier("Mois et années"),calendrier("Vues par jour en moyenne",true),
    liste("Catégories (période choisie)",["Catégorie","Vues"],Object.entries(cats).map(([nom,n])=>({nom,n})).sort((a,b)=>b.n-a.n))];
}
function abonnes(){
  const tot=somme(D.abonnes),a=$("#a-debut").value,b=$("#a-fin").value,mois={};
  D.abonnes.forEach(x=>mois[x.j.slice(0,7)]=(mois[x.j.slice(0,7)]||0)+x.n);
  let cumul=0;const l=Object.keys(mois).sort().map(k=>{cumul+=mois[k];return{nom:fmt(k+"-01",{month:"long",year:"numeric"}),v:cumul,n:mois[k],texte:fmt(k+"-01",{month:"long",year:"numeric"})+" : +"+mois[k]+", "+cumul+" au total"}});
  return[boite("Abonnés",chiffres([["Total",tot],["Nouveaux sur la période",somme(D.abonnes.filter(x=>x.j>=a&&x.j<=b))]])),
    boite("Croissance",l.length?barres(l):vide()),
    liste("Nouveaux par mois",["Mois","Nouveaux"],l.map(x=>({nom:x.nom,n:x.n})).reverse())];
}

/* ---------- fiche d'un article ---------- */
function quatorze(){
  const s=boite(""),val=Object.fromEntries(D.jours.map(x=>[x.j,x.n])),fin=plus(aujourdhui(),-14*fenetre);
  const l=[...Array(14)].map((_,i)=>{const j=iso(plus(fin,i-13));return{nom:fmt(j,{day:"numeric",month:"short"}),v:val[j]||0,texte:fmt(j)+" : "+(val[j]||0)+" vue(s)"}});
  const nav=el("div","","a-nav"),aller=n=>{fenetre=Math.max(0,fenetre+n);s.replaceWith(quatorze())};
  const av=bouton("‹",()=>aller(1)),ap=bouton("›",()=>aller(-1));ap.disabled=!fenetre;av.setAttribute("aria-label","14 jours précédents");ap.setAttribute("aria-label","14 jours suivants");
  nav.append(el("h2",fmt(iso(fin))),av,ap);
  s.append(nav,chiffres([["Vues ce jour, comparé à la veille",l[13].v,l[12].v],["Vues sur 14 jours",l.reduce((t,x)=>t+x.v,0)]]),barres(l));return s;
}
function fiche(){
  const t=titre(article),f=fiches().find(x=>x.page===article),n=D.notes.find(x=>x.article===t),c=D.commentaires.find(x=>x.article===t);
  const date=el("small",""),tete=boite("",el("h2",t),date,chiffres([["Vues",D.total.vues],["Visiteurs",D.total.visiteurs],["Note",n?n.moyenne+"/5 ("+n.n+")":"–"],["Commentaires",c?.n||0]]));
  if(f){const a=el("a","Voir l’article ↗");a.href=f.url.replace(/^\//,"");a.target="_blank";a.rel="noopener";tete.append(a);
    lireArticles().then(l=>{const x=l.find(y=>y.page===article);x&&(date.textContent="Publié le "+fmt(x.date)+" · environ "+nombre(x.mots)+" mots")})}
  const reste=trafic().filter((_,i)=>i>1);
  return[bouton("‹ Retour aux statistiques",()=>ouvrir(null),"a-retour"),tete,quatorze(),semaines(),calendrier("Mois et années"),calendrier("Vues par jour en moyenne",true),boite("Jour et heure les plus populaires",populaire()),el("p","Les rubriques suivantes portent sur la période choisie en haut.","vide"),...reste];
}

/* date de publication et nombre de mots, lus dans les pages */
let cache=null;
function lireArticles(){
  return cache||=Promise.all(fiches().map(async f=>{try{const r=await fetch(f.url.replace(/^\//,""));if(!r.ok)return null;
    const h=new DOMParser().parseFromString(await r.text(),"text/html");
    let date="";h.querySelectorAll('script[type="application/ld+json"]').forEach(s=>date||=s.textContent.match(/"datePublished"\s*:\s*"(\d{4}-\d\d-\d\d)/)?.[1]||"");
    const z=h.querySelector("article")||h.querySelector("main")||h.body;z.querySelectorAll("script,style,aside,form,#commentaires,#newsletter").forEach(e=>e.remove());
    return{...f,date,mots:z.textContent.trim().split(/\s+/).length}}catch{return null}})).then(l=>l.filter(Boolean));
}

/* ---------- chargement ---------- */
/* les blocs du bas comptent en jours jusqu’à aujourd’hui (365 au plus) */
function suivrePeriode(){
  const n=Math.min(365,Math.max(1,Math.round((aujourdhui()-jour($("#a-debut").value))/864e5)+1));
  $("#dash-note").textContent="Les blocs suivants couvrent "+(n>1?"les "+n+" derniers jours.":"la journée en cours ou les dernières 24 heures.");
  if(Number($("#days").value)!==n){$("#days").value=n;load()}
}
function afficher(){
  if(!D)return;
  zone.replaceChildren(...(article?fiche():({trafic,tendances,abonnes})[onglet]()));
  $("#a-onglets").hidden=!!article;
  $("#dash-haut").hidden=$("#dash-bas").hidden=!!article||onglet!=="trafic";
}
async function charger(){
  const moi=++numero;msg.textContent="Chargement…";
  suivrePeriode();
  const h=$("#a-per").value[0]==="h"?Number($("#a-per").value.slice(1)):0;
  try{const r=h?await rpc("admin_analyse_heures",{p_heures:h,p_page:article}):await rpc("admin_analyse_detail",{p_debut:$("#a-debut").value,p_fin:$("#a-fin").value,p_page:article});
    if(!h)r.recherches=article?null:await rpc("admin_recherches",{p_debut:$("#a-debut").value,p_fin:$("#a-fin").value}).catch(()=>null);
    if(moi!==numero)return;D=r}
  catch(e){if(moi!==numero)return;D=null;zone.replaceChildren();msg.textContent="Impossible de charger. Avez-vous exécuté Base/"+(h?"17a-heures-partie1 puis 17b-heures-partie2":"14-statistiques-detaillees")+".sql ? ("+e.message+")";return}
  msg.textContent="";afficher();
}
async function ouvrir(page){article=page;fenetre=0;limites={};zone.replaceChildren();await charger();$("#v-ana").scrollIntoView()}

regler();
document.addEventListener("admin-pret",charger,{once:true});
$("#reload").addEventListener("click",charger);
$("#a-per").onchange=()=>{regler();charger()};
["#a-debut","#a-fin"].forEach(i=>$(i).onchange=()=>{$("#a-per").value="perso";const a=$("#a-debut"),b=$("#a-fin");if(a.value&&b.value){a.value>b.value&&([a.value,b.value]=[b.value,a.value]);charger()}});
$("#a-prec").onclick=()=>decaler(-1);$("#a-suiv").onclick=()=>decaler(1);
document.querySelectorAll("#a-onglets button").forEach(b=>b.onclick=()=>{onglet=b.dataset.o;limites={};document.querySelectorAll("#a-onglets button").forEach(x=>x.setAttribute("aria-current",x===b));afficher()});
})();
