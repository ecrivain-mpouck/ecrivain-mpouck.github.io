// Statistiques réelles (Supabase). La clé « publishable » peut être publique ; les règles SQL protègent la base.
const SB_URL = 'https://xofdganijxuroxfeefsw.supabase.co/rest/v1/';
const SB_KEY = 'sb_publishable_2XRqp7wOPfjsSjyQgBcl9A_xsNrgvyh';
const sb = (path, body) => fetch(SB_URL + path, {
  method: body ? 'POST' : 'GET',
  headers: { apikey: SB_KEY, 'Content-Type': 'application/json', Prefer: path.startsWith('rpc/') ? '' : 'return=minimal' },
  body: body && JSON.stringify(body)
});
// Copie locale : affichée tout de suite (même hors connexion), puis actualisée en ligne
const load = k => { try { return JSON.parse(localStorage.getItem(k)); } catch (e) { return null; } };
const save = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} };
let statsData = load('stats');
const statsSubs = [];
const onStats = fn => { statsSubs.push(fn); queueMicrotask(() => { if (statsData) fn(statsData); }); };
const refreshStats = () => sb('rpc/statistiques', {}).then(r => r.ok ? r.json() : Promise.reject(r.status))
  .then(rows => {
    statsData = Object.fromEntries(rows.map(x => [x.article, x]));
    save('stats', statsData);
    statsSubs.forEach(fn => fn(statsData));
  }).catch(() => {});
const refreshers = [refreshStats];
const refreshAll = () => { if (navigator.onLine && !document.hidden) refreshers.forEach(fn => fn()); };
addEventListener('online', refreshAll);
addEventListener('pageshow', e => { if (e.persisted) refreshAll(); });
document.addEventListener('visibilitychange', refreshAll);
setInterval(refreshAll, 60000);
refreshStats();
if ('serviceWorker' in navigator) navigator.serviceWorker.register(new URL('../sw.js', document.currentScript.src)).catch(() => {});

