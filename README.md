# Agent Forge

> 开工规划 + 开发日志簿，打包成一个插件，ZCode 和 Cursor 都能用。

## 它解决什么

写一个新功能之前，和写的过程中，有四个反复出现的问题：

| 问题 | 常见结果 | 这个插件的做法 |
|---|---|---|
| 模型只给训练集里最常见的方案 | 问“加水印”就得到 ffmpeg，不差，但不一定适合你 | 先说出默认解，再派几个低成本的探索者从**不同的搜索方向**去找别的做法 |
| AI 爱打补丁 | 功能越加越歪，久了成屎山 | 如果在原结构上扩展需要加特殊分支，就把“扩展还是重构”单独列成一个决策，把代价摆出来 |
| 方案怎么来的你看不见 | 只能接受或拒绝一个结论 | 每份任务书、每份原始汇报都存档；每个结论带证据标签；每个决策你都在对话里逐个敲定，评审文档是一本随之生长的决策记录 |
| 你纠正过的逻辑，换个会话又错一遍 | 同一个坑反复踩，每次都要重新解释一遍 | 纠正记进项目的错题本，生效的规则每次开会话都注入 |

核心是两条：**能量的事让实验定，该你定的事停下来等你；你纠正过的事，不该纠正第二遍。**

## 里面有什么

| 组件 | 入口 | 作用 |
|---|---|---|
| 开工规划 | `/kickoff <需求>` | 拆解需求 → 先问清只有你知道的事 → 一个决策一轮：背后探索、对比，摆出少数方案，停下等你 → 出实施计划 |
| 开发日志簿 | `/log:init`、`/log:session`、`/log:refresh` | `.agent_doc/`（agent 记忆）和 `.doc/`（中文迭代编年）。ZCode 里开会话时自动注入、收尾时提醒补记 |
| 错题本 | 你纠正它时自动；`/log:correction` 手动 | 纠正记在 `.agent_doc/learnings.md`，生效的规则开会话时注入。ZCode 里消息像纠正时会提醒它记 |

三个技能是 `kickoff`、`agent-doc` 和 `learnings`。日志簿部分来自 [agent-logbook](docs/agent-logbook.md) v0.3.0：迁入时命令和 hook 脚本原样照搬；v0.2.0 起为了错题本改了两个 hook 脚本和 `/log:*` 命令，见下面的“错题本”；v0.3.0 把 kickoff 从“一次交一份评审”改成逐个决策的头脑风暴。

## 怎么跑

`/kickoff` 先量尺寸。小改动走快路径：不派探索者，只有你知道的事先问清，再给一份简短评审，等你点头。项目级的需求是一场头脑风暴，一次只过一件事：

| 阶段 | 做什么 | 产出 |
|---|---|---|
| 1 拆解 | 复述需求；拆成编号的小功能，每个写“独立怎么验”；找出决策点并分类、排序 | `01-decompose.md` |
| 2 问你 | 只有你知道、而且会改变方案的事，**一次问一个，停下等答**。项目里读得到的、能量出来的、不值得你费心的，不问 | `02-review.md` 开头：范围和你的回答 |
| 3 逐个定 | 按顺序一个决策一轮：背后派探索者或原型 → 多方对比 → 给你看 2–3 个结构不同的方案和推荐 → **停下等你** → 记下 → 下一个 | 任务书、原始汇报、原型、决策记录 |
| 4 计划 | 全部敲定后写实施计划；写回日志簿 | `03-plan.md` |

**四类决策**决定了谁说了算：

| 类别 | 含义 | 谁定 |
|---|---|---|
| 惯例 | 项目里已经有做法 | 直接照做，不探索 |
| 实证 | 实验能定（性能、可行性、兼容性） | 原型实测，不问你 |
| 偏好 | 实验定不了（产品取舍、体验） | 你，从 2–3 个结构不同的方案里选 |
| 不可逆 | 改动大、回不去 | 永远是你，并且明确标出 |

实测分不出高下时，降级为偏好，连同数字一起交给你。

