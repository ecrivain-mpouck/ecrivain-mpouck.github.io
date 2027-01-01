/* Onglet « Audit » : contrôle les pages en ligne, directement dans le navigateur (mêmes points que outils/audit.py) */
(()=>{
const bouton=document.querySelector("#au-lancer"),etat=document.querySelector("#au-msg"),zone=document.querySelector("#au-resultat");
const PAGES=["index.html","404.html","pages/blog.html","pages/education.html","lecon/cours-ponctuation.html","pages/a-propos.html","pages/contact.html","pages/avis.html","pages/recherche.html","pages/conditions.html","pages/confidentialite.html","pages/desabonnement.html","pages/inscription.html","pages/profil.html"];
const racine=new URL("./",location.href),tetes=new Map();
const tete=u=>tetes.get(u)||tetes.set(u,fetch(u,{method:"HEAD",cache:"no-store"})).get(u);
const creer=(n,t="")=>{const e=document.createElement(n);e.textContent=t;return e};

async function controler(page,images){
  const adresse=new URL(page,racine),r=await fetch(adresse,{cache:"no-store"});
  /* GitHub renvoie 404.html avec son propre contenu */
  if(!r.ok&&page!=="404.html")return["Page introuvable (erreur "+r.status+")"];
  const d=new DOMParser().parseFromString(await r.text(),"text/html"),p=[];
  const cache=/noindex/.test(d.querySelector('meta[name="robots"]')?.content||"");
  if(!cache){
    const t=(d.querySelector("title")?.textContent||"").length,m=(d.querySelector('meta[name="description"]')?.content||"").length;
    if(t<20||t>65)p.push("Titre de "+t+" caractères (conseillé : 20 à 65)");
    if(m<70||m>165)p.push("Description de "+m+" caractères (conseillé : 70 à 165)");
    const h=d.querySelectorAll("h1").length;if(h!==1)p.push(h+" titres principaux <h1> (il en faut 1)");
    if(!d.querySelector('link[rel="canonical"]'))p.push("Adresse canonique absente");
    if(!d.querySelector('meta[property="og:image"]'))p.push("Image de partage absente");
    if(d.documentElement.lang!=="fr")p.push("Langue « fr » absente");
    if(!d.querySelector('meta[name="viewport"]'))p.push("Réglage d’affichage mobile absent");
    if(!d.querySelector('script[type="application/ld+json"]'))p.push("Données structurées absentes");
  }
  const imgs=[...d.querySelectorAll("img")];
  const sansAlt=imgs.filter(i=>!i.hasAttribute("alt")).length,sansTaille=imgs.filter(i=>!i.hasAttribute("width")).length;
  if(sansAlt)p.push(sansAlt+" image(s) sans description");
  if(sansTaille)p.push(sansTaille+" image(s) sans taille");
  d.querySelectorAll('script[type="application/ld+json"]').forEach(s=>{try{JSON.parse(s.textContent)}catch{p.push("Données structurées illisibles")}});
  const ids=[...d.querySelectorAll("[id]")].map(e=>e.id),doubles=[...new Set(ids.filter((x,i)=>ids.indexOf(x)!==i))];
  if(doubles.length)p.push("Identifiant en double : "+doubles.join(", "));
  /* les menus déroulants « Catégories » et « Pages » utilisent # normalement */
  const vides=[...d.querySelectorAll('a[href="#"]')].filter(a=>!(a.closest("#nav")&&a.querySelector("i")));
  if(vides.length)p.push(vides.length+" lien(s) vide(s) (#) : "+[...new Set(vides.map(a=>a.textContent.trim()||a.getAttribute("aria-label")||"icône"))].join(", "));
  const casses=new Set();
  await Promise.all([...d.querySelectorAll("[href],[src]")].map(async e=>{
    const v=e.getAttribute("href")??e.getAttribute("src");
    if(!v||/^(https?:|mailto:|tel:|data:|#|\/\/|javascript:)/.test(v))return;
    const u=new URL(v,adresse);u.hash="";u.search="";
    try{const x=await tete(u.href);if(!x.ok)casses.add(v);else if(e.tagName==="IMG")images.set(u.pathname,Number(x.headers.get("content-length"))||0)}catch{casses.add(v)}
  }));
  casses.forEach(v=>p.push("Lien cassé : "+v));
  return p;
}

bouton.onclick=async()=>{
  bouton.disabled=true;zone.replaceChildren();tetes.clear();
  const pages=[...new Set([...PAGES,...Object.values(window.DEMO||{}).map(f=>f.url)])],images=new Map(),resultats=[];
  try{
    for(const [i,page] of pages.entries()){
      etat.textContent="Contrôle en cours : "+(i+1)+" / "+pages.length;
      resultats.push([page,await controler(page,images)]);
    }
    const lourdes=[...images].filter(([,n])=>n>200000);
    if(lourdes.length)resultats.push(["Images de plus de 200 Ko",lourdes.map(([u,n])=>u.slice(1)+" : "+Math.round(n/1024)+" Ko")]);
    const mauvais=resultats.filter(x=>x[1].length),bons=resultats.filter(x=>!x[1].length);
    etat.textContent=mauvais.length?"À revoir : "+mauvais.length+" élément(s). "+bons.length+" page(s) sans problème.":"Tout est en ordre : "+bons.length+" pages contrôlées.";
    zone.replaceChildren(...mauvais.map(([page,liste])=>{const a=creer("article"),ul=creer("ul");ul.append(...liste.map(t=>creer("li",t)));a.append(creer("b",page),ul);return a}));
  }catch(e){etat.textContent="Audit interrompu. Vérifiez la connexion, puis recommencez. ("+e.message+")"}
  bouton.disabled=false;
};
})();
