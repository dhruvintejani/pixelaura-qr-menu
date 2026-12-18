# PixelAura QR Menu

A reusable, mobile-first multilingual QR digital menu built with React, Vite and Tailwind CSS.

## Included sample menus

- `/cafe-aroma` — café menu in English, Hindi and Gujarati, with 20 sample dishes.
- `/royal-dine` — restaurant menu in English, Hindi and Marathi, with 21 sample dishes.
- `/malar-tiffin-house` — South Indian tiffin menu in English, Hindi and Tamil, with 21 sample dishes.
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

Follow [the restaurant setup guide](docs/restaurant-setup.md). The JSON configuration contract is documented in `src/data/restaurants.schema.json`. A restaurant needs a unique slug, a brand SVG, a cover image, three language codes, translated categories and translated menu items. The sample collection demonstrates café, royal dining and South Indian tiffin themes. Each JSON file is registered in `src/data/restaurants/index.js`; the route is generated from its slug. No separate page or backend is needed.

## QR codes

The menu QR is generated in the browser from the current origin plus the restaurant slug. Download options include a standalone QR PNG and a 1080 × 1620 (4:6) branded table-card PNG, plus a browser print layout sized for 4 × 6 inch cards. Keep the slug and public site origin stable after printing QR cards.

## Scope

This is a read-only digital menu. It intentionally has no cart, online ordering, payments, customer accounts, waiter management, restaurant dashboard, backend API or database.

## Images and fonts

Food photography is served from Unsplash image URLs with responsive `srcset` widths, automatic format negotiation (WebP/AVIF where supported), and lazy loading on menu items. Regional text uses Noto Sans fonts for Devanagari, Gujarati, Marathi, Tamil, Telugu, Kannada, Malayalam, Bengali and Gurmukhi (Punjabi), with system fallbacks. English and Hindi are required; choose one regional code from `gu`, `mr`, `ta`, `te`, `kn`, `ml`, `bn` or `pa` in each restaurant JSON file. Store every category and item translation in that JSON; the interface never runs automatic translation. Replace sample imagery and contact details with restaurant-approved assets before a commercial handover.

## Deployment

No deployment has been performed. The included `vercel.json` rewrites restaurant paths to the Vite SPA entry point for static Vercel hosting.
