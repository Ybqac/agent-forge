# Phase 2 — Explore

Goal: for each decision that has a real choice, end up with two or three structurally different candidates, and with numbers for everything an experiment can settle.

Working directory: `.agent_doc/plans/<slug>/`. Track every dispatch in `state.md`.

## 0. Check that the explorers exist

Look for `forge-scout`, `forge-spiker` and `forge-judge` among the session's agent types. If they are missing, or the model they name is unavailable, say so once and use the fallback in `../references/host-differences.md`. Say which line to edit to fix it.

## 1. Decide the fan-out per decision

| Class | Send | Get |
|---|---|---|
| 惯例 | nothing | — |
| 实证 | 1 scout for the options, then 1 spiker to measure the contenders | numbers |
| 偏好 | 2–3 scouts with different lenses | 2–3 finalists |
| 不可逆 | 2–3 scouts; you write the reversibility analysis yourself | finalists and blast radius |

Always include one **default lens** scout per decision: the common answer, done properly. It is the control the others are judged against, and the owner deserves to see it.

Before the first dispatch, tell the owner the budget: "这一轮计划派 N 个探索者（上限 12）".

## 2. Choose lenses that search differently

Pick from `../references/lenses.md`. A lens is a search direction — different terms, a different constraint relaxed, a different first move — not a personality. Two lenses that would type the same query into the same search engine are one lens.

For each lens attach a **delusional target**: an outcome absurd on its face ("100× faster", "no new dependency", "the step disappears"). A target only counts if it can be measured or checked; otherwise it is a wish.

## 3. Write the briefs

One file per explorer, in `briefs/`, saved **before** it is sent. Template: `../references/brief.md`. Non-negotiable content:

- the decision in one sentence;
- the constraint card (C…, K…, past decisions);
- the terms from the terminology pass;
- relevant file paths — paths only, no pasted content;
- the lens and the delusional target;
- what the other lenses cover, so it does not duplicate them;
- the report format;
- the rules: a considered-and-rejected section, evidence labels, no file changes, a time box.

Never include the rubric. Never include your preferred option.

*Why saved first:* the owner can read exactly what each explorer was asked. When a report looks thin, the brief shows whether the question or the answer was the problem.

## 4. Send and collect

Send the independent scouts in one batch, in a single message, so they run concurrently. When a report returns, save it verbatim to `reports/NN-<lens>.md` before you read on. If a report ignores the format, send it back once with the format; if it is still off, keep the valid parts and mark the rest 未产出. Never rewrite an explorer's findings in its voice.

**Read as a judge, not a believer.** For each claim labelled 实测, re-run the command yourself. For each cited file or URL, spot-check it. Downgrade what you cannot confirm to 猜测, and note it.

Raw reports keep whatever label form the explorer wrote. In the review, use only the three exact forms — `[实测 E1]`, `[推断 <出处>]`, `[猜测]`, with explanations outside the bracket — because that is all `check-review.mjs` accepts.

## 5. Prototype — only for 实证 decisions

The rules are in `../references/evidence.md`, repeated here because this is where damage happens:

- One prototype answers one decision. No decision, no prototype.
- Location: `.agent_doc/plans/<slug>/spikes/<D?>/`. One script per contender.
- No installs. No project file changes. No framework, no tests. Ten minutes.
- Generated files go to the OS temp directory.
- The spiker reports numbers; **you re-run, and your numbers are the ones that go in the review**.

If a contender needs something installed before it can be measured, do not install it. Record it as a question for the owner in the review ("实测 X 需要安装 Y；要装吗？").

When the numbers are in: a clear winner outside the noise settles the decision (it stays 实证, noted as 实测定). A tie within the noise demotes it to 偏好.

## 6. Close the phase

1. Merge candidates across lenses. Near-duplicates are one option — note how many lenses found it, because convergence is a signal. Keep two or three per decision; park the rest for the rejected table.
2. Update `state.md`: budget used, reports received, which decisions have numbers.
3. A scout that flags an ambiguity in the constraint card — two readings of one hard constraint — has done its job. Record in the review's 假设与默认值 which reading you used and why.
4. If the budget is exhausted, or decisions have multiplied, stop here and tell the owner before going on.
5. Otherwise load `review.md`, the next playbook.
