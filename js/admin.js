const SB = 'https://xofdganijxuroxfeefsw.supabase.co';
const KEY = 'sb_publishable_2XRqp7wOPfjsSjyQgBcl9A_xsNrgvyh';
const $ = s => document.querySelector(s);
let token = sessionStorage.getItem('jeton'), comments = [];
const el = (tag, text = '', cls = '') => { const e = document.createElement(tag); e.textContent = text; e.className = cls; return e; };

async function rpc(name, body = {}, essai) {
  const r = await fetch(SB + '/rest/v1/rpc/' + name, { method: 'POST', headers: { apikey: KEY, Authorization: 'Bearer ' + token, 'Content-Type': 'application/json' }, body: JSON.stringify(body) });
  const data = await r.json().catch(() => null);
  if (r.status === 401 && !essai && await renouveler()) return rpc(name, body, true);
  if (r.status === 401) { logout(); throw new Error('Session expirée, reconnectez-vous.'); }
  if (!r.ok) throw new Error(r.status === 404 ? 'Exécutez d’abord Base/2-admin.sql dans Supabase.' : data?.message || 'Erreur ' + r.status);
  return data;
}
function logout() {
  token = null; sessionStorage.removeItem('jeton');
  $('#app').hidden = $('#out').hidden = true; $('#login').hidden = false;
}
function bars(id, rows, label = x => x.n) {
  const box = $('#' + id), max = Math.max(1, ...rows.map(x => x.n));
  box.replaceChildren(...rows.map(x => {
    const row = el('div', '', 'row'), bar = el('i');
    bar.style.width = (x.n / max * 100) + '%';
    row.append(el('span', x.nom), el('b', label(x)), bar);
    return row;
  }));
  if (!rows.length) box.textContent = 'Aucune donnée pour le moment.';
}
function showComments() {
  const want = $('#filter').value === '1', rows = comments.filter(c => c.publie === want);
  $('#comments').replaceChildren(...rows.map(c => {
    const a = el('article');
    a.append(el('b', c.nom), ' ', el('small', c.email + ' · ' + new Date(c.cree).toLocaleString('fr-FR')), el('br'), el('small', c.article), el('p', c.texte));
    const act = (text, action, cls) => {
      const b = el('button', text, cls);
      b.onclick = async () => {
        if (action === 'supprimer' && !confirm('Supprimer définitivement ce commentaire ?')) return;
        b.disabled = true;
        try { await rpc('admin_moderer', { p_id: c.id, p_action: action }); await load(); }
        catch (e) { $('#msg').textContent = e.message; b.disabled = false; }
      };
      a.append(b);
    };
    act(want ? 'Masquer' : 'Valider', want ? 'masquer' : 'publier');
    act('Supprimer', 'supprimer', 'danger');
    return a;
  }));
  if (!rows.length) $('#comments').textContent = 'Aucun commentaire ici.';
}
async function load() {
  $('#msg').textContent = 'Chargement…';
  try {
    const s = await rpc('admin_stats', { p_jours: Number($('#days').value) });
    $('#login').hidden = true; $('#app').hidden = $('#out').hidden = false;
    localStorage.setItem('admin', '1');
    loadProfile().catch(() => {});
    loadSubscribers().catch(() => {});
    loadReviews().catch(() => {});
    loadMessages().catch(() => {});
    Promise.all([loadDashboard(s.actifs), loadCountries()]).then(loadPlus);
    
    bars('notes', s.notes, x => x.moyenne + '/5 (' + x.n + ')');
    comments = await rpc('admin_commentaires');
    showComments();
    $('#msg').textContent = '';
    try {
      const list = await rpc('admin_aimes');
      $('#aimes').replaceChildren(...list.map(x => {
        const row = el('div', '', 'row');
        row.append(el('span', (x.nom || 'Anonyme') + ' — ' + x.article), el('b', '★'.repeat(x.note)));
        return row;
      }));
      if (!list.length) $('#aimes').textContent = 'Aucune note pour le moment.';
    } catch (e) { $('#aimes').textContent = 'Exécutez Base/3-aimes.sql dans Supabase pour voir cette liste.'; }
  } catch (e) { $('#msg').textContent = e.message; }
}
$('#login').onsubmit = async e => {
  e.preventDefault();
  $('#msg').textContent = 'Connexion…';
  try {
    const r = await fetch(SB + '/auth/v1/token?grant_type=password', { method: 'POST', headers: { apikey: KEY, 'Content-Type': 'application/json' }, body: JSON.stringify({ email: $('#mail').value.trim(), password: $('#pass').value }) });
    if (!r.ok) throw 0;
    const session = await r.json();
    token = session.access_token;
    if ($('#rester').checked) localStorage.setItem('rester', session.refresh_token);
    else localStorage.removeItem('rester');
    sessionStorage.setItem('jeton', token);
    $('#pass').value = '';
    load();
  } catch (err) { $('#msg').textContent = 'Connexion impossible. Vérifiez l’e-mail et le mot de passe.'; }
};
$('#out').onclick = () => {
  // Déconnexion volontaire : on oublie l'appareil et on annule la session
  fetch(SB + '/auth/v1/logout?scope=local', { method: 'POST', headers: { apikey: KEY, Authorization: 'Bearer ' + token } }).catch(() => {});
  localStorage.removeItem('rester');
  logout(); $('#msg').textContent = '';
};
$('#days').onchange = $('#reload').onclick = load;
$('#filter').onchange = showComments;
// « Rester connecté » : seul un jeton de renouvellement est gardé, jamais le mot de passe
let renouvellement = null;
function renouveler() {
  const jeton = localStorage.getItem('rester');
  if (!jeton) return Promise.resolve(false);
  return renouvellement ||= (async () => {
    try {
      const r = await fetch(SB + '/auth/v1/token?grant_type=refresh_token', { method: 'POST', headers: { apikey: KEY, 'Content-Type': 'application/json' }, body: JSON.stringify({ refresh_token: jeton }) });
      if (!r.ok) { if (r.status === 400 || r.status === 401) localStorage.removeItem('rester'); return false; }
      const session = await r.json();
      token = session.access_token;
      sessionStorage.setItem('jeton', token);
      localStorage.setItem('rester', session.refresh_token);
      return true;
    } catch (e) { return false; } // hors connexion : on réessaiera
    finally { renouvellement = null; }
  })();
}
setInterval(() => { if (token) renouveler(); }, 45 * 60 * 1000);
renouveler().then(() => { if (token) load(); });

