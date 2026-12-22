#!/bin/bash
# Publie la page d'entrée ET une copie du contenu sur Firebase Hosting. La page prend le contenu sur GitHub Pages s'il répond, sinon cette copie.
# La copie est gratuite mais petite : 360 Mo de téléchargements par jour. La republier après chaque changement du site, pour que les deux aillent ensemble.
set -e; cd "$(dirname "$0")"; rm -rf tout
git clone -q --depth 1 https://github.com/nathancalice82-ux/rue-des-jeux tout; rm -rf tout/.git
cp porte/* tout/; cp tout/index.html tout/404.html
grep -o '<base[^>]*>' tout/index.html; du -sh tout
firebase deploy --only hosting --project rue-des-jeux --config firebase-tout.json
