// Avis des lecteurs : envoi, puis affichage après validation dans l'administration
(() => {
  const quote = document.querySelector('#quote');
  if (!quote) return;
  const who = document.querySelector('#who'), dots = document.querySelector('#dots');
  const form = document.querySelector('#avis'), msg = document.querySelector('#amsg');
  let rows = [], at = 0;

  const show = i => {
    if (!rows.length) return;
    at = (i + rows.length) % rows.length;
    quote.textContent = rows[at].texte;
    who.textContent = rows[at].nom;
    who.parentNode.querySelector('.av')?.remove();
    window.avatar?.(who.closest('footer').querySelector('.av') || who.parentNode.insertBefore(Object.assign(document.createElement('span'), { className: 'av' }), who), rows[at].nom);
    dots.querySelectorAll('button:not(.arrow)').forEach((d, k) => { d.ariaCurrent = k === at; });
  };
  const button = (label, action, cls = '', text = '') => {
    const b = document.createElement('button');
    b.type = 'button'; b.ariaLabel = label; b.className = cls; b.textContent = text;
    b.onclick = action;
    return b;
  };
  const refresh = () => sb('avis?select=nom,texte&publie=eq.true&order=cree.desc&limit=8')
    .then(r => r.ok ? r.json() : Promise.reject(r.status))
    .then(list => {
      const neuf = JSON.stringify(list);
      save('avis', list);
      if (neuf !== affiche) render(list);
    }).catch(() => {});

  // Avis gardés sur l'appareil : affichés tout de suite, redessinés seulement s'ils changent
  let affiche = '';
  const render = list => {
      affiche = JSON.stringify(list);
      rows = list;
      dots.replaceChildren();
      if (!rows.length) { quote.textContent = 'Aucun avis publié pour le moment. Donnez le vôtre !'; who.textContent = ''; return; }
      dots.append(
        button('Avis précédent', () => show(at - 1), 'arrow', '‹'),
        ...rows.map((x, i) => button('Avis ' + (i + 1), () => show(i))),
        button('Avis suivant', () => show(at + 1), 'arrow', '›'));
      show(Math.min(at, rows.length - 1));
  };

  const open = button('Donner mon avis', () => {
    form.style.display = form.style.display === 'none' ? '' : 'none';
  }, '', 'Donner mon avis');
  open.style.cssText = 'display:block;margin:10px auto 0;color:var(--teal);text-decoration:underline;font-weight:600';
  form.style.display = 'none';
  form.before(open);

  let x = 0;
  const block = quote.closest('blockquote');
  block.ontouchstart = e => { x = e.touches[0].clientX; };
  block.ontouchend = e => {
    const move = e.changedTouches[0].clientX - x;
    if (Math.abs(move) > 40) show(at + (move < 0 ? 1 : -1));
  };

  form.onsubmit = async e => {
    e.preventDefault();
    const nom = form.nom.value.trim(), texte = form.texte.value.trim(), send = form.querySelector('.btn');
    if (form.site_web.value) { form.reset(); return; } // piège à robots
    if (!nom || texte.length < 3) { msg.textContent = 'Indiquez votre nom et votre avis.'; return; }
    if (/(https?:\/\/|www\.)/i.test(texte)) { msg.textContent = 'Les liens ne sont pas acceptés dans un avis.'; return; }
    send.disabled = true;
    msg.textContent = 'Envoi…';
    try {
      const r = await sb('avis', { nom, texte });
      if (!r.ok && r.status !== 409) throw r.status;
      form.reset();
      msg.textContent = 'Merci ! Votre avis sera publié après validation.';
    } catch (err) { msg.textContent = 'Envoi impossible. Réessayez plus tard.'; }
    send.disabled = false;
  };

  // après les autres scripts, pour que les portraits soient disponibles
  addEventListener('DOMContentLoaded', () => {
    const garde = load('avis');
    if (Array.isArray(garde)) render(garde);
    refresh();
  });
  refreshers.push(refresh);
})();
