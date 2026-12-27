# Deployment guide — math3d (Vương Quốc Cửu Chương)

Live site: https://math3d-game.vercel.app (Vercel project `mathgame`).
Preview deploys only from pull requests — never `--prod`. The reviewer promotes
a preview to production after review.

## Preview deploys

The deploy helper is `~/workspace/custom-connectors/custom.vercel/bin/vercel.py`
(connector `custom.vercel`; the token stays in the Secure Vault, never in a file):

```sh
npx vite build --outDir preview/deploy --emptyOutDir
python3 ~/workspace/custom-connectors/custom.vercel/bin/vercel.py deploy --dir preview/deploy --project mathgame
python3 ~/workspace/custom-connectors/custom.vercel/bin/vercel.py get-deployment --id <deployment-id>
```

Wait for the deployment to reach READY, then put its URL in the pull request.
Delete the local `preview/` directory afterwards (it makes `biome check .` fail on
minified files). Do not use `npx vercel` directly (no token in the shell) and never
ask for the author's Vercel login session — it carries production rights.

Preview deployments sit behind Vercel Deployment Protection (a login wall): an
unauthenticated `curl` returns 302. Use the protection-bypass header from the
project settings (or the reviewer's session) when checking headers with `curl`.

## Headers and SPA fallback (`public/vercel.json`)

`vercel.json` lives in `public/` so the build copies it to the root of the deployed
folder (`dist/vercel.json`). It does four things:

- Every path (`/(.*)`) — security headers: a Content-Security-Policy that allows
  only same-origin scripts, styles, fonts, fetches and workers, same-origin
  audio plus `data:` audio for the pack's value-check clips (`media-src 'self'
  data:`), `data:` images for the SVG word pictures and pack pictures, and inline style
  attributes for the map region tint); `X-Content-Type-Options: nosniff`,
  `Referrer-Policy: strict-origin-when-cross-origin`, `X-Frame-Options: DENY`,
  `Cross-Origin-Opener-Policy: same-origin`, and a `Permissions-Policy` that
  denies camera, microphone, geolocation, sensors, payment, USB and MIDI. A new
  external origin (a CDN, Supabase in prod) must be added to the policy first;
  `tools/deploy/security-headers-config.test.ts` pins every directive and
  `tests/e2e/csp-security-headers.spec.ts` walks the built app under the same
  headers and fails on any CSP violation.
- `/sw.js` and `/manifest.webmanifest` — `Cache-Control: no-cache`, so the browser
  always revalidates the worker and the manifest and a new build is noticed.
- `/assets/*` — `Cache-Control: public, max-age=31536000, immutable`. Vite hashes
  every asset filename, so a changed file gets a new name and the old one stays
  valid forever.
- SPA fallback — every path that is not a real file (`sw.js`, the manifest,
  `/assets/*`, `/icons/*`, `favicon.svg`) rewrites to `/index.html`, so a deep
  link reload returns the app instead of a 404. Static files always win over the
  rewrite (Vercel serves filesystem matches first).

Check on a preview deploy:

```sh
curl -I <preview-url>/sw.js                 # Cache-Control: no-cache
curl -I <preview-url>/manifest.webmanifest  # Cache-Control: no-cache
curl -I <preview-url>/assets/index-<hash>.js # Cache-Control: ... immutable
curl -I <preview-url>/khong-co-trang-nay    # 200, content-type: text/html
curl -I <preview-url>/                      # content-security-policy: default-src 'self'; ...
```

## Service worker and the update prompt

The app ships a service worker (VitePWA, `generateSW`, `registerType: 'prompt'`;
see `vite.config.ts`). It precaches the app shell — about 1.6 MB (84 entries,
measured at the phase-18 build) — so the game loads with the network off after
one online visit. Registration is in `src/ui/sw-update-prompt.ts`:

- `skipWaiting` is OFF on purpose: a new build never swaps itself in under a
  playing child. When the waiting worker reports a new version, a game-style
  toast appears — "Có bản mới – tải lại?" — with two big (56 px) buttons:
  **Tải lại** activates the new worker and reloads; **Để sau** hides the toast
  until the next page load, when the still-waiting worker reports itself again.
  `clientsClaim` is ON in the workbox options (see `vite.config.ts`): without it
  the activated worker never takes control of the open page, so tapping
  **Tải lại** would leave the old build on screen. The claim only happens on
  activation, which only the prompt triggers, so it never swaps a build under
  a playing child.
- Registration happens only on production builds. In dev there is no `sw.js` to
  register, and in test builds (`vite build --mode test`, what e2e uses) it stays
  off so the other e2e specs never run under a worker. The offline e2e spec opts
  in explicitly by loading `/?pwa=1` — see `tests/e2e/pwa-offline.spec.ts`.
- The browser only checks for a new worker on navigation when it has not checked
  in the last 24 h (measured: no check fired in 3 minutes of reloads right after
  an install, headed or headless, while an explicit `registration.update()` found
  the new worker at once). So `registerServiceWorker` also asks explicitly on
  every load (`onRegisteredSW` → `registration.update()`, failures ignored): the
  toast appears on the first load after a deploy instead of a day later. The
  check is one small `no-cache` fetch of `sw.js` per load.
- The update flow is verified by hand with `tools/pwa/manual-update-check.mjs`
  (two local builds served in turn, one persistent browser profile): load the old
  build, build the new one, reload — the toast appears, tapping **Tải lại** shows
  the new build with progress intact. It is a manual script, not part of CI.

## Rollback

Two layers, in order:

1. **Vercel instant rollback** — redeploy the previous good deployment from the
   Vercel dashboard (Deployments → ⋯ → Redeploy) or promote it. This fixes a bad
   app build. It does NOT remove a service worker already installed on a device:
   the old worker keeps serving its precache until the browser notices a new
   `/sw.js`.
2. **Service-worker kill-switch** — if the installed worker itself is bad
   (serves a broken shell, or never updates), deploy `tools/pwa/kill-switch-sw.js`
   AS `/sw.js` (a one-off deployment whose only root file is that script, same
   origin and scope). Every visit installs it; it unregisters itself, deletes
   every cache, and reloads the page once. After that no worker remains, so
   deploy the normal build again to put the good worker back (or leave the game
   worker-less until a fixed build is ready). The kill-switch file must never stay
   deployed and never be added to `public/` — it lives in `tools/` for that reason.

## English audio clips and the book pack

### Audio clips (shipped)

English clips are static files, regenerated with the Kokoro generator — no deploy
step beyond the normal build:

```sh
node tools/english-audio/generate-clips.mjs --book cec    # default; 549 clips
node tools/english-audio/generate-clips.mjs --book look   # 2927 own clips
node tools/english-audio/generate-clips.mjs --book look --seed  # seed subset only
```

Kokoro-82M, voice `af_heart`, speed 0.9; re-running regenerates only clips whose
text, voice or speed changed.

What the voice is given is decided in `tools/english-audio/said-aloud.mjs`. Said alone, a
word starts with a murmur ("eat" is heard as "meet") and some sentences end in a hiss
("mirror" as "mirrors"). So words, phrases, letter names and the sentences listed there are
said behind "Listen." and cut out in the pause after it. That makes a vowel shorter, so the
words that turn into others by it ("bed" into "bad") are listed too, and said alone. Length
and loudness of a clip say nothing about such faults: before new clips are committed, let
`tools/english-audio/listen.py` hear them (its head says how), and add what sounds wrong to
one of the two lists.

A clip recorded again has a new file name, and a page that still runs the version before asks
for the old one. It runs it until "Tải lại" is tapped in the update prompt or the game is closed
altogether: loading the page again is not enough. So a release that replaces clips carries the
old ones along. The build empties `.preview/deploy`: keep a copy of the live release first, and
after the build add its clips, without overwriting:
`rsync -a --ignore-existing <copy of the live release>/english-audio/ .preview/deploy/english-audio/`.
Do the same for the releases of the next two weeks, then leave them out.

CEC clips live in `public/english-audio/` with the map
`src/english/content/audio-map.ts`; Look clips in `public/english-audio/look/` with
the map `src/english/content/look/audio-map-look.ts` (identical texts reuse the CEC
clip by text hash). Clips are excluded from the service-worker precache
(`globIgnores: ['english-audio/**']` in `vite.config.ts`), so they load lazily and
never bloat the app shell. The runtime `CacheFirst` route for them stores only a clip
that is fetched whole, not one an `<audio>` element plays in byte ranges.
Credits: `public/english-audio/AUDIO-CREDITS.md`.

### Book pack (function emitted at deploy time)

The pack client (`src/english/pack/`) POSTs to `/api/english-pack`; the contract
(`src/english/english-pack-contract.ts`) pins the parts `items` | `images`, `book`
`cec` | `look` | `look-wb` | `look-ex` (absent = `cec`), `stage` 1..`book.stages` and `Cache-Control: no-store`.
The family passphrase lives only in the Vercel env var `ENGLISH_PACK_PASSPHRASE`
(Production scope) — the author sets it; name it, never its value, in any doc,
comment or log. Without the env var the function answers 503 and the game stays
fully playable on its own content.

Passphrase strength: Hobby has no built-in rate limit and the ~400 ms failure
delay only slows one connection, so the passphrase itself is the defence. Use at
least 16 characters — ideally 4 random words (e.g. picked with dice from a word
list, not a phrase from a book or song) — plain ASCII letters, digits and
spaces only, no Vietnamese diacritics (a tablet keyboard may send a different
Unicode form of the same letter, and the compare is byte-exact). Change it by
editing the env var and redeploying; every device then re-asks once (401
clears the stored passphrase, the stored pack stays).

Optional rate limit: in the Vercel dashboard (project `mathgame` → Firewall →
Rules) add a custom rule — "Request path equals `/api/english-pack`" → Rate
limit, action deny (429). One unlock sends 1 `items` request plus one `images`
request per stage of the book (CEC: 50 in all), so the limit must allow that
burst — e.g. 120 requests per 60 s per IP. The client treats any non-200 other
than 401 as "pack unavailable": after 3 failed stages in a row it stops and asks
the missing stages again on the next run. Check the plan's current firewall limits before relying on it.

The function is never committed. `tools/english-pack/emit-pack-function.mjs`
writes it into the built deploy folder as `api/english-pack.mjs` (a zero-config
Vercel Node function, default export `(req, res)`), inlining whatever local packs
exist in the git-ignored `.english-pack/` (`pack-cec.json`, `pack-look.json`,
`pack-look-wb.json`, `pack-look-ex.json`).
No pack for a book → 503 for that book. The handler (`pack-handler.ts`): POST only
(else 405); `book`/`part`/`stage` whitelisted (else 400); timing-safe passphrase
compare, wrong → ~400 ms delay then 401; every response JSON + `no-store`; the
body is never logged.

Deploy command order (production only on the author's "deploy đi"):

```sh
npx vite build --outDir .preview/deploy --emptyOutDir
npm run pack:emit        # overlap check per book + emit api/english-pack.mjs + leak scan
npx vercel@65.9.0 deploy .preview/deploy --prod --yes --project mathgame
```

`pack:emit` runs the overlap check for `cec`, `look`, `look-wb` and `look-ex`, and fails
(exit 1) when an own string in `src/english/content/**` equals a pack sentence or
contains one of 3+ words, when any deployed file other
than `api/english-pack.mjs` carries a pack string (≥ 8 chars with a space, ≥ 12
without; word arrays also as joined text and as JSON), or when the function file
exceeds its size cap (45 MB). It must run
after the build and before the deploy; a fresh build (`--emptyOutDir`) drops any
old `api/` folder. Both checks skip a picture card's vocabulary label of 1–2 words
with no end mark (`choices[].word`, `pairs[].word`, `words[].word`, `answers`, and
a top-level `word` naming one of those cards) on the picture-card kinds
(listen-pick-picture, same-initial-sound, word-search, match-pairs other than
`en-lwb-sentence-match`, whose cards are sentences): the game's own word bank may
hold the same word. Every sentence field and every longer label is still checked
(`tools/english-pack/pack-card-labels.ts`).

Routing: `public/vercel.json` keeps `/api/*` out of the SPA rewrite
(`/((?!api/|…).*)` → `/index.html`) and the service worker has
`navigateFallbackDenylist: [/^\/api\//]`, so neither serves `index.html` for the
function. The worker never precaches `api/` (it is emitted after the build).

Pack files (reviewer only, built locally from the books, never committed):

```sh
npm run pack:build -- --book cec --src <extracted.json>   # → .english-pack/pack-cec.json
npm run pack:build -- --book look --src <extracted.json>  # → .english-pack/pack-look.json
npm run pack:build -- --book look-wb --src <extracted.json>  # → .english-pack/pack-look-wb.json
npm run pack:build -- --book look-ex --src <extracted.json>  # → .english-pack/pack-look-ex.json
npm run pack:build -- --dummy                             # → .english-pack-dummy/ (own placeholder text)
```

The source JSON is `{ "version": 1, "book": "cec"|"look"|"look-wb"|"look-ex", "stages": { "<n>":
{ "items": [EnglishItem…], "images": { "<picture key>": "<data URI>" } } } }`;
`build-pack` checks every stage key is 1..`book.stages`, every stage passes
`isEnglishPack`, every item has `source: "pack"`, and each served response
(all items; one stage's images) is under 4.5 MB. Dummy packs go to their own
folder so the default `pack:emit` can never ship them; to try a dummy on a
preview, run `npx tsx tools/english-pack/emit-pack-function.mjs .preview/deploy --packs .english-pack-dummy`.

Pictures: an item names a picture as `img:<book>-<stage>-<slug>` (unique in the
whole book); the stage's `images` part holds it as a `data:image/` URI. After an
unlock — and when a stored pack with its passphrase loads without them — the game
asks the `images` part of every stage of the book one after another, resolves
the pictures, and every 5 stages merges what arrived into the stored record. A
stage that fails or times out is skipped (3 in a row stop the walk) and asked
again on the next load. One walk per book runs at a time; it stops when its run
ends, and a new unlock replaces it while keeping the stored pictures. Until a
picture arrives the item shows the word bank's picture (or 🖼️).

## Save codes and origins

Progress does NOT move across origins: localStorage stays on the old domain.
Players carry progress with **Nhập mã lưu** (save codes, `M3D6`): export on the
old site, import on the new one. A fresh import shows identical XP/coins/bridge
— the preview launch checklist repeats this on a real device before promoting.
