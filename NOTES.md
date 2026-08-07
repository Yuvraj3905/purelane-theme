# Build notes

## What I'd flag about the original file

I read the prototype in a browser before I read its CSS, which turned out to
matter — several things in the file do not render the way the code suggests.

**There are two stylesheets and the second one wins.** Lines 12–633 are a dark
palette; lines 634–823 are a light one that overrides most of it. The light
version is what renders, so that is the design I built. The dark tokens are
dead. I resolved them into one set of tokens rather than shipping a theme with
an unused palette in it.

**Four shop cards show nothing above 760px.** `.card .shot` centres its child
with `place-items: center`, and `.pimg` has an `aspect-ratio` but no height.
The only rule that gives it one is inside `@media (max-width: 760px)`. So the
first four cards in `#shop` have empty image boxes on desktop and correct ones
on a phone. Cards five to eight use inline `<svg>` instead and are fine. Worth
saying out loud because it means the desktop shop grid in the file is not what
anyone intended.

**Dead product-page CSS leaks into a live section.** The bottom of the second
stylesheet styles a PDP that is not in this file — `.gal-main`, `.vopt`,
`.stickybuy`, and `.qty`. That last one is a quantity stepper, and it collides
with `.tier .qty`, the big "2 / PRODUCTS" number in the bundles section. The
result is a border and a white fill drawn around that number:
`border: 1px solid rgba(75,58,143,.18)` from a selector that has nothing to do
with it. I confirmed it in computed styles rather than guessing. **I dropped
it**, so the number in my build has no box around it. This is the one place
where my output deliberately differs from the file's pixels, and it is the only
one.

**The display font cannot render the currency.** Outfit ships no ₹ glyph — not
in latin, not in latin-ext. I checked the actual font tables. Every big price
in the file (`₹499`, `₹200`, `₹349` — all Outfit) therefore renders its rupee
sign from whatever fallback the visitor happens to have, next to digits that
are Outfit. It is subtle and it is on the most commercially important numbers on
the page.

**Duplicate SVG ids.** `.wl-a` and `.wl-b` each define `cg`, `wf` and `wf2`.
Ids are document-wide, so `.wl-b`'s `filter="url(#wf2)"` resolves to `.wl-a`'s
filter. The two happen to be defined identically, so it looks fine and would
break the moment anyone tuned one of them.

**`.d1` means two things.** It is the display type scale, and it is also the
animation-delay hook on hero bottles (`<span class="hp p-kbtl a d1">`). Those
spans pick up `font-size: clamp(48px,8.6vw,112px)`, `text-transform: uppercase`
and a text colour. Harmless today because the spans are empty. Not harmless the
first time someone puts text in one.

**About 100KB of the file is base64 SVG in CSS custom properties.** Fourteen
product illustrations as data URIs in `:root`. They cannot be lazy-loaded,
cannot be cached separately from the CSS, and block first paint.

**Accessibility, in rough order of how much it matters:**

- The whole announcement ticker is `aria-hidden="true"`. Free shipping and the
  ₹499 price point are hidden from screen reader users.
- The reviews marquee only pauses on `:hover` and `:focus-within`. Nothing to
  press, so on touch it never stops. That is WCAG 2.2.2.
- The reduced-motion block sets `animation-duration: .01ms !important` on
  everything. That does not stop the marquee, it makes it complete a full loop
  instantly and repeat — a jump cut, arguably worse than the movement.
- Every product image is an empty `<span role="img" aria-label="…">` with a
  background-image. No `<img>`, no lazy loading, no srcset.
- Ratings are bare `★★★★★` characters. A screen reader reads five stars as
  "black star" five times, and "★ 4.8" as "black star four point eight".
- Heading levels skip: review card titles are `<h5>` inside a section whose
  only other heading is an `<h2>`, and the reviews band has no heading at all.
- Two of the three hero promise sets are duplicates of each other (`.badges`
  for desktop, `.badgestrip` for mobile, both always in the DOM), so the three
  claims are announced twice.
- `--paper-3` is `rgba(36,26,61,.56)`, which is 3.73:1 against the page. It is
  used for 9.5px–12px text. The accent `#b8701c` is 3.48:1 and used at 10px.
- Add-to-cart buttons are `<button>` elements outside any form. The newsletter
  form is `onsubmit="return false"`.

**Performance:** one scroll handler walks the `offsetParent` chain of every
`[data-scene]` element on every frame to decide which backdrop is active, then
does it again for the progress rail. Two `feTurbulence` + `feDisplacementMap`
filters rasterise a 1800×1100 surface. `backdrop-filter: blur(24px)` on every
glass panel on the page, including on phones.

**Breakpoints:** 420, 600, 760, 820, 860, 880, 900, 1024, 1040, 1180 and 1200,
mixing `min-width` and `max-width`, sometimes both for the same component.

