// Recherche sans tenir compte des accents
const plain = t => t.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase().replace(/['’]/g, '');
const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];

// Menu mobile
$('#burger').onclick = e => e.currentTarget.setAttribute('aria-expanded', $('#nav').classList.toggle('open'));

// Recherche dans les derniers articles
$('#find').onclick = () => $('#search').focus();
$('#search').oninput = e => {
  const q = plain(e.target.value.trim());
  let count = 0;
  $$('.post, .mini').forEach(p => {
    const k = t => plain(t).replace(/[^a-z0-9]/g, '');
    const a = articles.find(x => k(x[0]) === k(p.querySelector('h3').textContent));
    const badge = p.querySelector('.badge')?.textContent || '';
    p.hidden = !plain(a.join(' ') + ' ' + badge).includes(q);
    if (!p.hidden) count++;
  });
  $('#empty').hidden = count > 0;
};

// Newsletter (démo : à relier à votre service d'e-mailing)
$('#news').onsubmit = e => {
  e.preventDefault();
  $('#msg').textContent = 'Démo : adresse valide, mais aucun envoi n’est encore configuré.';
  e.target.reset();
};

// Lecture : ouvre la page de l'article (étoiles et commentaires réels)
$$('.post button').forEach(b => b.onclick = () => location.href = 'articles/le-pouvoir-des-bonnes-habitudes.html');

// Carrousel « À la une »
let current = 0;
const slides = $$('.slide');
const show = n => {
  current = (n + slides.length) % slides.length;
  slides.forEach((s, i) => s.classList.toggle('on', i === current));
  $$('#hdots button').forEach((d, i) => d.ariaCurrent = i === current);
};
$$('[data-step]').forEach(b => b.onclick = () => show(current + +b.dataset.step));
slides.forEach((_, i) => {
  const d = document.createElement('button');
  d.ariaLabel = 'Article ' + (i + 1);
  d.onclick = () => show(i);
  $('#hdots').append(d);
});
if (slides.length) show(0);
// La première diapo ouvre le vrai article

// Listes « populaires » et « tendances » : ouvrent la page de l'article
addEventListener('click', e => {
  if (!e.target.closest('.mini, ol a')) return;
  e.preventDefault();
  location.href = 'articles/le-pouvoir-des-bonnes-habitudes.html';
});
