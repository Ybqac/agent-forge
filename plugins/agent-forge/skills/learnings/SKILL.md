---
name: learnings
description: Record a correction in the project's mistake notebook (.agent_doc/learnings.md) so the same mistake is not made twice. Use when the owner says your reasoning, assumption or way of working was wrong, overturns your recommendation because you missed something, repeats an instruction you ignored, or reverts your work without a word; when a validator, a reviewer or you yourself show that an earlier judgement was wrong; for /log:correction; and when /log:refresh reviews the notebook.
---

# Learnings — the project's mistake notebook

One job: when the owner corrects you, the correction outlives the session.

The notebook is `.agent_doc/learnings.md`. Its active rules are injected at every session start in ZCode and read by you at the start of a task in Cursor, so the next session begins already knowing them.

## Three gates — all yes, or nothing is recorded

1. **It corrects a judgement you made.** The owner rejects something you concluded, assumed or did. A new requirement, a taste change, or a fact you could not have known is not a correction.
2. **It will happen again.** In another session, on another feature, the same mistake is waiting. Ordinary debugging is not a learning: a defect in the code you are writing now, found and fixed while the work is in progress, ends with the fix.
3. **It was not already written down.** A rule that the code, the docs or `conventions.md` already state is not a new learning — it is a recurrence of that rule. How you found out you were wrong does not matter: a validator, a reviewer or your own second look all count.

*Why these three:* a notebook that also holds requests and tastes becomes noise, and noise that is injected every session costs attention on every task.

## Then by signal

| Signal | Record as |
|---|---|
| The owner says it is wrong (不对 / 错了 / 不是这样 …), or gives the correct logic against your judgement | `active` |
| In a kickoff review the owner overturns your recommendation because your reasoning had a hole | `active` |
| The owner repeats a reminder | the existing entry gets *Recurred* +1; no entry yet → a new `active` one |
| The owner reverts your change and says nothing | `candidate` |
| A validator, a test or a reviewer catches something you should have known | `candidate` |
| You find that your own earlier judgement was wrong | `candidate` |
| You cannot tell a correction from a comment | `candidate` — never ask |

Do not record: a new requirement, a taste change, a one-off instruction, the owner changing their mind (an ADR in `decisions.md`), ordinary debugging.

Only the owner makes an entry `active`. Everything else waits as a `candidate` until the owner confirms it.

**A rule you already had.** When a convention or an active learning already said this, it is a recurrence, not a new learning. On an existing entry, add one to *Recurred* and name the excuse you used. When the rule lived only in `conventions.md`, there is no entry to count on: bring the rule into the notebook as an `active` entry with `Source: repeat` and *Recurred* 1, and tell the owner that the convention is now counted in the notebook.

## How to record

Do it at the moment of the correction, not at the end of the work.

1. Read `.agent_doc/learnings.md` if it exists. An entry that already covers this, by meaning, gets the recurrence instead of a sibling.
2. Append an entry with the next free `L` number and bump `Last updated`. A `.agent_doc/` without a `learnings.md`? Create the file with the skeleton below.
3. Tell the owner in one line, in their language, and continue the task: “已记错题 L003：<heading>”, “已记为候选 L005：<heading>（整理时确认）”, or on a repeat “L002 又犯了一次（已再犯 1 次）”, with the number equal to *Recurred*.

```
# Learnings — corrections the owner gave
Last updated: YYYY-MM-DD
> The active rules below are injected at every session start (ZCode) or read at the start of a task (Cursor).

## Entries

### L003 · <the rule, in one line of at most 100 characters>
status: active
kind: code
date: YYYY-MM-DD
- **What I got wrong**: <the judgement you made at the time, one sentence>
- **What you said**: “<verbatim>”
- **From now on**: <what to do instead, concrete enough to check>
- **Why**: <the owner's reason; “未给” when none was given — never invent it>
- **Applies when**: <directory, file type or task type; “the whole project” when general>
- **Recurred**: 0 (last —)
- **Source**: owner-stated · YYYY-MM-DD

## Retired

```

- The heading is the rule, because the heading is what gets injected. Write what to do, not what went wrong: "Search the repo for the old path after a rename", not "Forgot to update hooks.json".
- `status`: `active` (injected) · `candidate` (waits for the owner) · `retired` (one line under *Retired*).
- `kind`: `code` (logic and implementation) · `assumption` (what you believed about the project) · `process` (how you work) · `environment` (this machine, these tools).
- `Source`: `owner-stated` · `owner-overturn` · `repeat` · `revert` · `check` · `self`, followed by the date or by the file that caught it.
- When the owner did not say it, **What you said** is `— (not owner-stated)` and **What I got wrong** begins with `my reading:`.
- Quote the owner word for word. No secrets, no private data. The skeleton is English like the rest of `.agent_doc/`; the owner's words and the reasons stay in their language.
- `applies-beyond-project: true` goes on its own line under `Source`. Add it when the correction is about the owner's way of working or about how a tool is used, not about this codebase. List those entries for the owner when the work ends; never write outside the project.

No `.agent_doc/` in the project? There is no notebook. Offer `/log:init` once and record nothing until the owner says so.

*Why one line to the owner:* a correction the owner never sees recorded is a correction they will have to give again.

## When the same correction comes back

1. Add one to *Recurred*, with the date.
2. Under it, add the bullet `- **Excuse this time**: <what you told yourself, in the words you used>`. Do this the first time *Recurred* leaves zero — also on a rule brought in from `conventions.md`.
3. At two recurrences, strengthen the rule and say so: make it concrete enough to check, turn it into a mechanical check (a validator rule or a test), or move it into `conventions.md`. The reason and the named excuse are what stop a repeat; a louder rule is not.

## Retire

Replace the entry with one line under *Retired* — `- [L00x] <heading> — retired YYYY-MM-DD: <absorbed into … | owner dropped it>` — when:

- its rule was absorbed into `conventions.md`, a skill or a check;
- the owner drops it;
- a path in *Applies when* no longer exists;
- two active rules contradict each other — ask which one stands.

Nothing retires by age. At most 15 rules are active in the context; above that the hook injects the first 15 and names the rest, and the next review merges or retires.

## Review (`/log:refresh`)

- List every `candidate`; the owner says 算 or 不算 for each → `active` or `retired`.
- Flag entries with a recurrence, a missing path, or a contradiction with another active rule.
- Report the counts: new since the last review, candidates waiting, recurrences.
- List the `applies-beyond-project` entries for the owner to place in their global instructions.
