// Lettre d'information, piège à robots et partage
(() => {
  const news = document.querySelector('#news'), msg = document.querySelector('#msg');
  if (news) {
    // Une seule inscription : ensuite, le formulaire disparaît sur cet appareil
    const done = text => {
      news.hidden = true;
      const small = news.parentNode.querySelector('small');
      if (small) small.hidden = true;
      msg.textContent = text;
    };
    news.onsubmit = async e => {
      e.preventDefault();
      const email = news.querySelector('input[type=email]').value.trim().toLowerCase();
      const button = news.querySelector('button');
      button.disabled = true; // évite le double envoi
      msg.textContent = 'Envoi…';
      try {
        const r = await fetch('https://xofdganijxuroxfeefsw.supabase.co/rest/v1/abonnes', { method: 'POST', headers: { apikey: 'sb_publishable_2XRqp7wOPfjsSjyQgBcl9A_xsNrgvyh', 'Content-Type': 'application/json', Prefer: 'return=minimal' }, body: JSON.stringify({ email }) });
        if (!r.ok && r.status !== 409) throw r.status;
        try { localStorage.setItem('abonne', '1'); } catch (err) {}
        done(r.status === 409 ? 'Cette adresse est déjà abonnée.' : 'Merci, votre inscription est enregistrée.');
      } catch (err) { msg.textContent = 'Inscription impossible. Réessayez plus tard.'; }
      button.disabled = false;
    };
    const note = document.createElement('small');
    note.textContent = 'Votre adresse sert uniquement à vous annoncer les nouveaux articles.';
    msg.before(note);
    try { if (localStorage.getItem('abonne')) done('✓ Vous êtes déjà abonné(e). Merci !'); } catch (err) {}
  }
  const form = document.querySelector('#comment');
  if (form) {
    const trap = document.createElement('input');
    trap.name = 'site_web'; trap.tabIndex = -1; trap.autocomplete = 'off';
    trap.setAttribute('aria-hidden', 'true');
    trap.style.cssText = 'position:absolute;left:-9999px';
    form.append(trap);
    // Un humain ne voit pas ce champ : s'il est rempli, rien n'est envoyé
    document.addEventListener('submit', e => {
      if (e.target === form && trap.value) { e.preventDefault(); e.stopPropagation(); form.reset(); }
    }, true);
  }
  const share = document.querySelector('.art-share');
  if (share && navigator.share) {
    const b = document.createElement('button');
    b.type = 'button'; b.className = 'btn'; b.textContent = 'Partager…';
    b.onclick = () => navigator.share({ title: document.title, url: location.href }).catch(() => {});
    share.append(b);
  }
})();
