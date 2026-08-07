# Notes on the AI workflow

## What I delegated

**Reading the file.** 148KB, 1716 lines, some of them 8,000 characters wide. I
had the model give me a structural map first — where each section starts, which
selectors belong to which block, which CSS rules are overridden by the second
stylesheet — before I read anything in detail myself. That is the part I would
delegate every time. It is mechanical, it is exactly the kind of thing that is
tedious and error-prone by hand, and it is cheap to verify.

**Mechanical extraction.** Fourteen base64 SVGs out of `:root`, four inline SVG
bottles out of the shop cards, the four water layers out of the backdrop with
their `<defs>` deduplicated and ids rewritten. All of it scripted, none of it
retyped. Same for converting the SVGs to PNGs at a sensible density and pulling
the two font faces down as variable woff2.

**The first pass of each CSS port.** Take the prototype's rules for a component,
resolve the V1/V2 override, rename to a namespaced class, output mobile-first.
Fast, and about eighty per cent right.

**Boilerplate with a shape.** Section schemas are long and repetitive. Once the
first one was the way I wanted it, the rest were quick.

## Where it failed me

**It agreed with the CSS instead of looking at the page.** The empty shop-card
images, the border around the bundles tier number — neither came out of reading
code. Both came out of screenshotting the prototype in a real browser and then
querying computed styles. The model was perfectly happy to port
`.card .shot { place-items: center }` and tell me it matched, because it does
match the source. It just does not match the design. Anything described as
"pixel-accurate" needs pixels in the loop.

**It wrote CSS that was plausible and wrong.** My first hero used a percentage
height with `width: auto` on the bottle images. Reads fine. Does not resolve in
a flex container, and the bottles came out 500px wide instead of 150px. It took
a static mock and a `getBoundingClientRect` dump to see it. Sizing that depends
on the interaction of flex, grid, percentages and replaced-element aspect ratios
is not something to accept on inspection.

**It could not have known about the rupee sign.** Outfit having no ₹ glyph is a
fact about a binary file. The model happily generated `@font-face` rules for a
subset that turned out to be empty and therefore an invalid font. The browser
console said `OTS parsing error: glyf: zero-length table`, which is how I found
it. Then `fontTools` confirmed the glyph does not exist in any Outfit subset.
Three tools, none of them the language model.

**Liquid filter chaining.** `'key' | t: amount: saving | money` looks right and
silently does the wrong thing — `money` applies to the translated string, not
the number. I wrote that three times in three different files before I started
assigning the formatted value first. Small, repeated, and invisible until
something renders.

**Metaobject field access.** `review.heading` versus `review.heading.value`.
Both parse. One works.

## What I'd systematise for twenty more of these

**A reference harness, first commit, before any code.** Serve the prototype
locally, patch out third-party font links so type is not lying to you, freeze
animations and force reveal states, then screenshot every named section at 375,
768 and 1440. Do the same for the built theme and diff. I built this by hand
this time and it paid for itself three times over; next time it is a script that
takes a filename, and the diff runs in CI.

**Lint before review, every time.** `shopify theme check` caught the two things
worth catching in my Liquid (a `<link rel="preload">` that should have been
`preload_tag`) and confirmed there was nothing else. It costs seconds. It goes in
a pre-commit hook, not in my head.

**But `theme check` is not the upload validator.** It passed a schema the server
rejected twice: a range setting with 121 steps against a 101 limit, and a custom
section group whose `type` needs a `custom.` prefix. Neither is discoverable
without a push. So the loop is check, then push to an unpublished theme, then
read the errors — and the range-step arithmetic is now a script over every
schema in the theme rather than something to eyeball.

**A static mock per section, as a build artefact.** The single highest-value
thing I did. Hand-write the HTML the Liquid emits, point it at the real CSS, load
it in a browser. It catches sizing and cascade bugs without a store, a push, or
a theme editor. For twenty of these I would generate the mock from the section's
own markup rather than writing it twice.

**A checklist the model runs against its own output.** The same five things were
wrong in the same way every time: money filter chaining, `.value` on metaobject
and metafield access, integer division in Liquid (`divided_by` on two integers),
percentage heights without an explicit aspect ratio, and hardcoded English where
a locale key belongs. That is a lint rule set, not a thing to remember.

**Contrast maths as a script, not a paragraph.** I computed relative luminance
for four token colours by hand in the middle of writing CSS. That is a
twenty-line script that takes the token file and prints failures.

**Where I would not use AI at all:** deciding what data model the design implies.
Whether reviews are section blocks or a metaobject, whether the combo contents
list is typed or generated, whether the tier count is a metafield or inferred —
those are the decisions the whole build hangs off, they need to be argued from
how a marketing team actually works, and they are cheap to get wrong and
expensive to change. The model is useful for listing the options. Picking is the
job.
