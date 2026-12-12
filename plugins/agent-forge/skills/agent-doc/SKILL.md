---
name: agent-doc
description: Maintain the project logbook — persistent agent context in .agent_doc/ and human-readable iteration logs in .doc/. Use when the workspace contains a .agent_doc/ directory, when starting or resuming work in such a project, when a significant decision is made, or when finishing a unit of work that changed files.
---

# Agent Logbook — reading & writing protocol

The logbook is this project's external memory. The context window is scarce; these files are not.
Two audiences: `.agent_doc/` is for agents (English, terse); `.doc/` is for the human (中文, narrative iteration chronicle).

## Reading protocol (token economy)

1. Start from what the SessionStart hook injected: `INDEX.md` + `active.md` + the active rules of `learnings.md`. If the workspace has a `.agent_doc/` but nothing was injected (a host without the plugin's hooks, such as Cursor, or hooks disabled), read those two files yourself first, then the `status: active` entries of `learnings.md` if it exists.
2. Open other `.agent_doc/` files **only when the task needs them**, as directed by INDEX.md.
3. Do not re-scan the repository to answer questions that `active.md` / `architecture.md` already answer. Only re-read code when a doc is stale (check its "Last updated" header) or the task actually edits that code.

## Writing style (from mature documentation practice)

- **One job per file** (Diátaxis): orientation / explanation / reference / how-to stay in separate files. If a section answers a different question type than its file's title, split it out and link it from INDEX.md.
- **Inverted pyramid**: doc → section → entry, the first line must stand alone. Start `active.md` and every iteration entry with a one-line TL;DR of the current state.
- **For humans, fixed fields, dated** (Keep a Changelog): keep the exact field sets defined below; dates are ISO `YYYY-MM-DD`; `.doc/INDEX.md` lists newest first; never paste raw logs or git history — curate.
- **Plain and direct** (Google style guide): English — second person, present tense, active voice, one idea per sentence, parallel bullets, verb-first headings. Chinese — 短句、要点化、动词开头、一条一个信息。
- **Show, don't tell**: prefer one concrete example next to a rule over a paragraph of abstraction.
- **Status is visible**: every iteration entry and INDEX row carries a status marker — ✅ 完成 / 🚧 进行中 / ⚠️ 阻塞.

## File map

| File | Contains | Update when | Language | Cap |
|---|---|---|---|---|
| `INDEX.md` | One line per file + reading order | Structure changes | EN | ~40 lines |
| `active.md` | Current focus, recent changes, next steps, open gotchas | Every working session (Stop reminder or /log:session) | EN | ~120 lines |
| `product.md` | Why the project exists, users, goals, non-goals | Rarely (/log:refresh) | EN | — |
| `tech.md` | Stack, dependencies, env, constraints | Rarely (/log:refresh) | EN | — |
| `architecture.md` | Modules, data flow, key patterns | On structural change | EN | — |
| `conventions.md` | Naming, code style, test & commit conventions | On new convention | EN | — |
| `decisions.md` | ADR-lite entries, append-only | On significant decision | EN | — |
| `archive/` | Overflowed active.md snapshots | When active.md exceeds cap | EN | — |
| `.doc/INDEX.md` | Timeline of iterations | Every iteration | zh-CN | — |
| `.doc/features/<slug>.md` | One living document per feature/effort | Every iteration on it | zh-CN | — |
| `plans/<slug>/state.md` | One kickoff's working state: phase, budget used, the decisions and `waiting_on` (the one item the owner owes an answer to). Not injected | At every kickoff stop and phase change (the `kickoff` skill) | EN | ~40 lines |
| `plans/<slug>/briefs/`, `reports/`, `spikes/` | What explorers were asked, what they answered, throwaway prototypes | During a `/kickoff` | mixed | — |
| `learnings.md` | The mistake notebook: corrections the owner gave. Each entry heading is the rule | When the owner corrects you, or a check shows an earlier judgement was wrong (`learnings` skill) | mixed | 15 active rules |

## Writing protocol

- **During work — significant decision made**: append to `decisions.md`:

  ```
  ### YYYY-MM-DD — <short title>
  Context: <1-2 lines>
  Decision: <1-2 lines>
  Consequences: <1-2 lines>
  ```
  Decisions the owner makes in a `/kickoff` review are recorded here too — one entry per decision, citing the review document.

- **The owner corrects your reasoning** — right away, not at the end of the work: record it in `learnings.md` with the `learnings` skill.

- **Finishing a unit of work** (Stop-hook reminder, `/log:session`, or your own judgment):
  1. Update `active.md`: rewrite the *Current focus / Recent changes / Next steps / Gotchas* sections and its "Last updated" header; the file starts with `> TL;DR：<当前进展一行说清>`. If it exceeds ~120 lines, move the older "Recent changes" into `archive/<YYYY-MM>.md` and leave a one-line pointer.
  2. Append an iteration entry (中文) to `.doc/features/<slug>.md`:

     ```
     ## 迭代 YYYY-MM-DD　<✅|🚧|⚠️>
     - **一句话**：<这次迭代做了什么，一行说清>
     - **目标**：<为什么做>
     - **改动**：<要点列表>
     - **文件**：<关键文件清单（路径 + 一句话）>
     - **决策**：<如适用，摘自 decisions.md>
     - **遗留**：<未完成 / 风险 / 下一步>
     ```

     New feature → create the file first with a header block: `# <标题>` / 一句话定位 / `**现状**：<当前状态 + 日期>` / related docs, then `## 背景`. Slug: short English kebab-case matching the feature.
  3. Add one row to `.doc/INDEX.md` (newest first): `| 日期 | 功能 | 一句话 | 状态 | 文档 |`
  4. If the project uses git, suggest to the user committing this iteration as **one commit** bundling code + `.doc/` + `.agent_doc/` changes, so each iteration is a single reviewable diff. Never commit without the user's consent.

- **Never rewrite or delete past `.doc/` entries** — it is an append-only chronicle; corrections go into a new entry.
- No secrets in either tree. Keep `active.md` small enough to inject and every file small enough to skim.

## Staleness

If a doc contradicts the code in front of you: trust the code. Fix the doc if cheap; otherwise flag it at the top of `active.md` (`stale: architecture.md §X — …`) so `/log:refresh` picks it up.
