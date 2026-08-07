# Purelane

The `purelane-homepage.html` prototype, rebuilt as production Shopify sections
on stock Dawn 15.5.0.

**Dev store:** https://purelane-dev-zmfgoncs.myshopify.com
**Storefront password:** sent with the submission email.

## The five sections

| Section | File | Prototype |
| --- | --- | --- |
| Hero | `sections/purelane-hero.liquid` | `section.hero` |
| Shop / product grid | `sections/purelane-product-grid.liquid` | `#shop` |
| Best-selling combos | `sections/purelane-combos.liquid` | `#combos` |
| Bundles | `sections/purelane-bundles.liquid` | `#bundles` |
| Reviews rail | `sections/purelane-reviews.liquid` | `#reviews` |

Beyond the five: the animated water backdrop (`purelane-backdrop`, in its own
section group), the floating header pill (`purelane-header`), the announcement
ticker (`purelane-announcement`) and the mobile sticky bar
(`purelane-sticky-cta`). The hero is unreadable without the backdrop and wrong
at 375px without the sticky bar, so those two came along with the five.

## Shared pieces

```
snippets/purelane-product-card.liquid   the card, used by the grid
snippets/purelane-media.liquid          product image, or the no-image tile
snippets/purelane-price.liquid          price, compare-at, computed saving
snippets/purelane-rating.liquid         stars from the reviews metafields
snippets/purelane-section-head.liquid   kicker / heading / leaf rule / lede
snippets/purelane-icon.liquid           the icon set
snippets/purelane-water.liquid          the four SVG water layers
assets/purelane.css                     tokens and shared primitives
assets/purelane.js                       three custom elements
```

## Reading order

1. [`NOTES.md`](NOTES.md) — what's wrong with the original file, what I changed,
   what I'd do next.
2. [`AI-WORKFLOW.md`](AI-WORKFLOW.md) — what I delegated and where it bit me.
3. [`seed/SETUP.md`](seed/SETUP.md) — getting a store to this state.
4. [`seed/definitions.graphql`](seed/definitions.graphql) — the six metafield
   definitions and the review metaobject, with the reason for each.

## Everything after the first commit is mine

`git log` starts at unmodified Dawn 15.5.0 (`Shopify/dawn@83d5e6b`) so the diff
against stock is the whole of the work. Dawn files I touched: `layout/theme.liquid`
(self-hosted fonts, the base stylesheet, the backdrop section group),
`locales/en.default.json` (a `purelane` namespace), `templates/index.json` and
`sections/header-group.json`.

`shopify theme check` reports zero offences in Purelane files.
