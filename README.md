# La porte de la Rue des Jeux

Cette branche contient la petite page publiée sur https://rue-des-jeux.web.app/ (Firebase Hosting).
Tout le reste du site est dans la branche `main`, publiée par GitHub Pages.

Pour la publier, dans Cloud Shell :

    git clone -b porte --depth 1 https://github.com/nathancalice82-ux/rue-des-jeux rue
    cd rue && firebase deploy --only hosting --project rue-des-jeux
