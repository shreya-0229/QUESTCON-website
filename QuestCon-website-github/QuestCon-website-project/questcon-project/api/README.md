# api/ — future backend (placeholder)

There is **no backend yet**. This folder only reserves the place where backend
code will live, so the frontend structure does not need to change later.

## Current state

- The site is fully static (HTML/CSS/JS + images).
- Registration is handled externally on **CTF7**: https://questcon.ctf7.com/
- Social/community links (Discord, Instagram, LinkedIn, Substack, Medium)
  are plain outbound links in the page footer/finale.

## Possible future backend work

Only build these if/when the team actually needs them — nothing here exists yet:

- **Announcements feed** — e.g. `GET /api/announcements` so the team can post
  updates without editing HTML.
- **Contact / sponsor enquiry form** — e.g. `POST /api/contact` with spam
  protection and email notification.
- **Schedule / results data** — e.g. `GET /api/schedule`, `GET /api/results`
  for the offline round, served as JSON and rendered by `js/main.js`.
- **Team/registration mirror** — only if CTF7 data ever needs to be shown on
  this site; prefer linking to CTF7 over duplicating registration.

## Suggested approach when the time comes

- Keep the frontend static and hosted as-is; add small serverless functions
  (e.g. Vercel Functions in this `api/` folder) instead of running a server.
- Secrets (API keys, tokens) go in environment variables on the host —
  never commit them to this repo (see `.gitignore`).
- Validate and rate-limit any `POST` endpoint; never trust form input.
