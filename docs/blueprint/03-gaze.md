# 03. Gaze (optional)

Status: **Draft**

## The idea

Where you look is what "this", "that" and "here" mean. "Make this brighter" while looking at the sky changes the sky. "Move it there" while looking at a corner moves it there. "What is that?" explains what you are looking at.

Gaze is **optional**. Lumen must be fully usable without a camera. When gaze is off, the pointer, the focused preview and the conversation resolve "this" instead.

Rules:

- **Gaze only points. It never clicks**, selects or confirms on its own.
- A small, soft marker shows where Lumen thinks you are looking **while you talk**, so a wrong guess is visible before it acts. At other times nothing is shown.
- The camera image is processed on the computer, never recorded, never sent.

## How it differs from today's operating systems

- Eye tracking on desktops today is mostly an accessibility feature (for example eye control for people who cannot use their hands) or a gaming peripheral. It replaces the pointer and uses dwell to click.
- Some headsets use gaze plus a pinch as the main input. Assumption: that model needs precise, head-mounted tracking and does not transfer directly to a laptop webcam.
- Lumen uses gaze for **deixis**: resolving what a spoken word refers to. It needs only region-level accuracy, never clicks, and always pairs with speech.

## Implementation on Linux

### Two hardware paths

| | Webcam | Dedicated eye tracker |
|---|---|---|
| Hardware | Any built-in or USB webcam | Infrared tracker under the screen (Tobii consumer devices, Pupil Labs and others) |
| Accuracy | Region of the screen. Assumption: typical webcam methods land within several degrees of visual angle, roughly a hand's width on a laptop screen at normal distance | Assumption: around one degree or better; enough to pick a word |
| Linux support | Good: V4L2 and any computer vision stack | Varies by vendor. Assumption: many consumer trackers have limited or no official Linux support; check each device |
| Cost | None | Extra device |
| Lighting | Sensitive to light and glasses | Robust (infrared) |

Proposal: design for webcam accuracy (regions, not words), and treat a dedicated tracker as a precision upgrade.

### Webcam pipeline

```
V4L2 camera (via PipeWire camera portal or direct)
  │
  ▼
face and iris landmarks (for example MediaPipe Face Landmarker, which includes iris points)
  │
  ▼
head pose + eye features ──> gaze regression model ──> screen point + confidence
  │
  ▼
smoothing (one-euro filter or Kalman) ──> gaze stream at 15 to 30 Hz
```

Options for the gaze model:

- **Geometric**: head pose plus iris position, calibrated per person with a few fixation points. Simple, needs calibration, drifts when the person moves.
- **Appearance-based**: a neural network maps the eye image to a gaze direction (published examples include L2CS-Net; WebGazer.js shows a browser-only approach). Less calibration, more compute.
- **Implicit calibration**: every time the person clicks, they are very likely looking at the pointer. Each click is a free calibration sample. This is a known technique and fits Lumen well.

### From gaze to a target

The gaze point alone is not enough. Lumen needs the **object** under it:

1. The compositor knows which preview is under the gaze point.
2. The preview's engine is asked, through the capability bridge, what is at that point: `hit_test(x, y)` returns a semantic target (the sky region, layer 3, the lid of the box, the address field).
3. For engines on rungs 3 and 4 without a hit test, a vision model segments the region around the point.
4. Speech and gaze are aligned in time. "This" refers to where the person looked around the moment they said it (a window of a few hundred milliseconds before and after the word), not where they look when the sentence ends.

### Privacy

- The camera runs only while gaze is enabled and the Presence is listening or the person is typing to it. A hardware camera light, if present, is on whenever frames are read; Lumen does not try to suppress it.
- Frames live in memory for one processing step. Only the gaze point and confidence leave the gaze process.
- The gaze process runs in its own sandbox with no network access.
- A setting turns gaze off entirely; then the pointer is used to point.

## Open questions

- Is webcam accuracy good enough for useful deixis on a laptop screen? We need a test with real scenes (a photo, a form, a 3D model).
- How do we handle glasses, low light and several people in front of the camera?
- Should gaze ever be used for things other than deixis, for example to show the one-line description of an activity in the activity bar when looked at?
- What is the right marker design: a dot, a soft glow, a highlight of the resolved object?
- How do we show the person that the camera is not recording, in a way they trust?

## How to contribute to this chapter

- **Spike**: a small program that reads the webcam, runs face and iris landmarks, and outputs a smoothed screen point, with click-based calibration. Report accuracy in screen regions.
- **Spike**: define the `hit_test` capability and implement it for one rung 1 engine in the prototype.
- **Design**: the gaze marker and how it resolves to an object highlight.
- **Accessibility**: how gaze-based deixis can help people with limited hand use, without becoming a click mechanism.
