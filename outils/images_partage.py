#!/usr/bin/env python3
"""Crée l'image de partage (1200 × 630) de chaque leçon et de chaque article.

Lancement : python3 outils/images_partage.py   (demande Playwright et Chromium)
Texte de l'image : <meta name="partage:texte" content="Question|Invitation"> si la page en a un,
sinon sa métadescription. La photo d'un article est celle de « image » dans ses données structurées.
"""
import base64, hashlib, html, json, mimetypes, pathlib, re
from playwright.sync_api import sync_playwright

RACINE = pathlib.Path(__file__).resolve().parent.parent
SITE = "https://ecrivain-mpouck.github.io/"
SORTIE = RACINE / "img/partage"
VERSION = "2"   # à changer quand le dessin change, pour refaire toutes les images


def meta(page, nom):
    m = re.search(rf'<meta\s+(?:name|property)="{nom}"\s+content="([^"]*)"', page)
    return html.unescape(m[1]) if m else ""


def donnee(chemin):
    genre = mimetypes.guess_type(chemin.name)[0] or "image/webp"
    return f"data:{genre};base64," + base64.b64encode(chemin.read_bytes()).decode()


def numero_cours(nom):
    liste = (RACINE / "pages/education.html").read_text(encoding="utf-8")
    for case in liste.split('class="edu-case"')[1:]:
        if nom in case:
            m = re.search(r'class="edu-numero">([^<]+)<', case)
            return m[1] if m else "COURS"
    return "COURS"


def categorie(page):
    m = re.search(r'class="art-cat"[^>]*>([^<]+)<', page)
    return html.unescape(m[1]).strip().upper() if m else "ARTICLE"


def dessin(bandeau, titre, texte, photo):
    e = html.escape
    if "|" in texte:
        question, invitation = texte.split("|", 1)
        texte = f"{e(question)}<br><strong>{e(invitation)}</strong>"
    else:
        texte = e(texte)
    image = f'<div class="ph"><img src="{photo}"></div>' if photo else ""
    return f"""<meta charset="utf-8">
<link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;700&family=Source+Serif+4:wght@700&display=swap" rel="stylesheet">
<style>*{{margin:0;box-sizing:border-box}}
body{{width:1200px;height:630px;position:relative;overflow:hidden;font-family:Inter,sans-serif;background:linear-gradient(135deg,#043b35 0,#043b35 12%,#4fdcc4 50%,#043b35 88%)}}
.n{{position:absolute;left:64px;top:38px;font:700 52px "Source Serif 4",Georgia,serif;color:#fff;text-shadow:0 3px 0 #0b5a53}}
.p{{position:absolute;left:0;right:{520 if photo else 90}px;top:128px;bottom:124px;background:#fff;border-radius:0 60px 60px 0;box-shadow:6px 12px 30px #0006;display:flex;flex-direction:column;justify-content:center;padding:0 {44 if photo else 70}px;text-align:center;overflow:hidden}}
h1{{font:700 84px/1.15 "Source Serif 4",Georgia,serif;color:#12877d;overflow-wrap:anywhere}}
p{{margin-top:22px;font-size:{26 if photo else 32}px;line-height:1.45;color:#4a525a;display:-webkit-box;-webkit-box-orient:vertical;-webkit-line-clamp:3;overflow:hidden;flex:none}}
strong{{color:#043b35}}
.ph{{position:absolute;right:40px;top:128px;width:440px;height:378px;display:flex;align-items:center;justify-content:center}}
.ph img{{max-width:100%;max-height:100%;border-radius:28px;box-shadow:0 12px 30px #0006}}
.b{{position:absolute;left:64px;bottom:26px;display:flex;align-items:center;gap:18px;color:#fff;font:700 36px "Source Serif 4",Georgia,serif}}
.b img{{width:72px;height:72px;border-radius:16px}}</style>
<div class="n">{e(bandeau)}</div><div class="p"><h1>{e(titre)}</h1><p>{texte}</p></div>{image}
<div class="b"><img src="{donnee(RACINE / 'img/logo-stylo.webp')}">ÉCRIVAIN-MPOUCK</div>"""


def baliser(page, adresse, alt):
    alt = html.escape(alt)
    page = re.sub(r'[ \t]*<meta\s+(?:property="og:image(?::\w+)?"|name="twitter:(?:card|image(?::alt)?)")[^>]*>\n?', "", page)
    balises = "".join(f'<meta {a}="{n}" content="{v}">\n' for a, n, v in (
        ("property", "og:image", adresse), ("property", "og:image:width", "1200"),
        ("property", "og:image:height", "630"), ("property", "og:image:alt", alt),
        ("name", "twitter:card", "summary_large_image"), ("name", "twitter:image", adresse),
        ("name", "twitter:image:alt", alt)))
    return page.replace("</head>", balises + "</head>", 1)


def main():
    SORTIE.mkdir(parents=True, exist_ok=True)
    suivi = SORTIE / "versions.json"   # contenu de chaque image, pour ne la refaire qu'au besoin
    versions = json.loads(suivi.read_text()) if suivi.exists() else {}
    with sync_playwright() as p:
        navigateur = p.chromium.launch()
        onglet = navigateur.new_page(viewport={"width": 1200, "height": 630})
        for fichier in sorted((RACINE / "lecon").glob("*.html")) + sorted((RACINE / "articles").glob("*.html")):
            page = fichier.read_bytes().decode("utf-8")
            trouve = re.search(r"<h1[^>]*>(.*?)</h1>", page, re.S)
            if not trouve or "noindex" in meta(page, "robots"):
                continue
            titre = " ".join(html.unescape(re.sub(r"<[^>]+>", "", trouve[1])).split())
            lecon = fichier.parent.name == "lecon"
            bandeau = numero_cours(fichier.name) if lecon else categorie(page)
            texte = meta(page, "partage:texte") or meta(page, "description")
            photo = None
            m = None if lecon else re.search(r'"image":\s*"' + re.escape(SITE) + r'([^"]+)"', page)
            if m and (RACINE / m[1]).is_file():
                photo = RACINE / m[1]
            marque = hashlib.sha1("\n".join((VERSION, bandeau, titre, texte)).encode()
                                  + (photo.read_bytes() if photo else b"")).hexdigest()[:8]
            nom = f"{fichier.stem}.jpg"   # adresse fixe : Google garde la même image
            if versions.get(nom) != marque or not (SORTIE / nom).exists():
                onglet.set_content(dessin(bandeau, titre, texte, photo and donnee(photo)), wait_until="load")
                onglet.evaluate("""async () => { await document.fonts.ready;
                    const c = document.querySelector('.p'), h = c.querySelector('h1');
                    for (let t = 84; t > 34 && h.offsetHeight + c.querySelector('p').offsetHeight + 60 > c.clientHeight; t -= 2)
                        h.style.fontSize = t + 'px'; }""")
                onglet.screenshot(path=str(SORTIE / nom), type="jpeg", quality=88)
                versions[nom] = marque
                print("Image créée :", nom)
            alt = f"{titre}, {'cours de français' if lecon else 'article'} sur ÉCRIVAIN-MPOUCK"
            nouvelle = baliser(page, SITE + "img/partage/" + nom, alt)
            if nouvelle != page:
                fichier.write_bytes(nouvelle.encode("utf-8"))
        navigateur.close()
    suivi.write_text(json.dumps(versions, indent=1, sort_keys=True) + "\n")


if __name__ == "__main__":
    main()
