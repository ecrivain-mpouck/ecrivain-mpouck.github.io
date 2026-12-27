// Tableau de bord de l'administration : graphiques sans bibliothèque
let dash = null;
const NS = 'http://www.w3.org/2000/svg';
const svg = (tag, attrs = {}) => {
  const e = document.createElementNS(NS, tag);
  Object.entries(attrs).forEach(([k, v]) => e.setAttribute(k, v));
  return e;
};
const nombre = n => Number(n || 0).toLocaleString('fr-FR');
const nomPage = p => ({ 'index.html': 'Accueil', 'blog.html': 'Blog', 'contact.html': 'Contact', 'a-propos.html': 'À propos', 'confidentialite.html': 'Confidentialité', 'conditions.html': 'Conditions', 'le-pouvoir-des-bonnes-habitudes.html': 'Le pouvoir des bonnes habitudes' })[p] || p;

function evolution(now, before) {
  if (!before) return { text: now ? 'Nouveau' : 'Stable', cls: '' };
  const p = Math.round((now - before) / before * 100);
  return { text: (p > 0 ? '↗ +' : p < 0 ? '↘ ' : '→ ') + p + ' %', cls: p > 0 ? 'up' : p < 0 ? 'down' : '' };
}
function kpi(title, value, before, current = value) {
  const card = el('div', '', 'card'), trend = evolution(current, before);
  card.append(el('span', title), el('b', nombre(value)));
  if (before !== null) card.append(el('em', trend.text, trend.cls), el('small', 'par rapport à la période précédente'));
  return card;
}
function empty(box) { box.replaceChildren(el('p', 'Aucune donnée pour le moment.', 'vide')); }

function courbe(rows, days) {
  const box = $('#courbe');
  if (!rows.some(r => r.pages || r.visiteurs)) return empty(box);
  const W = Math.max(300, box.clientWidth), H = 220, max = Math.max(4, ...rows.map(r => Math.max(r.pages, r.visiteurs))), step = (W - 40) / rows.length;
  const chart = svg('svg', { viewBox: `0 0 ${W} ${H}`, role: 'img', 'aria-label': 'Visiteurs et pages vues' });
  const y = v => 190 - v / max * 170;
  [0, 0.5, 1].forEach(f => {
    chart.append(svg('line', { x1: 36, x2: W, y1: y(max * f), y2: y(max * f), class: 'grille' }));
    const t = svg('text', { x: 0, y: y(max * f) + 4 }); t.textContent = Math.round(max * f); chart.append(t);
  });
  const format = days === 1 ? { hour: '2-digit' } : days <= 31 ? { day: '2-digit', month: '2-digit' } : { month: 'short' };
  rows.forEach((r, i) => {
    const x = 40 + i * step, date = new Date(r.t).toLocaleString('fr-FR', format), w = Math.max(2, step * 0.36);
    [['pages', 'b-pages', 0], ['visiteurs', 'b-visiteurs', w]].forEach(([key, cls, dx]) => {
      const bar = svg('rect', { x: x + dx + step * 0.1, y: y(r[key]), width: w, height: 190 - y(r[key]), rx: 2, class: cls });
      const tip = svg('title'); tip.textContent = `${date} : ${r.pages} page(s) vue(s), ${r.visiteurs} visiteur(s)`;
      bar.append(tip); chart.append(bar);
    });
    if (i % Math.ceil(rows.length / (W < 500 ? 4 : 7)) === 0) { const t = svg('text', { x, y: 210 }); t.textContent = date; chart.append(t); }
  });
  box.replaceChildren(chart);
}
function anneau(id, parts, centre) {
  const box = $('#' + id), total = parts.reduce((s, p) => s + p.n, 0);
  if (!total) return empty(box);
  const ring = svg('svg', { viewBox: '0 0 42 42', role: 'img', 'aria-label': centre });
  let offset = 25;
  parts.forEach(p => {
    const pct = p.n / total * 100;
    ring.append(svg('circle', { cx: 21, cy: 21, r: 15.9155, fill: 'none', stroke: p.color, 'stroke-width': 6, 'stroke-dasharray': `${pct} ${100 - pct}`, 'stroke-dashoffset': offset }));
    offset -= pct;
  });
  const label = svg('text', { x: 21, y: 22.5, 'text-anchor': 'middle' }); label.textContent = nombre(total); ring.append(label);
  const legend = el('ul');
  parts.forEach(p => {
    const li = el('li'), dot = el('i');
    dot.style.background = p.color;
    li.append(dot, el('span', p.nom), el('b', Math.round(p.n / total * 100) + ' %'));
    legend.append(li);
  });
  box.replaceChildren(ring, legend);
}
function chaleur(cells) {
  const box = $('#chaleur'), max = Math.max(1, ...cells.map(c => c.n));
  const grid = el('div', '', 'chaleur');
  grid.append(el('span'), ...['0h', '3h', '6h', '9h', '12h', '15h', '18h', '21h'].map(h => el('span', h)));
  ['Lun', 'Mar', 'Mer', 'Jeu', 'Ven', 'Sam', 'Dim'].forEach((day, j) => {
    grid.append(el('span', day));
    for (let h = 0; h < 8; h++) {
      const n = cells.find(c => c.j === j + 1 && c.h === h)?.n || 0, cell = el('i');
      cell.style.opacity = n ? 0.25 + 0.75 * n / max : 0.07;
      cell.title = `${day}, ${h * 3}h-${h * 3 + 3}h : ${n} page(s) vue(s)`;
      grid.append(cell);
    }
  });
  box.replaceChildren(grid);
}
function tableau(id, heads, rows) {
  const box = $('#' + id);
  if (!rows.length) return empty(box);
  const table = el('table'), top = el('tr');
  top.append(...heads.map(h => el('th', h)));
  table.append(top, ...rows.map(r => { const tr = el('tr'); tr.append(...r.map(v => el('td', String(v)))); return tr; }));
  box.replaceChildren(table);
}

