# Changelog

All notable changes to this project will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.0.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [Unreleased] (todo)
- multi account support
- multiple pixel ordering strategies
- auto buy locked colors
- auto buy upgrades
- farm mode
- visual debugging overlay

## [0.4.5] - 2026-12-08
### Added
- **Event Canvas Support:** Added a target canvas selector (`World` / `Event`) with configurable `Event ID` (default `1`, e.g., Christmas event) and full EN/ZH/FR localization. Event placements route to `/PlacePixelsEvent` with the event payload, while event progress checks sync and read from the isolated `eventLayers` tile cache.
- **Per-Canvas Energy Isolation:** Read current energy and max energy directly from `userData` (World) or `userData.eventEnergy` (Event) via `computeEnergyState`, so bot energy tracking is unaffected by switching tabs in the game UI, and deduct placed batches immediately via `spendLocalEnergy`.
- **Direct Backend Tile Sync (`/GetPixelsCached`):** Ported and optimized upstream server tile fetching for the World canvas (WebP full tiles + per-tile delta timestamps stored as compact `Uint8ClampedArray` buffers) to remove the viewport-centering limitation, with automatic fallback to `synchronize("full")` + `tileImageCache`.

### Fixed
- **Hardened `tryRelog()`:** Guarded `usw.tryAutoLogin()` and `GOOGLE_CLIENT_ID` checks so missing/throwing auto-login still falls through to Google Sign-In, and ensured failed `/auth/google` responses resolve cleanly instead of hanging.
- **Safer `ignoreColors()` & Error Logging:** Handled `undefined`/`null` inputs in `ghostBot.ignoreColors()` and safely logged non-Error exceptions in `withErrorHandling()`.
- **Canvas Clearing on Tile Reads:** Cleared the offscreen canvas before drawing tile bitmaps in `getTileData()` to avoid stale pixel bleed-through on transparent event tiles.

