<div align="center">

<img src="logo.png" width="140" alt="Let Go">

# Let Go

**Arrête de regarder les profils qui te volent ta paix.<br>À la place : une belle photo et un mot gentil.**

[English](../README.md) · **Français**

<a href="demo.fr.mp4"><img src="demo.fr.webp" width="840" alt="Let Go remplace un profil par un Polaroid et un mot écrit à la main"></a>

### [Ajouter Let Go à Chrome](https://chromewebstore.google.com/detail/let-go/ipigagebjldpnlfjdbaldklhhimomofl)

[▶️&nbsp; Voir la vidéo avec le son](demo.fr.mp4)

<sub>Gratuit et open source · X, Instagram et TikTok · Chrome sur ordinateur</sub>

</div>

---

## Pour commencer

<table>
<tr>
<td width="50%" valign="top"><img src="step-1.fr.jpg" alt=""><br><b>1.</b> <b><a href="https://chromewebstore.google.com/detail/let-go/ipigagebjldpnlfjdbaldklhhimomofl">Ajoute Let Go à Chrome</a></b>, puis épingle-le depuis l’icône en forme de puzzle.</td>
<td width="50%" valign="top"><img src="step-2.fr.jpg" alt=""><br><b>2.</b> Ouvre le profil que tu ne veux plus regarder. Une dernière fois.</td>
</tr>
<tr>
<td width="50%" valign="top"><img src="step-3.fr.jpg" alt=""><br><b>3.</b> Clique sur l’icône Let Go, puis sur <b>Ne plus voir ce profil</b>.</td>
<td width="50%" valign="top"><img src="step-4.fr.jpg" alt=""><br><b>4.</b> C’est tout. La prochaine fois, tu verras ça à la place.</td>
</tr>
</table>

## Ce que tu as

<table>
<tr>
<td width="50%" valign="top"><img src="photos.fr.jpg" alt=""><h3>Quelque chose de gentil à la place</h3>20 photos et 24 petits mots écrits à la main, mélangés pour ne pas revenir trop vite. Tu peux ajouter les tiens.</td>
<td width="50%" valign="top"><img src="sites.fr.jpg" alt=""><h3>Une seule liste pour trois sites</h3>Écris un pseudo une fois et coche où le cacher, ou colle un lien et le bon réseau se choisit tout seul.</td>
</tr>
<tr>
<td width="50%" valign="top"><img src="names.fr.jpg" alt=""><h3>Aucun nom sous les yeux</h3>Ta liste reste masquée tant que tu ne la demandes pas. Le nom n’est ni sur l’écran calme, ni dans l’onglet, ni dans l’adresse.</td>
<td width="50%" valign="top"><img src="pause.fr.jpg" alt=""><h3>Une petite pause avant de revenir</h3>Pour revoir quelqu’un, tu recopies « je choisis ma paix ». Juste le temps de te demander si tu en as besoin.</td>
</tr>
</table>

## Ce qui est caché

| | X | Instagram | TikTok |
| --- | --- | --- | --- |
| Son profil | Oui | Oui | Oui |
| Ses posts dans ton fil | Oui | Oui | Oui |
| Ses posts ouverts par un lien | Oui | Oui | Oui |
| Ses stories | | Oui | |
| Les posts qui citent ou mentionnent la personne | Oui | Seulement les liens vers elle | Seulement les liens vers elle |
| Les messages privés | Non | Non | Non |

## Les gestes utiles

| Tu veux | Fais ça |
| --- | --- |
| Cacher le profil ouvert | Clique sur l’icône Let Go, puis **Ne plus voir ce profil** |
| Cacher quelqu’un sans ouvrir sa page | Clique sur l’icône, puis écris son pseudo ou colle un lien |
| Corriger une faute de frappe | Clique sur **Annuler** juste après l’ajout |
| Voir qui est dans ta liste | Clique sur **Afficher les noms** |
| Revoir quelqu’un | **Afficher les noms**, puis **Retirer**, et recopie la phrase |
| Écrire tes propres mots | Ouvre **Tes propres mots** |
| Regarder une photo, juste comme ça | Ouvre **Tes propres mots**, puis **Voir une photo** |

## Bon à savoir

- **Ça marche sur ordinateur, pas dans les applis du téléphone.** Une extension ne peut pas changer ce que montrent les applis Instagram, TikTok ou X.
- **Personne n’est prévenu.** Let Go change seulement ce que toi tu vois. Il ne bloque, ne masque et ne supprime personne sur ton compte.
- **Vie privée.** Pas de compte, pas de suivi, pas de serveur. Ta liste et tes mots restent dans ton navigateur, qui peut les synchroniser entre tes propres appareils. [Lire la politique de confidentialité](https://claude.ai/artifact/WgJyDBRfQeLpBLijSE73yj) (en anglais).
- **Les sites changent.** X, Instagram et TikTok modifient souvent leurs pages, donc un post peut passer à travers un jour. Dans ce cas, ouvre une [issue](../../../issues) et dis où tu l’as vu. Cache d’abord les noms sur ta capture.

<details>
<summary><b>L’installer sans passer par le store</b></summary>

1. [Télécharge le code](../../../archive/refs/heads/main.zip) et décompresse-le.
2. Ouvre `chrome://extensions` et active le **Mode développeur**.
3. Clique sur **Charger l’extension non empaquetée** et choisis le dossier `extension`.

</details>

<details>
<summary><b>Regarder à l’intérieur</b></summary>

Du JavaScript, du HTML et du CSS simples. Rien à compiler, aucune dépendance.

- `extension/sites.js` : comment lire un pseudo dans une adresse, pour chaque site. Commence ici pour en ajouter un
- `extension/content.js` : tourne sur les trois sites, repère les profils cachés et masque leurs posts
- `extension/wall.*` : l’écran calme
- `extension/options.*` : la petite fenêtre et ta liste
- `extension/notes.js` : les petits mots. `extension/_locales/` : le reste des textes
- `tests/extension_test.py` : charge l’extension dans Chromium sur des copies simplifiées des trois sites (il faut `pip install playwright`, puis `playwright install chromium`)

</details>

---

<div align="center">

Fait par **Baptiste Shizeh**

[shizeh.com](https://shizeh.com) · [GitHub](https://github.com/shizeh)

</div>

<sub>Les photos sont générées par ordinateur, ces endroits n’existent pas. Les profils dans les images et le film sont inventés. Musique du film : « Peaceful Meditation » de leberch.</sub>

<sub>[Licence MIT](../LICENSE). Les polices (Libre Franklin, Reenie Beanie, Share Tech Mono) sont sous licence SIL Open Font License, incluse dans `extension/fonts`. Let Go est un projet indépendant, sans lien avec X, Instagram ou TikTok.</sub>
