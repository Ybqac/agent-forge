# Conventions
Last updated: 2026-12-11

## Doc style (v0.3, distilled from mature practice — full rules in the agent-doc skill)
- One job per file; split mixed-content files and link from INDEX.md (Diátaxis).
- Inverted pyramid: `active.md` and every iteration entry start with a one-line TL;DR.
- For humans: fixed field sets, ISO dates, `.doc/INDEX.md` newest first, no raw log/git dumps (Keep a Changelog).
- Plain and direct: EN — second person/present/active/short; zh — 短句、要点化、动词开头 (Google style guide).
- Status is visible: ✅ / 🚧 / ⚠️ on iteration entries and INDEX rows.

## Language split
- `.agent_doc/` English (token economy, retrieval fidelity). `.doc/` Chinese (human reads fast). Interview questions to the user: Chinese.

## File budgets
- `INDEX.md` ≤ ~40 lines; `active.md` ≤ ~120 lines (SessionStart warns beyond this); other files "small enough to skim".
- Injection caps: INDEX ≤2500 chars, active ≤9000 chars.
- `learnings.md`: at most 15 active rules are injected (≤2500 chars); candidates and retired entries cost no context.

## Chronickle rules
- `.doc/` is append-only; never rewrite or delete past iteration entries; corrections go in a new entry.
- One feature = one living doc `.doc/features/<kebab-slug>.md` with `## 背景` + dated `## 迭代 YYYY-MM-DD` sections.
- `.doc/INDEX.md` line per iteration: `| 日期 | 功能 | 摘要 | 文档 |`.

## Git
- This repository is `D:\Project\agent-forge`, pushed to `Ybqac/agent-forge` (private) over SSH, branch `main`.
- One iteration = one commit bundling code + `.doc/` + `.agent_doc/` changes → each commit diff is a reviewable iteration.
- Never commit or push without user consent.

## Development
- Before a version bump, all of these must pass: `node scripts/validate.mjs`, `node --test scripts/check-review.test.mjs scripts/hooks-json.test.mjs`, `node scripts/smoke-test-hooks.mjs`.
- Every hook behavior change keeps a regression case in `scripts/smoke-test-hooks.mjs`. The test runs in a private temp sandbox and must never touch the real hook state directory.
- Every matcher in `hooks.json` is exercised by samples in `scripts/hooks-json.test.mjs`, in the JSON-wrapped form ZCode tests it against.
- Every new check in `check-review.mjs` gets a case in `scripts/check-review.test.mjs`: a good fixture that must pass, and a broken fixture that must fail.
- A version bump touches four files: both `plugin.json` manifests and both `marketplace.json` files. `validate.mjs` compares them.
- Agent bodies live in `agents-zcode/`; `node scripts/validate.mjs --fix-agents` copies them into `agents-cursor/`.
- Skill prose is English (like `agent-doc`). Documents produced for the owner are Chinese with fixed Chinese headings.
- ZCode-only components never use Cursor's default folder names (`hooks/`, `agents/`).
- Version bumps: patch = text/format fixes; minor = new behavior; breaking = major.
- No secrets in either doc tree.
