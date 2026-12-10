# Agent Forge

> 开工规划 + 开发日志簿，打包成一个插件，ZCode 和 Cursor 都能用。

## 它解决什么

写一个新功能之前，有三个反复出现的问题：

| 问题 | 常见结果 | 这个插件的做法 |
|---|---|---|
| 模型只给训练集里最常见的方案 | 问“加水印”就得到 ffmpeg，不差，但不一定适合你 | 先说出默认解，再派几个低成本的探索者从**不同的搜索方向**去找别的做法 |
| AI 爱打补丁 | 功能越加越歪，久了成屎山 | 如果在原结构上扩展需要加特殊分支，就把“扩展还是重构”单独列成一个决策，把代价摆出来 |
| 方案怎么来的你看不见 | 只能接受或拒绝一个结论 | 每份任务书、每份原始汇报都存档；每个结论带证据标签；你在一个评审文档里敲定 |

核心是一条：**能量的事让实验定，该你定的事停下来等你。**

## 里面有什么

| 组件 | 入口 | 作用 |
|---|---|---|
| 开工规划 | `/kickoff <需求>` | 拆解需求 → 探索多种做法 → 写评审 → 你敲定 → 出实施计划 |
| 开发日志簿 | `/log:init`、`/log:session`、`/log:refresh` | `.agent_doc/`（agent 记忆）和 `.doc/`（中文迭代编年）。ZCode 里开会话时自动注入、收尾时提醒补记 |

两个技能是 `kickoff` 和 `agent-doc`。日志簿部分来自 [agent-logbook](docs/agent-logbook.md) v0.3.0：命令和 hook 脚本原样迁入；`agent-doc` 技能只加了三处（计划目录的说明、没有 hook 时怎么读、kickoff 决策的记录）；`hooks.json` 因为目录改名改了 3 行路径。

## 怎么跑

`/kickoff` 先量尺寸。小改动走快路径：不派探索者，直接给一份简短评审，等你点头。项目级的需求走完整流程：

| 阶段 | 做什么 | 产出 |
|---|---|---|
| 1 拆解 | 复述需求；拆成编号的小功能，每个写“独立怎么验”；找出决策点并分类 | `01-decompose.md` |
| 2 探索 | 量基线、校准术语、写评分标准；按决策类别派探索者或原型 | 任务书、原始汇报、原型 |
| 3 评审 | 写入围方案；独立评审打分；读者检查；**停下等你** | `02-review.md` |
| 4 敲定与计划 | 记录你的选择；写实施计划；写回日志簿 | `03-plan.md` |

**四类决策**决定了谁说了算：

| 类别 | 含义 | 谁定 |
|---|---|---|
| 惯例 | 项目里已经有做法 | 直接照做，不探索 |
| 实证 | 实验能定（性能、可行性、兼容性） | 原型实测，不问你 |
| 偏好 | 实验定不了（产品取舍、体验） | 你，从 2–3 个结构不同的方案里选 |
| 不可逆 | 改动大、回不去 | 永远是你，并且明确标出 |

实测分不出高下时，降级为偏好，连同数字一起交给你。

**不会先问你一轮澄清问题。** 我做的假设和替你选的默认值，都列在评审的“假设与默认值”里，带理由，你可以逐条纠正。

## 安装

需要 `node` 在 PATH 上（日志簿的 hook 要用）。

### ZCode

1. 插件市场 → 添加 → 添加插件市场，粘贴本仓库的 `plugins` 目录。
2. 个人 → Agent Forge → 安装。
3. 如果旧的 **Agent Logbook** 插件还开着，把它停用。两个插件带同名的 `agent-doc` 技能、`/log:*` 命令和同一组 hook，同时开会重复注入、重复提醒。

### Cursor

```bash
node scripts/install-cursor.mjs
```

把 `plugins/agent-forge` 复制到 `~/.cursor/plugins/local/agent-forge`（必须是真实复制：Cursor 不加载指向别处的符号链接）。然后重启 Cursor 或执行 `Developer: Reload Window`，在 Customize 里确认出现两个技能和三个子 agent。Cursor 需要允许导入本地插件。