// Profil de l'auteur
let photo = null, filled = false;
async function loadProfile() {
  if (filled) return;
  const r = await fetch(SB + '/rest/v1/profil?id=eq.1&select=*', { headers: { apikey: KEY } });
  if (!r.ok) { $('#pmsg').textContent = 'Exécutez d’abord Base/4-profil.sql dans Supabase.'; return; }
  const p = (await r.json())[0] || {};
  $('#nom').value = p.nom || ''; $('#bio').value = p.bio || ''; $('#contact').value = p.email || '';
  photo = p.photo || null;
  if (photo) $('#apercu').src = photo;
  filled = true;
}
$('#photo').onchange = async e => {
  const file = e.target.files[0];
  if (!file) return;
  try {
    const img = await createImageBitmap(file), side = Math.min(img.width, img.height);
    const c = document.createElement('canvas'); c.width = c.height = 320;
    c.getContext('2d').drawImage(img, (img.width - side) / 2, (img.height - side) / 2, side, side, 0, 0, 320, 320);
    $('#apercu').src = photo = c.toDataURL('image/jpeg', 0.85);
  } catch (err) { $('#pmsg').textContent = 'Image illisible. Choisissez une photo JPEG ou PNG.'; }
};
$('#profil').onsubmit = async e => {
  e.preventDefault();
  $('#pmsg').textContent = 'Enregistrement…';
  try {
    localStorage.removeItem('profil_date');
    const r = await fetch(SB + '/rest/v1/profil', { method: 'POST', headers: { apikey: KEY, Authorization: 'Bearer ' + token, 'Content-Type': 'application/json', Prefer: 'resolution=merge-duplicates,return=minimal' }, body: JSON.stringify({ id: 1, nom: $('#nom').value.trim(), bio: $('#bio').value.trim(), email: $('#contact').value.trim(), photo }) });
    $('#pmsg').textContent = r.ok ? 'Profil enregistré.' : r.status === 401 ? 'Session expirée, reconnectez-vous.' : 'Enregistrement impossible (erreur ' + r.status + ').';
  } catch (err) { $('#pmsg').textContent = 'Enregistrement impossible. Vérifiez la connexion.'; }
};

// Abonnés à la lettre d'information
let mails = [];
async function loadSubscribers() {
  const r = await fetch(SB + '/rest/v1/abonnes?select=email,cree&order=cree.desc', { headers: { apikey: KEY, Authorization: 'Bearer ' + token } });
  if (!r.ok) { $('#abonnes').textContent = 'Exécutez Base/5-lecteurs.sql dans Supabase pour voir cette liste.'; return; }
  const rows = await r.json();
  mails = rows.map(x => x.email);
  $('#abonnes').replaceChildren(...rows.map(x => {
    const a = el('article'), b = el('button', 'Supprimer', 'danger');
    b.onclick = async () => {
      if (!confirm('Supprimer cette adresse ?')) return;
      await fetch(SB + '/rest/v1/abonnes?email=eq.' + encodeURIComponent(x.email), { method: 'DELETE', headers: { apikey: KEY, Authorization: 'Bearer ' + token } });
      loadSubscribers();
    };
    a.append(el('p', x.email), b);
    return a;
  }));
  if (!rows.length) $('#abonnes').textContent = 'Aucun abonné pour le moment.';
}
$('#copymails').onclick = () => navigator.clipboard.writeText(mails.join(', '))
  .then(() => $('#msg').textContent = mails.length + ' adresse(s) copiée(s).')
  .catch(() => $('#msg').textContent = 'Copie impossible sur cet appareil.');

