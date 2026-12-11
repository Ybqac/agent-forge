---
description: Manually write the logbook update for the work just done
---

# /log:session — manual logbook update

Use when the automatic Stop reminder was missed or declined, or the user asks for it explicitly. Follow the agent-doc skill's "finishing a unit of work" protocol:

1. Update `.agent_doc/active.md` (current focus / recent changes / next steps / gotchas; archive overflow).
2. Append a dated 迭代 entry to `.doc/features/<slug>.md` (create it with a 背景 section if this is a new feature) — written in Chinese.
3. Add the timeline line to `.doc/INDEX.md`.
4. Record significant decisions in `.agent_doc/decisions.md` if not yet recorded.
5. If the owner corrected your reasoning during this session and it is not in `.agent_doc/learnings.md` yet, add it with the `learnings` skill.

If nothing meaningful changed this session, say so briefly and change nothing.
