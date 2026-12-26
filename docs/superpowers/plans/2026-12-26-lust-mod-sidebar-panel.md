# LUST MOD Sidebar Panel Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:executing-plans. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Replace current Valkrie panel UI with the requested LUST MOD sidebar panel, retain resource edits, and replace the currently displayed splash artwork at its existing asset path.

**Architecture:** Keep one RPG Maker MV DOM plugin in `Valkrie.js`. Add sidebar navigation, validated local settings, resource controls, social links, and pointer-based drag/resize in that plugin. Replace the existing `iiomeko.png` asset rather than adding another splash scene.

**Tech Stack:** RPG Maker MV JavaScript, DOM/CSS, browser local storage, PNG assets.

**Spec:** `docs/superpowers/specs/2026-12-26-lust-mod-sidebar-panel-design.md`

## Global Constraints

- Keep variable mapping: Uang 1, Stamina 3, Poin Kehidupan 7.
- Reject non-positive, fractional, unsafe, non-finite, or overflowing resource values.
- Store only validated settings; fall back to defaults if storage is unavailable or invalid.
- Keep layout wrappers free of transform, filter, `will-change`, perspective, and containment.
- Do not make visible content depend on animation.
- Keep unknown online account details out of the panel.
- No new external UI dependency.

## Review Focus

- Input `99999` stamina must apply when the current value permits it; unsafe integer and overflow must not change game state. Verify in resource control checks.
- Corrupt or unavailable local storage must load defaults without breaking panel open. Verify in settings checks.
- User color, scale, or transparency values outside supported ranges must be rejected or clamped. Verify at settings load and control changes.
- Repeated pointer/touch/click signals must not apply resource changes more than once. Verify event de-duplication.
- Narrow viewport and drag/resize must not push close, tabs, or resize handle beyond the visible game area. Verify geometry bounds with viewport cases.

---

### Task 1: Restore the existing splash path and asset

**Files:**
- Modify: `assets/public/js/plugins.js`
- Replace: `assets/public/img/system/iiomeko.png`
- Remove: `assets/public/img/system/ValkrieSplash.png` (created by the prior change)

**Interfaces:**
- Consumes: the user's first supplied LUST GAME MOD image.
- Produces: the same `iiomeko` system-image path, 1600×1000, with the supplied artwork fully visible.

- [ ] Restore `MadeWithMv` to its original disabled settings so it does not add a second splash.
- [ ] Fit the supplied image on a 1600×1000 black canvas and replace `iiomeko.png`.
- [ ] Check image format, dimensions, visual fit, and `git diff --check`.

### Task 2: Build the sidebar shell and four pages

**Files:**
- Create: `assets/public/img/system/LustModLogo.png`
- Modify: `assets/public/js/plugins/Valkrie.js`

**Interfaces:**
- Consumes: existing `Scene_Map` lifecycle hooks and launcher behavior.
- Produces: one sidebar shell with `Beranda`, `Main`, `Pengaturan`, and `Tentang` pages; shared translations and player-profile reader.

- [ ] Crop the user's supplied LUST GAME MOD wordmark into a panel logo asset with a text fallback.
- [ ] Add top bar, left sidebar, bottom player card, content region, and four navigation entries.
- [ ] Render local party leader name when available; use neutral local profile fallback.
- [ ] Add version/status, WhatsApp, TikTok, and website-development details from the spec.
- [ ] Add About content: LUST MOD, Lust, v1.0.0.
- [ ] Check each tab and responsive content structure in the V8 DOM harness.

### Task 3: Preserve and integrate resource controls

**Files:**
- Modify: `assets/public/js/plugins/Valkrie.js`

**Interfaces:**
- Consumes: existing safe integer validation and variable mapping.
- Produces: three independent input/Apply cards for IDs 1, 3, and 7 with translated status feedback.

- [ ] Keep one Apply button per resource and no global Apply or toggle.
- [ ] Verify default values, `99999` stamina, invalid values, overflow, and pointer/touch/click de-duplication in V8.

### Task 4: Add persistent settings and language

**Files:**
- Modify: `assets/public/js/plugins/Valkrie.js`

**Interfaces:**
- Produces: validated settings state stored under `lustmod.panel.settings.v1`.

- [ ] Add accent color, UI scale, menu transparency, custom UI color, Save Settings, Reset to Default, and language selection.
- [ ] Use defaults `#F44CA0`, `1.0`, and `0.92`; support Indonesian and English labels.
- [ ] Persist validated settings across close/open and reload; recover from malformed or unavailable storage.
- [ ] Verify values, translations, save, reset, and fallback paths in V8.

### Task 5: Add drag, resize, and launcher coverage

**Files:**
- Modify: `assets/public/js/plugins/Valkrie.js`

**Interfaces:**
- Produces: title-bar drag, bottom-right ↘ resize handle, and red V launcher over the three-line icon.

- [ ] Drag only from the title bar, excluding action buttons; clamp panel to viewport.
- [ ] Add pointer/touch resize with minimum dimensions and viewport clamping.
- [ ] Position the V square over the screenshot's three-line icon and confirm old icon is fully covered by its opaque red background.
- [ ] Check small and large viewport geometry, message/menu/battle visibility, and absence of forbidden wrapper CSS.

### Task 6: Verify, commit, and push

**Files:**
- Verify: `assets/public/js/plugins.js`, `assets/public/js/plugins/Valkrie.js`, and `assets/public/img/system/iiomeko.png`

- [ ] Compile plugin source in V8 and run isolated DOM, storage, input-safety, and viewport checks.
- [ ] Run `git diff --check` and inspect staged diff.
- [ ] Commit and push to `main` under existing user authorization.
- [ ] Report build/tool limits and state that in-game placement remains unverified unless the game is run.
