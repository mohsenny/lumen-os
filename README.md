# Lumen

Lumen is an open design for an AI-first operating system, built on Linux. You talk to your computer and it does the work: the AI operates your apps through their own interfaces, out of sight, and you see the effect as it happens. Today it is a clickable prototype and a detailed blueprint, and we are looking for people to build the real thing with us.

<!-- DEMO: replace this comment with a demo video or GIF of the prototype, for example:
![Lumen prototype: the citizenship application scenario](docs/media/demo.gif)
-->
> **Demo video coming soon.** Until then, run the prototype locally (below).

## The core idea

AI that operates apps is not new. Assistants such as ChatGPT, Claude, Gemini and Copilot already work with apps through structured interfaces, above all the Model Context Protocol (MCP): with Blender's own MCP server, an assistant builds a scene through Blender's Python API without a single click. Where no such interface exists, computer use reads the screen and clicks, on Mac and Windows today. Windows, Android and Apple are starting to build pieces of this into their systems.

What Lumen adds is making that layer the operating system's own job, and the main way the computer is used. Lumen treats app capability interfaces as a first-class system service, wrapped in system-level sandboxing, per-activity permissions, snapshots and Rewind across every app, previews extracted by the system, and one assistant that is always present. The interface is built around the effect of the work (the photo changing, the form filling in, the model turning), not around app windows and menus. Elsewhere these pieces exist one at a time, per product or in preview, on systems whose interface is still built for hands and eyes.

Anything serious (paying, submitting, deleting) waits for your fingerprint or click. Every local change can be undone, system-wide. Touch the mouse and you are in control at once.

What makes it different:

- **The AI is part of the system**, not an app: one voice, one memory, aware of what you look at and what is running.
- **Activities, not windows**: each goal has a preview and a visible state in the activity bar.
- **Apps run without their interface**, reached through the best interface each one offers (see below).
- **Secrets the model never sees**: the Vault types passwords straight into the page or the app.
- **Rewind** for every local change, in every app. What has left the computer (a sent message, a payment) cannot be rewound, and Lumen says so.

### How Lumen talks to an app

Through the highest rung of a capability ladder that the app supports:

1. **The app's own interface**: it ships an MCP server or a Lumen-native one. Best: fast and typed.
2. **A wrapped scripting API**: Blender Python, LibreOffice UNO, Krita Python, GIMP Script-Fu, the Chrome DevTools Protocol, wrapped as an MCP server by Lumen or the community.
3. **The accessibility tree**: AT-SPI on Linux. Works without an API, but fragile.
4. **Pixels**: computer use on a hidden virtual display. Slowest and least reliable.
5. **You drive**: the full app, when nothing else is possible or allowed (DRM, terms that forbid automation).

The Lumen experience needs rung 1 or 2. Rungs 3 and 4 are fallbacks. That makes cooperation from app vendors a real risk, and the details are in [Engines and sandboxes](docs/blueprint/05-engines-and-sandboxes.md).

The full picture is in the [proposal](docs/proposal.md) and the [blueprint](docs/blueprint/README.md).

## What exists today

| | Status |
|---|---|
| Proposal: vision, principles, decisions | Done. [docs/proposal.md](docs/proposal.md) |
| Blueprint: one chapter per subsystem, with a Linux implementation approach | Draft, open for contributions. [docs/blueprint/](docs/blueprint/README.md) |
| Clickable prototype: looks and behaves like the finished product, scripted, no AI calls | In progress. [prototype/](prototype/) |
| The operating system itself | Not started. This is where we need you. |

There is **no OS yet**. The prototype is a web app that shows what Lumen should feel like. The blueprint describes how to build it on Linux.

## Run the prototype

You need Node.js (a current LTS version) and npm.

```sh
cd prototype
npm install
npm run dev
```

Open http://127.0.0.1:5300 and press **Space** to play the guided scenario. You can also click through freely. For the best effect, use full screen.

All data in the prototype is invented.

## How to help

The highest-value open problems right now:

1. **Boot into Lumen.** A Linux VM image that starts straight into a full-screen shell (milestone 1). [Roadmap](docs/blueprint/13-roadmap.md)
2. **An app without its interface.** Blender on a hidden display, driven through its Python API, with only the viewport shown. [Engines](docs/blueprint/05-engines-and-sandboxes.md)
3. **The capability bridge.** Conventions on top of the Model Context Protocol for effect classes, undo hooks and previews. [Engines](docs/blueprint/05-engines-and-sandboxes.md)
4. **Is that sentence for Lumen?** Local addressee detection with an open microphone. [The Presence](docs/blueprint/02-presence.md)
5. **An unforgeable yes.** The trusted path for confirmations. [Vault and the physical yes](docs/blueprint/09-vault-identity-physical-yes.md)
6. **Prompt injection by design.** Keeping web content from steering the AI. [Security](docs/blueprint/12-security-and-threat-model.md)
7. **Design.** The activity bar at scale, takeover and hand-back, the System view. [Activities](docs/blueprint/04-activities-and-previews.md)

Every blueprint chapter ends with "How to contribute to this chapter". Start with [CONTRIBUTING.md](CONTRIBUTING.md). Questions and ideas go to GitHub Discussions.

## Project documents

- [Blueprint](docs/blueprint/README.md): the living design.
- [Proposal](docs/proposal.md): the original vision and decisions.
- [CONTRIBUTING](CONTRIBUTING.md): how to contribute, the RFC process.
- [GOVERNANCE](GOVERNANCE.md): who decides and how that grows.
- [CODE OF CONDUCT](CODE_OF_CONDUCT.md).
- [archive/](archive/README.md): early design explorations under the old name Halden.

## Licence

<!-- LICENCE SENTENCE: this section is the only place in this file that states the licence. If the licence changes, change it here. -->
Code is licensed under the [Apache License 2.0](LICENSE). Documentation, including the blueprint and the proposal, is licensed under [CC BY 4.0](LICENSE-docs). The name Lumen is not licensed under either; see [NOTICE](NOTICE).
<!-- END LICENCE SENTENCE -->
