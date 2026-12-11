# 错题本（learnings）

一句话定位：主人明确纠正过的逻辑记进项目的 `.agent_doc/learnings.md`，生效的规则每次开会话都注入，同一个坑不再踩第二遍。

**现状**：🚧 v0.2.0 源码完成，本地校验全部通过，已提交；待安装实测（2026-12-11）

相关文档：`README.md` 的“错题本”一节、`.agent_doc/decisions.md`（2026-12-11 的四条）、`.agent_doc/learnings.md`（本仓库自己的错题本）

## 背景

之前的日志簿记的是“项目现在是什么样”，不记“我在哪里被纠正过”。主人提出：一个逻辑被明确纠正后，要像错题本一样记下来；记什么的边界先确认，并且参考开源项目。

动手前读过原文的有：`continual-learning`（Cursor 官方插件仓库）、superpowers、gstack 的 `/learn`，以及 Claude Code、Cursor、Kiro 的官方文档。BMAD 的学习日志模板没读到：它现在的主分支上没有我猜的那个路径，这一轮没有继续找。

## 迭代 2026-12-11　🚧

- **一句话**：v0.2.0——新增错题本：`learnings` 技能、`/log:correction`、开会话注入生效规则、消息像纠正时的提醒 hook；记什么的边界由主人确认。
- **目标**：纠正过的错不重复犯，并且只记该记的。
- **边界**（主人确认）：三道门都是“是”才记——是纠正不是新信息；以后还会犯；不是已经写在某处的。主人明说的、评审里推翻推荐的，立即生效；回退不说原因的、校验或评审抓到的、自己事后发现的，是候选，不注入。只记在项目里；代码逻辑、项目假设、做事方式、环境事实四类都收。
- **改动**：
  - 新技能 `learnings`：三道门、按信号分档、条目格式、再犯与退休
  - 新命令 `/log:correction`；`/log:refresh` 多一步整理错题本；`/log:init` 生成空的 `learnings.md`；`/log:session` 多一步
  - hook：新增 `correction-nudge.mjs` 并注册 `UserPromptSubmit`；`session-start.mjs` 注入生效规则（最多 15 条）；`stop-check.mjs` 加第 (5) 条
  - 衔接：`agent-doc` 三处；kickoff 的约束卡引用生效规则，评审被推翻时记一条
  - 仓库工具：`validate.mjs` 检查 matcher 能编译；新增 `hooks-json.test.mjs`；hook 冒烟从 12 个用例到 20 个
  - 版本 0.2.0；两份 README
- **文件**：`plugins/agent-forge/skills/learnings/SKILL.md`、`hooks-zcode/`、`commands/log/`、`scripts/`、`.agent_doc/learnings.md`
- **决策**：见 `.agent_doc/decisions.md` 2026-12-11 的四条（边界、标题即规则、关键词提醒、不做全局本）。
- **验证**：
  - `validate.mjs` 全过；测试 10/10；hook 冒烟 20/20；ZCode 本体的 `plugins validate` 返回清单有效，官方预检零错误。
  - 读了 ZCode 本体的代码：`UserPromptSubmit` 的 matcher 用 `new RegExp` 匹配包装后的消息，hook 输出的 `additionalContext` 会进对话。
  - 边界试跑两轮，通用子 agent 只读技能文本：第一轮 10 个情形判断全部正确，第二轮 4 个也全部正确，两轮写出的条目格式合规。
  - 两轮共指出 12 处读着犹豫的地方，全部折回技能文本，其中第三道门的表述因此改了（从“不是一看就知道的”改成“不是已经写在某处的”，并写明错是怎么发现的不影响记不记）。折回之后没有再跑第三轮。
  - 和计划的一处出入：原定把“任务书没限定只能在 spike 目录内写文件”记为候选，核对事实后作罢——当时的规则本来就允许往系统临时目录写生成物，探索者也如实申报了，不算错。换成了一条真发生过的：任务书要钉死脚本会检查的标签的写法。
- **遗留**：
  - ⚠️ 新的提醒 hook 没在真实会话里实测（插件未安装）。
  - ⚠️ 提醒靠关键词，换说法就不响。
  - ⚠️ Cursor 侧整个没测。
  - 本仓库错题本里的四条候选等主人定去留。
  - 用户侧待办：更新插件，按 README 的三步试一遍。
