# Roadmap

This file is the direction of the project. It changes rarely. The live tracking is in the [milestones](https://github.com/mohsenny/lumen-os/milestones) and the issues. Each phase has one milestone and one goal issue, and the goal links to smaller issues that one person can pick up. There are no dates: Lumen is a volunteer project and phases ship when they are done. The detailed plan is [chapter 13 of the blueprint](docs/blueprint/13-roadmap.md).

## Phase 1: The proposal

- **Goal:** write down the vision, principles and first decisions.
- **Done when:** the [proposal](docs/proposal.md) is published.
- **Status:** done. [Milestone](https://github.com/mohsenny/lumen-os/milestone/1?closed=1)

## Phase 2: Prototype

- **Goal:** a web app that looks and behaves like the finished product, scripted, with invented data and no AI calls.
- **Done when:** all scenes from the proposal play, the accessibility pass is finished, and a demo video is in the README.
- **Status:** in progress. [Milestone](https://github.com/mohsenny/lumen-os/milestone/2)

## Phase 3: Real system, AI scripted

- **Goal:** an ARM Linux VM that boots into Lumen and runs real engines, with a scripted AI behind a fixed interface.
- **Done when:** the eight milestones in chapter 13 work end to end with the script.
- **Status:** next. Foundations and first spikes are open. [Milestone](https://github.com/mohsenny/lumen-os/milestone/3)

## Phase 4: Real AI

- **Goal:** real models replace the script behind the `ModelProvider` interface.
- **Done when:** the prototype scenarios pass against real models, with cost and latency tracked and prompt injection defences in place.
- **Status:** not started. [Milestone](https://github.com/mohsenny/lumen-os/milestone/4)

## Later

Real hardware (x86 first), more engines, other operating system sandboxes, a dedicated eye tracker, and more than one person on a computer. See [chapter 13](docs/blueprint/13-roadmap.md#later).
