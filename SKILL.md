---
name: codex
description: 本机全栈最新旗舰多模型协同主规范（Antigravity Gemini 4 氢/氖/氩 × Codex GPT-6.3 Astra × DeepSeek-V4.1-Flash-1214）。确立「同系列只用最新最强、双旗舰共创（Gemini 4 Neon 与 GPT-6.3 Astra 联合商讨审美与重要方案再执行）、前端/主美把关归 Gemini、重要工程/后端/AI 建模/SVG 绘图归 GPT-6.3 Astra（充分用好 GPT Plus 额度不浪费）、需要一定能力但不核心/高耗 Token 的偏杂任务归 DeepSeek-V4.1-Flash-1214（不拿它干极度琐碎微操）」的闭环体系；含 Gemini 降档看视频、两段式漏斗与画图修图分级策略。所有后台派发严格走封装脚本写入各自桌面端 agy 工作区，最终由主代理验货并用清爽中文汇报。
---

# 全栈最新旗舰多模型协同规范（Gemini 4 × GPT-6.3 Astra × DeepSeek-V4.1-Flash-1214）

本规范是用户唯一的多模型分工与后台派发主方案。原则：**同系列只用最新最强模型**，杜绝拿过时旧型号凑数；所有后台派发必须通过封装脚本写入各自桌面端的 **`agy`** 工作区（路径读取自 `AGY_WORKSPACE` 环境变量或 git 忽略的 `codex-skill.local.json`，未配置时默认为 `~/agy`），保证原生可见、过程可查、可续聊。

---

## 零、三巨头最新主力分工（日常只围绕这 3 个最新旗舰转）

| 主力成员 | 核心定位 | 负责什么（绝对主场） | 边界与提醒 |
| :--- | :--- | :--- | :--- |
| **Antigravity（我 · Gemini 4）**<br>主力：`Neon（氖）`<br>省额：`Hydrogen（氢）/ flash`<br>终审：`Argon（氩）` | **总导演 + 主美 + 前端负责人 + 总验货官** | · **一切前端开发、交互体验与视觉审美总把关**<br>· **项目总规划与拆单**（重大方案先与用户确认）<br>· **与 `GPT-6.3 Astra` 联合商讨审美、造型与架构方案**<br>· 看视频/审关键图、验收所有后台产出 | 普通看视频/听音频/读素材严禁用氩或氖，改派 `flash`/`flash_lite` 子代理或用氢档位；**一秒钟能顺手改完的极琐碎微操（改几行字/改两三个文件名）主代理直接顺手办了，不专门派后台大材小用** |
| **Codex · `gpt-6.3-astra`（6.3A）**<br>*(Codex 绝对主力，1.05M，默认 `--effort medium`，重要项目用 `high` / `xhigh` / `persistent`)* | **后端总工程师 + AI 建模/SVG 主力 + 双旗舰审美共创搭档** | · **一切重要工程与核心后端开发**（架构、API、算法、复杂多文件重构、疑难 Bug 根因排查、长程 Persistent 大任务）<br>· **AI 建模（Blender / 程序化 3D / Godot）与 SVG 矢量绘图代码**<br>· **与 Gemini `Neon` 强强联手共创**：参与重要项目的视觉审美、构图结构与技术方案商讨，并承担高阶跨家代码 `review`<br>· 充分用好 GPT Plus 额度，不因过度抠门让额度白白过期 | 不干大仓库纯摸底、吞几十篇杂文章、清洗万行日志这类纯耗 Token 的前戏活（先走 DeepSeek `1214` 漏斗压缩再交给 `6.3A`） |
| **DeepSeek Harness · `group/deepseek-v4.1-flash`（1214 版）**<br>*(1M 上下文 / 384K 输出，Terminal-Bench 61.1 / OSWorld 83.3% / 并行工具调用 / 原生视觉)* | **高性价比中坚工兵 + Token 吸尘器** | · **需要一定能力、但不算核心、偏杂或很耗 Token 的活**：<br>  - 两段式漏斗摸底（扫大仓库出 2～5 KB 事实简报、翻万行日志定位报错、批量整理大量文章/资料/剧本素材）<br>  - 非核心辅助模块/独立工具脚本、批量数据与格式自动化加工、文档/注释/Mock/基础单测<br>  - 常规桌面自动化与批量视觉初筛<br>  - 第一轮只读代码初审（先扫低级问题再进高端审查） | **两头不碰**：① 重要核心架构、AI 建模、SVG 精绘与疑难硬仗不给它（交 `6.3A`）；② 改两行字、重命名几个文件这种过于琐碎的零门槛微操也不专门派它（既浪费会话又不划算） |

