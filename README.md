# La porte de la Rue des Jeux

Cette branche contient la petite page publiée sur https://rue-des-jeux.web.app/ (Firebase Hosting).
Tout le reste du site est dans la branche `main`, publiée par GitHub Pages.

Pour la publier avec une copie du contenu (secours si GitHub Pages ne répond pas), dans Cloud Shell :

    git clone -b porte --depth 1 https://github.com/nathancalice82-ux/rue-des-jeux rue
    cd rue && bash tout.sh

La page d'entrée seule : `firebase deploy --only hosting --project rue-des-jeux`

Les règles de la base (`firestore.rules`) et leurs essais :

    firebase emulators:exec --only firestore --project demo-rue --config firebase-essai.json "node essais/regles.mjs"
    firebase deploy --only firestore:rules --project rue-des-jeux --config firebase-regles.json
