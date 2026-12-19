# 05. Engines and sandboxes

Status: **Draft**. This is the most important technical chapter and the hardest one.

## The idea

The apps you know keep doing the real work, but they run without their interface. We call an app in this role an **engine**. The AI drives the engine directly. The person sees the effect as a preview. Any engine can be shown in full on request ("show me Blender itself") as an escape hatch.

There are three kinds of engines:

| Kind | Example | How Lumen drives it | What you see |
|---|---|---|---|
| **1. Built for Lumen** | Notes, a simple photo editor, a booking engine | A direct interface listing every action the app can take | Its own preview surface, plus controls on demand |
| **2. Scriptable apps** | Blender (Python), LibreOffice (UNO), GIMP and Krita (scripting), Chromium (DevTools protocol), darktable (Lua) | Through the app's own scripting interface | The app's output: render viewport, canvas, document page |
| **3. Everything else** | Apps with no scripting interface | On a hidden display, operated the way computer-use agents do it today: accessibility tree first, pixels and synthetic input as a fallback | Only the part of the hidden display that matters, cropped |

Apps from other systems run in a sandbox of the system they were made for:

- **Linux apps**: containers.
- **Android apps**: an Android container or VM.
- **Windows apps**: a Windows VM with a small Lumen bridge inside. You never see Windows.
- **macOS apps**: not possible on a PC. See the licensing limit below.

Why not rewrite everything as kind 1? Because the value of these apps is decades of work in their engines. Lumen's job is to remove the interface, not the engine.

## How it differs from today's operating systems

- On today's systems an app is its window. There is no standard way to run a desktop app without its interface and still see its work.
- Automation interfaces exist (AppleScript and the Accessibility API on macOS, UI Automation and COM on Windows, D-Bus and AT-SPI on Linux) but each is separate, partial, and built for scripts or assistive technology, not for an AI that must also show the effect.
- Computer-use agents treat every app as kind 3: they read pixels and click. This is universal but slow and fragile.
- Lumen prefers the most direct interface available (kind 1, then 2, then 3), gives all of them one shape (the capability bridge), and separates "where the app draws" from "what the person sees".

## Implementation on Linux

### The capability bridge

Every engine is exposed to the orchestrator through one interface. The Model Context Protocol (MCP) is a good fit as a starting point: it defines tools with JSON Schema inputs, resources, and notifications, over stdio or HTTP, and many tools already speak it. Each engine gets an **engine adapter** that is an MCP server.

What Lumen needs beyond plain MCP, proposed as conventions on top of it:

| Need | Proposal |
|---|---|
| Effect class per capability | `read`, `reversible_write`, `outward`, `irreversible`. MCP's tool annotations (such as `readOnlyHint` and `destructiveHint`) are hints from the server and cannot be trusted; Lumen keeps its own effect class per capability in a signed adapter manifest and enforces it at the bridge. |
| Rewind hooks | `checkpoint()` before a write, `restore(id)`, or a declaration that the engine's state lives entirely in files that Rewind snapshots. |
| Preview | Which surface or region is the preview, and a `render_preview(size)` call for engines that can produce an image directly. |
| Hit test | `hit_test(x, y)` returns the semantic object at a point, for gaze and pointer deixis. |
| Controls on demand | Parameter metadata rich enough to render a control: range, step, unit, current value. |
| Change description | `describe_changes(since)` for takeover hand-back. |
| Progress | Notifications with a fraction done and a short label, for the activity bar. |

The bridge itself is a broker in the orchestrator's trust domain. It holds the connection to each adapter, checks every call against the activity's grants and policy, writes the audit record, triggers the Rewind checkpoint, and only then forwards the call. Adapters never talk to each other directly.

### Kind 1: built for Lumen

- Written against a small Lumen SDK that generates the MCP adapter from typed definitions.
- Draws its preview as a normal Wayland surface that the compositor places on the Canvas.
- Fastest path and best experience. Used for the simple core tools (notes, a basic photo editor, the booking engine of the demo).

### Kind 2: scriptable apps, with concrete notes

Each of these is a separate spike. Statements marked "assumption" must be checked.

