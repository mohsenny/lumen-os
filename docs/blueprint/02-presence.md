# 02. The Presence

Status: **Draft**

## The idea

The Presence is the AI's body on screen. It is a thin, calm element at the bottom edge. It is never a window and never goes away. It shows:

- **state**: resting, listening, thinking, speaking, working;
- **attention**: in plain words, what it is looking at ("Looking at: the sky in the beach photo");
- **addressee**: who it is listening to ("Sam"). If someone else speaks, it knows it is not you;
- **captions**: short replies appear briefly above it. The full conversation of the day can be pulled up as a side column.

The Presence is always on in the sense that it is always there and always ready. It is not always listening. Listening follows a policy the person chooses.

### Listening policy

| Mode | When it listens | Default |
|---|---|---|
| **Headphones** | While headphones are connected and worn. No wake word needed. | Yes |
| **Key or name** | While a key is held, or after its name is said (if enabled). | When headphones are off |
| **Always** | Always, for people who want it, for example at home alone. | Off |
| **Off** | Never. Typing still works. | |

Why headphones: with headphones on, the microphone mostly hears the wearer, Lumen's speech does not leak into the microphone, and the social signal is clear ("I am in my own space"). Without headphones, an open microphone in a shared room is a privacy problem and an addressee problem.

A visible indicator in the Presence and in the status corner shows whenever the microphone is open. This indicator is drawn by the compositor and cannot be hidden by any app.

### Is that sentence for Lumen?

With an open microphone the hard question is whether a sentence is meant for Lumen or for a person in the room. Lumen decides from several signals:

- **who is speaking** (the signed-in person, someone else, or several people);
- **where the speaker looks** (at the screen or away), if gaze is on;
- **what was said** (a request about what is on screen, or conversation);
- **dialogue state** (did Lumen just ask something? then a short answer is likely for Lumen);
- **prosody** (people tend to speak differently to machines; an assumption to test).

When it is unsure, it shows the line it heard with a quiet "for me?" and does nothing until confirmed. It learns the person's habits over time.

### Speaking

- One calm voice.
- Short spoken answers for confirmations ("Done, the sky is warmer"). Detail on screen.
- Barge-in: the person can interrupt at any time by speaking. Lumen stops talking at once.
- With headphones off and listening off, Lumen does not speak unless the person asks for spoken replies.

## How it differs from today's operating systems

