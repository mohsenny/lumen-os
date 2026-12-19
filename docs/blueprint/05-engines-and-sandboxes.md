# 05. Engines and sandboxes

Status: **Draft**. This is the most important technical chapter and the hardest one.

## The idea

The apps you know keep doing the real work, but they run without their interface. We call an app in this role an **engine**. The AI drives the engine through the best interface the engine offers. The person sees the effect as a preview. Any engine can be shown in full on request ("show me Blender itself") as an escape hatch.

### The capability ladder

How does Lumen talk to an app? Through the highest rung of this ladder that the app supports. Lumen can mix rungs inside one app: for example Blender's Python API for edits, and Blender's viewport cropped from a hidden display for the live preview.

| Rung | How Lumen talks to the app | Examples | Preview comes from | Reliability | Speed |
|---|---|---|---|---|---|
| **1. Native interface** | The app ships its own MCP server, or a Lumen-native capability interface | Blender's official MCP server (from Blender Lab), Google's Chrome DevTools MCP server, tools written for Lumen | The app itself: its own surface, a `render_preview` call, or its window cropped to bounds the app reports | High. Typed, and kept up by the vendor | Fast: one call per action |
| **2. Wrapped scripting API** | The app has a scripting or plug-in API. Lumen or the community wraps it as an MCP server | Blender (Python), LibreOffice (UNO), Krita (Python), GIMP 3 (Python, Script-Fu), darktable (Lua), Chromium (Chrome DevTools Protocol), Firefox (WebDriver BiDi), apps with a D-Bus interface | The app's own render or export, or its window on a hidden display cropped to the canvas the adapter names | Good. The API reaches the engine, but adapters break when the API changes, and scripting often covers less than the interface | Fast to medium |
| **3. Accessibility tree** | No API, but the app describes its widgets for assistive technology: AT-SPI2 on Linux, UI Automation in a Windows sandbox, accessibility services on Android | Most GTK and Qt apps; Windows apps in the sandbox | A crop of the hidden display, using the bounds of the canvas widget from the tree | Fragile. Coverage varies a lot between apps; labels change between versions and languages | Medium: each step needs a model call |
| **4. Pixels** | Computer use on a hidden virtual display: a vision model reads that display and sends synthetic input to it, never to the person's own input | Apps with custom-drawn interfaces and poor accessibility | A crop chosen by a per-app profile or by a vision model | Lowest. Breaks on redesigns, pop-ups and timing | Slowest: seconds per action |
| **5. The person drives** | None of the above is possible, acceptable or allowed | DRM-protected players, games with anti-cheat, apps whose terms forbid automation, anything the person prefers to do | The app itself, shown in full | As good as the app | The person's speed |

Rungs 3 and 4 are fallbacks, not the plan. They are what today's computer-use agents rely on when nothing better exists, and they stay slow and fragile in Lumen too. The experience Lumen aims for (a sub-second "less", live previews, fine-grained Rewind) needs rung 1 or 2. That makes vendor cooperation a real risk. See [When the vendor says no](#when-the-vendor-says-no).

MCP is not the only structured way into an app. Apple has App Intents, Android has AppFunctions, Windows has COM and UI Automation, Linux apps have D-Bus and their own scripting APIs, browsers have CDP and WebDriver BiDi. Lumen uses MCP at its own capability bridge because it is the interface vendors already build for ChatGPT, Claude, Gemini, Copilot and Windows, so asking a vendor for a Lumen adapter is rarely a special request. Adapters translate everything else into it.

Apps from other systems run in a sandbox of the system they were made for:

- **Linux apps**: containers.
- **Android apps**: an Android container or VM.
- **Windows apps**: a Windows VM with a small Lumen bridge inside. You never see Windows.
- **macOS apps**: not possible on a PC. See the licensing limit below.

Why not rewrite everything for rung 1? Because the value of these apps is decades of work in their engines. Lumen's job is to remove the interface, not the engine.

## How it differs from today's operating systems

