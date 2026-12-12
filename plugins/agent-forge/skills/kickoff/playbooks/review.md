# Phase 3, second half — Present one decision and stop

Goal: the owner decides the decision whose turn it is — from a short message and one block in the document, with nothing hidden and nothing invented. The document, `02-review.md`, is the decision log: it grows by one block per decision and is never written ahead.

Skeleton: `../references/doc-templates.md`. Write it in the owner's language and keep the fixed Chinese headings.

## 1. Write the block for this decision — and only this decision

No document yet, because nothing had to be asked? Start it first as step 2 describes, with `（无）` under 问过你的事.

For the decision whose turn it is, pick two or three options whose mechanisms differ. For each, complete the sentence "X 和默认解的根本不同之处在于 ___". If the best you can write is a setting ("it is faster", "it is newer"), they are the same option — merge them and find another.

Write each finalist with the fixed fields, in order (`../references/option-fields.md`): 用起来什么样 → 实际怎么实现 → 取舍 → 证据 → 影响面与可逆性 → 风险.

**用起来什么样 comes first.** Show the caller's code, or what the user will see, before the mechanism. An option the owner cannot picture using is not decidable.

*Why:* the owner asked to know "实际是怎么实现的". Usage first and mechanism second is the order a person can follow, and it exposes options that are elegant inside and awkward to use.

Add to the block: the rubric, your score column, 推荐, and 落选方案 — every candidate that is not a finalist, with the reason, so the owner can overturn one. Then set the row in the roll to 等你敲定.

*Never* write the block of a decision that is 还没轮到, not even as a draft in this document: a document that carries it fails the check. Notes on later decisions belong in `state.md` and `reports/`.

## 2. Keep the rest of the document true

The first time through, start the document: header, 需求与范围, the roll, and `（无）` in the sections nothing has reached yet. From then on keep every part current:

- **Header** — 状态, and a 速览 that names the one item on the table now and, in one line, what is still to come.
- **需求与范围** — 原话, your restatement, goals / non-goals / anti-goals, constraints, updated as answers arrive.
- **问过你的事** — every question you asked and the owner's answer, verbatim.
- **假设与默认值** — 小问题 only: defaults you took because neither answer was worth the owner's time, each with a reason, each marked `[我代定]`. What only the owner knows never sits here; it is a question.
- **待澄清** — what could not be determined, and nobody can answer yet.
- **已由实测定下的事 (E1, …)** — written as each measurement settles something: question, what the prototype did, command, raw output path, conclusion, what it does not show.
- **按惯例直接做的小功能 (F…)** — how, and how to verify.
- **没验证的 / 已知风险.**
- **附** — paths of the briefs and the raw reports.

## 3. Independent judge — when it earns its minutes

Every minute spent here is a minute added to the owner's wait at this stop. A score the owner will make anyway is not worth that.

- **不可逆 → always.** The judge scores the decision before you show it.
- **Your own scoring is uncertain → send it.** The top two sit within a point or two; a `?` falls on the criterion that would decide it; you catch yourself arguing for a favourite.
- **A routine 偏好 with a clear ranking → skip it.** One score column, and 分歧 says so: `（无：这个决策没有请独立评审）`.

Send `forge-judge` the document's path and the D-number, and ask for 打分 first. The judge scores before seeing your column — that is what makes it independent. Then add both columns to the block.

- Agree → the decision is 确认. Say so.
- Disagree (two points or more on any criterion) → record both reasonings under 分歧. Do not average them away. If the judge's reason survives your check, change your recommendation and say that you did.

## 4. Check the document mechanically

The script sits in this skill's `scripts/` directory:

```
node scripts/check-review.mjs <path-to-02-review.md>
```

Fix everything it reports, then run it again. Run it before every stop, question stops included. It checks structure and evidence trails, and the one-at-a-time rule: two items open, a decision written before its turn, a 偏好 or 不可逆 recorded as anyone's but the owner's, an accept-all shortcut. It cannot check truth, and it cannot tell a 小问题 from an assumption about the owner — that one is on you.

## 5. Stop

Tell the owner, briefly — about a dozen lines:

- what this decision is, and that it is theirs to make (the class);
- two or three options: a name and one line each;
- a compact comparison: three or four rows in plain words, no scores — what it is like to use, what it costs to reverse, what each one gives up;
- what you recommend and why, in one or two lines;
- what the recommendation costs to reverse;
- where the block is, for the fields, the rubric, the scores and the rejected candidates.

Then ask with the host's question tool (Stops, `SKILL.md`), and stop. Do not write the next decision's block. Do not write the plan. Do not start implementing.

## 6. When the owner replies

1. **Record.** The roll row gets what was chosen, 谁定的 `你`, the date, and any condition. Clear `waiting_on`. “你定” is an answer too: take your recommendation and record who decided as `你让我定`, with their words.
2. **Walk the list for what the answer changed.** An answer is new information. Which settled decisions, which rubrics, which questions still to ask rested on a different guess? Tell the owner in one line. A settled decision the answer undermines goes back: its old block moves to `reports/superseded-<D?>.md`, its row returns to 还没轮到, and it is next — explored and asked again, alone. Re-explore only those. The rest stands.
3. **Not yet an answer.** A question back, or a request for another option, keeps this item open: answer, revise the block, check again, ask the same item again.
4. **A hole in your reasoning.** If the owner overturns your recommendation because your reasoning had a hole — a constraint you missed, a fact you got wrong — record it in `.agent_doc/learnings.md` with the `learnings` skill (source `owner-overturn`). A different taste is only a decision, not a learning.
5. **A changed rubric, or a rejected option the owner wants in.** Re-score that decision only — ask the judge again — and note it.
6. **A new decision.** It enters the roll where its dependencies put it, and is explored and presented at its turn.
7. Take the next row of the roll: `explore.md`, step 1.

## 7. Finish — one reader check, then the gate

When the last row of the roll is decided, ask `forge-judge` for one reader check over the whole document: as the decision owner and as the engineer who will plan from it. Sort its questions:

- **文档里已有答案** → make the answer findable (move it, link it).
- **小问题** → you decide, and mark it `[我代定]` under 假设与默认值.
- **只有 owner 能答** → each one is a question. Ask them one at a time, exactly as in Phase 2 (`decompose.md`, step 6), and record the answers. An answer that changes a decision sends that decision back through steps 1–6.

Then set the header to `✅ 已全部敲定` and run `node scripts/check-review.mjs <file> --final`. It fails while a question is unanswered or a row is not decided. Only then load `plan.md`.
