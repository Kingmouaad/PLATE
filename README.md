# PLATE (noir-atelier)

A menswear shop with eight garments. Each one has a number, and when the cloth is finished the number is retired. It is a demo: no payment is taken and nothing is sent.

**Built with** Next.js 16, React 19, Tailwind CSS 4, Prisma 7, PostgreSQL and Zod.

## Run it

You need Node 22 and Docker.

```bash
cp .env.example .env
docker compose up -d
npm install
npm run db:migrate
npm run db:seed
npm run dev
```

Open http://localhost:3010. `npm test` checks the checkout against the local database, using one test garment that it removes afterwards.

## Where things are

| Folder | What it does |
| --- | --- |
| `src/app` | The pages. They run on the server and read the database directly |
| `src/server` | Database code. `server-only` makes the build fail if a browser file imports it |
| `src/actions` | `placeOrder`, the only thing a visitor can change in the database |
| `src/lib/bag.ts` | The bag, saved in the browser |
| `prisma` | Tables, migrations and the eight garments |

## Five lessons from this project

### 1. Checking first and changing later is a bug

The first version of the checkout did this:

```ts
const product = await db.product.findUnique(...);   // stock is 1
if (quantity > product.stock) return error;         // fine, 1 is enough
await db.product.update(... decrement ...);         // stock is 0
```

It looks right. But when two people press the button together, both read `stock: 1` before either one writes. Both get the last coat, and the stock becomes -1. This is called a **race condition**. You will never see it when you test alone.

The fix is to check and change in one step, so the database decides:

```ts
const { count } = await tx.product.updateMany({
  where: { id, stock: { gte: quantity } },
  data: { stock: { decrement: quantity } },
});
if (count === 0) throw new OrderProblem("There is not enough cloth left");
```

When you see "read, decide, write" in code, ask: *what if someone else writes between my read and my write?* The last test in `checkout.test.ts` sends five orders at once for one garment.

### 2. The browser can send anything

The bag in the browser knows the prices, but `placeOrder` ignores them and reads its own. A visitor can open the developer tools and send `priceCents: 1`. Everything from the browser is a wish, so check it on the server.

When something is wrong, `placeOrder` answers with one message for each field. The form shows it next to that field and moves the cursor to the first one, so nobody has to search for the mistake.

The same thinking applies to what you send *back*. Anyone with the link can open an order page, so its query does not load the email or the address.

### 3. Something outside React? Use `useSyncExternalStore`

The bag lives in `localStorage`, which React does not watch. The first version copied it into state with two `useEffect`s and a context provider around the whole app. Now `useSyncExternalStore` listens to it directly: no provider, no copy that can be out of date, and the bag also updates in your other tabs.

Read `read()` in `bag.ts` carefully. It must return **the same array** when nothing changed. A new array each time tells React "it changed", and React renders forever.

### 4. Look at what the platform can do before you install

The first version used GSAP, an icon package, and a JavaScript menu. Now:

- the opening strips are a CSS transition on `flex-grow`
- the pages that slide over each other are `position: sticky`
- the photo gallery on a phone is `scroll-snap`
- the size picker is a group of radio buttons, so the arrow keys work for free

Less code to download, and less code that can break.

### 5. One strong idea is better than ten effects

The idea is *eight garments, photographed on paper of their own colour*. Every decision follows from it. The shop is black and white, so that the only colour is the cloth. The home page is the eight colours. After an order, the same eight colours come back and the ones you bought open. `inkOn()` in `format.ts` picks black or white text for each colour by measuring the contrast.

When you do not know if something belongs on the page, ask if it helps the idea. If not, delete it.

## Try it yourself

1. **Easy.** Add a ninth garment in `prisma/seed.ts`. What happens on the home page and the 404 page? What does that tell you about the design?
2. **Medium.** Cancel an order: give the cloth back and make sure that pressing the button twice does not give it back twice. Write the test first.
3. **Hard.** Stock is counted per garment. Count it per size. You need a new table, a migration that keeps today's stock, and a change in `placeOrder`.

## Good to know

- The logo is a P: a coat edge cut on an angle, and a button. Grok drew eighteen ideas, and the best one was drawn again by hand as an SVG in `src/components/logo.tsx`. AI is good for ideas, but a logo must be a clean vector.
- The photos and the people in them are made with AI (Grok). Nobody in them is real.
- The checkout has no limit on how many orders one visitor can place. Add one before a real launch.