也可以把本仓库当市场导入（团队版）：清单在 `.cursor-plugin/marketplace.json`。

## 用法

| 命令 | 作用 |
|---|---|
| `/kickoff <需求描述>` | 开始规划 |
| `/kickoff 继续` | 从评审接上，不重新探索 |
| `/log:init` | 给项目建日志簿 |
| `/log:session` | 手动补记一次迭代 |
| `/log:refresh` | 对照代码校准文档 |

规划过程的文件放在项目的 `.agent_doc/plans/<slug>/` 下。给你看的文档放在项目放设计文档的地方；项目没有约定时放 `.doc/plans/<slug>/`。

## 评审文档

`02-review.md` 是你唯一需要坐着读完的东西。固定结构：

```
速览：要决定什么、各推荐哪个、怎么回复
需求与范围：你的原话 → 我的复述｜目标 / 非目标 / 反目标｜约束
  假设与默认值（每条带理由，标“我代定”）｜待澄清
待你决定的决策 D1…：评分标准｜2–3 个入围方案｜两列评分｜分歧｜落选方案
已由实测定下的事 E1…：问题、命令、原始输出、结论、没验证的
按惯例直接做的小功能｜没验证的 / 已知风险｜附：任务书与原始汇报
```

每个入围方案的字段顺序固定：**用起来什么样 → 实际怎么实现 → 取舍 → 证据 → 影响面与可逆性 → 风险**。先看怎么用，再看怎么实现。

证据只有三种标签：`[实测 E1]`、`[推断 <出处>]`、`[猜测]`。实测必须对应一条能重跑的命令和留下的原始输出，而且数字由主 agent 重跑一遍，不采信探索者自报。

技能自带一个检查脚本，评审交给你之前必须通过：

```bash
node plugins/agent-forge/skills/kickoff/scripts/check-review.mjs <02-review.md 的路径>
```

它查结构和证据链（章节是否齐全、每个决策是否有 3–6 条评分标准和至少两个结构不同的方案、每个实测是否找得到原始输出、有没有方案悄悄违反硬约束）。它不查内容真假。

## 探索者与模型

| 子 agent | 做什么 | ZCode 里绑定的模型 |
|---|---|---|
| `forge-scout` | 只读调研，一次一个视角 | GLM-5.3-Flash |
| `forge-spiker` | 写一次性原型并实测 | GLM-5.3-Flash |
| `forge-judge` | 按评分标准打分，并把评审当读者读一遍 | GLM-5.3 |

- ZCode 版在 `plugins/agent-forge/agents-zcode/`，每个文件头部的 `model` 行可以改。换机器或换套餐后如果模型不可用，技能会停下来告诉你要改哪一行。
- Cursor 版在 `plugins/agent-forge/agents-cursor/`，默认 `model: inherit`（跟随主对话的模型），想绑定低成本模型就改这一行。
- 两边的正文完全相同。改了 ZCode 版的正文后运行 `node scripts/validate.mjs --fix-agents` 同步到 Cursor 版。
- 每个需求的预算：最多 12 个探索者；每个决策最多 1 个原型、1 个评审，外加 1 次读者检查。

## 原型的边界

原型是一次性的，规则写死在技能里：

- 一个原型只回答一个决策点；没有决策点就不做原型。
- 只能写在 `.agent_doc/plans/<slug>/spikes/` 里。不改项目文件，不装任何东西，不搭框架，不写测试，十分钟为限。
- 留下可重跑的命令和原始输出。实施计划不建立在原型代码上；想保留某个原型是另一个由你提的决定。
- 如果某个做法必须装了东西才能测，探索者会停下来把问题交给你，而不是自己装。

规则划的是范围，真正的防线是会话的权限模式：需要确认的命令仍然会停下来。

## 开发这个仓库

