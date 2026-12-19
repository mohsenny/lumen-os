# 06. Shell, compositor and desktop

Status: **Draft**

## The idea

The screen has no windows in the usual sense. It has:

- the **Canvas**, with the desktop picture and the previews of activities;
- the **Presence** at the bottom edge;
- the **activity bar**, a row of living marks;
- the **status corner**: time, connection, battery, and the microphone and camera indicators;
- **quick controls**, one gesture away from the status corner: volume, brightness, listening mode, gaze on or off, do not disturb;
- the **System view**, which shows what the machine is doing: activities, resources, AI usage ([chapter 11](11-resources-and-scheduling.md));
- the **shelf**, where finished results land until you look at them (the rendered image, the confirmed booking, the exported document);
- the **Apps sheet**, a grid of installed apps for when you want to open one and use it yourself;
- **timely cards**: short cards that appear when something is relevant now ("the parcel arrives before noon"), dismissable, never stacked into a feed;
- **request cards** and the **physical yes** ([chapter 09](09-vault-identity-physical-yes.md));
- the **lock screen**, with sign-in by face, fingerprint or passkey.

At rest the screen shows only the desktop picture and the Presence. Everything else appears when it has a reason to.

The prototype in `prototype/` shows a first version of most of these. Where the prototype and this chapter disagree on look, the prototype is the current reference; where they disagree on behaviour, open an issue.

## How it differs from today's operating systems

- A traditional desktop shell is a window manager plus a launcher, a taskbar and a notification area. Its unit is the window.
- Lumen's compositor knows about previews, hidden displays, takeover and trusted surfaces. Its unit is the activity.
- Notifications become requests (when you must act), timely cards (when something is relevant now) or a mark in the activity bar (when something finished). There is no notification history feed by default.
- The taskbar becomes the activity bar, which shows state through motion instead of a list of titles.

## Implementation on Linux

### Compositor options

