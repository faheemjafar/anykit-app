# Tools backlog

Candidates to build after `docs/new-tools-plan.md`. The same rules, steps and gate apply to every tool here.

## Before building from this list

1. **Demand check.** Nothing here is approved yet. The user looks up `docs/tools-keywords.txt` in a keyword tool and changes approved tools from `[ ]` to `[>]`. Build only `[>]` tools.
2. **Merge near-duplicates.** If two tools would share the same inputs, output and search intent, build one page. Do not publish pages that differ only by a word.
3. **Batches of 10-20.** Finish a batch, stop, and let the user review search results before the next one.
4. **Every page earns its place.** It needs its own logic or data, a worked example, and guide text written for that task.

Status: `[ ]` needs demand check, `[>]` approved, `[~]` in progress, `[x]` passed the gate, `[!]` blocked, `[-]` rejected.

`(Ahrefs: volume / difficulty / traffic potential)` marks figures published in July 2026: https://ahrefs.com/blog/the-free-tools-seo-strategy/. Everything else has no demand data.

## A. Construction and trade

Category: `construction` (new). Engine: calculator. Support metric and imperial, a waste allowance, and optional cost. Verify each against a hand-worked example.

- [ ] `concrete-slab-calculator`: volume, bags and cost for a slab
- [ ] `concrete-block-calculator`: blocks and mortar for a wall with openings
- [ ] `concrete-column-calculator`: volume for round and square columns
- [ ] `post-hole-concrete-calculator`: bags per hole, less the post volume
- [ ] `rebar-calculator`: bar count, length and weight for a grid
- [ ] `mortar-calculator`: cement and sand by mix ratio
- [ ] `brick-calculator`: bricks for a wall by brick size and joint
- [ ] `gravel-calculator`: volume and weight by gravel type
- [ ] `topsoil-calculator`: volume and bags for beds and lawns
- [ ] `mulch-calculator`: volume and bags by bed shape and depth
- [ ] `sand-calculator`: volume and weight for bedding or sandpits
- [ ] `asphalt-calculator`: tonnage by area, thickness and density
- [ ] `paver-calculator`: pavers, base and bedding sand
- [ ] `polymeric-sand-calculator`: bags by paver size and joint width
- [ ] `retaining-wall-calculator`: blocks, caps and backfill; materials only, no structural design
- [ ] `paint-calculator`: paint by room, coats and openings
- [ ] `wallpaper-calculator`: rolls by room size and pattern repeat
- [ ] `tile-calculator`: tiles and boxes, with a layout preview
- [ ] `grout-calculator`: grout by tile size, joint and depth
- [ ] `thinset-calculator`: adhesive by trowel size and area
- [ ] `drywall-calculator`: sheets, screws, tape and compound
- [ ] `plaster-calculator`: plaster volume by coat thickness
- [ ] `insulation-calculator`: packs by area and target R-value
- [ ] `flooring-calculator`: boards and boxes for multiple rooms
- [ ] `baseboard-calculator`: trim lengths, with a cut plan
- [ ] `stair-calculator`: rise, run and stringer length, with a diagram
- [ ] `baluster-spacing-calculator`: count and even spacing for a railing
- [ ] `fence-calculator`: posts, rails, pickets and concrete
- [ ] `wall-framing-calculator`: studs and plates with openings
- [ ] `board-foot-calculator`: lumber volume and cost for a cut list
- [ ] `plywood-calculator`: sheet count, with a simple cut layout
- [ ] `siding-calculator`: siding for walls and gables, less openings
- [ ] `roofing-shingle-calculator`: squares, bundles and underlayment
- [ ] `metal-roofing-calculator`: panels and screws by roof slope
- [ ] `gutter-calculator`: gutter lengths, downspouts and hangers
- [ ] `french-drain-calculator`: gravel, pipe and fabric by trench size
- [ ] `epoxy-resin-calculator`: resin and hardener by mix ratio
- [ ] `pool-volume-calculator`: volume by shape and depth profile
- [ ] `tank-volume-calculator`: full and partial volume by tank shape
- [ ] `pipe-volume-calculator`: liquid volume and weight in a pipe
- [ ] `voltage-drop-calculator`: drop by wire size, length and load; show the formula and safety note
- [ ] `conduit-fill-calculator`: fill percentage from user-entered wire and conduit sizes
- [ ] `room-btu-calculator`: heating or cooling estimate by room
- [ ] `picture-hanging-calculator`: nail positions for evenly spaced frames

## B. Sellers, creators and business

Category: `business` (new). Engine: calculator. Platform fees must be editable and show the official source and date checked.

