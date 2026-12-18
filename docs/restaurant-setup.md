# Adding a restaurant to PixelAura QR Menu

This project is a read-only menu. A new restaurant is added with configuration and static assets; there is no second application to build.

## 1. Prepare the restaurant assets

Create a stable slug using lowercase letters and hyphens, for example `copper-kettle`. The public menu URL will be `/copper-kettle`.

Add these files:

```text
public/
  brand/
    copper-kettle.svg
  restaurants/
    copper-kettle/
      cover.webp
      menu/
        masala-chai.webp
        paneer-tikka.webp
```

Use restaurant-approved photography and logo artwork. Prefer WebP (or AVIF when the delivery path supports it), crop menu photos consistently, and keep a 4:3 or square crop suitable for the menu image slot. Aim for compact assets (roughly 100–200 KB per menu image where practical). The UI lazy-loads menu images and uses a fixed image area so cards do not jump while loading.

The supplied samples use Unsplash URLs to keep the starter repository light. Replace them with approved assets before handing a restaurant its live menu.

## 2. Create the JSON configuration

Copy `src/data/restaurants/cafe-aroma.json`, `royal-dine.json` or `malar-tiffin-house.json` to a new file such as `src/data/restaurants/copper-kettle.json`.

Update these top-level fields:

| Field | What to provide |
| --- | --- |
| `slug` | Unique, permanent URL segment |
| `name`, `descriptor`, `tagline` | Restaurant identity and short introduction |
| `city`, `address`, `email` | Customer-facing location and contact details |
| `logoText` | Short monogram fallback |
| `logoImage` | Root-relative SVG path under `/brand/` |
| `theme` | `cafe`, `royal` or `tiffin` design theme |
| `sampleLabel` | Optional label for sample/demo menus; omit for a restaurant customer menu |
| `regionalLanguage` | One of `gu`, `mr`, `ta`, `te`, `kn`, `ml`, `bn`, `pa` |
| `languages` | Exactly `en`, `hi`, and the chosen regional language |
| `coverImage` | Restaurant cover image URL or root-relative asset path |
| `languageNames` | Native labels for each selected language |

Every category and item must have stored `en`, `hi`, and selected regional-language values in both `name` and `description`. The application does not translate at runtime. Prices are integer INR values, e.g. `240`; dietary `type` is `veg` or `nonveg`. Use `bestseller: true` to show the guest-favourite marker and `available: false` to show an unavailable item without deleting it.

The configuration schema is at `src/data/restaurants.schema.json`. The Node test suite additionally checks that selected language codes exist on every translated category and item, and that category references are valid.

## 3. Register the menu

Import the JSON file in `src/data/restaurants/index.js` and add it to the map:

```js
import cafeAroma from "./cafe-aroma.json";
import royalDine from "./royal-dine.json";
import malarTiffinHouse from "./malar-tiffin-house.json";
import copperKettle from "./copper-kettle.json";

export const restaurants = {
  [cafeAroma.slug]: cafeAroma,
  [royalDine.slug]: royalDine,
  [malarTiffinHouse.slug]: malarTiffinHouse,
  [copperKettle.slug]: copperKettle,
};
```

The route is generated from the slug. The existing Vercel rewrite sends direct requests such as `/copper-kettle` to the React application, which loads the matching JSON configuration.

## 4. Generate and verify the restaurant QR

Open the restaurant menu and choose **Table QR**. Download both:

- The standalone QR PNG for flexible use.
- The branded 1080 × 1620 (4:6) table-card PNG, or use the 4 × 6 inch browser print action.

The QR encodes the current site origin plus the permanent slug. Once printed, keep both the deployed domain and the slug stable. Menu names, prices, descriptions, photos and availability can be updated in JSON without changing the QR.

## 5. Pre-handover checklist

- Confirm the restaurant owns or has permission to use the logo and all photos.
- Confirm the address, contact details, menu names, prices, dietary labels and availability with the restaurant.
- Ask a fluent reviewer to proofread every language. The bundled samples are demonstrations, not certified translations.
- Test all three language buttons, category links, and the direct restaurant URL.
- Scan the downloaded QR on at least one iPhone and one Android device.
- Check the print output at its intended size and confirm QR contrast and quiet space.
- Run `npm test`, `npm run lint`, `npm run test:e2e` and `npm run build`.

## Scope guardrails

Do not add ordering, cart, checkout, payments, customer accounts, waiter operations, a restaurant dashboard, authentication, server APIs or a database to this static-menu product. The waiter takes the order separately, as requested in the product brief.
