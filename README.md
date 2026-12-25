# PLATE

A menswear shop with eight garments. Each one has a number, and when the cloth is finished the number is retired. It is a demo: no payment is taken and nothing is sent.

![The home page: a big sentence, then eight tall strips, one for each garment, each in the colour of its cloth](docs/home.webp)

**Built with** Next.js 16, React 19, Tailwind CSS 4, Prisma 7, PostgreSQL and Zod.

This README has two parts. **Part 1** explains how the design was made, step by step, so you can make your own. **Part 2** explains the code.

- [Run it](#run-it)
- [Part 1: how the design was made](#part-1-how-the-design-was-made)
- [Make your own: the recipe](#make-your-own-the-recipe)
- [Part 2: the code](#part-2-the-code)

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

---

# Part 1: how the design was made

## Step 1. See what is wrong

There was a first version of this shop. It worked, and it had a lot in it: a cream background, an old-style serif font, tiny capital letters everywhere, a copper accent, a paper texture, moving text, a sideways scroll and animations on almost every block.

Each of these things is fine alone. Together they had two problems:

1. **Nothing was the most important thing.** When everything moves, the eye does not know where to go.
2. **It could be any shop.** Change the name and the same page sells coffee or candles.

That second point is a very good test. **Cover the logo with your hand. Can you still tell which site it is?** If not, you have decoration, not design.

## Step 2. Find one idea in the product

Do not start with colours or fonts. Start with one question: *what is true about this product and not about the others?*

Here the answer was already in the text: **there are only eight garments, and each has a number.** A normal shop hides how small it is. This one can be proud of it.

So the idea became one sentence:

> **Eight garments, each photographed on paper of its own colour.**

From now on, this sentence takes the decisions:

| Question | Answer from the idea |
| --- | --- |
| What is on the home page? | The eight garments. All of them, at once |
| Which colours does the site use? | Black and white. The cloth brings the colour |
| What is the biggest thing on a product page? | The number |
| What does the 404 page say? | "There is no plate nine" |
| What happens after an order? | The eight colours come back, and yours opens |
| Do we need a moving text band? | It does not help the idea, so no |

If your idea cannot answer questions like these, it is still too vague. "Modern and elegant" answers nothing.

## Step 3. Make the pictures

The photos are the design here, so they came before the code. They were made with Grok, an AI image model. The trick is called **tone on tone**: a navy sweater on navy paper, a brown bag on brown paper.

Every photo used the same prompt, and only the first part changed:

```text
Photorealistic high-end menswear still life, tone on tone.

[this exact navy merino roll neck sweater, laid flat with the arms loosely folded],

whole object visible, centred with generous empty space around it,
on seamless [navy paper, the same navy as the wool].
The background is one flat even colour from edge to edge, no gradient, no horizon, no props.
Large soft daylight from the left, soft natural shadow, very crisp fabric texture,
medium format camera. No text, no labels, no logos, no stamps.
```

Why each line is there:

- **The fixed part makes a family.** Same light, same side, same distance, same camera. Eight nice photos in eight styles look like a flea market.
- **"Generous empty space"** leaves room to crop. The same photo must work in a thin strip and on a full page.
- **"One flat even colour"** lets the page continue the photo (step 4).
- **"No text"** because image models often write letters that mean nothing.

Each garment has three photos: alone, worn, and very close. To keep it the same garment, the first photo is given to the model as a **reference image** for the next ones.

### Look at every picture like a tailor

The model makes mistakes with confidence. Some that we caught:

![Four photos: trousers with a back pocket on the front, then corrected, then a lapel that looks like leather, then corrected to satin](docs/photo-fixes.webp)

- The trousers had a **back pocket on the front**.
- The satin lapel looked like **leather**.
- The shirt is sold with a round collar, and the photo had a pointed one.

When one thing is wrong, send the bad picture back and ask for one change: *"The same photograph, corrected: remove the pocket on the right side."* When the whole material is wrong, like the satin, make a new picture and say what it is *and* what it is not: *"a smooth satin surface, not leather, no grain"*. And if a word does not work, describe the shape. "Club collar" failed, and *"two collar leaves that end in smooth round semicircles, like the edge of a coin"* worked.

## Step 4. Take the colours from the pictures

Nobody chose these colours from a palette. Each one comes from its own photo, near the **right edge**, because that is where the photo touches the text on the product page.

![The product page: the photo of the ochre trousers on the left, and the text on the same ochre on the right, with a very large number 4](docs/product.webp)

The photo seems to continue under the text. This small detail does more than any animation.

You can measure a colour with a few lines (`sharp` is already installed with Next.js):

```js
// node edge.mjs
import sharp from "sharp";

const file = "public/plates/briefcase.jpg";
const { width, height } = await sharp(file).metadata();
const strip = await sharp(file).extract({ left: width - 24, top: 0, width: 24, height }).toBuffer();
const { channels } = await sharp(strip).stats();
console.log("#" + channels.slice(0, 3).map((c) => Math.round(c.mean).toString(16).padStart(2, "0")).join(""));
// #6c3f26
```

This gives the average of the edge. If the photo has a strong shadow, put both side by side and move the colour a little until the line disappears.

The colour is saved in the database as `tone`, next to the name and the price. It is a fact about the garment, not a style. A new garment brings its own colour, and no CSS changes.

### Then let the computer choose black or white text

With eight backgrounds, white text is unreadable on some and black text on others. Guessing by eye goes wrong on the middle colours, so `inkOn()` in `src/lib/format.ts` measures it:

| Cloth | Colour | Text | Contrast | With the other one |
| --- | --- | --- | --- | --- |
| Coat | `#3e3d3c` | white | 10.8 | 1.9 |
| Dinner jacket | `#212d42` | white | 13.8 | 1.5 |
| Blazer | `#e1d3c1` | black | 14.3 | 1.5 |
| **Trousers** | `#b57e45` | **black** | **6.0** | **3.5** |
| Knit | `#23324c` | white | 12.9 | 1.6 |
| Briefcase | `#6c3f26` | white | 8.8 | 2.4 |
| Boots | `#202020` | white | 16.3 | 1.3 |
| Shirt | `#f4f3f3` | black | 19.0 | 1.1 |

For normal text you need at least **4.5**. Look at the trousers: many people would choose white there, and it would fail.

The number `0.179` in the code is not magic. It is the brightness where black and white text are equally easy to read. Above it, black wins. Below it, white wins.

## Step 5. Choose two fonts, and give each one a job

| Font | Job |
| --- | --- |
| **Stardos Stencil** | The numbers and the name PLATE. Nothing else |
| **Instrument Sans** | Everything you read |

A stencil is a metal plate with letters cut out of it, used to paint numbers on boxes. So the font tells the same story as the name.

A strong font works because it is **rare**. If the buttons and the menu were stencil too, the big 4 would not be special any more.

The sizes make a big jump on purpose. The number can fill two thirds of the screen, the title is large, and the text is normal. When sizes are close to each other (20, 24, 28), the page looks unsure.

Three details to steal:

- Big text needs **tighter letters and lines**: `tracking-[-0.045em] leading-[0.9]`. Small text does not.
- `clamp(2.6rem, 7.4vw, 7.5rem)` means: grow with the screen, but never below or above these sizes.
- `tabular-nums` gives every digit the same width, so prices line up.

## Step 6. Make the layout from the idea

**The home page is the eight colours.** Eight strips, side by side, on one screen. You understand the whole shop in one second, before you read anything. On a phone the strips lie down and become rows, because eight columns on a phone would be too thin.

**Then each garment gets a full page**, and the next one slides over it like a page of a sample book. It is only CSS: every section is `position: sticky` with the same `top`.

**The shop has no gaps between the photos.** Cards with rounded corners and shadows would cut the colours into small boxes. Without gaps, the grid looks like the colour card of a cloth merchant.

**The order page brings the idea back.** The same eight strips appear, and the ones you bought open.

![The order page: a big sentence says which plate is yours, and the strip of that garment is open while the others stay thin](docs/order.webp)

This is the moment people remember, so it deserves more than a green tick. A good question for any project: *what is the happiest moment, and does it look like it?*

## Step 7. Move only what explains something

There are three big movements in the site, and each one says something:

| Movement | What it says |
| --- | --- |
| A strip opens when you point at it | "This one? Here is more of it" |
| Pages slide over each other | "This is a book with eight pages" |
| Your strips open after the order | "These are yours now" |

The strip is this small:

```css
.strip { transition: flex-grow 600ms cubic-bezier(0.2, 0.8, 0.2, 1); }
.strip:hover, .strip:focus-within { flex-grow: 3.2; }
```

- The photo inside keeps its size, and the strip only shows more of it. If the photo grew too, it would stretch.
- `:focus-within` does the same for people who use the keyboard.
- The curve starts fast and ends slowly, so it feels quick but soft.
- The only other movements are small: a photo changes or grows a little when you point at it.
- `prefers-reduced-motion` turns the movement off for people who feel sick when things move.

## Step 8. Write like a person

Words are part of the design. The first version said "Open the index" and "Catalogue · Winter issue". It sounded expensive, and nobody knew what the button did.

The left side is what the old version said, or what most shops say:

| Instead of | PLATE says |
| --- | --- |
| Open the index | All plates |
| Shipping information | Where does it go? |
| Thank you for your purchase | Plate 4 is yours. |
| Sold out | Retired |

A button says what happens when you press it. A title says something true about *this* shop.

## Step 9. Draw the logo last

A logo is the idea in its smallest form, so it is easier when the idea is clear. The question was: *can a P be made from tailoring?*

Grok drew eighteen ideas in two sheets of nine. This is the better sheet:

![Nine black logo ideas: a letter P made of a coat edge or a needle, and a round button with four holes](docs/logo-ideas.webp)

The best one is a coat edge, cut at an angle, and a button with four holes. Then it was **drawn again by hand as an SVG**, one line of code in `src/components/logo.tsx`. An AI picture is made of pixels, with edges that are never quite straight. A logo must be clean at 16 pixels in a browser tab and on a big wall.

Use AI to get many ideas fast. Do the choosing and the final drawing yourself.

## Step 10. Delete

The last step is the hardest one. For each thing on the page, ask: **does this help the idea?**

The components and the CSS went from 1449 lines to 424. The animation library, the icon package, the texture, the moving text and the JavaScript menu are gone. The site looks richer with less, because what is left has room.

---

# Make your own: the recipe

Take a project of yours and follow this. Do not open the code editor before step 5.

1. **Write the truth.** Ten facts about the product. Circle the one that no other product can say.
2. **Write the idea in one sentence.** Then ask it five questions: home page, colours, biggest thing, 404 page, happiest moment. If it cannot answer, write another one.
3. **Collect five references from outside the web.** For PLATE: cloth sample books, stencilled boxes, paint colour cards. If you copy other sites, you get the average of other sites.
4. **Make one picture, and get it perfect.** Then write its prompt as a template with a `[hole]` for the subject, and make the others.
5. **Take the colours from the pictures**, and check the contrast with numbers.
6. **Choose two fonts.** Write the job of each one. If you cannot say its job, remove it.
7. **Build the page that shows the idea first**, with real text and real photos. Never with "Lorem ipsum": you would be designing for words that do not exist.
8. **Look at it on a phone.** Then with the keyboard only.
9. **Add one movement** that explains something.
10. **Delete until it hurts.** Then cover the logo and do the test from step 1 again.

### Check before you publish

- [ ] With the logo covered, I still know which site it is
- [ ] I can say the idea in one sentence
- [ ] One thing on each page is clearly the biggest
- [ ] Every text has a contrast of 4.5 or more
- [ ] It works at 375 pixels wide, and nothing scrolls sideways
- [ ] I looked at every AI picture for hands, pockets, letters and wrong materials
- [ ] The site says that the pictures are made with AI

### Practise

1. **Easy.** Add a ninth garment in `prisma/seed.ts`. The strips and the grid still work, but which words are now wrong? What does that tell you about the design?
2. **Medium.** Take the photo of another object and measure its edge colour. Build only its product page, with the photo and the text on the same colour.
3. **Hard.** Design a shop that sells **one hundred** cheap things. The strips cannot work any more. Find the new idea first. That is the real exercise.

---

# Part 2: the code

## Where things are

| Folder | What it does |
| --- | --- |
| `src/app` | The pages. They run on the server and read the database directly |
| `src/server` | Database code. `server-only` makes the build fail if a browser file imports it |
| `src/actions` | `placeOrder`, the only thing a visitor can change in the database |
| `src/lib/bag.ts` | The bag, saved in the browser |
| `prisma` | Tables, migrations and the eight garments |

## Four lessons from the code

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

## Try it yourself

1. **Medium.** Cancel an order: give the cloth back, and make sure that pressing the button twice does not give it back twice. Write the test first.
2. **Hard.** Stock is counted per garment. Count it per size. You need a new table, a migration that keeps today's stock, and a change in `placeOrder`.

## Good to know

- The photos and the people in them are made with AI (Grok). Nobody in them is real.
- The whole shop takes at most 30 orders an hour, so a script cannot fill the database. A real shop needs a limit per visitor.
