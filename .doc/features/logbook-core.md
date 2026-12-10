# 核心机制（logbook-core）

> 一句话：v0.2 三项增强——git 迭代闭环、active.md 超长自检、自举日志簿。

**现状**：🚧 已更新至 0.2.0，复验中（2026-11-22）

## 背景
v0.1 验收通过后进入迭代。用户选定 v0.2 范围：A git 迭代闭环 + B 超长自检 + C 自举（D 多次提醒因打扰风险延后）。

## 迭代 2026-11-22（v0.2）
- **目标**：让 diff review 真正闭环、防止注入文件腐烂、用日志簿开发日志簿。
- **改动**：
  - A：Stop 提醒与 skill 约定"一次迭代 = 一个 commit"（代码 + `.doc/` + `.agent_doc/` 同提交，仅经用户同意才提交）。
  - B：SessionStart 注入时检测 active.md 超 120 行即追加归档/refresh 建议告警。
  - C：工作区根目录建自举 `.agent_doc/`（7 文件，英文）+ `.doc/`（中文编年史），本条即首条之一。
- **文件**：`hooks/scripts/stop-check.mjs`（提醒文案）、`hooks/scripts/session-start.mjs`（超长自检，重写）、`skills/agent-doc/SKILL.md`（commit 约定）、`.zcode-plugin/plugin.json`（0.2.0）、`smoke-test.mjs`（+1 用例）、`plugins/marketplace.json`（同步）。
- **决策**：新增 ADR"one iteration = one commit"。
- **遗留**：用户侧需刷新市场→更新插件→复验；D（多次提醒）、`/log:review` 周报、GitHub 发布在 backlog。
- **验证**：回归测试 12/12 通过；真机复验待用户操作。
