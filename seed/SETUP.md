# Setting up a store for this theme

Everything the sections need, in the order that makes it least painful. About
25 minutes on a fresh development store.

## 1. Theme

```
shopify theme push --store your-store.myshopify.com --unpublished
```

Then publish it in **Online Store → Themes**. The homepage template, the header
group and the backdrop group are all committed, so the page comes up wired.

## 2. Definitions first

Run the mutations in [`definitions.graphql`](definitions.graphql) before you
import products — that way the metafields show up on the product pages while
you are filling them in.

Apps → **Shopify GraphiQL App** → paste each mutation → Run. If a `reviews.*`
one comes back `TAKEN`, the store already has a review app and you can skip it.

## 3. Products

Products → Import → [`products.csv`](products.csv). Nineteen products: eleven
singles, five pre-built combos, three build-your-own boxes.

The CSV deliberately includes the awkward cases:

| Case | Product |
| --- | --- |
| Sold out | Washing Machine Cleaner & Descaler (qty 0, "stop selling") |
| No image | Fabric Conditioner (leave it imageless) |
| Very long title | the laundry detergent concentrate, 130 characters |

## 4. Images

`images/` holds a PNG per product, named by handle. Two ways in:

**Fast:** Content → Files → upload everything in `images/`. Copy each file's
CDN URL, paste it into an `Image Src` column in the CSV, re-import. Shopify
matches on `Handle` and attaches the images.

**Manual:** open each product and drag its PNG in. Fine for nineteen products.

Leave **Fabric Conditioner** with no image. That is the point of it.

The three `hero-*.png` files are not product images — they go in Files and get
attached through the `custom.hero_image` metafield in the next step.

## 5. Metafield values

### Singles — `custom.benefit`

| Product | Benefit |
| --- | --- |
| Tap Cleaner & Limescale Remover | Melts hard water stains |
| Kitchen Cleaner, Foaming | Cuts grease instantly |
| Copper, Bronze & Brass Cleaner | Brings back the shine |
| Washing Machine Cleaner & Descaler | Deep-cleans your machine |
| Fabric Conditioner | Softens & freshens every wash |
| Organic Dishwash Liquid Gel | Squeaky clean dishes |
| Laundry detergent concentrate | Removes tough stains & odour |
| Non-Toxic Toilet Cleaner | Fights limescale in the bowl |
| Gentle Hydrating Liquid Handwash | Gentle hydration for hands |
| Natural Herbal Floor Cleaner | Kills 99.9% germs |
| Magic Eraser Scrub Pad | Scrubs away soap scum |

### Singles — `custom.badge`

Best seller on the tap cleaner, the kitchen cleaner and the laundry detergent.
Top rated on the copper cleaner. New on the descaler. Leave the rest empty —
the grid should have gaps, that is how you find out the layout copes.

### Singles — `reviews.rating` and `reviews.rating_count`

| Product | Rating | Count |
| --- | --- | --- |
| Tap Cleaner & Limescale Remover | 4.8 | 237 |
| Kitchen Cleaner, Foaming | 4.8 | 254 |
| Copper, Bronze & Brass Cleaner | 4.8 | 231 |
| Washing Machine Cleaner & Descaler | 4.8 | 183 |
| Organic Dishwash Liquid Gel | 4.7 | 96 |
| Laundry detergent concentrate | 4.9 | 412 |
| Non-Toxic Toilet Cleaner | 4.6 | 141 |
| Gentle Hydrating Liquid Handwash | 4.8 | 205 |
| Natural Herbal Floor Cleaner | 4.5 | 88 |
| Magic Eraser Scrub Pad | 4.4 | 61 |

Leave Fabric Conditioner without a rating. The card drops the rating line
rather than printing "★ 0.0 · 0 reviews", which is the behaviour you want on a
genuinely new product.

The reviews section averages these when you point its "Average rating from"
setting at a collection, so the headline 4.8 is computed, not typed.

### Hero renders — `custom.hero_image`

| Product | File |
| --- | --- |
| Tap Cleaner & Limescale Remover | `hero-tap-cleaner.png` |
| Kitchen Cleaner, Foaming | `hero-kitchen-cleaner.png` |
| Copper, Bronze & Brass Cleaner | `hero-copper-cleaner.png` |

