# Scholars’ Shelf – pre-owned college books

A static website made of HTML, CSS, JavaScript and JSON. No build step.

## Pages
Home, Books (the collection), a detail page for each book (description, rating, reader reviews), Sell your books, and Join. Pages switch without reloading, and each book has its own link, for example `#/book/wings-of-fire`.

## Files
- `index.html` – the page structure
- `css/styles.css` – all styling and animation
- `js/app.js` – page switching, search, filters, ratings, WhatsApp links
- `data/books.json` – your books, descriptions and reviews
- `data/config.json` – business name, tagline, WhatsApp number, seller share
- `images/` – book cover photos

## Set it up
1. In `data/config.json`, set `whatsapp` to your number with country code and no `+`.
2. In `data/books.json`, add one entry per book:
   `id` (short, lowercase, hyphens, unique), `title`, `author`, `category`, `condition` (Like new, Good or Acceptable), `price`, `sold` (true or false), `image` (for example `images/my-book.jpg`, or empty), `description`, `reviews`.
3. New books go at the bottom of the list. They appear first under "Newest first".

## Reviews and ratings
- A book's rating is the average of the reviews you list for it: `{ "name": "Anu", "rating": 5, "text": "...", "date": "2026-12" }`.
- Visitors send reviews to your WhatsApp from the book page. Check them, then add the good ones to `books.json`.
- **The two reviews in the sample data are placeholders. Delete them before going live.**

## Put it on GitHub Pages
1. Upload everything inside this folder to a new public repository (so `index.html` is at the top level).
2. Settings, then Pages, then Deploy from a branch, `main`, `/ (root)`, Save.

## Preview on your computer
Opening `index.html` directly will not load the JSON files. Run `python -m http.server` in this folder and open `http://localhost:8000`.

## Limits of this version
GitHub Pages has no database, login or payments. Enquiries, sign-ups and reviews go to your WhatsApp. Keep seller payouts in a private spreadsheet. Public repositories are visible to everyone, so never put seller phone numbers in these files.