- **Blender.** `blender --background --python script.py` runs without a window and exposes the full `bpy` API. Rendering in background mode works with Cycles on the CPU. Assumption: EEVEE in background mode needs a working GPU context (EGL on Linux in recent versions). The interactive viewport only exists with a window. Two designs: (a) background mode plus repeated quick renders for the preview, simple but not live; (b) Blender with its normal interface on a hidden display, driven through `bpy` from an add-on that runs a small socket server inside Blender, with the compositor cropping the 3D viewport region. Option (b) gives a live viewport and is the likely choice for milestone 3.
- **LibreOffice.** `soffice --headless` with the UNO API (Python through `pyuno`) can open, edit and export documents. Page previews are exports to PNG or PDF, or the document window on a hidden display.
- **GIMP 3.** Python 3 plug-ins through GObject Introspection, and a batch mode. Assumption: batch mode is fine for one-off edits but slow for interactive tweaks; a resident plug-in that listens on a socket is the better pattern.
- **Krita.** Python scripting API. Assumption: scripting needs the main application running, so Krita would run on a hidden display.
- **darktable.** Lua scripting inside the application, and `darktable-cli` for headless export. Good for "apply this style to these six photos".
- **Chromium.** The Chrome DevTools Protocol, usually through Playwright or Puppeteer. WebDriver BiDi is the newer cross-browser standard. See [chapter 07](07-web-agent.md).

Common pattern: a small adapter process that speaks MCP outward and the app's native scripting inward, often through a plug-in loaded inside the app.

### Kind 3: everything else

Order of preference:

1. **Accessibility tree.** GTK and Qt apps expose AT-SPI2 over D-Bus: a tree of widgets with roles, names, states and actions. An adapter can turn that into capabilities ("press the button named Export"). Much more robust than pixels where it is complete. Assumption: coverage varies a lot between apps.
2. **Pixels and synthetic input.** A vision model reads the hidden display and plans clicks and key presses. Slowest and most fragile; the universal fallback.

Synthetic input goes only to the hidden display of that engine, never to the person's real input stream. Options: the virtual pointer and virtual keyboard Wayland protocols in a nested compositor we control, or libei (the newer freedesktop library for emulated input).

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

1. The engine adapter says so (kind 1 and most kind 2).
2. The accessibility tree gives the bounds of the canvas widget.
3. A per-app crop profile, maintained in the repository (for example "Krita: the canvas widget").
4. A vision model finds the content region, as a last resort.

### Sandboxes

Every engine runs in its own sandbox with only the files and network its activity was given.

| Technology | Isolation | Cost | Use for |
|---|---|---|---|
| bubblewrap (used by Flatpak) | Namespaces, seccomp | Very low | Most Linux engines |
| Podman or systemd-nspawn containers | Namespaces, cgroups, own filesystem | Low | Engines with complex dependencies |
| Landlock | Kernel file access rules a process applies to itself | Very low | Defence in depth inside adapters |
| microVMs (Firecracker, Cloud Hypervisor, crosvm, libkrun) | Separate kernel | Higher; GPU access is hard | Untrusted engines, the web agent's browser if we want strong isolation |
| Full VMs (QEMU/KVM) | Separate OS | High | Windows, some Android setups |

Files reach the sandbox through Memory ([chapter 08](08-memory-and-rewind.md)): bind mounts of exactly the objects the activity was granted, so Rewind covers them. Network access is per sandbox through its own network namespace and a filtering proxy, so "edit the photos" has no network at all.

Flatpak is worth a closer look as the packaging format for engines: it already ships Blender, GIMP, Krita, darktable and LibreOffice, with bubblewrap sandboxing and portals. Trade-off: Flatpak's permission model is designed for apps with a person in front of them, and portal dialogs would need to be replaced by Lumen requests.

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

Apple's macOS licence allows macOS virtual machines only on Apple-branded hardware. A Lumen PC cannot legally run Mac apps in a sandbox. Mac-only apps (Final Cut Pro, Logic Pro) are out of reach on a PC. Not a technical limit; a licensing one. On a Mac host, an open question is whether a bridge running on the host macOS (outside the Lumen VM) could drive Mac apps through the macOS Accessibility API. That would be a bridge, not a sandbox.

## Open questions

- Is MCP the right base, or do we need our own protocol with MCP as a compatibility layer? Main concerns: latency of JSON over stdio for high-rate calls (slider drags), and streaming previews (which should not go through MCP at all).
- Can Blender's viewport run on a hidden display inside the step 3 VM at a usable frame rate?
- How do we keep per-app crop profiles from rotting as apps update?
- Who writes and signs adapter manifests? Can third parties publish adapters?
- How much of the Windows story works on ARM at all?

## How to contribute to this chapter

- **Spike, highest value**: Blender on a hidden display in a Linux VM, driven by a socket add-on through `bpy`, with the viewport cropped and shown in another window. Measure frame rate and command latency. This is milestone 3 in miniature.
- **Spike**: an MCP adapter for LibreOffice or darktable with ten capabilities and effect classes.
- **Spike**: a nested headless compositor that exports its buffers to a parent compositor.
- **Research**: AT-SPI2 coverage of five common GTK and Qt apps. How much of each app can be driven without pixels?
- **RFC**: the Lumen conventions on top of MCP (effect class, rewind hooks, preview, hit test).