**这是你和我之间的头脑风暴，不是一次交卷。** 遇到要定的事就停下来问你，一次只问一件、只定一件，没有“全部按推荐”这种一键回复。你看到的是多方对比后留下的 2–3 个方案，机制各不相同；原始汇报、落选方案和打分表留在文件里，只给链接。只有你知道的事——做什么、给谁做、上什么平台、谁来写代码、范围、时间——我问，不替你假定。替你定的只有不值得你费心的小问题，列在“假设与默认值”里，带理由。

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
| `/kickoff 继续` | 从停下的地方接上：重新摆出正在等你的那一个问题或决策；不重新探索，不跳步 |
| `/log:init` | 给项目建日志簿 |
| `/log:session` | 手动补记一次迭代 |
| `/log:refresh` | 对照代码校准文档，并整理错题本 |
| `/log:correction <内容>` | 把你点名的一条纠正记进错题本，立即生效 |

规划过程的文件放在项目的 `.agent_doc/plans/<slug>/` 下。给你看的文档放在项目放设计文档的地方；项目没有约定时放 `.doc/plans/<slug>/`。

## 评审文档

`02-review.md` 是一本决策记录，定一件写一件，不是一次交来的评审。每次停下来，对话里只有当前这一件事的短说明；细节都在这份文档里。固定结构：

```
速览：现在只定哪一件事、推荐什么；之后还有什么
需求与范围：你的原话 → 我的复述｜目标 / 非目标 / 反目标｜约束
  问过你的事（问了什么、你的原话回答、它改变了什么）｜假设与默认值（只放小问题，标“我代定”）｜待澄清
决策结果：每个决策一行——还没轮到 / 等你敲定 / 选了什么、谁定的
待你决定的决策 D1…（轮到才写）：评分标准｜2–3 个入围方案｜两列评分｜分歧｜落选方案
已由实测定下的事 E1…：问题、命令、原始输出、结论、没验证的
按惯例直接做的小功能｜没验证的 / 已知风险｜附：任务书与原始汇报
```

每个入围方案的字段顺序固定：**用起来什么样 → 实际怎么实现 → 取舍 → 证据 → 影响面与可逆性 → 风险**。先看怎么用，再看怎么实现。

证据只有三种标签：`[实测 E1]`、`[推断 <出处>]`、`[猜测]`。实测必须对应一条能重跑的命令和留下的原始输出，而且数字由主 agent 重跑一遍，不采信探索者自报。

技能自带一个检查脚本，每次停下来之前都必须通过；全部定完、写计划之前，再带 `--final` 跑一次：

```bash
node plugins/agent-forge/skills/kickoff/scripts/check-review.mjs <02-review.md 的路径> [--final]
```

它查结构和证据链（章节是否齐全、每个决策是否有 3–6 条评分标准和至少两个结构不同的方案、每个实测是否找得到原始输出、有没有方案悄悄违反硬约束），也查“一次只定一件”：同时有几个决策或几个问题开着、还没轮到的决策提前写好了方案、该你定的决策记成了别人定的、文档里出现“全部按推荐”，都不过。它不查内容真假。

## 探索者与模型

子 agent 绑什么模型不是本插件的硬性要求——下表的模型只是举例（写文档时的套餐），贵的给评审、便宜的给跑量是这个思路，具体绑什么按你的套餐和机器换即可。

| 子 agent | 做什么 | 绑定模型（示例） |
|---|---|---|
| `forge-scout` | 只读调研，一次一个视角 | 如 GLM-5.3-Flash |
| `forge-spiker` | 写一次性原型并实测 | 如 GLM-5.3-Flash |
| `forge-judge` | 给不可逆的决策和拿不准的打分；全部定完后，把整份决策记录当读者读一遍 | 如 GLM-5.3 |

- ZCode 版在 `plugins/agent-forge/agents-zcode/`，每个文件头部的 `model` 行可以改。换机器或换套餐后如果模型不可用，技能会停下来告诉你要改哪一行。
- Cursor 版在 `plugins/agent-forge/agents-cursor/`，默认 `model: inherit`（跟随主对话的模型），想绑定低成本模型就改这一行。
- 两边的正文完全相同。改了 ZCode 版的正文后运行 `node scripts/validate.mjs --fix-agents` 同步到 Cursor 版。
- 每个需求的预算：最多 12 个探索者；每个决策最多 1 个原型、1 个评审。评审只派给不可逆的决策和主 agent 拿不准的打分，免得你每停一次都要多等几分钟；读者检查每个需求一次，放在最后。