async function loadDashboard(actifs) {
  const days = Number($('#days').value);
  try { dash = await rpc('admin_dashboard', { p_jours: days }); }
  catch (e) {
    dash = null;
    $('#dmsg').textContent = e.message.includes('2-admin') ? 'Exécutez Base/9-dashboard.sql dans Supabase pour afficher le tableau de bord.' : e.message;
    return;
  }
  $('#dmsg').textContent = '';
  const a = dash.actuel, p = dash.precedent, c = dash.communaute;
  const suivi = (title, key) => c[key] ? [kpi(title, c[key].recent, c[key].ancien)] : [];
  $('#cards').replaceChildren(
    kpi('En ligne (5 min)', actifs, null), kpi('Visiteurs', a.visiteurs, p.visiteurs),
    kpi('Pages vues', a.pages, p.pages), kpi('Clics', a.clics, p.clics),
    ...suivi('Nouveaux commentaires', 'commentaires'), ...suivi('Nouveaux avis', 'avis'),
    ...suivi('Messages reçus', 'messages'), ...suivi('Nouveaux abonnés', 'abonnes'));
  courbe(dash.courbe, days);
  anneau('fidelite', [{ nom: 'Nouveaux', n: a.visiteurs - dash.fideles, color: '#127d73' }, { nom: 'Déjà venus', n: dash.fideles, color: '#f08a4b' }], 'Visiteurs');
  const stars = (min, max) => dash.etoiles.filter(x => x.note >= min && x.note <= max).reduce((s, x) => s + x.n, 0);
  anneau('satisfaction', [{ nom: 'Satisfaits (4 à 5 ★)', n: stars(4, 5), color: '#3fae72' }, { nom: 'Mitigés (3 ★)', n: stars(3, 3), color: '#e8b33c' }, { nom: 'Déçus (1 à 2 ★)', n: stars(1, 2), color: '#c9493f' }], 'Notes');
  chaleur(dash.heures);
  tableau('top_pages', ['Page', 'Vues', 'Visiteurs'], dash.pages.map(x => [nomPage(x.nom), x.vues, x.visiteurs]));
  tableau('top_clics', ['Bouton ou lien', 'Clics'], dash.clics.map(x => [x.nom, x.n]));
  tableau('communaute', ['Rubrique', 'Total', 'En attente'], [['Commentaires', 'commentaires'], ['Avis', 'avis'], ['Messages', 'messages'], ['Abonnés', 'abonnes']]
    .filter(([, k]) => c[k]).map(([n, k]) => [n, c[k].total, ['commentaires', 'avis'].includes(k) ? c[k].attente : '–']));
  ['commentaires', 'avis'].forEach(k => { $('#n-' + k).textContent = c[k]?.attente || ''; });
}

// Onglets et export
document.querySelectorAll('#menu button').forEach(b => b.onclick = () => {
  document.querySelectorAll('#menu button').forEach(x => x.setAttribute('aria-current', x === b));
  document.querySelectorAll('.vue').forEach(v => v.hidden = v.id !== b.dataset.vue);
});
document.querySelector('#export').onclick = () => {
  if (!dash) return;
  // Un texte commençant par = + - @ serait lu comme une formule par un tableur
  const cell = v => '"' + String(v).replace(/^[=+\-@]/, "'$&").replace(/"/g, '""') + '"';
  const lines = [['Date', 'Visiteurs', 'Pages vues'], ...dash.courbe.map(r => [r.t.replace('T', ' '), r.visiteurs, r.pages]),
    [], ['Page', 'Vues', 'Visiteurs'], ...dash.pages.map(x => [nomPage(x.nom), x.vues, x.visiteurs]),
    [], ['Bouton ou lien', 'Clics'], ...dash.clics.map(x => [x.nom, x.n])];
  const link = document.createElement('a');
  link.href = URL.createObjectURL(new Blob(['\ufeff' + lines.map(l => l.map(cell).join(';')).join('\r\n')], { type: 'text/csv' }));
  link.download = 'statistiques.csv';
  link.click();
  setTimeout(() => URL.revokeObjectURL(link.href), 1000);
};

// Visiteurs par pays
async function loadCountries() {
  let rows;
  try { rows = await rpc('admin_pays', { p_jours: Number($('#days').value) }); }
  catch (e) { $('#pays').replaceChildren(el('p', 'Exécutez Base/10-pays.sql dans Supabase pour voir les pays.', 'vide')); return; }
  const names = new Intl.DisplayNames(['fr'], { type: 'region' });
  const nom = code => { try { return code ? names.of(code) : 'Inconnu'; } catch (e) { return code; } };
  tableau('pays', ['Pays', 'Visiteurs'], rows.map(x => [nom(x.pays), x.n]));
}
