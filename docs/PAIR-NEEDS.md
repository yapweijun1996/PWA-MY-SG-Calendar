# What helps each person feel secure

[PairNeeds](../app/src/personal/PairNeeds.tsx) is a voluntary conversation exercise for [two people](PAIR-CHARTS.md). Each chooses one current request or leaves it unanswered. A blank gives no information about preferences. The exercise uses no birth data, chart rules, psychological categories or scoring.

## Screen and report

The host owns a `Needs` tuple in chart order, starting at `[null, null]`. The [five choice IDs](../app/src/personal/pairNeedsLabels.ts) cover listening, time together, clear plans, time alone and practical help. An individual can change their answer or choose the blank option to clear it. The shared clear button resets both. Changing languages preserves IDs. The component has no storage, analytics or network requests.

The [suggestions](../app/src/personal/pairNeedsPlans.ts) provide a starting question when both answers are blank, an invitation that can be declined when only one person has answered, and 15 joint exercises for all 25 ordered pairs. Swapping choices moves the illustrative requests between people and preserves the joint suggestion. Examples are sample phrases, never quotations attributed to either person.

Omitting `onChange` renders a static report page. It shows selected labels, explicit unanswered states and the same discussion content. The parent controls report inclusion, printing and session reset. Check both people agree before including these responses in a saved copy.

## Verification

Run `npm run test:app -- src/personal/pairNeeds.test.ts --maxWorkers=1`. The [tests](../app/src/personal/pairNeeds.test.ts) cover all 36 states per language, print parity, independent clearing, shared reset and a locale switch. Check the integrated print preview, narrow layouts and assistive technology separately.
