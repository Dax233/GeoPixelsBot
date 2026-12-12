# GhostPixel Bot (Dax233's Fork) 👻

A powerful, GUI-enhanced bot for automatic ghost placement on [geopixels.net](https://geopixels.net).

> **Note:** This is a heavily modified fork of the [original bot by nymtuta](https://github.com/nymtuta/GeoPixelsBot). This version focuses on ease of use, automation, and maintenance capabilities.

## ✨ Key Features

Unlike the original script, this fork provides a full graphical interface and advanced logic:

- **🖥️ Graphical User Interface (GUI):** No more typing commands in the console! Control everything from a sleek, draggable panel directly on the screen.
- **🔨 Build Mode:** Automatically places pixels to complete your ghost image. Stops and sends a notification when the artwork is finished.
- **🛡️ Maintain Mode:** After building, switch to this mode. It monitors your artwork indefinitely and instantly repairs any pixels that get griefed or covered.
- **🎨 Pixel Ordering & Visual Color Filter:** Choose between Smart Co-op (2-ring outline + center cross for large blocks → fine details → contiguous BFS fill), Rarest Color First, Outline First, Top-to-Bottom, or Random placement strategies, and visually toggle ignored colors directly from the loaded ghost image palette.
- **🎄 Event Canvas Support:** Switch between the World canvas and Event canvases (e.g., Christmas Event) with isolated per-canvas energy tracking.
- **🌐 Multi-Language UI:** Supports Français, English, and 中文 with automatic browser locale detection.
- **⚙️ Advanced Controls:** Toggle "Place Free Colors", "Transparent Pixels", and "Audio Alerts" directly from the UI.
- **⚡ Smart Energy Management:** Configurable energy threshold. The bot waits efficiently and acts immediately when energy is ready. Includes API rate-limit protection.
- **🌙 Background Running:** Optimized to run in background tabs without throttling, perfect for AFK farming.
- **📊 Real-time Stats:** Visual progress bars, pixel counts, ETA (Estimated Time of Arrival), and repair statistics.

## ✅ Project Status

### Completed Features
- [x] **GUI Panel:** Complete control panel with status indicators and draggable window.
- [x] **Dual Modes:** Implemented `Build` and `Maintain` logic.
- [x] **Advanced Settings:** Toggle Free Colors, Transparent Pixels, and Audio Alerts via GUI.
- [x] **Energy Optimization:** Smart waiting logic with throttling and API backoff mechanisms.
- [x] **Non-blocking Notifications:** Replaced annoying alerts with smooth toast notifications.
- [x] **Background Execution:** Works even when the tab is not active.
- [x] **Viewport Independence (World Canvas):** Direct `/GetPixelsCached` tile sync removes the camera-centering limitation on the World canvas.
- [x] **Event Canvas & Isolated Energy:** Switch between World and Event canvases with independent energy tracking.
- [x] **Pixel Ordering Strategies:** Support for Smart Co-op (default), Rarest Color First, Outline First, Top-to-Bottom, and Random placement orders.
- [x] **Visual Ignored Colors Palette:** Scan colors from the loaded ghost image and toggle ignored colors directly in the GUI (persisted across reloads).
- [x] **Multi-Language Localization:** Full Français / English / 中文 UI support.

### 🗺️ Roadmap (Planned)
We are actively working on the following features. Feel free to contribute!

- [ ] **Event Canvas Viewport Independence:** Support direct backend tile fetching for Event canvases without requiring camera centering.
- [ ] **Nearest-Neighbor Ordering:** Add a spatial nearest-neighbor placement strategy for continuous region filling.

## 📥 Installation

1. **Install a UserScript Manager:**
   - [Violentmonkey](https://violentmonkey.github.io/) (Recommended)
   - [Tampermonkey](https://www.tampermonkey.net/)

2. **Install the Script:**
   - [**Click Here to Install**](https://github.com/Dax233/GeoPixelsBot/raw/refs/heads/main/ghostBot.user.js)

## 🎮 Usage

Once installed, refresh the GeoPixels game page. You will see the **GhostPixel Bot Panel** on the right side of the screen.

### The Control Panel

The panel is organized into three compact tabs (**Control**, **Colors**, **Settings**) with the status indicator and **Start / Stop** buttons always visible:

1. **Load your Ghost:** Make sure your Ghost image is loaded in the game as usual.
2. **Control Tab:**
   * **Mode:** `🔨 Build Mode` (fills missing pixels and stops on completion) or `🛡️ Maintain Mode` (continuously monitors and repairs griefed pixels).
   * **Target Canvas:** Switch between `🌍 World Canvas` and `🎄 Event Canvas` (with configurable `Event ID`), each using isolated energy tracking.
   * **Energy Threshold:** Set how much energy to accumulate before placing a batch (Default: 10).
   * **Live Stats:** Progress bar, ETA, pixel completion count, and repair count.
3. **Colors Tab:**
   * Toggle **Place Free Colors** and **Place Transparent Pixels**.
   * **Ignored Colors Palette:** Click 🔄 to scan colors from the loaded ghost image, click any swatch to ignore/restore it, or click ✕ to clear all.
4. **Settings Tab:**
   * **Language:** Switch between `Français`, `English`, and `中文`.
   * **Pixel Order:** Choose `🧠 Smart Co-op` (default — marks large blocks with a 2-ring outline & center cross, paints fine details next, then fills large interiors contiguously), `🎨 Rarest Color First`, `✏️ Outline First`, `⬇️ Top to Bottom`, or `🎲 Random`.
   * **Audio Alerts:** Play a sound when the build is complete.

> **Tip:** You can leave the tab in the background. The bot handles visibility states and will continue working.

### Advanced / Legacy Console Commands

While the GUI covers most needs, the internal API is still accessible via the browser console (`F12`) if you need granular control:

- `ghostBot.ignoreColors(['#hex1', '#hex2'])` : Add colors to the ignore list.
- `ghostBot.config` : View current configuration object.

## ⚙️ Configuration

All settings are persisted in `localStorage` (`ghostBotConfig_v2`, with language stored separately in `ghostBotLanguage_v1`):

- **Target Canvas & Event ID:** Choose between World and Event canvases.
- **Pixel Order Strategy:** `smart` (default), `colorFreq`, `outline`, `topToBottom`, or `random`.
- **Place Free Colors / Place Transparent Pixels / Ignored Colors:** Visual toggles and color swatch filter in the **Colors** tab.
- **Audio Alert:** Play a sound when build is complete.

## 🤝 Contributing

Feel free to open issues or submit pull requests if you find bugs or have ideas for new features.

## 📜 License

This project is licensed under the GNU General Public License v3.0 - see the [LICENSE](LICENSE) file for details.

---
*Original work by nymtuta. Enhanced with ❤️ by Dax233.*

The language selector supports Français / English / 中文.
