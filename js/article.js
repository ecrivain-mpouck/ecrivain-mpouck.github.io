const $ = s => document.querySelector(s);
$('#burger').onclick = e => e.currentTarget.setAttribute('aria-expanded', $('#nav').classList.toggle('open'));
$('#find').onclick = () => location.href = '../pages/blog.html';

// Partage (fonctionne une fois le site en ligne)
document.querySelectorAll('[data-share]').forEach(a => {
  a.href = a.dataset.share + encodeURIComponent(location.href);
  a.target = '_blank';
  a.rel = 'noopener';
});
$('#copy').onclick = () => navigator.clipboard.writeText(location.href)
  .then(() => $('#copied').textContent = 'Lien copié.')
  .catch(() => $('#copied').textContent = 'Copie impossible : utilisez la barre d’adresse.');

// Autres articles : même fenêtre de lecture que le reste du site
const reader = document.createElement('dialog');
reader.id = 'reader';
document.body.append(reader);
document.querySelectorAll('[data-article]').forEach(link => link.onclick = e => {
  const a = articles.find(x => x[0] === link.dataset.article);
  if (!a) return;
  e.preventDefault();
  reader.innerHTML = '<button class="btn">← Retour</button><h3>' + a[0] + '</h3><p>' + a[1] + '</p><ul>' + a.slice(2).map(p => '<li>' + p + '</li>').join('') + '</ul>';
  reader.querySelector('button').onclick = () => reader.close();
  reader.showModal();
});

// Formulaires de démonstration
const demo = (form, out, text) => $(form).onsubmit = e => {
  e.preventDefault();
  $(out).textContent = text;
  e.target.reset();
};
demo('#news', '#msg', 'Démo : aucun envoi n’est encore configuré.');
demo('#comment', '#cmsg', 'Démo : votre commentaire n’a pas été envoyé. Branchez un service de commentaires avec modération.');
