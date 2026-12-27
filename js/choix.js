// Remplace les listes déroulantes du téléphone par des boutons visibles dans la page
document.querySelectorAll('select').forEach(s => {
  const box = document.createElement('div');
  box.style.cssText = 'display:flex;flex-wrap:wrap;gap:6px;flex:1 0 100%;margin:6px 0';
  box.setAttribute('role', 'group');
  box.setAttribute('aria-label', s.getAttribute('aria-label') || 'Choix');
  const paint = () => [...box.children].forEach((b, i) => {
    const on = i === s.selectedIndex;
    b.setAttribute('aria-pressed', on);
    b.style.background = on ? '#0f766e' : '#fff';
    b.style.color = on ? '#fff' : '#222';
  });
  [...s.options].forEach((o, i) => {
    const b = document.createElement('button');
    b.type = 'button';
    b.textContent = o.textContent;
    b.style.cssText = 'width:auto;margin:0;padding:8px 10px;border:1px solid #ccd1d6;border-radius:20px;font:inherit;cursor:pointer';
    b.onclick = () => {
      if (s.selectedIndex === i) return;
      s.selectedIndex = i;
      s.dispatchEvent(new Event('input', { bubbles: true }));
      s.dispatchEvent(new Event('change', { bubbles: true }));
    };
    box.append(b);
  });
  s.addEventListener('change', paint);
  s.style.display = 'none';
  s.after(box);
  paint();
});