- [ ] `ebay-fee-calculator`: fees, profit and break-even price
- [ ] `shopify-fee-calculator`: plan and payment costs per order
- [ ] `paypal-fee-calculator`: fee, net amount and amount to request
- [ ] `stripe-fee-calculator`: fee and gross-up by card type
- [ ] `poshmark-fee-calculator`: seller earnings and target list price
- [ ] `depop-fee-calculator`: seller earnings after fees and postage
- [ ] `mercari-fee-calculator`: seller earnings after fees and postage
- [ ] `tiktok-shop-fee-calculator`: profit after fees and affiliate commission
- [ ] `gumroad-fee-calculator`: creator earnings per sale and month
- [ ] `patreon-fee-calculator`: creator earnings by tier and member count
- [ ] `youtube-ad-revenue-calculator`: earnings range from views and RPM
- [ ] `sponsorship-rate-calculator`: price range from reach and engagement
- [ ] `engagement-rate-calculator`: rate by followers, reach or views
- [ ] `cpm-calculator`: solve for CPM, spend or impressions
- [ ] `roas-calculator`: ROAS and break-even ROAS from margin
- [ ] `break-even-calculator`: break-even units and revenue, with a chart
- [ ] `markup-calculator`: convert between cost, price, markup and margin
- [ ] `wholesale-price-calculator`: wholesale and retail price from cost
- [ ] `stacked-discount-calculator`: true discount from several offers
- [ ] `landed-cost-calculator`: unit cost with freight, duty and tax
- [ ] `dimensional-weight-calculator`: billable weight by carrier divisor
- [ ] `reorder-point-calculator`: reorder level with safety stock
- [ ] `inventory-turnover-calculator`: turnover ratio and days in stock
- [ ] `freelance-rate-calculator`: hourly rate from income goal and costs
- [ ] `commission-calculator`: flat and tiered sales commission
- [ ] `overtime-pay-calculator`: pay from hours and user-set multipliers
- [ ] `tattoo-price-calculator`: quote by size, time and complexity (Ahrefs: 350 / 1 / 1,700)
- [ ] `handmade-pricing-calculator`: price from materials, time and overheads
- [ ] `print-on-demand-profit-calculator`: profit per item after all costs

## C. Name generators

Category: `generator`, group: `Names` (new). Engine: name generator. Each needs its own curated word lists and naming rules. Build the D&D generator first and split out a race only if it has separate demand.

- [ ] `dnd-name-generator`: character names by race and gender (Ahrefs: 2,100 / 14 / 18,000)
- [ ] `elf-name-generator`: elf names by style, with meanings
- [ ] `dwarf-name-generator`: dwarf first and clan names
- [ ] `orc-name-generator`: orc names and epithets
- [ ] `dragon-name-generator`: dragon names and titles by element
- [ ] `vampire-name-generator`: gothic and modern vampire names
- [ ] `pirate-name-generator`: pirate names, nicknames and ships
- [ ] `superhero-name-generator`: hero names from chosen powers
- [ ] `villain-name-generator`: villain names and titles by type
- [ ] `wizard-name-generator`: wizard names by school of magic
- [ ] `kingdom-name-generator`: kingdoms and realms by culture
- [ ] `tavern-name-generator`: taverns, with a signature dish or rumour
- [ ] `planet-name-generator`: planets by type and naming style
- [ ] `spaceship-name-generator`: ships by class and faction
- [ ] `weapon-name-generator`: fantasy weapons by type and rarity
- [ ] `team-name-generator`: teams by sport, work or mood
- [ ] `fantasy-football-name-generator`: fantasy team names from puns and themes
- [ ] `trivia-team-name-generator`: quiz team names by theme
- [ ] `dog-name-generator`: dog names by size, coat and style
- [ ] `cat-name-generator`: cat names by coat and personality
- [ ] `horse-name-generator`: stable and show names
- [ ] `boat-name-generator`: boat names by type and humour
- [ ] `farm-name-generator`: farms and homesteads by landscape
- [ ] `bakery-name-generator`: bakery names by style and speciality
- [ ] `salon-name-generator`: hair, nail and beauty business names
- [ ] `restaurant-name-generator`: names by cuisine and atmosphere
- [ ] `youtube-channel-name-generator`: channel names by niche, with length check
- [ ] `newsletter-name-generator`: newsletter names by topic and tone
- [ ] `username-generator`: usernames by keyword, style and length
- [ ] `wifi-name-generator`: network names within the 32-byte limit

## D. Printable documents and worksheets

Category: `generator`, groups: `Documents` and `Printables` (new). Engine: printable document. Verify the PDF by reopening it, checking page size, page breaks and non-Latin text.

