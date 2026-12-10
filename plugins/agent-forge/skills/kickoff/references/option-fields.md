# Finalist fields

Every finalist in the review carries these fields, in this order. The order is fixed because it is the order a person can decide in: see it, understand it, weigh it.

| # | Field | Answers | Must contain |
|---|---|---|---|
| 0 | 根本不同之处 | what makes this a separate option | one sentence naming the mechanism that differs from the default and from the other finalists |
| 1 | 用起来什么样 | what does the owner get | the caller's code (3–10 lines) or a sketch of what the user sees |
| 2 | 实际怎么实现 | how it works | the data flow in order; key APIs; dependencies; integration points in this repository (paths) |
| 3 | 取舍 | what you give up | what gets worse, concretely |
| 4 | 证据 | why believe it | claims with labels: `[实测 E?]`, `[推断 <出处>]`, `[猜测]` |
| 5 | 影响面与可逆性 | what it touches and what undo costs | files and modules; migrations; 可逆 / 难回退 / 不可逆 |
| 6 | 风险 | what could bite | items rated H / M / L, each with the condition under which it bites |
| 7 | 硬约束 | does it obey the card | `符合 C1、C2`, or `违反 C1 —— <怎么违反、多严重>` |

## Field by field

**根本不同之处.** If the difference is a setting, a version or "faster", the options are one. Merge them and find another.

**用起来什么样.** Written from outside: the code the caller would write, or a sketch of what the user sees. No mechanism here.

**实际怎么实现.** The owner asked to know how it is actually implemented. Narrate the data: what enters, each transformation, what leaves. Name the APIs really called. Name each dependency and what it costs to carry. Name the files in this repository that change.

**取舍.** The honest price. An option with no stated downside has not been understood.

**证据.** One label per claim (`evidence.md`). A measured number carries its E-number.

**影响面与可逆性.** Count the blast radius. State what undoing it involves.

**风险.** Rated, and conditional. "H：浏览器不支持该编码时整段导出失败" is a risk; "可能有兼容问题" is not.

**硬约束.** One line. A violation is allowed to appear here, loudly, with a `⚠` line in the same decision. It is not allowed to be omitted.

## Example (excerpt; the numbers are illustrative, not measured)

````markdown
#### 方案 B：页面内解码与合成

- **根本不同之处**：不落中间文件再调外部程序，而是在页面里逐帧解码、绘制、编码，数据不离开浏览器。
- **用起来什么样**：
  ```ts
  const out = await compose({
    clips,                        // 已排序的多段素材
    overlay: { text, position },  // 水印
  });
  save(out.blob);                 // 一个 Blob
  ```
- **实际怎么实现**：`VideoDecoder` 逐帧解码每段素材 → Canvas 绘制当前帧和水印 → `VideoEncoder` 编码 → 封装为 WebM。数据不离开页面。接入点：`apps/web/src/media/compose.ts`（新建），替换 `exportBuild.ts` 对服务端 `/export` 的调用。
- **取舍**：输出格式受浏览器编码器限制；首帧等待比一次性重编码长。
- **证据**：[实测 E1] [推断 MDN WebCodecs 文档]
- **影响面与可逆性**：新增 1 个文件，改 1 处调用；服务端导出链路保留。可逆。
- **风险**：M —— Safari 用户的输出格式不同；L —— 超长素材的内存占用未测。
- **硬约束**：符合 C1、C2、K1。
````

The example shows a field with more than one label. Each label stands on its own: the 实测 points at an E-block in the same document, the 推断 names its source.