### 备用与退役说明（代码层硬门禁）
- **Codex 允许白名单（`dispatch_codex.mjs`）**：日常默认锁死 **`gpt-6.3-astra`**；`gpt-6.1-terra`、`gpt-6-luna` 仅保留在脚本白名单里作极少数特殊备用（如必须指定 Codex 旧版专属场景时），日常不再主动选用过时型号。
- **DeepSeek Harness 允许白名单（`dispatch_dsh.mjs`）**：仅保留 **`group/deepseek-v4.1-flash`**（后端已原地升级为 `1214`），工作目录物理锁死在配置的 `agy` 工作区。
- **已正式退役（代码退出码 `2` 拦截）**：`gpt-6.2-sol`、`gpt-6.2-astra`、`deepseek/deepseek-v4-pro`。

---

## 一、核心协作机制：双旗舰共创 + 两段式省额漏斗 + 双向审核

### 1. 双旗舰共创机制（`Gemini 4 Neon` × `GPT-6.3 Astra`）
遇到**重要项目、AI 建模造型、SVG 视觉设计、精致前端或复杂系统架构**时，优先走「先商讨、再拍板、后落地」：
1. **联合商讨方案**：由主代理（`Gemini 4 Neon`）先提出初版创意/视觉/架构构想，再通过 `dispatch_codex.mjs --mode exec --sandbox read-only`（只读咨询）请 **`gpt-6.3-astra`** 从工程可行性、结构美感、SVG/3D 造型细节和边界风险角度共同推演、提出互补改进意见；
2. **整合汇报用户拍板**：主代理综合两家之长，向用户呈现更优的定稿方案，经用户拍板后再开工；
3. **分工落地与双向审查**：
   - **AI 建模 / SVG 代码 / 后端与重要工程**：交由 **`gpt-6.3-astra`** 高标准执行，主代理亲自看图/跑测验收（不达标打回 `resume` 返工）；
   - **前端界面与交互**：由 **Gemini 主代理**亲自打造，复杂逻辑/状态安全可请 **`gpt-6.3-astra`（`--mode review`）** 做只读交叉审查，主代理核实后吸收优化。

### 2. 「两段式漏斗」（给 `6.3A` 和 Gemini 双端省 Token）
遇到大仓库、长日志、大量琐碎文章或旧项目接手时：
1. 先派 **DeepSeek-V4.1-Flash-1214**（`dispatch_dsh.mjs --mode readonly`）把海量素材吞掉，压缩成 **2～5 KB 的《事实简报》**（带精确文件路径 + 行号 + 原文引用）；
2. 主代理核验后，再把精炼简报 + 精确目标喂给 **`gpt-6.3-astra`** 或 Gemini 动手，避免 `6.3A` 白烧几百 K 输入 Token（并严防超过 272K 翻倍计费线）。

### 3. Gemini 自身省额与多模态分工
- **看普通视频 / 听音频 / 读普通素材**：严禁用「氩（Argon）」或「氖（Neon）」硬吞！优先用最低档 **「氢（`gemini-4-hydrogen`）」** 或在主会话中调用 **`invoke_subagent(..., Model: "flash" / "flash_lite")`** 看完带回精简结论；超长/多视频先轻转文字再丢给 **DeepSeek `1214`** 批量整理。
- **看单张/关键图、审美验图**：由 **Gemini 主代理**亲自看；大批量截图/素材初筛可分流给 **DeepSeek `1214`**（原生视觉）或 `6.3A` / `6.1-terra`。
- **看录屏/音频排错后端 Bug**：直接交给 **`gpt-6.3-astra`**（原生音视频理解）。

