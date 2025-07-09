# ACCELERATE Front Project

Ce projet est l’interface front-end de l’application ACCELERATE.

## Prérequis

- Node.js
- npm ou yarn

## Installation

```bash
npm install
# ou
yarn install
```

## Lancement du projet

```bash
npm start
# ou
yarn start
```

## Structure

- `src/` : Code source de l’application
- `public/` : Fichiers publics

## Contribution

Les contributions sont les bienvenues ! Veuillez soumettre une pull request ou ouvrir une issue pour toute suggestion.

## Gestion des clients

## Filtres des clients

- `searchQuery`: Recherche par nom ou email.
- `statusFilter`: Filtre par statut (active, inactive).
- `dateFilter`: Filtre par date de création.
- `contractDateFilter`: Filtre par date de début de contrat.
- `hourlyRateFilter`: Filtre par taux horaire.

- **Filtres** : Recherche (nom, email, téléphone, adresse), statut, date de création, dates de contrat, taux horaire, monnaie, ville, code postal, pays, type.
- **Pagination** : Configurable (10, 25, 50, 100 clients par page) avec navigation via boutons "Précédent" et "Suivant".

### Configuration des couleurs

Les couleurs personnalisées (`primary`, `secondary`, `accent`) sont définies dans `tailwind.config.js`. Assurez-vous de mettre à jour ce fichier si vous modifiez les variables CSS dans `style.css`.
