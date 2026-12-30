<div align="center">

<img src="docs/banner.png" alt="Wish Notebook: a cute little notebook for the wishes on your Deco My Tree Christmas tree">

<h1>Wish Notebook for Deco My Tree</h1>

**Your friends hung wishes on your [Deco My Tree](https://decomytree.net). Keep them in a notebook you can flip through, search, share and save as a PDF.**

![Version 1.3.0](https://img.shields.io/badge/version-1.3.0-b23a43?style=flat-square)
![Works in Chrome](https://img.shields.io/badge/Chrome-works-2f7a5c?style=flat-square&logo=googlechrome&logoColor=white)
![Works in Edge](https://img.shields.io/badge/Edge-works-2f7a5c?style=flat-square)
![No tracking](https://img.shields.io/badge/tracking-none-b99a5b?style=flat-square)

### [⬇️ Download the extension](https://github.com/Bhuvaneshwer2005/decomytree-wish-notebook/archive/refs/heads/main.zip)

[Install](#-install-it-in-2-minutes) · [Features](#-whats-inside) · [Privacy](#-privacy) · [Help](#-something-not-working)

</div>

---

## 🎄 What's inside

<table>
  <tr>
    <td align="center" width="33%"><img src="docs/wish.png" width="250" alt="A wish page with an ornament sticker, handwritten message, thanked stamp and signature"></td>
    <td align="center" width="33%"><img src="docs/contents.png" width="250" alt="The contents page with search, bookmarks and a list of friends to thank"></td>
    <td align="center" width="33%"><img src="docs/share.png" width="250" alt="A wish turned into a picture, ready to save or copy"></td>
  </tr>
  <tr>
    <td align="center"><b>A page for every wish</b><br>Ornament, handwriting and a signature</td>
    <td align="center"><b>Find anyone</b><br>Search, bookmark, and see who's left to thank</td>
    <td align="center"><b>Share the best ones</b><br>Save or copy a wish as a picture</td>
  </tr>
</table>

<p align="center"><sub>The wishes in these pictures are made up.</sub></p>

- 📕 **Save as PDF:** the whole notebook in one click, or print it 4 pages to a sheet.
- 🎙️ **Voice messages too:** recordings are kept with your wishes whenever the site allows it.
- ✏️ **Your own cover:** click the label to change the title and add your name.
- 💚 **Thank-you stamps:** mark a wish once you've said thanks.
- 📴 **Works offline:** wishes you've collected stay readable without internet.
- 🗓️ **Every year kept:** next year's tree gets its own notebook beside this one.

---

## 🎁 Install it in 2 minutes

You need Chrome or Edge on a computer. It doesn't work on phones.

### Step 1: Download and unzip

1. **[Download the ZIP file](https://github.com/Bhuvaneshwer2005/decomytree-wish-notebook/archive/refs/heads/main.zip)**.
2. Right-click it and choose **Extract All** (on a Mac, double-click it).
3. Move the folder somewhere it can stay, such as Documents. The browser runs the extension from there, so don't delete it.

### Step 2: Open the extensions page

Copy the address for your browser, paste it into the address bar and press Enter.

| Chrome | Edge |
| --- | --- |
| `chrome://extensions` | `edge://extensions` |

### Step 3: Add the notebook

<img src="docs/install-buttons.png" alt="The extensions page with Developer mode marked 1 and Load unpacked marked 2">

1. Turn on **Developer mode**. In Edge, the switch is on the left side.
2. Click **Load unpacked**.
3. Choose the unzipped folder, the one with `manifest.json` directly inside it.

You should now see this:

<img src="docs/install-done.png" width="420" alt="Wish Notebook for Deco My Tree in the list of extensions">

### Step 4: Open your notebook

1. Sign in on **[decomytree.net](https://decomytree.net)** and refresh the page.
2. Click the tiny red notebook on the right edge of the page. 🎉

You can also open it from any site: click the puzzle icon in the toolbar, then **Wish Notebook**.

<details>
<summary><b>How to update to a new version</b></summary>

<br>

1. Download the ZIP again and unzip it.
2. Copy the new files over the ones in your old folder.
3. On the extensions page, press the round reload arrow on **Wish Notebook**.
4. Refresh your decomytree.net tab.

Don't remove the extension first, because that erases your saved notebook.

</details>

---

## 🔒 Privacy

- **It reads only your own wishes**, using the sign-in you already have on the site. It never asks for your password.
- **Everything stays in your browser.** There is no server, no account and no tracking.
- **It changes nothing on your tree.**
- **No peeking:** wishes stay sealed until the site opens them on December 25.

Removing the extension erases the notebook, so save a PDF first.

---

## 🛟 Something not working?

<details>
<summary><b>"Manifest file is missing or unreadable"</b></summary>

<br>

You picked the folder one level too high. Open it, and choose the folder inside that has `manifest.json` in it.

</details>

<details>
<summary><b>It says "Sign in on Deco My Tree"</b></summary>

<br>

Sign in on [decomytree.net](https://decomytree.net) in the same browser, then click **Check for new wishes** on the notebook's cover.

</details>

<details>
<summary><b>I can't see the tiny notebook on the site</b></summary>

<br>

Refresh the page. If it still isn't there, check on the extensions page that **Wish Notebook** is switched on.

</details>

<details>
<summary><b>A voice message says "Plays from Deco My Tree"</b></summary>

<br>

That recording hasn't been saved in your notebook yet, so it needs the internet to play. The notebook tries again each time you open it.

</details>

Still stuck? [Open an issue](https://github.com/Bhuvaneshwer2005/decomytree-wish-notebook/issues) and say what you see. Please don't post your private wishes there.

---

<details>
<summary><b>🧩 For developers</b></summary>

<br>

Plain JavaScript, Manifest V3, with nothing to install or build. Edit a file, then press reload on the extensions page.

| File | What it does |
| --- | --- |
| `background.js` | Collects wishes, voice messages and ornaments |
| `notebook.html`, `notebook.js`, `notebook.css` | The notebook |
| `page-button.js` | The small notebook button on the site |
| `share.js`, `paint.js` | Turn a wish into a picture |
| `print.html`, `print.js`, `print.css`, `pdf.js` | The PDF and the paper version |
| `shared.js`, `site.js`, `theme.css` | Pieces the others share |

</details>

<p align="center"><sub>A fan-made project, not made by or connected to Deco My Tree. It may stop working if the site changes. Ornament pictures belong to Deco My Tree and are loaded from the site.</sub></p>