| Option | Language | What it is | Trade-off for Lumen |
|---|---|---|---|
| **[wlroots](https://gitlab.freedesktop.org/wlroots/wlroots)** | C | A modular library for building Wayland compositors; used by [Sway](https://github.com/swaywm/sway) and many others | Mature, widely used, many protocols implemented. C means manual memory safety. |
| **Smithay** | Rust | A library of building blocks for Wayland compositors; [used by COSMIC and niri](https://github.com/Smithay/smithay) | Memory safety, active community. More assembly required than wlroots. |
| **Mir** | C++ | Canonical's compositor library; also used for kiosk products | Stable, kiosk-friendly. Smaller community for custom shells (assumption). |
| **Weston** | C | The reference compositor, with a kiosk shell | Good for experiments, less suited as a long-term base for a custom shell (assumption). |
| **KWin or Mutter** | C++ / C | The compositors of KDE Plasma and GNOME | Full-featured, but tightly bound to their desktops. Bending them to a preview model is likely harder than starting fresh. |
| **cage** | C (wlroots) | A kiosk compositor that shows one app full screen | Fastest path to "boots into Lumen" for milestone 1. Not a long-term base. |

Proposal:

- **Milestone 1**: cage plus the shell as a full-screen web app. Boots straight into Lumen in days, not months.
- **From milestone 2**: our own compositor, `lumen-compositor`, on wlroots or Smithay. The choice deserves an RFC. Arguments for Smithay: Rust, and the trusted-surface code is security-critical. Arguments for wlroots: more examples, more protocols ready, faster start.

### Shell UI technology

| Option | Notes |
|---|---|
| **Web UI** (React, like the prototype) in WPE WebKit, Chromium or CEF | Reuses the prototype directly. Designers can contribute. Costs memory and adds a large codebase to the shell. |
| **Qt Quick (QML)** | GPU-accelerated, mature, used by KDE Plasma. Layer shell support exists. |
| **GTK4** | Mature. Layer shell through a helper library. |
| **Slint**, **iced**, **Flutter** | Newer options. iced is the base of [COSMIC's toolkit](https://github.com/pop-os/libcosmic); Flutter has a Linux embedder. |
| **Drawn by the compositor** | Best integration and lowest latency, most work. |

Proposal: the shell starts as a web UI (reuse the prototype), running as a privileged client of the compositor. **Trusted surfaces are never drawn by the web shell.** Request cards, the physical yes, the microphone and camera indicators and the lock screen are drawn by the compositor itself from structured data. This keeps the web engine out of the trusted path, so a bug in the shell cannot fake a confirmation. Native shell UI can replace the web UI piece by piece later.

### Wayland protocols

Standard and widely implemented protocols we expect to use:

- `xdg-shell` for normal app surfaces.
- `wlr-layer-shell` for the Presence, the activity bar and the status corner (anchored, always on top layers).
- `ext-session-lock-v1` for the lock screen.
- `ext-image-copy-capture-v1` (or the older `wlr-screencopy`) and DMA-BUF import for previews of hidden displays.
- Virtual pointer and virtual keyboard protocols, or libei, inside nested compositors for rung 4 engines.
- `xdg-desktop-portal` with a Lumen backend, so standard apps asking for files, screenshots or screen sharing get a Lumen request instead of a generic dialog.

Lumen-specific protocols, private to Lumen's own processes:

- `lumen_preview`: the orchestrator tells the compositor which surface or region belongs to which activity, its focus state and its thumbnail rate.
- `lumen_takeover`: the compositor reports takeover and hand-back events.
- `lumen_trusted`: the orchestrator asks the compositor to show a request or physical yes from structured data and receives the answer.

### Layers on screen, top to bottom

```
trusted layer     request cards, physical yes, privacy indicators   (compositor only)
overlay           Presence, captions, gaze marker
shell             activity bar, status corner, quick controls, timely cards, shelf
canvas            focused preview, thumbnails, controls on demand
media             full-screen video and calls (when active, above canvas)
background        desktop picture
```

Nothing a client draws can cover the trusted layer. While a request with a physical yes is visible, the compositor dims everything else and accepts the yes only from real hardware input (see [chapter 09](09-vault-identity-physical-yes.md)).

### Input and takeover

- libinput delivers all input to the compositor first.
- Pointer motion, touch or key presses over a preview trigger takeover for that activity before the event reaches the engine ([chapter 01](01-principles-and-interaction-model.md)).
- Typing anywhere that is not a text field goes to the Presence.
- Global shortcuts: hold to talk, stop everything, show the System view, lock.

### Parts of the desktop, implementation notes

- **Status corner**: battery from UPower, network from NetworkManager, time from the system clock, all over D-Bus. Microphone and camera indicators come from `lumen-presence` and PipeWire stream state and are drawn by the compositor.
- **Quick controls**: volume through PipeWire, brightness through the backlight interface, listening mode and gaze through Lumen settings.
- **System view**: reads per-activity usage from cgroups and the orchestrator ([chapter 11](11-resources-and-scheduling.md)).
- **Shelf**: a view of Memory objects marked "result, not yet seen".
- **Apps sheet**: lists installed apps from desktop entry files (the freedesktop standard), plus Lumen's own engines. Opening an app from here creates an "app you use yourself" ([chapter 04](04-activities-and-previews.md)).
- **Timely cards**: produced by the orchestrator from calendar, deliveries, activities and Memory, with strict limits: at most one visible, expire on their own, never for advertising.

### Accessibility

Screen reader support on Wayland is still maturing on Linux in general (assumption based on public discussion; check the current state of AT-SPI and Orca on Wayland). Lumen must work with a screen reader from the start: every mark, card and preview needs a label, and every voice action has a keyboard path.

## Open questions

- wlroots or Smithay for `lumen-compositor`?
- Is a web shell fast enough on the step 3 VM, and is the memory cost acceptable?
- How do multiple monitors work in a preview-based Canvas?
- How does the Apps sheet coexist with the principle "effects, not tools" without becoming a traditional launcher?
- What are the exact rules for timely cards so they never feel like notifications or advertising?

## How to contribute to this chapter

- **Spike, milestone 1**: a VM image that boots into cage running the prototype full screen. Document every step.
- **RFC**: wlroots or Smithay, with a small proof that shows one hidden display as a cropped preview.
- **Design**: the System view, the shelf and timely cards in the prototype.
- **Accessibility**: review the prototype with a screen reader and file issues.
