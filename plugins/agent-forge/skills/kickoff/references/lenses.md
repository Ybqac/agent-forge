# Lenses and delusional targets

A lens is a search direction. It tells an explorer which words to search, which constraint to relax, and where to start reading. It is not a personality: telling a cheap model "you are a performance expert" changes little; telling it "find the work the CPU does twice" changes the search.

## How to choose

- Always include **默认解** as its own scout. It is the control.
- Then pick one or two lenses whose *first move* differs from the default's and from each other.
- Match the lens to what the owner cares about in this request: speed, fewer dependencies, less code, robustness.
- Never give two lenses the same delusional target.
- Two lenses that would type the same query are one lens.

## The lenses

### 默认解 (control)

- **Question**: what would most engineers do here?
- **First move**: search the request's own words.
- **Deliver**: the common answer done properly, with its real cost stated.
- **Tends to miss**: everything else. That is the point.

### 平台原生 (what the runtime already does)

- **Question**: what can the browser, the OS, the database or the framework do without a new dependency?
- **First move**: read the runtime's API surface for the verb in the decision — decode, draw, encode, sort, watch.
- **Delusional target**: zero new dependencies.
- **Tends to miss**: the edge cases a dedicated tool handles.

### 删掉这一步 (subtraction)

- **Question**: what would make this step unnecessary?
- **First move**: draw the data flow end to end, mark every transformation, and ask which one disappears if you change what is stored or where the work happens.
- **Delusional target**: the step disappears; half the code deleted without breaking anything.
- **Tends to miss**: why the step was added. Check the history.

### 换个数据模型 (restructure)

- **Question**: if the core object were shaped differently, would the problem still exist?
- **First move**: list the entities and their relationships; try the neighbouring shapes — stream versus batch, pull versus push, event log versus current state.
- **Delusional target**: the feature becomes a one-liner once the model is right.
- **Tends to miss**: migration cost. The explorer reports it; the orchestrator prices it.

### 邻域搬运 (neighbouring field)

- **Question**: which field solved something shaped like this, and what did it do?
- **First move**: search the neighbouring fields from the terminology pass, by their own vocabulary.
- **Delusional target**: the solution is a known pattern elsewhere, renamed.
- **Tends to miss**: where the analogy breaks. Require one line on that.

### 性能极端 (performance)

- **Question**: what would have to be true for this to be 100× faster?
- **First move**: find the dominant cost — I/O, copies, decoding, round trips — then search for ways not to pay it.
- **Delusional target**: 100× faster than the measured baseline.
- **Tends to miss**: correctness and portability. Valid only with a baseline.

### 最少活动部件 (robustness)

- **Question**: which option has the fewest things that can fail at run time?
- **First move**: for each candidate, list the processes, binaries, services and formats involved.
- **Delusional target**: nothing to install, nothing to configure, works offline.
- **Tends to miss**: the ceiling. It may be slower or less capable.

## Delusional targets

Borrowed from Lauren Tan's practice of asking for absurd outcomes to change how the agent searches ("make this 100x faster", "delete half the codebase without breaking anything").

- A target must be measurable or checkable. A target with no measure is a wish, and the explorer should say so.
- Guardrails travel with the target: existing behaviour keeps working, nothing is installed, the project is untouched.
- The target is a searchlight, not a promise. An explorer that reaches 6× has still found something the default never would.
- One target per scout.

## Making a cheap model leave the common answer

Every scout brief requires this sequence:

1. Write the default answer in one line.
2. List five candidate approaches, each with a rough commonness probability.
3. Develop the ones a typical answer would never include.

Naming the common answer first is what lets the explorer notice that it is converging on it.
