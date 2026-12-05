# Site web TKD Team Ying Sheng

En ligne : https://jjponciano.github.io/tkd-team-ying-sheng/ (GitHub Pages, branche `main`, dossier racine). Chaque push sur `main` met le site à jour en une à deux minutes.

Site statique bilingue (allemand par défaut, anglais via le drapeau), sans framework ni étape de build. Il suffit de déposer ces fichiers chez un hébergeur de pages statiques.

```
index.html          Accueil : présentation, horaires, entraîneurs, chronique, adhésion, contact
pruefung.html       Passages de grades : déroulement, système de ceintures, prochain examen, tarifs
anmeldung.html      Informations et formulaire d'inscription au passage de grade
impressum.html      Mentions légales (obligatoires en Allemagne, § 5 DDG)
datenschutz.html    Politique de confidentialité (modèle)
assets/css/         Feuille de style
assets/js/config.js Réglages modifiables : e-mail, clé du formulaire, prochain examen, galerie
assets/js/i18n-en.js Traductions anglaises
assets/js/main.js   Changement de langue, menu mobile, formulaire, galerie
assets/fonts/       Polices hébergées localement (pas de Google Fonts, conforme RGPD)
assets/img/         Logo, favicon, dossier gallery/ pour les photos
tools/check-i18n.mjs Vérifie qu'aucune traduction ne manque
```

## 1. Déployer gratuitement sur GitHub Pages (recommandé)

1. Créer un compte sur github.com (gratuit).
2. Nouveau dépôt **public**, par exemple `tkd-ying-sheng`. Le plan gratuit exige un dépôt public pour Pages.
3. Bouton **Add file > Upload files** : glisser **le contenu** de ce dossier (pas le dossier lui-même), y compris le fichier caché `.nojekyll`. Valider avec **Commit changes**.
4. **Settings > Pages** : Source = *Deploy from a branch*, Branch = `main`, dossier `/ (root)`, **Save**.
5. Après une à deux minutes, le site est en ligne sur `https://<utilisateur>.github.io/tkd-ying-sheng/`.

Pour une adresse plus courte, nommer le dépôt `<utilisateur>.github.io` : le site sera alors à la racine de ce domaine.

Avec git en ligne de commande :

```bash
cd site
git init && git add . && git commit -m "Site TKD Team Ying Sheng"
git branch -M main
git remote add origin https://github.com/<utilisateur>/tkd-ying-sheng.git
git push -u origin main
```

### Nom de domaine propre (facultatif)

Un domaine comme `tkd-yingsheng.de` coûte quelques euros par an chez un registrar. Dans **Settings > Pages > Custom domain**, saisir le domaine, puis créer chez le registrar un enregistrement CNAME `www` vers `<utilisateur>.github.io`. Cocher ensuite **Enforce HTTPS**.

### Alternative : Cloudflare Pages

Également gratuit, accepte les dépôts **privés** et sert le site depuis un CDN mondial. Sur dash.cloudflare.com > Workers & Pages > Create > Pages : connecter le dépôt GitHub ou téléverser directement le dossier. Aucun réglage de build : *Framework preset = None*, *Build command* vide, *Output directory* = `/`. Si vous choisissez Cloudflare, adapter la section 2 « Hosting » de `datenschutz.html`.

## 2. Activer le formulaire d'inscription

GitHub Pages ne gère pas l'envoi de formulaires. Le site utilise **Web3Forms** (gratuit jusqu'à 250 envois par mois, sans compte) :

1. Sur web3forms.com, saisir l'adresse e-mail qui doit recevoir les inscriptions (par exemple celle de Dennis).
2. Copier l'*Access Key* reçue par e-mail dans `assets/js/config.js` : `web3formsKey: "xxxxxxxx-..."`.

Tant que la clé est vide, le bouton « Anmeldung absenden » ouvre le logiciel de messagerie du visiteur avec l'inscription pré-remplie, adressée à `contactEmail`.

## 3. Modifier le contenu

| Quoi | Où |
|---|---|
| Horaires, groupes, entraîneurs, chronique | `index.html` (texte allemand) + même clé dans `assets/js/i18n-en.js` |
| Date du prochain passage de grade | `assets/js/config.js` > `nextExam` (format `2027-03-20`) |
| Photos | déposer les images dans `assets/img/gallery/` puis les lister dans `config.js` > `gallery` ; la section « Bilder » apparaît automatiquement |
| Adresse de contact | `config.js` > `contactEmail` |
| Coordonnées bancaires | `index.html` (caisse d'équipe) et `pruefung.html` (frais d'examen) |

Chaque texte allemand porte un attribut `data-i18n="clé"`. Quand vous modifiez un texte allemand, mettez à jour la traduction de même clé dans `i18n-en.js`. Pour vérifier qu'il ne manque rien : `node tools/check-i18n.mjs`.

Pour tester en local : `python3 -m http.server` dans le dossier, puis ouvrir http://localhost:8000.

## 4. À compléter ou vérifier avant la mise en ligne

- **Impressum** : registre des associations (tribunal et numéro VR), responsable du contenu (§ 18 Abs. 2 MStV), confirmation des représentants du TuS. Les passages surlignés en jaune sont à remplir. Les données du club proviennent de tuskirchberg.de/impressum.
- **Datenschutz** : modèle à faire relire ; compléter la base du transfert vers les États-Unis (GitHub) et les coordonnées de Web3Forms.
- **Robert** : l'ancien portail le décrit aussi comme « Abteilungsleiter ». Le nouveau texte dit qu'il dirige l'entraînement des juniors ; à ajuster si besoin.
- **IBAN** : les deux IBAN de Dennis figuraient déjà sur l'ancien portail public. Ils sont repris tels quels ; à retirer si le club préfère les communiquer uniquement à l'entraînement.
- **Photos d'enfants** : ne publier dans la galerie que des photos pour lesquelles les parents ont donné leur accord.
- **Liste des admis à l'examen** : volontairement non reprise (noms complets de mineurs sur une page publique). Le site indique que les entraîneurs informent directement les familles.
