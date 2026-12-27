// La loupe déplie une zone de recherche sous le menu, sans changer de page
(() => {
  const btn = document.querySelector('#find');
  const header = btn.closest('header');
  const artDir = location.pathname.includes('/articles/') || location.pathname.includes('/pages/') ? '../articles/' : 'articles/';
  const plain = t => t.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/['’]/g, '');
  const panel = document.createElement('div');
  panel.id = 'spanel';
  panel.hidden = true;
  panel.innerHTML = '<div class="srow"><input type="search" placeholder="Rechercher un article…" aria-label="Rechercher un article"><button type="button" class="sclose" aria-label="Fermer la recherche">✕</button></div><ul></ul>';
  const view = document.createElement('dialog');
  view.className = 'sec-reader';
  header.append(panel);
  document.body.append(view);
  const input = panel.querySelector('input'), list = panel.querySelector('ul');
  const toggle = open => {
    panel.hidden = !open;
    btn.setAttribute('aria-expanded', open);
    if (open) input.focus();
  };
  btn.setAttribute('aria-expanded', false);
  btn.onclick = () => toggle(panel.hidden);
  const shut = () => { toggle(false); input.value = ''; list.textContent = ''; };
  panel.querySelector('.sclose').onclick = shut;
  addEventListener('click', e => { if (!panel.hidden && !panel.contains(e.target) && !btn.contains(e.target) && !view.contains(e.target)) shut(); });
  addEventListener('keydown', e => { if (e.key === 'Escape') toggle(false); });
  input.oninput = () => {
    const q = plain(input.value.trim());
    list.textContent = '';
    if (!q) return;
    const found = articles.filter(a => plain(a.join(' ')).includes(q)).slice(0, 6);
    if (!found.length) list.innerHTML = '<li>Aucun article trouvé.</li>';
    found.forEach(a => {
      const li = document.createElement('li'), b = document.createElement('button');
      b.type = 'button';
      b.textContent = a[0];
      b.onclick = () => {
        if (a[0] === 'Le pouvoir des bonnes habitudes') return location.href = artDir + 'le-pouvoir-des-bonnes-habitudes.html';
        view.innerHTML = '<button class="btn">← Retour</button><h2>' + a[0] + '</h2><p>' + a[1] + '</p><ul>' + a.slice(2).map(p => '<li>' + p + '</li>').join('') + '</ul>';
        view.querySelector('button').onclick = () => view.close();
        view.showModal();
      };
      li.append(b);
      list.append(li);
    });
  };
})();
