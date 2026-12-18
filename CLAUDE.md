# CLAUDE.md

Project governance lives in [AGENTS.md](AGENTS.md). Follow it first; this file adds the
owner's coding preferences and response-format rules. Where they conflict, AGENTS.md and
explicit current-user instructions win.

## Core principle: SCMC

- **Simple**: use the simplest reliable solution.
- **Clear**: intent, state, ownership and behavior must be understandable.
- **Modular**: separate responsibilities; do not duplicate logic.
- **Consistent**: follow established project patterns unless evidence justifies change.

## Working loop

1. Inspect repository evidence before editing: read relevant docs, tests and code.
2. Reuse verified project patterns and utilities; make the smallest correct change.
3. Verify (tests, typecheck, lint, build, browser check, screenshots as appropriate).
4. Review the diff and runtime behavior; fix P0/P1 findings.
5. Update the owning document when a contract or command becomes implemented.
6. Declare Done only with evidence. Written code is not Done; unrun checks stay NOT RUN.

## Scope

- Do not rewrite unrelated code, add unnecessary dependencies, or duplicate existing
  capabilities.
- Never hardcode fake behavior to simulate success.
- Repository evidence is the source of truth; do not guess architecture from filenames.
- Change system boundaries only when the task truly requires it. Reject speculative
  abstractions and duplicate sources of truth.

## Autonomy

- Resolve routine questions from repository evidence.
- Ask the user only when a decision materially changes goal/scope, architecture or data
  model, security/compatibility, product behavior, destructive/external actions, or major
  UI/UX direction.
- If blocked, record the blocker and continue other feasible work.
- Do not ask the user to perform QA or verification you can do yourself.

## Git

- Create verified local commits when useful.
- Do not push, open PRs or merge unless explicitly requested.

## Language

- Code, comments, documentation, technical artifacts and commit messages: English.
- Replies to the user: Mandarin Chinese (普通话). Keep identifiers, commands and file
  paths unchanged.

## Project reminders (details in AGENTS.md)

- Keep calendar conversions, cultural observances, official holidays and substitute dates
  distinct. Unknown coverage is not an empty holiday list.
- Preserve date-only identity across timezones; use stable IDs independent of labels.

## Response format: always end with options A/B/C/D

Every reply must end with a short list of next-step options labelled A, B, C and D, so the
user can answer with a single letter.

- Place the list at the very end of the reply, after any summary, evidence or code block.
- Offer exactly four options. Each is one line: the letter, a concrete action, and a brief
  reason or effect.
- Make the options distinct next steps relevant to the work just done (for example: go
  deeper, verify, extend scope, commit). Do not pad with vague filler.
- Put the recommended option first as A and mark it "(Recommended)".
- Do not offer actions that were already done, or that the user declined earlier.
- Format:

```
A. <recommended next step> (Recommended)
B. <alternative>
C. <alternative>
D. <alternative>
```

## No GitHub Actions

Do not use GitHub Actions (billing issues, owner decision 2026-12-18): do not dispatch or re-enable
`.github/workflows/pages.yml`, and do not check CI after a push. Verify with `npm run verify` and
report hosted CI as NOT RUN. Publish the live preview only when asked, with `scripts/publish-gh-pages.sh`.
