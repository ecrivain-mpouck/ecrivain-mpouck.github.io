// Affiche le profil de l'auteur enregistré dans l'administration
(async () => {
  // La copie enregistrée sur l'appareil suffit pendant 6 heures
  let p = null, date = 0;
  try { p = JSON.parse(localStorage.getItem('profil')); date = Number(localStorage.getItem('profil_date')) || 0; } catch (e) {}
  if (!p || Date.now() - date > 6 * 3600 * 1000) {
    try {
      const r = await fetch('https://xofdganijxuroxfeefsw.supabase.co/rest/v1/profil?id=eq.1&select=nom,bio,email,photo', { headers: { apikey: 'sb_publishable_2XRqp7wOPfjsSjyQgBcl9A_xsNrgvyh' } });
      const recu = r.ok && (await r.json())[0];
      if (recu) {
        p = recu;
        localStorage.setItem('profil', JSON.stringify(p));
        localStorage.setItem('profil_date', Date.now());
      }
    } catch (e) {}
  }
  try {
    if (!p) return;
    document.querySelectorAll('[data-auteur]').forEach(e => e.textContent = (e.dataset.auteur || '') + p.nom);
    document.querySelectorAll('[data-bio]').forEach(e => { if (p.bio) e.textContent = p.bio; });
    document.querySelectorAll('[data-photo]').forEach(e => { if (p.photo?.startsWith('data:image/')) e.src = p.photo; e.alt = p.nom; });
    if (p.email) document.querySelectorAll('[data-bio]').forEach(e => {
      const a = document.createElement('a');
      a.href = 'mailto:' + p.email;
      a.textContent = p.email;
      a.style.display = 'block';
      e.after(a);
    });
  } catch (e) {}
})();
