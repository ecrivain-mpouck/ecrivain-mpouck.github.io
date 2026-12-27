// Images en ligne. La lettre ou le fichier local reste affiché si la connexion manque.
(() => {
// Avatar dessiné (DiceBear « lorelei », licence CC0) : le même nom donne toujours le même dessin.
// Seul un code calculé à partir du nom est envoyé, pas le nom lui-même.
const code = t => [...t].reduce((h, c) => (h * 31 + c.codePointAt(0)) >>> 0, 7).toString(36);
window.avatar = (box, name) => {
  const i = new Image();
  i.alt = '';
  i.onerror = () => i.remove();
  i.src = 'https://api.dicebear.com/9.x/lorelei/svg?backgroundColor=d9efec&seed=' + code(name.trim().toLowerCase());
  box.append(i);
};
const U = id => 'https://images.unsplash.com/photo-' + id + '?auto=format&fit=crop&w=700&q=80';
const P = s => 'https://picsum.photos/seed/' + s + '/700/525';
const map = {
  post0: U('1517694712202-14dd9538aa97'), post1: U('1506905925346-21bda4d32df4'),
  post2: U('1516035069371-29a1b244cc32'), post3: U('1455390582262-044cdead277a'),
  pop0: U('1499750310107-5fef28a66643'), pop1: P('ville'), pop2: P('comptes'), pop3: P('priorites'),
  insta0: P('carnet'), insta1: P('cafe'), insta2: P('plante'), insta3: P('cote')
};
const swap = () => document.querySelectorAll('img').forEach(i => {
  const local = i.getAttribute('src'), m = local && local.match(/img\/(\w+)\.jpg$/);
  if (!m || !map[m[1]] || i.dataset.local) return;
  i.dataset.local = local;
  i.onerror = () => { i.onerror = null; i.src = local; };
  i.src = map[m[1]];
});
swap();
new MutationObserver(swap).observe(document.body, { childList: true, subtree: true });
})();
