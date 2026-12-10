# Agent Logbook（开发日志簿）

> 给长任务开发维护两套持久文档：`.agent_doc/`（agent 记忆，会话开始自动注入）+ `.doc/`（中文功能编年史，按迭代 review）。

## 为什么

长任务开发中跨会话丢上下文：agent 每次重读整个项目、决策蒸发、人记不清每次会话做了什么。本插件用确定性 hooks（而非模型自觉）维护一份"外部记忆"，并给人类留一份可 diff 审阅的迭代记录。

## 安装（本地测试市场）

1. 插件市场 → 添加 → 添加插件市场，粘贴本插件的 `plugins/` 目录
2. 个人 → Agent Logbook → 安装

**依赖**：`node` 在 PATH 上（hook 脚本运行时）。

## 使用

| 命令 / 机制 | 作用 |
|---|---|
| `/log:init` | 建档：新项目或中途注入（扫描代码 + 中文访谈 → 逆向生成基线文档） |
| SessionStart hook | 检测到 `.agent_doc/` 就自动注入 `INDEX.md` + `active.md`，免去重读项目 |
| Stop hook | 本会话有实质文件改动时，收尾提醒补记一次（防循环：每会话至多一次） |
| `/log:session` | 手动补写迭代日志（兜底） |
| `/log:refresh` | 文档校准：对照代码修正漂移、归档超长的 active.md |

## 行为约定

- **Opt-in**：项目里没有 `.agent_doc/` 时，所有 hook 静默退出，绝不影响原生工作流
- **Token 经济**：只注入最小工作集（INDEX + active），其余按需读取
- **Git 闭环**：一次迭代 = 一个 commit（代码 + `.doc/` + `.agent_doc/` 同提交，diff 即审阅单元）；仅经用户同意才提交
- **编年史只追加**：`.doc/` 不改写历史，更正写新条目

## 文档规范

写作协议内置在 `agent-doc` skill 中，吸收自成熟文档实践：Diátaxis（一文件一事）、Keep a Changelog（固定字段/带日期/最新在前）、Google 风格指南（简明/主动/短句）、倒金字塔（TL;DR 前置）。

## Roadmap

- 同会话多次安全提醒（补记后又有新改动时）
- `/log:review` 周报聚合
- GitHub 市场发布（跨设备）
