# Product
Last updated: 2026-12-12

## Why
The owner plans features and projects with coding agents and kept hitting four problems: models return the most common answer from their training data; agents patch instead of restructuring, which piles up; the reasoning behind a proposed design is a black box; and a logic error the owner had explicitly corrected comes back in the next session. Long tasks also lost context across sessions. A fifth showed up at the first live kickoff: the agent assumed the owner's context and handed over every decision at once.

## What
`agent-forge` — one plugin for ZCode and Cursor with three skills:
- `kickoff` (`/kickoff`) — a brainstorm with the owner before any code: decompose the request into numbered features and classified decision points, ask what only the owner knows, then take the decisions one at a time — low-cost explorers widen the space behind each stop, the owner sees the few finalists and decides each one — and end with an implementation plan.
- `agent-doc` (with `/log:*` and hooks) — two doc trees per project: `.agent_doc/` (agent memory, English, injected at session start) and `.doc/` (human chronicle, Chinese, one living document per feature).
- `learnings` (with `/log:correction`) — the mistake notebook `.agent_doc/learnings.md`: corrections the owner gave, with the rules in force injected at session start.

## Users
Solo developer (the owner), personal use first.

## Goals
- The owner decides what is theirs to decide; measurement decides what can be measured; convention covers the rest.
- A brainstorm, not a hand-over: one question or one decision per stop, and nothing only the owner knows is assumed.
- White box: every brief, every raw report and every small default is on disk and reviewable.
- Widen the solution space before choosing: name the default answer, then look past it.
- A correction is not needed twice: it is recorded at the moment it is given, in the project, behind a boundary the owner confirmed.
- Opt-in only for the logbook: a project participates iff `.agent_doc/` exists; hooks are silent no-ops otherwise.
- Token economy: cheap models explore, the main model orchestrates and verifies.

## Non-goals
- Not a full spec-driven framework: kickoff produces three documents and stops; it does not run an implementation pipeline.
- Not autonomous: explorers widen the space, they never decide. Nothing is implemented during a kickoff.
- No modification of ZCode's or Cursor's built-in behavior or files.
- Cursor hooks: not ported.
- No notebook outside the project: cross-project entries are listed for the owner and never written elsewhere.
