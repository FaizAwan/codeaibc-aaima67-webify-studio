# KRONOS Streetwear — Demo Storefront

A static, single-page streetwear e-commerce front end: hero, filterable product grid,
cart drawer with quantity controls, simulated checkout, lookbook and newsletter form.

## Tech
- Plain HTML / CSS / JavaScript (no build step, no dependencies)
- Cart persisted in `localStorage` (browser-only demo data)
- Google Fonts: Archivo (display) + Space Grotesk (body)

## Run
Open `index.html` in a browser, or serve the folder:
```
npx serve .
```

## Notes
- Checkout and newsletter signup are simulated — no backend, no payments.
- Product data lives in `js/app.js` (`PRODUCTS` array); images are Unsplash placeholders.