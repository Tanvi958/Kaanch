# KAANCH • Firozabad glass bangle studio

[Open the live app](https://kaanch-firozabad.dampcaramel1024.chatgpt.site/) · [Presentation](presentation/) · [Demo video](KAANCH-demo.mp4)

Hack Uttar Pradesh · ODOP & Cultural Heritage Tech

A customer can match an outfit, personalise a bangle stack and preview it on a wrist. The workshop receives the actual sequence and size. Our pilot asks whether this reduces the messages needed to agree on a design and price.

## Try it

1. Open [RangMatch](https://kaanch-firozabad.dampcaramel1024.chatgpt.site/#match). Try Mehendi or upload an outfit. Tap the fabric for a local colour sample. Select matching or contrast.
2. Choose Style for my occasion. Change the event, finish, size or budget, then try on the recommendation. Give camera access only if desired. A hand photo works too. Show the full hand and part of the arm. Drag for manual placement.
3. In Design Studio, move pieces and change glass colours. Copy the link or add the design to your bag. Wedding Box combines multiple sizes.
4. Place a demo order. Check the order and open its database passport. The QR reveals design, status, size, date and workshop to anyone with the link. It does not authenticate physical goods.
5. In Account, copy the storefront link and open it in a separate browser profile. The customer can order while the owner manages stock. Refresh workshop to see changes. Guests are browser-specific. Signing in with ChatGPT creates a separate account. Sign in before ordering for cross-device access.
6. In the artisan desk review “लाल 5 दर्जन साइज़ दो चार” for 60 ruby pieces in size 2-4. Confirm to replace stock. View seven-day activity, colour demand, paid totals and low-stock warnings.

## Architecture

```mermaid
flowchart LR
 Photo --> Palette --> Stylist --> Studio
 Studio --> TryOn
 Camera --> HandLandmarker --> TryOn
 Studio --> Bag --> Worker
 Account --> Worker
 Worker --> D1
 Artisan --> Worker
 QR --> Worker
```

- Client-side hue clustering on a 128 × 128 sample weights the central drape. Tap sampling takes the channel medians of a 5 × 5 patch. Lighting and backgrounds affect results.
- The stylist uses three nearest neighbours from 17 hand-labelled looks. A second ranking considers hue, finish, occasion, availability and price. This small model runs in JavaScript. It does not send photos to a generative AI service.
- Hand landmarks orient a 2D canvas overlay. Wrist placement and calibrated hand-width estimates are approximate. A ruler in the same plane and two reference taps are required for scale. Confirm fit with an existing bangle. Camera and photo processing run locally. Model assets load from jsDelivr and Google. Optional dictation can use a browser speech service.
- The Worker uses platform-provided identity headers for sign-in or an opaque browser guest ID. A guest workshop is for demonstrations. Treat browser storage as private. A storefront link shares inventory and allows demo purchases. Revision-checked D1 writes prevent stale updates from overwriting stock. Customer views are filtered by identity. Bags and saved designs remain local.
- Pilot limits include 24 sets per checkout and 800 sets per workshop. Sample inventory, generated imagery, fictional initial maker, unlimited spacers and illustrative pricing. No shipping, refunds or automated verification of artisans. Unverified workshops are labelled.
- Live payments are disabled by default. A merchant needs Razorpay credentials in server environment variables RAZORPAY_KEY_ID and RAZORPAY_KEY_SECRET, and KAANCH_MERCHANT_STUDIO set to the authorised shop ID. Test provider onboarding, settlement, cancellations, fulfilment and return flows before live use. Only signed-in orders for the configured studio can request links. The customer checks payment against the provider on the order page. The automated tests use mock responses. KAANCH_VERIFIED_STUDIO is for an independently checked workshop only.

## Development

Use Node 24+ and run `node --test worker.test.mjs`. The tests use in-memory SQLite and do not require a cloud account. For a local demo run `node local.mjs` and visit http://localhost:8080. Local orders reset on server restart. Hosted ChatGPT sign-in is available only on the deployed origin.

The deployed version runs on ChatGPT Sites with a Cloudflare Worker and D1 binding DB. Apply the migration in drizzle/ before serving worker.mjs. Static files are index.html, style.css, app.js, plus.js, try.js, voice.js, assets/ and the MP4. GitHub is the source mirror. GitHub Pages alone cannot run the API. The presentation folder is public.

## Credits

- [Firozabad ODOP](https://www.odopup.in/en/districts/firozabad) for craft context.
- [MediaPipe Tasks Vision](https://ai.google.dev/edge/mediapipe/solutions/vision/hand_landmarker/web_js) 0.10.22-rc.20250304 and Google Hand Landmarker float16 v1. [Razorpay Payment Links](https://razorpay.com/docs/payments/payment-links/apis/).
- [qrcode-generator](https://github.com/kazuhikoarase/qrcode-generator) by Kazuhiko Arase, MIT. [Manrope](https://fontsource.org/fonts/manrope) and [Cormorant Garamond](https://fontsource.org/fonts/cormorant-garamond) via Fontsource, OFL licences in assets.
- Canvas, SVG, Web Speech, MediaDevices, Clipboard, Web Storage, crypto.randomUUID, D1 and Sites identity. Development with Codex, Antigravity (stock parser), OpenAI image generation, Prettier, Playwright and FFmpeg.

## Cinematic homepage

The six generated references in `photos/` are illustrations. The site serves WebP layers and a vector wordmark from `assets/`. Panna and Gulabi use recoloured glass. The scroll sequence changes viewpoint to show the two borders, two glass groups and stone-set centrepiece. Reduced motion and short windows show a static breakdown. The recorded demo predates the homepage update.