**Nothing is editable.** Every price, product name, review, benefit line and
saving is typed into the HTML, and section ids that the nav depends on (`#shop`,
`#bundles`) are hardcoded.

## What I changed, and why

### Data

Nothing on the page is written in Liquid that Shopify can hold instead.

| Design element | Where it comes from now |
| --- | --- |
| Product name, price, compare-at, availability, image | the product |
| "33% off", "Save ₹398", "You save ₹448" | computed from price vs compare-at |
| "★ 4.8 · 237 reviews" | `reviews.rating` / `reviews.rating_count` |
| Headline "4.8 from 8,000+ reviews" | averaged across a collection's ratings |
| "Best seller" / "New" pill | `custom.badge` |
| "Cuts grease instantly" under a combo item | `custom.benefit` on that product |
| Combo contents, "3 products", "Includes: A, B & C" | `custom.bundle_items` |
| "Our biggest saving box." | `custom.blurb` |
| "5 Products" on a build-your-own tier | `custom.item_count` |
| Hero bottle renders | `custom.hero_image`, falling back to the featured image |
| The five review cards | `purelane_review` metaobject entries |

Two decisions worth defending:

The **contents list is generated** from `bundle_items` rather than typed. In the
file it was prose: "Includes: Foaming Kitchen Cleaner, Dishwash Gel & Tap
Cleaner." A bundle whose contents change now cannot end up advertising the old
ones. Only the closing sentence is hand-written.

**Reviews are a metaobject, not section blocks.** Blocks would have worked and
would have been less setup. But a review is content — it outlives the section it
appears in, someone may want the same quote on a product page, and losing all
five because a section got deleted is a bad afternoon. `metaobject_list` gives
the marketing team pick-and-reorder in the section, with the entries themselves
living in Content.

### Reuse

`snippets/purelane-product-card.liquid` is the card. `purelane-media`,
`purelane-price`, `purelane-rating`, `purelane-icon` and `purelane-section-head`
are the pieces underneath it, and the combos, bundles and hero sections use
those pieces directly rather than reimplementing them. The rupee-sign fallback,
the no-image placeholder and the missing-rating case are each handled in exactly
one place.

`purelane-media` also solved a sizing problem the prototype solved by hand: it
publishes the image's own aspect ratio as `--pl-ar`, so any caller that sets a
height gets the right width. That is the same trick as the file's
`.p-tap { aspect-ratio: 0.6387 }` classes, except the number comes from the
image instead of being measured and typed in per product.

### Semantics and accessibility

- Real `<img>` with `srcset`, `sizes`, intrinsic `width`/`height`, `loading` and
  `fetchpriority`. The first hero bottle is the only eager, high-priority image
  on the page.
- The hero stage is a proper tab/tabpanel set: arrow keys, Home/End,
  `aria-selected`, roving tabindex. It was six-pixel buttons with `aria-label`
  and no state.
- The reviews rail has a pause button. It is injected by the custom element, so
  it can never appear without working JS behind it. Reduced motion turns the
  animation off entirely and makes the rail a keyboard-scrollable region rather
  than speeding it up to 0.01ms.
- The combos rail is focusable (`tabindex="0"`) with an accessible name, so it
  can be scrolled from the keyboard. Previously it was pointer-only.
- Stars are `aria-hidden` with a visually hidden "Rated 4.8 out of 5" beside
  them. `<s>` compare-at prices get "Regular price" / "Sale price" labels.
- One promise list, restyled per breakpoint instead of two copies in the DOM.
  Side effect: the mobile pills now carry the desktop wording, so "Safe for kids
  & pets" wraps to two lines where the file said "Kids & pet safe". The file had
  different copy per breakpoint; one editable list seemed better than two
  settings that have to be kept in sync.
- Heading levels run h1 → h2 → h3 with no skips. Every section has an accessible
  name, usually via `aria-labelledby` pointing at its own heading.
- `--pl-ink-3` went from 56% to 66% opacity and small accent text uses `#9a5c14`
  instead of `#b8701c`. Measured 3.73 → 5.06 and 3.48 → 4.78 against the page
  ground, better again on the lighter glass panels. Visually a shade darker
  on captions; I would rather ship that than 3.5:1 at 10px. `--pl-leaf` (4.38:1) is only
  used for icons, decorative stars and the focus ring, all of which need 3:1.
- Add to cart is a real form. It uses Dawn's `<product-form>` element, so it
  gets the AJAX post, the cart drawer refresh and the error handling without a
  line of bespoke cart JS. Multi-variant products link to the product page
  rather than guessing a variant.

### JavaScript

Three custom elements, 240 lines, no init function, no `DOMContentLoaded`:
`<purelane-stage>`, `<purelane-marquee>`, `<purelane-backdrop>`. Custom elements
are what makes the theme editor safe — the browser upgrades an element when it
is inserted, so a duplicated or reordered section wires itself up, and
`disconnectedCallback` clears its timers and observers. The prototype's IIFE
bound to the initial DOM, so anything added in the editor came out inert.