```bash
node scripts/validate.mjs                # 清单、组件路径、frontmatter、市场条目、占位符、语法
node scripts/validate.mjs --fix-agents   # 把 agents-zcode 的正文同步到 agents-cursor
node --test scripts/check-review.test.mjs
node scripts/smoke-test-hooks.mjs        # 日志簿三个 hook 的 12 个用例，在临时沙箱里跑
node scripts/install-cursor.mjs --dry-run
```

改了插件内容后要更新版本号：`plugins/agent-forge/.zcode-plugin/plugin.json`、`plugins/agent-forge/.cursor-plugin/plugin.json` 和两份 `marketplace.json` 里的版本要一致，`validate.mjs` 会检查。

## 目录结构

```
agent-forge/
├── .cursor-plugin/marketplace.json     Cursor 市场（仓库根）
├── plugins/
│   ├── marketplace.json                ZCode 市场（ZCode 里粘贴这个目录）
│   └── agent-forge/
│       ├── .zcode-plugin/plugin.json   ZCode 清单
│       ├── .cursor-plugin/plugin.json  Cursor 清单
│       ├── skills/
│       │   ├── kickoff/                开工规划：SKILL.md + playbooks/ + references/ + scripts/
│       │   └── agent-doc/              日志簿的读写协议
│       ├── commands/                   kickoff.md、log/{init,refresh,session}.md
│       ├── agents-zcode/               ZCode 子 agent
│       ├── agents-cursor/              Cursor 子 agent
│       └── hooks-zcode/                ZCode hooks（Cursor 不移植）
├── scripts/                            校验、测试、装进 Cursor
├── docs/agent-logbook.md               日志簿组件 v0.3.0 的原说明
├── .agent_doc/  .doc/                  本仓库自己的日志簿
└── README.md
```

ZCode 专用的目录不带默认名字（`hooks-zcode/`、`agents-zcode/`）：Cursor 会自动加载插件根目录下名为 `hooks/`、`agents/`、`commands/`、`skills/` 的默认目录，带默认名字的话，ZCode 格式的 hook 和 agent 会被 Cursor 当成自己的加载。`skills/` 和 `commands/` 两边格式通用，共用。

## 已知限制

- **ZCode 里子 agent 的加载没有在安装后验证过。** ZCode 的指南把清单里的 `agents` 写成“只记录、不执行”，但官方插件的 agent 实际会出现在 agent 类型列表里。装好后如果没有 `agent-forge:forge-scout` 这些类型，技能会退回通用子 agent，把 agent 的规则和任务书一起交给它，并在状态文件里记下这次退回。
- **ZCode 里的“只读”是靠指令约束的**，不是硬边界。真正的防线是会话的权限模式。Cursor 里 `forge-scout` 和 `forge-judge` 是 `readonly: true`，由 Cursor 强制。
- **Cursor 这边没有实测**：开发它的机器上没有装 Cursor，格式是照 Cursor 官方模板和官方插件仓库写的。
- **Cursor 里没有日志簿的 hook**：不会自动注入，也不会收尾提醒，要靠技能自己读写。
- 探索者用的是低成本模型，汇报可能跑偏格式。技能的对策是退回重写一次，仍不对就只保留有效的部分并标明“未产出”，不会替它编。
- 评分表里“独立评审”那一列来自另一个模型实例，它是独立的，但不是人。

## 致谢

做法上借鉴了这些开源项目，都是读过原文之后挑着用的：

- [pstack](https://github.com/cursor/plugins/tree/main/pstack)（Lauren Tan）：先写评分标准再撒网、落选要写原因、方案先讲怎么用再讲机制、证据分三档、原型是一次性的。“妄想目标”（要一个离谱的结果来改变搜索方式）也来自她的实践。
- [superpowers](https://github.com/obra/superpowers)：先量尺寸再决定流程、交稿前让别人当读者挑毛病、“只有对方说过的才算对方说的”。
- [spec-kit](https://github.com/github/spec-kit)：编号的需求、Given/When/Then 的验收场景、带并行标记的任务。
- [Cursor 官方插件模板](https://github.com/cursor/plugin-template) 与 [cursor/plugins](https://github.com/cursor/plugins)：Cursor 清单和市场清单的形态。
