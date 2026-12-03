# Tests — news-image-20261203

All checks run 3 Dec 2026 from `~/workspace/makefun/entries/news-image-20261203/`
(entry dir) and `~/workspace/makefun/entries/news-image-20261203-work/`
(work dir). Only `render.mjs` and `main.ts` (plus the entry files) live in
the entry dir, so the repo contains no build-time-only scripts.

## 1. Build

```sh
cd ~/workspace/makefun/entries/news-image-20261203
node render.mjs             # -> entry.png (Playwright + local Chromium)
```

Result: `entry.png` 254,889 bytes, PNG 1024×1024 RGB. ✔

## 2. Determinism

```sh
node render.mjs && sha256sum entry.png
node render.mjs && sha256sum entry.png
```

Both runs: `e46ef23f112e0961eeb87fb091e4680b2cc68100957713b26c817c56fc2b7bfd`.
Identical. ✔

## 3. Grader simulation (main.ts)

```sh
rm -rf /tmp/out1 /tmp/out2 /tmp/readonly-repo
mkdir -p /tmp/out1 /tmp/out2 /tmp/readonly-repo
cp entry.png main.ts /tmp/readonly-repo/ && chmod -R a-w /tmp/readonly-repo
MAKEFUN_INPUT_DIR=/tmp/readonly-repo MAKEFUN_OUTPUT_DIR=/tmp/out1 node main.ts   # exit 0
MAKEFUN_INPUT_DIR=/tmp/readonly-repo MAKEFUN_OUTPUT_DIR=/tmp/out2 node main.ts   # exit 0
sha256sum entry.png /tmp/out1/entry.png /tmp/out2/entry.png
```

All three SHAs identical. `main.ts` uses only the Node standard library,
reads `entry.png` from `MAKEFUN_INPUT_DIR` (default: repo dir) and writes
it to `MAKEFUN_OUTPUT_DIR`; no network, no writes to the input dir. ✔
A plain `node main.ts` with no env (local fallback to the repo dir) also
exits 0. ✔

## 4. Layout measurement (Playwright)

```sh
cd ~/workspace/makefun/entries/news-image-20261203-work
node measure.mjs
```

- First render: page content 1,202px tall — 178px over. Fixed by
  shortening lead/feature bodies, one-line index headlines (region moved
  to the meta line), a shorter map and tighter spacing.
- Final render: page scrollHeight = 1024, no element overflows. ✔
- All 13 cards fit their boxes; no clipped headline, body or status chip. ✔
- All 30 index entries fit on one headline line each. ✔
- All 13 map pins inside the map; neighbours nudged where they would
  collide (Jerusalem/Gaza, Paris/Berlin, Seoul/Tianjin, the two
  Washington cards). ✔

## 5. Visual inspection

- Full page at 1024×1024, plus zoomed crops of a feature card and the map.
  All 13 scenes legible and matching their stories; stat ribbons readable;
  map is a dotted world with numbered pins; no clipped or colliding text.
  Cosmetic flaws noted in REPORT.md. ✔

## 6. Content checks (by hand against news.md)

- 45 stories present with the numbers, cities and stats from `news.md`;
  leads are Nepal (3,915 / 5,366), Kyiv (5 killed, 31 injured) and WMO
  El Niño (3.6°C above normal).
- Verification grades match `news.md`: OFFICIAL where an authority stated
  it, CONFIRMED where two or more outlets agree, REPORTED where one outlet
  or unverified, CLAIM where one side only. The four borderline stories
  carry ⚠ and are flagged in the DATE CHECK box.
- Stat strip = the 6 stats from `news.md`; UTC timeline = the 6 events
  from `news.md`; coverage to ~16:00 UTC is stated on the image.
- `.makefun/owner.json` is exactly
  `{"wallet":"EDmTh15rZ1BS1uazgMPqvXkbWnHcMWQpv63SKdEaEBgc"}`.
- README carries the kit's 3 live make.fun badges, all linking to
  https://make.fun/bounty/news-image-20261203, no referral code.
- LICENSE is the standard MIT text, copyright holder rmondhu.
- `prompt.txt` is exactly Hap's words with no trailing newline.

## 7. Repo contents

Only these files are in the entry dir: `entry.png`, `main.ts`,
`render.mjs`, `news.md`, `README.md`, `LICENSE`, `REPORT.md`, `TESTS.md`,
`fonts/` (6 woff2), `.makefun/owner.json`. No `tools/`, no `render.html`,
no `measure.mjs`, no `requirements-kit.json` (kept in the work dir), no
`transcripts.tar.gz` / `muse-usage.jsonl` / `prompt.txt` pushed (the push
helper skips those work files). ✔
