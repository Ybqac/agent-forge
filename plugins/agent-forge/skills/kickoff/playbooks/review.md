# Phase 3 — Review (hard stop)

Goal: a document the owner can decide from in one sitting, with nothing hidden and nothing invented. You do not leave this phase without an explicit decision on every open item.

The document is `02-review.md`. Skeleton: `../references/doc-templates.md`. Write it in the owner's language and keep the fixed Chinese headings.

## 1. Select the finalists

For each 偏好 and 不可逆 decision, pick two or three options whose mechanisms differ. For each, complete the sentence "X 和默认解的根本不同之处在于 ___". If the best you can write is a setting ("it is faster", "it is newer"), they are the same option — merge them and find another.

Write each finalist with the fixed fields, in order (`../references/option-fields.md`): 用起来什么样 → 实际怎么实现 → 取舍 → 证据 → 影响面与可逆性 → 风险.

**用起来什么样 comes first.** Show the caller's code, or what the user will see, before the mechanism. An option the owner cannot picture using is not decidable.

*Why:* the owner asked to know "实际是怎么实现的". Usage first and mechanism second is the order a person can follow, and it exposes options that are elegant inside and awkward to use.

## 2. Write the rest of the document

- **速览** — what to decide, what you recommend for each, how to reply.
- **需求与范围** — 原话, your restatement, goals / non-goals / anti-goals, constraints.
- **假设与默认值** — every assumption you made and every default you chose, each with a reason, each marked `[我代定]`.
- **待澄清** — what you could not determine.
- **已由实测定下的事 (E1, …)** — question, what the prototype did, command, raw output path, conclusion, what it does not show.
- **按惯例直接做的小功能 (F…)** — how, and how to verify.
- **落选方案** — every candidate that is not a finalist, with the reason. The owner can overturn any of them.
- **没验证的 / 已知风险.**
- **附** — paths of the briefs and the raw reports.

Write the rubric table for each decision. Do not write your scores yet.

## 3. Independent judge

Send `forge-judge` the document's path and ask for 打分 first. The judge scores before seeing your column — that is what makes it independent. Then add both columns to the document.

- Agree → the decision is 确认. Say so.
- Disagree (two points or more on any criterion) → record both reasonings under 分歧. Do not average them away. If the judge's reason survives your check, change your recommendation and say that you did.

## 4. Reader check

Ask the judge to read the document as the decision owner and as the engineer who will plan from it, and to sort its questions into three piles:

- **文档里已有答案** → make the answer findable (move it, link it).
- **小问题** → you decide, and mark it `[我代定]` under 假设与默认值.
- **只有 owner 能答** → goes to the top of 速览.

*Why:* only questions the owner alone can answer should cost the owner a reply.

## 5. Check the document mechanically

The script sits in this skill's `scripts/` directory:

```
node scripts/check-review.mjs <path-to-02-review.md>
```

Fix everything it reports, then run it again. It checks structure and evidence trails, not truth.

## 6. Stop

Tell the owner, briefly:

- what to decide and what you recommend;
- the one-line reply that accepts everything ("全部按推荐");
- where the document is.

Then stop. Do not write the plan. Do not start implementing. If the owner is away, the work waits.

## 7. When the owner replies

Record each decision in the document's 决策结果 section: what was chosen, who decided (你 / 实测 / 我代定), the date, and any condition.

If the owner overturns your recommendation because your reasoning had a hole — a constraint you missed, a fact you got wrong — record it in `.agent_doc/learnings.md` with the `learnings` skill (source `owner-overturn`). A different taste is only a decision, not a learning.

If the owner changes the rubric or overturns a rejected option, re-score that decision only — ask the judge again — and note it.

If the reply raises a new decision, go back to Phase 2 for that one decision only.
