// Apprenants (cours lu jusqu'au bout, une fois par appareil) et commentaires de chaque cours.
(()=>{
const lecon=document.querySelector("#avis-cours");
if(lecon){const cle=lecon.dataset.cours;let envoi=false;
 const compter=async()=>{try{if(envoi||+localStorage.getItem("cours:ponctuation")<100||localStorage.getItem("etudie:"+cle))return;
  envoi=true;const r=await sb("vues",{article:cle});if(r.ok)localStorage.setItem("etudie:"+cle,"1")}catch{}envoi=false};
 try{if(!sessionStorage.getItem("vu:"+cle))sb("vues",{article:"Vue : "+cle}).then(r=>{r.ok&&sessionStorage.setItem("vu:"+cle,"1")}).catch(()=>{})}catch{}
 const aime="J’aime : "+cle,btn=lecon.querySelector(".ac-aime"),nb=btn.querySelector("b");
 try{nb.textContent=localStorage.getItem("nb:"+aime)||0}catch{}
 const nombre=()=>sb("rpc/nombre_notes",{p_article:aime}).then(r=>r.ok?r.json():Promise.reject()).then(t=>{nb.textContent=t;localStorage.setItem("nb:"+aime,t)}).catch(()=>{});
 try{btn.setAttribute("aria-pressed",!!localStorage.getItem(aime))}catch{}
 btn.onclick=async()=>{try{if(localStorage.getItem(aime))return;let v=localStorage.getItem("visiteur");
   if(!v){v=crypto.randomUUID();localStorage.setItem("visiteur",v)}
   btn.disabled=true;const r=await sb("rpc/noter",{p_article:aime,p_visiteur:v,p_note:5});
   if(r.ok){localStorage.setItem(aime,"1");btn.setAttribute("aria-pressed","true");await nombre()}}catch{}btn.disabled=false};
 nombre();
 // mêmes chiffres en haut du cours
 const info=(k,v)=>{const e=document.querySelector('[data-info="'+k+'"]');if(e)e.textContent=v};
 onStats(t=>{info("vues",t["Vue : "+cle]?.vues||0);info("appr",t[cle]?.vues||0)});
 const recopier=()=>{info("aime",nb.textContent);info("com",lecon.querySelector(".ac-nb").textContent)};
 new MutationObserver(recopier).observe(lecon,{subtree:true,childList:true,characterData:true});recopier();
 addEventListener("scroll",()=>setTimeout(compter),{passive:true});addEventListener("online",compter);compter();return}
const zones=[...document.querySelectorAll(".edu-compte")];
onStats(s=>zones.forEach(z=>{const c=z.dataset.cours,d=s[c]||{},n=z.querySelectorAll("b");
 n[0].textContent=s["Vue : "+c]?.vues||0;n[2].textContent=d.vues||0;n[3].textContent=d.commentaires||0}));
const total=()=>zones.forEach(z=>{const k="nb:J’aime : "+z.dataset.cours,n=z.querySelectorAll("b")[1];
 sb("rpc/nombre_notes",{p_article:"J’aime : "+z.dataset.cours}).then(r=>r.ok?r.json():Promise.reject()).then(t=>{n.textContent=t;localStorage.setItem(k,t)}).catch(()=>{})});
zones.forEach(z=>{try{z.querySelectorAll("b")[1].textContent=localStorage.getItem("nb:J’aime : "+z.dataset.cours)||0}catch{}});
// les commentaires sont téléchargés d'avance, avant l'ouverture du cours
zones.forEach(z=>{if(!z.querySelector("a"))return;const c=z.dataset.cours;
 sb("commentaires?select=nom,texte,cree&order=cree.desc&article=eq."+encodeURIComponent(c)).then(r=>r.ok?r.json():Promise.reject()).then(t=>localStorage.setItem("com:"+c,JSON.stringify(t))).catch(()=>{})});
total();refreshers.push(total);
})();
