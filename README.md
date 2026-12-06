# Gautham Enterprise – pre-owned college books

A static website: HTML, CSS, JavaScript and JSON. No build step.

## Files
- `index.html` – the page
- `css/styles.css` – all styling
- `js/app.js` – search, filters, WhatsApp links
- `data/books.json` – your book list (edit this to add or sell books)
- `data/config.json` – business name, tagline, WhatsApp number, seller share
- `images/` – put book cover photos here

## Set it up
1. Open `data/config.json` and set `whatsapp` to your number with country code and no `+` (for example `919876543210`).
2. Edit `data/books.json`. One entry per book. Newest books go at the bottom. Set `"sold": true` when a book sells.
3. For a cover photo, save it in `images/` and set `"image": "images/my-book.jpg"`.

## Put it on GitHub
1. Create a new repository on GitHub and upload all these files, keeping the folders.
2. Go to Settings, then Pages. Under "Build and deployment", choose "Deploy from a branch", pick `main` and `/ (root)`, and save.
3. After a minute your site is live at `https://YOUR-USERNAME.github.io/REPOSITORY-NAME/`.

## Preview on your computer
Opening `index.html` directly will not load the JSON files. Run `python -m http.server` in this folder and visit `http://localhost:8000`.

## Limits of this version
GitHub Pages is static hosting. There is no database, no login and no online payment. Enquiries and sign-ups go to your WhatsApp. Keep seller payouts in a spreadsheet for now. Adding accounts, a seller ledger or UPI payments needs a backend later.
