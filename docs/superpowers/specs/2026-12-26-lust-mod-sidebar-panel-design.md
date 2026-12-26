# LUST MOD Sidebar Panel Design

## Intent

Replace the current Valkrie panel layout with the LUST MOD Liquid Glass panel shown by the user, while preserving the verified game-variable integration. The supplied Mugiwara HUB screenshot is a layout reference; the requested feature list comes from the user's text.

## Goals

- Use a pink Liquid Glass theme with a left sidebar, top title bar, scrollable content area, and player profile at the bottom of the sidebar.
- Provide Beranda, Main, Pengaturan, and Tentang sections.
- Show the local RPG Maker player name when available. The inspected project does not establish an online login/account service, so the panel must not invent account age, premium, or network status.
- Keep separate Apply actions for Uang (variable 1), Stamina (variable 3), and Poin Kehidupan (variable 7), including safe integer and overflow checks.
- Show version v1.0.0, mod status, WhatsApp channel, TikTok @zyronex07, and the website development status supplied by the user.
- Provide Accent Color, UI Scale, Menu Transparency, Custom UI Color, Save Settings, Reset to Default, and Indonesian/English language selection. Persist validated settings in local storage across panel close/open and game reload.
- Keep the panel draggable, resizable from a bottom-right ↘ handle, and equipped with minimize and close controls.
- Place the red V launcher over the three-line control shown in the user's game screenshot.
- Replace the existing `iiomeko.png` splash image with the user's supplied LUST artwork at the same path, rather than adding a second splash screen.

## Non-goals

- Add online login, account lookup, premium checks, or any network service.
- Change game behavior beyond the existing three resource additions.
- Add external UI libraries or a second overlapping plugin.

## Constraints and observed facts

- The active UI is `assets/public/js/plugins/Valkrie.js`, a DOM overlay loaded as an RPG Maker MV plugin.
- The existing variable mapping is present in that plugin and will be retained.
- `Panel-Mod-Lust` contains a textual LUST MOD brand but no separate logo asset. The user's supplied splash artwork contains a LUST GAME MOD wordmark and can be cropped for the panel brand mark; it must not be presented as a separate supplied logo file.
- The screenshot of the currently displayed splash matches `assets/public/img/system/iiomeko.png`. `assets/public/js/plugins/splash.js` names `iiomeko` as its system image, though the current `plugins.js` marks that plugin disabled. Replacing the existing asset is the smallest change that preserves the game's current image path; actual runtime ownership remains unverified.
- RPG Maker player data is local. The panel can read the current party leader's name when available and otherwise show a neutral local profile label.
- The root `AGENTS.md` requires visible content without animation dependencies and forbids transforms, filters, `will-change`, perspective, and containment on page/layout wrappers. The overlay will use fixed positioning without those wrapper properties.
- The actual game has not been run in this environment. Launcher alignment and WebView behavior require in-game verification.

## Approaches considered

1. **Replace the existing plugin UI in place (chosen).** Keeps the existing plugin entry, variable callbacks, scene visibility rules, and single launcher. It is the least disruptive way to add the requested panel structure and controls.
2. **Load a separate HTML/iframe panel.** Offers isolated markup but adds a second runtime surface, complicates game callbacks and local storage, and risks duplicate launcher behavior.

## Design

The launcher remains a fixed red square with a white V, positioned to cover all three lines in the supplied gameplay screenshot. Opening it shows a 4-section desktop-like layout: a narrow left sidebar with navigation and a bottom player card, plus a larger right content region. The top bar shows the brand, version, and minimize/close buttons. The layout collapses to a compact sidebar on narrow viewports while keeping controls reachable and content scrollable.

Beranda contains local player identity, version/status, WhatsApp and TikTok links, and the website development note. Main contains the three numeric resource cards, each with its own Apply button. Pengaturan exposes the seven requested settings. Changes apply immediately where visual and are saved by Save Settings; Reset to Default restores documented defaults. Indonesian and English translate panel-owned labels and status messages. Tentang shows LUST MOD, developer Lust, and v1.0.0.

Settings use a versioned local-storage key and are validated when loaded. Invalid or unavailable storage falls back to defaults. Dragging starts only from the title bar, and resizing uses a dedicated bottom-right handle. Pointer and touch input are deduplicated. Closing the panel keeps settings; minimizing preserves the panel state.

## Calls left to the builder

- Use pink `#F44CA0` as the default accent, scale `1.0`, and transparency `0.92`.
- Clamp scale and transparency to safe ranges and keep a minimum panel size that preserves the controls.
- Use the supplied LUST splash wordmark as a cropped visual brand mark; keep a text fallback if image loading fails.
