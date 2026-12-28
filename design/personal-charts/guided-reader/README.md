# Guided reader and pair board

[R08.30](../../../docs/PRD.md#r08-personal-charts) · [Reading and comparison](../../../docs/PAIR-CHARTS.md#reader-and-pair-board) · [Appearance](../reader/README.md) · [Reproduce](../../../docs/DEVELOPMENT.md#guided-comparison-checks)

## Before each change

Start from a capture of the affected state. Generate a proposed screen with
Codex Image Generator before changing its layout. Use the same question,
two chart records and viewport to check the result in the app. Keep the
[reference prompts](prompts.md), the target and the result separate. A
generated label, interpretation or calendar value is never a test oracle.

| Existing screen | Generated target | Check in the app |
| --- | --- | --- |
| [Earlier reader](before-mobile.png) | [Mobile](target-mobile.png) | [Reading](actual.png) and [two different signals](actual-step2.png) |
| [Previous hierarchy](../reader/README.md) | [Large screen](target-desktop.png) | [Full-width reader](desktop-real.png) and [board with the second question highlighted](iris-board-guide.png) |
| [Optional question flow](../../../docs/PAIR-CHARTS.md#optional-local-question) | [Disclosure and question](target-live.png) | [Review the excerpt before sending](live-preview.png) in an isolated local fixture |
| [Crowded board](before-iris-board-mobile.png), [annotation](before-guide-dark-2.png), [long translation](before-ta-reader-2.png) | [Narrow-screen refinement](target-compact.png) | [Both actions visible](iris-board-mobile.png), [specific signs](guide-dark-2.png), [Tamil caption](ta-reader-2.png) |
| [Reader behind navigation](before-safari-simple.png) and [board behind navigation](before-safari-board.png) | [Visible Safari toolbars](target-safari.png) | [Reader](safari-reader.png) and [board](safari-board.png) in the same iPhone 17 simulator. Adjacent actions wrap when translations need the space. |

## Reading order

1. Start with a plain-language question and a short answer. The aim is
   optional. The default does not assume that the people know each other.
   For an introduction, ask both people privately whether they would welcome one.
2. Show what can be read from the current chart and offer a question to
   check in real life. Keep formal terminology in the evidence. A sign
   pairing cannot predict a decision.
3. Let a reader compare both sides without entering data again. The board
   uses one topic at a time. Advanced controls keep the two independently
   selected positions visible. The guide marks the live text on screen and
   the caption changes with the comparison. Keyboard users can pause, move
   in either direction and dismiss it. Reduced motion starts paused.
4. On narrow screens preserve the text size. Let the question wrap and
   allow the caption to scroll when space is limited. Check the active
   line against the header, guide and bottom navigation. Closing guidance
   returns focus to its trigger.

## Fixtures

The built-in sample compares Singapore on 1990-05-15 at 09:30 with
Kuala Lumpur on 1993-05-04 at 16:00. The example checks a pairing on
both signs. A second synthetic pair compares Johor Bahru on 1992-06-18
at 09:20 with Singapore on 1994-11-29 at 15:45. Its day and hour
comparisons point in different directions. The reader should link to
both pieces of evidence. Use the actual chart engine for these records.
All times are local. No customer records are used.

The optional question screenshot uses a local test double. It shows
what a reader can review before sending. It contains no provider reply.
See the [verification record](../../../docs/TESTING.md#guided-comparison-verification)
for the limits of the checks.

## Assets

The [guide portrait](../../../app/src/personal/guide-portrait.webp)
is a 26,032-byte WebP of an original gold particle silhouette created
with Codex Image Generator during the concept pass. The reader reuses
the [cranes](../couple-cover.md). Only the optimized application assets
are imported by the app. The reference boards and screenshots stay here.

The [guide artwork](../../../app/src/personal/pairGuideArt.ts) and
[annotation geometry](../../../app/src/personal/guideMark.ts) are drawn
in the browser. The [board](../../../app/src/personal/PairBoard.tsx)
keeps its drawings decorative and its prompts in accessible HTML.
Colors follow the shared chart palette. Check the [design rules](../../../docs/UI-STANDARD.md)
when changing theme, spacing or type.

## Chart-specific comparison

[Previous board](safari-board.png) · [Visual reference](target-signals.png) · Chrome captures for [two matches](sample-match.png) and [opposite branches](sample-clash.png).

For two synthetic pairs the opening differed across all five purposes. Board questions and takeaway paragraphs excluding labels and the bold evidence line differed in 15 of 20 purpose/topic comparisons. The long-term topic shared the same hour branch relationship. This measures copy variation for these fixtures only.

## Reading across positions

[Before](sample-match.png) · [Layout reference only](target-contrast.png) · [Reader A](reader-context-0.png) · [Board A](board-context-0.png) · [Reader B](reader-context-1.png) · [Board B](board-context-1.png)

The implemented copy avoids the predictions in the visual reference. Chrome at 390 × 844 compared two synthetic charts with the same hour branches. The explanation paragraph differed in all four topics across the two charts. All five purposes were exercised. They reuse the same chart evidence, so these are four independent topic comparisons. This is a regression check, not a validity study.