Things that used to be JavaScript and are now not:

- **Scroll reveal** rides Dawn's existing `.scroll-trigger` observer instead of
  shipping a second IntersectionObserver. It inherits the merchant's animation
  setting, and Dawn already disables it inside the editor, so nothing can sit
  invisible while someone is editing. The stagger comes from a `--pl-order`
  custom property written by Liquid, so it is deterministic instead of depending
  on observer batch order.
- **Backdrop depth** is an IntersectionObserver with `rootMargin: -50% 0 -50%`,
  which is a one-pixel line across the middle of the viewport. Whichever section
  crosses it owns the depth. No scroll handler, no `offsetParent` walking. It
  re-observes on `shopify:section:load`, `unload` and `reorder`.
- **Hero parallax** and the **header lift** are CSS scroll-driven animations
  behind `@supports (animation-timeline: …)`. They run off the main thread, and
  where they are unsupported the elements simply sit still, which is a fine
  resting state.

### Performance

- Google Fonts is gone. Both faces are self-hosted variable woff2, latin only,
  preloaded, `font-display: swap`. That removes a render-blocking stylesheet on
  a third-party origin plus two preconnects. Outfit's missing ₹ falls through to
  Inter (second in the display stack) rather than to a system font, and Inter's
  currency glyphs are a separate 8KB subset instead of the whole 85KB latin-ext
  block.
- The 100KB of base64 product art is gone. Images come off Shopify's CDN with
  srcset, sized per breakpoint, lazy below the fold.
- `backdrop-filter` is behind `@supports`, and only applies at ≥760px on
  hover-capable pointers, and only when the backdrop is actually on the page
  (`body:has(.pl-backdrop)`). It is the most expensive property on the page and
  it is invisible on a phone.
- Per-section CSS files, so a page without the combos rail does not download
  its stylesheet. Tokens and shared primitives are one file in the layout.
- The 18 bubbles are generated from a Liquid loop with prime-modulo placement.
  Deterministic, so it is the same on every request and there is nothing for the
  CDN to differ on.

### Merchant editability

Every section has an **Anchor ID** setting, which is how `/#shop` and
`/#bundles` keep working without ids being hardcoded. Every section has its own
padding settings and a **Backdrop depth** select. Combos and bundle tiers are
blocks pointing at a bundle product, with the flag text, the highlight and the
button label as block settings — everything else comes off the product. The
hero heading is a textarea where one line is one line, with a checkbox for
tinting the last one, rather than a text field that expects `<br>` and a
`<span>`.

The backdrop is in its own section group. It cannot be dragged between content
sections and its stacking never depends on where someone dropped it, and if it
is removed every other section still renders on the theme's background colour.
The sticky bar reserves its own space with `body:has(.pl-sticky)` instead of the
layout assuming a 74px gap at the bottom of every page.

### Breakpoints

Normalised to the values the design actually uses — 420, 600, 760, 900, 1024,
1200 — expressed consistently, with the same effective geometry. The 34px → 22px
section rhythm is one multiplier on a custom property rather than a `:root`
override, and the hero overrides just that multiplier because its top padding is
clearance for the floating header (150px → 118px) rather than part of the
rhythm.

## What I'd do with more time

- **The other nine sections.** Ingredients, how-it-works, the proof band with
  the product rotator, bundle categories, why-bundles, the full-range shelf,
  the trust bar, the signup panel and the footer. The card, media, price,
  rating, icon and section-head snippets already cover most of what they need.
- **A real bundle builder.** "Build this box" currently links to the shop grid.
  It should be a picker backed by Shopify Bundles or a cart transform function,
  with the flat price enforced server-side instead of implied by copy.
- **Measure, don't reason.** I have argued about Core Web Vitals here; I have
  not run Lighthouse against the live store on a throttled connection. The
  specific thing I want a number for is the two `feTurbulence` filters — I
  suspect the water should be a pre-rendered WebP with a CSS transform on it,
  and a mid-range Android would settle that in one trace.
- **Visual regression in CI.** I checked this build by hand-writing a static
  mock of the section markup, loading it next to the prototype at 375, 768 and
  1440, and diffing screenshots. That found three real bugs. It should be a
  Playwright job on every push rather than something I did in a terminal.
- **A designed product page.** The combo and tier cards link to product pages
  that are currently stock Dawn, which is a jarring handoff.
- **Translations.** Strings are all in `en.default.json` with plural forms, but
  there is only the one locale.
- **Fonts as a setting.** Self-hosted woff2 matches the design exactly, which
  was the brief. If the brand ever wants merchants to control typography, this
  should move to `font_picker` with Outfit and Inter as uploaded custom fonts.