## [0.4.4] - 2026-12-08
### Added
- **Multi-Language Localization (i18n):** Added full French localization alongside centralized English and Chinese presentation strings for the GUI, tooltips, notifications, logs, and live statistics (PR #5).
- **Language Selector:** Added a persistent language selector (`ghostBotLanguage_v1`) with automatic browser-language detection and locale-aware number formatting, while preserving `ghostBotConfig_v2`.
- **French Script Metadata:** Added `@description:fr` to the userscript metadata block and updated `README.md` to document the language selector.

### Fixed
- **Dynamic Version Display:** Granted `GM_info` and read the panel header and startup log version directly from `@version` metadata instead of displaying a hardcoded version label.

## [0.4.3] - 2026-03-29
### Changed
- **Chunked Pixel Batching:** Split large pixel placement requests into batches of up to 5,000 pixels (`MAX_BATCH_SIZE`) with a 500ms delay between batches to avoid request bursts, stopping remaining batches on API backoff.
- **Max Energy Detection:** Removed the artificial 200-energy cap so the bot directly uses the detected in-game maximum energy limit (falling back to 200 only when undetected).
- **Launcher Initialization:** Waited for core game globals (`maxEnergy` and `Colors`) to become available before injecting the launcher button and panel, with a graceful fallback if `#controls-left` is present after timeout.

## [0.4.2] - 2025-11-22
### Added
- **Advanced GUI Settings:** Added checkboxes for "Place Free Colors", "Place Transparent", and "Audio Alerts" directly in the panel.
- **ETA Display:** Added an Estimated Time of Arrival display to the stats panel, calculating time remaining based on placement speed.
- **API Backoff:** Implemented smart handling for 429 (Rate Limit) errors and non-401 failures to prevent API spamming.
- **Refresh Max Energy:** Added a button to manually re-sync the maximum energy limit from the game.
- **Launcher Timeout:** Added a safety timeout to the UI injection loop to prevent memory leaks if the game UI fails to load.

### Changed
- **Architecture Decoupling:** Completely separated the Bot's runtime logic from the GUI. The bot can now continue running safely even if the UI fails to initialize or encounters errors.
- **Network Logic:** Flattened the `sendPixels` function. Replaced recursive retries with a cleaner iterative loop to prevent stack overflows and improve readability.
- **Performance:** Throttled the "pixels to place" calculation in the waiting loop (now runs every 5 seconds instead of every second) to reduce CPU usage during idle times.
- **UX Improvements:** 
    - Prevented text selection when dragging the panel.
    - Unified the logic for slider and text input threshold settings.
- **Config Safety:** Wrapped `localStorage` operations in try/catch blocks to prevent crashes in private browsing modes.

### Fixed
- Fixed a critical bug where the bot would stop running if the GUI was not present.
- Fixed potential infinite loops in network retry logic.
- Restored missing error logs for `Colors` and `tileImageCache` dependencies.

## [0.4.1] - 2025-11-21
### Added
- **Minimize Functionality:** Added a minimize button (`_`) to the GUI, allowing the panel to collapse into a compact header to avoid blocking the canvas.
- **Boundary Protection:** The GUI panel is now strictly constrained within the browser viewport, preventing it from being dragged off-screen or lost during window resizing.

### Changed
- **Polling Logic:** Simplified the energy waiting logic to a robust, fixed-interval check, removing unnecessary complexity.
- **Code Cleanup:** Inlined UI helper functions to reduce abstraction and streamline the script structure as per code review suggestions.

### Fixed
- **Energy Safety:** Fixed potential issues where undefined energy values could cause the bot to stall (implemented safe integer fallback).
- **UI Flickering:** Removed over-aggressive progress caching to ensure the progress bar always reflects real-time state.

## [0.4.0] - 2025-11-21
### Added
- **Graphical User Interface (GUI):** A draggable, comprehensive control panel to manage the bot without console commands.
- **Dual Operation Modes:**
    - `Build Mode`: Standard mode to fill in the ghost image.
    - `Maintain Mode`: Infinite loop mode to watch for griefing and repair artwork instantly.
- **Visual Statistics:** Real-time progress bars, pixel counts, and repair counters displayed in the panel.
- **Background Execution:** Optimized loop logic to ensure the bot continues running reliably in background tabs without throttling.
- **Non-blocking Notifications:** Replaced intrusive browser alerts with smooth toast notifications for completion events.

### Changed
- **Smart Energy Management:** Completely rewrote the waiting logic. The bot now calculates exact wait times and acts immediately when energy is sufficient (0s delay), greatly improving efficiency.
- **Code Architecture:** Refactored the entire GUI construction to use static templates and event delegation, improving performance and maintainability.
- **Security:** Removed unsafe string interpolation in DOM generation to prevent potential XSS vulnerabilities.
- **Robustness:** Added guards to prevent duplicate GUI initialization and handle bot stop states more gracefully.

## [0.3.2] - 2025-10-23
### Added
- error handling
### Changed
- `ignoredColors` is now a `Set`
### Fixed
- fix the bot not starting when `ignoredColors` was undefined

## [0.3.1] - 2025-10-23
### Added
- Ability to not place specified colors thourgh `ghostBot.ignoreColors()`
### Changed
- if there are less pixels left to place than the mex energy, don't wait until energy is filled but until there's just enough for next batch

## [0.3.0] - 2025-10-23
### Changed
- the settings are now accessible
- the functions and settings are now in an object named `ghostBot`
### Added
- Ability to not place free colors (`ghostBot.placeFreeColors`)
- `ghostBot.reload()` : reloads ghost data

## [0.2.1] - 2025-10-22
### Changed
- stop the bot if logged out and relog fails
- don't wait for next full recharge to stop the bot when all pixels are placed

## [0.2.0] - 2025-10-22
### Changed
- don't "fetch" the whole ghostimage each time we place pixels
### Added
- Automatic relogging

## [0.1.0] - 2025-10-06
### Added
- paint color by color (least frequent first)
- log function
### Changed
- make `stopGhostBot()` actually stop the bot lol
- refactor Color Utils to use a class

## [0.0.1] - 2025-10-04
- make this a userscript

## [0.0.0] - 2025-10-03
- initial release
