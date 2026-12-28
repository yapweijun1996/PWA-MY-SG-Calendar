# Four conversations for a pair

**R08.11 · PAIR-TOPICS-1.** [PairTopics](../app/src/personal/PairTopics.tsx)
receives two calculated BaZi charts in [pair editor order](PAIR-CHARTS.md)
and a locale. The [topic model](../app/src/personal/pairTopicsRules.ts)
returns a chart reference separately from a short, fictional situation
and a question. Picking one of two situations per topic is an editorial
choice. No family role, actual spending, income, emotional state or likely
outcome is inferred from either chart.

## How the references and situations are selected

| Topic | Reproducible reference | Editorial choice |
| --- | --- | --- |
| Love | Only the two day branches, the [partner palaces](PAIR-READING.md). Remove stem combinations from the [pillar comparison](../app/src/personal/pairRules.ts). | A clash, Xing or harm link prompts rescheduling dinner. Otherwise discuss an anniversary. |
| Money | Compare each known day master with that person's own visible year, month and hour stems, using the shared [Ten Gods calculation](../app/src/personal/timelineRules.ts). Display the pillar, stem and label for each Indirect Wealth (4) or Direct Wealth (5) occurrence. | A match on either side prompts discussing a shared purchase. Otherwise discuss the cost of a joint gift. No budget, product or financial decision is recommended. |
| Family | Compare the two month pillars, keeping both stem and branch links in the [pair matrix](PAIR-CHARTS.md). | A clash, Xing or harm link prompts coordinating visits. Otherwise discuss hosting both families. Using the month for this question is a project choice. |
| Communication | Reuse the [day-master comparison](../app/src/personal/pairReadingRules.ts), including the direction of generation or control. | Different elements prompt a conversation about when to take a break. Matching or unknown elements prompt listening to a partner after work. |

Mixed links are retained, including combinations alongside other links.
A Xing link alone does not establish a complete three-branch group.
Missing pillars are identified by side and position. A comparison that
cannot be made stays distinct from a known pair without a listed link.
For money, no day master blocks only that person's calculation. Missing
comparison stems are named and the remaining known stems can still be
checked. A missing hour does not suppress known day or month references.
A generic exercise remains available when the evidence is incomplete.

## Display and verification

The selected topic lives only in component state. Its four native buttons
share a status region. The chart evidence and conversation exercise have
separate headings. The component collects no answers, loads no profiles
and makes no network or storage calls. The report host controls inclusion.
Print mode shows all four situations, questions and references in two
columns without controls or the longer follow-up prompts.

Run `npm run test:app -- src/personal/pairTopics.test.ts` at the repository
root. The [tests](../app/src/personal/pairTopics.test.ts) check source
positions, mixed links, hidden-stem exclusion, missing fields, reversed
roles, four locales and parity between interactive and print content.
String lengths are a guard against excessive copy. Actual print pagination
and assistive technology behavior require separate checks.
