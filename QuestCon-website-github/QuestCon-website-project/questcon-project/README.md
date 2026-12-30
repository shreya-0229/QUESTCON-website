# QuestCon CTF '27 — Website

Scroll-through Night City website for QuestCon CTF 2027 (organized by OWASP
Student Chapter PCCoE; supported by IIT Bombay Trust Lab and State Street).
Hybrid: offline 23 Jan 2027, 9 AM–6 PM IST at PCCOE Akurdi (₹100/team on
Unstop, registration deadline 16 January 2027; prizes ₹20,000/₹15,000/₹10,000 + certificates) and online
23–24 Jan 2027, 10 AM–10 AM IST (free on CTF7, registration deadline
22 January 2027; prizes ₹7,000/₹5,000/₹3,000). ₹60,000 cash prizes total.
9 domains, teams of 1–5.

This is the multi-file version of the site that was previously deployed as one
self-contained `index.html`. Same design, content and behaviour — just split into
proper files so it is easier to maintain and extend with a backend later.

## Project structure

```
questcon-project/
├── index.html                  # Page markup (tabs, hero, domains, sections)
├── css/
│   ├── style.css               # Site styles (amber-glass primary
│   │                           # buttons; neon city-street painting
│   │                           # behind THE RUN + Domains sections)
│   └── city-entry.css          # Start/loading page styles + performance
│                               # pass (no Three.js corridor, cheaper
│                               # paint): animated
│                               # Night City train ride behind the
│                               # QUESTCON / CTF 2027 composition,
│                               # countdown, sponsors, loading bar;
│                               # ONE clean train artwork (no video,
│                               # never cut into layers) pans gently
│                               # right-to-left + pushes in on scroll
│                               # with light streaks, so the train
│                               # feels moving in one direction with
│                               # no seams/ghost bars; then train
│                               # doors close and the light seam
│                               # opens into the hero (+ safe-area);
│                               # trailing block: logo true-aspect
│                               # plates + WhatsApp/links styles
│                               # (kept last for cascade order)
├── js/
│   ├── city-entry.js           # Train-ride start/loading page: live
│   │                           # countdown, loading progress, scroll
│   │                           # through the train doors into the
│   │                           # hero, Skip Intro
│   ├── main.js                 # Site logic: Techfest-feel cinematic
│   │                           # scroll (880vh pinned scene: camera
│   │                           # orbits the tower on the left — hinged
│   │                           # tower slices fold/open, city counter-
│   │                           # pans — then dives through the tower
│   │                           # base past rushing walls into fog/light
│   │                           # and out at the glass event cards; Lucy
│   │                           # in profile facing the tower), nav, FAQ
│   ├── prizes-toggle.js        # Prizes Offline/Online track toggle
│   │                           # (podium: Runner Up / Champion /
│   │                           # Third Place per track)
│   ├── run-filters.js          # THE RUN phase-timeline filter pills
│   └── contact.js              # Contact section: copy buttons + inquiry
│                               # form POSTing to Google Apps Script
├── assets/
│   ├── favicon.svg
│   ├── og-image.jpg        # 1200x630 SEO/Open Graph share preview
│   └── images/
│       ├── journey-train.webp     # Single clean train artwork for the
│       │                          # start/loading page + scroll pan
│       │                          # (1600×900 compressed, first screen)
│       ├── journey-train-mobile.webp  # Portrait train artwork
│       │                          # (900×1600 compressed, phones)
│       ├── night-city-tower.webp  # Tower scene (1920×1080 compressed):
│       │                          # landmark tower left, city around it,
│       │                          # zoom destination of the scroll
│       ├── night-city-cinematic.webp  # Earlier cinematic scene (unused)
│       ├── night-city.webp     # Neon street painting behind
│       │                          # THE RUN + Domains sections
│       ├── characters/         # One portrait per district guide
│       │   ├── falco.webp          (OSINT)
│       │   ├── lucy.webp           (Web Security)
│       │   ├── kiwi.webp           (Cryptography)
│       │   ├── maine.webp          (Forensics)
│       │   ├── pilar.webp          (Reverse Engineering)
│       │   ├── david-martinez.webp (Binary Exploitation)
│       │   ├── dorio.webp          (Steganography)
│       │   ├── adam-smasher.webp   (AI Security)
│       │   ├── rebecca.webp        (MISC)
│       │   ├── david-martinez-cutout.webp  # Outline character cut-outs
│       │   ├── lucy-profile-cutout.webp    # Lucy in profile, facing
│       │   │                               # the tower (cinematic scroll)
│       │   ├── lucy-cutout.webp            # (scroll walk;
│       │   ├── kiwi-cutout.webp            #  transparent-background WebP)
│       │   ├── maine-cutout.webp
│       │   ├── dorio-cutout.webp
│       │   ├── falco-cutout.webp
│       │   ├── pilar-cutout.webp
│       │   └── rebecca-cutout.webp
│       ├── domain-cards/       # Domain card artwork
│       │   ├── osint.webp
│       │   ├── web.webp
│       │   ├── crypto.webp
│       │   ├── forensics.webp
│       │   ├── reverse.webp
│       │   ├── pwn.webp
│       │   └── misc.webp
│       └── logos/              # Organiser / sponsor logos
│           ├── owasp-wasp.png     # Official OWASP wasp emblem (ctf.owasppccoe.in)
│           │                      # + OWASP PCCOE text lockup (intro top-right,
│           │                      # top-left nav, hero, Backed By, footer)
│           ├── state-street-official.png    # Official white State Street logo (Drive)
│           └── iitb-trust-lab-official.png  # Official white IITB Trust Lab logo (Drive)
├── api/
│   ├── contact-apps-script.gs  # Google Apps Script contact-form backend
│   │                           # (Sheet + coordinator email; deployed
│   │                           # separately in Google Apps Script)
│   └── README.md               # Backend plan / placeholder
├── package.json                # `npm start` runs a local static server
└── .gitignore
```

