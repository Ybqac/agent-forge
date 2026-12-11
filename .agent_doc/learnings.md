# Learnings — corrections the owner gave
Last updated: 2026-12-11
> The active rules below are injected at every session start (ZCode) or read at the start of a task (Cursor).

## Entries

### L001 · Search the repo for the old path after a rename, before validating
status: candidate
kind: code
date: 2026-12-11
- **What I got wrong**: my reading: I renamed `hooks/` to `hooks-zcode/` and did not look for references to the old path, so `hooks.json` pointed at scripts that no longer existed.
- **What you said**: — (not owner-stated)
- **From now on**: Rename → `grep -rn "<old path>"` over the repo → fix every hit → run the validator.
- **Why**: 未给
- **Applies when**: any rename of a directory or file that other files reference
- **Recurred**: 0 (last —)
- **Source**: check · scripts/validate.mjs, 2026-12-10

### L002 · Tell every research subagent which sources it may read, and forbid mirrors
status: candidate
kind: process
date: 2026-12-11
applies-beyond-project: true
- **What I got wrong**: my reading: I sent research subagents out without saying where they may read from, and some came back with notes taken from third-party mirrors and proxies.
- **What you said**: — (not owner-stated)
- **From now on**: Every brief for a research subagent names the allowed first-party sources and forbids mirrors, proxies and CDN copies; a quote that did not come from the first-party source is discarded.
- **Why**: 未给
- **Applies when**: any subagent that researches on the web
- **Recurred**: 0 (last —)
- **Source**: self · 2026-12-10

### L003 · Pin the exact syntax of anything a script will check when writing a brief
status: candidate
kind: process
date: 2026-12-11
applies-beyond-project: true
- **What I got wrong**: my reading: the brief showed an evidence label but did not fix its exact form, so the explorer wrote `[猜测：…]` with the explanation inside the bracket, which `check-review.mjs` rejects.
- **What you said**: — (not owner-stated)
- **From now on**: When a brief asks for text a script parses, the brief writes the exact accepted form and says where explanations go.
- **Why**: 未给
- **Applies when**: any brief that asks for labels, headings or fields a script reads
- **Recurred**: 0 (last —)
- **Source**: check · spot-check of the dry-run scout report, 2026-12-10

### L004 · Put a timeout on every network call a brief asks for
status: candidate
kind: process
date: 2026-12-11
applies-beyond-project: true
- **What I got wrong**: my reading: a research brief asked for `curl` without a time limit; three calls hung for more than ten minutes and the subagent returned nothing.
- **What you said**: — (not owner-stated)
- **From now on**: Every network command in a brief carries a time limit (`curl --max-time 20`), and the brief says to report a failed source as not opened instead of retrying without end.
- **Why**: 未给
- **Applies when**: any brief that asks a subagent to fetch from the network
- **Recurred**: 0 (last —)
- **Source**: self · 2026-12-11

## Retired

