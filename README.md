# Loqta Store — متجر لقطة

A static, Arabic-first (RTL) product catalog for Loqta Store, a small Egyptian reseller that lists curated products at prices below the local market and takes orders over WhatsApp.

**Live site:** https://omar65978.github.io/loqta-store/

The interface, product names and product conditions are Arabic because they are customer-facing content. All source code, comments and this documentation are in English.

## Screenshots

Desktop, with the category chips, search, price filter and sort control above the product grid:

![Loqta Store on desktop](docs/screenshots/desktop.png)

Mobile layout, two cards per row with the WhatsApp button on every card:

<img src="docs/screenshots/mobile.png" alt="Loqta Store on mobile" width="320">

## Features

- **118 products** in a single data file, each with a code, name, price, condition, availability, image and category.
- **Search** by product name or product code, with Arabic-aware normalisation (diacritics stripped, alef/ya/ta-marbuta variants unified).
- **Category filter** as a chip bar, with a live product count on every category and an "all categories" chip.
- **Price filter** in preset bands, plus an in-stock-only toggle.
- **Sorting** by price (ascending/descending) and by product code (oldest/newest).
- **Per-product WhatsApp button** that opens a chat with a pre-filled order message containing the product code, name and price.
- **Fully responsive** layout: the category bar scrolls horizontally on mobile and wraps on desktop.
- **No build step and no dependencies** — one HTML file, one stylesheet, one data file and one script.

## Tech stack

- HTML5, CSS3 and vanilla JavaScript (ES5 syntax, no framework, no bundler).
- Google Fonts (Cairo) for Arabic typography.
- GitHub Pages for hosting.

## Project structure

```
.
├── index.html                 Page markup, header, controls, grid container, contact block
├── assets/
│   ├── css/styles.css         All styles, including the RTL layout and responsive breakpoints
│   ├── js/app.js              Rendering, search, filtering, sorting and WhatsApp links
│   ├── js/products.js         Product data (PRODUCTS array) and the category list (CATEGORIES)
│   └── img/                   Product images, named after the product code (001.jpg, 002.jpg, ...)
├── docs/screenshots/          Screenshots used in this README
├── .nojekyll                  Tells GitHub Pages to serve the folder as-is
├── .gitignore                 Files that should never be committed
├── LICENSE                    MIT license
└── README.md                  This file
```

## How it works

1. `products.js` defines `PRODUCTS` (an array of product objects) and `CATEGORIES` (the order of the category chips).
2. `app.js` reads both, builds the category chips with their counts, then renders a card per product.
3. Every control (search box, category chips, price chips, in-stock toggle, sort menu) updates one shared `state` object and re-runs `apply()`, which filters, sorts and re-renders the grid.
4. Each card links to `wa.me` with a pre-filled message, so an order arrives with the product code already in it.

## Adding a product

1. Add the product image to `assets/img/`, named after the product code — for example `assets/img/119.jpg`. Images are displayed inside a square white frame with `object-fit: contain`, so a square image on a plain background looks best.
2. Append an object to the `PRODUCTS` array in `products.js`:

```js
{
  "n": 119,                        // product code, unique and sequential
  "name": "Product name in Arabic", // customer-facing, so keep it Arabic
  "price": 3499,                   // selling price in EGP, integer
  "cond": "جديد",                  // condition shown as a tag, e.g. جديد / كالجديد
  "avail": 1,                      // 1 = in stock, 0 = shows "نفد حالياً"
  "img": "assets/img/119.jpg",    // path relative to the site root
  "cat": "إلكترونيات وموبايلات"     // must match an entry in CATEGORIES
}
```

3. If the product introduces a new category, add it to the `CATEGORIES` array as well. The chip and its count appear automatically.
4. Bump the version query on the asset links in `index.html` (`assets/js/products.js?v=N`) so returning visitors get the new file instead of a cached copy.

The optional `link` field holds the manufacturer's official product page and is rendered as an "official product" link on the card. It is only used for products whose official page is safe to show.

## Deploying on GitHub Pages

The site is served straight from the `main` branch:

1. Commit the changed files to `main`.
2. In the repository, open **Settings → Pages** and confirm the source is **Deploy from a branch → main → / (root)**.
3. GitHub Pages rebuilds automatically. A build usually takes one to three minutes; the **Actions** tab shows the run status.
4. Hard-reload the live URL to confirm the change is being served.

There is no CI step, no build command and no server: what is in the repository is what is served.

## Owner

Omar Ali — Cairo, Egypt.
WhatsApp: [+20 112 532 1208](https://wa.me/201125321208) · Facebook: [متجر لقطة](https://www.facebook.com/share/1QVcTfvVXi/)

## License

Released under the MIT license. See [LICENSE](LICENSE).
