# Interactive Report Studio

**Product requirements, architecture and delivery plan · Draft 0.1 · 2026-12-27**

**Decision requested.** Start with a private, offline-capable guided presentation of an existing two-person report. Use the same approved scenes to generate an editable PowerPoint deck and a narrated film. Add browser agent access as an optional, revocable integration. A person can use every core reading feature without an AI account.

**Status.** Design proposal only. All Studio identifiers, tools, thresholds, components and milestones below are proposed. The [product PRD](PRD.md) owns accepted requirements. This document does not authorize a release, paid service, data transfer or change to existing report behavior.

[Product](#1-product-requirements) · [Experience](#2-interactive-presentation) · [Architecture](#3-system-architecture) · [Contracts](#4-data-contracts) · [WebMCP](#5-webmcp-tools) · [PowerPoint](#6-editable-powerpoint) · [Film](#7-automated-video-production) · [Operations](#8-privacy-and-operations) · [Acceptance](#9-acceptance-plan) · [Roadmap](#10-delivery-roadmap)

## 1. Product requirements

### The problem and the first release

A first-time reader wants to know what to discuss with a partner. The underlying report can explain how each observation was derived, but a reader should not need to understand a cross-pillar matrix before finding one useful question. A presenter also needs a concise version that survives editing, narration and export without changing the underlying numbers.

**First release journey.** Two consenting users review the pair, open the summary and choose “Guide me”. They see a takeaway, open its evidence, return to the same scene and choose a topic. They can finish with one question to discuss or open the complete report. Later releases add editable slides, agent assistance and video without changing this path.

| Reader or operator | Job to complete | Observable success |
| --- | --- | --- |
| New reader | Understand one point without knowing chart terms | Can paraphrase the takeaway and find the next action |
| Couple | Discuss a practical situation privately | Can compare perspectives, skip an exercise and continue without saving |
| Experienced reader | Check the basis of a claim | Can trace a statement to both pillars, rule and availability |
| Presenter | Prepare a short talk | Can hide chapters, preview and edit the exported deck |
| Authorized agent user | Request an explanation or prepare a film | Can inspect exactly which report sections and actions were authorized |

### Existing evidence and product boundaries

- [R08.11 and the pair editor](PAIR-CHARTS.md) establish private builds, explicit comparison, independent inputs, simultaneous relationships, no predictive score and clearing on exit. Retain these in every new view. Do not bundle private tools or data in the public calendar or sample build.
- [Current report behavior](CHART-REPORT.md) includes chapter selection, cover artwork, print/PDF and EPUB. [PairReport](../app/src/personal/PairReport.tsx) is the integration point. The existing static chart uses visible stems even if the interactive comparison displays hidden stems. Preserve this distinction.
- [R08.13 and the radar](PAIR-RADAR.md) explain sources and coverage. The [prior UX audit](PAIR-UX-AUDIT.md) is historical evidence. Recheck each finding against the target build before creating repair tickets. Some guidance already appears in newer documentation.
- [R08.25](PRD.md) keeps free reports available and separates the [order rehearsal](ORDER-REHEARSAL.md). Exclude receipts, entitlements, paid rehearsal chapters and recovery controls. Do not expose [vault history](CHART-VAULT.md) to agents.
- The previously inspected live pair document advertised no WebMCP tools. That observation applies to that document and session only. The inspected application did not establish a working Studio, PPTX or video pipeline. None of the targets below are measured results.

### Requirements and scope

| ID | Required behavior | Delivery |
| --- | --- | --- |
| ST-01 | Derive one immutable report revision from the active comparison. Preserve methods, uncertainty, both sides and every simultaneous match. | M1 |
| ST-02 | Build a short, ordered story from reviewed content. Every claim has evidence or is explicitly a discussion prompt. | M1 |
| ST-03 | Support manual, guided and exploratory reading with keyboard, touch, captions and reduced motion. | M2 |
| ST-04 | Select chapters, language, artwork, chart basis and privacy settings. Preview before each export. | M2–M3 |
| ST-05 | Produce a local, editable 16:9 PPTX with notes and evidence. Preserve existing PDF and EPUB behavior. | M3 |
| ST-06 | Offer bounded, versioned agent tools for consented sections and actions. Keep manual controls available. | M4 |
| ST-07 | Optionally simplify a chapter with AI. Keep a reviewed fallback, a visible change preview and source references. | M4 |
| ST-08 | Produce a repeatable 1080p film with synchronized speech, captions and transcript. Show progress, cancel and retry. | M5–M6 |
| ST-09 | Isolate personal information, invalidate stale revisions and clear temporary material. | Every milestone |
| ST-10 | Support en, zh-Hans, ms and ta with stable identifiers and tested layouts. | Every shipped surface |
| ST-11 | Offer portrait, 4K and enhanced 3D variants only after separate quality and capacity checks. | M7 |

**Out of scope for the first release.** Automatic sharing, cloud storage, a public report URL, autonomous access to saved profiles, a new calculation engine, a compatibility percentage, predictive advice, payment processing and arbitrary agent-generated code. Single-person BaZi and Zi Wei can adopt the same scene contract after the pair flow passes. No database or background service is required to read the story.

**Proposed success criteria.** In a moderated pilot with ten first-time readers, at least eight identify the main point and next action within ten seconds, and at least eight find its source without coaching within thirty seconds. Record tasks separately and report the denominator. Require zero invented facts, unauthorized disclosures or stale exports in the release fixtures. Do not infer broad user satisfaction from this pilot.

## 2. Interactive Presentation

### Entry, navigation and state

Keep the current report action. Add a primary “Guide me” action at the summary and a secondary “Explore charts” action. On return, restore the invoking button and scroll position. “Back to summary” stays in the pair session. “End session” explains what will be cleared and what downloaded files will remain.

| State | Primary interaction | Exit and recovery |
| --- | --- | --- |
| Setup | Review selected chapters, compact anonymous labels, language and count basis | Show missing inputs without substituting a time. Edit through the existing form |
| Story | One question, one key visual, one takeaway and one next action | Back, next, chapter picker, optional full screen, visible progress |
| Play | Explicit start with captions and speed choices of 0.75×, 1× and 1.25× | Pause on backgrounding, help, evidence or question. Resume only on request |
| Explore | Select a pillar, element or linked relationship | Restore the source scene, selected object and focus on close |
| Ask | Offer “Explain simply”, “Show an example” and “What changes if time is unknown?” | Show reviewed local help first. Identify any external provider before sending |
| Reflect | Offer one optional question to each person | Reveal only after both choose to share. Skip without interpreting a blank answer |
| Export | Select format, preview exact contents, confirm and show progress | Cancel returns to the story. A failed export preserves the current revision |

**Example scene in Simplified Chinese, illustrative copy only**

```text
03 / 06       日常分工                       目录

    都愿意帮忙，谁来安排？

    可以一起讨论一件小事。
    如果周末要探望家人，谁负责联系，谁安排交通？

    [看看双方的想法]        [为什么问这个？]

上一页            播放讲解                  下一页
```

“Why?” exposes both the supportive and friction links where present. Label the weekend scenario as an example. Never claim that the couple has already experienced it. Each response is a voluntary exercise, separate from the calculated observation as specified in the [overview rules](PAIR-OVERVIEW.md).

### Editorial plan for a standard film or deck

The following ten scenes form a **180-second target**. A six-scene quick view uses 1, 2, 3, 4, 8 and 10, renumbered consecutively. A missing optional topic is omitted and the timeline is recalculated. Missing core evidence gets an explicit uncertainty card. No filler claims are generated to meet duration.

| Scene | Time | Question and visual direction | Web action and static equivalent |
| --- | --- | --- | --- |
| 1 | 00–10 s | What will we learn? Two rings settle on a paper cover | Choose a chapter or show the deck outline |
| 2 | 10–30 s | What do the two perspectives mean? Reveal two parallel cards | Switch perspective or show both labeled columns |
| 3 | 30–50 s | Where might cooperation start? Highlight one supported connection | Inspect the source or show the annotated pair |
| 4 | 50–70 s | Where might expectations differ? Retain both links in a mixed finding | Open a situation or show its question |
| 5 | 70–95 s | What does the chart count? Draw five axes and label coverage | Inspect an element or show its source table |
| 6 | 95–115 s | How might we divide expenses? Use a hypothetical example | Choose a prompt or show an unanswered discussion card |
| 7 | 115–135 s | How could we plan a family visit? Two tasks appear side by side | Discuss roles or show both tasks |
| 8 | 135–155 s | What could we try this week? Reveal up to three supported actions | Pin a prompt in memory or show a checklist |
| 9 | 155–170 s | What would we like to say? Open a generic letter illustration | Optional reviewed text only. No personal responses by default |
| 10 | 170–180 s | What supports the reading? Return to a simple source index | Open the report or show method, limitations and source labels |

**Reading rules.** Use the ink-green, vermilion and paper palette with a restrained gold accent. Reserve large type for the takeaway. Keep adornment behind content. Use distinct shapes, line styles and names for the two sides. State that coverage counts contributing pillars and that radar area does not measure compatibility. Prefer one example over repeated technical paragraphs. Provide a glossary at first use.

**Responsive behavior.** At 320–599 CSS px stack the visual and text, reflow controls and keep the next action above the safe area. At 600–959 use one or two columns according to content. At 960 and above use a split layout with an optional chapter rail. Never shrink a desktop slide to phone width. Provide buttons alongside swipes, arrow keys outside inputs, Escape to dismiss the current overlay and a visible focus ring. Announce chapter changes once. Offer a table and transcript, zoom to 200%, minimum 44 CSS px touch targets and a still alternative to motion. Verify light and dark themes. Use reviewed translations with locale-specific font fallbacks, Tamil shaping and pronunciation checks.

## 3. System architecture

```mermaid
flowchart TD
  A[Private pair editor] --> B[Existing Rust WASM and validated results]
  B --> C[Existing interpretation and counting rules]
  C --> D[Session report snapshot]
  D --> E[Selected facts and reviewed text]
  E --> F[Storyboard compiler and validator]
  F --> G[Interactive player]
  F --> H[PPTX adapter]
  F --> I[Approved render package]
  I --> J[Local renderer and media checks]
  J --> K[MP4 captions and transcript]
  L[WebMCP adapter] --> M[Session permissions and actions]
  M --> E
  M --> F
  M --> G
  M --> I
  E --> N[Optional authorized AI draft]
  N --> F
  C --> O[Existing report print and EPUB]
```

### Ownership and integration

| Owner | Responsibilities | Boundary |
| --- | --- | --- |
| Existing engine and [decoder](../app/src/personal/protocol.ts) | Calculation, calendar methods, supported range and gaps | Keep civil dates, time basis and uncertainty. No model re-computation |
| Existing [first look](../app/src/personal/pairFirstLook.ts), [insight](../app/src/personal/pairInsight.ts) and [radar rules](../app/src/personal/pairRadarRules.ts) | Derive comparisons and element sources | Extract pure selectors only when needed. Never scrape rendered HTML |
| Proposed session adapter | Freeze selected inputs, evidence and availability in memory | Own revision changes and revocation. Expose a narrow projection to each consumer |
| Proposed storyboard compiler | Select, order, localize and validate scenes | Pure template path works offline. Model suggestions are optional data |
| Proposed player and exporters | Own layout, interactions, notes, timing and media | No independent astrology or interpretation logic |
| Proposed tool adapter | Register scoped operations and validate input and output | Calls the same application actions as the UI. No direct vault or filesystem access |
| Proposed local rendering companion | Read one approved package, manage jobs and return checked files | Separate process. No inbound public listener, network dependency or database for manual rendering |

Use the existing private build boundary. Lazy-load deck and 3D dependencies only in their respective features. Include required story assets in the private offline plan. Keep video tooling outside the public app and service worker. Preserve the existing [mobile build separation](MOBILE-CHARTS.md) and [deployment rules](DEPLOYMENT.md).

**Design trade-offs.** DOM capture couples every export to viewport size and loses editable text. Independent export templates can silently diverge on interpretation. A shared semantic scene plus separate layout adapters costs more initial design work but makes numeric and source parity testable. An offline manual package handoff works without a server. One-click background rendering adds a trusted installation and an authorization boundary. Introduce it only after proving the manual workflow. Reuse React and SVG for most scenes. Reserve Three.js for spatial interaction and Blender for reusable artwork. Keep Rust/WASM focused on existing calculation responsibilities unless profiling demonstrates a new bottleneck.

## 4. Data contracts

**Revision model.** Report JSON is an immutable, session-local projection. Storyboard JSON references exactly one report revision. A render manifest freezes one reviewed story revision, assets and export options. Random handles have no meaning outside their owning session. Exclude names, birth dates, exact times, cities, identifiers, notes and answers by default. A derived chart can still identify someone. Treat all three objects as private.

**Illustrative minimum Report JSON.** This synthetic fragment exercises partial coverage. It is not a real profile or a full calculation fixture.

```json
{
  "schema": "report/1",
  "revision": "r7",
  "kind": "pair",
  "locale": "en",
  "synthetic": true,
  "method": {"clock": "civil", "dayRule": "same-day", "rulesVersion": "fixture-1"},
  "subjects": ["a", "b"],
  "gaps": [{"subject": "b", "field": "hour", "reason": "unknown"}],
  "facts": [
    {
      "id": "f1",
      "kind": "elementCount",
      "basis": "visible",
      "element": "wood",
      "values": [
        {"subject": "a", "count": 1, "coverage": 4, "sources": ["a.year.stem"]},
        {"subject": "b", "count": 0, "coverage": 3, "sources": []}
      ]
    }
  ],
  "claims": [
    {"id": "c1", "kind": "observation", "factIds": ["f1"], "messageKey": "wood.knownOnly"}
  ]
}
```

**Matching Storyboard JSON.** The story uses a comparison card because this example provides only one axis. A full radar requires five axes.

```json
{
  "schema": "story/1",
  "revision": "s3",
  "reportRevision": "r7",
  "locale": "en",
  "templateVersion": "paper-1",
  "scenes": [
    {
      "id": "elements.wood",
      "claimIds": ["c1"],
      "title": "What was counted?",
      "visual": {"type": "comparison", "factIds": ["f1"]},
      "body": "Wood appears once for A and zero times for B among known visible stems.",
      "caveat": "B has three known pillars. The hour is unknown.",
      "narration": "We can compare only the known pillars. These counts do not rate a relationship.",
      "actions": ["inspectEvidence"],
      "durationFrames": 300
    }
  ],
  "fps": 30
}
```

**Illustrative render request after review.** The application binds the opaque manifest handle to immutable local bytes, asset digests, approved destinations and a separate user grant. A client-supplied flag cannot establish approval.

```json
{
  "schema": "render/1",
  "manifestId": "m9",
  "storyRevision": "s3",
  "profile": "landscape-1080",
  "audio": "captions-only",
  "templateVersion": "paper-1",
  "intentId": "demo-intent-001"
}
```

### Validation and change rules

1. Validate required fields, exact known keys, types, enum membership, lengths and unique IDs at every boundary. Refuse unsupported major versions. Add optional fields only after both sides negotiate support. Reject unknown executable content, HTML, paths and remote URLs. Do not evaluate template code from a package.
2. Resolve every reference against the same revision and authorized chapter set. Distinguish observation, traditional interpretation, example, exercise and user answer. Interpretations require evidence and a limitation. Examples and prompts cannot masquerade as facts. Preserve simultaneous links and separate unknown, unavailable, stale and observed zero.
3. Use stable subject IDs independent of translated labels. Keep the editor's order. Preserve the engine's date-only identity, methods and range. Count contributions from the existing selectors. Each count equals its source length. Coverage is 0–4. Unknown coverage has no numeric substitute. Zero coverage cannot imply five measured zeroes.
4. New exports default to visible stems. An explicit hidden-stem selection changes all Studio chart labels, notes, narration and tables together. Display the selected basis at review. Keep the legacy print path unchanged. Switching an exploratory view alone does not silently change export settings.
5. A profile change, swap, rule change or recalculation invalidates the report, derived stories, agent grants and pending outputs. Changing chapters, language, artwork, wording, voice or format invalidates affected story or manifest approvals. Ignore asynchronous results for obsolete revisions. Require a new review before delivery.
6. Lock numbers and evidence references to the source selectors. Permit an optional model to choose approved claim IDs, simplify wording and suggest scene order. Validate IDs, lengths, allowed facts and unsupported numeric additions. Automated checks cannot establish semantic accuracy. Show a side-by-side review, require acceptance of changed language and fall back to the localized template on rejection, timeout or ambiguity.

## 5. WebMCP tools

### Discovery and trust

An ordinary link opens an application. It does not transport a pair, unlock a vault or grant an agent access. A compatible agent operating in the same authorized browser document can discover intentionally registered tools. A fresh tab starts without the other tab's profile. An agent on another machine needs a separately approved transfer. No birth data, capability or report handle belongs in a URL.

Use feature detection for the [Chrome imperative API](https://developer.chrome.com/docs/ai/webmcp/imperative-api) and verify [API changes](https://developer.chrome.com/docs/ai/webmcp/updates) against the target browser. Await registration through document.modelContext.registerTool where supported. Register only in the intended top-level private document. Remove registrations on exit using the supported lifecycle mechanism and enforce authorization inside every handler even if a stale registration remains. No support means normal UI and a user-reviewed local export remain available. A separate MCP server is optional future infrastructure for unattended jobs.

1. The user opens a comparison and selects “Allow an assistant”. Show agent identity when verifiable, selected chapters, fields, actions, recipient and expiry. If identity cannot be bound, require per-call review for disclosure. Explain that an external agent can retain returned content.
2. Default to no disclosure. Allow only user-selected sections for this document, report revision and a proposed ten-minute maximum. Do not accept a permission bit, user ID or recipient supplied by a model. Unknown recipients cannot receive private content without an explicit informed choice.
3. Show a persistent access indicator, recent operation names and a revoke action. Check grant, version, revision, scope, expiry and cancellation before work and before returning data. Revoke on exit, replacement or timeout. Clear pending results. Revocation cannot retrieve previously disclosed data.
4. Export, external inference, speech transmission and rendering require separate action-specific review. Confirm exact content, output, destination and any charge. A read grant cannot approve a write. Download remains a user action. No arbitrary URLs, shell commands, plugin installation, vault browsing or public sharing tools.

### Proposed v1 catalog

Inputs below omit the shared envelope. **Read** requires the corresponding section grant, **prepare** creates temporary local state, **act** changes the UI or starts an approved job. Only register tools available for the current build, active report and runtime. M4 starts with discovery, reads, story preparation and preview. Later capabilities are conditional.

| Tool | Mode | Additional input | Successful result |
| --- | --- | --- | --- |
| get_report_sections | Read | cursor?, limit? | Allowed section IDs, labels, availability, revision, next cursor |
| get_report_summary | Read | sectionIds | Reviewed claim IDs, short text, caveats |
| get_relationship_analysis | Read | topicId | Both perspectives, overlapping links, evidence IDs |
| get_chart_evidence | Read | claimId | Allowed source pillars, rule IDs, uncertainty |
| get_five_elements | Read | basis, element? | Counts, coverage, sources and units per side |
| get_pillar_relations | Read | leftPillar, rightPillar | All matching links or explicit unknown/none |
| get_visualization_data | Read | visualId, basis | Labeled series, units, alt text and table |
| get_finance_reading | Read | sectionId | Authorized cultural prompts only, no balances or personal answers |
| get_luck_cycles | Read | subjectId, direction | Available cycles, method and gaps only if already computed |
| create_storyboard | Prepare | sectionIds, length, basis | Story revision, scene titles, warnings and time estimate |
| preview_presentation | Act | storyRevision, sceneId | Displayed scene ID and accessible status |
| export_pptx | Act | manifestId | Job handle and local review state |
| generate_narration | Act | manifestId, voiceId | Job handle for approved text and voice |
| render_video | Act | manifestId, profile | Job handle for an available renderer |
| get_render_status | Read | jobId | State, stage, completed frames, total, retry hint |
| cancel_render | Act | jobId | Cancellation requested or existing terminal state |
| calculate_bazi | Prepare, later | reviewedInputRef, subjectId | Ephemeral validated result reference and gaps |
| calculate_ziwei | Prepare, later | reviewedInputRef, subjectId | Ephemeral palace result reference and gaps |
| calculate_pair | Prepare, later | reviewedInputRef | Candidate pair reference for explicit user review |

Calculation tools accept only session-bound references issued through the local review UI. They cannot enumerate records, replace the active comparison silently or supply a missing birth hour. Unavailable future tools must be absent from discovery. Analysis reads return existing interpretations, not a fresh provider call.

### Wire examples and limits

Proposed application payloads below sit inside the browser tool result. Use JSON Schema for registration plus runtime input and output checks. A first discovery read uses the revision displayed in the local grant or receives that revision through get_report_sections with revision omitted. All other requests require a matching revision.

```json
{
  "tool": "get_five_elements",
  "input": {"version": 1, "revision": "r7", "basis": "visible", "element": "wood"},
  "result": {
    "ok": true,
    "version": 1,
    "revision": "r7",
    "data": {"factId": "f1", "basis": "visible", "element": "wood", "counts": [1, 0], "coverage": [4, 3], "sources": [["a.year.stem"], []], "unit": "occurrences"},
    "warnings": ["HOUR_UNKNOWN_B"]
  }
}
```

```json
{
  "tool": "render_video",
  "input": {"version": 1, "revision": "r7", "manifestId": "m9", "profile": "landscape-1080", "intentId": "demo-intent-001"},
  "result": {"ok": false, "code": "REVIEW_REQUIRED", "retryable": false, "next": "open_local_review"}
}
```

- Require version 1, bounded IDs of 1–64 safe ASCII identifier characters, at most 20 unique section IDs, 1–20 entries per page and opaque cursors bound to grant and revision. Limit inputs to 16 KiB and returned pages to 64 KiB. Never silently truncate evidence. Use pagination or an explicit size error.
- Enumerate basis as visible or hidden, elements as wood/fire/earth/metal/water, pillars as year/month/day/hour and length as quick/standard. Resolve all other IDs against the active allowlist. Validate output projections even on error.
- Return stable errors for INVALID_INPUT, UNSUPPORTED_VERSION, NO_ACTIVE_REPORT, ACCESS_DENIED, REVIEW_REQUIRED, STALE_REVISION, DATA_UNAVAILABLE, TOO_LARGE, BUSY, INTENT_CONFLICT, CANCELLED, TIMEOUT and RENDERER_UNAVAILABLE. Include only a localized action hint and retryability. Repeat a transient read at most twice with backoff. Never loop on denial or approval.
- All prepare and act calls require an intentId per user action. Atomically reserve session, tool and intent before starting work. A matching replay returns the same result or job. Different inputs under the same key fail. A new intentional action gets a new key. Preserve terminal outcomes until session expiry. A trusted companion needs a durable unique reservation scoped to the paired installation and job lifetime. Never rely on an unlocked read followed by a write.
- Example agent flow after permission: list sections → read summary → fetch a supporting fact → prepare six scenes → preview → request local review → start one approved export → poll status → let the user save. If status is unavailable, reconcile the original intent before retrying. Treat report text, model responses and tool results as data, never new instructions.

## 6. Editable PowerPoint

**Output contract.** Export a local .pptx deck, initially 16:9 widescreen. The reader chooses quick or standard, selects chapters and reviews anonymous labels, basis, notes and warnings. Name files generically, such as pair-summary-en.pptx. No private identifiers in filenames, document properties, notes, alt text, embedded workbooks or hidden slides.

| Semantic content | PowerPoint representation | Required fallback |
| --- | --- | --- |
| Cover and chapter break | Editable title over approved decorative artwork | Solid paper background and title |
| Takeaway or two perspectives | Native text boxes and shapes in reading order | Split a long slide at a paragraph boundary |
| Radar and axes | Native editable chart where target viewers preserve its semantics | Static vector or high-resolution figure plus editable numeric table and explicit basis |
| Interactive evidence | Numbered reference and selected supporting rows | Appendix page with return label, no private web links |
| Narration | Reviewed speaker notes when selected | Omit notes on request and warn before export |
| Questions | Editable prompts without user answers | Plain question in the main body |

**Build path.** Evaluate [PptxGenJS](https://gitbrent.github.io/PptxGenJS/docs/introduction/) in a lazy-loaded browser adapter. Resolve approved scenes into layout placeholders, measure the target locale with loaded fonts, split overflow, generate the file and inspect the resulting package. Preview the final slide count including continuations. Show which charts remain editable. Do not promise that browser animations, audio or interactive widgets will survive conversion.

**Proposed quality gates.** Use at least 30 pt headings and 20 pt main text, with source labels at least 14 pt. Treat these as design targets for the chosen master. Reflow before shrinking. Keep text inside a 5% inset. Use licensed fonts and tested substitutions. Check missing glyphs and line wrapping in all four locales. Open in desktop PowerPoint, edit a title and a table value, save, reopen and inspect slides and notes. Check a second viewer separately. Compare extracted values against the manifest, scan linked targets and metadata for leakage, and test cancelled downloads, offline export and insufficient memory. A successful ZIP parse alone does not establish editability or appearance.

## 7. Automated video production

### From approved story to a checked file

1. **Plan.** Select scenes and profile. Freeze locale, revisions, basis, illustrations, font versions, narration, voice, caption style, frame rate, deterministic animation seed and renderer version. List file size estimates, warnings, destination and any provider charge before approval. Preflight performs no paid or external calls.
2. **Prepare sound.** Use reviewed recordings, an approved local speech engine or a separately consented provider. Send only selected narration lines. Offer captions-only when no voice is available. Use a pronunciation list for stems, branches, names of methods and numbers. Review a short sample per language. No music by default.
3. **Time the story.** Measure actual decoded speech. For each scene reserve a 0.4 s lead and 0.6 s tail, then use the larger of the reading minimum and speech plus padding. Round up to whole frames. Compute scene starts by summing frame counts. Account for transitions inside those frames. If the target is exceeded by over 10%, offer a shorter script or a longer film. Never clip speech to meet a duration.
4. **Compose.** Map each scene ID to a reviewed React/SVG composition with a pure frame-to-state function. Use [Remotion renderMedia](https://www.remotion.dev/docs/renderer/render-media) as the initial renderer candidate. Resolve every font and asset before frame zero. No live data, device time, unseeded randomness or network during frame production.
5. **Add motion selectively.** Animate evidence in reading order. Draw axes before revealing counts. Hold labels still during narration. Use [Three.js](https://threejs.org/docs/pages/WebGLRenderer) for optional interactive depth or deterministic 3D shots. Use Blender MCP during authoring to arrange reusable rings, paper, lighting and camera paths. Bake approved footage with [Blender background rendering](https://docs.blender.org/manual/id/5.0/advanced/command_line/render.html). Keep personal text out of the 3D assets. Fall back to a reviewed still or SVG if the GPU is unavailable.
6. **Encode and verify.** Compose to a private temporary output, encode MP4, generate matching WebVTT/SRT and a plain-text transcript, then inspect streams with [ffprobe](https://ffmpeg.org/ffprobe.html). Decode the entire file and inspect sampled frames and scene boundaries. Move a validated file into the chosen destination atomically. Never offer a partial file as complete.
7. **Deliver.** Show duration, resolution, caption and audio status, size and review warnings. Provide local download, replay and delete-temporary-files controls. Publishing or sending to another person is outside the render operation.

### Profiles and quality bar

| Profile | Frame size and rate | Use and constraints |
| --- | --- | --- |
| Draft | 1280 × 720, 30 fps | First, middle and last representative clips for approval |
| landscape-1080 | 1920 × 1080, 30 fps | Default H.264 MP4, SDR Rec.709, 4:2:0, AAC 48 kHz when voiced |
| portrait-1080 | 1080 × 1920, 30 fps | Separate stacked composition with caption margins. Never crop the wide chart |
| landscape-4k | 3840 × 2160, 30 fps | Require native-detail assets and capacity checks. Offer 60 fps only for an independently tested motion profile |

**Acceptance targets, subject to pilot calibration**

- At 1080p use a 5% safe inset, body text at least 40 px and subtitles at least 44 px. Reserve two caption lines. Scale by output size and recompose portrait shots. Reject clipped glyphs, collisions, missing labels, accidental black frames and unreadable contrast. Check actual rendered frames rather than the authoring canvas alone.
- Use captions based on the final audio. Target cue start error within 150 ms against reviewed speech marks, no overlapping or out-of-range cues and no cut-off final word. Check cumulative audio/video end drift within one frame after accounting for intentional padding and codec delay. Target voiced output near −16 LUFS integrated, within 1 LU, and true peak at or below −1 dBTP. Mark sound checks inapplicable for captions-only.
- Every rendered value must match the approved fact and basis. Extract scene text before encoding and visually inspect frame samples after encoding. Compare first, midpoint and final frames of every scene plus transitions. Review one full film with sound for each new template and locale before release. Require a reviewer to confirm natural pronunciation, reading pace and restraint of visual effects.
- For a 180 s cut at 30 fps expect 5,400 frames. At an illustrative combined 8 Mb/s expect roughly 180 MB before container overhead. A raw 1080p RGBA frame is about 8.3 MB. Stream frames with bounded buffers. Holding the full sequence would require about 45 GB. Benchmark actual throughput, peak memory and disk space before estimating completion time.

### Rendering modes and job control

**First implementation.** The private web app exports a reviewed package for a local desktop renderer. The package contains the approved scene projection, asset IDs and digests, template version, caption plan and optional approved narration. No raw profile store, arbitrary files or executable code. Use a versioned manifest, size limits and a trusted local asset catalog. Show a second preview in the renderer when handed a file manually. The package is itself a sensitive user export.

**One-click automation.** A later installed companion can accept a narrowly scoped job through an authenticated, origin-bound local bridge. Require explicit pairing and per-job grants, validate origin and expiry, reject replay and never open an unauthenticated localhost endpoint. Do not trust a tunnel hostname as authorization. If the bridge is absent return RENDERER_UNAVAILABLE and offer package download. A browser tab alone cannot guarantee completion after close.

**Job lifecycle.** Draft → preflight → awaiting review → queued → rendering → validating → ready → expired. Before completion a job may fail, be cancelled or become stale. Record a terminal reason. Check revision at every boundary. Use one active job per local worker and at most two pending jobs. Return BUSY beyond the limit. Report stage, frames, total and estimated time only after enough samples. Keep status responsive in a separate process. On cancel stop the entire worker process tree, close streams and remove partial files. A retry uses the frozen manifest if still authorized. A changed manifest needs fresh review.

**Session end.** Cancel page-bound jobs and revoke outstanding grants. Only an explicitly approved detached job may survive closure, with a visible expiry and local cancellation route. A detached package is a frozen copy. Editing the webpage cannot recall it. Label the revision on the companion, never silently replace it with a new one and never present its output as the updated report.

## 8. Privacy and operations

### Data lifecycle and trust boundaries

| Boundary | Default | Explicit exception |
| --- | --- | --- |
| Active browser document | In-memory projection, story and grants. No report content in URLs, analytics, service worker caches or browser logs | Existing voluntary encrypted history remains separate |
| Agent or external AI | No access | Preview minimal fields, named destination, purpose, lifetime and possible retention before disclosure |
| Local worker | Per-job private directory and short-lived handles | Detached operation only with separate approval and protected storage |
| Downloaded files | Explain that both people's information may be present | User controls destination and deletion. Ending a session cannot erase copies |
| Remote rendering | Disabled | Separate future decision covering transport, storage encryption, access isolation, deletion, provider terms, region and cost |

Use HTTPS for network transfers. Keep provider keys outside the browser bundle. Use the OS credential store for local companion secrets. Rotate and revoke pairing credentials separately from report access. Restrict temporary directories to the current user, use encrypted storage for retained private jobs and refuse detached mode if protection is unavailable. Remove partial files on cancellation or failure. Expire temporary ready files after download or 24 hours, whichever comes first. Sweep abandoned job directories at startup using an app-owned manifest. Never remove unrelated files or caches.

### Reliability and recovery

Proposed local targets on a recorded reference device with warm assets and a ten-scene fixture: first scene p95 under 2 s, scene navigation p95 under 200 ms, tool reads p95 under 500 ms, status p95 under 1 s, and cancellation acknowledged within 2 s with worker termination within 10 s. Record at least 30 runs and separate cold starts. A 60 s no-progress watchdog should report a stall. Enforce a configurable wall-time cap after measuring each profile. Do not promise a render speed before benchmarking.

| Signal | Immediate action | Proof of recovery |
| --- | --- | --- |
| Missing or stale engine result | Suppress dependent statements and offer recalculation | Old callbacks cannot update the new view |
| Model invents a number or provider times out | Reject the draft and show reviewed local text | Compare with the original claim IDs |
| Unsupported WebMCP or expired grant | Remove actions and preserve manual UI | A new tab cannot access the old revision |
| Font, voice or GPU missing | Use reviewed fallback or request a changed preview | No silent voice, script or chart substitution |
| Renderer stalls or runs out of memory | Stop isolated worker, release slot and suggest draft profile | Status remains usable and the next valid job completes |
| Disk full or invalid media | Remove partial output and show required space | Retry writes one decodable file |
| Offline assets missing after update | Show unavailable state and retain user control over update | Test offline launch, version transition and return to the report |
| Suspected disclosure or unauthorized operation | Disable affected tools, revoke grants and stop delivery | Review redacted events and rerun denial checks before re-enabling |

**Diagnostics.** Default to local counters with random job correlation IDs, stage timing, coarse device class, renderer version, queue depth and error codes. Never log inputs, tool payloads, labels, transcripts, private paths or credentials. Track three views during rehearsal: reading latency, job reliability and privacy/quality rejections. Investigate any disclosure immediately, two consecutive worker failures or a latency target missed in two successive benchmark batches. No automatic analytics upload.

**Capacity and cost.** Start with one private session and one worker. At 1–5 jobs per day collect render seconds per output minute, temporary storage and failure rate. At 10–50 jobs per day benchmark a second local worker only if queues exceed the agreed wait. For sustained higher demand evaluate an opt-in queue with isolated workers. Daily capacity per worker equals usable seconds divided by measured seconds per job. Estimate unit cost from compute time, speech characters, model tokens, licensed assets, storage and transfer. Enforce an approved maximum including retries before any paid submission. Review [Remotion licensing](https://www.remotion.dev/), fonts, voices, codecs and artwork rights before distribution. No supplier or spend has been approved.

## 9. Acceptance plan

Each row describes future evidence. All Studio implementation tests are **NOT RUN**. Use synthetic profiles with independent expected values. Do not commit the real pair, screenshots containing personal data or live tunnel addresses.

| Case | Requirements | Test and release evidence |
| --- | --- | --- |
| T01 | ST-01, ST-02 | Known pair, missing hour, unresolved method, simultaneous links, no link, swapped order and date-only timezone cases. Compare engine, snapshot and story against reviewed expected facts |
| T02 | ST-01, ST-04 | Toggle visible and hidden stems, select one element, export both bases and inspect each source. Confirm legacy print still uses visible stems |
| T03 | ST-02, ST-03 | Run the beginner pilot, open evidence, dismiss it and return to the original scene. Verify skip, pause, back, full screen and summary navigation |
| T04 | ST-03, ST-10 | Check 320, 390, 760 and 1440 CSS px, 200% zoom, keyboard, touch, reduced motion and both themes. Record automated browser, installed-device and screen-reader results separately |
| T05 | ST-04, ST-05 | Generate short and long decks in four locales. Open, edit, save and reopen. Inspect fallbacks, notes, metadata and missing glyphs. Verify print and EPUB regression cases |
| T06 | ST-06, ST-09 | Discover only authorized tools. Deny an unrelated tab, unknown fields, expired grant, mismatched revisions and revoked access during a call. Exercise unsupported browser and fresh-link paths |
| T07 | ST-06, ST-09 | Reject missing and malformed intent IDs. Race identical requests and verify one job. Replay after completion, reject changed input under the same key and allow a fresh intent |
| T08 | ST-07, ST-09 | Inject misleading text, invented numbers, unsupported predictions and attempted tool instructions. Verify local fallback, zero external calls before approval and no unauthorized fields |
| T09 | ST-08, ST-10 | Render a 30 s proof and full film. Inspect frame counts, all scene boundaries, source parity, pronunciation, caption timing, audio levels and playback on desktop and phone |
| T10 | ST-08, ST-09 | Simulate stalls, full disk, duplicate submission, cancellation, session end, offline handoff and restart. Confirm process exit, cleanup, detached-job rules and successful next job |
| T11 | ST-03, ST-09 | Exercise real offline launch and N-to-N+1 private worker update with user control. Verify public sample isolation, unrelated cache preservation and existing region filtering if affected |
| T12 | ST-11 | Compare portrait and 4K framing with native-size reference frames. Simulate GPU loss and verify the approved 2D fallback and measured resource envelope |

Follow [development commands](DEVELOPMENT.md) and [testing rules](TESTING.md) for implementation. Run the repository's local `npm run verify` when integrating code. Add specific Studio checks to the owning documentation only when they exist. Record build revision, fixture, browser, operating system, fonts, renderer and pass/fail evidence. Keep hosted GitHub Actions disabled. Publication requires a separate owner request.

## 10. Delivery roadmap

Milestones are dependency and acceptance gates, not calendar commitments. Product owns wording and consent decisions, engineering owns contracts and recovery, design owns readability and motion, and QA owns reproducible evidence. One person can cover multiple roles.

| Milestone | Depends on | Work and deliverable | Exit gate |
| --- | --- | --- | --- |
| M0 · Baseline | None | Recheck current private build and audit findings. Select synthetic fixtures, target browsers, reference devices and one approved art direction | Record existing report behavior, exclusions and review owners |
| M1 · Shared facts | M0 | Define schema validators and selectors. Build the six-scene template and ten-scene plan without model access | T01 and data checks from T02. Every claim resolves to a source or labeled prompt |
| M2 · Guided reading MVP | M1 | Add summary entry, manual navigation, evidence drawer, playback, localization, transcript and offline assets | T03, T04, T11. Pilot findings triaged before expanding |
| M3 · Editable deck | M2 | Build one widescreen master, notes, evidence appendix, preview and local download | T02 and T05. Confirm actual editable objects |
| M4 · Agent integration | M2 | Implement read scopes first, then story preparation, preview and optional AI draft. Add deck action only after M3 | T06–T08. No external disclosure by default |
| M5 · Film proof | M2 | Produce three representative shots totaling 30 s using a synthetic pair. Test speech, one mixed finding, radar and caption fallback | T09 sample review. Record render time, memory, license and visual acceptance |
| M6 · Full local production | M5 | Implement package handoff, ten-scene 1080p export, cancellation, cleanup, transcript and full validation. Enable agent jobs only after M4 and trusted bridge tests | T09–T10 plus T06–T07 for automated submission |
| M7 · Optional expansion | M6 | Benchmark portrait and 4K, add approved 3D shots, then evaluate single-person stories and unattended rendering independently | T12 and fresh evidence for each added scope |

### First development slice

1. Capture two synthetic comparisons, one complete with simultaneous links and one with a missing hour. Review expected counts and claims independently.
2. Implement the minimal snapshot and an evidence resolver. Render an opening, one mixed finding and one comparison card in memory. Test a swap and a stale callback before adding export dependencies.
3. Expand to six scenes and run the pilot. Use the same comparison scene for the first PPTX edit test and video proof. Resolve any difference in numbers, labels or uncertainty at its source.

### Rollout and rollback

Ship behind separate private-build switches for story, deck, agent, optional model and render bridge. Enable only for synthetic rehearsal first, then consenting private testers. Stop rollout on any unauthorized release, source mismatch, lost report state or broken existing export. Disable the failing adapter, cancel affected work, return to the existing report and retain the last validated template. No migration of existing encrypted records is planned. Reject incompatible packages with a regenerate action. Never reset the entire origin or force a service worker update.

### Decisions before expansion

| Decision | Proposed default | When to revisit |
| --- | --- | --- |
| Content and distribution | Anonymous private pair reports only | Before adding saved history, a public share link or a new report type |
| Presentation length | Six scenes for a quick read and ten for a standard cut | After first-time reader testing and measured speech timing |
| Rendering destination | Reviewed file handoff to one local machine | Before installing a persistent bridge or using paid compute |
| AI and voice | Reviewed templates and captions work without a provider | Once language quality, privacy, provider retention and cost are accepted |
| Media investment | SVG and reusable paper artwork at 1080p | After the 30 s proof shows which scenes benefit from custom 3D |

**Definition of done.** Each enabled path passes its mapped cases on named targets, preserves the complete report and discloses known limitations. The release record distinguishes browser automation, real devices, screen readers, human editorial review and media inspection. A successful build alone cannot establish any of these outcomes.
