# Agent Forge

开工规划 + 开发日志簿，一个插件，ZCode 和 Cursor 都能用。完整说明见仓库根目录的 `README.md`。

## 包含

| 技能 | 入口 | 作用 |
|---|---|---|
| `kickoff` | `/kickoff <需求>` | 拆解需求；只有你知道的事先问清，不替你假定；一个决策一次停，摆出多方对比后的少数方案由你敲定；出实施计划 |
| `agent-doc` | `/log:init`、`/log:session`、`/log:refresh` | `.agent_doc/`（agent 记忆）+ `.doc/`（中文迭代编年） |
| `learnings` | 自动触发；`/log:correction` 手动 | 错题本 `.agent_doc/learnings.md`：你纠正过的逻辑记下来，生效的规则开会话时注入 |

子 agent：`forge-scout`（只读调研）、`forge-spiker`（一次性原型）、`forge-judge`（独立评审）。

## 安装

- **ZCode**：把这个文件夹的上一级目录（含 `marketplace.json` 的 `plugins/` 目录）添加为插件市场，然后安装 Agent Forge。日志簿的 hook 只在 ZCode 里生效，需要 `node` 在 PATH 上。
- **Cursor**：把这个文件夹复制到 `~/.cursor/plugins/local/agent-forge`（真实复制，不能用符号链接），然后重启 Cursor 或执行 `Developer: Reload Window`。仓库里 `node scripts/install-cursor.mjs` 会代做这一步。

## 目录

```
skills/          三个技能（两端通用）
commands/        /kickoff 与 /log:*（两端通用）
agents-zcode/    ZCode 子 agent（绑定了模型）
agents-cursor/   Cursor 子 agent（默认跟随主对话的模型）
hooks-zcode/     ZCode hooks（Cursor 不移植）
```

ZCode 专用的目录不带默认名字，因为 Cursor 会自动加载插件根目录下名为 `hooks/`、`agents/` 的默认目录。
