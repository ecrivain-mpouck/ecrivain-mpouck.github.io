(() => {
const $ = s => document.querySelector(s);
const root = $('#blog');
// Filtres lus après # (une seule adresse pour les moteurs) ; les anciens liens en ? restent valables
const params = new URLSearchParams(location.hash.includes('=') ? location.hash.slice(1) : location.search);
addEventListener('hashchange', () => { if (location.hash.includes('=')) location.reload(); });
const pic = i => window.DEMO?.[articles[i][0]]?.img || '../img/hero0.jpg';
const cats = articles.map(a => window.DEMO?.[a[0]]?.cat || 'Style de vie');
const stats = articles.map(() => ['–', 0, 0]);
const plain = t => t.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/['’]/g, '');
let cat = 'Tout', limit = 8;
const read = () => location.href = '../articles/le-pouvoir-des-bonnes-habitudes.html';
const num = v => parseFloat(String(v).replace(',', '.')) || 0;
let week = {};
onStats(data => {
  articles.forEach((a, i) => {
    const d = data[a[0]];
    if (d) { stats[i] = [d.note ?? '–', d.commentaires, d.vues]; week[i] = d.vues_7j; }
  });
  render();
});
const score = i => num(stats[i][2]) + stats[i][1] * 150 + num(stats[i][0]) * 200;
const trend = i => week[i] || 0;
const sorts = {
  recents: ['Récents', (a, b) => a - b],
  populaires: ['Populaires', (a, b) => score(b) - score(a)],
  tendances: ['Tendances', (a, b) => trend(b) - trend(a) || score(b) - score(a)],
  note: ['Mieux notés', (a, b) => num(stats[b][0]) - num(stats[a][0])],
  commentaires: ['Plus commentés', (a, b) => stats[b][1] - stats[a][1]],
  titre: ['De A à Z', (a, b) => articles[a][0].localeCompare(articles[b][0], 'fr')]
};
let sort = params.get('tri');
if (!Object.hasOwn(sorts, sort)) sort = 'recents';
const bar = document.createElement('div');
bar.id = 'sortbar';
bar.textContent = 'Trier par ';
const select = document.createElement('select');
Object.entries(sorts).forEach(([key, [name]]) => select.add(new Option(name, key, false, key === sort)));
select.onchange = () => { sort = select.value; limit = 8; render(); };
bar.append(select);
$('#grid').before(bar);
function render() {
  const q = plain($('#bsearch').value.trim());
  const found = articles.map((a, i) => i).filter(i => (cat === 'Tout' || cats[i] === cat) && plain(articles[i].join(' ')).includes(q));
  found.sort(sorts[sort][1]);
  $('#grid').innerHTML = found.slice(0, limit).map(i => `<article class="post pcard"><img src="${pic(i)}" alt="${articles[i][0]}" loading="lazy"><span class="badge">${cats[i]}</span><h3>${articles[i][0]}</h3><p>${articles[i][1]}</p><div class="stats"><div role="link" tabindex="0" aria-label="Note : ${stats[i][0]}" title="Note"><svg width="14" height="14" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3l2.7 5.6 6.1.9-4.4 4.3 1 6.1-5.4-2.9-5.4 2.9 1-6.1-4.4-4.3 6.1-.9z"/></svg>${stats[i][0]}</div><div role="link" tabindex="0" aria-label="Commentaires : ${stats[i][1]}" title="Commentaires"><svg width="14" height="14" viewBox="0 0 24 24" aria-hidden="true"><path d="M21 11.5a8.5 8 0 0 1-12 7.3L3 21l1.8-5A8.5 8 0 1 1 21 11.5z"/></svg>${stats[i][1]}</div><div role="link" tabindex="0" aria-label="Vues : ${stats[i][2]}" title="Vues"><svg width="14" height="14" viewBox="0 0 24 24" aria-hidden="true"><path d="M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/></svg>${stats[i][2]}</div></div><button data-i="${i}">Lire l’article</button></article>`).join('');
  $('#grid').querySelectorAll('button').forEach(b => b.onclick = () => read(+b.dataset.i));
  $('#count').textContent = found.length ? `${found.length} article${found.length > 1 ? 's' : ''}` : 'Aucun article trouvé. Essayez un autre mot ou « Tout ».';
  $('#more').hidden = found.length <= limit;
}
['Tout', ...new Set(cats)].forEach(c => {
  const b = document.createElement('button');
  b.textContent = c;
  b.setAttribute('aria-pressed', c === cat);
  b.onclick = () => {
    cat = c; limit = 8;
    [...$('#chips').children].forEach(x => x.setAttribute('aria-pressed', x === b));
    render();
  };
  $('#chips').append(b);
});
$('#bsearch').oninput = () => { limit = 8; render(); };
const find = $('#find');
if (find && !find.onclick) find.onclick = () => $('#bsearch').focus();
$('#more').onclick = () => { limit += 8; render(); };
const burger = $('#burger');
if (burger && !burger.onclick) burger.onclick = () => burger.setAttribute('aria-expanded', $('#nav').classList.toggle('open'));
render();
const wanted = params.get('cat');
[...$('#chips').children].forEach(b => { if (b.textContent === wanted) b.click(); });

// Aperçu en un seul fichier : bascule entre l’accueil et le blog
const home = $('#home');
if (home) {
  const route = () => {
    const blog = location.hash === '#blog';
    home.hidden = blog;
    root.hidden = !blog;
    document.querySelectorAll('#nav a').forEach(a => a.classList.toggle('active', a.getAttribute('href') === (blog ? '#blog' : '#')));
    $('#nav').classList.remove('open');
    const target = !blog && location.hash.length > 1 && $(location.hash);
    target ? target.scrollIntoView() : window.scrollTo(0, 0);
  };
  window.addEventListener('hashchange', route);
  route();
}
})();
