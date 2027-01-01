#!/usr/bin/env python3
"""Copie les notes et les commentaires publiés (Supabase) dans le HTML des articles.

Lancement : python3 outils/referencement.py
Si Supabase ne répond pas, aucune page n'est modifiée.
"""
import datetime as dt, html, json, pathlib, re, urllib.parse, urllib.request

RACINE = pathlib.Path(__file__).resolve().parent.parent
MOIS = "janv. févr. mars avril mai juin juillet août sept. oct. nov. déc.".split()
CONGO = dt.timezone(dt.timedelta(hours=1))


def api(chemin, corps=None):
    """Appelle Supabase avec la même adresse et la même clé publique que le site."""
    js = (RACINE / "js/stats.js").read_text(encoding="utf-8")
    url = re.search(r'SB_URL="([^"]+)"', js).group(1)
    cle = re.search(r'SB_KEY="([^"]+)"', js).group(1)
    donnees = None if corps is None else json.dumps(corps).encode()
    requete = urllib.request.Request(url + chemin, data=donnees,
                                     headers={"apikey": cle, "Content-Type": "application/json"})
    with urllib.request.urlopen(requete, timeout=30) as reponse:
        return json.load(reponse)


def bloc(page, nom, contenu, avant):
    """Remplace le bloc balisé « nom », ou l'insère avant le repère « avant »."""
    page = re.sub(rf"<!--ref:{nom}-->.*?<!--/ref:{nom}-->\n?", "", page, flags=re.S)
    if not contenu:
        return page
    if avant not in page:
        raise SystemExit(f"Repère introuvable : {avant}")
    return page.replace(avant, f"<!--ref:{nom}-->{contenu}<!--/ref:{nom}-->\n{avant}", 1)


def commentaire_html(c):
    e = html.escape
    nom = (c.get("nom") or "").strip() or "Anonyme"
    date = dt.datetime.fromisoformat(c["cree"].replace("Z", "+00:00"))
    d = date.astimezone(CONGO)
    lisible = f"{'1er' if d.day == 1 else d.day} {MOIS[d.month - 1]} {d.year} à {d:%H:%M}"
    return (f'<article class="com"><div class="com-head">'
            f'<span class="com-avatar" aria-hidden="true">{e(nom[0].upper())}</span>'
            f'<div><b>{e(nom)}</b><time datetime="{e(c["cree"])}">{lisible}</time></div></div>'
            f'<p>{e(c["texte"])}</p></article>')


def texte_note(note, total):
    if note in (None, ""):
        return ""
    texte = f"Note moyenne : {str(note).replace('.', ',')}/5"
    if total:
        texte += " · " + ("1 personne a noté" if total == 1 else f"{total} personnes ont noté") + " cet article."
    return texte


def donnees_structurees(page, commentaires):
    motif = re.compile(r'(<script type="application/ld\+json">)(.*?)(</script>)', re.S)
    trouve = motif.search(page)
    if not trouve:
        return page
    ancien = json.loads(trouve.group(2))
    nouveau = {k: v for k, v in ancien.items() if k not in ("comment", "commentCount")}
    if commentaires:
        nouveau["commentCount"] = len(commentaires)
        nouveau["comment"] = [{
            "@type": "Comment",
            "author": {"@type": "Person", "name": (c.get("nom") or "").strip() or "Anonyme"},
            "dateCreated": c["cree"],
            "text": c["texte"],
        } for c in commentaires]
    if nouveau == ancien:
        return page
    # « < » est codé pour qu'un commentaire ne puisse pas fermer la balise <script>
    code = json.dumps(nouveau, ensure_ascii=False, indent=2).replace("<", "\\u003c")
    return page[:trouve.start(2)] + "\n" + code + "\n" + page[trouve.end(2):]


def transformer(page, commentaires, note, total):
    liste = "".join(commentaire_html(c) for c in commentaires)
    page = bloc(page, "commentaires", f'<div id="comments">{liste}</div>' if liste else "",
                '<form id="comment">')
    # Le message « Aucun commentaire » est caché quand il y en a
    cache = " hidden" if commentaires else ""
    page = re.sub(r"<p(?: hidden)?>(?=Aucun commentaire publié)", f"<p{cache}>", page)
    texte = texte_note(note, total)
    page = bloc(page, "note", f'<p id="nb-notes">{texte}</p>' if texte else "", '<div class="art-tags"')
    return donnees_structurees(page, commentaires)


def main():
    stats = {s["article"]: s for s in api("rpc/statistiques", {})}
    try:
        totaux = {n["article"]: n["total"] for n in api("rpc/nombres_notes", {})}
    except urllib.error.HTTPError as erreur:
        if erreur.code != 404:
            raise
        print("Attention : exécutez Base/11-nombre-notes.sql pour afficher le nombre de votants.")
        totaux = {}

    a_ecrire = []
    for fichier in sorted((RACINE / "articles").glob("*.html")):
        page = fichier.read_bytes().decode("utf-8")
        titre = html.unescape(re.search(r"<h1[^>]*>(.*?)</h1>", page, re.S).group(1)).strip()
        commentaires = api("commentaires?select=nom,texte,cree&publie=eq.true&order=cree.desc&article=eq."
                           + urllib.parse.quote(titre, safe=""))
        nouvelle = transformer(page, commentaires, stats.get(titre, {}).get("note"), totaux.get(titre, 0))
        if nouvelle != page:
            a_ecrire.append((fichier, nouvelle))

    # On n'écrit qu'une fois toutes les réponses reçues
    for fichier, nouvelle in a_ecrire:
        fichier.write_bytes(nouvelle.encode("utf-8"))
        print("Mis à jour :", fichier.name)
    print(f"{len(a_ecrire)} page(s) modifiée(s).")


if __name__ == "__main__":
    main()
