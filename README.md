# PixelAura QR Menu

A reusable, mobile-first multilingual QR digital menu built with React, Vite and Tailwind CSS.

## Included sample menus

- `/cafe-aroma` — café menu in English, Hindi and Gujarati.
- `/royal-dine` — restaurant menu in English, Hindi and Marathi.
- `/` — sample menu selector.

Each sample is explicitly labelled as a sample restaurant. The contact addresses use the reserved `.example` domain.

## Local development

```bash
npm install
npm run dev
```

Create a production build with:

```bash
npm run build
npm run preview
```

## Add a restaurant

1. Add a JSON file in `src/data/restaurants/` based on either sample configuration.
2. Set a unique `slug`, branding, theme, cover image, regional language and three supported languages.
3. Add translated category names/descriptions and translated item names/descriptions. Use INR integer prices and optional item image, `type`, `bestseller` and `available` fields.
4. Import the JSON file in `src/data/restaurants/index.js` and add it to the `restaurants` map.

The route is generated from the `slug`; no separate page or backend is needed.

## QR codes

The menu QR is generated in the browser from the current origin plus the restaurant slug. Download options include a standalone QR PNG and a print-ready table-card PNG, plus a browser print layout. Keep the slug and public site origin stable after printing QR cards.

## Scope

This is a read-only digital menu. It intentionally has no cart, online ordering, payments, customer accounts, waiter management, restaurant dashboard, backend API or database.

## Images and fonts

Food photography is served from Unsplash image URLs with responsive-size query parameters and lazy loading on menu items. Regional text uses Noto Sans fonts for Devanagari, Gujarati, Marathi, Tamil, Telugu, Kannada, Malayalam, Bengali and Gurmukhi (Punjabi), with system fallbacks. English and Hindi are required; choose one regional code from `gu`, `mr`, `ta`, `te`, `kn`, `ml`, `bn` or `pa` in each restaurant JSON file. Store every category and item translation in that JSON; the interface never runs automatic translation. Replace sample imagery and contact details with restaurant-approved assets before a commercial handover.

## Deployment

No deployment has been performed. The included `vercel.json` rewrites restaurant paths to the Vite SPA entry point for static Vercel hosting.
