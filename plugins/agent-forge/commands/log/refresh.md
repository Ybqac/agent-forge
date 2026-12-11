---
description: Recalibrate the slow-changing .agent_doc files against the current codebase
---

# /log:refresh — logbook recalibration

A drift check between docs and code, then repair. Follow the agent-doc skill formats.

1. Quick re-scan: tree (~2 levels), manifests, README, `git log --oneline` since the last refresh.
2. For each of `product.md` / `tech.md` / `conventions.md` / `architecture.md`: list concrete drift (doc says X, code says Y). Also collect every `stale:` flag left in `active.md`. Propose the edits in one screen, apply after the user confirms.
3. `active.md`: if it exceeds ~120 lines, move older "Recent changes" into `archive/<YYYY-MM>.md` and leave a pointer; rewrite the focus to match reality.
4. `learnings.md` (the `learnings` skill): list every `candidate` entry and let the user say 算 or 不算 for each (`active` or `retired`). Flag entries with a recurrence, an *Applies when* path that no longer exists, or two active rules that contradict each other. Above 15 active rules, propose merges or retirements. List `applies-beyond-project` entries for the user to place in global instructions — never write them there yourself. Apply after the user confirms, and report the counts: new since the last refresh, candidates waiting, recurrences.
5. `INDEX.md`: update lines and reading order if files were added/removed; bump all "Last updated" headers.
6. Record this refresh as an iteration entry under `.doc/features/logbook.md` (Chinese), and report the drift summary to the user.
