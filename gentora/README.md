# Vesture's (vestures.online)

Next.js store on Cloudflare Workers with a D1 database.

- Storefront design and animations: `components/maison/` (`html.ts` = home markup, `engine.ts` = animations and "Add to bag" bag) and `app/maison.css`, ported from the owner's store template ("Maison Editorial").
- Hero looks, banners and "Shop the look": `components/maison/html.ts` and `officeLook` in `data/products.ts`.
- Contact details and social links: `SITE` in `lib/utils.ts` (empty = hidden).
- Admin: `/admin` (first time: `/admin/setup`). Products and orders live in D1 (`lib/db.ts`, `db/migrations`).
- Until products are imported or added in the admin, the storefront shows the starter catalogue in `data/products.ts`.

## Run
    npm install
    npm run dev

## Deploy
Push to `main`: Cloudflare Workers Builds runs `npx opennextjs-cloudflare build` and `npx opennextjs-cloudflare deploy` in this folder.