addEventListener('DOMContentLoaded', () => {
  // Compteurs cliquables : étoiles, commentaires, vues
  const open = e => {
    const cell = e.target.closest('.post .stats > div');
    if (!cell || (e.type === 'keydown' && e.key !== 'Enter')) return;
    const i = [...cell.parentNode.children].indexOf(cell);
    const dir = location.pathname.includes('/pages/') ? '../articles/' : 'articles/';
    location.href = dir + 'le-pouvoir-des-bonnes-habitudes.html' + ['#rate', '#commentaires', ''][i];
  };
  addEventListener('click', open);
  addEventListener('keydown', open);
  const jump = () => { if (location.hash === '#rate' || location.hash === '#commentaires') document.querySelector(location.hash)?.scrollIntoView(); };
  const known = t => articles.some(a => a[0] === t);
  const counted = new Set();
  const view = title => {
    if (!known(title) || counted.has(title)) return;
    counted.add(title);
    try {
      if (sessionStorage.getItem('vu:' + title)) return;
      sessionStorage.setItem('vu:' + title, '1');
    } catch (e) {}
    sb('vues', { article: title }).catch(() => {});
  };
  // Une vue : page d’article ou fenêtre de lecture ouverte
  new MutationObserver(list => list.forEach(m => {
    if (m.target.tagName === 'DIALOG' && m.target.open) view(m.target.querySelector('h2, h3')?.textContent);
  })).observe(document.body, { subtree: true, attributes: true, attributeFilter: ['open'] });

  // Remplace les chiffres de démonstration déjà affichés (accueil)
  const show = data => {
    const get = t => data[t] || { vues: 0, commentaires: 0, note: null };
    document.querySelectorAll('.post').forEach(card => {
      const t = card.querySelector('h3')?.textContent.trim(), cells = card.querySelectorAll('.stats > div');
      if (!known(t) || cells.length < 3) return;
      const s = get(t);
      [s.note ?? '–', s.commentaires, s.vues].forEach((v, i) => { cells[i].lastChild.textContent = v; });
    });
    const hc = document.querySelector('#hcount');
    if (hc) hc.textContent = ' ' + get(articles[0][0]).commentaires;
    const hv = document.querySelector('#hvues');
    if (hv) hv.textContent = get(articles[0][0]).vues;
    // Tendances : les articles les plus vus ces 7 derniers jours
    const liste = [...document.querySelectorAll('ol')].find(o => o.closest('.panel')?.querySelector('h2')?.textContent.trim() === 'Tendances');
    const semaine = t => get(t).vues_7j || 0;
    const chauds = articles.map(a => a[0]).filter(t => semaine(t) > 0).sort((a, b) => semaine(b) - semaine(a)).slice(0, 5);
    if (liste && chauds.length) liste.replaceChildren(...chauds.map(t => {
      const li = document.createElement('li'), lien = document.createElement('a');
      lien.href = t === articles[0][0] ? 'articles/le-pouvoir-des-bonnes-habitudes.html' : '#';
      lien.textContent = t;
      li.append(lien);
      return li;
    }));
    // Articles populaires : choisis parmi TOUS les articles, selon les vues puis les commentaires
    const minis = [...document.querySelectorAll('.mini')];
    // Toujours 4 articles : ceux qui n’ont pas encore de vues complètent la liste
    const top = articles.map(a => a[0])
      .sort((a, b) => get(b).vues - get(a).vues || get(b).commentaires - get(a).commentaires).slice(0, 4);
    minis.forEach((m, i) => {
      const t = top[i];
      m.style.display = t ? '' : 'none';
      if (!t) return;
      const img = m.querySelector('img'), local = 'img/hero0.jpg';
      img.src = window.DEMO?.[t]?.img || local;
      m.querySelector('h3').textContent = t;
      const s = get(t);
      m.querySelector('small').textContent = `${s.vues} vue${s.vues > 1 ? 's' : ''} · ${s.commentaires} commentaire${s.commentaires > 1 ? 's' : ''}`;
    });
  };
  onStats(show);

  // Page article : note et commentaires
  const form = document.querySelector('#comment');
  if (!form) return;
  const title = document.querySelector('.art h1').textContent.trim();
  view(title);

  const rate = document.createElement('div');
  rate.id = 'rate';
  rate.innerHTML = '<b>Notez cet article</b><div></div><p role="status"></p>';
  const out = rate.querySelector('p');
  const key = 'note:' + title;
  let mine = 0, busy = false;
  try { mine = Number(localStorage.getItem(key)) || 0; } catch (e) {}
  // Prénom facultatif, visible seulement dans l'administration
  const sign = document.createElement('form');
  sign.id = 'sign';
  sign.innerHTML = '<input maxlength="60" required placeholder="Votre prénom (facultatif)" aria-label="Votre prénom"><button class="btn">Signer ma note</button><small>Seul l’administrateur du site voit ce prénom.</small>';
  rate.append(sign);
  const field = sign.querySelector('input');
  try { field.value = localStorage.getItem('prenom') || ''; } catch (e) {}
  sign.onsubmit = async e => {
    e.preventDefault();
    const nom = field.value.trim();
    if (!nom) return;
    try {
      const r = await sb('rpc/signer_note', { p_article: title, p_visiteur: localStorage.getItem('visiteur'), p_nom: nom });
      if (!r.ok) throw r.status;
      localStorage.setItem('prenom', nom);
      out.textContent = 'Merci ' + nom + ', votre note est signée.';
    } catch (err) { out.textContent = 'Signature impossible pour le moment.'; }
  };
  const paint = () => rate.querySelectorAll(':scope > div button').forEach((b, i) => {
    b.textContent = i < mine ? '★' : '☆';
    b.classList.toggle('on', i < mine);
    b.setAttribute('aria-pressed', i + 1 === mine);
  });
  const toggleSign = () => { sign.hidden = !mine; };
  const saved = () => 'Votre note : ' + mine + '/5. Touchez une autre étoile pour la modifier.';
  const send = async n => {
    if (busy || n === mine) return;
    busy = true;
    out.textContent = 'Envoi…';
    try {
      let id = localStorage.getItem('visiteur');
      if (!id) { id = crypto.randomUUID(); localStorage.setItem('visiteur', id); }
      let r = await sb('rpc/noter', { p_article: title, p_visiteur: id, p_note: n });
      // Fonction SQL pas encore installée : seule la première note est possible
      if (r.status === 404) r = await sb('notes', { article: title, visiteur: id, note: n });
      if (r.ok) {
        mine = n;
        try { localStorage.setItem(key, n); } catch (e) {}
        paint();
        toggleSign();
        out.textContent = saved();
      } else out.textContent = r.status === 409 ? 'Vous avez déjà noté cet article. La modification n’est pas encore activée.' : 'Envoi impossible.';
    } catch (e) { out.textContent = 'Envoi impossible.'; }
    busy = false;
  };
  for (let n = 1; n <= 5; n++) {
    const b = document.createElement('button');
    b.type = 'button';
    b.setAttribute('aria-label', n + ' sur 5');
    b.onclick = () => send(n);
    rate.querySelector('div').append(b);
  }
  paint();
  toggleSign();
  out.textContent = mine ? saved() : 'Vous n’avez pas encore noté cet article.';
  document.querySelector('.art-tags').before(rate);
  jump();

  const list = document.createElement('div');
  list.id = 'comments';
  form.before(list);
  const empty = list.previousElementSibling;
  const draw = rows => {
      empty.hidden = rows.length > 0;
      list.replaceChildren();
      rows.forEach(c => {
        const mk = (tag, text, cls) => { const e = document.createElement(tag); e.textContent = text; if (cls) e.className = cls; return e; };
        const card = mk('article', '', 'com'), head = mk('div', '', 'com-head'), who = mk('div', '');
        const name = (c.nom || '').trim() || 'Anonyme';
        const avatar = mk('span', Array.from(name)[0].toUpperCase(), 'com-avatar');
        avatar.setAttribute('aria-hidden', 'true');
        window.avatar?.(avatar, name);
        who.append(mk('b', name));
        const d = new Date(c.cree);
        if (c.cree && !isNaN(d)) {
          const time = mk('time', d.toLocaleDateString('fr-FR', { day: 'numeric', month: 'long', year: 'numeric' }) + ' à ' + d.toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' }));
          time.dateTime = d.toISOString();
          who.append(time);
        }
        head.append(avatar, who);
        card.append(head, mk('p', c.texte));
        list.append(card);
      });
  };
  const cacheKey = 'commentaires:' + title;
  const cached = load(cacheKey);
  if (cached) { draw(cached); jump(); }
  const refreshComments = () => sb('commentaires?select=nom,texte,cree&order=cree.desc&article=eq.' + encodeURIComponent(title))
    .then(r => r.ok ? r.json() : Promise.reject(r.status))
    .then(rows => { save(cacheKey, rows); draw(rows); });
  refreshers.push(() => refreshComments().catch(() => {}));
  refreshComments().then(jump).catch(() => {});

  form.onsubmit = async e => {
    e.preventDefault();
    const [nom, email] = form.querySelectorAll('input'), texte = form.querySelector('textarea');
    const msg = document.querySelector('#cmsg'), btn = form.querySelector('button');
    btn.disabled = true;
    try {
      const r = await sb('commentaires', { article: title, nom: nom.value.trim(), email: email.value.trim(), texte: texte.value.trim() });
      if (!r.ok) throw r.status;
      form.reset();
      msg.textContent = 'Merci. Votre commentaire est envoyé.';
    } catch (err) { msg.textContent = 'Envoi impossible. Réessayez plus tard.'; }
    btn.disabled = false;
  };
});
