# 07. The web agent

Status: **Draft**

## The idea

The browser looks familiar: tabs, an address bar, pages. The difference is what you ask for. Not "go to this URL" but "apply for the parking permit for our street", "book the cheapest direct flight to Lisbon on the 14th, aisle seats", "find out why my last bank transfer was returned".

- Lumen opens the pages in a **visible tab** and works in them. You see it scroll, fill and choose, at reading speed, with a caption of what it is doing ("Filling in your address from Memory").
- Anything personal it fills in is **highlighted**, so you see what it shared.
- **Logins** come from the Vault. The AI never sees the password.
- **Payments and final submissions** are requests with a physical yes. The page waits for you.
- **Takeover**: click in the page and you drive. "Carry on" hands it back.
- Many tasks need no page at all ("what time does the pharmacy close?"). Then you see only the answer and where it came from.

The citizenship application in the prototype is the reference scenario: check scanned documents against a checklist, log in from the Vault, upload, ask for the physical yes, then start a follow-up activity.

## How it differs from today's operating systems

- **Browsers** today wait for the person. Autofill fills known fields; password managers fill logins.
- **Agentic browsers and browser agents** drive pages for you: [auto browse in Chrome](https://blog.google/products-and-platforms/products/chrome/gemini-3-auto-browse/), [Perplexity's Comet](https://www.perplexity.ai/comet), [Claude in Chrome](https://support.claude.com/en/articles/12012173-get-started-with-claude-in-chrome). OpenAI [retired its Atlas browser](https://help.openai.com/en/articles/20001371-evolving-atlas-into-chatgpt-for-browser-based-agentic-work) in August 2026 and moved its browser agent into ChatGPT. Secrets and confirmations are handled per product: auto browse pauses for confirmation before purchases and can use Google Password Manager with your permission, and password managers have started to fill logins for agents without the model seeing the password (1Password does this [for Browserbase](https://1password.com/blog/closing-the-credential-risk-gap-for-browser-use-ai-agents) and [for Claude](https://1password.com/press/2026/july/1password-for-claude)).
- **Lumen**: the web agent is one engine among others, under the same rules as every activity. Secrets go from the Vault to the page without passing through the model. Confirmations are drawn by the compositor, not by the page or the agent. Everything the agent typed is highlighted and logged.

## Implementation on Linux

### Browser engine

| Option | Control interface | Notes |
|---|---|---|
| **Chromium** | Chrome DevTools Protocol (CDP), usually through Playwright or Puppeteer; WebDriver BiDi | Most mature automation. Most sites are tested against it. |
| **Firefox** | WebDriver BiDi; Playwright support (through its own patched Firefox build) | Good alternative for engine diversity. Firefox [removed its CDP support](https://fxdx.dev/cdp-retirement-in-firefox/) in version 141 (2025); WebDriver BiDi is the way in. |
| **WebKit (WPE or WebKitGTK)** | WebDriver; Playwright ships a WebKit build | Lightweight, embeddable. |

Proposal: Chromium driven through CDP for the first version, because tooling and site compatibility are best. Keep the agent's actions in an engine-neutral format so Firefox can follow.

The browser runs in its own sandbox per web activity: its own profile, its own network namespace, and only the cookies and sessions that activity needs.

### How the agent sees the page

In order of preference:

1. **Structured DOM and accessibility tree** from CDP: roles, labels, values, bounding boxes. Compact and precise. Most modern agents use some form of this.
2. **Screenshot plus vision** for canvases, images of text and broken markup.
3. **Both**, aligned by bounding boxes, so the model can refer to elements by id rather than by pixel.

Actions are high-level and checked: `fill(field_id, value_ref)`, `click(element_id)`, `select(element_id, option)`, `upload(field_id, object_id)`, `navigate(url)`. The bridge resolves ids to real elements and refuses actions on elements that are not visible or not enabled.

### Visible, at reading speed

- The agent acts in a visible tab, rendered as the activity's preview. The person can watch or ignore it.
- Actions are paced so a watching person can follow (scroll, then fill, then move on). Pacing is a setting; for background activities nobody is watching, so it can run at full speed.
- A caption above the preview says what is happening in plain words.

### Filling from Memory and the Vault

- **Memory** provides ordinary personal data (address, date of birth, document scans) as object references. The model decides which reference goes in which field. The bridge inserts the value. Each filled field is highlighted and listed in the activity history ("shared: address, date of birth").
- **Vault** provides secrets (passwords, card numbers, ID numbers). The model only ever sees a placeholder such as `vault:login/immigration-office`. The Vault service resolves it and types the value into the page directly through CDP, after checking that the page's origin matches the origin stored with the secret. See [chapter 09](09-vault-identity-physical-yes.md).
- **Passkeys**: WebAuthn ceremonies are handled by the Vault as the authenticator, with the physical yes as the user verification step.

### Requests

The web agent raises requests for:

- logins that need a second factor the Vault cannot complete;
- choices the person must make (which flight, which seat);
- missing information;
- every **outward or irreversible step**: pay, book, submit, sign, send.

The agent detects that the next action is serious from the action itself (a submit on a payment form), from the page (labels like "Pay", "Submit application"), and from the activity's plan. When in doubt it asks. The request card shows exactly what will happen, using data from the page, not words generated by the model alone ("Submit 6 documents to the immigration office").

### Takeover

- Any click or key press inside the web preview is takeover. CDP input from the agent to that tab stops at once.
- The person can then browse normally. On "carry on", the agent reads the current page state again and describes what changed.

### Prompt injection

Web pages are the main source of hostile text. Rules (detail in [chapter 12](12-security-and-threat-model.md)):

- Page content is data. Only the person gives instructions.
- A web activity's grants are narrow: the sites it needs, the Memory objects it needs, no access to other activities' data.
- Navigating to a new site outside the activity's plan, or sending data to a site that did not ask for it in a form field, needs a request.
- Values the agent types are checked against their source: a field filled with something that did not come from the person, Memory or the Vault is flagged.

## Open questions

- How do we detect "this click will pay" reliably across sites that label things badly?
- How do we handle CAPTCHAs and bot detection? Proposal: the person solves them through takeover; Lumen never tries to defeat them.
- Should web activities share a logged-in session (one profile) or have one profile each?
- How do we show "what was shared" in a way people actually read?
- How do terms of service of sites treat automated use on behalf of a person? Needs legal input, not engineering.

## How to contribute to this chapter

- **Spike**: a Playwright script that fills the fake citizenship form from the prototype using placeholder references, with values inserted by a separate process. This is milestone 4 in miniature.
- **Research**: compare how current open-source browser agents represent pages (DOM, accessibility tree, screenshots) and summarise what works.
- **RFC**: the web action vocabulary and how serious steps are detected.
- **Design**: the highlight for filled personal data and the "what was shared" summary.
