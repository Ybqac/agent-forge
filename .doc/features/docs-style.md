# 文档规范（docs-style）

> 一句话：把成熟文档实践（Diátaxis / Keep a Changelog / Google 风格指南 / README 范式）蒸馏进 agent-logbook 的写作协议与模板。

**现状**：v0.3.0 源码完成，待用户刷新市场→更新→复验（2026-11-22）
相关：`.agent_doc/decisions.md`、`plugins/agent-logbook/skills/agent-doc/SKILL.md`

## 背景
v0.2 交付后用户提出：应向成熟项目学习文档撰写与可读性。调研四个范式（Diátaxis 四象限、Keep a Changelog 六原则、README 结构共识、Google 风格指南），各自提炼一条可执行规则后落地。

## 迭代 2026-11-22　🚧
- **一句话**：新增插件 README，SKILL 增加 6 条写作风格规则，模板全面升级（TL;DR 前置、状态标记、最新在前、feature 头部块），自举文档同步回填。
- **目标**：让所有后续生成的文档天然符合最佳实践，而不依赖每次临场发挥。
- **改动**：
  - 新增 `README.md`（入口：一句话定位/为什么/安装/用法表/行为约定/Roadmap）
  - SKILL.md 新增 "Writing style" 六条 + 迭代条目/active.md/INDEX 模板升级
  - `/log:init` 模板对齐（active 带 TL;DR、INDEX 五列表、feature 头部块）
  - 工作区自举文档回填为新格式（本文档即示例）
- **文件**：`plugins/agent-logbook/{README.md, skills/agent-doc/SKILL.md, commands/log/init.md}`；`.agent_doc/{active,conventions,decisions}.md`；`.doc/INDEX.md`
- **决策**：ADR "Docs style layer from mature practice"。
- **遗留**：用户刷新市场 → 更新 0.3.0 → 在新项目跑 `/log:init` 复验（产出应带 TL;DR 与状态标记）。
