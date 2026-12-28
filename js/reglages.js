// Masque sur le site ce qui est désactivé dans la page admin
addEventListener("load", async () => {
  try {
    const r = await fetch("https://xofdganijxuroxfeefsw.supabase.co/rest/v1/reglages?select=cle,actif", {
      headers: { apikey: "sb_publishable_2XRqp7wOPfjsSjyQgBcl9A_xsNrgvyh" },
    });
    if (!r.ok) return;
    const cibles = {
      commentaires_actifs: "#comment",
    };
    for (const { cle, actif } of await r.json()) {
      if (actif || !cibles[cle]) continue;
      document.querySelectorAll(cibles[cle]).forEach((e) => (e.style.display = "none"));
    }
  } catch {}
});
