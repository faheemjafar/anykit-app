# New tools plan

Instructions for the AI agent building these tools. Follow `AGENTS.md` for all code and UI conventions.

## Rules

1. Build **one tool at a time**, in queue order. Take the first unchecked tool.
2. **Do not start the next tool until every item in the gate below passes.** Fix failures first.
3. Everything runs client-side. No API routes, uploads, or remote calls carrying user data. Self-host any model, WASM or font file.
4. Never tick a check you did not run. If a check cannot be run, say why in the log.
5. If still blocked after three different fixes, set the tool to `[!]`, log the problem, and ask the user. Do not skip ahead silently.
6. Do not weaken, skip or delete a test to make it pass. Expected values must come from an independent source or a hand calculation, not from the tool's own output.
7. Do not push. Commit only if the user asked for commits; then use one commit per tool, with no Devin signature.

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

### 5. Test in the browser
Start `npm run dev` in the background, or reuse it if running. Open `http://localhost:3000/tools/<id>` with the `browser_tab` tool, using the port the server prints. Use the page as a real user would:

- **Main task:** complete it from start to finish and compare the result with a known answer.
- **Controls:** use every option, preset, reset, copy and download control.
- **Bad input:** try empty, invalid, very large and special-character input. Expect a clear message, never a crash, `NaN` or a frozen page.
- **Typing:** type several characters into each field and confirm it keeps focus.
- **Files:** use real sample files, including one corrupt or wrong-type file. Reopen the output and check its contents; a completed download alone is not a pass.
- **Layout:** take screenshots at about 375px and 1280px wide, in light and dark mode. Look for overflow, clipping and poor contrast.
- **Console:** no errors or hydration warnings.
- **Network:** no request contains user input or file data.
- **Discovery:** the tool appears in its category page and in search.

If the browser tool cannot do something, such as pick a file or resize the window, try to do it with page scripting. Otherwise ask the user to do that one check and wait for the result.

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
- [ ] Bad input, controls and typing checked
- [ ] Output files reopened and checked (file tools)
- [ ] Mobile, desktop, light and dark checked
- [ ] Console clean, and no user data sent
- [ ] `npx next build` passes
- [ ] No TODOs, debug code or temporary files left

After any fix, rerun the logic tests, `npm run check` and the affected browser checks.

## Queue

Status: `[ ]` to do, `[~]` in progress, `[x]` passed the gate, `[!]` blocked.

### Phase 0: shared engines
Build these first. Each stays small, is covered by tests, and is proven by one real tool, which must pass the full gate in the same task. Tick that tool in its own phase too. Keep one `page.tsx` and `client.tsx` per tool; the client passes its own definition to the shared component. Document each finished engine in `AGENTS.md`.

- [ ] **Categories:** add `construction`, `business` and `craft` to the registry and `src/content/categories.ts`, and group `Names` and `Printables` to `generator`. Add each category together with its first tool, so no empty category is published. Use `construction` for the roof, deck and estimate tools, and `business` for the Etsy, Twitch and Amazon tools, instead of the category shown below.
- [ ] **Calculator engine:** typed fields, unit switching, validation, results, formula steps and optional diagram. *Prove with:* `roof-pitch-calculator`.
- [ ] **Name generator engine:** word lists, patterns, filters, duplicate and blocklist checks, shortlist and copy. Use secure randomness from `src/lib/random.ts`. *Prove with:* `band-name-generator`.
- [ ] **Printable document engine:** form, live preview, pagination, paper sizes, PDF export and fonts for non-Latin text. Review `invoice-generator` first and reuse what fits. *Prove with:* `construction-estimate`.

If a tool does not fit an engine, build it normally. Do not add options to an engine for a single tool.

### Phase 1: small tools
- [ ] `twitch-bits-to-usd` (converter): bits to USD and back, with a payout goal. *Verify:* 100 bits = $1.00 to the streamer; keep that separate from the viewer's purchase price.
- [ ] `etsy-fee-calculator` (math): fees, profit and break-even price. *Verify:* current official rates, shown with a date and editable; selling at break-even gives zero profit.
- [ ] `roof-pitch-calculator` (math): pitch, angle, rafter length and area, with a diagram. *Verify:* 6/12 = 26.57 degrees; 12/12 = 45 degrees.
- [ ] `band-name-generator` (generator): names by genre, mood and keyword. *Verify:* 100 results have no duplicates, blanks or offensive names.
- [ ] `podcast-name-generator` (generator): names by topic and tone, with a shortlist. *Verify:* as above; shortlist survives a reload.
- [ ] `clan-name-generator` (generator): clan names and short tags. *Verify:* as above; tag length limits are respected.

### Phase 2: calculators and documents
- [ ] `deck-material-calculator` (math): boards, joists, screws and cost. *Verify:* one hand-worked deck; quantities round up; metric and imperial agree.
- [ ] `amazon-fba-calculator` (math): profit, margin and ROI from user-entered fees. *Verify:* hand-worked example; zero cost does not divide by zero.
- [ ] `construction-estimate` (generator): labour, materials, markup and PDF. *Verify:* PDF totals match the screen; long estimates paginate.
- [ ] `wedding-seating-chart` (generator): import guests, assign tables, print to PDF. *Verify:* 150 guests; nobody lost or duplicated; works by touch and keyboard.
- [ ] `faraid-calculator` (math): inheritance shares by madhab. *Verify:* published worked examples per madhab, including awl and radd; shares total 1. Show sources, and state unsupported cases. **Ask the user to review before ticking.**

### Phase 3: files and conversion
- [ ] `whatsapp-chat-to-pdf` (pdf): chat export to PDF with photos. *Verify:* Android and iPhone formats, 12/24-hour times, multi-line messages, emoji, Bangla and Arabic text.
- [ ] `psd-to-png` (image): preview, flattened image and layers. *Verify:* dimensions, transparency and layer count.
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
