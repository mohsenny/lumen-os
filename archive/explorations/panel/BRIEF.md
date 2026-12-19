# Panel brief: can an AI-native OS be made concrete?

## The idea
Read `notes/source.txt` (a 3-page essay, "Rethinking the Operating System in the Age of AI"). Short version: an OS where goals, semantic memory and autonomous execution are the primitives. Files, apps and GUIs become on-demand views. Verification and rollback are what make it safe.

## Who is asking
A product owner deciding whether to start this as a side project. First milestone if it goes ahead: a demo that boots in a VM (Linux underneath, our layers on top). He will not start unless he can see, concretely, what the OS looks like and how a person does things in it. Text describing outcomes is not enough.

## What already failed, and why
1. A dashboard mockup: a list of tasks running, a list waiting for review, a list of recent outputs. Verdict: that is an app, not an operating system. Nobody would want to "be" in it.
2. An image-model concept: floating glass objects (a document, a box, a chart, a face) connected by a glowing line, a headline "Good morning. Two things need you", a thin input line. Verdict: decoration. It shows a mood, not an interface. You cannot tell what you would click, where your work is, how you would edit a document by hand, or what happens next.

The lesson: the missing piece is the interaction model, not the visual style.

## What the panel must produce
Concrete enough that a designer could draw every screen and an engineer could start the demo. Specifically:
- **At rest:** what is on screen when you sit down. Regions, what each holds, what is persistent.
- **Input:** how you express intent (typing, voice, pointing, direct manipulation) and when each is used.
- **Work in progress:** how you see what the AI is doing, steer it mid-flight, stop it.
- **Hands-on work:** when you want to edit a document, a spreadsheet, code, a design or a 3D model yourself, what that looks like. Where do "apps" go?
- **Finding things:** how you get back to something without folders.
- **Many things at once:** multitasking, switching, background work, interruptions.
- **Trust:** approvals, undo, permissions, as the user sees them.
- The 5 to 7 **key screens** that together prove the concept, each described as a layout (regions, content, the one action that matters).
- **Prior art:** what has been tried (for example Xerox Star, OpenDoc, Raskin's Archy, Google Now, Humane AI Pin, Rabbit R1, Microsoft Recall, spatial OSes, canvas tools, agentic browsers) and what each teaches.
- **An honest verdict:** is there a coherent, buildable concept here, or is it still too vague? What is unproven?

Rules: be specific, not visionary. Name layouts, sizes, states. No buzzwords. Do not copy the look of an existing OS. Do not just describe moods or materials.
