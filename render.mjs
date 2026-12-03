// render.mjs — renders entry.png for news-image-20261203.
// Fresh build for this entry only: the page is drawn entirely in code
// (flat vector SVG scenes, local Google fonts, no photos, no network).
// Usage: node render.mjs [out.png]   (default: ./entry.png next to this file)
// The HTML is written to the OS temp dir, screenshotted at 1024x1024 with
// Playwright, and the in-page overflow check prints any clipped element.
import { writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { createRequire } from 'node:module';

const HERE = dirname(fileURLToPath(import.meta.url));
const OUT = process.argv[2] ?? join(HERE, 'entry.png');

// ---------------------------------------------------------------- data
// 13 illustrated cards: 3 leads + 10 features. Every card shows its source
// and its verification status; borderline stories carry a flag.
const CARDS = [
  { n: 1, region: 'NEPAL', place: 'Kathmandu', head: 'Nepal declares 3,915 flood-missing dead',
    body: 'Kathmandu declared dead 3,915 missing since the 26 Aug glacial-collapse flood on the Nepal–China border — 3,292 Nepalis and 623 foreigners. Toll: 5,366.',
    why: 'Families can finally claim death certificates, compensation and aid after a law cut the wait from 12 years to six weeks.',
    stat: '3,915 DECLARED DEAD', src: 'REUTERS', status: 'OFFICIAL', lead: true, lat: 27.7, lon: 85.3 },
  { n: 2, region: 'UKRAINE', place: 'Kyiv', head: 'Kyiv mall hit, 5 killed, 31 injured',
    body: 'A Russian missile hit the roof of a Kyiv shopping centre in Obolon, setting it ablaze on the third day of heavy strikes. A second strike hit infrastructure.',
    why: 'Daytime strikes on the capital are intensifying; the previous day killed at least 21–25 people across Ukraine.',
    stat: '5 KILLED, 31 INJURED', src: 'REUTERS', status: 'CONFIRMED', lead: true, lat: 50.45, lon: 30.52 },
  { n: 3, region: 'CLIMATE', place: 'Geneva', head: 'WMO: strongest El Niño on record',
    body: 'The 2026/27 El Niño is the strongest since 1950 — “literally off our monitoring charts” — Pacific seas 3.6°C above normal for Dec–Feb, lasting through March.',
    why: 'WMO warns it could push 49 million more people into acute food insecurity by end-2027; 2027 may be warmer than 2026.',
    stat: '3.6°C ABOVE NORMAL', src: 'WMO', status: 'OFFICIAL', lead: true, lat: 0, lon: -140 },
  { n: 4, region: 'CHINA', place: 'Tianjin', head: 'Kim tours Tianjin as state visit ends',
    body: 'Kim toured Tianjin’s port and a dairy with Ri Sol Ju, then left by armoured train after meeting Xi twice.',
    stat: '3-DAY STATE VISIT', src: 'REUTERS', status: 'CONFIRMED', lat: 39.1, lon: 117.4 },
  { n: 5, region: 'GAZA', place: 'Khan Younis', head: 'Storm floods 20,000 tents, boy drowns',
    body: 'A winter storm flooded or damaged 20,000 tents at 67 sites; a five-year-old boy drowned near Khan Younis.',
    stat: '20,000 TENTS FLOODED', src: 'REUTERS', status: 'CONFIRMED', lat: 31.35, lon: 34.3 },
  { n: 6, region: 'SAUDI ARABIA', place: 'Riyadh', head: 'Houthi debris hits Riyadh tower, 4 hurt ⚠',
    body: 'Debris from an intercepted Houthi missile hit an Olaya tower, injuring two Saudis and two Egyptians.',
    stat: '4 INJURED', src: 'REUTERS', status: 'CONFIRMED', lat: 24.7, lon: 46.7 },
  { n: 7, region: 'GERMANY', place: 'Berlin', head: 'Berlin summons Russia envoy over embassy',
    body: 'Germany summoned Russia’s envoy after a drone strike near its Kyiv embassy smashed windows and torched cars.',
    stat: '0 STAFF HURT', src: 'REUTERS', status: 'OFFICIAL', lat: 52.5, lon: 13.4 },
  { n: 8, region: 'ISRAEL', place: 'Jerusalem', head: 'Eisenkot back on track to oust Netanyahu',
    body: 'Bennett’s six partners broke ranks to negotiate with Eisenkot, whose bloc holds 48 of 120 Knesset seats.',
    stat: '48 OF 120 SEATS', src: 'REUTERS', status: 'CONFIRMED', lat: 31.8, lon: 35.2 },
  { n: 9, region: 'USA', place: 'Washington', head: 'Nvidia chief Huang faces Senate',
    body: 'Huang testified to Senate Banking, his first hearing since quitting in Nov and being reinstated by Trump.',
    stat: '1ST PUBLIC HEARING', src: 'REUTERS', status: 'CONFIRMED', lat: 38.9, lon: -77.0 },
  { n: 10, region: 'USA', place: 'Washington', head: 'Trump to sign $1.5tn permitting bill',
    body: 'Trump was due Thursday afternoon to sign a ~500-page permitting overhaul for energy and data centres.',
    stat: '$1.5 TRILLION', src: 'AP', status: 'OFFICIAL', lat: 38.9, lon: -77.0 },
  { n: 11, region: 'EUROPE', place: 'Paris', head: 'Denmark joins French nuclear shield',
    body: 'Denmark joined France’s nuclear deterrence offer; a dozen allies have signed up. No weapons on Danish soil.',
    stat: '~12 ALLIES IN', src: 'REUTERS', status: 'OFFICIAL', lat: 48.85, lon: 2.35 },
  { n: 12, region: 'SOUTH KOREA', place: 'Seoul', head: 'Ex-first lady’s term upheld: 9 years',
    body: 'The court upheld Kim Keon Hee’s five-year term for luxury gifts, incl. a golden turtle. Total now nine years.',
    stat: '9 YEARS TOTAL', src: 'REUTERS', status: 'OFFICIAL', lat: 37.57, lon: 126.98 },
  { n: 13, region: 'RUSSIA', place: 'Tatarstan', head: 'Ukraine hits Taneco refinery, 1,000 km in',
    body: 'Ukraine said it hit the Taneco refinery overnight, striking a unit and a tank. Moscow claimed 918 drones downed.',
    stat: '918 DRONES DOWNED', src: 'UKR GEN STAFF', status: 'REPORTED', lat: 55.6, lon: 51.8 },
];

// 30 one-line index entries: headline + source + status on the second line.
const INDEX = [
  ['SUDAN', 'Nyala drone hits CARE/UN guest house', 'CARE / UN', 'CONFIRMED'],
  ['USA', 'Trump denies plan to replace Hegseth', 'TRUTH SOCIAL', 'OFFICIAL'],
  ['BOTSWANA', '41 elephants dead in pump failure ⚠', 'BOTSWANA GOVT', 'OFFICIAL'],
  ['UK', 'Britain to ban ransomware payments', 'GOV.UK', 'OFFICIAL'],
  ['UK', 'Floods after 301mm rain in 3 days', 'MET OFFICE', 'CONFIRMED'],
  ['MALAYSIA', 'Exam leak fallout reaches parliament', 'BERNAMA', 'OFFICIAL'],
  ['SINGAPORE', '5 weeks’ jail for AI crocodile hoax', 'STRAITS TIMES', 'OFFICIAL'],
  ['JAPAN', 'Japan alert after China air patrols', 'REUTERS', 'CONFIRMED'],
  ['NORWAY', 'Trump: Nobel prize is ‘political’', 'REUTERS', 'OFFICIAL'],
  ['EU', 'EU split over ‘Made in Europe’ partners', 'REUTERS', 'CONFIRMED'],
  ['EU', 'Parliament agrees ETS reform compromise', 'AGENCE EUROPE', 'REPORTED'],
  ['EU', 'Eurozone jobless rate rises to 6.6%', 'EUROSTAT', 'OFFICIAL'],
  ['GAZA', 'Gaza death toll reaches 74,809', 'GAZA HEALTH MIN.', 'OFFICIAL'],
  ['MAURITANIA', 'Migrant boat toll now put at 224 ⚠', 'BBC / IOM', 'REPORTED'],
  ['NIGERIA', 'Borgu: 52 killed in two days of raids ⚠', 'REUTERS / AFP', 'REPORTED'],
  ['USA', 'Trump seeks $1.5tn military budget', 'ECON. TIMES', 'REPORTED'],
  ['MIDDLE EAST', 'Trump makes Syria eligible for US arms', 'FED. REGISTER', 'OFFICIAL'],
  ['MIDDLE EAST', 'US probe: drone evaded radar in strike', 'AP', 'REPORTED'],
  ['BLACK SEA', 'Russia: hit two Ukraine-bound ships', 'RUS DEF MIN.', 'CLAIM'],
  ['TECH', 'Nvidia chips ‘trained Iran satellite AI’', 'CNBC', 'REPORTED'],
  ['USA', 'Immigration to shrink US population', 'EL PAÍS', 'REPORTED'],
  ['FRANCE', 'Le Pen: scrap Palestine recognition', 'PRESS SUMMARY', 'REPORTED'],
  ['UK', 'Farage took £18k Palantir ‘donation’', 'THE INDEPENDENT', 'REPORTED'],
  ['JAPAN', 'Yen slides past 161 to the dollar', 'MARKET NEWS', 'REPORTED'],
  ['NORTH KOREA', 'Taekwondo joins UNESCO heritage list', 'YONHAP', 'OFFICIAL'],
  ['THAILAND', 'BTS arrive for three sold-out concerts', 'PRESS SUMMARY', 'REPORTED'],
  ['CHINA', 'Watchdog probes ex-chief of Hunan, Hainan', 'PRESS SUMMARY', 'REPORTED'],
  ['PHILIPPINES', '2,000 police deployed for Duterte trial', 'PRESS SUMMARY', 'REPORTED'],
  ['JAPAN', 'Top baby names of 2026: Saku and Himari', 'PRESS SUMMARY', 'REPORTED'],
  ['EU', 'Digital euro pilot preparations advance', 'AGENCE EUROPE', 'REPORTED'],
  ['TECH', 'Google launches Gemini 4 Live', 'MORNING BRIEFING', 'REPORTED'],
  ['USA', 'Salesforce outlook disappoints on AI bet', 'MORNING BRIEFING', 'REPORTED'],
];

const STATS = [
  ['3,915', 'NEPAL DEAD DECLARED'],
  ['49M', 'EL NIÑO FOOD RISK'],
  ['$1.5TN', 'PERMITTING BILL'],
  ['420,828', 'SPM CANDIDATES HIT'],
  ['20,000', 'GAZA TENTS FLOODED'],
  ['224', 'MAURITANIA BOAT DEAD'],
];

const TIMELINE = [
  ['00:00', 'NYALA', 'Drone hits CARE/UN guest house'],
  ['06:56', 'KYIV', 'Mall strike toll reported'],
  ['08:49', 'GAZA', 'Storm toll: 1 child drowned'],
  ['10:44', 'JERUSALEM', 'Eisenkot back on track'],
  ['11:07', 'TATARSTAN', 'Taneco refinery strike claimed'],
  ['13:08', 'WASHINGTON', 'Trump denies Hegseth plan'],
];

// ------------------------------------------------------- flat SVG scenes
// Each scene is a flat layered vector drawing in code (no photos, no
// gradients). Subjects sit in the upper two-thirds; the stat ribbon sits
// below the scene, never on top of it.
const SCENES = {
  1: `<svg viewBox="0 0 316 84" preserveAspectRatio="xMidYMid slice">
    <rect width="316" height="84" fill="#cfe3ee"/>
    <polygon points="0,52 34,14 62,52" fill="#f4f7f9"/><polygon points="28,52 66,6 104,52" fill="#ffffff"/>
    <polygon points="88,52 128,10 168,52" fill="#e8eef2"/><polygon points="150,52 196,16 238,52" fill="#ffffff"/>
    <polygon points="228,52 268,8 316,52 316,84 228,84" fill="#e8eef2"/>
    <ellipse cx="252" cy="56" rx="52" ry="7" fill="#9fc6dd"/>
    <polygon points="150,84 178,56 206,84" fill="#8a6b4a"/><polygon points="196,84 226,58 256,84" fill="#7a5c40"/>
    <rect x="0" y="66" width="316" height="18" fill="#c9a06b"/>
    <polygon points="30,78 44,66 58,78" fill="#e86a2c"/><polygon points="46,78 60,66 74,78" fill="#f4f1e6"/>
    <polygon points="62,78 76,66 90,78" fill="#e86a2c"/>
    <line x1="238" y1="18" x2="306" y2="30" stroke="#5b4636" stroke-width="1"/>
    <rect x="244" y="19" width="7" height="5" fill="#d33"/><rect x="253" y="21" width="7" height="5" fill="#f2a900"/>
    <rect x="262" y="23" width="7" height="5" fill="#2e7d32"/><rect x="271" y="25" width="7" height="5" fill="#1565c0"/>
    <rect x="280" y="27" width="7" height="5" fill="#f4f1e6"/>
    <circle cx="20" cy="12" r="7" fill="#f2d06b"/>
  </svg>`,
  2: `<svg viewBox="0 0 316 84" preserveAspectRatio="xMidYMid slice">
    <rect width="316" height="84" fill="#b9bec4"/>
    <rect x="30" y="30" width="200" height="54" fill="#d8d3c8"/>
    <rect x="30" y="30" width="200" height="8" fill="#a33"/>
    <rect x="40" y="46" width="18" height="12" fill="#5b7a8c"/><rect x="64" y="46" width="18" height="12" fill="#5b7a8c"/>
    <rect x="88" y="46" width="18" height="12" fill="#5b7a8c"/><rect x="112" y="46" width="18" height="12" fill="#5b7a8c"/>
    <rect x="136" y="46" width="18" height="12" fill="#5b7a8c"/><rect x="160" y="46" width="18" height="12" fill="#5b7a8c"/>
    <rect x="184" y="46" width="18" height="12" fill="#5b7a8c"/>
    <polygon points="96,30 128,18 150,30" fill="#2b2b2b"/>
    <polygon points="120,20 138,8 152,20" fill="#3a3a3a"/>
    <circle cx="138" cy="6" r="6" fill="#8a8f96"/><circle cx="150" cy="2" r="8" fill="#9aa0a8"/>
    <rect x="30" y="66" width="200" height="18" fill="#6b6f75"/>
    <rect x="238" y="58" width="52" height="26" fill="#c0392b"/><rect x="244" y="62" width="40" height="8" fill="#f4f1e6"/>
    <circle cx="248" cy="80" r="5" fill="#222"/><circle cx="276" cy="80" r="5" fill="#222"/>
    <circle cx="52" cy="76" r="4" fill="#1d3557"/><rect x="48" y="70" width="8" height="6" fill="#1d3557"/>
    <rect x="60" y="78" width="26" height="4" fill="#e8e8e8"/><circle cx="92" cy="76" r="4" fill="#7a2e2e"/>
    <line x1="56" y1="74" x2="96" y2="66" stroke="#dfe6ea" stroke-width="2"/>
  </svg>`,
  3: `<svg viewBox="0 0 316 84" preserveAspectRatio="xMidYMid slice">
    <rect width="316" height="84" fill="#0d3b66"/>
    <circle cx="272" cy="16" r="12" fill="#f2c94c"/><circle cx="272" cy="16" r="17" fill="none" stroke="#f2c94c" stroke-width="2"/>
    <ellipse cx="60" cy="18" rx="26" ry="8" fill="#e8edf2"/><ellipse cx="78" cy="14" rx="20" ry="7" fill="#dfe6ec"/>
    <ellipse cx="230" cy="26" rx="22" ry="7" fill="#dfe6ec"/>
    <path d="M0 44 Q40 34 80 44 T160 44 T240 44 T316 44 L316 62 Q260 52 200 62 T80 62 T0 62 Z" fill="#e4572e"/>
    <path d="M0 56 Q50 48 100 56 T200 56 T316 56 L316 84 L0 84 Z" fill="#c0392b"/>
    <path d="M0 70 Q60 64 120 70 T240 70 T316 70 L316 84 L0 84 Z" fill="#8e2a1e"/>
    <path d="M20 78 q8 -4 16 0 t16 0 M180 78 q8 -4 16 0 t16 0 M90 80 q8 -4 16 0 t16 0" stroke="#eaf2f8" stroke-width="1.6" fill="none"/>
    <circle cx="150" cy="30" r="3" fill="#fff"/><circle cx="170" cy="24" r="2.4" fill="#fff"/>
  </svg>`,
  4: `<svg viewBox="0 0 188 52" preserveAspectRatio="xMidYMid slice">
    <rect width="188" height="52" fill="#9fc8c4"/>
    <rect x="0" y="34" width="188" height="18" fill="#2e6f8e"/>
    <rect x="8" y="26" width="14" height="8" fill="#c0392b"/><rect x="26" y="26" width="14" height="8" fill="#f2a900"/>
    <rect x="44" y="26" width="14" height="8" fill="#2e7d32"/><rect x="62" y="26" width="14" height="8" fill="#e86a2c"/>
    <path d="M100 34 L100 8 M100 8 L132 20 M100 12 L124 22" stroke="#33414e" stroke-width="3" fill="none"/>
    <path d="M140 34 L140 4 M140 4 L172 18 M140 9 L164 20" stroke="#33414e" stroke-width="3" fill="none"/>
    <rect x="96" y="30" width="10" height="4" fill="#33414e"/><rect x="136" y="30" width="10" height="4" fill="#33414e"/>
    <path d="M96 40 L150 40 L146 48 L100 48 Z" fill="#f4f1e6"/><rect x="104" y="36" width="34" height="4" fill="#2e6f8e"/>
    <circle cx="60" cy="46" r="4" fill="#1d2b36"/><rect x="56" y="40" width="8" height="6" fill="#1d2b36"/>
    <circle cx="72" cy="46" r="4" fill="#3a3a3a"/><rect x="68" y="40" width="8" height="6" fill="#3a3a3a"/>
    <circle cx="170" cy="10" r="6" fill="#f2d06b"/>
  </svg>`,
  5: `<svg viewBox="0 0 188 52" preserveAspectRatio="xMidYMid slice">
    <rect width="188" height="52" fill="#8fa8b8"/>
    <rect x="0" y="30" width="188" height="22" fill="#5b7d94"/>
    <path d="M0 34 q12 -3 24 0 t24 0 t24 0 t24 0 t24 0 t24 0 t24 0 t24 0" stroke="#cfe0ea" stroke-width="1.4" fill="none"/>
    <polygon points="14,34 28,20 42,34" fill="#e8e4d8"/><polygon points="48,34 62,20 76,34" fill="#f2c94c"/>
    <polygon points="82,34 96,20 110,34" fill="#d8d3c8"/><polygon points="116,34 130,20 144,34" fill="#e8e4d8"/>
    <polygon points="150,34 164,20 178,34" fill="#c9c2b2"/>
    <line x1="20" y1="6" x2="16" y2="16" stroke="#cfe0ea" stroke-width="1"/><line x1="60" y1="4" x2="56" y2="14" stroke="#cfe0ea" stroke-width="1"/>
    <line x1="100" y1="6" x2="96" y2="16" stroke="#cfe0ea" stroke-width="1"/><line x1="150" y1="4" x2="146" y2="14" stroke="#cfe0ea" stroke-width="1"/>
    <circle cx="120" cy="42" r="4" fill="#33414e"/><rect x="116" y="36" width="8" height="6" fill="#33414e"/>
    <circle cx="132" cy="42" r="4" fill="#5b4636"/><rect x="128" y="36" width="8" height="6" fill="#5b4636"/>
    <rect x="124" y="32" width="14" height="5" fill="#b08954"/>
  </svg>`,
  6: `<svg viewBox="0 0 188 52" preserveAspectRatio="xMidYMid slice">
    <rect width="188" height="52" fill="#101c33"/>
    <circle cx="164" cy="10" r="7" fill="#e8e4d8"/>
    <rect x="70" y="12" width="48" height="40" fill="#1d3557"/>
    <rect x="76" y="17" width="8" height="6" fill="#f2c94c"/><rect x="88" y="17" width="8" height="6" fill="#f2c94c"/>
    <rect x="100" y="17" width="8" height="6" fill="#101c33"/><rect x="76" y="27" width="8" height="6" fill="#f2c94c"/>
    <rect x="88" y="27" width="8" height="6" fill="#101c33"/><rect x="100" y="27" width="8" height="6" fill="#f2c94c"/>
    <rect x="76" y="37" width="8" height="6" fill="#f2c94c"/><rect x="88" y="37" width="8" height="6" fill="#f2c94c"/>
    <rect x="100" y="37" width="8" height="6" fill="#f2c94c"/>
    <path d="M40 4 L96 14" stroke="#e86a2c" stroke-width="2"/>
    <circle cx="52" cy="6" r="2.5" fill="#f2a900"/><circle cx="66" cy="9" r="2" fill="#e86a2c"/>
    <circle cx="96" cy="14" r="3" fill="#f2a900"/>
    <rect x="118" y="12" width="30" height="40" fill="#16263f"/>
    <rect x="124" y="17" width="6" height="5" fill="#f2c94c"/><rect x="134" y="17" width="6" height="5" fill="#f2c94c"/>
    <rect x="124" y="27" width="6" height="5" fill="#f2c94c"/><rect x="134" y="27" width="6" height="5" fill="#101c33"/>
    <circle cx="30" cy="44" r="4" fill="#e8e4d8"/><rect x="26" y="38" width="8" height="6" fill="#e8e4d8"/>
  </svg>`,
};

Object.assign(SCENES, {
  7: `<svg viewBox="0 0 188 52" preserveAspectRatio="xMidYMid slice">
    <rect width="188" height="52" fill="#1b2a4a"/>
    <rect x="40" y="10" width="108" height="42" fill="#e8e2d4"/>
    <rect x="40" y="10" width="108" height="6" fill="#111"/><rect x="40" y="16" width="108" height="6" fill="#c0392b"/>
    <rect x="40" y="22" width="108" height="6" fill="#f2a900"/>
    <rect x="52" y="34" width="12" height="10" fill="#2b2b2b"/><rect x="70" y="34" width="12" height="10" fill="#5b7a8c"/>
    <rect x="88" y="34" width="12" height="10" fill="#2b2b2b"/><rect x="106" y="34" width="12" height="10" fill="#5b7a8c"/>
    <rect x="124" y="34" width="12" height="10" fill="#2b2b2b"/>
    <path d="M52 34 l12 10 M64 34 l-12 10 M88 34 l12 10 M100 34 l-12 10" stroke="#e8e8e8" stroke-width="1"/>
    <rect x="20" y="42" width="22" height="10" fill="#222"/><polygon points="24,46 30,40 34,46" fill="#e86a2c"/>
    <polygon points="150,44 156,38 162,44" fill="#e86a2c"/>
    <circle cx="170" cy="44" r="4" fill="#c0392b"/><rect x="166" y="38" width="8" height="6" fill="#c0392b"/>
    <line x1="168" y1="42" x2="156" y2="46" stroke="#dfe6ea" stroke-width="1.6"/>
    <circle cx="30" cy="10" r="6" fill="#f2d06b"/>
  </svg>`,
  8: `<svg viewBox="0 0 188 52" preserveAspectRatio="xMidYMid slice">
    <rect width="188" height="52" fill="#e8e2d4"/>
    <rect x="56" y="14" width="76" height="26" fill="#f4f1e6"/>
    <polygon points="56,14 94,2 132,14" fill="#d8d3c8"/>
    <rect x="62" y="22" width="6" height="18" fill="#c9c2b2"/><rect x="76" y="22" width="6" height="18" fill="#c9c2b2"/>
    <rect x="90" y="22" width="6" height="18" fill="#c9c2b2"/><rect x="104" y="22" width="6" height="18" fill="#c9c2b2"/>
    <rect x="118" y="22" width="6" height="18" fill="#c9c2b2"/>
    <rect x="20" y="40" width="26" height="12" fill="#1d3557"/><rect x="142" y="40" width="26" height="12" fill="#7a2e2e"/>
    <circle cx="33" cy="34" r="4" fill="#1d3557"/><rect x="29" y="28" width="8" height="6" fill="#1d3557"/>
    <circle cx="155" cy="34" r="4" fill="#7a2e2e"/><rect x="151" y="28" width="8" height="6" fill="#7a2e2e"/>
    <circle cx="60" cy="46" r="3" fill="#2e7d32"/><circle cx="70" cy="46" r="3" fill="#2e7d32"/>
    <circle cx="118" cy="46" r="3" fill="#c0392b"/><circle cx="128" cy="46" r="3" fill="#c0392b"/>
    <rect x="170" y="6" width="14" height="10" fill="#fff"/><rect x="170" y="9" width="14" height="2" fill="#1455c0"/>
    <rect x="170" y="13" width="14" height="2" fill="#1455c0"/>
  </svg>`,
  9: `<svg viewBox="0 0 188 52" preserveAspectRatio="xMidYMid slice">
    <rect width="188" height="52" fill="#1d3557"/>
    <rect x="56" y="8" width="76" height="20" fill="#0d2137"/>
    <rect x="70" y="12" width="48" height="12" fill="#2e7d32"/>
    <rect x="76" y="15" width="4" height="3" fill="#0d2137"/><rect x="84" y="15" width="4" height="3" fill="#0d2137"/>
    <rect x="92" y="15" width="4" height="3" fill="#0d2137"/><rect x="100" y="15" width="4" height="3" fill="#0d2137"/>
    <rect x="108" y="15" width="4" height="3" fill="#0d2137"/>
    <rect x="70" y="36" width="48" height="16" fill="#6b4a2f"/>
    <circle cx="94" cy="30" r="5" fill="#e8c39a"/><rect x="86" y="35" width="16" height="6" fill="#222"/>
    <line x1="88" y1="36" x2="80" y2="28" stroke="#dfe6ea" stroke-width="1.4"/>
    <line x1="100" y1="36" x2="108" y2="28" stroke="#dfe6ea" stroke-width="1.4"/>
    <circle cx="20" cy="16" r="4" fill="#e8c39a"/><circle cx="34" cy="14" r="4" fill="#c9a06b"/>
    <circle cx="48" cy="16" r="4" fill="#8a6b4a"/><circle cx="140" cy="14" r="4" fill="#e8c39a"/>
    <circle cx="154" cy="16" r="4" fill="#c9a06b"/><circle cx="168" cy="14" r="4" fill="#8a6b4a"/>
    <rect x="8" y="22" width="172" height="3" fill="#f2a900"/>
  </svg>`,
  10: `<svg viewBox="0 0 188 52" preserveAspectRatio="xMidYMid slice">
    <rect width="188" height="52" fill="#cfe3d8"/>
    <path d="M30 34 L30 12 M30 12 L44 20 M30 16 L40 22" stroke="#33414e" stroke-width="2.4" fill="none"/>
    <path d="M150 34 L150 8 M150 8 L164 16 M150 12 L160 18" stroke="#33414e" stroke-width="2.4" fill="none"/>
    <circle cx="70" cy="12" r="3" fill="#33414e"/><rect x="69" y="12" width="2" height="22" fill="#33414e"/>
    <rect x="62" y="14" width="16" height="3" fill="#f4f1e6" transform="rotate(35 70 15)"/>
    <rect x="62" y="14" width="16" height="3" fill="#f4f1e6" transform="rotate(-85 70 15)"/>
    <circle cx="120" cy="10" r="3" fill="#33414e"/><rect x="119" y="10" width="2" height="24" fill="#33414e"/>
    <rect x="112" y="12" width="16" height="3" fill="#f4f1e6" transform="rotate(35 120 13)"/>
    <rect x="112" y="12" width="16" height="3" fill="#f4f1e6" transform="rotate(-85 120 13)"/>
    <rect x="60" y="36" width="68" height="16" fill="#6b4a2f"/>
    <rect x="68" y="30" width="52" height="7" fill="#fff"/>
    <line x1="72" y1="33" x2="112" y2="33" stroke="#33414e" stroke-width="1"/>
    <line x1="72" y1="35" x2="104" y2="35" stroke="#33414e" stroke-width="1"/>
    <circle cx="168" cy="10" r="7" fill="#f2d06b"/>
    <rect x="0" y="46" width="188" height="6" fill="#2e7d32"/>
  </svg>`,
  11: `<svg viewBox="0 0 188 52" preserveAspectRatio="xMidYMid slice">
    <rect width="188" height="52" fill="#dfe9f4"/>
    <path d="M20 26 Q94 2 168 26" stroke="#c0392b" stroke-width="2" fill="none" stroke-dasharray="5 3"/>
    <rect x="60" y="6" width="20" height="12" fill="#fff"/>
    <rect x="60" y="6" width="20" height="4" fill="#1455c0"/><rect x="60" y="14" width="20" height="4" fill="#c0392b"/>
    <rect x="108" y="6" width="20" height="12" fill="#c0392b"/>
    <rect x="108" y="6" width="7" height="12" fill="#fff"/><rect x="115" y="6" width="13" height="12" fill="#c0392b"/>
    <circle cx="118" cy="12" r="3" fill="#fff"/>
    <circle cx="82" cy="34" r="5" fill="#e8c39a"/><rect x="74" y="39" width="16" height="13" fill="#1d3557"/>
    <circle cx="106" cy="34" r="5" fill="#e8c39a"/><rect x="98" y="39" width="16" height="13" fill="#33414e"/>
    <circle cx="94" cy="40" r="3.4" fill="#e8c39a"/>
    <rect x="0" y="46" width="188" height="6" fill="#8a94a6"/>
  </svg>`,
  12: `<svg viewBox="0 0 188 52" preserveAspectRatio="xMidYMid slice">
    <rect width="188" height="52" fill="#d8d3c8"/>
    <rect x="48" y="12" width="92" height="26" fill="#e8e2d4"/>
    <polygon points="48,12 94,2 140,12" fill="#c9c2b2"/>
    <rect x="56" y="20" width="6" height="18" fill="#8a94a6"/><rect x="70" y="20" width="6" height="18" fill="#8a94a6"/>
    <rect x="84" y="20" width="6" height="18" fill="#8a94a6"/><rect x="98" y="20" width="6" height="18" fill="#8a94a6"/>
    <rect x="112" y="20" width="6" height="18" fill="#8a94a6"/><rect x="126" y="20" width="6" height="18" fill="#8a94a6"/>
    <rect x="76" y="38" width="36" height="8" fill="#6b4a2f"/>
    <ellipse cx="94" cy="34" rx="12" ry="7" fill="#c9a227"/>
    <circle cx="106" cy="31" r="3" fill="#c9a227"/>
    <rect x="82" y="38" width="3" height="4" fill="#c9a227"/><rect x="104" y="38" width="3" height="4" fill="#c9a227"/>
    <rect x="20" y="44" width="148" height="8" fill="#5b7a8c"/>
    <rect x="150" y="8" width="20" height="14" fill="#6b4a2f"/><rect x="154" y="6" width="12" height="4" fill="#8a5a3b"/>
  </svg>`,
  13: `<svg viewBox="0 0 188 52" preserveAspectRatio="xMidYMid slice">
    <rect width="188" height="52" fill="#101c33"/>
    <rect x="20" y="30" width="10" height="22" fill="#33414e"/><rect x="34" y="24" width="14" height="28" fill="#33414e"/>
    <rect x="52" y="28" width="10" height="24" fill="#33414e"/><rect x="66" y="18" width="18" height="34" fill="#3a4a5e"/>
    <circle cx="96" cy="26" r="10" fill="#3a4a5e"/><rect x="94" y="16" width="4" height="10" fill="#3a4a5e"/>
    <polygon points="88,18 96,8 104,18" fill="#e86a2c"/><polygon points="92,14 96,4 100,14" fill="#f2a900"/>
    <circle cx="104" cy="10" r="2.4" fill="#f2a900"/><circle cx="110" cy="16" r="2" fill="#e86a2c"/>
    <rect x="120" y="30" width="40" height="22" fill="#33414e"/>
    <path d="M150 8 l6 2 -6 2 z M150 8 l-6 2 6 2 z" fill="#0a0a0a"/>
    <g fill="#0a0a0a"><rect x="146" y="7" width="10" height="2"/><rect x="150" y="4" width="2" height="8"/>
    <circle cx="148" cy="8" r="1.6"/><circle cx="153" cy="8" r="1.6"/></g>
    <circle cx="30" cy="8" r="5" fill="#e8e4d8"/>
    <rect x="0" y="46" width="188" height="6" fill="#0a0a0a"/>
  </svg>`,
});

// ------------------------------------------------------------- dotted map
// Stylised landmasses as ellipse blobs in lon/lat degrees; sampled on a
// grid so the map reads as dots, not outlines.
const LAND = [
  [-100, 48, 32, 16], [-150, 64, 12, 8], [-90, 15, 10, 6], [-42, 74, 10, 7],
  [-60, -12, 14, 22], [18, 2, 18, 26], [47, -19, 3, 7], [60, 55, 55, 18],
  [15, 50, 18, 10], [78, 21, 8, 10], [102, 12, 10, 8], [134, -25, 14, 8],
  [172, -41, 3, 5], [0, 54, 3, 4], [138, 37, 4, 7], [115, -2, 14, 4],
  [114, 0, 6, 5], [141, -5, 8, 4], [-75, 8, 6, 5], [44, 12, 8, 6],
];
const MAP_W = 296, MAP_H = 180, LAT_TOP = 84, LAT_BOT = -56;
const mapX = (lon) => ((lon + 180) / 360) * MAP_W;
const mapY = (lat) => ((LAT_TOP - lat) / (LAT_TOP - LAT_BOT)) * MAP_H;
function mapDots() {
  let s = '';
  for (let lon = -178; lon <= 178; lon += 4)
    for (let lat = -54; lat <= 82; lat += 3.2) {
      const hit = LAND.some(([cx, cy, rx, ry]) => {
        const dx = (lon - cx) / rx, dy = (lat - cy) / ry;
        return dx * dx + dy * dy <= 1;
      });
      if (hit) s += `<circle cx="${mapX(lon).toFixed(1)}" cy="${mapY(lat).toFixed(1)}" r="1.15" fill="#b9bec4"/>`;
    }
  return s;
}
// Pin nudges so neighbours do not collide (Jerusalem/Gaza, Paris/Berlin,
// Seoul/Tianjin, the two Washington cards).
const PIN_NUDGE = { 5: [7, 4], 8: [-7, -5], 9: [6, 0], 10: [-6, 7], 11: [-6, 5], 12: [6, 6] };
function mapPins() {
  return CARDS.map((c) => {
    const [dx, dy] = PIN_NUDGE[c.n] ?? [0, 0];
    const x = mapX(c.lon) + dx, y = mapY(c.lat) + dy;
    return `<g><circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="7.5" fill="#c0392b" stroke="#fff" stroke-width="1.4"/>` +
      `<text x="${x.toFixed(1)}" y="${(y + 3).toFixed(1)}" text-anchor="middle" font-family="IBM Plex Mono" font-weight="700" font-size="8" fill="#fff">${c.n}</text></g>`;
  }).join('');
}

// ------------------------------------------------------------------ page
const FONT = (f) => `file://${HERE}/fonts/${f}`;
const css = `
@font-face{font-family:'Playfair Display';font-style:normal;font-weight:900;src:url('${FONT('PlayfairDisplay-900.woff2')}') format('woff2');}
@font-face{font-family:'Playfair Display';font-style:italic;font-weight:700;src:url('${FONT('PlayfairDisplay-Italic-700.woff2')}') format('woff2');}
@font-face{font-family:'Archivo';font-style:normal;font-weight:500;src:url('${FONT('Archivo-Variable.woff2')}') format('woff2');}
@font-face{font-family:'Archivo';font-style:normal;font-weight:700;src:url('${FONT('Archivo-Variable.woff2')}') format('woff2');}
@font-face{font-family:'Archivo';font-style:normal;font-weight:800;src:url('${FONT('Archivo-Variable.woff2')}') format('woff2');}
@font-face{font-family:'IBM Plex Mono';font-style:normal;font-weight:500;src:url('${FONT('IBMPlexMono-500.woff2')}') format('woff2');}
@font-face{font-family:'IBM Plex Mono';font-style:normal;font-weight:600;src:url('${FONT('IBMPlexMono-600.woff2')}') format('woff2');}
@font-face{font-family:'IBM Plex Mono';font-style:normal;font-weight:700;src:url('${FONT('IBMPlexMono-700.woff2')}') format('woff2');}
*{margin:0;padding:0;box-sizing:border-box;}
body{background:#fff;color:#111;font-family:'Archivo',sans-serif;}
#page{width:1024px;height:1024px;padding:7px 20px 5px;display:flex;flex-direction:column;gap:3px;overflow:hidden;}
.kicker{display:flex;justify-content:space-between;font-family:'IBM Plex Mono';font-size:9px;font-weight:600;letter-spacing:.12em;color:#444;}
.kicker b{color:#c0392b;}
h1.mast{font-family:'Playfair Display';font-weight:900;font-size:44px;line-height:1.06;text-align:center;letter-spacing:-.01em;}
.deck{font-family:'Playfair Display';font-style:italic;font-weight:700;font-size:16px;color:#c0392b;text-align:center;white-space:nowrap;}
.meta{font-family:'IBM Plex Mono';font-size:9.5px;font-weight:600;letter-spacing:.14em;text-align:center;}
.verify{display:flex;gap:10px;align-items:stretch;}
.legend{flex:1;font-family:'IBM Plex Mono';font-size:8px;line-height:1.5;color:#333;border:1px solid #999;padding:3px 7px;}
.legend b{color:#111;}
.datecheck{font-family:'IBM Plex Mono';font-size:8.5px;font-weight:700;line-height:1.5;color:#c0392b;border:2px solid #c0392b;padding:2px 8px;white-space:nowrap;}
.stats{display:flex;background:#111;color:#fff;}
.stat{flex:1;text-align:center;padding:6px 2px 5px;border-right:1px solid #333;}
.stat:last-child{border-right:none;}
.stat .num{font-weight:800;font-size:18px;line-height:1.05;letter-spacing:-.01em;}
.stat .lab{font-family:'IBM Plex Mono';font-size:7px;font-weight:600;letter-spacing:.08em;color:#bbb;margin-top:2px;}
.timeline{display:flex;gap:8px;border-top:2px solid #111;border-bottom:1px solid #111;padding:4px 0 3px;}
.tl-label{width:86px;flex:none;font-weight:800;font-size:11px;line-height:1.15;padding-top:1px;}
.tl-label span{color:#c0392b;}
.tl-ev{flex:1;border-left:1px solid #bbb;padding-left:6px;}
.tl-ev .t{font-family:'IBM Plex Mono';font-weight:700;font-size:10px;color:#c0392b;}
.tl-ev .w{font-size:8.3px;line-height:1.22;font-weight:500;}
.leads{display:flex;gap:10px;}
.card{border:1.5px solid #111;display:flex;flex-direction:column;overflow:hidden;background:#fff;}
.lead{flex:1;}
.lead .scene{height:76px;flex:none;}
.lead .scene svg{width:100%;height:100%;display:block;}
.ribbon{background:#111;color:#fff;font-weight:800;font-size:11.5px;letter-spacing:.02em;padding:3px 7px;flex:none;}
.ribbon span{color:#f2a900;}
.region{font-family:'IBM Plex Mono';font-weight:700;font-size:8.5px;color:#c0392b;letter-spacing:.06em;padding:4px 7px 0;flex:none;}
.card h3{font-weight:800;line-height:1.14;padding:2px 7px 0;}
.lead h3{font-size:14.5px;}
.card p.body{font-weight:500;line-height:1.28;padding:3px 7px 0;}
.lead p.body{font-size:9.6px;line-height:1.25;}
.why{font-size:9px;line-height:1.3;padding:3px 7px 0;}
.why b{font-family:'IBM Plex Mono';font-size:7.5px;color:#c0392b;letter-spacing:.05em;}
.srcrow{margin-top:auto;display:flex;justify-content:space-between;align-items:center;padding:4px 7px 5px;}
.src{font-family:'IBM Plex Mono';font-size:8px;font-weight:600;color:#555;}
.chip{font-family:'IBM Plex Mono';font-size:7.5px;font-weight:700;color:#fff;padding:2px 5px;letter-spacing:.04em;}
.chip.OFFICIAL{background:#0b6e2f;} .chip.CONFIRMED{background:#1455c0;}
.chip.REPORTED{background:#b26a00;} .chip.CLAIM{background:#6b6b6b;}
.features{display:flex;flex-direction:column;gap:8px;}
.frow{display:flex;gap:8px;flex:1;}
.feat{flex:1;}
.feat .scene{height:46px;flex:none;}
.feat .scene svg{width:100%;height:100%;display:block;}
.feat h3{font-size:10.5px;line-height:1.12;}
.feat p.body{font-size:8.6px;line-height:1.22;}
.feat .region{font-size:7.5px;padding-top:3px;}
.feat .srcrow{padding:3px 6px 4px;}
.feat .src{font-size:7px;}
.feat .chip{font-size:6.8px;padding:1px 4px;}
.bottom{display:flex;gap:12px;border-top:2px solid #111;padding-top:4px;}
.index{flex:1;}
.sect{font-weight:800;font-size:11px;letter-spacing:.04em;border-bottom:1px solid #111;padding-bottom:2px;margin-bottom:3px;}
.sect span{color:#c0392b;}
.idx-cols{display:flex;gap:12px;}
.idx-col{flex:1;}
.idx{margin-bottom:2px;}
.idx .h{font-size:8.8px;font-weight:700;line-height:1.12;}
.idx .h b{color:#c0392b;font-family:'IBM Plex Mono';font-size:8.5px;}
.idx .m{font-family:'IBM Plex Mono';font-size:7px;color:#666;margin-top:1px;}
.idx .m i{font-style:normal;font-weight:700;}
.idx .m .OFFICIAL{color:#0b6e2f;} .idx .m .CONFIRMED{color:#1455c0;}
.idx .m .REPORTED{color:#b26a00;} .idx .m .CLAIM{color:#6b6b6b;}
.mapcol{width:300px;flex:none;}
.mapcol .sect{text-align:left;}
.mapcol svg{display:block;background:#f4f6f7;}
.mapcap{font-family:'IBM Plex Mono';font-size:7px;color:#666;line-height:1.4;margin-top:2px;}
.footer{display:flex;justify-content:space-between;font-family:'IBM Plex Mono';font-size:7.5px;font-weight:600;color:#555;border-top:1px solid #999;padding-top:3px;}
`;

function cardHtml(c) {
  const why = c.lead ? `<div class="why"><b>WHY IT MATTERS — </b>${c.why}</div>` : '';
  return `<div class="card ${c.lead ? 'lead' : 'feat'}">
    <div class="scene">${SCENES[c.n]}</div>
    ${c.lead ? `<div class="ribbon"><span>${c.n} ·</span> ${c.stat}</div>` : ''}
    <div class="region">${c.n} · ${c.region} — ${c.place.toUpperCase()}</div>
    <h3>${c.head}</h3>
    <p class="body">${c.body}</p>
    ${why}
    <div class="srcrow"><span class="src">SOURCE: ${c.src}</span><span class="chip ${c.status}">${c.status}</span></div>
  </div>`;
}

function indexHtml() {
  const cols = [[], [], []];
  INDEX.forEach((e, i) => cols[i % 3].push([14 + i, ...e]));
  return cols.map((col) => `<div class="idx-col">${col.map(([n, place, head, src, st]) =>
    `<div class="idx"><div class="h"><b>${n}</b> ${head}</div>` +
    `<div class="m">${place} · ${src} · <i class="${st}">${st}</i></div></div>`).join('')}</div>`).join('');
}

const html = `<!DOCTYPE html><html><head><meta charset="utf-8"><style>${css}</style></head><body>
<div id="page">
  <div class="kicker"><span><b>THE WORLD IN ONE IMAGE</b> · MAKE.FUN NEWS-IMAGE · $100 BOUNTY</span><span>COVERAGE TO 16:00 UTC · 45 STORIES</span></div>
  <h1 class="mast">Thursday 3 December 2026</h1>
  <div class="deck">Nepal declares 3,915 missing dead &nbsp;·&nbsp; Kyiv mall hit, 5 killed &nbsp;·&nbsp; WMO: strongest El Niño on record</div>
  <div class="meta">45 AUDITED WORLD STORIES — EVERY STORY SHOWS ITS SOURCE + ITS STATUS</div>
  <div class="verify">
    <div class="legend"><b>HOW SURE:</b> OFFICIAL = authority stated it · CONFIRMED = 2+ outlets · REPORTED = 1 outlet · CLAIM = one side only</div>
    <div class="datecheck">DATE CHECK ✓ ALL 45 STORIES DATED 3 DEC 2026<br>4 HAVE 1–2 DEC ROOTS — FLAGGED ⚠ ON THEIR CARDS</div>
  </div>
  <div class="stats">${STATS.map(([n, l]) => `<div class="stat"><div class="num">${n}</div><div class="lab">${l}</div></div>`).join('')}</div>
  <div class="timeline"><div class="tl-label">THE DAY<br>IN <span>UTC</span></div>${TIMELINE.map(([t, w, x]) => `<div class="tl-ev"><div class="t">${t}</div><div class="w"><b>${w}</b> — ${x}</div></div>`).join('')}</div>
  <div class="leads">${CARDS.filter((c) => c.lead).map(cardHtml).join('')}</div>
  <div class="features">
    <div class="frow">${CARDS.filter((c) => !c.lead).slice(0, 5).map(cardHtml).join('')}</div>
    <div class="frow">${CARDS.filter((c) => !c.lead).slice(5).map(cardHtml).join('')}</div>
  </div>
  <div class="bottom">
    <div class="index"><div class="sect">THE REST OF THE DAY — <span>30 MORE STORIES, ONE LINE EACH</span></div><div class="idx-cols">${indexHtml()}</div></div>
    <div class="mapcol"><div class="sect">WHERE IT HAPPENED</div>
      <svg width="${MAP_W}" height="${MAP_H}" viewBox="0 0 ${MAP_W} ${MAP_H}">${mapDots()}${mapPins()}</svg>
      <div class="mapcap">PINS 1–13: THE ILLUSTRATED STORIES. SOME PINS NUDGED SO NEIGHBOURS DO NOT OVERLAP.</div>
    </div>
  </div>
  <div class="footer"><span>SOURCES: REUTERS · AP · WMO · BBC · AFP · EUROSTAT · OTHERS AS CREDITED PER STORY</span><span>DRAWN ENTIRELY IN CODE · NO PHOTOS · ⚠ = 1–2 DEC ROOT, REPORTED 3 DEC</span></div>
</div>
<script>
window.__overflow = [];
for (const el of document.querySelectorAll('#page *')) {
  if (el.scrollHeight > el.clientHeight + 1 || el.scrollWidth > el.clientWidth + 1) {
    window.__overflow.push(el.tagName + '.' + (el.className.baseVal !== undefined ? '' : el.className) +
      ' "' + (el.textContent || '').trim().slice(0, 60) + '" ' + el.scrollWidth + 'x' + el.scrollHeight + ' vs ' + el.clientWidth + 'x' + el.clientHeight);
  }
}
window.__overflow.push('PAGE ' + document.getElementById('page').scrollHeight + ' vs 1024');
</script>
</body></html>`;

// ------------------------------------------------------------------ render
const req = createRequire(import.meta.url);
let chromium;
try { ({ chromium } = req('playwright')); }
catch { ({ chromium } = req('/home/hatch/workspace/makefun/tools/node_modules/playwright')); }

const htmlPath = join(tmpdir(), 'news-image-20261203-render.html');
writeFileSync(htmlPath, html);
const browser = await chromium.launch({ args: ['--no-sandbox'] });
const page = await browser.newPage({ viewport: { width: 1024, height: 1024 }, deviceScaleFactor: 1 });
await page.goto('file://' + htmlPath, { waitUntil: 'load' });
await page.evaluate(() => document.fonts.ready);
const overflow = await page.evaluate(() => window.__overflow);
await page.locator('#page').screenshot({ path: OUT });
await browser.close();
console.log('wrote', OUT);
console.log('overflow check:');
for (const line of overflow) console.log(' ', line);
