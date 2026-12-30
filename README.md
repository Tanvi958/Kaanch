# KAANCH • Firozabad glass bangle studio

[Open the live demo](https://kaanch-firozabad.dampcaramel1024.chatgpt.site/) · [Presentation folder](presentation/)

Hack Uttar Pradesh · ODOP & Cultural Heritage Tech

[Watch the two-minute walkthrough](https://kaanch-firozabad.dampcaramel1024.chatgpt.site/KAANCH-demo.mp4) · [MP4 in this repository](KAANCH-demo.mp4)

A shopper can start with a photo and end with a custom stack a workshop can assemble. A maker can update piece counts in Hindi and check which colours customers ordered. The pilot question is whether a shared design reduces the messages needed to agree on a size, colour sequence and price.

## Try the demo

1. In RangMatch, upload a photo or try Mehendi. Select a shade, budget and bangle diameter. Contrast targets the opposite hue.
2. Open a recommendation and choose Customise. Add a piece, move it, save the design or copy a shareable link.
3. Add the stack to your bag and place a demo order. Expand the passport or scan the QR on another device.
4. Open the artisan desk in the same tab. Review “लाल 5 दर्जन साइज़ दो चार” for 60 ruby bangles in size 2-4. Confirm to replace stock. Advance the order and check Orders & passports.

## Architecture

```mermaid
flowchart LR
 Photo --> Canvas --> HueGroups --> Palette
 Palette --> Ranking
 Stock --> Ranking --> Studio --> Bag
 Bag --> Checkout --> Orders --> Passport
 Checkout --> Stock
 Voice --> Parser --> Review --> Stock
 Orders --> Demand
```

The browser samples 128 × 128 pixels, groups nearby hues and prioritises saturated colours near the centre of the outfit. Tap a detail to sample its local median colour. Nearest-colour ranking filters by stock and budget. Photos stay in memory. Lighting and backgrounds can influence the palette. The SVG studio encodes each sequence in the URL. Checkout checks combined inventory before committing any deductions.

This static prototype stores stock, saved designs, bag and orders in localStorage on one browser. No login, live payments, shipping, or server sync. Fictional workshop, sample pricing and generated product imagery. QR links contain unsigned demo details, not proof of origin. Decorative spacers are assumed available. Speech support depends on browser permissions and may use an external speech service. Text entry works without a microphone.

## Run locally

From the repository root run `python -m http.server 8000` and open http://localhost:8000. No keys or build step. The linked Sites deployment is a snapshot. GitHub Pages is also configured to build from main. Place your public deck in presentation/.

## Credits

- [Firozabad ODOP](https://www.odopup.in/en/districts/firozabad) for craft context.
- [qrcode-generator](https://github.com/kazuhikoarase/qrcode-generator) by Kazuhiko Arase (MIT), vendored in assets.
- [Manrope](https://fontsource.org/fonts/manrope) and [Cormorant Garamond](https://fontsource.org/fonts/cormorant-garamond) via Fontsource, OFL licences in assets.
- Browser APIs include Canvas, SVG, Web Speech, Web Storage, Clipboard and Crypto.randomUUID. No external inference API.
- Built with Codex, Antigravity (inventory language parser) and OpenAI image generation. Formatting with Prettier. Browser checks with Playwright.


