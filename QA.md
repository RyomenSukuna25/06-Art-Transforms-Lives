# Signature Edition — QA, 8 December 2026

Test environment: headless Chromium using Playwright. The exact self-contained offline HTML was loaded with `page.set_content`; browser policy blocked direct `file://` navigation. Physical phones and other browser engines were not tested. No claim of direct file navigation testing is made.

## Verified
- At 984×470, 1440×900, 390×844 and 320×568, both scenes held a constant measured top coordinate through all three states, released after 100% scroll progress and reversed correctly. Manual chapter and gallery arrow controls synced native scroll position; artwork dialog opened and Escape dismissed it.
- Final checks at 360×640, 430×932, 768×900, 1024×600, 1280×720 and 1920×1080 found both pinned scenes available and no horizontal overflow, broken loaded images or JavaScript page errors. Earlier pin sampling also verified 768×900, 1024×600 and 1920×1080.
- The reflection canvas contained 21,200 nontransparent pixels at the sampled desktop archive state; the original lotus reflection canvas changed between two frames.
- New philosophy path reached all three touchpoints; portrait/copy remained unobstructed. Mobile menu opened. Motion pause and reduced-motion disabled pinning; no-JS preview retained 13 main sections and hid the intro.
- Screenshots of final journey, archive, philosophy, invitation and lotus are in QA/. These are viewport captures, not artificial mockups. The earlier `signature-pin-tests.json` records pin geometry before the final optical effects; final interaction and visual tests reflect final HTML.

## Intentional fallbacks
For very short viewports that cannot contain the scene (less than 300px available or content exceeds the compact layout), normal scrolling is retained. No wheel/touch event is trapped. The path and ornament are conceptual design elements. Original portrait/archive, content verification and donation functionality remain subject to foundation approval; see SOURCES.md and ASSETS.md.

## Opening Film revision
The recorded `QA/opening-film-tests.json` verifies the intro at 1440×900, 390×844, 984×470 and 320×568, including changing image opacity and transform, unlocked scrolling after handoff, no page errors, replay, Escape, skip, repeated loading, reduced-motion and no-JavaScript fallback. These are recorded tests from the opening revision; no new browser run was made during packaging.
