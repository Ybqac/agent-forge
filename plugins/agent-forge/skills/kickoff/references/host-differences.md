# Host differences: ZCode and Cursor

The skill behaves the same in both hosts. What differs is where the explorers live, what can be enforced, and whether the logbook's hooks exist.

## Where the explorers are

| | ZCode | Cursor |
|---|---|---|
| Agent files | `agents-zcode/` | `agents-cursor/` |
| Listed in the session as | `agent-forge:forge-scout` and the like | subagents named `forge-scout` and the like |
| Model | pinned per agent (`model`, `thoughtLevel`) | `inherit`, unless the owner sets a model |
| Read-only | by instruction only | `readonly: true` on scout and judge (enforced) |
| Logbook hooks (inject at start, nudge on a correction, remind at stop) | yes (`hooks-zcode/`) | no |

ZCode's guide describes a plugin's `agents` as "recorded but not executed", yet plugin agents do appear as agent types in practice — the official plugins ship them the same way. Do not assume: check the session's list.

## Before the first dispatch

Look at the session's agent list.

- **The plugin's agents are there** → use them. Send the brief as the prompt.
- **They are not there** (another host, an older version, a missing type) → use a general subagent and paste into its brief, in this order: the agent's rules from `agents-zcode/<name>.md` or `agents-cursor/<name>.md`, then the brief. Record `fallback: <name> → general subagent` in `state.md` and tell the owner once — the cost and the model binding of the plugin's agent are lost.
- **A pinned model is unavailable** → say which line in which agent file to change. Do not silently switch to a model the owner did not choose.

## Asking the owner

Every stop is one question or one decision. How it is put to the owner depends on the host:

- **ZCode** — `AskUserQuestion`: one question per call, even though the tool takes up to four. Each option is a label and a one-line description; the recommended option goes first, marked as the tool expects. Free text is always open through "Other", so an option list never fences the owner in.
- **A host without such a tool** (none is verified for Cursor) — end the turn with that single question: the options, your recommendation and what it costs to reverse, in a few lines. The owner's next message is the answer.

In both: `state.md` carries `waiting_on` before you stop, and `/kickoff 继续` shows the same item again if the context is lost. The owner's answer is recorded word for word in `02-review.md`.

## Dispatching

- Send the scouts of the decision on the table in one batch, in a single message, so they run concurrently. Nothing is dispatched for a later decision, and nothing while a stop waits for the owner.
- Each subagent starts empty. The brief is its whole context — include everything it needs.
- Wait for results. Do not assume what a pending explorer will return.

## Logbook in Cursor

There are no hooks, so nothing is injected at session start. If the workspace has `.agent_doc/`, read `INDEX.md` and `active.md` yourself before Phase 1, and update them yourself at the end of Phase 4. The agent-doc skill describes the format. A correction is noticed only by the `learnings` skill, and its rules are read, not injected: read the `status: active` entries of `learnings.md` with the other two files.

## Commands

- ZCode: `commands/kickoff.md` (`/kickoff <需求>`) loads this skill through its `skills:` frontmatter.
- Cursor: skills are invoked by name (`/kickoff`), and the plugin's `commands/` directory is discovered by default. If the command does not appear, the skill still works by name.

## Known limits

- Read-only in ZCode is an instruction in the agent file, not a boundary. `forge-scout` has no write tools, but Bash can write; the permission mode is the real guard.
- `thoughtLevel: high` is a valid level for these models; the official plugins use `max`. If an agent fails to start, try `max`.
- Hooks are not ported to Cursor. The two hosts' hook contracts differ, and this repository could not test them.
