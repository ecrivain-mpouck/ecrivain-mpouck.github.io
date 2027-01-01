/* Page de résultats : cherche dans le titre, le résumé et le texte complet des articles */
(()=>{
const champ=document.querySelector("#search"),compte=document.querySelector("#rcompte"),zone=document.querySelector("#rliste");
const net=t=>t.normalize("NFD").replace(/[\u0300-\u036f]/g,"").toLowerCase().replace(/[’']/g," ");
const mots=t=>net(t).split(/[^a-z0-9]+/).filter(Boolean);
const liste=articles.map(a=>({titre:a[0],resume:a[1],plus:a.slice(2).join(" "),fiche:window.DEMO?.[a[0]]})).filter(a=>a.fiche).concat((window.COURS||[]).map(c=>({titre:c[0],resume:c[1],plus:c[2],fiche:{cat:"Cours de français",url:c[3],img:"/img/logo-stylo.webp"}})));
/* texte complet, sans les sources ni les commentaires ; si la lecture échoue, le résumé suffit */
const textes=Promise.all(liste.map(async a=>{
  try{const r=await fetch("../"+a.fiche.url);if(!r.ok)return;
    const d=new DOMParser().parseFromString((await r.text()).replace(/<!--ref:[\s\S]*?<!--\/ref:[^>]*-->/g,""),"text/html");
    a.texte=[...d.querySelectorAll(".art h2, .art h3, .art p, .art li, .cp section h2, .cp section p, .cp section li")].filter(x=>!x.closest(".art-box, .art-side")).map(x=>x.textContent).join(" ");
  }catch{}
}));
let tour=0;
async function chercher(){
  const moi=++tour,q=mots(champ.value);
  zone.replaceChildren();
  if(!q.length){compte.textContent="Saisissez un mot, puis touchez « Rechercher ».";return}
  compte.textContent="Recherche…";await textes;if(moi!==tour)return;
  const res=liste.map(a=>{
    const champs=[[a.titre,10],[a.resume+" "+a.plus+" "+a.fiche.cat,4],[a.texte||"",1]].map(([t,p])=>[mots(t),p]);
    let score=0;
    for(const m of q){const c=champs.find(([l])=>l.some(x=>x.startsWith(m)));if(!c)return null;score+=c[1]}
    return{a,score};
  }).filter(Boolean).sort((x,y)=>y.score-x.score);
  compte.textContent=res.length?res.length+" résultat"+(res.length>1?"s":"")+" pour « "+champ.value.trim()+" »":"Aucun résultat pour « "+champ.value.trim()+" ». Essayez un autre mot.";
  res.forEach(({a})=>{
    const lien=document.createElement("a"),img=document.createElement("img"),bloc=document.createElement("span");
    lien.href="../"+a.fiche.url;img.src=".."+a.fiche.img;img.alt="";img.loading="lazy";
    [["small",a.fiche.cat],["b",a.titre],["span",a.resume]].forEach(([t,v])=>{const e=document.createElement(t);e.textContent=v;bloc.append(e)});
    lien.append(img,bloc);zone.append(lien);
  });
}
champ.value=new URLSearchParams(location.search).get("q")||"";
document.querySelector("#rform").onsubmit=e=>{e.preventDefault();champ.blur();history.replaceState(null,"","?q="+encodeURIComponent(champ.value.trim()));chercher()};
chercher();
})();