Fonts (Road Rage, Orbitron, Rajdhani, Share Tech Mono) load from Google Fonts.

## Run locally

Do **not** just double-click `index.html` (`file://`). Browsers restrict some
things on `file://` pages, and relative asset loading is only guaranteed over
HTTP. Use a simple local server instead — any one of these:

```bash
# Option 1: Python (no install needed on most systems)
python3 -m http.server 5173

# Option 2: npm
npm start
```

Then open <http://localhost:5173> in your browser.

## Deploy (GitHub + Vercel, existing setup)

The live site is https://questcon-website.vercel.app, deployed by Vercel from
the GitHub repo `shreya-0229/QUESTCON-website`, with Vercel's **Root Directory
set to the `QuestCon-website-github` folder** inside that repo.

To deploy this multi-file version:

1. Open the repo → open the **`QuestCon-website-github`** folder.
2. **Add file → Upload files** and upload the *contents* of this project
   (`index.html`, `css/`, `js/`, `assets/`, and the rest) into that folder,
   keeping the folder structure. GitHub's web upload accepts whole folders
   by drag-and-drop.
   - Alternative: clone the repo and copy the files in with git.
3. Commit. Vercel redeploys automatically (usually under a minute).
4. Hard-refresh the live link (Ctrl+Shift+R) to bypass cache.

Important: `index.html` must sit directly inside `QuestCon-website-github/`,
with `css/`, `js/` and `assets/` next to it — the page references them with
relative paths (`css/style.css`, `js/main.js`, `assets/images/...`).

The old stray files at the repo root (`index.html`,
`QuestCon Scroll Prototype (1).html`) are not served and can be deleted
for cleanliness.

## Backend

Offline registration runs on Unstop (https://unstop.com/o/XNoF0gf); online registration runs on CTF7 (https://questcon.ctf7.com/, direct
registration https://questcon.ctf7.com/console/). WhatsApp groups (offline +
online), CTFtime listing, OWASP meeting/chapter links and the current Discord
invite are linked from the FAQ, Contact "All Important Links"
block and footer; organizer/supporter logos keep their true aspect on
equal-height dark plates (start page, hero, Backed By, footer strip;
Supported by is IITB Trust Lab + State Street only). SEO/Open Graph
preview tags in index.html point at https://questcon.owasppccoe.in/
with assets/og-image.jpg (1200x630) as the share image. The contact form
POSTs to a chapter-owned Google Apps Script web app (source:
[`api/contact-apps-script.gs`](api/contact-apps-script.gs); endpoint URL is
`CONTACT_ENDPOINT` at the top of `js/contact.js`), which saves messages to a
Google Sheet and emails the coordinators. See
[`api/README.md`](api/README.md) for future backend ideas.
