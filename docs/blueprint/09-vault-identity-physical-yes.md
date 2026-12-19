# 09. Vault, identity and the physical yes

Status: **Draft**

## The idea

### The Vault

One place for everything secret or official: passwords, passkeys, payment cards, ID numbers, scans of passports and certificates, the accounts you have at every website.

- It fills itself. When you sign up or log in somewhere, the login is stored. When you scan a document, it is filed as what it is.
- Lumen uses the Vault to log in and fill forms for you. **The AI never sees a secret.** The Vault types it straight into the page or app.
- Opening the Vault yourself, or using a payment card, needs a physical yes.

### Identity

- Each person on the computer has their own account, Memory, Vault and voice profile.
- Sign-in uses face, fingerprint or a passkey. A password remains as a fallback.
- **Voice identifies, it never authorises.** Lumen recognises who is speaking to pick the right person's Memory and to ignore other people. It never treats a voice as permission to pay, delete or share.

### The physical yes

Serious steps (pay, book, submit, sign, delete outside Rewind, share private data, open the Vault) need a confirmation that requires a body or a hand:

- a fingerprint on the reader,
- a face or eye scan,
- a passkey or security key touch,
- or a click on the request card.

Saying "yes" is never enough on its own for these.

## How it differs from today's operating systems

- **Password managers** fill logins. An agent that reads the screen or the page can usually read what was filled. That is starting to change for browsers: 1Password fills logins for agents [on Browserbase](https://1password.com/blog/closing-the-credential-risk-gap-for-browser-use-ai-agents) and [in Claude](https://1password.com/press/2026/july/1password-for-claude) without the model seeing the password, after the person approves each fill. Assumption: outside the browser, nothing comparable is widely available.
- **Confirmation dialogs** today are drawn by apps or websites. An agent that can click can also click "Confirm". Agents typically ask in their own chat or pause before sending or deleting, which the agent's own product controls. Apple's App Intents can [ask for confirmation through Siri](https://developer.apple.com/videos/play/wwdc2026/343/), but only for actions an app exposes as intents.
- **Biometric prompts** on phones and some desktops come from a trusted system component, but are used mostly for unlocking and payments, not for every serious action an agent might take.
- **Lumen** separates three things the agent must never have: the secret itself, the ability to draw the confirmation, and the ability to give the confirmation.

## Implementation on Linux

### Vault service

- `lumen-vault` runs as its own service, as a separate Unix user or with strong sandboxing, with no network access.
- Storage is encrypted. The key is unlocked at sign-in and sealed to the machine's TPM 2.0 where available (systemd-cryptenroll and the tpm2 tools show how this is done on Linux). In the step 3 VM, a software TPM (swtpm) stands in.
- Compatibility: implementing a subset of the freedesktop **Secret Service API** (the D-Bus interface used by GNOME Keyring and KeePassXC) lets existing Linux apps store and read their own secrets through the Vault. Access from apps is limited to the secrets they created.

### How secrets reach a target without the model

```
model plan:   fill(field=#password, value=vault:login/immigration-office)
                                  │
                                  ▼
capability bridge: policy check, audit
                                  │
                                  ▼
lumen-vault: is the target origin https://<the stored origin>?
             is this activity granted this secret?
             does this secret need a physical yes?
                                  │
                                  ▼
lumen-vault types the value into the target directly
  web:     through the browser's automation channel (CDP Input or DOM set)
  rung 1, 2: through the engine's secret-input capability
  rung 3, 4: through the virtual keyboard of that engine's hidden display
                                  │
                                  ▼
model sees: "filled #password from vault:login/immigration-office"
```

The model chooses which reference goes in which field. It never sees the value. Origin binding (the same rule password managers use) stops a phishing page from receiving a secret stored for another site.

Logs and transcripts carry the reference, never the value. Screenshots sent to a vision model mask fields that the Vault filled.

### Passkeys

- For websites, the Vault acts as the authenticator for WebAuthn, with the physical yes as user verification.
- Linux does not have one standard platform authenticator service for all browsers today (assumption; check the current state of browser and desktop passkey support on Linux). Options: the browser's own passkey support, a Lumen authenticator exposed to the automated browser, or external FIDO2 security keys through libfido2.
- Proposal: external FIDO2 keys work from day one; a built-in Lumen authenticator is an RFC.

### Biometrics on Linux

- **Fingerprint**: fprintd (D-Bus service) with libfprint drivers, integrated with PAM. Device support varies by sensor.
- **Face**: Howdy is an open-source face sign-in for Linux using infrared cameras. Assumption: face sign-in on Linux is weaker against spoofing than platform solutions with dedicated secure hardware; we should not treat it as equal to a fingerprint or a passkey until proven.
- **Security keys**: libfido2 and pam-u2f.
- Where the biometric match happens matters. Some sensors match on the chip; others send images to the host. Assumption: most Linux fingerprint setups match on the host. Document per device.
- In the step 3 VM, biometric hardware is simulated or passed through over USB.

### The trusted path for the physical yes

The physical yes is only meaningful if nothing else can fake the question or the answer.

1. **The question is drawn by the compositor**, in the trusted layer ([chapter 06](06-shell-and-compositor.md)), from structured data: action, amount, recipient, what will be sent. Not from free text written by the model or the page.
2. **The answer comes from real hardware.** The compositor accepts the click only from physical input devices (libinput), never from virtual pointers, libei or any synthetic source. Fingerprints and passkeys come from their own services.
3. **The yes is bound to the exact request.** The compositor hashes the structured request and the Vault or policy service issues a one-time approval token for that hash. The capability bridge executes the serious capability only with a valid token, and only once. If the plan changes (a different amount, a different recipient), the old yes is void.
4. **Visual cue only the system can draw.** While a trusted request is shown, a system-owned cue (for example a change in the Presence) appears that no app surface can reproduce.

polkit, the Linux framework for authorising privileged actions, is a useful model for the policy side (actions with declared defaults, an agent that asks the person). Assumption: Lumen will need its own agent and its own action set rather than reusing polkit directly.

### Identity and accounts

- One Linux user per person. Homes encrypted per person (systemd-homed or fscrypt).
- Sign-in through PAM with fprintd, Howdy, pam-u2f or a password.
- Voice profiles are stored in the person's home and used only to route speech to the right person or to ignore it.
- **Guest** voices get general help (time, weather, open web answers) and nothing private.

### Document tiers

Official documents are needed for tasks (checking that all documents for the citizenship application are present) but are also sensitive.

| Tier | Example | Model access |
|---|---|---|
| Secret | Password, card number, PIN | Never. Reference only. |
| Sensitive | Passport scan, residence permit, tax ID | Metadata (type, expiry, issuer) visible. Content to the local model only, or to the cloud model with a per-activity consent request. |
| Personal | Address, date of birth | Visible to the model within the activity's grants. Highlighted when shared. |

## Open questions

- How do we make the physical yes fast enough that people do not resent it, while keeping it meaningful?
- Should a click count as a physical yes at all, or only biometrics and passkeys for the most serious steps (payments above a limit)?
- How does a child profile get a parent's yes when the parent is not at the computer?
- How do we import from existing password managers safely?
- What is the recovery path if the TPM or the machine is lost?

## How to contribute to this chapter

- **Security review**: attack the trusted path design above and write down every way to fake a yes.
- **Spike**: a minimal Vault that resolves `vault:` references and types into a Playwright-driven page with origin checks.
- **Spike**: fprintd in a VM with a passed-through USB reader, wired to a test approval token.
- **RFC**: the approval token format and how the capability bridge verifies it.