## 原型的边界

原型是一次性的，规则写死在技能里：

- 一个原型只回答一个决策点；没有决策点就不做原型。
- 只能写在 `.agent_doc/plans/<slug>/spikes/` 里。不改项目文件，不装任何东西，不搭框架，不写测试，十分钟为限。
- 留下可重跑的命令和原始输出。实施计划不建立在原型代码上；想保留某个原型是另一个由你提的决定。
- 如果某个做法必须装了东西才能测，探索者会停下来把问题交给你，而不是自己装。

规则划的是范围，真正的防线是会话的权限模式：需要确认的命令仍然会停下来。

## 错题本

你纠正过的逻辑，换个会话它不该再错一遍。纠正记在项目的 `.agent_doc/learnings.md`，生效的规则每次开会话都注入，所以下一个会话一开始就知道。

**一条纠正要三问都是“是”才记：**

1. **是纠正，不是新信息。** 你否定的是它已经做出的判断，不是提新需求、改口味，或补一个它当时不可能知道的事实。
2. **以后还会犯。** 换个会话、换个功能，同样的错还会出现。
3. **不是已经写在某处的。** 代码、文档或约定里已经写了的规则不算新错题，算那条规则的“再犯”。错是怎么发现的（校验脚本、评审、它自己回头看）不影响记不记。

**过了三问，按信号分三档：**

| 信号 | 处理 |
|---|---|
| 你明说“错了 / 不对”，或给出正确逻辑否定它的判断 | 立即记，生效 |
| `/kickoff` 评审里你推翻推荐，理由是它的推理有漏洞 | 立即记，生效 |
| 同一个提醒说到第二遍 | 已有条目记“再犯”，没有就新建并生效 |
| 你回退改动但没说原因 | 记为候选，不注入 |
| 校验脚本、评审 agent 抓到它本该知道的错 | 记为候选，不注入 |
| 它自己事后发现错了，或拿不准是不是纠正 | 记为候选，不注入，也不问你 |

新需求、改口味、一次性指令、你改主意（记 ADR）、普通调试，都不记。代码逻辑、对项目的错误假设、做事的方式、环境与工具的事实，四类都收。

**一条条目长这样。** 标题就是规则，注入的就是标题；下面才是错在哪、你说了什么：

```
### L001 · Search the repo for the old path after a rename, before validating
status: candidate
kind: code
date: 2026-12-11
- **What I got wrong**: my reading: I renamed `hooks/` to `hooks-zcode/` and did not look for references to the old path.
- **What you said**: — (not owner-stated)
- **From now on**: Rename → grep the old path → fix every hit → run the validator.
- **Why**: 未给
- **Applies when**: any rename of a directory other files reference
- **Recurred**: 0 (last —)
- **Source**: check · scripts/validate.mjs, 2026-12-10
```

- 记完它会告诉你一句“已记错题 L003：…”或“已记为候选 L005：…”。文件就是 Markdown，你随时改、随时删。
- 同一个纠正第二次出现，不新增条目，只在原条目记“再犯”并写下这次的借口。再犯到两次，它要把规则写具体、改成机械检查，或写进 `conventions.md`。
- 不按时间自动退休。规则被别处吸收、你划掉、条目里的路径不存在了、两条规则互相矛盾，才退休。生效规则最多注入 15 条。
- `/log:refresh` 会列出候选让你说“算 / 不算”，并报一组数：新增、候选、再犯。
- 明显跨项目的条目只做标记，收尾时列给你。它不写项目以外的任何文件。

**两端的差别。** ZCode 里，开会话时注入生效规则；你发来的消息里有“不对、错了、想错”这类词时，hook 会补一句“如果是纠正，现在就记”；收尾提醒里也有一条。Cursor 没有 hook，注入和提醒都没有，只靠 `learnings` 技能自己的描述触发，开工时由它自己读生效规则。想点名记一条，用 `/log:correction`。

## 开发这个仓库

