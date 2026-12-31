# Verification

Use Node 24, which can execute the TypeScript modules in the Node tests. Install with `npm ci`. Run `npm test`, `npm run lint`, `npm run build` and `npm audit`.

After a build run `npx playwright install chromium` and `npm run test:ui`. Alternatively set CHROMIUM_PATH to an installed Chromium executable. The test serves dist on an ephemeral loopback port under /demo/, checks the actual interface at 1440×900 and 390×844 and fails on page exceptions or unexpected network requests. Set CAPTURE=1 to refresh the documentation screenshots. Both viewport runs use reduced motion for deterministic camera transitions. Set FULL_REPLAY=1 for an additional real-time run with animation, a pause at the Scout reply, and automatic completion. Combine with CAPTURE=1 to refresh the handoff screenshot.

For manual review, test keyboard traversal, zoom and recenter, replay and reset mid-run, attach a small test image, inspect its export and try a phone in landscape. Recheck current browser versions and physical devices before release.

When adding episodes, keep each wide row and lane unique. Reference only earlier IDs. Update any downstream scripted text, read fixtures and tests together.
