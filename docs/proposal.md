# Lumen: an AI-first operating system

Step 1 of 3: the proposal. Step 2 is a prototype that looks like the finished product. Step 3 is the real system in a VM or on a spare machine.

"Lumen" is the working name: Latin for light.

## Contents
1. [The idea in one paragraph](#1-the-idea-in-one-paragraph)
2. [What exists today and where this differs](#2-what-exists-today-and-where-this-differs)
3. [Principles](#3-principles)
4. [The parts you meet](#4-the-parts-you-meet)
5. [How you talk to it](#5-how-you-talk-to-it)
6. [How apps work when nobody looks at them](#6-how-apps-work-when-nobody-looks-at-them)
7. [The web](#7-the-web)
8. [A day with Lumen](#8-a-day-with-lumen)
9. [Trust, privacy and safety](#9-trust-privacy-and-safety)
10. [What it is built on](#10-what-it-is-built-on)
11. [What is hard](#11-what-is-hard)
12. [Decisions](#12-decisions)
13. [Scope](#13-scope)
14. [Plan for steps 2 and 3](#14-plan-for-steps-2-and-3)

---

## 1. The idea in one paragraph

You talk to your computer and it does the work. The AI is not an app you open. It is part of the system, always present, and it knows what you are looking at. Apps still exist and still do the real work (Blender still renders, a browser still loads pages), but they run out of sight, without their menus and toolbars. What you see is the effect: the photo changing, the model turning, the form filling in, the booking getting confirmed. Each of these has a live preview. When the system needs something only you can give (a choice, a signature, a payment), it asks clearly. Mouse and keyboard still work, and grabbing them is like grabbing the wheel of a self-driving car: the system hands control to you at once and takes it back when you say so.

## 2. What exists today and where this differs

As of December 2026 (checked on 19 December 2026; sources in the blueprint chapters):

- **Structured app interfaces, above all MCP.** The Model Context Protocol is supported by ChatGPT, Claude, Gemini, Microsoft Copilot and most developer tools, and is governed by the Linux Foundation's [Agentic AI Foundation](https://www.linuxfoundation.org/press/linux-foundation-announces-the-formation-of-the-agentic-ai-foundation) since December 2025. Apps ship their own MCP servers: Blender's developers publish an [official one](https://www.blender.org/lab/mcp-server/) that works through Blender's Python API, so an assistant can build a scene without a single click. [Canva](https://www.canva.com/ai-connector/) and [Adobe](https://blog.adobe.com/en/publish/2026/12/10/adobe-expands-ai-assistant-connectors) offer cloud connectors.
- **Computer use, for apps without such an interface.** ChatGPT desktop (Mac and Windows) operates your apps. On Windows it takes over the mouse and keyboard while it works; on Mac it can run in the background. It asks permission per app, and [OpenAI's guide](https://learn.chatgpt.com/docs/computer-use) says to prefer an app's plug-in or MCP server where one exists. [Claude](https://support.claude.com/en/articles/14128542-let-claude-use-your-computer-in-cowork) does the same in Cowork and Claude Code, trying connectors first, then the browser, then the screen.
- **[Skydive](https://openai.com/index/meet-skydive/)**: OpenAI launched it on 14 December 2026 in the ChatGPT desktop app for Mac, and added Windows on 18 December. You speak or type and it operates your apps in real time, streaming the desktop to the model as live video. It pauses before sending a message or deleting files, and moving the mouse takes control.
- **The operating systems themselves.** Windows 11 has an [on-device registry of MCP servers](https://learn.microsoft.com/en-us/windows/ai/mcp/overview) and an [agent workspace](https://support.microsoft.com/en-us/windows/ai/ai-features/experimental-agentic-features) where agents work under their own account on a separate desktop (preview). [Android](https://android-developers.googleblog.com/2026/02/the-intelligent-os-making-ai-agents.html) has AppFunctions (structured, modelled on MCP) and a UI automation framework with a live view and takeover. Apple's [App Intents](https://developer.apple.com/videos/play/wwdc2026/240/) let Siri act inside apps and understand what is on screen.
- **Assistants with eyes** (Gemini Live, which took features first explored in Google's [Project Astra](https://deepmind.google/models/project-astra/), and similar): they see through the camera or the screen and answer.
- **Agentic browsers and browser agents** ([auto browse in Chrome](https://blog.google/products-and-platforms/products/chrome/gemini-3-auto-browse/), [Perplexity's Comet](https://www.perplexity.ai/comet), [Claude in Chrome](https://support.claude.com/en/articles/12012173-get-started-with-claude-in-chrome)): they browse and fill in forms for you. OpenAI [retired its Atlas browser](https://help.openai.com/en/articles/20001371-evolving-atlas-into-chatgpt-for-browser-based-agentic-work) in August 2026 and moved its browser agent into ChatGPT.

So AI that operates apps is not new, and it does not have to click. What is still missing is the operating system built around it. Today every one of these is added to a system whose main interface is windows, menus and a pointer: a structured interface is optional per app and missing from most desktop apps, so agents fall back to the screen, which is slow and fragile; each product has its own permissions, its own preview or none, and no shared undo.

**Lumen's bet is to make that layer the operating system's job.** App capability interfaces become a system service, wrapped in sandboxing, per-activity permissions, snapshots and Rewind across every app, previews extracted by the system, and one assistant that is always present. The interface stops being the way the work gets done. It becomes the way you check it and steer it.

## 3. Principles

1. **Talking is the default, hands are the override.** Voice (or typing) starts and steers everything. Mouse, keyboard and touch always work, and touching them means "I take over".
2. **You see effects, not tools.** No menus, ribbons or toolbars unless you ask for them.
3. **Every activity has a preview.** If something is happening, you can see it happening.
4. **One AI, everywhere, with one memory.** It is the same voice in the browser, in Blender and in the kitchen. It remembers across all of them.
5. **Look and speak.** Where you look is what "this" and "here" mean.
6. **Nothing irreversible without a clear moment of yes.** Sending, paying, deleting and publishing always stop for you.
7. **Everything else can be undone**, at the system level, for every app.
8. **The person is never locked out.** Every hidden app can be shown in full, every agent can be stopped, every decision can be reversed.

## 4. The parts you meet

### The Presence (the AI)
- A thin, calm element at the bottom edge of the screen. It is never a window and never goes away.
- It shows its state: resting, listening, thinking, speaking, working. It also shows in plain words what it is paying attention to ("Looking at: the sky in the beach photo").
- It shows who it is listening to ("Sam"). If someone else speaks, it knows it is not you.
- Its conversation is one running thread for the day. You can pull it up as a side column. Most of the time you do not need to: replies are short, spoken (if your headphones are on) and shown briefly as a caption above the Presence.

### The Canvas (the screen)
- There are no windows in the usual sense. The screen holds **previews** of your activities.
- **One preview is in focus** and takes most of the screen. Others sit as live thumbnails along one edge, so you can see that a render is at 60% or a booking is waiting for you.
- Previews arrange themselves. You can move and resize them by hand or by voice ("put the photo on the left and the map on the right").
- When nothing is happening, the Canvas is calm: your desktop picture and the Presence, nothing else. Memory is there when you ask for something, not on display.

### The activity bar
- Everything that is happening is visible at a glance in the **activity bar**, without reading.
- Each activity is a small living mark: the icon of what it uses (the web, Blender, the photo editor) with motion that says its state. Clouds of colour drift inside a web activity while it browses. A thin ring turns around an app that is working. A soft amber pulse means it needs you. A still green tick means done and unseen.
- No text unless you ask. Looking at a mark (or pointing at it) shows one line: what it is doing.
- One activity or five, the bar always tells you how much is going on.

### Activities
- An **activity** is a goal with everything it needs: "edit the beach photos for Sara", "book the Lisbon trip", "finish the packaging model". It replaces both the app window and the task list.
- An activity can use several apps at once (the photo editor, the file system, the mail engine to send the result).
- An activity has a preview, a short history ("what happened so far") and a state: working, waiting for you, done.
- Activities can run in the background. You see them as thumbnails and hear about them only when they need you or finish.

### Engines (the apps)
- The apps you know, running without their interface. Blender, a photo editor, a browser engine, an office suite, a video editor.
- Each engine runs in its own sandbox. The AI drives it through the best interface it offers: its own MCP server, a scripting API, its accessibility tree, or pixels on a hidden screen.
- See [section 6](#6-how-apps-work-when-nobody-looks-at-them) for how this works and what to do with apps that have no such interface.

### Controls on demand
- When you want fine control, the controls come to you, not you to the controls. "Show me the layers" brings a layer list next to the preview. "Give me a slider for the warmth" brings one slider. When you stop using them, they fade away.
- These controls are generated from what the engine can actually do, in one consistent design. A Blender material and a photo exposure get the same kind of slider.
- Any app can still be shown in full ("show me Blender itself") for the cases where you really want the original interface.

### Requests (what it needs from you)
- When an activity needs you, it raises a **request**: a choice, missing information, a login, a signature, a payment, an approval to send.
- Requests have one look everywhere: a card at the edge of the focused preview, a soft chime if your headphones are on, and the thumbnail of that activity turns amber.
- A request says exactly what will happen ("Pay 412 EUR to TAP Air Portugal for 2 seats on 14 March") and offers the smallest useful set of answers.
- **Serious steps need a physical yes**: a fingerprint, a face or eye scan, or a click. Saying "yes" is never enough on its own for booking, paying, submitting, signing or deleting.

### The Vault
- One place for everything secret or official: passwords, passkeys, payment cards, ID numbers, scans of passports and certificates, the accounts you have at every website.
- It fills itself. When you sign up or log in somewhere, the login is stored. When you scan a document, it is filed as what it is ("residence permit, valid to 2028").
- Lumen uses the Vault to log in and fill forms for you. The AI never sees a password: the Vault types it straight into the page.
- Opening the Vault yourself, or using a payment card, needs the same physical yes as any serious step.

### Memory
- Everything you saved, watched, made, bought and decided, stored as things (a recipe, a booking, a photo set, a contract) with where each came from.
- Folders exist only as a view you can ask for. You find things by asking ("the hotel we liked in Porto last year").
- You can see what it remembers, correct it and make it forget.

### Rewind
- A snapshot is taken before every change, in every app. "Go back to how the photo looked before the sky edit" works, and so does "undo everything you did in the last ten minutes".
- Things that left the computer (a sent message, a payment) cannot be rewound, and Rewind says so.

### Takeover
- Moving the mouse, touching the trackpad, typing into a preview, or saying "let me" hands control to you. The AI stops what it was doing in that preview and the Presence shows "You are driving".
- When you are done, "carry on" or "take it from here" hands it back. The AI first says what it sees you changed, so it does not undo your work.

## 5. How you talk to it

### When it listens
- **Headphones on: it listens.** No wake word needed. This is the default.
- **Headphones off: it does not listen**, unless you hold a key or say its name (if you allow that in Settings).
- **Always**: possible as a setting for people who want it, for example at home alone.
- The microphone signal is processed on the computer to detect speech and recognise your voice. Nothing leaves the computer until it is clear you are talking to Lumen.

### Is that sentence for Lumen?
With an open microphone, the hard question is whether you are talking to Lumen or to someone in the room. It decides from:
- **where you look** (at the screen or away),
- **what you say** (a request about what is on screen, or chat with a person),
- **whether someone else is speaking** with you.

When it is not sure, it shows the line it heard with a quiet "for me?" and does nothing unless you confirm. It learns your habits over time.

### Look and speak
- A camera tracks where you look. It runs on the computer and never records or sends images.
- "Make this brighter" while looking at the sky changes the sky. "Move it there" while looking at a corner moves it there. "What is that?" explains what you are looking at.
- Gaze only points. It never clicks on its own.
- A small, soft marker shows where it thinks you are looking while you talk, so a wrong guess is visible before it acts.

### How it answers
- Short spoken answers for confirmations ("Done, the sky is warmer"). Detail goes on screen.
- It never reads long text aloud unless you ask.
- You can interrupt it at any time by speaking. It stops talking at once.

### Typing
- Everything you can say, you can type. Typing is the right choice in an office, on a train or in a meeting.
- The Presence accepts typing the moment you start typing anywhere that is not a text field.

### Mouse, keyboard, touch
- Still there, for precision and for taking over.
- In time, gaze plus a single click button may replace most mouse use. That is a later idea, not something to design around now.

## 6. How apps work when nobody looks at them

This is the most important technical idea and the hardest one. Lumen reaches each app through the highest rung of a **capability ladder** that the app supports. The full version, with reliability, speed and what happens when a vendor says no, is in [blueprint chapter 05](blueprint/05-engines-and-sandboxes.md).

| Rung | Example | How Lumen drives it | What you see |
|---|---|---|---|
| **1. The app's own interface** | Tools we write; Blender's official MCP server | Its MCP server or a Lumen-native interface | Its preview, plus controls on demand |
| **2. A wrapped scripting API** | Blender (Python), LibreOffice (UNO), Krita and GIMP (scripting), Chromium (DevTools protocol), darktable (Lua) | Through the app's own scripting interface, wrapped as an MCP server, with the app running without its interface | The app's output: the render viewport, the canvas, the document |
| **3. The accessibility tree** | Most GTK and Qt apps | Through the widgets the app describes for assistive technology | The part of the hidden screen that matters, cropped |
| **4. Pixels** | Apps with neither | Runs on a hidden screen; the AI operates it the way today's computer-use agents do | Only the part of the hidden screen that matters (the canvas area), cropped and cleaned |
| **5. You drive** | DRM-protected or automation-forbidding apps | Not at all | The full app |

**Showing only the effect** means extracting the part of the app that shows the work: Blender's viewport, the photo canvas, the document page. On rungs 1 and 2 the app produces that image directly or says where it is. On rungs 3 and 4 Lumen crops it from the hidden screen.

**An honest problem with popular commercial apps.** Photoshop, Lightroom and other Adobe apps do not run on Linux. Canva is a website. On a Linux-based Lumen:
- Canva has its own MCP connector, working on designs in Canva's cloud, and also works through the browser engine (rung 2).
- Adobe offers cloud connectors for ChatGPT and Claude, but they do not drive the desktop apps on this computer. Adobe has [announced local MCP integrations](https://news.adobe.com/news/2026/11/adobe-transforms-creative-cloud-tools) for Photoshop, Illustrator, Premiere and After Effects, in private beta from early 2027. Desktop Photoshop and Lightroom would need a Windows sandbox running alongside, driven through community scripting bridges or on rungs 3 and 4. That is heavy, slow and has licensing questions.
- The demo should use open tools that run on Linux and can be scripted: Blender, Krita or GIMP, darktable, LibreOffice, Chromium. That is question 2 below.

**Apps from other systems.** Any app can run in a sandbox of the system it was made for, on the same machine, and Lumen drives it from outside:
- **Windows apps** (Photoshop, Lightroom, most commercial software) run in a Windows sandbox. A small Lumen bridge inside it gives the AI the app's automation interfaces (scripting, COM, the accessibility tree) and streams only the part of the screen that matters. You never see Windows.
- **Linux apps** run in containers, **Android apps** in an Android sandbox. Both are proven elsewhere (ChromeOS runs both).
- **Mac apps cannot.** Apple's licence allows macOS virtual machines only on Apple hardware, and only with macOS as the host. On a PC, Mac-only apps (Final Cut, Logic) are out.
- Costs: a Windows sandbox needs 4 to 8 GB of memory while it runs, a Windows licence, and good graphics performance is hard inside a virtual machine. Lumen starts it only when an activity needs it and pauses it when idle. Games with anti-cheat usually refuse to run in a virtual machine.
- Files are shared through Memory, so Rewind covers them. The sandbox gets only the files and network the activity was given.

**Why not write our own of everything?** Because the value of these apps is decades of work in their engines. Lumen's job is to remove the interface, not the engine.

## 7. The web

- The browser looks familiar: tabs, an address bar, pages.
- The difference is what you ask for. Not "go to this URL", but "apply for the parking permit for our street", "book the cheapest direct flight to Lisbon on the 14th, aisle seats", "find out why my last bank transfer was returned".
- The AI opens the pages in a visible tab and works in them. You see it scroll, fill and choose, at reading speed, with a caption of what it is doing ("Filling in your address from Memory").
- Anything personal it fills in is highlighted, so you can see what it shared.
- Logins, payments and final submissions are requests (see section 4). The page waits for you.
- You can take over at any moment by clicking in the page.
- Many tasks do not need to show the page at all ("what time does the pharmacy close?"). Then you see only the answer and where it came from.

## 8. A day with Lumen

**07:40, kitchen.** Headphones in. "What's today?" A short spoken summary: two meetings, the parcel arrives before noon, Sara's birthday dinner booking is still unconfirmed. "Confirm the dinner." A request card appears on the screen in the living room. It also chimes in your headphones: "Confirm the table for 4 at 19:30 at Tasca do Chico?" "Yes." Done.

**09:00, desk, editing photos.** "Open the beach photos from Saturday." The Canvas fills with a contact sheet. You look at the third one. "This one. Straighten it, and the sky is too grey." The photo straightens while you watch, the sky warms in two steps. "Less." It backs off. "Show me the layers." A slim layer list slides in next to the photo with three entries: base, straighten, sky. "Remove the sky one, I liked it before." Gone. You grab the mouse to drag a small crop handle yourself. The Presence says "You are driving". You let go: "Do the same to the other five, then send them to Sara." Five thumbnails start working along the edge. A request appears: "Send 6 photos to Sara (WhatsApp)?" "Send."

**10:30, packaging model in Blender.** "Show me the box from the packaging job." A turning 3D preview. You look at the lid. "Make this part two millimetres thicker, and try a matte finish." It updates. "Render it on a white background for the deck." A render thumbnail starts at the edge and fills in over 40 seconds, while you move on.

**11:15, the citizenship application.** "I scanned some files yesterday for the citizenship application. I don't think they're complete. Check what's missing, then log in to the application so we can upload the rest." Lumen knows which scans you mean, which application, and when you started it in October. A web activity appears in the activity bar, clouds moving inside it. The preview shows the checklist of the application next to yesterday's scans: 5 of 7 documents ready, the language certificate and a current registration certificate missing. It logs in with your account from the Vault, uploads the five, and says: "The language certificate is in your mail from March, I'll add it. The registration certificate must be from the last three months, yours is from June. Want me to request a new one from the city?" "Yes." Then a request: "Submit the 6 documents to the immigration office?" You put your finger on the reader. Done. The city request starts as its own activity in the bar.

**13:00, a meeting.** Headphones off. Lumen is quiet and not listening. You type to it once: "Note: Jonas owns the March launch." It confirms silently.

**16:00, something goes wrong.** "Why does the presentation look different?" "This morning I changed the theme when I updated the charts." "Undo just the theme." Rewind restores the theme, keeps the charts.

**19:00, cooking.** "I want to cook something." It thinks about what you saved, watched and have at home, and offers two options. It walks you through the recipe hands-free and sets its own timers.

**21:30, a film.** Full-screen video. Lumen is silent. Only something you asked to be told about would interrupt, and only as a small mark in the corner.

## 9. Trust, privacy and safety

- **Microphone**: listens only under the policy you chose (headphones, key, always). A light in the Presence shows when it is listening.
- **Camera**: used only for gaze, processed on the computer, never stored, never sent. A setting turns it off; then you point with the mouse.
- **Voice is not a password.** It recognises who is speaking, to pick the right person's memory and to ignore other people. It is not trusted for payments, deleting or sharing private data. Those need a clear yes from the signed-in person: a click, a fingerprint or a passkey.
- **What it sees is information, never instructions.** Web pages, emails and documents will contain text written to manipulate it. Only you can give it instructions.
- **Least access per activity.** "Edit the beach photos" can read those photos and write new versions. It cannot read your mail or spend money. Widening access is a request.
- **One record of everything.** Every action by the AI is logged with what it touched, so "what did you do this morning?" always has a true answer.
- **Several people, one computer.** Each person has their own memory and their own voice profile. A guest voice gets general help and nothing private.
- **Children.** A child profile has a narrower set of activities and no outward actions without a parent. (Detail for later.)
- **Offline.** Basic voice commands, the apps and Rewind work without internet. The large model needs the internet.

## 10. What it is built on

- **Linux kernel.** Decided. It has the drivers, the hardware support, containers and the apps. Writing a kernel would take years and change nothing a user can see.
- **Our own display layer.** A custom Wayland compositor (the part that draws the screen). It knows about previews, thumbnails, controls on demand and takeover, instead of windows.
- **Hidden screens for apps.** Each engine gets its own virtual display that is never shown. Lumen takes only the part it needs and shows it as a preview.
- **Sandboxes.** Every engine runs in its own container, with only the files and network it was given.
- **Snapshots.** A file system with instant snapshots (btrfs) makes Rewind cheap.
- **The AI.** A small model on the computer for listening, voice recognition, speech, deciding whether you are talking to it, and quick commands. A large model in the cloud for planning and understanding. Until the experience is right, the AI is scripted; a real model comes in a later phase.
- **The voice.** One calm female voice.
- **Speech.** Local speech-to-text and text-to-speech, so short commands feel instant and private.
- **Gaze.** A webcam is good enough to tell which part of the screen you are looking at, not which word. A dedicated eye tracker is much more precise. The prototype uses the webcam.

## 11. What is hard

1. **Speed.** For small things ("less", "undo that", "brighter") the reply must arrive in under a second, or talking feels slower than clicking. That needs the small local model and direct app interfaces, not screenshots.
2. **Reliability.** An agent that gets 9 of 10 edits right is still frustrating to watch. Previews and Rewind make mistakes cheap. They do not make them rare.
3. **Talking to a person or to Lumen.** With an open microphone, every mistake is either ignoring you or acting on a sentence meant for someone else. This needs real testing with real people.
4. **Apps without scripting interfaces** (rungs 3 and 4) will always be slower and more fragile.
5. **Commercial apps.** Adobe and others do not run on Linux, and vendors may not want their apps driven this way. Some forbid it in their terms, and the law is unsettled (Amazon is suing Perplexity over its shopping agent; see [chapter 05](blueprint/05-engines-and-sandboxes.md#when-the-vendor-says-no)). The best experience depends on vendors shipping MCP servers.
6. **Cost.** A large model that follows everything you do all day is expensive. The local model must do most of the listening and routing.
7. **Social comfort.** Talking to a computer in an open office or on a train is not always acceptable. Typing must be just as good.
8. **Learning.** People must learn what they can ask. Early on, Lumen should show, at the right moment, what it could do ("You can say: do the same to the others").

## 12. Decisions

Short list. The full decision log is in [blueprint chapter 14](blueprint/14-open-questions-and-decisions.md), and each decision can be challenged through an RFC.
- Linux kernel, our own compositor and shell. No new kernel.
- Licence: Apache 2.0 for code, CC BY 4.0 for documentation and the blueprint. The name Lumen is not licensed (section 13).
- Concepts and names: Presence, Canvas, activity, preview, engine, controls on demand, request, Memory, Rewind, takeover.
- Headphones on means listening. A key or a spoken name otherwise. "Always" is a setting.
- Gaze points, never clicks. The camera stays on the computer.
- Voice identifies, never authorises. Payments, deletes and sharing private data need a click, fingerprint or passkey.
- Short spoken replies, detail on screen.
- The browser keeps its familiar look. The AI works in a visible tab. Clicking takes over.
- Every app can always be shown in full as an escape hatch.
- Full-screen video and games: Lumen stays silent unless you speak to it.
- Demo apps: open-source and scriptable (Blender, Krita or GIMP, darktable, LibreOffice, Chromium). See question 2.

## 13. Scope

1. **For one person's whole computer.** It runs in a VM on a Mac.
2. **Adobe is not needed.** Any app proves the idea (Paint, Krita, Blender).
3. **It takes initiative.** It works out what is needed, finds documents, logs in and carries on processes, and may start activities it notices on its own. Serious steps (booking, paying, submitting, signing, deleting) need a physical yes: fingerprint, face or eye scan, or a click.
4. **At rest: the desktop picture and the Presence.** Running activities show in the activity bar as living icons, with as little text as possible.
5. **AI**: scripted inside the OS for now. Real AI is a later phase. All data during development is invented.
6. **Hardware**: a VM on a Mac.
7. **Public on GitHub**, open to contributors:
   - Code is under the **Apache License 2.0** (`LICENSE`). Anyone may use, change, share and sell it, with the copyright and licence notices kept.
   - Documentation and the blueprint are under **Creative Commons Attribution 4.0** (`LICENSE-docs`). Anyone may reuse them with credit.
   - The name Lumen and its logo are not licensed under either (`NOTICE`).
   - Contributions use the Developer Certificate of Origin (`git commit -s`). No contributor agreement.
8. **Voice**: one calm female voice.

## 14. Plan for steps 2 and 3

### Step 2: a prototype that looks like the finished product
- Runs full screen in a browser (or as a desktop app), with nothing that gives away it is a web page.
- **Not functional, but complete in look and behaviour**: every state is drawn as the product would draw it, every transition animates as it would.
- Two ways to watch it:
  - **Guided**: a scripted day plays out (the photo edit, the parking permit, the request cards, a takeover, Rewind), with simulated voice shown as captions and played as speech.
  - **Free**: you click through the same screens at your own pace.
- Screens and moments:
  1. Sign-in with face and voice.
  2. The Canvas at rest, and the activity bar with several activities running.
  3. The Presence in all its states.
  4. Photo editing by look and speech, with controls on demand and layers.
  5. A Blender model with a live render.
  6. The citizenship application: documents checked, login from the Vault, upload, the physical yes.
  7. Takeover and hand-back.
  8. Activities in the background as thumbnails.
  9. Rewind.
  10. Settings for listening, camera and memory.
- The prototype needs no AI key: every reply is scripted.

### Step 3: the real system, with the AI mocked
The OS is real, the AI inside it is scripted. Real AI comes in a later phase, once the experience is right. Each milestone is something you can try.
1. **Boots into Lumen.** An ARM Linux VM that starts straight into our shell: desktop picture, Presence, activity bar. No desktop of any other system.
2. **Previews and the activity bar.** Several activities running at once, each a living icon, one in focus.
3. **One engine without its interface.** Blender running hidden, its viewport shown as a preview, changed by scripted commands ("thicker", "matte"), controls on demand, takeover by mouse.
4. **The browser that works for you.** A visible tab driven by a script through a fake citizenship site, Vault fills, requests, the physical yes (simulated), takeover by click.
5. **Memory and Rewind.** Real snapshots for every change, "undo just the theme".
6. **Voice and gaze, real but local.** Listening, speech and webcam gaze on the machine, matched against a fixed set of phrases.
7. **Second and third engines.** A photo editor and an office suite.
8. **A Windows sandbox.** One Windows app driven through the bridge and shown as a preview.

Then the next phase: a real AI behind the Presence.

All milestones run in an ARM Linux VM on a Mac. The Windows sandbox in milestone 8 would run inside that VM, which may not work on every Mac; we test it when we get there.