```bash
node scripts/validate.mjs                # 清单、组件路径、frontmatter、市场条目、matcher、占位符、语法
node scripts/validate.mjs --fix-agents   # 把 agents-zcode 的正文同步到 agents-cursor
node --test scripts/check-review.test.mjs scripts/hooks-json.test.mjs
node scripts/smoke-test-hooks.mjs        # 四个 hook 的 20 个用例，在临时沙箱里跑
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
│       │   ├── agent-doc/              日志簿的读写协议
│       │   └── learnings/              错题本：什么时候记、怎么记
│       ├── commands/                   kickoff.md、log/{init,refresh,session,correction}.md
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

- **逐个定的流程还没有在真实会话里跑过。** v0.3.0 是照着一次真实的失败（四个决策、十二个方案、一次硬停、“全部按推荐”）折回去的，靠检查脚本的用例和纸面推演验证；装上后的第一次 `/kickoff` 才算数。
- **检查脚本分不清“小问题”和“替你做的假定”。** 它拦得住一次摆多个决策、提前写好方案、记错谁定的；拦不住把只有你知道的事写成“我代定”的小问题。看到就直说。
- **ZCode 里子 agent 的加载没有在安装后验证过。** ZCode 的指南把清单里的 `agents` 写成“只记录、不执行”，但官方插件的 agent 实际会出现在 agent 类型列表里。装好后如果没有 `agent-forge:forge-scout` 这些类型，技能会退回通用子 agent，把 agent 的规则和任务书一起交给它，并在状态文件里记下这次退回。
- **ZCode 里的“只读”是靠指令约束的**，不是硬边界。真正的防线是会话的权限模式。Cursor 里 `forge-scout` 和 `forge-judge` 是 `readonly: true`，由 Cursor 强制。
- **Cursor 这边没有实测**：开发它的机器上没有装 Cursor，格式是照 Cursor 官方模板和官方插件仓库写的。
- **Cursor 里没有日志簿的 hook**：不会自动注入，收尾和被纠正时也不提醒，要靠技能自己读写。
- **纠正提醒是关键词启发式的。** 消息里有“不对、错了、想错”这类词才触发。换成别的说法（“这里应该走另一条路”）它不响，那时只剩技能描述和收尾提醒。
- **新的纠正提醒 hook 没在真实会话里实测。** 读过 ZCode 本体的代码，也喂样例跑过，但开发时插件还没装，看不到活会话里的效果。
- **“再犯”的计数是 agent 自报的**，只当信号用。
- 探索者用的是低成本模型，汇报可能跑偏格式。技能的对策是退回重写一次，仍不对就只保留有效的部分并标明“未产出”，不会替它编。
- 评分表里“独立评审”那一列来自另一个模型实例，它是独立的，但不是人。

## 致谢

做法上借鉴了这些开源项目，都是读过原文之后挑着用的：

- [pstack](https://github.com/cursor/plugins/tree/main/pstack)（Lauren Tan）：先写评分标准再撒网、落选要写原因、方案先讲怎么用再讲机制、证据分三档、原型是一次性的。“妄想目标”（要一个离谱的结果来改变搜索方式）也来自她的实践。
- [superpowers](https://github.com/obra/superpowers)：先量尺寸再决定流程、交稿前让别人当读者挑毛病、“只有对方说过的才算对方说的”；同一条规则第二次被违反时，补上“为什么”并点破当时的借口，而不是把规则写得更响。
- [continual-learning](https://github.com/cursor/plugins/tree/main/continual-learning)（cursor/plugins）：只留反复出现的纠正，一次性指令和临时细节不记，意思相近的合并，没东西可记就明说。错题本的边界主要照它。
- [gstack](https://github.com/garrytan/gstack)：`/learn` 整理经验时只标两种问题，涉及的路径已经不存在、两条结论互相矛盾；改掉或删掉都要人点头。
- [Claude Code](https://code.claude.com/docs/en/memory)、[Cursor](https://cursor.com/docs/context/memories) 和 [Kiro](https://kiro.dev/docs/steering) 的官方文档：第一次纠正先进记忆，同一个错犯第二次才升格成规则；只有任务发起人的反馈才算数。
- [spec-kit](https://github.com/github/spec-kit)：编号的需求、Given/When/Then 的验收场景、带并行标记的任务。
- [Cursor 官方插件模板](https://github.com/cursor/plugin-template) 与 [cursor/plugins](https://github.com/cursor/plugins)：Cursor 清单和市场清单的形态。
