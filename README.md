# Offline Ops Toolkit landing

A standalone product overview for five completed components:

1. CSV Preflight Pro
2. MarketPack Pro
3. DetailCut Pro
4. Release Proof Kit
5. ScopeSeal Pro

The purchase flow is intentionally unavailable. The page states that clearly and contains no
waitlist, email field, contact form, or other data-collection fallback.

## Open the page

Open `index.html` directly in a browser. There is no build step and no server is required.

The page uses HTML and a relative CSS file only. It contains no JavaScript, form controls, upload
surface, browser-storage code, analytics, tracking asset, external font, or third-party runtime
resource.

Those boundaries describe this landing page only. The five product packages are not included here,
and their behavior must be evaluated from their own documentation and code. If this page is hosted
later, host-level behavior such as ordinary access logs remains outside this project.

## Verify

Requires Node.js 20 or newer. There are no package dependencies.

```sh
npm test
node --test
npm run scan:privacy
```

The tests verify the exact five-product inventory, unavailable-checkout copy, absence of collection
controls, and the stated page boundary. The privacy scan checks the deployable HTML and CSS for
scripts, storage and request APIs, analytics hooks, external resources, non-section links, and
price-like copy.
