const $ = s => document.querySelector(s);
$('#burger').onclick = e => e.currentTarget.setAttribute('aria-expanded', $('#nav').classList.toggle('open'));
$('#find').onclick = () => location.href = '../pages/blog.html';

// Partage (fonctionne une fois le site en ligne)
document.querySelectorAll('[data-share]').forEach(a => {
  a.href = a.dataset.share + encodeURIComponent(location.href);
  a.target = '_blank';
  a.rel = 'noopener';
});
// Copie du lien : deux méthodes, et le lien reste affiché au cas où le téléphone les ignore
$('#copy').onclick = async () => {
  const url = location.href, champ = document.createElement('input');
  champ.value = url; champ.readOnly = true;
  champ.setAttribute('aria-label', 'Lien de l’article');
  champ.style.cssText = 'display:block;width:100%;box-sizing:border-box;margin-top:8px;padding:10px';
  champ.onfocus = () => champ.select();
  $('#copied').replaceChildren('', champ);
  champ.focus({ preventScroll: true });
  champ.setSelectionRange(0, url.length);
  let ok = false;
  try { ok = document.execCommand('copy'); } catch (e) {}
  if (!ok) try { await navigator.clipboard.writeText(url); ok = true; } catch (e) {}
  $('#copied').firstChild.textContent = ok ? 'Lien copié. S’il manque, appuyez longuement ci-dessous.' : 'Appuyez longuement sur le lien ci-dessous pour le copier.';
};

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