- **Assistants already drive apps without clicking.** The [Model Context Protocol](https://modelcontextprotocol.io/specification/latest) (MCP) is the common standard. ChatGPT, Claude, Gemini, Microsoft Copilot and many developer tools support it, and since December 2025 it is governed by the [Agentic AI Foundation](https://www.linuxfoundation.org/press/linux-foundation-announces-the-formation-of-the-agentic-ai-foundation) under the Linux Foundation. Apps ship their own servers: Blender's developers publish an [official one](https://www.blender.org/lab/mcp-server/) that works through Blender's Python API, and [Canva](https://www.canva.com/ai-connector/) and [Adobe](https://blog.adobe.com/en/publish/2026/12/10/adobe-expands-ai-assistant-connectors) offer cloud connectors. Computer use is the fallback: [OpenAI's guide](https://learn.chatgpt.com/docs/computer-use) says to prefer an app's plug-in or MCP server where one exists, and [Claude](https://support.claude.com/en/articles/14128542-let-claude-use-your-computer-in-cowork) tries connectors first, then the browser, then the screen.
- **The operating systems are moving the same way.** Windows 11 has an [on-device registry of MCP servers](https://learn.microsoft.com/en-us/windows/ai/mcp/overview), built-in connectors for File Explorer and Settings, and an [agent workspace](https://support.microsoft.com/en-us/windows/ai/ai-features/experimental-agentic-features) where agents work under their own account on a separate desktop (preview, opt-in). [Android](https://android-developers.googleblog.com/2026/02/the-intelligent-os-making-ai-agents.html) has AppFunctions, an on-device interface modelled on MCP, plus a UI automation framework with a live view and takeover. Apple's [App Intents](https://developer.apple.com/documentation/appintents) let Siri act inside apps and, in the 27 releases, [understand what is on screen](https://developer.apple.com/videos/play/wwdc2026/240/).
- **None of them makes this the whole system.** The window, the menu and the pointer stay the main interface. A structured interface is optional for each app. Each path (MCP server, intents, computer use) has its own permissions, its own preview or none, and no shared undo. Computer use on the person's own desktop competes with the person: on Windows it takes over the pointer and keyboard; on a Mac it works in the background but needs Screen Recording and Accessibility access to the whole session ([ChatGPT computer use](https://learn.chatgpt.com/docs/computer-use)).
- **Lumen** makes the ladder the operating system's job: one bridge for every rung, one policy check, one audit log, one Rewind, one preview pipeline, and a sandbox around every engine that holds even when an adapter runs arbitrary code. That last point is not theoretical: the [official Blender MCP server](https://www.blender.org/lab/mcp-server/) warns that it runs model-generated code with no guards and recommends a virtual machine.

## Implementation on Linux

### The capability bridge

Every engine is exposed to the orchestrator through one interface. The Model Context Protocol (MCP) is a good fit as a starting point: it defines tools with JSON Schema inputs, resources, progress notifications and requests for input from the person (elicitation), over stdio or HTTP, and most AI products already speak it. An engine on rung 1 brings its own MCP server. For rungs 2 to 4, Lumen runs an **engine adapter** that is an MCP server.

What Lumen needs beyond plain MCP, proposed as conventions on top of it:

| Need | Proposal |
|---|---|
| Effect class per capability | `read`, `reversible_write`, `outward`, `irreversible`. MCP's tool annotations (such as `readOnlyHint` and `destructiveHint`) are hints from the server, and the [MCP specification](https://modelcontextprotocol.io/specification/latest) itself says to treat them as untrusted; Lumen keeps its own effect class per capability in a signed adapter manifest and enforces it at the bridge. |
| Rewind hooks | `checkpoint()` before a write, `restore(id)`, or a declaration that the engine's state lives entirely in files that Rewind snapshots. |
| Preview | Which surface or region is the preview, and a `render_preview(size)` call for engines that can produce an image directly. [MCP Apps](https://modelcontextprotocol.io/seps/1865-mcp-apps-interactive-user-interfaces-for-mcp) (an official MCP extension, January 2026) lets a tool return an interactive HTML view for a chat window. Lumen needs a live surface or pixels, so the preview stream stays outside MCP. |
| Hit test | `hit_test(x, y)` returns the semantic object at a point, for gaze and pointer deixis. |
| Controls on demand | Parameter metadata rich enough to render a control: range, step, unit, current value. |
| Change description | `describe_changes(since)` for takeover hand-back. |
| Progress | MCP already has progress notifications, and its Tasks extension covers long-running work. Lumen adds only a convention for a short label, for the activity bar. |
| Requests | MCP elicitation lets a server ask the person for input. Lumen routes it to a request card drawn by the compositor, never by the engine. |

The bridge itself is a broker in the orchestrator's trust domain. It holds the connection to each adapter, checks every call against the activity's grants and policy, writes the audit record, triggers the Rewind checkpoint, and only then forwards the call. Adapters never talk to each other directly.

### Rung 1: the app's own interface

- An app that ships an MCP server is used as it is, behind the bridge. The bridge does not trust its self-description (see effect class above) and runs it inside the engine's sandbox.
- **Blender** is the clearest example today. Blender Lab publishes an [official MCP server](https://www.blender.org/lab/mcp-server/) (version 1.0 in April 2026, GPL, for Blender 5.1 and later): an add-on inside Blender plus a separate MCP server process, talking over a local TCP socket, that runs Python through the `bpy` API. A community server, MCP for Blender, covers older versions. Neither gives a live viewport by itself; the viewport still comes from a hidden display (rung 2 below).
- **Chromium**: Google publishes the [Chrome DevTools MCP server](https://github.com/ChromeDevTools/chrome-devtools-mcp).
- **Vendor cloud connectors** ([Canva](https://www.canva.com/ai-connector/), [Adobe](https://blog.adobe.com/en/publish/2026/12/10/adobe-expands-ai-assistant-connectors)) work on files in the vendor's cloud, not on an app running on this computer. Lumen treats them as web services under the same rules, not as engines.
- **Adobe desktop apps**: Adobe has [announced local MCP integrations](https://news.adobe.com/news/2026/11/adobe-transforms-creative-cloud-tools) for Photoshop, Illustrator, Premiere and After Effects, in private beta from early 2027. These apps run on Windows and macOS, so on Lumen they would still need a Windows sandbox.
- **Tools written for Lumen** use a small Lumen SDK that generates the MCP server from typed definitions, and draw their preview as a normal Wayland surface that the compositor places on the Canvas. Used for the simple core tools (notes, a basic photo editor, the booking engine of the demo).
- Fastest path and best experience.

### Rung 2: scripting APIs, wrapped, with concrete notes

Each of these is a separate spike. Statements marked "assumption" must be checked.

- **Blender.** `blender --background --python script.py` runs without a window and exposes the full `bpy` API. Rendering in background mode works with Cycles on the CPU. Assumption: EEVEE in background mode needs a working GPU context (EGL on Linux in recent versions). The interactive viewport only exists with a window. Two designs: (a) background mode plus repeated quick renders for the preview, simple but not live; (b) Blender with its normal interface on a hidden display, driven through `bpy` from an add-on that runs a small socket server inside Blender (the pattern both Blender MCP servers already use), with the compositor cropping the 3D viewport region. Option (b) gives a live viewport and is the likely choice for milestone 3.
- **LibreOffice.** `soffice --headless` with the UNO API (Python through `pyuno`) can open, edit and export documents. Page previews are exports to PNG or PDF, or the document window on a hidden display.
- **GIMP 3.** Python 3 plug-ins through GObject Introspection, Script-Fu, and a batch mode. Assumption: batch mode is fine for one-off edits but slow for interactive tweaks; a resident plug-in that listens on a socket is the better pattern.
- **Krita.** Python scripting API inside the application. `kritarunner` runs scripts without a window, but it has no windows or actions, cannot run while the Krita interface is running, and is thinly documented (assumption, based on [Krita community reports](https://krita-artists.org/t/krita-scripting-from-outside-krita/45185)). For interactive work Krita would run on a hidden display.
- **darktable.** Lua scripting inside the application, and `darktable-cli` for headless export. Good for "apply this style to these six photos".
- **Chromium and Firefox.** The Chrome DevTools Protocol for Chromium, usually through Playwright or Puppeteer. WebDriver BiDi is the cross-browser standard and the only remote protocol Firefox still supports. See [chapter 07](07-web-agent.md).

Common pattern: a small adapter process that speaks MCP outward and the app's native scripting inward, often through a plug-in loaded inside the app. Community MCP servers already exist for several of these apps. Assumption: their quality and maintenance vary; review each before adopting it.

### Rung 3: the accessibility tree

- GTK and Qt apps expose AT-SPI2 over D-Bus: a tree of widgets with roles, names, states and actions. An adapter can turn that into capabilities ("press the button named Export").
- Act through accessible actions (press, set a value, move focus), not by clicking at coordinates. On Wayland, AT-SPI has no global screen coordinates and cannot synthesise pointer input ([at-spi2-core notes](https://gnome.pages.gitlab.gnome.org/at-spi2-core/devel-docs/new-protocol.html)). GNOME's [Newton project](https://blogs.gnome.org/a11y/2024/06/18/update-on-newton-the-wayland-native-accessibility-project/), a Wayland-native successor, works with coordinates relative to each surface and is still experimental. Because each engine has its own nested compositor, Lumen can map surface coordinates itself.
- Fragile. Custom-drawn canvases and many Electron apps expose little, and labels change between versions and languages. Assumption: coverage varies a lot between apps; to be measured.

### Rung 4: pixels

- A vision model reads the hidden display and plans clicks and key presses. The universal fallback, and the slowest and least reliable rung: every step needs a model call and a fresh look at the screen.
- Current products are getting faster ([OpenAI's Skydive](https://openai.com/index/meet-skydive/), launched December 2026, streams the desktop to the model as live video and reports tasks about five times faster than its earlier computer use) but a model still looks at the screen before each step. Assumption: that stays well above the sub-second response a word like "less" needs.
- Synthetic input goes only to the hidden display of that engine, never to the person's real input stream. Options: the virtual pointer and virtual keyboard Wayland protocols in a nested compositor we control, or libei (the newer freedesktop library for emulated input).

### Rung 5: the person drives

- The app is shown in full, inside its sandbox. Lumen takes no action inside it. The sandbox, the file snapshots and the Presence (which can explain and point) still work.

### Hidden displays

Each engine that needs a display gets its own, never shown directly.

| Option | How | Trade-off |
|---|---|---|
| **Nested headless compositor per engine** | A small compositor (for example built on wlroots or Smithay, or Weston with its headless backend) runs inside the engine's sandbox, renders to buffers, and exports them to `lumen-compositor` | Strong isolation: the engine cannot see other apps. More processes. |
| **Virtual outputs in the main compositor** | `lumen-compositor` creates an output that is not mapped to a screen and places the engine's windows on it | Simpler and faster. The engine talks to the real compositor, so compositor bugs become isolation bugs. |
| **Xvfb or Xwayland** | For X11-only apps | Needed for legacy apps. X11 has weak isolation between clients, so one X server per engine. |

Proposal: nested headless compositor per engine for isolation, accepting the cost, with virtual outputs as an optimisation to revisit.

Buffers move as DMA-BUF where possible, so the main compositor can show the preview without copying pixels through the CPU. Assumption: inside the step 3 VM, with virtio-gpu, zero-copy may not be available and we fall back to shared memory buffers.

### Extracting the preview

The preview is the part of the app that shows the work: Blender's 3D viewport, the photo canvas, the document page. Ways to find that region:

1. The engine or its adapter says so (rung 1 and most of rung 2).
2. The accessibility tree gives the bounds of the canvas widget.
3. A per-app crop profile, maintained in the repository (for example "Krita: the canvas widget").
4. A vision model finds the content region, as a last resort.

### Sandboxes

Every engine runs in its own sandbox with only the files and network its activity was given.

| Technology | Isolation | Cost | Use for |
|---|---|---|---|
| [bubblewrap](https://github.com/containers/bubblewrap) (used by Flatpak) | Namespaces, seccomp | Very low | Most Linux engines |
| Podman or systemd-nspawn containers | Namespaces, cgroups, own filesystem | Low | Engines with complex dependencies |
| Landlock | Kernel file access rules a process applies to itself | Very low | Defence in depth inside adapters |
| microVMs (Firecracker, Cloud Hypervisor, crosvm, libkrun) | Separate kernel | Higher; GPU access is hard | Untrusted engines, the web agent's browser if we want strong isolation |
| Full VMs (QEMU/KVM) | Separate OS | High | Windows, some Android setups |

Files reach the sandbox through Memory ([chapter 08](08-memory-and-rewind.md)): bind mounts of exactly the objects the activity was granted, so Rewind covers them. Network access is per sandbox through its own network namespace and a filtering proxy, so "edit the photos" has no network at all.

Flatpak is worth a closer look as the packaging format for engines: [Flathub](https://flathub.org/) already ships Blender, GIMP, Krita, darktable and LibreOffice, with bubblewrap sandboxing and portals. Trade-off: Flatpak's permission model is designed for apps with a person in front of them, and portal dialogs would need to be replaced by Lumen requests.

### Android apps

- **Waydroid** runs a full Android system in a Linux container (LXC) and shows apps as Wayland windows. It needs binder support in the host kernel. On ARM64 it runs ARM Android apps natively. Assumption: it works inside the step 3 VM if the kernel is built with binder.
- **Cuttlefish** or the Android Emulator run Android in a VM. Heavier, closer to a real device.
- Driving: `adb`, UI Automator, Android's accessibility services, and intents for apps that support them. A small Lumen bridge app inside Android can expose these as MCP.

### Windows apps

- Windows runs in a QEMU/KVM VM, started only when an activity needs it and paused (saved to memory or disk) when idle.
- A **Lumen bridge** inside Windows is a small service that exposes UI Automation (the Windows accessibility API), COM automation for apps that have it (Office does), and PowerShell, as MCP over a virtio socket.
- Display: only the app's window is streamed, not the Windows desktop. RDP RemoteApp (supported by FreeRDP) does exactly this; open-source projects already use it to show single Windows apps on Linux desktops. The stream lands on a hidden display and the preview is cropped from it.
- Costs: 4 to 8 GB of memory while running, a Windows licence per installation, and weak 3D performance without GPU passthrough. Games with anti-cheat usually refuse to run in a VM.
- Assumption: on the step 3 platform (an ARM Linux VM on a Mac), Windows would be Windows on ARM in a nested VM. Licensing and performance of that setup are open. We test at milestone 8.

### The macOS licensing limit

Apple's [macOS licence](https://www.apple.com/legal/sla/) allows macOS virtual machines only on Apple-branded hardware. A Lumen PC cannot legally run Mac apps in a sandbox. Mac-only apps (Final Cut Pro, Logic Pro) are out of reach on a PC. Not a technical limit; a licensing one. On a Mac host, an open question is whether a bridge running on the host macOS (outside the Lumen VM) could drive Mac apps through the macOS Accessibility API. That would be a bridge, not a sandbox.

### When the vendor says no

- **Terms of use.** An app's licence or a website's terms can forbid automated use. Open-source apps on rungs 1 and 2 have no such problem. For proprietary apps and websites it is a real risk, and the law is unsettled: Amazon sued Perplexity in November 2025 over its Comet browser agent shopping for users; an [injunction granted in March 2026](https://www.cnbc.com/2026/03/10/amazon-wins-court-order-to-block-perplexitys-ai-shopping-agent.html) was [vacated by the US Ninth Circuit](https://cdn.ca9.uscourts.gov/datastore/opinions/2026/08/04/26-1444.pdf) in August 2026, and the case continues. Decided ([D16](14-open-questions-and-decisions.md#decisions-made)): Lumen never disguises an agent as a person, drops to rung 5 (the person drives the full app) when a vendor explicitly refuses automation, and records in the audit log which rung each action used.
- **DRM.** Lumen never works around copy protection. Protected video usually shows as black in screen capture or refuses to play in a virtual machine (assumption: depends on the DRM level and platform). Such apps run on rung 5.
- **Anti-cheat.** Games with anti-cheat usually refuse to run in a virtual machine or with synthetic input (assumption: varies by game and anti-cheat system). Rung 5.
- **No cooperation at all.** Lumen still works, slowly, on rungs 3 and 4, and the person can always drive. The honest consequence: Lumen's best experience is limited to apps with a rung 1 or 2 interface. For the demo that means the open-source apps in decision D11. For commercial apps it depends on vendors shipping MCP servers, which many now do for ChatGPT and Claude anyway.

## Open questions

- Is MCP the right base, or do we need our own protocol with MCP as a compatibility layer? Main concerns: latency of JSON over stdio for high-rate calls (slider drags), and streaming previews (which should not go through MCP at all).
- Can Blender's viewport run on a hidden display inside the step 3 VM at a usable frame rate?
- How do we keep per-app crop profiles from rotting as apps update?
- Who writes and signs adapter manifests? Can third parties publish adapters?
- How much of the Windows story works on ARM at all?
- Which rung is each of the twenty most used Linux desktop apps on today?
- What exactly does Lumen do when an app's terms forbid automation but the person asks for it?

## How to contribute to this chapter

- **Spike, highest value**: Blender on a hidden display in a Linux VM, driven by a socket add-on through `bpy`, with the viewport cropped and shown in another window. Measure frame rate and command latency. This is milestone 3 in miniature.
- **Spike**: an MCP adapter for LibreOffice or darktable with ten capabilities and effect classes.
- **Spike**: a nested headless compositor that exports its buffers to a parent compositor.
- **Research**: AT-SPI2 coverage of five common GTK and Qt apps. How much of each app can be driven without pixels?
- **Research**: a table of common Linux desktop apps and the highest rung each supports today, with links to any MCP server.
- **RFC**: the Lumen conventions on top of MCP (effect class, rewind hooks, preview, hit test).
