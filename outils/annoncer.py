#!/usr/bin/env python3
"""Envoie les nouveaux articles aux abonnés (lancé par GitHub, voir .github/workflows/annonces.yml)."""
import os, re, sys, json, html, time, glob, pathlib, smtplib, urllib.request, urllib.parse
from email.message import EmailMessage
from email.utils import formataddr

SITE = "https://ecrivain-mpouck.github.io/"
BASE = "https://xofdganijxuroxfeefsw.supabase.co/rest/v1/"
RACINE = pathlib.Path(__file__).resolve().parent.parent
MAXIMUM = 400  # par passage : Gmail limite à environ 500 destinataires par jour

def api(chemin, donnees=None, methode="GET", prefer=None):
    cle = os.environ["SUPABASE_CLE_SECRETE"].strip()
    entetes = {"apikey": cle, "Content-Type": "application/json", "User-Agent": "annonces-mpouck"}
    if cle.startswith("eyJ"):
        entetes["Authorization"] = "Bearer " + cle
    if prefer:
        entetes["Prefer"] = prefer
    corps = json.dumps(donnees).encode() if donnees is not None else None
    requete = urllib.request.Request(BASE + chemin, data=corps, headers=entetes, method=methode)
    with urllib.request.urlopen(requete, timeout=30) as reponse:
        texte = reponse.read().decode()
    return json.loads(texte) if texte else None

def tout(chemin):
    lignes, debut = [], 0
    while True:
        lot = api(f"{chemin}&limit=1000&offset={debut}")
        lignes += lot
        if len(lot) < 1000:
            return lignes
        debut += 1000

def lire_article(url):
    page = (RACINE / url).read_text(encoding="utf-8")
    titre = re.search(r"<h1[^>]*>(.*?)</h1>", page, re.S)
    resume = re.search(r'<meta\s+name="description"\s+content="([^"]*)"', page)
    date = re.search(r'<time datetime="([^"]+)"', page)
    if not titre:
        return None
    return {"url": url, "date": date[1] if date else "",
            "titre": " ".join(html.unescape(re.sub("<[^>]+>", "", titre[1])).split()),
            "resume": html.unescape(resume[1]).strip() if resume else ""}

def en_ligne(url, essais=20):
    for _ in range(essais):
        try:
            with urllib.request.urlopen(SITE + url, timeout=30) as reponse:
                if reponse.status == 200:
                    return True
        except OSError:
            pass
        time.sleep(30)
    return False

def message(article, adresse, jeton, expediteur):
    lien = SITE + article["url"]
    retrait = SITE + "pages/desabonnement.html?code=" + jeton
    m = EmailMessage()
    m["Subject"] = "Nouvel article : " + article["titre"]
    m["From"] = formataddr(("ÉCRIVAIN-MPOUCK", expediteur))
    m["To"] = adresse
    m["List-Unsubscribe"] = f"<{retrait}>"
    m.set_content(f"Bonjour,\n\nUn nouvel article est en ligne sur ÉCRIVAIN-MPOUCK.\n\n"
                  f"{article['titre']}\n\n{article['resume']}\n\nLire l'article : {lien}\n\n"
                  f"--\nVous recevez ce message car vous êtes abonné(e) au blog.\nSe désabonner : {retrait}\n")
    return m

def connexion():
    serveur = smtplib.SMTP_SSL("smtp.gmail.com", 465, timeout=60)
    serveur.login(os.environ["GMAIL_ADRESSE"].strip(), os.environ["GMAIL_MOT_DE_PASSE"].replace(" ", "").strip())
    return serveur

def main():
    essai = os.environ.get("ESSAI") == "true"
    expediteur = os.environ["GMAIL_ADRESSE"].strip()
    articles = [a for a in (lire_article("articles/" + pathlib.Path(p).name)
                            for p in glob.glob(str(RACINE / "articles/*.html"))) if a]
    annonces = {a["url"]: a["terminee"] for a in tout("annonces?select=url,terminee&order=url")}
    nouveaux = sorted((a for a in articles if not annonces.get(a["url"])), key=lambda a: a["date"])

    if essai:
        article = (nouveaux or sorted(articles, key=lambda a: a["date"]))[-1]
        with connexion() as serveur:
            serveur.send_message(message(article, expediteur, "00000000-0000-0000-0000-000000000000", expediteur))
        print("Essai réussi : un message a été envoyé à votre propre adresse Gmail.")
        return
    if not nouveaux:
        print("Aucun nouvel article à annoncer.")
        return

    abonnes = tout("abonnes?select=email,jeton&order=email")
    if not abonnes:
        print("Aucun abonné.")
        return
    reste, echecs = MAXIMUM, 0
    for article in nouveaux:
        if not en_ligne(article["url"]):
            print("Pas encore en ligne, réessai plus tard :", article["url"])
            continue
        deja = {e["email"] for e in tout("envois?select=email&order=email&url=eq." + urllib.parse.quote(article["url"], safe=""))}
        a_envoyer = [a for a in abonnes if a["email"] not in deja]
        if article["url"] not in annonces:
            api("annonces", {"url": article["url"]}, "POST", "resolution=ignore-duplicates,return=minimal")
        lot = a_envoyer[:reste]
        rates, envoyes = 0, 0
        if lot:
            serveur = connexion()
            for abonne in lot:
                try:
                    serveur.send_message(message(article, abonne["email"], abonne["jeton"], expediteur))
                except smtplib.SMTPRecipientsRefused:
                    rates += 1  # adresse refusée : on continue avec les autres
                    continue
                api("envois", {"url": article["url"], "email": abonne["email"]}, "POST", "return=minimal")
                envoyes += 1
                time.sleep(2)
            serveur.quit()
        reste -= len(lot)
        echecs += rates
        print(f"{article['titre']} : {envoyes} envoyé(s), {rates} refusé(s).")
        if len(lot) == len(a_envoyer):
            api("annonces?url=eq." + urllib.parse.quote(article["url"], safe=""), {"terminee": True}, "PATCH", "return=minimal")
    if echecs:
        print("Certaines adresses sont refusées : vérifiez la liste des abonnés.")

if __name__ == "__main__":
    main()