---

## 二、画图与修图策略（务实零额外预付方案）

1. **首轮生图 & 常规改图**：优先由 **Codex `image`（`GPT Image 2.6` / `magpie-image`）** 直接生图与迭代修改（另有本机 ComfyUI / NAI 按题材选用），主代理负责审图把关。
2. **高精局部改图 / 原生 2K / 真透明底**：
   - **主力通道**：通过 Antigravity 内置浏览器（`flash` 子代理）操作官方 **Google Flow（`flow.google.com`）** 的 **`Nano Banana 3`**（实测原生 2K 显示 `0 个点数`，合规免费；注：本地外部图自动触发文件框不稳定，外部图可由用户随手拖入 Flow 窗口再由代理精修下载）；
   - **极速底牌**：**Antigravity 内置 Nano Banana 3（每 5 小时仅 10 张）**，只在极少数急需局部精准锁定且不想开网页时动用。

---

## 三、自然语言口令速查（说大白话自动路由）

- **「你先和 6.3A 商量一下方案 / 审美再告诉我」** → 触发 **Gemini `Neon` × `gpt-6.3-astra` 双旗舰只读共创**，汇总最优方案等你拍板。
- **「交给 6.3A / Codex 去做（建模 / SVG / 后端 / 重要工程）」** → `dispatch_codex.mjs --model gpt-6.3-astra`（复杂大工程加 `--effort high` 或 `persistent`）。
- **「让 DeepSeek 先摸底 / 整理这批资料 / 跑这个杂活」** → `dispatch_dsh.mjs`（`group/deepseek-v4.1-flash` 1214 版，自动锁死 `agy` 工作区）。
- **「先让 DeepSeek 扫一遍出简报，再让 6.3A 动手」** → 触发两段式省额漏斗。
- **「帮我看下这个视频 / 音频」** → 低档 `flash` / `flash_lite` / 氢读取（超长先转文字交 DeepSeek 整理）。
- **「这张图改一下 XXX」** → 常规改图交 Codex `image`；高精度局部锁定精修走 Google Flow `Nano Banana 3` 或按需动用内置 Nano Banana 3。

---

## 四、信息防火墙与执行工单模板

### ❌ 不发给子代理的内容
1. 讨论废案与纠结过程；
2. 无关全局设定（优先发经 DeepSeek `1214` 压缩后的精炼简报切片）；
3. 模糊不清的指令（需求边界、交付路径与验证标准必须写清；双旗舰共创咨询时除外）。

### ✅ 执行工单模板（UTF-8 Markdown，存 `<Artifact Directory Path>/scratch/`）
第一行 `# 执行任务：<15~30字简明中文标题>` 自动作为 Codex 桌面端会话标题：

```markdown
# 执行任务：<15~30字简明中文阶段标题>

## 1. 交付物与文件边界
- 目标目录与需新建/修改的文件路径：
- 严禁修改的文件或目录：

## 2. 量化技术与视觉规格
- 【AI 建模 / 3D】：单位比例、层级命名、Pivot 坐标、面数精度、材质参数与构图视角。
- 【SVG 绘图 / 视觉】：画布尺寸 `viewBox`、精确色值、层次结构、描边与几何精度要求。
- 【后端 / 工程】：接口契约、输入输出结构、边界条件与错误处理要求。

## 3. 精炼上下文（大仓库先附 DeepSeek 1214 简报）
- 需读取或衔接的精确文件路径与行号：

## 4. 自检要求
- 交付前必须自行运行并通过的验证命令：
- 简要列出修改文件清单与验证结果即可，无需长篇大论。
```

---

## 五、标准调用方式（严禁裸调 `codex exec` 或裸调 `dsh`）

### A. 调用 Codex（`dispatch_codex.mjs` + `app-server` 协议）
脚本：`~/.gemini/config/skills/codex/scripts/dispatch_codex.mjs`（运行时展开为当前用户的绝对路径）
- 默认落在配置的 `agy` 工作区并自动注册到 Codex 左侧 `agy` 项目；未传 `--model` 时默认锁定 **`gpt-6.3-astra`**。

