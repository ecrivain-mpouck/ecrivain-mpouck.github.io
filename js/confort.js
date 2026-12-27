// Confort de lecture : mode sombre et taille du texte, retenus sur l'appareil
(() => {
  const html = document.documentElement, tailles = [1, 1.15, 1.3];
  let sombre = matchMedia('(prefers-color-scheme: dark)').matches, taille = 1;
  try {
    const s = localStorage.getItem('sombre');
    if (s) sombre = s === '1';
    taille = Number(localStorage.getItem('taille')) || 1;
  } catch (e) {}
  const appliquer = () => {
    html.classList.toggle('sombre', sombre);
    if (document.body) document.body.style.zoom = taille;
    try { localStorage.setItem('taille', taille); } catch (e) {}
  };
  appliquer();
  addEventListener('DOMContentLoaded', () => {
    const boite = document.createElement('div'), panneau = document.createElement('div');
    boite.className = 'confort'; panneau.hidden = true;
    const bouton = (texte, label, action) => {
      const b = document.createElement('button');
      b.type = 'button'; b.textContent = texte; b.setAttribute('aria-label', label); b.onclick = action;
      return b;
    };
    const changer = sens => { taille = tailles[Math.max(0, Math.min(2, tailles.indexOf(taille) + sens))]; appliquer(); };
    // Un toucher en dehors referme les boutons, pour ne pas cacher le texte
    addEventListener("click", e => { if (!boite.contains(e.target)) panneau.hidden = true; });
    addEventListener("scroll", () => { panneau.hidden = true; }, { passive: true });
    const mode = bouton(sombre ? '☀️' : '🌙', 'Mode sombre ou clair', () => {
      sombre = !sombre; mode.textContent = sombre ? '☀️' : '🌙';
      try { localStorage.setItem('sombre', sombre ? '1' : '0'); } catch (e) {}
      appliquer();
    });
    panneau.append(mode, bouton('A−', 'Réduire le texte', () => changer(-1)), bouton('A+', 'Agrandir le texte', () => changer(1)));
    boite.append(panneau, bouton('Aa', 'Confort de lecture', () => { panneau.hidden = !panneau.hidden; }));
    document.body.append(boite);
    appliquer();
  });
})();
