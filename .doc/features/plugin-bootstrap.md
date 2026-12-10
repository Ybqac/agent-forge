# 插件奠基（plugin-bootstrap）

> 一句话：完成调研与设计，交付 v0.1 并通过三项真机验收。

**现状**：✅ 已验收（2026-11-22）

## 背景
长任务开发中跨会话丢上下文：agent 每次重读项目、决策蒸发、人记不清每次会话干了什么。目标：`.agent_doc/`（agent 持久记忆，英文）+ `.doc/`（人类编年史，中文）双轨文档，hook 确定性驱动，不动 ZCode 原生工作流。

## 迭代 2026-11-22（v0.1）
- **目标**：完成调研、定设计、交付可安装的 v0.1。
- **改动**：
  - 调研：Cline Memory Bank（分类思想+全量读取教训）、Kiro steering（低频/高频分离）、Spec Kit（流程模板化）、BMAD（角色流水线，过重）、Anthropic 上下文工程（compaction/渐进披露/结构化笔记）、hooks 生态（确定性触发）。
  - 四项设计决策：混合式触发、按功能迭代组织 .doc、EN/zh 语言分轨、全量提交 git。
  - 确认纯 skill 不够（无 SessionStart 注入、无斜杠命令），走插件形态。
- **文件**：`plugins/agent-logbook/` 9 个源文件（manifest、hooks.json、3 个 hook 脚本、agent-doc skill、3 个 /log:* 命令）+ `plugins/marketplace.json` + `smoke-test.mjs`。
- **决策**：见 `.agent_doc/decisions.md` 前 6 条（插件形态、混合触发、功能制、语言分轨、全提交、Claude Code 兼容 schema）。
- **遗留**：hook 输出 schema 需真机验证（后已验证）；无 git 仓库。
- **验收**：本地 11 项 hook 测试全过；安装后三项验收（建档访谈 / 会话注入 / 收尾提醒）全部通过 ✅
