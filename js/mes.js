// Commentaires du lecteur : suivi et modification depuis le même appareil
addEventListener('DOMContentLoaded', () => {
  const form = document.querySelector('#comment');
  if (!form) return;
  const title = document.querySelector('.art h1').textContent.trim();
  const msg = document.querySelector('#cmsg');
  const mk = (tag, text = '', cls = '') => { const e = document.createElement(tag); e.textContent = text; e.className = cls; return e; };
  const keys = () => { try { return JSON.parse(localStorage.getItem('mes-jetons')) || []; } catch (e) { return []; } };
  const box = mk('div');
  box.id = 'mine';
  form.before(box);

  const show = async () => {
    if (!keys().length || box.querySelector('textarea')) return;
    try {
      const r = await sb('rpc/mes_commentaires', { p_article: title, p_jetons: keys() });
      if (!r.ok) return;
      const rows = await r.json();
      box.replaceChildren(...(rows.length ? [mk('h3', 'Vos commentaires')] : []), ...rows.map(card));
    } catch (e) {}
  };
  const card = c => {
    const a = mk('article', '', 'com'), text = mk('p', c.texte), edit = mk('button', 'Modifier', 'btn');
    a.append(mk('small', c.publie ? 'Publié' : 'Non publié'), text, edit);
    edit.type = 'button';
    edit.onclick = () => {
      const area = mk('textarea'), ok = mk('button', 'Enregistrer', 'btn'), cancel = mk('button', 'Annuler', 'btn'), status = mk('small');
      area.value = c.texte; area.maxLength = 2000; area.rows = 4;
      ok.type = cancel.type = 'button';
      status.setAttribute('role', 'status');
      a.replaceChildren(area, ok, cancel, status);
      area.focus();
      cancel.onclick = () => a.replaceWith(card(c));
      ok.onclick = async () => {
        const value = area.value.trim();
        if (!value) return;
        if (value === c.texte) return a.replaceWith(card(c));
        ok.disabled = true;
        try {
          const r = await sb('rpc/modifier_commentaire', { p_jeton: c.jeton, p_texte: value });
          if (!r.ok) throw r.status;
          a.replaceWith(card({ ...c, texte: value }));
          msg.textContent = 'Modification enregistrée.';
          dispatchEvent(new Event('online')); // actualise la liste publique
        } catch (e) { status.textContent = 'Modification impossible. Réessayez.'; ok.disabled = false; }
      };
    };
    return a;
  };

  const before = form.onsubmit;
  form.onsubmit = async e => {
    e.preventDefault();
    const [nom, email] = form.querySelectorAll('input'), texte = form.querySelector('textarea'), btn = form.querySelector('button');
    const jeton = Array.from(crypto.getRandomValues(new Uint8Array(16)), n => n.toString(16).padStart(2, '0')).join('');
    btn.disabled = true;
    try {
      const r = await sb('rpc/commenter', { p_article: title, p_nom: nom.value.trim(), p_email: email.value.trim(), p_texte: texte.value.trim(), p_jeton: jeton });
      if (r.status === 404) { btn.disabled = false; return before.call(form, e); } // Base/6-modifier.sql pas encore installé
      if (!r.ok) throw r.status;
      try { localStorage.setItem('mes-jetons', JSON.stringify([jeton, ...keys()].slice(0, 50))); } catch (err) {}
      form.reset();
      msg.textContent = 'Merci, votre commentaire est envoyé. Vous pouvez le modifier ci-dessus.';
      await show();
      dispatchEvent(new Event('online'));
    } catch (err) { msg.textContent = 'Envoi impossible. Réessayez plus tard.'; }
    btn.disabled = false;
  };
  addEventListener('online', show);
  show();
});
