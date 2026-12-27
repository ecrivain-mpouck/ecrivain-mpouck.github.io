// Menus déroulants : Catégories et Pages s’ouvrent sous la barre
(() => {
  const root = /\/(pages|articles)\//.test(location.pathname) ? '../' : '';
  const blog = root + 'pages/blog.html';
  const menus = {
    'Catégories': [['Littérature', blog + '?cat=' + encodeURIComponent('Littérature')], ['Style de vie', blog + '?cat=' + encodeURIComponent('Style de vie')]],
    'Pages': [['Accueil', root + 'index.html'], ['Blog', blog], ['À propos', root + 'pages/a-propos.html'], ['Contact', root + 'pages/contact.html']]
  };
  const closeAll = () => document.querySelectorAll('.drop').forEach(d => {
    d.classList.remove('open');
    d.firstChild.setAttribute('aria-expanded', false);
  });
  document.querySelectorAll('#nav > a').forEach(a => {
    const items = menus[a.textContent.trim()];
    if (!items) return;
    const box = document.createElement('div'), list = document.createElement('div');
    box.className = 'drop';
    a.before(box);
    box.append(a, list);
    a.href = '#';
    a.setAttribute('aria-expanded', false);
    items.forEach(([text, url]) => {
      const item = document.createElement(url ? 'a' : 'span');
      item.textContent = text;
      if (url) item.href = url;
      list.append(item);
    });
    a.onclick = e => {
      e.preventDefault();
      const open = !box.classList.contains('open');
      closeAll();
      box.classList.toggle('open', open);
      a.setAttribute('aria-expanded', open);
    };
  });
  addEventListener('click', e => { if (!e.target.closest('.drop')) closeAll(); });
  addEventListener('keydown', e => { if (e.key === 'Escape') closeAll(); });
})();

// Année du pied de page : heure du serveur, jamais celle de l'appareil.
// Sans réponse (hors connexion, aperçu local), l'année écrite dans la page reste affichée.
fetch(location.href, { method: 'HEAD', cache: 'no-store' }).then(r => {
  const annee = new Date(r.headers.get('date') || '').getUTCFullYear();
  document.querySelectorAll('[data-annee]').forEach(e => {
    if (annee >= Number(e.textContent)) e.textContent = annee;
  });
}).catch(() => {});

// Bouton « S’abonner » de l'en-tête : montre le formulaire, ou dit que c'est déjà fait
document.querySelectorAll('header > .btn[href$="#newsletter"]').forEach(bouton => {
  bouton.addEventListener('click', e => {
    const zone = document.querySelector('#newsletter');
    if (!zone) return; // page sans formulaire : le lien mène à l'accueil
    e.preventDefault();
    zone.scrollIntoView({ behavior: 'smooth', block: 'center' });
    zone.style.outline = '4px solid #f2c14e';
    setTimeout(() => { zone.style.outline = ''; }, 2500);
    const champ = zone.querySelector('input[type=email]');
    if (champ && champ.offsetParent) champ.focus({ preventScroll: true });
    else bouton.textContent = '✓ Déjà abonné(e)';
  });
});
