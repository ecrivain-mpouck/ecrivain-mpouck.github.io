#!/usr/bin/env python3
"""Contrôle du projet avant mise en ligne : python3 outils/verifier.py"""
import re, sys, glob, html, pathlib
os_racine = pathlib.Path(__file__).resolve().parent.parent
lire = lambda p: (os_racine / p).read_text(encoding="utf-8")
erreurs = []
def verifier(ok, message):
    if not ok: erreurs.append(message)

js = lire("js/articles.js")
fiches = {t: (c, i, u) for t, c, i, u in re.findall(r'"([^"]+)":\{cat:"([^"]+)",img:"([^"]+)",url:"([^"]+)"\}', js)}
titres = re.findall(r'\["((?:[^"\\]|\\.)*)","', js.split("window.DEMO")[0])
pages = sorted("articles/" + pathlib.Path(p).name for p in glob.glob(str(os_racine / "articles/*.html")))

for t in titres: verifier(t in fiches, f"Fiche absente dans window.DEMO : {t}")
for p in pages: verifier(any(f[2] == p for f in fiches.values()), f"Article sans fiche : {p}")
accueil, blog = lire("index.html"), lire("pages/blog.html")
for t, (cat, img, url) in fiches.items():
    verifier(t in titres, f"Titre absent de la liste articles : {t}")
    verifier((os_racine / img.lstrip("/")).exists(), f"Image manquante : {img}")
    if url not in pages:
        erreurs.append(f"Page manquante : {url}"); continue
    page = lire(url)
    h1 = re.search(r"<h1[^>]*>(.*?)</h1>", page, re.S)
    verifier(h1 and html.unescape(h1.group(1)).strip() == t, f"Titre <h1> différent : {url}")
    for element in ("art-layout", 'class="art-side"', 'id="newsletter"', 'id="alire"', "js/article.js"):
        verifier(element in page, f"{element} manque dans {url}")
    for fichier in ("sitemap.xml", "llms.txt"):
        verifier(url in lire(fichier), f"{url} manque dans {fichier}")
    verifier(url.split("/")[1] in blog, f"Carte absente du blog : {url}")

verifier(len(re.findall(r'href="pages/blog\.html#cat=[^"]*"><span>', accueil)) == 8, "Accueil : le panneau Catégories doit contenir 8 catégories")

cartes = re.findall(r'<article class="post pcard">.*?</article>', accueil, re.S)
verifier(len(cartes) == 4, f"Accueil : {len(cartes)} cartes au lieu de 4")
for c in cartes:
    verifier('class="stats"' in c and "<button>" in c and 'class="badge"' in c, "Accueil : une carte n'a pas le design complet")

if erreurs:
    print("À corriger :\n- " + "\n- ".join(erreurs)); sys.exit(1)
print("Tout est conforme.")
