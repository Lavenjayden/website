# Sniper Detailing website

**To change the website, edit [`content.js`](content.js).** It holds the wording, prices, photos and contact details, with instructions inside. Prices only need changing once.

## How to edit it on GitHub

1. Open `content.js` and click the pencil.
2. Change the words between the quote marks.
3. Click **Commit changes**.

If the page shows a "can't load right now" message afterwards, a quote mark or comma is missing from the last change. Open the file's **History** to see what it looked like before.

Changes usually appear within a couple of minutes, but browsers can keep an old copy for about 10. If a change is still missing after that, open the **Actions** tab: each edit should have a "pages build and deployment" run with a green tick. If there isn't one, make another small edit to start it again.

To use a new photo, upload it to the `images` folder, then type its file name in `content.js`. Photos around 1500 pixels wide load quickly and still look sharp.

## Putting it online

There is nothing to build or install.

- **GitHub Pages:** Settings, Pages, "Deploy from a branch", `main`, `/ (root)`. Free accounts need the repository to be public.
- **Netlify or Cloudflare Pages:** connect this repository, or upload the folder.

## The other files

| File | What it does |
|---|---|
| `index.html` | Page layout |
| `styles.css` | Colours, fonts and spacing |
| `script.js` | The scope, the booking form and the message customers send |
| `images/`, `fonts/` | Photos, logo and font (free for commercial use; licence included) |
