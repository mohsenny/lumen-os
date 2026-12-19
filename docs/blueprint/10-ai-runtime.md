# 10. AI runtime and orchestration

Status: **Draft**

## The idea

There is one AI in Lumen, with one voice and one memory. Behind it are several models, each doing the job it is best at:

- a **small local model** for listening, deciding whether a sentence is for Lumen, quick commands ("less", "undo that", "stop") and routing;
- a **large cloud model** for planning, understanding documents and pages, and anything that needs broad knowledge;
- **specialised local models** for speech, speaker recognition, gaze, embeddings and vision where useful.

The person never chooses a model. Lumen chooses per job, based on latency, privacy, cost and capability. The person sets the rules (for example "personal documents never leave this computer") and a budget.

Until the experience is right, the AI is **scripted**: the orchestrator runs fixed plans for known phrases. A real model replaces the script behind the same interface in a later phase.

## How it differs from today's operating systems

- Today an AI assistant is usually one product with its own context, filled by the person (pasting, sharing the screen) and by connectors to apps and services, most often through MCP.
- Some systems add on-device models for small tasks and a cloud model for larger ones, and the operating system is starting to share structured context: Apple's [onscreen awareness](https://developer.apple.com/videos/play/wwdc2026/240/) tells Siri which app entities are on screen, Windows offers [MCP connectors](https://learn.microsoft.com/en-us/windows/ai/mcp/overview) for files and settings. Assumption: on desktops this context is still limited to what each app chooses to expose.
- **Lumen** builds the model's context from structured operating system state (activities, engine capabilities, gaze target, Memory, history), exposes actions as typed capabilities rather than clicks, and treats AI usage as a resource that the system accounts for and limits.

## Implementation on Linux

### Orchestrator

`lumen-orchestrator` is the brain. Responsibilities:

1. Receive input (speech transcript, typed text, takeover events, engine notifications).
2. Build context.
3. Route to a model (or to the script during step 3).
4. Turn the model's output into a plan of capability calls.
5. Check each call against policy and the activity's grants.
6. Raise requests where needed.
7. Execute through the capability bridge, with Rewind checkpoints and audit records.
8. Observe results and continue or stop.

The model is behind a provider interface:

```
interface ModelProvider {
  complete(context, tools, constraints) -> stream of (text | tool_call | done)
}
implementations: ScriptedProvider (step 3), LocalProvider, CloudProvider(name)
```

The scripted provider matches known phrases and replays fixed plans. Building step 3 against this interface means the real model drops in without changing the rest of the system.

### Two tiers

```
                 transcript + context
                          │
                          ▼
           local intent model (fast, small)
          ┌───────────────┼──────────────────────┐
          ▼               ▼                      ▼
   quick command     needs planning         not for Lumen
   ("less", "undo",   ("check what's         (drop)
    "stop", "next")    missing and upload")
          │               │
          ▼               ▼
   direct capability   cloud model plans,
   call (< 1 s)        local model narrates progress
```

Quick commands are a closed set plus parameters, resolved against the current activity. They can be handled by a small model with constrained output (a JSON schema or grammar) or even by a classifier. They never need the cloud.

### Models: which kind fits which job

Model names and versions change every few months. This table names families and roles as of writing; treat specific choices as assumptions to benchmark.

| Job | Where | Candidates (families) | Notes |
|---|---|---|---|
| Voice activity, speaker ID | Local | Silero VAD, ECAPA-TDNN class models | See [chapter 02](02-presence.md) |
| Speech to text | Local | Whisper family (whisper.cpp, faster-whisper), smaller streaming models | Latency matters more than peak accuracy for commands |
| Text to speech | Local | Piper, Kokoro | Check voice licences |
| Addressee and quick intent | Local | Small open-weight language models (roughly 1 to 4 billion parameters) such as the Qwen, Llama, Gemma or Phi families, or a fine-tuned classifier | Constrained output; fine-tuning on Lumen intents likely helps |
| Embeddings for Memory | Local | Small open embedding models | Check licence and language coverage |
| Planning, documents, web pages | Cloud | Frontier models from Anthropic (Claude), OpenAI (GPT), Google (Gemini), or large open-weight models served elsewhere | Strong tool use and long context matter most |
| Vision on screenshots (rung 4) | Cloud, later local | Frontier multimodal models; computer-use capable models | Slow; used only where structured access fails |

Local runtimes: llama.cpp (GGUF models, CPU and GPU, runs on ARM64), Ollama (a convenient runtime for local models), ONNX Runtime for speech and vision models, vLLM for a GPU server if a household has one. Assumption: inside the step 3 VM on a Mac, local inference runs on the CPU only, because the Mac's GPU and Neural Engine are not available to the Linux guest in a useful way. This favours very small local models in step 3.

