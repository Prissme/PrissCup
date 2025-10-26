# PrissCup

Application web statique permettant de gérer des tournois communautaires PrissCup :
création de tournois, inscriptions d'équipes, check-in et suivi des places
restantes. Les données sont sauvegardées localement dans le navigateur via
`localStorage`.

## Lancer le projet

Aucun prérequis : ouvre simplement `index.html` dans ton navigateur préféré.
Tu peux également utiliser un serveur local léger pour profiter du rechargement
automatique, par exemple :

```bash
npx serve .
```

## Fonctionnalités

- Dashboard des tournois avec état des inscriptions
- Formulaire d'inscription d'équipe (nom, capitaine, joueurs)
- Gestion du check-in par équipe
- Création de nouveaux tournois avec capacité personnalisée
- Persistance locale pour retrouver ses données lors des prochaines visites

## Déploiement

Le site étant entièrement statique, il peut être déployé facilement sur Netlify,
Vercel ou GitHub Pages. Il suffit d'uploader le contenu du dossier à la racine
de l'hébergement.
