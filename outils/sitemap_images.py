#!/usr/bin/env python3
"""Ajoute à sitemap.xml les images affichées dans chaque page (balises image:image)."""
import html, json, pathlib, re, urllib.parse

RACINE = pathlib.Path(__file__).resolve().parent.parent
SITE = "https://ecrivain-mpouck.github.io/"
IGNORER = ("logo", "favicon", "apple-touch", "auteur.svg")   # décor du site


def images(adresse):
    chemin = adresse[len(SITE):] or "index.html"
    fichier = RACINE / (chemin + "index.html" if chemin.endswith("/") else chemin)
    if not fichier.is_file():
        return []
    page = fichier.read_text(encoding="utf-8")
    sources = re.findall(r'<img\b[^>]*?\ssrc="([^"]+)"', re.sub(r"<script.*?</script>", "", page, flags=re.S))
    sources += re.findall(r'"image":\s*"([^"]+)"', page)
    trouvees = []
    for source in sources:
        url = urllib.parse.urljoin(adresse, html.unescape(source))
        if (url.startswith(SITE + "img/") and url not in trouvees
                and not any(m in url for m in IGNORER)
                and (RACINE / urllib.parse.unquote(url[len(SITE):])).is_file()):
            trouvees.append(url)
    return trouvees


def main():
    plan = RACINE / "sitemap.xml"
    texte = plan.read_text(encoding="utf-8")
    texte = re.sub(r"<image:image>.*?</image:image>", "", texte, flags=re.S)
    if "xmlns:image=" not in texte:
        texte = texte.replace("<urlset ", '<urlset xmlns:image="http://www.google.com/schemas/sitemap-image/1.1" ', 1)

    def completer(bloc):
        adresse = html.unescape(re.search(r"<loc>([^<]+)</loc>", bloc[0])[1])
        ajout = "".join(f"<image:image><image:loc>{html.escape(u)}</image:loc></image:image>" for u in images(adresse))
        return bloc[0].replace("</url>", ajout + "</url>")

    plan.write_text(re.sub(r"<url>.*?</url>", completer, texte, flags=re.S), encoding="utf-8")


if __name__ == "__main__":
    main()
