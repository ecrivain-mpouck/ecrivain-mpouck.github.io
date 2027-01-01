/* Exercices interactifs des cours. La page définit window.EXERCICES (voir GUIDE.md).
   Types : choix (boutons), placer (signes entre les mots), ecrire (phrase à recopier). */
(function(){
 var liste=document.querySelector('.exo-liste'),boite=document.querySelector('.atelier');
 if(!liste||!boite||!window.EXERCICES)return;
 var corps=boite.querySelector('.at-corps'),nom=boite.querySelector('.at-titre'),
     couleurs=['#12b5ad','#f26b2e','#1676b6','#c3004a','#e09400','#6a4bc4'],
     cle='exo2:'+location.pathname.split('/').pop().replace('.html','')+':';
 function el(t,c,x){var e=document.createElement(t);if(c)e.className=c;if(x!=null)e.textContent=x;return e}
 function lire(i){try{return localStorage.getItem(cle+i)}catch(e){return null}}
 function noter(i,v){try{if(!(+lire(i)>v))localStorage.setItem(cle+i,v)}catch(e){}}
 function net(t){return t.replace(/"([^"]*)"/g,'« $1 »').replace(/«\s*/g,'« ').replace(/\s*»/g,' »').replace(/['’]/g,'’').replace(/\s*([?!:;])/g,' $1').replace(/\s*([,.])/g,'$1 ').replace(/\s+/g,' ').trim()}

 EXERCICES.forEach(function(ex,i){
  var c=liste.children[i];
  if(!c){c=el('div','exo');c.style.setProperty('--c',couleurs[i%couleurs.length]);
   c.append(el('span','exo-num',i+1),el('h2','',ex.titre),el('p','exo-but',ex.consigne),el('p','exo-score'),el('button','exo-voir','Commencer'));liste.appendChild(c)}
  var s=c.querySelector('.exo-score'),b=c.querySelector('.exo-voir');b.type='button';
  function maj(){var v=lire(i);s.textContent=v===null?ex.questions.length+' questions':'Meilleur score : '+v+' / '+ex.questions.length}
  maj();
  b.setAttribute('aria-label','Commencer : '+ex.titre);
  b.onclick=function(){ouvrir(ex,i,maj,c.style.getPropertyValue('--c'))};
 });

 function ouvrir(ex,i,maj,couleur){
  var k=0,points=0;
  boite.style.setProperty('--c',couleur);nom.textContent=ex.titre;
  function question(){
   var q=ex.questions[k],zone=el('div','at-zone'),avis=el('p','at-avis'),suite=el('button','at-plein',k+1<ex.questions.length?'Question suivante':'Voir mon score');
   suite.type='button';suite.hidden=true;avis.setAttribute('role','status');
   corps.replaceChildren(el('p','at-rang','Question '+(k+1)+' sur '+ex.questions.length),el('p','at-consigne',ex.consigne),zone,avis,suite);
   corps.scrollTop=0;
   function repondre(juste,explication){
    if(juste)points++;
    avis.className='at-avis '+(juste?'juste':'faux');
    avis.textContent=(juste?'Bravo ! ':'Pas tout à fait. ')+explication;
    zone.querySelectorAll('button,textarea').forEach(function(x){x.disabled=true});
    suite.hidden=false;suite.focus();
   }
   function valider(verifie){var v=el('button','at-plein','Vérifier');v.type='button';v.onclick=function(){v.remove();verifie()};zone.appendChild(v)}

   if(ex.type==='choix'){
    zone.appendChild(el('p','at-phrase',q.q));
    var rang=el('div','at-choix');zone.appendChild(rang);
    q.choix.forEach(function(t,n){
     var b=el('button','',t);b.type='button';rang.appendChild(b);
     b.onclick=function(){
      b.classList.add(n===q.bon?'juste':'faux');rang.children[q.bon].classList.add('juste');
      repondre(n===q.bon,q.pourquoi);
     };
    });
   }else if(ex.type==='placer'){
    var phrase=el('div','at-mots'),signes=['','.',',',';','?','!'],trous=[];
    q.mots.split(' ').forEach(function(m){
     var g=el('span','at-groupe'),t=el('button','at-trou');t.type='button';
     t.setAttribute('aria-label','Signe après « '+m+' » : aucun');
     t.onclick=function(){
      t.textContent=signes[(signes.indexOf(t.textContent)+1)%signes.length];
      t.setAttribute('aria-label','Signe après « '+m+' » : '+(t.textContent||'aucun'));
     };
     g.append(el('span','',m),t);phrase.appendChild(g);trous.push(t);
    });
    zone.append(el('p','at-aide','Touche une case plusieurs fois : point, virgule, point-virgule, interrogation, exclamation, puis vide.'),phrase);
    valider(function(){
     var juste=true;
     trous.forEach(function(t,n){var bon=q.signes[n]||'';if(t.textContent!==bon){juste=false;t.classList.add('faux')}else if(bon)t.classList.add('juste')});
     repondre(juste,'Réponse : '+q.correction);
    });
   }else{
    var champ=el('textarea');champ.rows=3;champ.setAttribute('aria-label','Ta phrase corrigée');
    champ.spellcheck=false;champ.setAttribute('autocapitalize','off');champ.setAttribute('autocorrect','off');
    zone.append(el('p','at-phrase',q.q),champ);
    valider(function(){
     var a=net(champ.value),b=net(q.reponse);
     repondre(a===b,a!==b&&a.toLowerCase()===b.toLowerCase()?'Les signes sont bons, mais vérifie les majuscules : '+q.reponse:'Réponse : '+q.reponse);
    });
   }
   suite.onclick=function(){if(++k<ex.questions.length)question();else fin()};
  }
  function fin(){
   noter(i,points);maj();
   var total=ex.questions.length,r=el('button','at-plein','Recommencer');r.type='button';
   r.onclick=function(){k=0;points=0;question()};
   corps.replaceChildren(el('p','at-note',points+' / '+total),
    el('p','at-consigne',points===total?'Excellent, tout est juste !':points>=total/2?'Bon travail. Refais l’exercice pour obtenir tout juste.':'Relis le cours, puis essaie encore.'),r);
   r.focus();
  }
  document.documentElement.style.overflow='hidden';
  boite.showModal();question();
 }
 boite.querySelector('.fermer').onclick=function(){boite.close()};
 boite.addEventListener('close',function(){document.documentElement.style.overflow=''});
})();
