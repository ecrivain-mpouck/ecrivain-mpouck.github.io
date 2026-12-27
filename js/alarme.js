// Alarme de l'administration : vérifie toutes les 30 secondes tant que la page est ouverte
(() => {
  const noms = { commentaires: 'commentaire(s) à valider', avis: 'avis à valider', messages: 'nouveau(x) message(s)' };
  let vus = null, audio = null, occupe = false;
  const boite = el('div');
  boite.setAttribute('role', 'alert');
  boite.style.cssText = 'position:fixed;left:12px;right:12px;bottom:16px;z-index:99;padding:14px;border-radius:12px;background:#b42318;color:#fff;font-weight:600;box-shadow:0 8px 24px rgba(0,0,0,.3)';
  boite.hidden = true;
  const texte = el('p'), ok = el('button', 'J’ai vu');
  ok.type = 'button'; ok.onclick = () => { boite.hidden = true; };
  boite.append(texte, ok);
  const activer = el('button', '🔔 Activer le son de l’alarme');
  activer.type = 'button';
  activer.onclick = () => {
    audio = new (window.AudioContext || window.webkitAudioContext)();
    sonner();
    activer.textContent = '🔔 Son activé';
  };
  document.querySelector('#app').prepend(activer);
  document.body.append(boite);

  function sonner() {
    navigator.vibrate?.([300, 150, 300]);
    if (!audio) return;
    audio.resume();
    [0, 0.35, 0.7].forEach(d => {
      const o = audio.createOscillator(), g = audio.createGain();
      o.frequency.value = 880; g.gain.value = 0.3;
      o.connect(g).connect(audio.destination);
      o.start(audio.currentTime + d); o.stop(audio.currentTime + d + 0.2);
    });
  }

  async function verifier() {
    if (!token) { vus = null; boite.hidden = true; return; }
    if (occupe) return;
    occupe = true;
    try {
      const c = (await rpc('admin_dashboard', { p_jours: 1 })).communaute;
      const etat = { commentaires: c.commentaires?.attente || 0, avis: c.avis?.attente || 0, messages: c.messages?.total || 0 };
      // À l'ouverture : ce qui attend déjà. Ensuite : seulement ce qui arrive.
      const neufs = Object.keys(etat)
        .map(k => [k, vus ? etat[k] - vus[k] : (k === 'messages' ? 0 : etat[k])])
        .filter(([, n]) => n > 0);
      vus = etat;
      if (neufs.length) {
        texte.textContent = '🚨 ' + neufs.map(([k, n]) => n + ' ' + noms[k]).join(', ');
        boite.hidden = false;
        sonner();
      }
    } catch (e) { /* hors connexion : nouvel essai au prochain tour */ }
    occupe = false;
  }
  setTimeout(verifier, 2000);
  setInterval(verifier, 30000);
})();