- Voice assistants on phones and smart speakers use a wake word, answer, and forget the screen. They rarely know what you are looking at.
- Desktop AI assistants live in a window or a side panel. They are an app, often with their own memory, and they hear you when you click, use a hotkey or say a wake word (Copilot on Windows 11 [listens for "Hey Copilot"](https://support.microsoft.com/en-us/topic/copilot-wake-word-hey-copilot-82c2259e-8ca9-4518-97cf-a83b0f3a643e) if you turn it on).
- Lumen's Presence is a system component that knows the focused activity, the gaze target and the recent actions, and that uses a listening policy based on context (headphones) instead of a wake word.

## Implementation on Linux

### Audio pipeline

All of this runs locally in `lumen-presence`. Nothing leaves the machine until the addressee check says the sentence is for Lumen and the person's privacy settings allow cloud processing.

```
PipeWire capture
   │
   ▼
echo cancellation (only when Lumen speaks through speakers)
   │
   ▼
voice activity detection ──> no speech: drop audio, keep nothing
   │
   ▼
speaker embedding ──> who is speaking?
   │
   ▼
streaming speech-to-text (partial results)
   │
   ▼
addressee classifier (speaker + gaze + text + dialogue state)
   │
   ├─ for Lumen ──> orchestrator
   ├─ unsure    ──> "for me?" caption
   └─ not for Lumen ──> drop text and audio
```

Components and trade-offs:

- **Audio server**: PipeWire, the standard on current Linux desktops. WirePlumber is its session manager and knows which device is active.
- **Headphone detection**: wired headphones show up as a port change (jack detection) through PipeWire or ALSA. Bluetooth headsets show up as a new device and profile. Detecting whether headphones are *worn* (not just connected) needs an in-ear sensor that the operating system can read; for most Bluetooth headsets that information is not available to Linux. Assumption: we treat "connected and selected as output" as "on", and accept the edge case.
- **Echo cancellation**: PipeWire ships an [echo-cancel module](https://docs.pipewire.org/page_module_echo_cancel.html) based on the WebRTC audio processing library. Needed only for speakers mode.
- **Voice activity detection**: Silero VAD (small neural model, runs on CPU in a few milliseconds per frame) or the older WebRTC VAD (very cheap, less accurate).
- **Wake word** (for the "say its name" option): openWakeWord is open source and trainable on custom words. Porcupine (Picovoice) is accurate but proprietary.
- **Speaker recognition**: speaker embeddings such as ECAPA-TDNN (available through SpeechBrain) or the models in WeSpeaker. Enrol each person with a short sample, compare embeddings per utterance with a threshold. pyannote handles diarization (who spoke when) when several people talk. Speaker recognition identifies; it never authorises ([chapter 09](09-vault-identity-physical-yes.md)).
- **Speech-to-text, local**: whisper.cpp (C/C++ port of OpenAI's Whisper, runs on CPU and many GPUs), faster-whisper (CTranslate2 backend), or newer small streaming models such as NVIDIA's Parakeet family or Moonshine. Whisper models are not natively streaming; streaming is approximated by re-decoding a sliding window. Trade-off: accuracy and language coverage (Whisper) against latency and true streaming (smaller streaming models). Assumption to measure on the target VM: a small Whisper model decodes a short command in well under a second on a modern ARM CPU.
- **Text-to-speech, local**: Piper (fast, many voices, runs on a Raspberry Pi class CPU; the [maintained version](https://github.com/OHF-voice/piper1-gpl) moved to the Open Home Foundation in 2025 and is GPL-3.0, the [old MIT version](https://github.com/rhasspy/piper) is archived) or [Kokoro](https://huggingface.co/hexgrad/Kokoro-82M) (small, high quality, Apache 2.0 weights). Check each voice model's licence before shipping it; some popular voices and models (for example [Coqui XTTS weights](https://huggingface.co/coqui/XTTS-v2/blob/main/LICENSE.txt)) are not licensed for commercial use.
- **Barge-in**: when VAD fires while TTS is playing, stop playback within one audio buffer. With speakers, this needs echo cancellation so Lumen does not interrupt itself.

### Addressee detection

This is a research problem, not an engineering task. A first approach:

1. Hard rules: if the speaker is not an enrolled person, not for Lumen (unless the guest policy allows). If several people are talking in turns, raise the bar.
2. A small local text classifier on the transcript plus context (focused activity, last Lumen utterance) that outputs "for Lumen", "unsure", "not for Lumen".
3. Gaze as a strong feature when available.
4. Per-person adaptation from corrections: every "for me?" that the person confirms or dismisses is a labelled example, stored locally.

Metric: false accepts (acting on a sentence meant for a person) cost much more than false rejects (missing a request). Tune for very low false accepts and use "for me?" to recover the rest.

### State machine

```
resting ──speech for Lumen──> listening ──end of turn──> thinking
   ▲                                                    │
   │                                         ┌──────────┴─────────┐
   │                                         ▼                    ▼
   └────────── idle ◄──────────────── speaking            working (activity)
                                  (barge-in returns to listening)
```

End of turn detection (when the person has finished speaking) matters for latency. A fixed silence timeout (for example 600 ms) is simple and slow. Semantic end-of-turn models that look at the partial transcript can end turns earlier. Assumption: worth a spike.

### Privacy

- Audio is kept in memory only for the length of the current utterance. It is never written to disk unless the person turns on a debugging option.
- Transcripts of sentences that were not for Lumen are dropped.
- Speaker profiles are stored per person in their own encrypted home.

## Open questions

- Can we reliably detect that headphones are worn, not only connected?
- How good is local addressee detection without gaze? We need a dataset of real home and office audio, collected with consent.
- Which local STT gives the best trade-off on ARM64 inside a VM? Needs a benchmark.
- Should the voice be one fixed voice, or should people choose? The proposal says one calm female voice; is that right for everyone?
- How should the Presence behave when two enrolled people speak to it at once?

## How to contribute to this chapter

- **Spike**: benchmark whisper.cpp, faster-whisper and one streaming model on the step 3 VM for ten short commands. Report latency and word error rate.
- **Spike**: a minimal PipeWire client that logs headphone connect and disconnect events for wired and Bluetooth devices.
- **Research**: survey published work on addressee detection in multi-party speech and summarise what transfers.
- **Design**: draw the Presence states for listening, unsure ("for me?") and speaking in the prototype.