// Comptage des visites de cet appareil (désactivé par défaut)
$('#compter').checked = !!localStorage.getItem('compter');
$('#compter').onchange = async e => {
  if (!e.target.checked) {
    localStorage.removeItem('compter');
    $('#cmsg').textContent = 'Vos visites ne sont plus comptées.';
    return;
  }
  localStorage.setItem('compter', '1');
  $('#cmsg').textContent = 'Test du comptage…';
  try {
    let id = localStorage.getItem('visiteur');
    if (!id) {
      id = Date.now().toString(36) + Math.random().toString(36).slice(2);
      localStorage.setItem('visiteur', id);
    }
    const r = await fetch(SB + '/rest/v1/evenements', { method: 'POST', headers: { apikey: KEY, 'Content-Type': 'application/json', Prefer: 'return=minimal' }, body: JSON.stringify({ type: 'clic', page: 'admin.html', visiteur: id, cible: 'Test du comptage' }) });
    if (!r.ok) throw new Error('erreur ' + r.status + ' : ' + ((await r.json().catch(() => ({}))).message || 'refus de la base'));
    await load();
    $('#cmsg').textContent = 'Comptage actif : le clic de test a été enregistré.';
  } catch (err) { $('#cmsg').textContent = 'Le comptage a échoué (' + err.message + ').'; }
};

// Avis des lecteurs : ceux en attente sont en tête
async function loadReviews() {
  const box = $('#avis_admin'), auth = { apikey: KEY, Authorization: 'Bearer ' + token };
  const r = await fetch(SB + '/rest/v1/avis?select=id,nom,texte,publie,cree&order=publie.asc,cree.desc&limit=200', { headers: auth });
  if (!r.ok) { box.textContent = 'Exécutez Base/7-avis.sql dans Supabase pour gérer les avis.'; return; }
  const rows = await r.json();
  box.replaceChildren(...rows.map(x => {
    const a = el('article');
    a.append(el('b', x.nom), ' ', el('small', (x.publie ? 'Publié' : 'En attente') + ' · ' + new Date(x.cree).toLocaleString('fr-FR')), el('p', x.texte));
    const act = (text, options, cls = '') => {
      const b = el('button', text, cls);
      b.onclick = async () => {
        if (options.method === 'DELETE' && !confirm('Supprimer définitivement cet avis ?')) return;
        b.disabled = true;
        const res = await fetch(SB + '/rest/v1/avis?id=eq.' + x.id, { ...options, headers: { ...auth, 'Content-Type': 'application/json' } }).catch(() => null);
        if (!res?.ok) { $('#msg').textContent = 'Action impossible. Réessayez.'; b.disabled = false; return; }
        loadReviews();
      };
      a.append(b);
    };
    act(x.publie ? 'Masquer' : 'Valider', { method: 'PATCH', body: JSON.stringify({ publie: !x.publie }) });
    act('Supprimer', { method: 'DELETE' }, 'danger');
    return a;
  }));
  if (!rows.length) box.textContent = 'Aucun avis pour le moment.';
}

// Messages de la page Contact
async function loadMessages() {
  const box = $('#messages'), auth = { apikey: KEY, Authorization: 'Bearer ' + token };
  const r = await fetch(SB + '/rest/v1/messages?select=id,nom,email,sujet,texte,cree&order=cree.desc&limit=200', { headers: auth });
  if (!r.ok) { box.textContent = 'Exécutez Base/8-contact.sql dans Supabase pour voir les messages.'; return; }
  const rows = await r.json();
  box.replaceChildren(...rows.map(x => {
    const a = el('article'), link = el('a', 'Répondre à ' + x.email), b = el('button', 'Supprimer', 'danger');
    link.href = 'mailto:' + x.email + '?subject=' + encodeURIComponent('Re : ' + x.sujet);
    b.onclick = async () => {
      if (!confirm('Supprimer définitivement ce message ?')) return;
      b.disabled = true;
      const res = await fetch(SB + '/rest/v1/messages?id=eq.' + x.id, { method: 'DELETE', headers: auth }).catch(() => null);
      if (!res?.ok) { $('#msg').textContent = 'Suppression impossible. Réessayez.'; b.disabled = false; return; }
      loadMessages();
    };
    a.append(el('b', x.sujet), el('br'), el('small', x.nom + ' · ' + new Date(x.cree).toLocaleString('fr-FR')), el('p', x.texte), link, el('br'), b);
    return a;
  }));
  if (!rows.length) box.textContent = 'Aucun message pour le moment.';
}
