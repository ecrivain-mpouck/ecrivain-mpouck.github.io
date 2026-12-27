// Suivi des visites et des clics (anonyme)
(() => {
  const URL_ = 'https://xofdganijxuroxfeefsw.supabase.co/rest/v1/evenements';
  const KEY = 'sb_publishable_2XRqp7wOPfjsSjyQgBcl9A_xsNrgvyh';
  let id;
  try {
    if (localStorage.getItem('admin') && !localStorage.getItem('compter')) return; // visites de l'admin : comptées seulement sur demande
    id = localStorage.getItem('visiteur');
    if (!id) {
      id = crypto.randomUUID ? crypto.randomUUID() : '10000000-1000-4000-8000-100000000000'.replace(/[018]/g, c => (c ^ Math.random() * 16 >> c / 4).toString(16));
      localStorage.setItem('visiteur', id);
    }
  } catch (e) { return; }
  const page = location.pathname.split('/').pop() || 'index.html';
  // Provenance : seul le nom du site est gardé ; la navigation interne est ignorée
  let referent = 'direct';
  try { if (document.referrer) { const h = new URL(document.referrer).hostname; referent = h === location.hostname ? null : h.slice(0, 100); } } catch (e) {}
  const post = data => fetch(URL_, {
    method: 'POST', keepalive: true,
    headers: { apikey: KEY, 'Content-Type': 'application/json', Prefer: 'return=minimal' },
    body: JSON.stringify(data)
  });
  const send = (type, cible) => {
    const data = { type, page: page.slice(0, 200), visiteur: id, cible };
    // Tant que Base/11-stats.sql n'est pas exécuté, on renvoie sans la provenance
    post(type === 'page' && referent ? { ...data, referent } : data)
      .then(r => { if (r.status === 400) return post(data); }).catch(() => {});
  };
  send('page', null);
  addEventListener('click', e => {
    const el = e.target.closest('a, button');
    if (!el) return;
    const nom = (el.getAttribute('aria-label') || el.textContent || el.getAttribute('href') || '').replace(/\s+/g, ' ').trim();
    if (nom) send('clic', nom.slice(0, 120));
  }, true);
})();
