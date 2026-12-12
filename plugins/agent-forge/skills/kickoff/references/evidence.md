# Evidence

A review is only as good as its labels. One wrong 实测 costs the owner a decision made on nothing.

## The three labels

| Label | Meaning | Required with it |
|---|---|---|
| **实测** | someone ran something and observed the result | a command anyone can re-run, and the raw output's path; written `[实测 E1]`, pointing at an entry in 已由实测定下的事 |
| **推断** | a conclusion drawn from something read | the source: `path:line` for code, a URL for documentation, a file path for a document |
| **猜测** | recalled or assumed, not checked | nothing — but it must say so |

When in doubt, use the lower label. Downgrading is cheap. A 实测 that turns out false is not.

## What counts as 实测

- The command ran on this machine, on the real input.
- The raw output is saved under the kickoff directory (`.agent_doc/plans/<slug>/spikes/…`).
- The orchestrator re-ran it. Numbers reported by an explorer are 推断 until then.
- The number in the document is the number in the output. No rounding up, no "about".

"Works on my machine" from memory, a benchmark from a blog post, a plausible estimate — none of them is 实测.

## Baselines

A comparison needs a base. Before any "N× faster", measure the current path with the same method and the same input. Record the input, the method, the repetitions, the median and the spread.

If the baseline cannot be measured here — a tool is missing, a policy blocks it, the path does not exist yet — write `[待澄清：基线没量，因为 …]` and treat every speed claim in that decision as 推断.

## When measurement ends

- **Clear winner outside the noise** → the decision is settled by measurement. Record it under 已由实测定下的事. The owner is told, at the next stop — not asked.
- **Within the noise** → measurement has nothing more to say. Demote the decision to 偏好 and hand the owner the numbers with the tie stated plainly.
- **Could not measure** → say why, and what it would take. Usually an install — the owner's decision: ask, one question, one stop.

## Prototype rules

- One prototype, one decision. No decision, no prototype.
- Lives in `.agent_doc/plans/<slug>/spikes/<D?>/`. One script per contender.
- The smallest script that measures. No framework, no tests, no abstraction.
- No installs. No project file changes. No configuration changes.
- Ten minutes of work. Large generated files go to the OS temp directory.
- Each script starts with a comment giving its one-line re-run command. The raw output is saved beside it.
- Throwaway, by definition. `03-plan.md` never references spike code. Keeping one is a separate decision for the owner.

The real safeguard is the session's permission mode: commands that need approval still stop for it.

## Sources

- Open every citation before you cite it. If it cannot be opened, it does not go in.
- Prefer, in order: the project's own code and logbook; official documentation; the source repository; everything else.
- A number from the internet is 推断 until it is reproduced here.

## The 没验证的 section

Every review has one. It lists what you know you do not know: the unmeasured cases, the platforms not tried, the assumptions nobody checked. A short list here is a sign of care, not of weakness.
