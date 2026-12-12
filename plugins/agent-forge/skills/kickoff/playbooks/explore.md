# Phase 3, first half — Explore one decision

Goal: for the decision whose turn it is, end up with two or three structurally different candidates, and with numbers for everything an experiment can settle. Then hand it to `review.md` and stop. Nothing of a later decision is explored before this one is decided.

Working directory: `.agent_doc/plans/<slug>/`. Track every dispatch in `state.md`.

## 0. Check that the explorers exist

Look for `forge-scout`, `forge-spiker` and `forge-judge` among the session's agent types. If they are missing, or the model they name is unavailable, say so once and use the fallback in `../references/host-differences.md`. Say which line to edit to fix it.

## 1. Take the next decision, and close its gaps first

Take the first row of the roll that is 还没轮到. Four things, before anything is sent:

**a. Ask first.** Re-read the decision and the features it touches. Is anything only the owner knows still `[待澄清]`, or still resting on your reading of the request? Ask it now (`decompose.md`, step 6) — one question per stop — and explore only after the answer.

**b. Class it again.** Earlier answers may have changed what this decision is about or how it is classed. Fix the row if so. A 实证 that cannot be measured here is not yours to shrug at: what it would take — usually an install — is a question for the owner.

**c. Terms.** For this decision, find: what the field calls this problem; the main families of solution; two or three neighbouring fields that solved something shaped like it. Draft from your own knowledge, labelled 猜测, then have one scout verify it (`briefs/00-terms.md`). The first decision's turn sends that scout once for the whole roll, after the explorer check above; a later decision sends it again only when an answer changed what that decision is about. Every citation must be opened; anything that cannot be opened is dropped.

*Why:* the term decides the search. "加水印" retrieves ffmpeg; "video compositing in the browser" retrieves WebCodecs and Canvas. Cheap models follow words.

**d. Rubric.** Three to six criteria for this decision (`../references/rubric.md`), written from everything the owner has answered so far. Keep them out of the explorers' briefs. They go into the document with the decision.

*Why asked first:* a scout works from a brief, and a brief built on a guess returns options for the wrong request.

## 2. Decide the fan-out for this decision

| Class | Send | Get |
|---|---|---|
| 惯例 | nothing — its row reads 按惯例 from the start | — |
| 实证 | 1 scout for the options, then 1 spiker to measure the contenders | numbers |
| 偏好 | 2 scouts with different lenses; a third only when the two converge or the owner's answers point somewhere else | 2–3 finalists |
| 不可逆 | 2–3 scouts; you write the reversibility analysis yourself | finalists and blast radius |

Always include one **default lens** scout per decision: the common answer, done properly. It is the control the others are judged against. It is a finalist unless something beats it on the rubric — then it goes to the rejected table, with the reason.

Before each dispatch, tell the owner in one line: “D2 这一轮派 2 个探索者（已用 3 / 12）”.

## 3. Choose lenses that search differently

Pick from `../references/lenses.md`. A lens is a search direction — different terms, a different constraint relaxed, a different first move — not a personality. Two lenses that would type the same query into the same search engine are one lens.

For each lens attach a **delusional target**: an outcome absurd on its face ("100× faster", "no new dependency", "the step disappears"). A target only counts if it can be measured or checked; otherwise it is a wish.

## 4. Write the briefs

One file per explorer, in `briefs/`, saved **before** it is sent. Template: `../references/brief.md`. Non-negotiable content:

- the decision in one sentence;
- the constraint card (C…, K…, past decisions);
- the terms from the terminology pass;
- relevant file paths — paths only, no pasted content;
- the lens and the delusional target;
- what the other lenses cover, so it does not duplicate them;
- the report format;
- the rules: a considered-and-rejected section, evidence labels, no file changes, a time box.

Never include the rubric. Never include your preferred option. Never brief a decision that is not the one on the table.

*Why saved first:* the owner can read exactly what each explorer was asked. When a report looks thin, the brief shows whether the question or the answer was the problem.

## 5. Send and collect

Send the scouts of this decision in one batch, in a single message, so they run concurrently. When a report returns, save it verbatim to `reports/NN-<lens>.md` before you read on. If a report ignores the format, send it back once with the format; if it is still off, keep the valid parts and mark the rest 未产出. Never rewrite an explorer's findings in its voice.

**Read as a judge, not a believer.** For each claim labelled 实测, re-run the command yourself. For each cited file or URL, spot-check it. Downgrade what you cannot confirm to 猜测, and note it.

Raw reports keep whatever label form the explorer wrote. In the review, use only the three exact forms — `[实测 E1]`, `[推断 <出处>]`, `[猜测]`, with explanations outside the bracket — because that is all `check-review.mjs` accepts.

## 6. Prototype — only for 实证 decisions

The rules are in `../references/evidence.md`, repeated here because this is where damage happens:

- One prototype answers one decision. No decision, no prototype.
- Location: `.agent_doc/plans/<slug>/spikes/<D?>/`. One script per contender.
- No installs. No project file changes. No framework, no tests. Ten minutes.
- Generated files go to the OS temp directory.
- The spiker reports numbers; **you re-run, and your numbers are the ones that go in the review**.

If a contender needs something installed before it can be measured, do not install it. Ask the owner — one question, one stop (`decompose.md`, step 6).

When the numbers are in: a clear winner outside the noise settles the decision (it stays 实证, noted as 实测定). Write its E-block and its row in the roll, and tell the owner in one line at the next stop. A tie within the noise demotes it to 偏好: change the row's class and go on to `review.md` with the numbers.

## 7. Close this decision

1. Merge candidates across lenses. Near-duplicates are one option — note how many lenses found it, because convergence is a signal. Keep two or three per decision; park the rest for the rejected table.
2. Update `state.md`: budget used, reports received, which decisions have numbers.
3. A scout that flags an ambiguity — two readings of one thing — has done its job. Two readings of what the *owner* wants → ask the owner; it is not yours to pick. A technical detail with no consequence for the owner → take a reading and record it under 假设与默认值, with why.
4. If the budget is exhausted, or decisions have multiplied, stop and ask the owner before going on.
5. Otherwise load `review.md` and present this decision.
