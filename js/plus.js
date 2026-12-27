// Aujourd'hui, référents et listes à barres avec évolution
const drapeau = c => /^[A-Z]{2}$/.test(c) ? String.fromCodePoint(...[...c].map(l => 127397 + l.charCodeAt(0))) : '🌍';
const nomPays = c => { try { return c ? new Intl.DisplayNames(['fr'], { type: 'region' }).of(c) : 'Inconnu'; } catch (e) { return c; } };
const nomSite = h => h === 'direct' ? 'Accès direct' : /(^|\.)(google|bing|yahoo|duckduckgo|yandex)\./.test(h) && !h.startsWith('gemini') ? 'Moteurs de recherche' : h;

function barres(id, rows, titre, label, tout = false) {
  const box = $('#' + id);
  if (!rows.length) return empty(box);
  const max = Math.max(...rows.map(r => r.n));
  const lignes = (tout ? rows : rows.slice(0, 8)).map(r => {
    const li = el('div', '', 'barre'), t = evolution(r.n, r.avant), droite = el('b', nombre(r.n));
    li.style.setProperty('--part', r.n / max * 100 + '%');
    droite.append(el('em', t.text, t.cls));
    li.append(el('span', label(r.nom)), droite);
    return li;
  });
  box.replaceChildren(el('small', titre), ...lignes);
  if (rows.length > 8) {
    const b = el('button', tout ? 'Réduire' : 'Tout afficher', 'voir');
    b.type = 'button';
    b.onclick = () => barres(id, rows, titre, label, !tout);
    box.append(b);
  }
}

async function loadPlus() {
  let s;
  try { s = await rpc('admin_plus', { p_jours: Number($('#days').value) }); }
  catch (e) {
    const msg = 'Exécutez Base/11-stats.sql dans Supabase pour afficher « Aujourd’hui » et les référents.';
    $('#jour').replaceChildren(el('p', msg, 'vide'));
    return empty($('#referents'));
  }
  const carte = el('div', '', 'card jour');
  carte.append(el('h2', 'Aujourd’hui'), ...Object.entries(s.jour).map(([nom, n]) => {
    const d = el('div'); d.append(el('b', nombre(n)), el('span', nom)); return d;
  }));
  $('#jour').replaceChildren(carte);
  const liste = l => s.listes.filter(x => x.l === l);
  // Google.com, google.fr, etc. sont regroupés
  const sites = {};
  liste('referents').forEach(r => {
    const nom = nomSite(r.nom), g = sites[nom] ||= { nom, n: 0, avant: 0 };
    g.n += r.n; g.avant += r.avant;
  });
  barres('referents', Object.values(sites).sort((a, b) => b.n - a.n), 'Visites par provenance', x => x);
  barres('top_pages', liste('pages'), 'Vues par page', nomPage);
  barres('top_clics', liste('clics'), 'Clics par bouton ou lien', x => x);
  barres('pays', liste('pays'), 'Vues par pays', c => drapeau(c) + ' ' + nomPays(c));
}
