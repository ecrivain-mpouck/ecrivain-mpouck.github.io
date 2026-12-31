#!/usr/bin/env python3
"""Envoie un e-mail à l'auteur quand un avis, un commentaire ou un message arrive."""
import os, json, smtplib, pathlib
from email.message import EmailMessage
from annoncer import api, tout, SITE

ETAT = pathlib.Path(".notif/vus.json")
SOURCES = {"avis": ("Avis à valider", "avis?select=*&publie=eq.false"),
           "commentaires": ("Commentaire à valider", "commentaires?select=*&publie=eq.false"),
           "messages": ("Nouveau message", "messages?select=*")}

premier = not ETAT.exists()
vus = set() if premier else set(json.loads(ETAT.read_text()))
actuels, lignes = set(), []
for table, (titre, chemin) in SOURCES.items():
    for x in tout(chemin + "&order=cree.asc"):
        cle = f"{table}:{x.get('id') or x.get('cree')}"
        actuels.add(cle)
        if cle not in vus and not (premier and table == "messages"):
            texte = str(x.get("texte") or x.get("message") or "")[:300]
            lignes.append(f"{titre} — {x.get('nom') or 'Anonyme'}\n{texte}")

if lignes:
    moi = os.environ["GMAIL_ADRESSE"].strip()
    m = EmailMessage()
    m["From"] = m["To"] = moi
    m["Subject"] = f"🔔 {len(lignes)} élément(s) en attente sur ÉCRIVAIN-MPOUCK"
    m.set_content("\n\n".join(lignes) + f"\n\nApprouver : {SITE}admin.html\n")
    with smtplib.SMTP_SSL("smtp.gmail.com", 465, timeout=30) as s:
        s.login(moi, os.environ["GMAIL_MOT_DE_PASSE"].replace(" ", ""))
        s.send_message(m)

# enregistré seulement après un envoi réussi
if premier or actuels != vus:
    ETAT.parent.mkdir(exist_ok=True)
    ETAT.write_text(json.dumps(sorted(actuels)))
    with open(os.environ.get("GITHUB_OUTPUT", os.devnull), "a") as f:
        f.write("change=1\n")
print(len(lignes), "notification(s)")
