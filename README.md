# Z-Expert Clothing — Next.js storefront

Converted from the single-file `index.html` preview into a Next.js (App Router) project.
The original `archive/index.html` / `archive/z_expert_clothing_live_preview.html` files are kept for reference and are not used by the app.

## Run

```bash
npm install
npm run dev    # http://localhost:3000
npm run build  # production build
npm run start  # serve the production build
```

Admin panel: open the site with `?store-admin=1`, then use the **Admin** button in the header.
Store data (12 sample products in `lib/products.json`) and shop settings live in the browser
(`localStorage`), exactly like the original preview — connect a real backend before launch.

## Structure

- `app/layout.tsx` — metadata, theme bootstrap, global CSS
- `app/globals.css` — all styles ported verbatim from the original page (incl. responsive rules)
- `app/page.tsx` — entry point, wraps the store
- `components/ui/` — shadcn/ui components (Button, Input, Textarea, Label, Select, Checkbox, Badge, Card, Dialog, Sheet, Accordion, Alert, Separator) on Radix primitives + Tailwind v4; toasts via Sonner
- `components/StoreProvider.tsx` — cart, wishlist, compare, filters, theme/palette, modals, toasts (React context)
- `components/Header.tsx`, `Hero.tsx`, `Shop.tsx`, `Sections.tsx`, `DtfTrack.tsx` — page sections
- `components/CartDrawer.tsx`, `Modals.tsx` (quick view / compare / spin & win / AI stylist), `AdminModal.tsx`, `Floating.tsx` (cart bar, back-to-top, live-pop, WhatsApp)
- `lib/` — types, product data (`products.json`), palettes/bundles, icons, money/confetti helpers
