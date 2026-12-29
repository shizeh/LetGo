<div align="center">

<img src="docs/logo.png" width="140" alt="Let Go">

# Let Go

**Stop checking the profiles that steal your peace.<br>You get a calm photo and a kind note instead.**

**English** · [Français](docs/README.fr.md)

<a href="docs/demo.mp4"><img src="docs/demo.webp" width="840" alt="Let Go replaces a profile with a Polaroid and a handwritten note"></a>

### [Add Let Go to Chrome](https://chromewebstore.google.com/detail/let-go/ipigagebjldpnlfjdbaldklhhimomofl)

[▶️&nbsp; Watch with sound](docs/demo.mp4)

<sub>Free and open source · X, Instagram and TikTok · Chrome on a computer</sub>

</div>

---

## Get started

<table>
<tr>
<td width="50%" valign="top"><img src="docs/step-1.jpg" alt=""><br><b>1.</b> <b><a href="https://chromewebstore.google.com/detail/let-go/ipigagebjldpnlfjdbaldklhhimomofl">Add Let Go to Chrome</a></b>, then pin it from the puzzle icon.</td>
<td width="50%" valign="top"><img src="docs/step-2.jpg" alt=""><br><b>2.</b> Open the profile you want to stop checking. One last time.</td>
</tr>
<tr>
<td width="50%" valign="top"><img src="docs/step-3.jpg" alt=""><br><b>3.</b> Click the Let Go icon, then <b>Stop seeing this profile</b>.</td>
<td width="50%" valign="top"><img src="docs/step-4.jpg" alt=""><br><b>4.</b> That’s it. Next time, you get this instead.</td>
</tr>
</table>

## What you get

<table>
<tr>
<td width="50%" valign="top"><img src="docs/photos.jpg" alt=""><h3>Something kind instead</h3>20 photos and 24 handwritten notes, shuffled so they don’t repeat too soon. You can add your own notes.</td>
<td width="50%" valign="top"><img src="docs/sites.jpg" alt=""><h3>One list for three sites</h3>Type a username once and tick where to hide it, or paste a link and the right site is picked for you.</td>
</tr>
<tr>
<td width="50%" valign="top"><img src="docs/names.jpg" alt=""><h3>Names out of sight</h3>Your list stays hidden until you ask for it. The name isn’t on the calm screen, in the tab or in the address bar.</td>
<td width="50%" valign="top"><img src="docs/pause.jpg" alt=""><h3>A small pause before going back</h3>To see someone again, you type “i choose my peace”. Just enough time to ask yourself if you need to.</td>
</tr>
</table>

## What it hides

| | X | Instagram | TikTok |
| --- | --- | --- | --- |
| Their profile | Yes | Yes | Yes |
| Their posts in your feed | Yes | Yes | Yes |
| Their posts opened from a link | Yes | Yes | Yes |
| Their stories | | Yes | |
| Posts that quote or mention them | Yes | Only links to them | Only links to them |
| Private messages | No | No | No |

## Handy to know

| You want to | Do this |
| --- | --- |
| Hide the profile you’re on | Click the Let Go icon, then **Stop seeing this profile** |
| Hide someone without opening their page | Click the icon, then type their username or paste a link |
| Fix a typo | Click **Undo** right after adding |
| See who is on your list | Click **Show names** |
| See someone again | **Show names**, then **Remove**, and type the phrase |
| Write your own notes | Open **Your own notes** |
| Look at a photo, just because | Open **Your own notes**, then **See a photo** |

## Good to know

- **It works on a computer, not in the phone apps.** Extensions can’t change what the Instagram, TikTok or X apps show.
- **Nobody is told.** Let Go only changes what you see. It doesn’t block, mute or unfollow anyone on your account.
- **Privacy.** No account, no tracking, no server. Your list and your notes stay in your browser, which may sync them between your own devices. [Read the privacy policy](https://claude.ai/artifact/WgJyDBRfQeLpBLijSE73yj).
- **Sites change.** X, Instagram and TikTok update their pages often, so a post can slip through one day. If it does, open an [issue](../../issues) and say where you saw it. Hide the names in your screenshot first.

<details>
<summary><b>Install it without the store</b></summary>

1. [Download the code](../../archive/refs/heads/main.zip) and unzip it.
2. Open `chrome://extensions` and turn on **Developer mode**.
3. Click **Load unpacked** and pick the `extension` folder.

</details>

<details>
<summary><b>Look inside</b></summary>

Plain JavaScript, HTML and CSS. No build step and no dependencies.

- `extension/sites.js`: how to read a username from an address, for each site. Start here to add one
- `extension/content.js`: runs on the three sites, spots hidden profiles and hides their posts
- `extension/wall.*`: the calm screen
- `extension/options.*`: the small window and your list
- `extension/notes.js`: the handwritten notes. `extension/_locales/`: the rest of the text
- `tests/extension_test.py`: loads the extension in Chromium on simplified copies of the three sites (needs `pip install playwright`, then `playwright install chromium`)

</details>

---

<div align="center">

Made by **Baptiste Shizeh**

[shizeh.com](https://shizeh.com) · [GitHub](https://github.com/shizeh)

</div>

<sub>The photos are computer-generated, so these places don’t exist. The profiles in the images and the film are invented. Music in the film: “Peaceful Meditation” by leberch.</sub>

<sub>[MIT license](LICENSE). The fonts (Libre Franklin, Reenie Beanie, Share Tech Mono) are under the SIL Open Font License, included in `extension/fonts`. Let Go is an independent project, not affiliated with or endorsed by X, Instagram or TikTok.</sub>
