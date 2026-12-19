# 12. Security, privacy and threat model

Status: **Draft**

## The idea

An operating system where an AI acts for the person is a new kind of target. Lumen assumes that mistakes and misuse will happen: by the person, by the model, by our code, by apps, and by people who write content designed to manipulate the AI. The design goal is to make harmful mistakes hard to make and easy to undo, and to refuse when unsure.

Promises to the person:

- **What Lumen reads is information, never instructions.** Only you give instructions.
- **Each activity has the least access it needs.** Widening access is a request.
- **Nothing irreversible happens without your physical yes.**
- **There is one true record of everything the AI did.** "What did you do this morning?" always has a true answer.
- **The microphone and camera are used only under your rules**, with indicators no app can hide.
- **Your data stays on this computer unless a task needs it to leave**, and you can see what left.

## How it differs from today's operating systems

- Today's permission models are per app: an app gets the camera, the files, the network. A computer-use agent on the person's desktop acts with the person's full power, because it uses the person's session, mouse and keyboard. Newer designs narrow this: [Windows' agent workspace](https://support.microsoft.com/en-us/windows/ai/ai-features/experimental-agentic-features) gives agents their own account and desktop (preview), [Claude Cowork runs code in a local virtual machine and Claude Code runs commands in a sandbox](https://www.anthropic.com/engineering/how-we-contain-claude). None of them scopes files, network and secrets to one task across every app, which is what Lumen's activities do (assumption, based on public documentation).
- Prompt injection (hostile text in a page or a mail that tries to steer the AI) is an open problem for every agent product. Assumption: no current product claims to have solved it fully.
- **Lumen** puts the AI under the same permission system as apps, scoped per activity, and moves the most dangerous capabilities (secrets, confirmations, outward actions) out of the model's reach entirely.

## Threat model

### Assets

| Asset | Example |
|---|---|
| Secrets | Passwords, card numbers, passkeys |
| Personal data | Documents, photos, messages, Memory |
| Money and commitments | Payments, bookings, submissions, signatures |
| Reputation | Messages and posts sent as the person |
| Device integrity | The system itself, other people's accounts |
| Presence data | Microphone audio, camera frames, gaze |

### Actors

| Actor | Can do |
|---|---|
| **Hostile content** | Text in web pages, mails, documents and images that tries to instruct the AI |
| **Hostile or buggy engine or adapter** | Code running in a sandbox, possibly with a manipulated manifest |
| **The model itself** | Misunderstands, hallucinates, takes a wrong action confidently |
| **Other people at the computer** | Speak to it, use an unlocked session, replay a recorded voice |
| **A child** | Uses the computer within a child profile |
| **Network attacker** | Intercepts or alters traffic |
| **Cloud model provider** | Receives whatever is sent to it |
| **Supply chain** | A compromised dependency, model file or update |

### Main threats and defences

| Threat | Defence | Chapter |
|---|---|---|
| Hostile content makes the AI leak data or act | Content is data; split planner from content processing; per-activity grants; requests for new destinations; physical yes for outward steps | below, [07](07-web-agent.md) |
| Model sees or leaks a secret | Secrets never enter the model; references only; origin binding | [09](09-vault-identity-physical-yes.md) |
| Fake confirmation | Trusted layer drawn only by the compositor; real hardware input only; approval token bound to the request | [06](06-shell-and-compositor.md), [09](09-vault-identity-physical-yes.md) |
| Voice replay or impersonation | Voice identifies, never authorises | [02](02-presence.md), [09](09-vault-identity-physical-yes.md) |
| Engine escapes its sandbox | Namespaces, seccomp, Landlock; microVMs for untrusted engines; no shared display | [05](05-engines-and-sandboxes.md) |
| Wrong action by the model | Rewind before every change; requests for serious steps; takeover | [01](01-principles-and-interaction-model.md), [08](08-memory-and-rewind.md) |
| Silent listening or watching | Local processing; compositor-drawn indicators; no storage of audio or frames | [02](02-presence.md), [03](03-gaze.md) |
| Data sent to the cloud unnecessarily | Least context; sensitivity tags; routing rules; a record of what left | [10](10-ai-runtime.md) |
| One person sees another's data | Separate Linux users, encrypted homes, separate Memory and Vault | below |

## Implementation on Linux

### Prompt injection

Labelling untrusted text ("the following is data") reduces the problem but does not solve it; models can still follow injected instructions. Lumen uses defences that do not depend on the model behaving:

1. **Split the roles.** A privileged planner sees only the person's instruction and trusted state, and produces a plan. Untrusted content (a page, a mail) is processed by a separate, unprivileged model call whose output is treated as a value, never as a new instruction. This follows the "dual LLM" pattern described publicly by Simon Willison and the CaMeL approach published by Google DeepMind researchers in 2025, which adds capability tracking on values.
2. **Track where values come from.** Each value in a plan carries its source (person, Memory, Vault, a specific web page). Policy decides where values from each source may flow. Example: a value read from a web page may be shown to the person, but may not become the recipient of a payment without a request.
3. **Narrow grants per activity.** A compromised plan can only use the capabilities and objects its activity holds.
4. **Hard stops at the bridge.** Outward and irreversible capabilities need a physical yes whatever the model says.

### Least privilege per activity

- An activity's **grants** list capabilities, Memory objects, Vault references, network destinations and resource limits.
- Grants are derived from the goal at activity start and shown in the activity's detail view.
- Widening a grant mid-activity ("this needs access to your mail") is a request.
- Enforcement happens in the capability bridge and again in the sandbox (bind mounts, network namespace and proxy), so a bug in one layer is caught by the other.

### Audit log

- Every capability call, request, answer, grant change, model call (provider, tokens, what categories of data were sent) and state transition is an audit event.
- The log is append-only and hash-chained (each entry includes the hash of the previous one), stored per person, locally.
- The person can ask about it in plain words, and see it in the System view.
- Retention: bounded, with a default (for example 90 days) and a size cap; secrets never appear in it, only references.
- journald is an option for transport; a dedicated store makes per-person access and hash chaining easier.

### Multi-user

- One Linux user per person, encrypted homes, separate Memory, Vault and voice profile.
- Speaker recognition routes speech to the right person's context. An unknown voice is a guest: general help only, nothing private, no outward actions.
- Switching people at the keyboard requires sign-in. A voice alone never switches into another person's private context.

### Children

- A child profile has a narrower set of allowed activities and engines, no outward actions (send, buy, post) without a parent's approval, and stricter content rules for the web agent.
- Detail is open: how a parent approves remotely, how the child is told why something is blocked, how to avoid either nagging the parent or being trivially bypassed.

### Supply chain and updates

- Engine adapters ship with signed manifests that declare capabilities and effect classes.
- Model files are verified by hash before loading.
- System updates are atomic and can be rolled back (image-based updates, or btrfs snapshots of the root before each update).
- Reproducible builds are a goal for the base image.

### Data leaving the machine

- Every cloud call is logged with its destination and the categories of data it carried.
- Sensitive data goes to the cloud only with the person's rule or per-activity consent.
- Provider data policies (retention, training on inputs) differ and change. Assumption: some providers offer zero-retention or no-training terms for API use; the person should see which applies to each provider they enable.

## Open questions

- How practical is value-level source tracking with real models and real plans? It needs a spike.
- What is the right default audit retention?
- How do we let people review grants without making every activity start with a permission screen?
- How should a child profile work in detail?
- What does a security update process look like for a small open-source project?

## How to contribute to this chapter

- **Red team**: write prompt injection test cases for the citizenship scenario (a hostile page, a hostile document) and add them to the scenario tests.
- **Spike**: a toy planner and quarantined content model with source-tagged values, enforcing one flow rule.
- **Review**: read chapters 05, 06, 07 and 09 as an attacker and open issues for every gap.
- **RFC**: the audit event schema.
