# Household spending and plans

[PairFinance](../app/src/personal/PairFinance.tsx) adds three short conversations to the [couple chart](PAIR-CHARTS.md). The component receives the existing pair of charts, locale and an optional print flag. It works in English, Simplified Chinese, Malay and Tamil.

## Reading the prompts

The [discussion model](../app/src/personal/pairFinanceRules.ts) keeps chart observations separate from editorial examples. The observations only change the opening question. Both examples remain available to every couple.

- **Everyday spending.** Decide how to separate household purchases and personal treats on one grocery receipt. The [topic model](../app/src/personal/pairTopicsRules.ts) compares each day master with that person's visible year, month and hour stems for the traditional Wealth labels. Missing data stays visible.
- **A shared goal.** Compare what each person wants from a weekend trip. The [day comparison](../app/src/personal/pairAdviceRules.ts) prompts a shared memory for a union, a trade-off for a mixed or tense combination and an open question for no listed link. An unavailable day uses a general prompt.
- **Family commitments.** Discuss time and transport costs before helping a relative move. A listed month-pillar link prompts a check of assumptions. No listed link and unavailable month data have separate prompts.

The chart does not establish income, habits, roles or obligations. The sample conversations make no financial recommendation or prediction.

## Privacy and verification

The screen keeps one preview choice per scene in component state. Switching language preserves the choice. Unmounting resets it. No amounts are requested, transmitted or saved. The optional print chapter shows all three situations and all six examples without controls or any indication of the on-screen choices.

Run `npm run test:app -- src/personal/pairFinance.test.ts --maxWorkers=1` for the [focused tests](../app/src/personal/pairFinance.test.ts). Check final pagination in the integrated report preview for each language.
