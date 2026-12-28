(() => {
  const URL_ = SB + "/rest/v1/reglages", zone = document.querySelector("#reglages"), msg = document.querySelector("#rmsg");
  const titres = {
    commentaires_actifs: "Autoriser les commentaires",
    commentaires_auto: "Publier les commentaires automatiquement (décoché : je valide)",
  };
  const entetes = () => ({ apikey: KEY, Authorization: "Bearer " + sessionStorage.getItem("jeton"), "Content-Type": "application/json", Prefer: "return=representation" });
  async function charger() {
    msg.textContent = "Chargement…";
    const r = await fetch(URL_ + "?select=cle,actif", { headers: entetes() }).catch(() => null);
    if (!r?.ok) return (msg.textContent = "Exécutez Base/10-reglages.sql dans Supabase, puis rouvrez cette rubrique.");
    const etat = Object.fromEntries((await r.json()).map((l) => [l.cle, l.actif]));
    zone.replaceChildren(...Object.entries(titres).map(([cle, titre]) => {
      const l = document.createElement("label"), c = document.createElement("input");
      l.className = "check-row";
      c.type = "checkbox";
      c.checked = !!etat[cle];
      c.onchange = async () => {
        c.disabled = true;
        const s = await fetch(URL_ + "?cle=eq." + cle, { method: "PATCH", headers: entetes(), body: JSON.stringify({ actif: c.checked }) }).catch(() => null);
        const ok = s?.ok && (await s.json()).length;
        if (!ok) c.checked = !c.checked;
        msg.textContent = ok ? "Enregistré." : "Non enregistré. Reconnectez-vous puis réessayez.";
        c.disabled = false;
      };
      l.append(c, " " + titre);
      return l;
    }));
    msg.textContent = "";
  }
  document.querySelector('[data-vue="v-reg"]').addEventListener("click", charger);
})();
