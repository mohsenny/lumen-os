# Halden mock

A clickable mock of an AI-first OS. Nothing calls a real AI; replies are scripted.

    npm install
    npm run dev        # http://localhost:5199

## Walkthrough
1. Sign in (any password). Chrome opens on a YouTube cooking video.
2. Click the bar at the bottom, choose "Save this recipe for me".
3. Click the headphones (top bar or the bar): Halden now listens and talks back.
4. Say "I want to cook something", pick "the sciency spaghetti", "I have everything except parmesan", "Let's start", "I'm sautéing the onions". The timer runs 30 times faster.

Add `?mute` to the URL to silence the voice.

## Layout
- `src/lib/os.ts` state, window manager, and the conversation script (`hear`)
- `src/data/memory.ts` everything the OS remembers
- `src/shell/` login, desktop, windows, the always-present bar, brand icons
- `src/apps/` Chrome, Spotify, Settings, Memory with the Stage (one template for any kind of thing)

New app: add it to `APPS` in `src/apps/apps.tsx` and to `DOCK` in `src/shell/shell.tsx`.
New scenario: add a branch in `hear()` in `src/lib/os.ts`.
