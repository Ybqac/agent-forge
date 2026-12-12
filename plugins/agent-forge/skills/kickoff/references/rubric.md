# Writing a scoring rubric

The rubric is the yardstick the owner and the independent judge share. Explorers never see it, so it does not anchor their search. The owner always sees it and may replace it.

## Rules

- Three to six criteria per decision. Fewer cannot separate the options; more cannot be held in mind.
- One criterion, one thing. "Fast and simple" is two.
- Checkable: it says what to look at and which direction is better.
- Derived from this request's goals and constraints, not from a generic list.
- A weight only if the owner would genuinely trade one criterion against another. Default: equal.

## A criterion that can be scored

Bad: `性能好` — no measure, no direction of comparison.

Good: `导出 30 秒 720p 视频的耗时（越低越好）；看中位数，以基线 8.4 秒为参照` — what, how measured, direction, reference.

Good: `回退成本（越低越好）：撤掉这个方案要改几个文件、有没有数据迁移`.

## Typical criteria, by concern

| Concern | Criterion |
|---|---|
| Speed | latency or throughput on a named input, against the baseline |
| Code | lines or files the change touches; special-case branches added |
| Dependencies | new runtime dependencies; binaries that must exist on the host |
| Reversibility | files, migrations and data affected by undoing it |
| Fit | matches the project's conventions (K…) and constraints (C…) |
| Failure modes | what happens when a needed piece is absent or fails |
| Use | what the caller's code looks like |

## Scale

Score each criterion from 1 to 5:

- **5** — clearly best in class here, with evidence
- **3** — acceptable, nothing special
- **1** — clearly bad, with evidence
- **?** — cannot be judged from the document; say what is missing

Never invent a score to avoid `?`.

## Keeping it out of the briefs

Each decision's rubric is written at its turn, from everything the owner has answered by then. The orchestrator keeps rubrics in `01-decompose.md` (section 评分标准) and copies them into the review with the decision they belong to. Briefs for scouts and spikers do not quote them. The judge receives the rubric with the one decision it is asked to score.

## When the owner changes the rubric

Re-score only the decisions the change affects. Ask the judge again for those, and record in the review that the rubric changed and why.
