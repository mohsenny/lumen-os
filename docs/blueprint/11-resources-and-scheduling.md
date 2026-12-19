# 11. Resources and scheduling

Status: **Draft**

## The idea

Lumen manages the machine's resources on its own. The person should never have to close apps to free memory, find out why the fan is loud, or wonder whether a render will slow down a call.

- The **focused** activity gets what it needs to feel instant.
- **Background** activities get what is left and are paused when the machine is under pressure.
- **Heavy work** (renders, exports, a Windows sandbox) is scheduled with the person's context in mind: on battery, during a call or a film, it waits or slows down.
- **AI usage is a resource** like CPU or memory: it costs money and has a budget.
- The **System view** shows all of this in plain words, and lets the person override.

The principle: the system recovers, never the person. Stuck work is detected and handled automatically, and the person is told only when something changes for them.

## How it differs from today's operating systems

- Schedulers and memory managers on Linux, Windows and macOS already prioritise foreground apps to some extent. Assumption: the detail differs a lot between systems; on Linux desktops, the cgroup-based setup by systemd gives a session-level structure, and some desktops add foreground boosting.
- Task managers show **processes**, which mean little to most people.
- AI usage is invisible, or shown only as a monthly bill or a rate-limit message.
- **Lumen** accounts per activity (the unit people understand), includes AI usage and money, and acts on its own before the person notices a problem.

## Implementation on Linux

### Activities as cgroups

Each activity gets its own systemd slice, for example `lumen-activity-<id>.slice`, under the person's session. All of its engines, adapters and sandboxes run inside it. cgroups v2 then gives per-activity control and accounting:

| Control | cgroup v2 interface | Use |
|---|---|---|
| CPU share | `cpu.weight` | Focused activity high, background low |
| CPU cap | `cpu.max` | Hard limit for runaway engines |
| Memory | `memory.high` (throttle), `memory.max` (hard limit) | Keep background activities from pushing out the focused one |
| Disk I/O | `io.weight` | Same idea for disk |
| Pause | `cgroup.freeze` | Freeze a whole activity without killing it |
| Pressure | PSI files (`cpu.pressure`, `memory.pressure`, `io.pressure`) | Detect contention early |

Usage counters (`cpu.stat`, `memory.current`, `io.stat`) feed the System view and the per-activity accounting.

### Policies

A first set, owned by a resource manager inside the orchestrator or a separate small service:

1. **Focus boost**: on focus change, raise `cpu.weight` and `io.weight` of the focused activity, lower the others.
2. **Pressure response**: when PSI shows sustained memory pressure, first throttle background activities with `memory.high`, then freeze the least recently seen ones, then ask systemd-oomd or the kernel to act only as a last resort.
3. **Context rules**: during a call or full-screen video, heavy background work runs at low weight; on battery below a threshold, renders wait unless the person asked for them now.
4. **Idle sandboxes**: a Windows or Android sandbox with no active capability calls for a few minutes is paused (VM paused or saved), and resumed on demand.
5. **Stuck work**: an engine that stops responding to its adapter's health check is restarted from its last checkpoint; the activity history records it. The person hears about it only if the result changes.

Linux pieces worth knowing:

- **[systemd-oomd](https://www.freedesktop.org/software/systemd/man/latest/systemd-oomd.service.html)** acts on PSI to kill cgroups before the kernel's own out-of-memory killer. Lumen should configure it so that it never kills the focused activity or system services.
- **sched_ext**, merged into the mainline kernel in 6.12, allows CPU schedulers written as BPF programs. A Lumen-aware scheduler that knows the focused activity is a possible later experiment; weights are enough to start.
- **CRIU** (checkpoint and restore in userspace) can save a process tree to disk and restore it. Assumption: it is fragile with GPU state and many desktop apps, so treat it as a research option, not a foundation.

### The GPU

GPU sharing is the weak spot.

- Linux exposes per-client GPU usage through DRM `fdinfo` for many drivers, which tools like nvtop read. This gives accounting per process, which can be summed per activity.
- Control is harder. Assumption: mainline cgroups have no general GPU time controller; there is recent work on a device memory controller, but support depends on the driver. Check the current kernel before relying on it.
- Practical approach: the compositor and focused activity get priority by design; background renders are told to pause or lower quality through their adapters (Blender can render with fewer samples), rather than relying on the kernel.

### Power and heat

- Battery state from UPower. On Intel and AMD machines, RAPL (through the powercap interface) gives package energy use. Assumption: ARM laptops expose energy data differently and less uniformly.
- Policies use power state to decide when heavy work runs.

### AI usage as a resource

Per activity, the orchestrator records:

- tokens in and out per provider and model,
- money spent (from provider price lists kept in configuration),
- local inference time.

Budgets apply at three levels: per request (no single plan may exceed a cap without asking), per activity, and per day or month per person. When a budget is close, Lumen prefers cheaper models and asks before large work. This sits beside CPU and memory in the System view, because to the person it is the same kind of thing: what this activity costs.

### The System view

What the person sees, in plain words:

```
Rendering the box for the deck        60%   using most of the graphics card
Citizenship application              waiting for you
Beach photos for Sara                 done
Windows (for the tax app)             paused, not in use

Today: AI 0.84 EUR of 3.00 EUR   Disk for Rewind: 4.1 GB of 20 GB
```

Actions per activity: pause, resume, stop, "why is this slow?". Expert detail (processes, cgroup values) is one step further for those who want it.

## Open questions

- Should the resource manager be its own service or part of the orchestrator?
- How aggressive should automatic freezing be? Freezing an activity that holds a network session (a web login) can break it.
- What is a sensible default AI budget, and how should it be shown so it informs without causing anxiety?
- How do we give a render the GPU without stuttering the compositor on weak hardware?

## How to contribute to this chapter

- **Spike**: a small daemon that puts processes into per-activity slices, adjusts `cpu.weight` on a focus signal, and freezes on PSI pressure. Measure the effect with a synthetic load.
- **Research**: the current state of GPU cgroup control and DRM fdinfo coverage per driver.
- **Design**: the System view in the prototype, including the AI budget line.