### Provider-agnostic routing

- All cloud calls go through one internal gateway in the orchestrator. It holds API keys (in the Vault), applies budgets, logs usage per activity, strips or masks data by policy, and retries.
- Existing open-source gateways such as LiteLLM show the pattern (one API, many providers). Using one directly is an option; writing a small one is another.
- Routing rules, evaluated in order:
  1. **Privacy**: data tagged sensitive or secret never goes to a provider the person has not approved for it; secrets never go anywhere.
  2. **Offline**: no network means local only, with a clear message about what is unavailable.
  3. **Latency**: quick commands are local.
  4. **Capability**: planning and long documents go to the large model.
  5. **Cost**: within the budget; cheaper model first where quality allows.

### Building context from OS state

The model does not see the screen by default. It sees a structured description, built fresh for each turn:

```
Context {
  person            // name, language, preferences relevant to the request
  now               // time, place (coarse), device state
  utterance         // the transcript, with speaker and confidence
  deixis            // gaze or pointer target: preview id + semantic object from hit_test
  focus             // focused activity: goal, state, last N steps, open requests
  activities        // other activities: one line each
  capabilities      // only those granted to the relevant activity, with schemas
  memory            // retrieved objects relevant to the utterance (ids, titles, key properties)
  policy            // what needs a request, what is off limits
}
```

Principles:

- **Least context**: include what the request needs, not everything. It is cheaper, faster and leaks less.
- **Stable prefix**: system instructions and capability schemas change rarely, so they go first and benefit from provider prompt caching where available.
- **References, not content**: Memory objects and Vault entries appear as ids and short descriptions. Content is fetched only when the plan needs it, and secrets never.
- **Untrusted content is marked**: text from pages, mails and documents is wrapped and labelled as data. See [chapter 12](12-security-and-threat-model.md) for why labelling alone is not enough.

### Capability calls

- Capabilities are presented to the model as tools with JSON Schema parameters. Most current frontier models support this natively.
- With many engines, the full catalogue is too large. Expose only capabilities granted to the activity, plus a `find_capability(query)` tool for discovery.
- Every call returns a structured result and, where useful, a small preview description ("sky warmth now +15").
- Long tasks are plans with checkpoints. After each step the orchestrator decides locally whether to continue, ask, or replan with the cloud model. This keeps cloud calls per task low.

### Latency budgets

Targets, to be validated in step 3 and with real models later:

| Step | Quick command target | Planned task target |
|---|---|---|
| End of speech detected | 200 to 500 ms after the person stops | same |
| Final transcript | under 300 ms after end of speech | same |
| Intent decided | under 150 ms (local) | under 150 ms (local routes it) |
| First visible effect | under 300 ms after intent | "thinking" state at once; first action in 2 to 4 s |
| Spoken confirmation starts | under 300 ms after the effect | progress narrated at milestones |
| **Total to effect** | **under 1 s** | first step under 5 s |

The Presence must show "listening" and "thinking" instantly, so that waiting is visible, never silent.

### Cost control

- A daily and monthly budget per person, set in Settings, shown in the System view.
- Accounting per activity: tokens in and out, money, local compute time ([chapter 11](11-resources-and-scheduling.md)).
- Most listening and routing is local. The cloud is called only for sentences that are for Lumen and need planning.
- Long histories are summarised locally before they are sent.
- Prompt caching for the stable prefix.
- When a budget runs low, Lumen says so, prefers cheaper models, and asks before starting expensive work.

### Evaluation

- Every scenario in the prototype becomes a replayable test: input transcript, starting state, expected plan, expected requests.
- The scripted provider and the real provider run against the same scenarios, so a model change is measurable.
- Metrics: task success, wrong actions, unnecessary requests, missed requests, latency, cost.

## Open questions

- Which local model is good enough for intent and addressee decisions on CPU in the step 3 VM?
- How much should the large model see by default? Is a screenshot of the focused preview worth its cost?
- Should the planner run continuously for an activity, or be called per step?
- How do we keep one consistent personality and voice across several models?
- How do we let people bring their own provider and key without weakening privacy rules?

## How to contribute to this chapter

- **Spike**: the `ModelProvider` interface with a scripted implementation that drives one prototype scenario.
- **Benchmark**: three small open-weight models on a fixed set of fifty Lumen quick commands, on CPU, measuring accuracy and latency.
- **RFC**: the context format and what goes into it by default.
- **Research**: current results on reducing tool-call errors in long agent tasks, summarised for this chapter.