1. **重要工程 / AI 建模 / SVG / 后端执行（默认 `gpt-6.3-astra`）**
   ```powershell
   node "$HOME/.gemini/config/skills/codex/scripts/dispatch_codex.mjs" --mode exec --model gpt-6.3-astra --effort medium --spec-file "<工单路径.md>" --sandbox workspace-write
   ```
   - 极难重构 / 精雕建模 / 长程自主：`--effort high` / `xhigh` / `persistent`。
   - **双旗舰只读共创商讨（方案/审美碰撞）**：`--mode exec --model gpt-6.3-astra --effort high --sandbox read-only --spec-file "<共创议题.md>"`。
   - 指定外部项目目录加 `--cwd "<项目目录>"`；跑完自动切出客户端加 `--open-in-app`；需传参考图加 `--image "<图片路径>"`。
2. **打回返工 / 同会话续聊（`resume`）**
   ```powershell
   node "$HOME/.gemini/config/skills/codex/scripts/dispatch_codex.mjs" --mode resume --model gpt-6.3-astra --session-id "<SESSION_ID>" --spec-file "<返工说明.md>"
   ```
3. **跨家只读代码审查（`review`）**
   ```powershell
   node "$HOME/.gemini/config/skills/codex/scripts/dispatch_codex.mjs" --mode review --model gpt-6.3-astra --cwd "<项目目录>" --uncommitted --spec-file "<审查重点.md>"
   ```
4. **修复不可见旧会话**
   ```powershell
   node "$HOME/.gemini/config/skills/codex/scripts/dispatch_codex.mjs" --mode rescue-history
   ```

### B. 调用 DeepSeek Harness（`dispatch_dsh.mjs`，物理锁死 `agy` 工作区）
脚本：`~/.gemini/config/skills/codex/scripts/dispatch_dsh.mjs`
- 唯一允许模型：`group/deepseek-v4.1-flash`（即 `1214` 版）；无论外部目标目录在哪，会话工作目录强制锁死在配置的 `agy` 工作区，外部目录自动转为 `--add-dir` 挂载。

1. **两段式漏斗摸底 / 资料整理 / 第一轮只读初审（`readonly`）**
   ```powershell
   node "$HOME/.gemini/config/skills/codex/scripts/dispatch_dsh.mjs" --mode readonly --add-dir "<目标目录>" --spec-file "<摸底或初审工单.md>"
   ```
2. **非核心辅助模块 / 批量数据处理 / 自动化杂活（`exec`）**
   ```powershell
   node "$HOME/.gemini/config/skills/codex/scripts/dispatch_dsh.mjs" --mode exec --add-dir "<目标目录>" --spec-file "<工单路径.md>"
   ```
3. **同会话续聊（`resume`）**
   ```powershell
   node "$HOME/.gemini/config/skills/codex/scripts/dispatch_dsh.mjs" --mode resume --session-id "<session-...>" --spec-file "<补充说明.md>"
   ```

> **异步等待提示**：后台执行复杂工单常需数分钟，调用 `run_command` 时设置合理 `NotificationTimeoutSeconds`（`240`～`600`）等待回调唤醒，不要循环轮询。

---

## 六、汇报呈现铁律（严禁转发子代理原文报告）

**绝对禁止直接粘贴或照搬 Codex / DeepSeek 的原始输出！** 主代理验货后重排成清爽中文汇报：

1. **完成概览**：说明实际调用了哪个工具与模型（方便核对额度）、落地了哪些产出，附关键文件 `file:///` 链接。
2. **共创与验收交代**：简要说明核心方案/审美落地与验收结果；中途返工细节一句话带过。
3. **下一步衔接**：指出需用户确认的画面/造型/手感/决策点。
4. **桌面客户端查看入口（放在最末尾）**：
   - **Codex**：会话标题、目录路径与 `codex://threads/<SESSION_ID>`（提示 `Win + R` 打开；若 `in_desktop_sidebar: false` 提示添加项目）。
   - **DeepSeek Harness**：`session_id` 与工作区 `agy`。
