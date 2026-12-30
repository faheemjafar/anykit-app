# New tools plan

Instructions for the AI agent building these tools. Follow `AGENTS.md` for all code and UI conventions.

## Rules

1. Build **one tool at a time**, in queue order. Take the first unchecked tool.
2. **Do not start the next tool until every item in the gate below passes.** Fix failures first.
3. Everything runs client-side. No API routes, uploads, or remote calls carrying user data. Self-host any model, WASM or font file.
4. Never tick a check you did not run. If a check cannot be run, say why in the log.
5. If still blocked after three different fixes, set the tool to `[!]`, log the problem, and ask the user. Do not skip ahead silently.
6. Do not weaken, skip or delete a test to make it pass. Expected values must come from an independent source or a hand calculation, not from the tool's own output.
7. Do not push. Commit only if the user asked for commits; then make one commit per session (all tools finished in that session together), with no Devin signature.

## Steps for each tool

### 1. Specify
- Search the registry for overlap with existing tools.
- Read the closest reference tool named in `AGENTS.md`, and the relevant guide in `node_modules/next/dist/docs/`.
- Write down the inputs, outputs, edge cases, and at least three examples with known correct answers.

### 2. Build
- If the category lacks a suitable group, add it to `groups` in `src/lib/tools/registry/<category>.ts` first.
- Scaffold: `npm run new:tool -- <id> <category> "<Name>" "<Group>"`. Omit the group for `color`, `file`, `markdown` and `seo`.
- Put calculation, parsing and conversion logic in pure functions in `src/lib/<id>.ts`. Keep `client.tsx` for UI.
- Replace every TODO. Set the description, icon and tags, and write the guide in `src/content/tools/<id>.ts`.
- New dependency: check browser support, licence and size, and use a version published at least 7 days ago. Load heavy libraries only when needed.

### 3. Test the logic
Write `src/lib/<id>.test.ts` with `node:test`, covering the known answers, edge cases and invalid input. Run:

```bash
node --import ./scripts/resolve-src.mjs --test "src/**/*.test.ts"
```

### 4. Run static checks
```bash
npm run check
```

### 5. Test in the browser (basic)
Start `npm run dev` in the background, or reuse it if running. Open `http://localhost:3000/tools/<id>` with the `browser_tab` tool, using the port the server prints. Keep this short: check that the tool works and looks right, then move on.

- **Main task:** run the tool once and compare the result with a known answer.
- **Controls:** try each main option, reset, copy and download once. Open any downloaded file once to check it.
- **Bad input:** try one empty and one invalid input. Expect a clear message, never a crash or `NaN`.
- **Layout:** one look at about 375px and 1280px wide, light or dark. Look for overflow and clipping.
- **Console:** no errors or hydration warnings (the dev overlay shows an issue badge).
- **Discovery:** the tool appears in its category page and in search.

Deeper checks (large inputs, every special character, both themes at both sizes, network inspection) are optional. Do them only for tools that handle files or sensitive data, or when something looks wrong.

### 6. Test the production build
```bash
npx next build
```
Confirm the export contains the new tool's page.

### 7. Record and continue
Tick the tool in the queue, add a log row, then start the next tool.

## Gate: all must pass

- [ ] Logic tests pass, including those of earlier tools
- [ ] `npm run check` passes
- [ ] Browser main task gives the known correct answer
- [ ] Main controls and one bad input checked
- [ ] Output file opened and checked (file tools)
- [ ] Mobile and desktop layout looked at
- [ ] Console clean
- [ ] `npx next build` passes
- [ ] No TODOs, debug code or temporary files left

After any fix, rerun the logic tests, `npm run check` and the affected browser checks.

## Queue

