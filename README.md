# GeoAssist Front-end

Application React/Vite connectée à l’API GeoAssist.

## Démarrage

1. Démarrer MongoDB et configurer le backend en suivant son [README](../GeoAssist-Back-end/README.md).
2. Dans `GeoAssist-Back-end`, lancer `npm run seed:demo` pour créer les comptes et données de démonstration.
3. Démarrer l’API avec `npm run dev` (port `3000`).
4. Dans ce dossier, installer les dépendances avec `npm install`, puis lancer `npm run dev`.

Le front-end utilise `http://localhost:3000/api` par défaut. Pour changer l’adresse,
copier `.env.example` vers `.env` et définir `VITE_API_URL`, par exemple
`VITE_API_URL=http://localhost:3000/api`.

Comptes de démonstration : `client.atlas@geoassist.local`,
`client.souss@geoassist.local`, `technicien.agadir@geoassist.local` et
`technicien.inezgane@geoassist.local`. Le mot de passe de démonstration est
`GeoAssistDemo123!`.

## Fonctionnalités

- Connexion, session persistante, navigation protégée et déconnexion.
- Client : statistiques par période et secteur, catalogue cartographique des secteurs,
  gestion des sites et signalements, filtres, historique et notes.
- Technicien : position et disponibilité, demandes proches, prise en charge,
  changement de statut, historique et notes.

Toutes les coordonnées cartographiques sont envoyées au format GeoJSON
`[longitude, latitude]`.
