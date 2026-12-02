# Fusion Copy — application Android (Expo / React Native)

Copie fonctionnelle de Fusion Client : PIN, serveurs (URL + identifiant + mot de passe/clé API, scan QR),
tableau de bord avec crédit, Favoris, Remote Service, Historique, mode sombre.
Elle se connecte à n'importe quel serveur Dhru Fusion existant (aucun backend à créer).

## Tester sur ton téléphone (le plus simple)
1. Installe Node.js (nodejs.org) sur le PC.
2. Dans ce dossier : `npm install` puis `npx expo start`
3. Sur le téléphone, installe « Expo Go », scanne le QR affiché.

## Fabriquer l'APK
1. `npm install -g eas-cli` puis `eas login` (compte Expo gratuit)
2. `eas build:configure` puis `eas build -p android --profile preview`
3. Télécharge l'APK depuis le lien donné à la fin.

## Si le serveur répond mal
Tout l'échange réseau est dans `src/api.js` (noms des actions en haut du fichier).