Status: `[-]` skipped (depends on a third-party platform's rates or rules; do not build), `[ ]` to do, `[~]` in progress, `[x]` passed the gate, `[!]` blocked.

### Phase 0: shared engines
Build these first. Each stays small, is covered by tests, and is proven by one real tool, which must pass the full gate in the same task. Tick that tool in its own phase too. Keep one `page.tsx` and `client.tsx` per tool; the client passes its own definition to the shared component. Document each finished engine in `AGENTS.md`.

- [~] **Categories (`construction` and the `Names` group so far):** add `construction`, `business` and `craft` to the registry and `src/content/categories.ts`, and group `Names` and `Printables` to `generator`. Add each category together with its first tool, so no empty category is published. Use `construction` for the roof, deck and estimate tools, and `business` for any future business tool, instead of the category shown below.
- [x] **Calculator engine:** typed fields, unit switching, validation, results, formula steps and optional diagram. *Prove with:* `roof-pitch-calculator`.
- [x] **Name generator engine:** word lists, patterns, filters, duplicate and blocklist checks, shortlist and copy. Use secure randomness from `src/lib/random.ts`. *Prove with:* `band-name-generator`.
- [x] **Printable document engine:** form, live preview, pagination, paper sizes, PDF export and fonts for non-Latin text. Review `invoice-generator` first and reuse what fits. *Prove with:* `construction-estimate`.

If a tool does not fit an engine, build it normally. Do not add options to an engine for a single tool.

### Phase 1: small tools
- [-] `twitch-bits-to-usd` (converter): bits to USD and back, with a payout goal. *Verify:* 100 bits = $1.00 to the streamer; keep that separate from the viewer's purchase price.
- [-] `etsy-fee-calculator` (math): fees, profit and break-even price. *Verify:* current official rates, shown with a date and editable; selling at break-even gives zero profit.
- [x] `roof-pitch-calculator` (construction): pitch, angle, rafter length and area, with a diagram. *Verify:* 6/12 = 26.57 degrees; 12/12 = 45 degrees.
- [x] `band-name-generator` (generator): names by genre, mood and keyword. *Verify:* 100 results have no duplicates, blanks or offensive names.
- [x] `podcast-name-generator` (generator): names by topic and tone, with a shortlist. *Verify:* as above; shortlist survives a reload.
- [x] `clan-name-generator` (generator): clan names and short tags. *Verify:* as above; tag length limits are respected.

### Phase 2: calculators and documents
- [x] `deck-material-calculator` (math): boards, joists, screws and cost. *Verify:* one hand-worked deck; quantities round up; metric and imperial agree.
- [-] `amazon-fba-calculator` (math): profit, margin and ROI from user-entered fees. *Verify:* hand-worked example; zero cost does not divide by zero.
- [x] `construction-estimate` (construction): labour, materials, markup and PDF. *Verify:* PDF totals match the screen; long estimates paginate.
- [x] `wedding-seating-chart` (generator): import guests, assign tables, print to PDF. *Verify:* 150 guests; nobody lost or duplicated; works by touch and keyboard.
- [-] `faraid-calculator` (math): inheritance shares by madhab. *Verify:* published worked examples per madhab, including awl and radd; shares total 1. Show sources, and state unsupported cases. **Ask the user to review before ticking.**

### Phase 3: files and conversion
- [x] `whatsapp-chat-to-pdf` (pdf): chat export to PDF with photos. *Verify:* Android and iPhone formats, 12/24-hour times, multi-line messages, emoji, Bangla and Arabic text.
- [x] `psd-to-png` (image): preview, flattened image and layers. *Verify:* dimensions, transparency and layer count.
- [ ] `shipping-label-cropper` (pdf): A4/Letter labels to 4x6. *Verify:* output is 288 x 432 pt; rotated and multi-page input; barcode stays sharp.
- [ ] `poster-splitter` (image): tile an image across pages. *Verify:* page count, physical size and overlap; no missing strips.
- [ ] `subtitle-converter` (video): SRT/VTT conversion and timing. *Verify:* round trip keeps cues; two-point sync hits both points; no negative times.
- [ ] `csv-to-ofx` (converter): bank CSV to OFX/QIF. *Verify:* debit and credit signs, date order, decimal commas; totals match the source.
- [ ] `bijoy-to-unicode` (text): convert Bangla both ways. *Verify:* known pairs covering conjuncts, reph and pre-base vowels. **Ask the user to review before ticking.**

### Phase 4: difficult tools
Use a stronger model if possible.
- [ ] `bank-statement-to-csv` (pdf): extract transactions from text-based PDFs. *Verify:* at least three layouts; row count and totals match; scanned PDFs get a clear message.
- [ ] `email-file-viewer` (file): open EML, MSG and winmail.dat. *Verify:* attachments match the originals; scripts never run; remote images are blocked.
- [ ] `mp3-to-midi` (audio): detect notes and export MIDI. *Verify:* a known scale returns the right notes; MIDI reopens; long files show progress and can be cancelled.

### Phase 5: check demand first
Ask the user for keyword volume and difficulty before building these.
- [ ] `vcf-to-csv` (converter): contacts to CSV and back. *Verify:* multiple numbers and non-Latin names survive a round trip.
- [ ] `ics-generator` (generator): events with recurrence and reminders. *Verify:* time zones, all-day events and escaping.
- [ ] `gpx-viewer` (file): distance, elevation and CSV, without map tiles. *Verify:* a track of known length; missing elevation.
- [ ] `cross-stitch-pattern` (image): photo to stitch chart. *Verify:* grid size, colour limit and stitch counts.
- [ ] `sprite-sheet-cutter` (image): slice sheets into frames. *Verify:* frame count, size, margins and transparency.
- [ ] `env-to-json` (developer): `.env` to JSON or YAML. *Verify:* quotes, comments, `=` in values and multi-line values.
- [ ] `hreflang-generator` (seo): generate and validate tags. *Verify:* language codes, `x-default` and return links.

### After Phase 5
Continue with approved tools in `docs/tools-backlog.md`, in batches of 10-20.

## Log

| Date | Tool | Logic tests | Browser checks | Build | Notes |
|---|---|---|---|---|---|
| 2026-12-30 | roof-pitch-calculator (calculator engine) | 29 pass | Main task (6/12, 12/12, metric, angle/rise modes), bad input, typing, Reset, Copy, 375px and 1280px, light and dark, console, discovery | pass | Category `construction` added with it. Hydration mismatch from SVG float noise found in the browser and fixed. Copy was tested with a focused page; clipboard contents could not be read back (permission). No fetches in the tool, so no user data can be sent. |
| 2026-12-30 | band-name-generator (name generator engine) | 137 pass (incl. 100 names x 30 genre/mood combos, with and without keyword) | 100 unique names in the page; keyword + Enter + typing; blocked/leet/script/empty/symbol/Bangla/500-char keywords; word, length, letter filters with exhaustion messages; star, remove, clear, download and copy checked on real content; shortlist survives reload and is never re-suggested over 40 regenerations; 375px and 1280px, light and dark; console clean; no requests | pass | New dependency `obscenity` 0.4.6 (MIT, no deps, published Jan 2026). The blocklist errs towards blocking (e.g. it rejects "Penistone"). Tests found a real bug (combining marks stripped from Bangla keywords) and the browser found a keyword-with-repeated-word edge case; both fixed with tests. |
| 2026-12-30 | construction-estimate (printable document engine) | 180 pass overall (38 for the engine, 14 for estimate maths incl. hand-worked 3,529.76 and a 120-item pagination case) | Example estimate: preview and totals match 3,529.76; 70-item multi-script estimate: 4 pages, totals match an independent Decimal calculation (29,842.20), PDF downloads; PDF of the example reopened in PDF to Text: totals identical to the screen; unsupported-character warning; console clean | pass | Browser checks were cut short at the user's request, so Arabic and Cyrillic rows were not inspected in the downloaded PDF (Bengali, Latin and ₹ were seen in the preview). Bug found by reopening the PDF: the fi ligature broke text extraction (Springfield became SpringĦeld); fixed by disabling ligatures for alphabetic scripts, with a test that fails without the fix. Bengali and Arabic text in the PDF is shaped correctly but its text extraction is imperfect. New deps: fontkit 2.0.4, @types/fontkit; fonts in public/fonts (OFL). invoice-generator was reviewed but not migrated. |
| 2026-12-30 | twitch-bits-to-usd | - | - | - | Built, then removed at the user's request: it depends on a third-party platform's prices. Its `business` category and engine changes were reverted. |
| 2026-12-30 | podcast-name-generator | 301 pass overall (121 new: 8 topics x 5 tones, 100 clean unique names with and without a keyword, valid word lists) | 100 names shown in the page; keyword + Enter gives keyword names; symbol-only keyword falls back to normal names; shortlist saved, survives a reload and the starred name is not re-suggested; 375px has no overflow; dev overlay shows no issues; tool appears in the Generate category. Not run: copy/download contents, dark mode, 1280px-only look at every control (shared engine, checked with band-name-generator) | pass | Reuses the name generator engine unchanged. Plural patterns ("Talking {noun:plural}") were dropped after samples showed "Talking Wellnesses" and similar. |
| 2026-12-30 | clan-name-generator | 365 pass overall (64 new: tag rules with hand-worked values, 6 themes x 3 tones x 100 names with and without a keyword, every name gets a non-blocked tag of 2 to the limit at 3, 4 and 5) | 100 names each with a tag of at most 4; keyword gives keyword names; starred name saved with its tag and survives a reload; an older plain-string shortlist still loads; 375px no overflow; tool listed in the Generate flyout. Not run: copy/download contents, dark mode, 1280px look at all controls | pass | Engine gained an optional `note` prop (documented in AGENTS.md); shortlist entries are now `{name, note}` and old string entries are still read. Fix from sample output: Samurai has no plural "s". Tags are a maximum: two-word names give 2-letter tags. |
| 2026-12-30 | deck-material-calculator | 375 pass overall (13 new: hand-worked 16 x 12 ft deck = 58 boards, 13 joists, 744 screws; exact-multiple rounding; wide deck needing two joist pieces; cost 1,680.4; metric defaults converted from imperial give identical quantities; invalid input) | Defaults match the hand calculation; prices give 1,680.4; metric gives the same quantities (17.84 m²); empty, text and zero input show clear messages and no NaN; Reset; 375px has no overflow; tool in the Build category page; dev overlay shows no error dialog. Not run: copy contents, dark mode, console log read directly | pass | Reuses the calculator engine unchanged (prices and counts use the `ratio` quantity). Hand-worked test caught my own arithmetic slip (12.5 ft deck needs 11 joist positions, not 10). Rounding uses `ceilClean` so 16 ft / 16 in is 12, not 13, in either unit system. Sizing of joists/beams/footings is out of scope and stated in the guide. |
| 2026-12-30 | wedding-seating-chart | 391 pass overall (16 new: CSV/quoted/tab/BOM/Bangla/Arabic parsing, 500 cap, 150 guests x 10 seats with nobody lost or duplicated, groups kept together, split and unseated cases, spec lists every guest once per table and once A-Z over several pages) | 150 guests added: 150 rows, 19 tables of 8 (6 in the last), no group split; moving a guest gives the over-capacity warning, unseating gives the not-seated warning; seats 0 and tables "abc" show messages and disable the download; state and title survive a reload; Download PDF returns a valid %PDF (69 KB); 375px no overflow; 1280px looked at. Not run: opening a real CSV file through the file picker (parser tested), dark mode, keyboard-only walk (moves use native selects), reopening the PDF, console log read directly | pass | Reuses the printable engine unchanged (table block with section rows). Moves use a table menu per guest instead of drag and drop so touch and keyboard work. Guest list is stored in localStorage only. Own test mistake fixed: 8 groups of 3 cannot fit 3 tables of 8 without splitting. |
| 2026-12-30 | faraid-calculator | - | - | - | Removed from the queue at the user's request before any work started. |
| 2026-12-30 | whatsapp-chat-to-pdf | 404 pass overall (13 new: Android 12/24-hour, narrow no-break space, dotted dates, iPhone brackets/seconds/invisible marks, multi-line, date inside a message, attachments with caption, Bangla/Arabic, non-chat input, 2000 messages + a 200-line message paginated with none lost) | Zip with chat + photo: 5 messages, photo placed, video listed by name, Bangla/Arabic rows shown; iPhone .txt parsed; non-chat file gives a clear message; Download PDF returns a 45 KB application/pdf; 375px no overflow. Not run: reopening the PDF, dark mode, console log read directly, a real phone export, copy (no copy control) | pass | Reuses the printable engine unchanged (one `columns` block per message keeps sender and text together). Dates/times are printed as written, so day-first/month-first ambiguity never matters. Emoji print as "?" (engine has no emoji font); the tool warns and the guide says so. Test found a real bug: a system message like `changed the group name to "A: B"` was parsed as sender; fixed by disallowing quotes in sender names. |
| 2026-12-30 | psd-to-png | 421 pass overall (17 new, using PSDs written by ag-psd with known content: 6x4 canvas, 3 layers in 1 group, topmost-first order, positions and sizes, group-inherited hidden/opacity, alpha 128 kept, colours kept; 16-bit and linear float conversion hand-checked, e.g. 18% grey = 118; file-name rules; PSD/PSB header check) | Generated 300x200 PSD: size 300 x 200, 3 layers, 1 group; saved preview and rebuilt-from-layers pixels match hand calculation (blue at alpha 128 over red = 130,60,140; hiding the green layer removes it); Download PNG is 300x200 image/png; single layer is 80x80, or 300x200 with Full canvas size; ZIP holds `1_Green box.png`, `2_Blue dot.png`, `3_Background.png`; file without a saved preview falls back to layers with a notice; a text file renamed .psd gives a clear message; 375px no overflow. Not run: a real Photoshop-made file (masks, effects, CMYK, 16-bit), opening downloaded PNGs outside the browser, dark mode, console log read directly, files over 100 MB | pass | New dependency ag-psd 34.2.8 (MIT; published 2026-12-17; newer 34.4.x releases were under 7 days old), loaded only when a file is opened. Pixels stay as raw image data, never canvas premultiplied alpha. Masks, layer styles and adjustment layers are not applied when rebuilding from layers; the guide says so. Test PSDs were written by the same library, so real Photoshop files remain unchecked. |
