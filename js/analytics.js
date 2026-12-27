// Choix du visiteur pour Google Analytics (la balise est dans l’en-tête de chaque page)
(() => {
  const lire = () => { try { return localStorage.getItem('mesure'); } catch (e) { return null; } };
  function bandeau() {
    const d = document.createElement('div');
    d.className = 'consent'; d.setAttribute('role', 'dialog'); d.setAttribute('aria-label', 'Mesure d’audience');
    const p = document.createElement('p');
    p.textContent = 'Google Analytics mesure les visites pour nous aider à améliorer le blog.';
    const choix = (texte, valeur) => {
      const b = document.createElement('button');
      b.type = 'button'; b.textContent = texte;
      b.onclick = () => {
        const avant = lire();
        try { localStorage.setItem('mesure', valeur); } catch (e) {}
        d.remove();
        if (valeur !== (avant || 'oui')) location.reload();
      };
      return b;
    };
    d.append(p, choix('Désactiver', 'non'), choix('Activer', 'oui'));
    document.body.append(d);
  }
  addEventListener('DOMContentLoaded', () => {
    document.querySelectorAll('[data-consent]').forEach(b => b.onclick = () => { if (!document.querySelector('.consent')) bandeau(); });
  });
})();
