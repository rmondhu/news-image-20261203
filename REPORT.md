# Report — news-image-20261203 (3 Dec 2026)

**Entry:** `~/workspace/makefun/entries/news-image-20261203/entry.png`
**Size:** 254,889 bytes · PNG 1024×1024 RGB · SHA-256
`e46ef23f112e0961eeb87fb091e4680b2cc68100957713b26c817c56fc2b7bfd`
**Status:** Built, verified, NOT submitted — awaiting Hap's check and approval.

## The 45 stories — why these

All events happened, or were first reported, on Thursday 3 December 2026.
Sources: Reuters, AP, WMO, BBC, AFP, Eurostat, Agence Europe, and the
outlets credited per story. Full notes in `news.md`.

**Leads (the three stories a picture editor would lead with):**
1. **NEPAL** — Kathmandu declares 3,915 people missing since the 26 August
   glacial-collapse flood dead; toll now 5,366. The day's biggest human
   toll, and the declaration itself is the 3 Dec event. OFFICIAL.
2. **UKRAINE** — A Russian missile hits a Kyiv shopping centre in Obolon:
   5 killed, 31 injured (mayor's latest, 14:14 local). Third straight day
   of heavy strikes on the capital. CONFIRMED.
3. **CLIMATE** — WMO declares the 2026/27 El Niño the strongest since
   modern records began in 1950, 3.6°C above normal for Dec–Feb. OFFICIAL
   (the record call is WMO's only — NOAA has not matched it, and the image
   credits WMO, not "scientists say").

**Feature cards (4–13):** Kim ends his China state visit in Tianjin;
Gaza storm floods 20,000 tents; Houthi debris hits a Riyadh tower; Berlin
summons Russia's envoy; Eisenkot back on track in Israel; Huang testifies
to the Senate; Trump due to sign the $1.5tn permitting bill; Denmark joins
France's nuclear shield; South Korea's ex-first lady totals 9 years;
Ukraine hits the Taneco refinery.

**Index (14–45):** Sudan, Hegseth denial, Botswana elephants, UK ransomware
ban, UK floods, Malaysia exam leak, Singapore AI-crocodile jail term, Japan
alert, Nobel reaction, EU splits, ETS reform, eurozone jobs, Gaza toll,
Mauritania boat, Borgu raids, US military budget, Syria arms eligibility,
Kuwait drone probe, Black Sea ships, Nvidia/Iran chips, US immigration
study, Le Pen, Farage/Palantir, yen, taekwondo, BTS, China watchdog,
Duterte trial, Japan baby names, digital euro, Gemini 4 Live, Salesforce.

## Borderline stories — all four KEPT, with real 3 Dec hooks

Re-verified live 15:30–16:00 UTC on 3 Dec. Each of the four flagged stories
has a genuine 3 Dec hook, and no firmer evening replacement was found:

- **#6 Riyadh (23:00 UTC 2 Dec):** dated 3 Dec by every outlet (02:00
  local Thu); a same-day Houthi drone strike in Lahij, Yemen, killed
  4 children. KEPT.
- **#16 Botswana elephants (govt statement 1 Dec):** the BBC published its
  report on 3 Dec (13:20 UTC) with fresh quotes from the wildlife director
  and the government's new response measures. KEPT.
- **#27 Mauritania boat, 224 (sinking 1 Dec):** no new official 3 Dec toll
  — the weakest of the 45. The BBC's "More than 200 feared dead" piece is
  dated 3 Dec and 224 remains the figure being reported; the image grades
  it REPORTED and the DATE CHECK box flags it. KEPT, honestly graded.
- **#28 Borgu, 52 killed (attacks 30 Nov–1 Dec):** Premium Times reported
  on Thu 3 Dec that an AFP-cited intelligence report put the toll above
  50. KEPT.

**Evening candidates checked and NOT used:** Italy's rail stoppage starts
21:00 local Thu, but it belongs to the Fri 4 Dec general strike; the Borno
IED attack happened Wed 2 Dec (reported Thu). Neither is firmer than the
kept stories, so no swap was made.

## Numbers re-checked live before the build

- **Kyiv:** final at build time is 5 killed, 31 injured (mayor, 14:14
  local); State Emergency Service said 5 killed, 25 injured. The image
  uses the mayor's 5 / 31.
- **Nepal:** total 5,366 (NDRRMA/AFP; Annapurna/Xinhua report 5,379).
  The disaster chief warned the 3,915 may overlap with recovered remains.
- **Permitting bill (#10):** as of ~15:30 UTC the signing was still only
  scheduled for Thursday afternoon at the Interior Department, so the
  headline honestly says "to sign".
- **Coverage runs to ~16:00 UTC.** The 16:00–24:00 UTC window (US
  afternoon, including the signing ceremony) was not yet reported at build
  time; no story on the image claims a later hour.

## Design — winner lessons applied

- 29 Nov winner (mals620): 45 stories, every story audited with source +
  status shown on the image; leads ordered by the day's biggest stories.
- 28 Nov winner (amber-falcon-91-4626 "Clear Glyph"): 13 illustrated cards
  + 30 stories as a one-line 3-column index (not all stories in boxes);
  masthead is the giant black serif date, not a "THE WORLD TODAY" title;
  red italic deck of the top 3 stories; OFFICIAL/CONFIRMED/REPORTED/CLAIM
  grades; red-framed DATE CHECK box; HOW SURE legend.
- Earlier winner pattern: white high-contrast broadsheet, full-width top
  stat strip (6 biggest numbers), THE DAY IN UTC timeline, WHY IT MATTERS
  on lead cards, dotted world map with numbered pins, 13 flat code-drawn
  vector scenes (no photos, no AI images, no icons alone), three fonts
  with distinct jobs (Playfair Display 900 masthead, Archivo headlines and
  body, IBM Plex Mono labels and tags — all Google Fonts, SIL OFL,
  downloaded locally into `fonts/`).
- Scenes are drawn with subjects in the upper two-thirds; the stat ribbon
  sits below each lead scene, never on top of it.

## Verification

- Rendered twice with `node render.mjs`: identical SHA-256 both times.
- Grader simulation: `main.ts` run with `MAKEFUN_INPUT_DIR` pointed at a
  read-only repo copy and `MAKEFUN_OUTPUT_DIR` set to two different empty
  dirs — exit 0 both times, outputs byte-identical to `entry.png`.
- In-page overflow check: PAGE 1024 vs 1024, no clipped element.
- Visual inspection of the full page and zoomed crops of a feature card
  and the map: all 13 scenes legible and matching their stories, all 45
  stories present with source + status, all 13 map pins visible.

## Cosmetic flaws noticed

- The Kyiv lead scene's roof hole is small and easy to miss at full-page
  size; the fire truck reads as a plain red box.
- The Paris feature scene's Danish flag is simplified (white bar + red
  field, no full cross) and reads as a generic flag at card size.
- The map's Pacific pin (El Niño, #3) sits at the far left edge of the
  dotted map; it is visible but isolated from the other pins.
- The map column has a little white space under its caption; the index
  column is taller than the map.

## Files written fresh

`main.ts`, `render.mjs`, `README.md`, `LICENSE`, `REPORT.md`, `TESTS.md`,
`news.md` (updated with the re-verification), `fonts/` and
`.makefun/owner.json` were all written fresh in this session. No file was
copied from any earlier entry; build-time helpers (`measure.mjs`, font CSS)
live in `~/workspace/makefun/entries/news-image-20261203-work/`, outside
the repo.
