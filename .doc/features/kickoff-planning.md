# 开工规划（kickoff-planning）

一句话定位：把 agent-logbook 和新的开工规划技能合成一个插件 agent-forge，ZCode 和 Cursor 都能用。

**现状**：🚧 v0.1.0 源码完成，本地校验全部通过；待安装试用（2026-12-10）

相关文档：`README.md`、`.agent_doc/decisions.md`（2026-12-10 的六条）、`docs/agent-logbook.md`

## 背景

之前只有日志簿（agent-logbook v0.3.0），解决的是跨会话记忆。这次要解决的是“开工之前”的问题：模型只给最常见的方案、AI 爱打补丁、方案怎么来的看不见。目标是把两者合成一个插件，新增 `/kickoff`：拆解需求，让低成本探索者去找结构不同的做法，能量的事用原型实测，最后交一份由人来敲定的评审。

## 迭代 2026-12-10　🚧

- **一句话**：agent-forge v0.1.0——日志簿原样并入，新增 kickoff 技能、三个子 agent、两端的清单和市场、评审检查脚本与仓库工具。
- **目标**：一个插件在 ZCode 和 Cursor 里都能用；整个过程对人透明。
- **改动**：
  - 新技能 `kickoff`：主文件（91 行）、四个阶段的 playbook、七个参考文件、`check-review.mjs`
  - 子 agent：`forge-scout`（调研）、`forge-spiker`（原型）、`forge-judge`（评审）。ZCode 版绑定低成本模型，Cursor 版默认跟随主对话的模型
  - 两份插件清单、两份市场清单、`/kickoff` 命令
  - 仓库脚本：`validate.mjs`、`check-review.test.mjs`、`smoke-test-hooks.mjs`、`install-cursor.mjs`
  - 日志簿迁入：命令和 hook 脚本逐字节一致；技能加三处；`hooks.json` 因目录改名改了 3 行路径
- **文件**：`plugins/agent-forge/`（插件）、`plugins/marketplace.json`、`.cursor-plugin/marketplace.json`、`scripts/`、`README.md`
- **决策**：见 `.agent_doc/decisions.md` 2026-12-10 的六条（合并、非默认目录名、决策分类、低成本探索者与退路、评审与机械检查、Cursor 不移植 hook）。
- **验证**：
  - `validate.mjs` 全过；检查脚本测试 6/6；hook 冒烟 12/12；ZCode 官方预检无错误；ZCode 本体的 `plugins validate` 返回清单有效。
  - 任务书试跑以通用子 agent 代行（插件未安装，没有那三个 agent 类型）。原型汇报落在固定字段，数字经主 agent 重跑核对一致（外部 grep 约 33 ms，纯 Node 约 7.5–10.5 ms，各 48 个命中）；调研汇报先写默认解、列五个候选只展开尾部三个，抽查的 3 处引用全部准确。目标项目 flowcine 前后核对均无改动。
  - 校验脚本第一次完整运行就抓到一个真问题：目录改名后 `hooks.json` 的脚本路径没跟着改，装上后三个 hook 会静默失效。
  - 试跑后折回两处：agent 规则和探索 playbook 写明标签的严格写法；探索 playbook 写明约束卡有歧义时怎么处理。
- **遗留**：
  - ⚠️ 子 agent 的模型绑定未验证：装好前没有 `agent-forge:forge-scout` 这些类型，试跑用的是当前模型。
  - ⚠️ Cursor 侧完全没有实测（开发机没装）。
  - ⚠️ 评审文档的检查脚本只查结构，不查内容真假。
  - 用户侧待办：添加市场、安装、停用旧的 Agent Logbook、在 flowcine 里试用。
