#!/bin/bash
# Publie tout le site (page d'entrée et contenu) sur Firebase Hosting, en attendant que GitHub Pages soit activé.
# Gratuit mais petit : 360 Mo de téléchargements par jour. Ensuite, revenir à : firebase deploy --only hosting --project rue-des-jeux
set -e; cd "$(dirname "$0")"; rm -rf tout
git clone -q --depth 1 https://github.com/nathancalice82-ux/rue-des-jeux tout; rm -rf tout/.git
sed 's#https://nathancalice82-ux.github.io/rue-des-jeux/#https://rue-des-jeux.web.app/#g' porte/index.html > tout/index.html; cp tout/index.html tout/404.html
grep -o '<base[^>]*>' tout/index.html; du -sh tout
firebase deploy --only hosting --project rue-des-jeux --config firebase-tout.json
