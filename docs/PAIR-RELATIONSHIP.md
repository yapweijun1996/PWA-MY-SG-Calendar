# Personal habits, affection and married life

[PairRelationship](../app/src/personal/PairRelationship.tsx) follows the [couple overview](PAIR-OVERVIEW.md). It reads the two existing charts, rain responses and support requests, and keeps only the visible scene in local view state. It does not write answers or calculate a personality type, compatibility score or marriage outcome.

## Reading the examples

- Each portrait starts with a known day stem and element when available. The [model](../app/src/personal/pairRelationshipRules.ts) uses the person's explicit rain response, even if the day is unknown. An unanswered reaction stays blank. The possible advantage, trade-off and affectionate gesture are editorial examples to try.
- **Giving and receiving affection.** Imagine finishing a demanding project. Each invitation is addressed to the person who chose that [support request](PAIR-NEEDS.md). A suggested gesture in their portrait never fills in a missing request. An unanswered request has no attributed speech.
- **Sharing a home.** Consider a late phone call when one person needs an early night. Each approach suggests a step to try for three nights. No role is assigned by sex. People can switch roles and revisit the arrangement.
- **Making amends.** A private story was told in front of friends. The [day comparison](../app/src/personal/pairAdviceRules.ts) supplies a discussion prompt while retaining simultaneous links. A missing day yields a general example. The optional apology example appears only when both people supply a reaction.

The interactive panel shows one scenario at a time. The optional report chapter presents all three in the same order without controls. Selecting this chapter includes the relevant answers even if the individual exercise chapters are omitted. Obtain both participants' permission before saving a copy.

## Verification

Run `npm run test:app -- src/personal/pairRelationship.test.ts --maxWorkers=1`. The [focused checks](../app/src/personal/pairRelationship.test.ts) cover missing and inconsistent pillars, explicit answers, mixed and neutral links, chart order, keyboard focus, four languages, the 25 action/request combinations per language and the static report. Verify A4 fit and EPUB reflow in the integrated report separately.
