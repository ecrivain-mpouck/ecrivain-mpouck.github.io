// Page Contact : envoi du message et affichage de l'e-mail enregistré dans le profil
(() => {
  const form = document.querySelector('#contactform'), msg = document.querySelector('#kmsg');

  sb('profil?id=eq.1&select=email')
    .then(r => r.ok ? r.json() : [])
    .then(rows => {
      const email = rows[0]?.email;
      if (!email) return;
      const link = document.querySelector('#kmail a');
      link.href = 'mailto:' + email;
      link.textContent = email;
      document.querySelector('#kmail').hidden = false;
    })
    .catch(() => {});

  form.onsubmit = async e => {
    e.preventDefault();
    if (form.site_web.value) { form.reset(); return; } // piège à robots
    const [nom, email, sujet, texte] = ['nom', 'email', 'sujet', 'texte'].map(n => form.elements[n].value.trim());
    if (!nom || !sujet || texte.length < 3) { msg.textContent = 'Remplissez tous les champs.'; return; }
    const button = form.querySelector('.btn');
    button.disabled = true;
    msg.textContent = 'Envoi…';
    try {
      const r = await sb('messages', { nom, email, sujet, texte });
      if (!r.ok && r.status !== 409) throw r.status;
      form.reset();
      msg.textContent = 'Merci, votre message a bien été envoyé.';
    } catch (err) {
      msg.textContent = 'Envoi impossible. Réessayez plus tard.';
    }
    button.disabled = false;
  };
})();
