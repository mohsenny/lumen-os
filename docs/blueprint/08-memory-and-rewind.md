# 08. Memory and Rewind

Status: **Draft**

## The idea

### Memory

Memory holds everything the person saved, watched, made, bought and decided, stored as **things**: a recipe, a booking, a photo set, a contract, a residence permit. Each thing knows where it came from.

- **Folders exist only as a view** you can ask for. You find things by asking ("the hotel we liked in Porto last year").
- Things file themselves. A scanned document is filed as what it is ("residence permit, valid to 2028").
- You can **see** what Lumen remembers, **correct** it and make it **forget**.
- Memory is quiet. It is there when you ask, not on display.

### Rewind

A snapshot is taken before every change, in every app. "Go back to how the photo looked before the sky edit" works, and so does "undo everything you did in the last ten minutes" or "undo just the theme".

Things that left the computer cannot be rewound: a sent message, a payment, a submitted form. Rewind says so clearly, before the step (in the request) and after (when someone asks to undo it).

## How it differs from today's operating systems

- **Files and folders** are the source of truth today. The person is the index. Search tools index file names and contents, but do not know what a file *is* or where it came from.
- **Undo** is per app and usually lost when the app closes. Some agent tools keep their own checkpoints (coding agents such as [Claude Code](https://code.claude.com/docs/en/checkpointing) can rewind the files they changed), but only for their own actions. System backups (Time Machine, File History, Linux snapshot tools such as Snapper or Timeshift) work at file or volume level on a schedule, not per action.
- **Assistant memories** today are notes about the person and references to past chats ([ChatGPT memory](https://help.openai.com/en/articles/8590148-memory-faq)), kept by one assistant for its own use.
- **Lumen**: things with types and provenance are the source of truth, files are one representation. Every change by any activity is preceded by a snapshot and recorded in history, so undo is system-wide and selective.

## Implementation on Linux

### Memory: the object store

```
Object {
  id                    // stable, content independent
  type                  // photo, document, booking, recipe, contact, scan, ...
  title
  properties            // typed fields: expiry date, amount, people, places
  representations[]     // blobs: original file, preview image, extracted text
  provenance {
    source              // url, app, device, person, activity id
    derived_from[]      // other object ids
    created_by          // person | activity id
    created_at
  }
  sensitivity           // ordinary | personal | secret (secret lives in the Vault)
  owner                 // person id
  versions[]            // version ids, each pointing to blobs
}
```

Components and trade-offs:

- **Blobs**: content-addressed storage (the hash of the content is the name). Immutable blobs make versions cheap and deduplicate copies. Each version points to blobs; editing creates new blobs.
- **Metadata**: SQLite is the natural first choice: one file per person, transactional, well understood, and easy to snapshot.
- **Full-text search**: SQLite FTS5 keeps it in one database; Tantivy (Rust, Lucene-like) scales further.
- **Search by meaning**: embeddings from a local embedding model, stored with a vector index. Options: sqlite-vec (stays in SQLite), LanceDB (embedded, columnar), Qdrant (a separate service). Proposal: sqlite-vec first, for simplicity; revisit at scale. Hybrid ranking (full text plus vectors plus recency and provenance) usually beats either alone.
- **Typed extraction**: when a thing arrives, a model extracts its type and key properties. Sensitive documents are processed by the local model only, unless the person allows otherwise.
- **Provenance model**: W3C PROV is a useful reference vocabulary for "this was derived from that, by this activity, at this time".
- **Files for apps**: engines still need files. Memory exposes objects to a sandbox as files through bind mounts or a FUSE view, and imports new or changed files back as new versions.
- **Encryption at rest**: full-disk encryption (LUKS) as the base; per-person encrypted homes (systemd-homed or fscrypt) so one person's Memory is not readable by another's session.

### Forgetting

"Forget this" must really forget, including from search indexes, embeddings and snapshots. Snapshots are the hard part, because they are read-only by design. Proposal: **crypto-shredding**. Each object's blobs are encrypted with a per-object key kept outside the snapshots. Forgetting destroys the key; old snapshots still hold ciphertext that nobody can read. Indexes and embeddings are deleted directly.

### Rewind: three levels

| Level | What | How |
|---|---|---|
| **Object versions** | Things in Memory | Every write creates a new version. Restoring is pointing back. Instant and precise. |
| **File system snapshots** | Engine working directories, settings, everything not in Memory | btrfs snapshots of per-activity subvolumes before each change |
| **Engine state** | State that lives inside a running app | The engine's own undo or save, through the capability bridge's `checkpoint()` and `restore()`; VM snapshots for Windows and Android sandboxes |

### btrfs

- A btrfs **snapshot** of a subvolume is instant and copy-on-write: it costs almost nothing until data changes.
- **Per-activity subvolumes** keep snapshots small and let one activity be rewound without touching others.
- **Reflink copies** (`cp --reflink`) clone single files without copying data, for snapshots finer than a subvolume.
- [Snapper](http://snapper.io/) (from openSUSE) automates snapshot creation and cleanup and is a useful reference.
- Retention: keep every snapshot for the current day, then thin out (hourly, daily). Disk use is bounded by a quota and shown in the System view.
- Alternatives: ZFS has excellent snapshots but is not in the mainline kernel because of licence incompatibility; it is a viable choice only as an out-of-tree module. bcachefs has snapshot support but was [removed from the mainline kernel](https://lwn.net/Articles/1040120/) in Linux 6.18 and now ships as an out-of-tree DKMS module, so it is not a base to build on. LVM thin snapshots work on any file system but are block-level and coarser.
- Consistency: SQLite databases inside a snapshot need a checkpoint first (or the SQLite backup API) so the snapshot is not taken mid-write.

### Rewind requests

"Undo just the theme" requires knowing which change was "the theme". That comes from the activity history ([chapter 04](04-activities-and-previews.md)): each step records the capability called, a human-readable description, and the snapshot taken before it. Selective undo then means:

1. Find the step or steps that match the request.
2. If later steps do not depend on them, restore only the affected objects or properties (the theme, not the charts). This needs engine support for fine-grained restore, or a re-apply of later steps on top of the earlier snapshot.
3. If they do depend, say so and offer the choices.

Selective undo is the research-grade part. Full rewind to a point in time is the easy part.

### What cannot be rewound

- Anything that **left the computer**: sent messages, submitted forms, payments, uploads, posts, calls to outside services.
- Anything **seen or heard** by someone else.
- **Time-bound effects**: a missed deadline, an expired session.

For these, the capability's effect class is `outward` or `irreversible` ([chapter 05](05-engines-and-sandboxes.md)), the request says "this cannot be undone", and after the fact Rewind can offer a compensating activity ("ask the airline to cancel the booking") but never claims the step was undone.

## Open questions

- How fine-grained can snapshots be before cost (disk, latency) hurts? One per capability call is the target. Is that realistic for fast slider drags? Proposal: coalesce rapid changes to one snapshot per second per activity.
- How do we extract types and properties from documents reliably without sending them to the cloud?
- How do we present "what Lumen remembers" so people can actually review it?
- How long should Memory keep things by default? What is the default retention for each type?
- How do Memory and the Vault split official documents (a passport scan is both a document and a secret)?

## How to contribute to this chapter

- **Spike**: btrfs per-activity subvolumes with a snapshot before each change, on the step 3 VM. Measure snapshot latency and disk growth for a hundred small edits.
- **Spike**: an SQLite plus sqlite-vec prototype for Memory with hybrid search over a few hundred invented objects.
- **RFC**: the object schema and provenance model.
- **Research**: selective undo in collaborative editors and version control; what transfers to Lumen.