- [ ] `receipt-generator`: sales and rent receipts for the user's own business
- [ ] `quote-generator`: itemised price quotes with an expiry date
- [ ] `packing-slip-generator`: packing slips without prices
- [ ] `purchase-order-generator`: numbered purchase orders
- [ ] `delivery-note-generator`: delivery notes with a signature area
- [ ] `credit-note-generator`: credit notes linked to an invoice number
- [ ] `timesheet-generator`: weekly timesheets with totals
- [ ] `work-schedule-maker`: staff rota with hours per person
- [ ] `certificate-maker`: award certificates, with batch names from CSV
- [ ] `gift-certificate-maker`: gift certificates with unique codes
- [ ] `raffle-ticket-generator`: numbered tickets with stubs
- [ ] `event-ticket-maker`: tickets with seat numbers and QR codes
- [ ] `bingo-card-generator`: unique cards from numbers or custom words
- [ ] `word-search-generator`: puzzles with an answer key
- [ ] `crossword-generator`: crosswords from words and clues, with an answer key
- [ ] `sudoku-generator`: puzzles with one solution, by difficulty
- [ ] `name-tag-generator`: badges from a CSV list
- [ ] `place-card-maker`: folded table cards from a guest list
- [ ] `address-label-generator`: label sheets from CSV by label size
- [ ] `chore-chart-maker`: weekly chore charts for families
- [ ] `meal-planner`: weekly plan with a shopping list
- [ ] `graph-paper-generator`: grid, dot, isometric and music paper
- [ ] `handwriting-worksheet-generator`: tracing sheets from custom text
- [ ] `math-worksheet-generator`: arithmetic sheets with an answer key
- [ ] `flashcard-maker`: double-sided cards from a list
- [ ] `tattoo-consent-form`: editable form, with a note to get legal review (Ahrefs: 150 / 0 / 800)
- [ ] `photography-contract`: editable template, with a note to get legal review (Ahrefs: 1,100 / 6 / 2,400)
- [ ] `real-estate-flyer-maker`: one-page flyers from photos and details (Ahrefs: 350 / 8 / 1,600)
- [ ] `podcast-script-template`: segment builder with timings (Ahrefs: 600 / 1 / 1,400)

## E. Files, data and publishing

Category is shown for each tool. No shared engine: use the `AGENTS.md` scaffolds. Verify with real sample files and a round trip where possible.

- [ ] `gps-file-converter` (converter): convert between GPX, KML and TCX
- [ ] `geojson-to-csv` (converter): features to rows, and points back again
- [ ] `ris-to-bibtex` (converter): convert citation files both ways
- [ ] `ofx-to-csv` (converter): OFX, QFX and QIF transactions to CSV
- [ ] `mt940-to-csv` (converter): bank MT940 statements to CSV
- [ ] `bookmarks-to-csv` (converter): browser bookmark exports to CSV
- [ ] `har-viewer` (developer): inspect requests and remove secrets before sharing
- [ ] `properties-to-json` (developer): Java properties to JSON and back
- [ ] `ini-to-json` (developer): INI to JSON and back
- [ ] `plist-to-json` (developer): XML and binary plist to JSON
- [ ] `jsonl-to-json` (developer): JSON Lines to JSON or CSV and back
- [ ] `csv-to-html-table` (developer): clean HTML table with header options
- [ ] `sqlite-viewer` (developer): browse tables and run read-only queries
- [ ] `csv-merger` (file): combine CSV files with matching or different columns
- [ ] `csv-splitter` (file): split by row count or column value
- [ ] `font-viewer` (file): preview fonts, glyphs and metadata
- [ ] `stl-viewer` (file): view 3D models with size and volume
- [ ] `gedcom-viewer` (file): browse a family tree file
- [ ] `exif-viewer` (image): view and remove photo metadata
- [ ] `twitch-panel-maker` (image): matching panels, exported as ZIP (Ahrefs: 450 / 3 / 2,800)
- [ ] `cbz-to-pdf` (pdf): comic archives to PDF in page order
- [ ] `pdf-booklet-maker` (pdf): reorder pages for folding and stapling
- [ ] `meta-description-generator` (seo): template-based drafts with a pixel-width preview (Ahrefs: 1,600 / 12 / 4,200)

## F. Hobby, craft and kitchen

Category: `craft` (new). Engine: calculator, except the bead pattern tool.

- [ ] `yarn-yardage-calculator`: yarn and skeins by project and weight
- [ ] `knitting-gauge-calculator`: resize stitches and rows to your gauge
- [ ] `fabric-yardage-calculator`: fabric for repeated pieces by width
- [ ] `quilt-binding-calculator`: strips and fabric for binding
- [ ] `quilt-backing-calculator`: backing fabric and seam layout
- [ ] `cake-pan-converter`: scale a recipe between pan sizes
- [ ] `bakers-percentage-calculator`: dough weights and hydration, including starter
- [ ] `candle-wax-calculator`: wax and fragrance by container
- [ ] `aquarium-water-change-calculator`: water change needed for a target level
- [ ] `filament-cost-calculator`: 3D print cost from weight, time and power
- [ ] `bead-pattern-maker`: photo to bead chart with colour counts
- [ ] `miniature-scale-converter`: real sizes to common model scales
- [ ] `plant-spacing-calculator`: plants per bed in square or triangular grids
- [ ] `abv-calculator`: alcohol content from gravity readings
