# Everyday agreements for two

**PAIR-LIFE-1 · R08.16.** [PairLife](../app/src/personal/PairLife.tsx)
is a conversation exercise alongside the [four chart topics](PAIR-TOPICS.md).
It takes only a locale and an optional print flag. The scenarios and sample
phrasing are editorial examples. They require no birth details and make
no claims about personality, marriage, money or future children.

## Three independent exercises

| Topic | Scenario | Two sample agreements |
| --- | --- | --- |
| Married life | Work runs late twice in one week. | Divide dinner and cleanup by task, or cover whole evenings in turn. |
| Shared spending | A sofa is on sale and the two people have different concerns. | Discuss needs and other expenses, or agree on a time to reconsider. No price, product or financial plan is recommended. |
| Learning at home | If both people care for a child, they may disagree on when homework should start. | Invite the child to choose a start time together, or try both routines with the child's agreement. The scenario is explicitly optional. |

Each exercise includes a situation, a question for both people, two examples
to adapt in conversation and a follow-up question. The first example is initially
visible. Choosing another example previews wording only. It cannot record
consent or an actual agreement.

## Privacy, print and verification

Native buttons expose their selection and controls. The sample agreement
is a polite status region. Topic and example choices are held in React
state, keyed independently of language and reset on unmount. No answers
are collected. There are no profile, network, analytics or storage calls.

The host report decides inclusion and pagination. Its static chapter shows
all three scenes and both examples for each, regardless of the most recent
screen selection. The child-care caveat appears in both views.

Run `npm run test:app -- src/personal/pairLife.test.ts src/personal/pairTopics.test.ts`
from the repository root. [Focused tests](../app/src/personal/pairLife.test.ts)
cover four locales, independent choices, changing language, reopening,
optional child care and static print content. A text-length check guards
against copy growth. Verify actual A4 pagination in the integrated report.
