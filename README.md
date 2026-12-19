# Lumen OS

**An open design for an AI-first operating system, built on Linux.**

[![Code licence: Apache 2.0](https://img.shields.io/badge/code-Apache%202.0-blue.svg)](LICENSE)
[![Docs licence: CC BY 4.0](https://img.shields.io/badge/docs-CC%20BY%204.0-lightgrey.svg)](LICENSE-docs)
[![Status: concept and prototype](https://img.shields.io/badge/status-concept%20and%20prototype-orange.svg)](#what-exists-today)

[![Watch the Lumen demo: a day with an AI-first operating system (4 min 41 s)](docs/media/poster.jpg)](https://github.com/mohsenny/lumen-os/releases/download/v0.1.0/lumen-demo.mp4)

[Watch the demo video (4 min 41 s)](https://github.com/mohsenny/lumen-os/releases/download/v0.1.0/lumen-demo.mp4) · [Try it in your browser](https://mohsenny.github.io/lumen-os/)

| | |
|---|---|
| ![Morning: three meetings on a timeline and the two emails that matter, spoken by Lumen](docs/media/screens/01-morning.jpg) | ![Lumen proposes an order for the work session; the person changes it by voice](docs/media/screens/02-plan.jpg) |
| **Morning.** "Any emails or appointments today?" Three meetings on a timeline, the two emails that matter, the rest counted. | **Lumen proposes, you decide.** A plan for the work session, reordered by voice: "export before the reply, review prep later". |
| ![The running app gets an Export CSV button while the Plan tracks progress and a fingerprint confirms the push](docs/media/screens/03-work.jpg) | ![A Blender-style viewport in wireframe: a cloak and scarf drawn onto the character](docs/media/screens/04-blender-wireframe.jpg) |
| **Effects, not tools.** The app changes live, the Plan updates itself, and pushing the branch needs a fingerprint. | **An app without its interface.** Blender runs hidden; the cloak and scarf appear as wireframe first. |
| ![The same character rendered with sand colours and soft shadows](docs/media/screens/05-blender-rendered.jpg) | ![A government portal filled in by Lumen, documents uploaded, one requested from the city](docs/media/screens/06-citizenship.jpg) |
| **Rendered.** Clay, then materials, then a progressive render, the way Blender shows it. | **The web, done for you.** Lumen signs in with the Vault, uploads the documents and requests the missing one. |

## What is Lumen

You talk to your computer and it does the work. The AI operates your apps through their own interfaces, out of sight, and you see the effect as it happens: the photo changing, the form filling in, the model turning. Anything serious (paying, submitting, deleting) waits for your fingerprint or click. Every local change can be undone. Touch the mouse and you are in control at once.

The main ideas:

- **The AI is part of the system**, not an app: one voice, one memory, aware of what you look at and what is running.
- **Activities, not windows.** Each goal has a live preview and a visible state in the activity bar.
- **Apps run without their interface**, reached through the best interface each one offers.
- **Secrets the model never sees.** The Vault types passwords straight into the page or the app.
- **Rewind** for every local change, in every app. What has left the computer (a sent message, a payment) cannot be rewound, and Lumen says so.

## Why

AI that operates apps is not new. Assistants such as ChatGPT, Claude, Gemini and Copilot reach apps through structured interfaces, above all the [Model Context Protocol](https://modelcontextprotocol.io/specification/latest) (MCP). With [Blender's official MCP server](https://www.blender.org/lab/mcp-server/), for example, an assistant builds a scene through Blender's Python API without a single click. Where no such interface exists, [computer use](https://learn.chatgpt.com/docs/computer-use) reads the screen and clicks.

What is missing is an operating system built around it. Today each assistant is added to a system whose main interface is windows, menus and a pointer. Each product has its own permissions, its own preview or none, and no shared undo.

Lumen makes this layer the operating system's job: app interfaces as a system service, one sandbox model, per-activity permissions, snapshots and Rewind across every app, previews extracted by the system, and one assistant that is always present.

Windows ([MCP registry and agent workspace](https://learn.microsoft.com/en-us/windows/ai/mcp/overview)), [Android](https://android-developers.googleblog.com/2026/02/the-intelligent-os-making-ai-agents.html) (AppFunctions and UI automation) and Apple ([App Intents and onscreen awareness](https://developer.apple.com/videos/play/wwdc2026/240/)) are each building parts of this into their own platforms, each controlled by one vendor. Lumen is the open, inspectable, cross-vendor reference that builds the whole idea on Linux, including an interface built around the effect of the work rather than around app windows.

### How Lumen reaches an app

Through the highest rung of a capability ladder that the app supports:

1. **The app's own interface**: it ships an MCP server or a Lumen-native one. Fast and typed.
2. **A wrapped scripting API**: Blender Python, LibreOffice UNO, Krita Python, GIMP Script-Fu, the Chrome DevTools Protocol.
3. **The accessibility tree**: AT-SPI on Linux. Works without an API, but fragile.
4. **Pixels**: computer use on a hidden virtual display. Slowest and least reliable.
5. **You drive**: the full app, when nothing else is possible or allowed.

The Lumen experience needs rung 1 or 2. That makes vendor cooperation a real risk. The details, and what Lumen does when a vendor says no, are in [Engines and sandboxes](docs/blueprint/05-engines-and-sandboxes.md).

## What exists today

| | Status |
|---|---|
| [Proposal](docs/proposal.md): vision, principles, first decisions | Done |
| [Blueprint](docs/blueprint/README.md): one chapter per subsystem, with a Linux implementation approach | Draft, open for contributions |
| [Clickable prototype](prototype/): looks and behaves like the finished product, scripted, no AI calls | In progress |
| The operating system itself | Not started |

There is no OS yet. The prototype is a web app that shows what Lumen should feel like. The blueprint describes how to build it on Linux.

See the [roadmap](ROADMAP.md) for the phases and what comes next.

## Try the prototype

You need Node.js (a current LTS version) and npm.

```sh
cd prototype
npm install
npm run dev
```

Open http://127.0.0.1:5300 and press **Space** to play the guided scenario, or click through freely. Full screen works best. All data in the prototype is invented.

## The blueprint

The [blueprint](docs/blueprint/README.md) is the living design. Each chapter covers one subsystem: what the person experiences, how it differs from today's systems, a concrete Linux implementation, open questions, and how to contribute. Decisions and open questions are collected in [chapter 14](docs/blueprint/14-open-questions-and-decisions.md).

## How to contribute

The most useful open problems:

1. **Boot into Lumen.** A Linux VM image that starts straight into a full-screen shell. [Roadmap](docs/blueprint/13-roadmap.md)
2. **An app without its interface.** Blender on a hidden display, driven through its Python API, with only the viewport shown. [Engines](docs/blueprint/05-engines-and-sandboxes.md)
3. **The capability bridge.** Conventions on top of MCP for effect classes, undo hooks and previews. [Engines](docs/blueprint/05-engines-and-sandboxes.md)
4. **Is that sentence for Lumen?** Local addressee detection with an open microphone. [The Presence](docs/blueprint/02-presence.md)
5. **An unforgeable yes.** The trusted path for confirmations. [Vault and the physical yes](docs/blueprint/09-vault-identity-physical-yes.md)
6. **Prompt injection by design.** Keeping web content from steering the AI. [Security](docs/blueprint/12-security-and-threat-model.md)
7. **Design.** The activity bar at scale, takeover and hand-back, the System view. [Activities](docs/blueprint/04-activities-and-previews.md)

Start with [CONTRIBUTING.md](CONTRIBUTING.md). Every blueprint chapter ends with a section on how to contribute to it. Design changes go through an RFC ([template](docs/rfcs/0000-template.md)). Questions and ideas go to GitHub Discussions. See also [GOVERNANCE.md](GOVERNANCE.md), the [Code of Conduct](CODE_OF_CONDUCT.md), and the [archive](archive/README.md) of early explorations under the old name Halden.

## Licence

<!-- LICENCE SENTENCE: this section is the only place in this file that states the licence. If the licence changes, change it here and in the badges above. -->
Code is licensed under the [Apache License 2.0](LICENSE). Documentation, including the blueprint and the proposal, is licensed under [CC BY 4.0](LICENSE-docs). The name Lumen is not licensed under either; see [NOTICE](NOTICE).
<!-- END LICENCE SENTENCE -->
