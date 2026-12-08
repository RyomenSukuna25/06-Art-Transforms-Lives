# Concept 06 — QA report

## Actual browser checks
Chromium was launched through Playwright. Direct `file://` and localhost navigation returned `ERR_BLOCKED_BY_ADMINISTRATOR` in this sandbox. The tests therefore rendered the complete HTML with its exact CSS and JavaScript and embedded local image bytes using data URLs (dynamic asset resolution was adapted for the test harness only). This verified visual layout and behavior but not browser navigation to an extracted ZIP on the user's computer. Static paths were separately checked and all exist.

### Layout and visibility
- Initial normal-motion run: 1920, 1440, 1280, 1024, 768, 390, and 320 px: zero horizontal overflow, zero missing images, zero reported JavaScript page errors. The tool timed out before the last two widths.
- Final reduced-motion run: 430, 360, 1440, 768, and 390 px: zero horizontal overflow, zero missing images, zero reported JavaScript page errors; 11 homepage sections present.
- The desktop, tablet and mobile full-page captures were visually inspected before final contrast and gallery-spacing adjustments. Final screenshots are bundled in `QA/`.
- No-JavaScript and reduced-motion tests on 390 px: intro hidden, h1 and footer visible. Reduced-motion test uses simulated media preference.

### Actual motion and interaction tests
At 1440 px, CSS camera transform changed between sampled times, scroll depth property changed after scrolling, and captured canvas bytes differed between timed samples for Earth, ribbons and water. The intro was captured while playing. At 1440, 768 and 390 px, carousel advanced, gallery opened, artwork expanded, keyboard arrow navigation selected the next artwork, Escape closed the dialog, and the timeline changed. Mobile menu opened and closed at 768 and 390 px. No full real-device FPS benchmark or screen-reader audit performed.

### Known limitations
- The original standalone founder photograph and separate 4K logo were not accessible as raw files. An unchanged supplied seal and its isolated portrait are included. The generated hero is 1536 × 1024, below the preferred 1920 px width, and is a likeness-based artistic interpretation rather than a verified original photograph.
- Supporting illustrations are original scalable vectors rather than photographic art/community scenes; the concept is therefore visually adapted from, not pixel-identical to, the reference.
- The site is a homepage concept; payment, videos, confirmed events, social profiles, translated pages, and CMS are not operational.
- Globe uses a CPU Canvas projection and simulated lights, not a physically realistic WebGL Earth. Water uses animated SVG flower and canvas reflection light/ripples.
- No native Framer assets or code were copied. Framer-inspired motion techniques are custom code.