### Bundles — `custom.bundle_items`, in this order

| Bundle | Contents |
| --- | --- |
| Kitchen Essentials | Kitchen Cleaner, Dishwash Gel, Tap Cleaner |
| Laundry Care Bundle | Laundry detergent, Fabric Conditioner, Descaler |
| Complete Home Bundle | Kitchen Cleaner, Laundry detergent, Floor Cleaner, Toilet Cleaner, Handwash |
| Bathroom Deep Clean | Toilet Cleaner, Tap Cleaner, Magic Eraser |
| Hard Water Solution Kit | Tap Cleaner, Toilet Cleaner |
| Build Your Box — Any 2 | Tap Cleaner, Kitchen Cleaner |
| Build Your Box — Any 3 | Kitchen Cleaner, Tap Cleaner, Dishwash Gel |
| Build Your Box — Any 5 | Kitchen Cleaner, Tap Cleaner, Floor Cleaner, Toilet Cleaner, Laundry detergent |

The tray shows the first three; the count and the contents list use the whole
list. That is why Complete Home reads "5 products" with three bottles in the
tray, exactly as the design does.

### Bundles — `custom.blurb`

| Bundle | Blurb |
| --- | --- |
| Kitchen Essentials | Everything for a sparkling kitchen, no need to pick separately. |
| Laundry Care Bundle | Softer, fresher wash, all in one box. |
| Complete Home Bundle | Our biggest saving box. |
| Bathroom Deep Clean | A complete bathroom refresh in one box. |
| Hard Water Solution Kit | A quick, focused fix for hard water stains across the home. |

### Build-your-own boxes — `custom.item_count`

2, 3 and 5 respectively. For these the shopper picks their own products, so the
count is a fact about the box rather than something to infer from the
illustration.

## 6. Collection

New collection, handle **`bestsellers`**, sort **manually**, in this order:

1. Tap Cleaner & Limescale Remover
2. Kitchen Cleaner, Foaming
3. Copper, Bronze & Brass Cleaner
4. Washing Machine Cleaner & Descaler ← sold out
5. Fabric Conditioner ← no image
6. Organic Dishwash Liquid Gel
7. Laundry detergent concentrate ← long title
8. Non-Toxic Toilet Cleaner
9. Gentle Hydrating Liquid Handwash
10. Natural Herbal Floor Cleaner
11. Magic Eraser Scrub Pad

The grid shows eight, so all three awkward cases are above the fold of that
section. The homepage template already points at this handle.

## 7. Reviews

Content → Metaobjects → Purelane review → add these five, published:

| Heading | Review | Rating | Author | Product | Verified |
| --- | --- | --- | --- | --- | --- |
| Works like a charm | Finally an eco option that cleans as well as the chemical detergent I used for years, and it smells better. | 5 | Anita | Laundry detergent | yes |
| Best dishwash ever | Our old dishwash left my help with dry, cracked skin. That stopped completely after we switched. | 5 | Priya | Dishwash Gel | yes |
| Great product, great packaging | Very soft on hands with a lovely fragrance, and it feels good to be using far less plastic. | 5 | Sunita | Handwash | yes |
| Dog friendly | We switched because chemical floor cleaners were setting off my dog's allergies. No reactions since. | 5 | Rohit S. | Floor Cleaner | yes |
| Sparkling taps again | Hard water had ruined our bathroom fittings. Two sprays and the scale wipes straight off, no scrubbing. | 5 | | Tap Cleaner | yes |

The last one has no author on purpose — it falls back to "Verified buyer".

## 8. Menu and pages

Navigation → Main menu:

| Label | Link |
| --- | --- |
| Home | `/` |
| Ingredients | `/pages/ingredients` |
| How it works | `/pages/how-it-works` |
| Shop | `/#shop` |
| Bundles | `/#bundles` |

`/#shop` and `/#bundles` work because each section has an editable **Anchor ID**
setting. Create the two pages, empty is fine.

## 9. Currency

Settings → Store details → currency **INR**. The design is priced in rupees and
every price on the page comes from Shopify's money filter, so the symbol
follows this setting rather than being written into the theme.
