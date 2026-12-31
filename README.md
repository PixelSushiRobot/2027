# $2027 — The Last Tezos Token

A satirical landing page for $2027, a "Proof-of-Waiting" token on Tezos that rewards you for doing absolutely nothing until 2027. Not financial advice. We have no metals.

Static HTML, CSS and vanilla JS. No build step, no dependencies.

## Files

| File | What it does |
| --- | --- |
| `index.html` | Page markup and the three dialogs |
| `styles.css` | Page styles |
| `modals.css` | Dialog styles, responsive rules, reduced motion, print |
| `app.js` | Countdown, scroll reveals, ticker pause, and dialog behavior |

## Running locally

Open `index.html` in a browser. To test with a local server:

```sh
npx serve .
# or
python3 -m http.server
```

## The buttons

- **Buy $2027 / Get $2027 →** (nav + hero): Proof-of-Waiting challenge. Do nothing for 20.27 seconds; any mouse movement, click, scroll, key press or tab switch resets it. Success awards a downloadable Certificate of Inaction and a share-to-X link.
- **Read Beige Paper:** a mostly redacted whitepaper. Page 1 says "Wait." Page 2 unlocks in 2027.
- **Get $2027 →** (final CTA): a waitlist where you are always #2,027 and the progress bar never finishes.

After the deadline, all buy buttons turn red and read "Too late." The first press refuses: the button shakes, a notice explains that $2027 expired, and the label changes to **Enter anyway →** (nav + hero) or **Queue anyway →** (final CTA). The second press opens the same dialog with post-2027 copy. The challenge then awards a Certificate of Late Inaction with its own download and share text, and the waitlist carries on for an event that already happened. This works with a mouse, touch, keyboard, and reduced motion.

## Countdown

Counts down to **Jan 1, 2027, 00:00 UTC**, the same moment for everyone. The caption shows the local equivalent. Change `DEADLINE` at the top of `app.js` to move it.

At zero, visitors watching live see the clock flatline and fall apart while the hero coin topples over; it then rebuilds in red and **counts up** the time Tezos has survived past its expiry. Later visitors (and anyone with reduced motion on) go straight to the red count-up. The ticker, warning banner, hero, How It Works steps, tokenomics, final CTA, footer and buy buttons all switch to post-2027 copy. To add more, put the new text in a `data-after` attribute, or pair `data-era="pre"` and `data-era="post"` elements when the copy contains markup.

Before the deadline, a compact countdown in the nav links to the full clock from anywhere on the page. It turns yellow in the last ten minutes and stays as a link for visitors who watched the switch.

### Testing the deadline

Append a query string to the URL:

- `?simulate=2027` jumps past the deadline
- `?simulate=15` starts 15 seconds before it, to watch the switch

## Deploying changes

GitHub Pages caches files for about 10 minutes. Bump the `?v=` query on `styles.css`, `modals.css` and `app.js` in `index.html` whenever you change them.

## Before launch

- [x] Add `og-image.png` share image and its meta tags
- [x] Share URL: https://twentytwentyseven.tez.page/ (og:url + canonical); share image served from https://pixelsushirobot.github.io/2027/og-image.png
- [x] Deploy `og-image.png` at the site root, then check the preview with a card validator (e.g. opengraph.xyz)
- [ ] Re-add the Cloudflare Web Analytics snippet (removed from the test build)
- [ ] Confirm `icon.svg`, `favicon.png`, `apple-touch-icon.png` and `site.webmanifest` are deployed alongside the page
- [ ] Remove "(Test)" from the `<title>`

## Notes

- Fonts load from Google Fonts (Archivo Black, Rubik, Permanent Marker) with Arial Black / Helvetica / Marker Felt fallbacks.
- Icons are inline SVGs from [Lucide](https://lucide.dev) (ISC license).
- Respects `prefers-reduced-motion`. The ticker has a pause button. Content stays visible if JavaScript is disabled or `app.js` fails to load.

---

$2027 is satire. It is not affiliated with or endorsed by the Tezos Foundation.
