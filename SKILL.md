---
name: codex
description: 本机全栈最新旗舰多模型协同主规范 v2.1.0（Antigravity Gemini 4 氖/氦 × Codex GPT-6.3 Astra [low/medium/high+] × DeepSeek-V4.1-Flash-1214，含 Terra/Luna 特种兜底）。确立「同系列只用最新最强（Helium 氦正式替代 Hydrogen 氢、停用 Carbon 并由 6.3A high+ 接管重度攻坚）、双旗舰共创（Gemini 4 Neon 与 GPT-6.3 Astra 联合商讨审美与重要方案再执行）、前端/主美把关归 Gemini Neon、正经工程/后端/AI 建模/SVG 按份量分流 6.3A（low 轻量精致正经活 / medium 标准工程 / high+ 重度攻坚，绝不干杂活）、高吞吐偏杂活与两段式漏斗归 DeepSeek-V4.1-Flash-1214」的闭环体系。所有后台派发严格走封装脚本写入各自桌面端 agy 工作区，最终由主代理验货并用清爽中文汇报。
---

# 全栈最新旗舰多模型协同规范 v2.1.0（Gemini 4 × GPT-6.3 Astra × DeepSeek-V4.1-Flash-1214）

本规范是用户唯一的多模型分工与后台派发主方案。原则：**同系列只用最新最强模型、精简主力池、按档位精准路由、不拿旗舰干杂活**；所有后台派发必须通过封装脚本写入各自桌面端的 **`agy`** 工作区（路径读取自 `AGY_WORKSPACE` 环境变量或 git 忽略的 `codex-skill.local.json`，未配置时默认为 `~/agy`），保证原生可见、过程可查、可续聊。

---

## 零、最新主力分工矩阵（日常 95% 任务只围绕这 4 个主力档位转）

| 主力成员 | 核心定位与档位 | 负责什么（绝对主场） | 绝对红线与边界 |
| :--- | :--- | :--- | :--- |
| **Antigravity · Gemini 4**<br>**`Neon（氖）`** *(日常主力)*<br>**`Helium（氦）`** *(极速省额，正式替 Hydrogen)* | **总导演 + 主美 + 前端负责人 + 总验货官** | · **`Neon（氖）`**：一切前端开发与交互体验、视觉审美总把关、总体规划与拆单、与 `6.3A` 双旗舰共创、验收所有后台产出；**秒级微操**（改几行字/改几个文件名）直接顺手办<br>· **`Helium（氦）`**：看普通视频（原生 `auto` 智能视频理解）、听音频、读多页 PDF（288 DPI 视觉）、并行子代理分片调研（比旧 Hydrogen 省 40%+ 输出 Token、速度翻倍） | **正式停用 `Carbon（碳）` 与旧 `Hydrogen（氢）`**；普通看视频/读素材严禁用 `Neon` 硬吞，一律派 **`Gemini Helium`** 或 `flash`/`flash_lite` 子代理；原 Carbon 级超重度攻坚直接路由给 **`6.3A high+`** |
| **Codex · `gpt-6.3-astra`（6.3A）**<br>*(Codex 绝对主力，1.05M，\$8/\$40，缓存 \$0.40；超 272K 翻倍)* | **后端总工 + AI 建模/SVG 主力 + 双旗舰共创 + 替代 Carbon 重度攻坚** | 按任务份量精细切分 `--effort`：<br>· **`--effort low`（轻量精致正经活）**：上下文短（`< 100K`）、需求明确但**必须一次写准写漂亮**的活——单个后端接口/工具函数、单点精准修 Bug、**精致 SVG 图标/简单矢量图**、**Blender 简单物件/材质脚本**、小段核心代码快审（耗额极低、约 1 分钟内交卷）<br>· **`--effort medium`（默认主力工程档）**：标准后端功能、中等模块重构、常规 AI 建模脚本、精细 SVG 场景绘图、标准跨家 `review`<br>· **`--effort high` / `xhigh` / `persistent`（替代 Carbon 重度攻坚 + 共创档）**：与 `Neon` **双旗舰审美/架构共创**、超复杂多文件架构大重构、疑难 Bug 根因深挖、高精 3D 建模、长程自主大工程 | **哪怕 `low` 档很省额度，也严禁干杂活！** 不拿 `6.3A` 扫大仓库、吞几十篇杂文、翻万行日志或做批量重复格式化（大输入先过 DeepSeek 漏斗压缩，防踩 272K 翻倍计费线）；充分用好 GPT Plus 额度不浪费 |
| **DeepSeek Harness · `group/deepseek-v4.1-flash`（1214 版）**<br>*(DeepSeek 唯一模型；1M 上下文 / 384K 输出 / ~\$0.15～0.30 输入)* | **高吞吐中坚工兵 + Token 吸尘器** | · **两段式漏斗摸底**：扫大仓库出 2～5 KB 事实简报、翻万行日志定位报错、批量消化大量文章/剧本/资料<br>· **需要一定能力但偏杂/高耗 Token 的活**：非核心辅助模块与工具脚本、批量数据/格式转换、大批量文档/注释/Mock/基础单测、批量截图视觉初筛、常规桌面自动化、第一轮只读低级问题初审 | **两头不碰**：① 重要或追求一次精致的正经活归 `6.3A`（轻则 `low`、中则 `medium`、重则 `high+`）；② 改两行字这种零门槛微操主代理顺手办，不专门开会话 |

### 特殊情况备用与退役清单（代码层白名单硬门禁）

| 模型 | API 参考单价（输入 / 缓存 / 输出） | 状态 | 唯一允许的启用红线 |
| :--- | :--- | :--- | :--- |
| **`gpt-6.1-terra`** | \$1.00 / \$0.05 / \$5.00 | **特种备用**（白名单保留） | 仅在 2 种情况启用：① **Computer Use / GUI 桌面视觉操控**（看屏点击/填表/多步操作桌面软件）；② **6.3A 额度告急（5h/周红线）** 时作为 1/8 耗额的工程保底替补 |
| **`gpt-6-luna`** | \$0.10 / 极低 / \$0.50 | **超低价兜底**（白名单保留） | 仅在 2 种情况启用：① **DeepSeek-V4.1-Flash 额度耗尽/限流/故障**时的无缝平替；② **纯 Codex 链路内的超高频机械结构化轻活**（批量提取/分类/洗格式，仅 6.3A 1/80 价） |
| ~~`gpt-6.2-sol`~~ | \$2.00 / \$0.10 / \$10.00 | **彻底退役（代码退出码 `2` 拦截）** | 上下夹死，不如 `6.3A` 精准又比 `Terra`/`DeepSeek` 贵，永不启用 |
| ~~`gpt-6.2-astra`~~ / ~~`deepseek-v4-pro`~~ | — | **彻底退役（代码退出码 `2` 拦截）** | 已被 `gpt-6.3-astra` 与 `deepseek-v4.1-flash (1214)` 全面取代 |
| ~~`Gemini 4 Carbon`~~ / ~~`Hydrogen`~~ | — | **日常停用** | 重度攻坚由 `6.3A high+` 替代；省额快档由 `Gemini 4 Helium（氦）` 替代 |

---

## 一、核心协作机制：双旗舰共创 + 两段式省额漏斗 + 双向审核

### 1. 双旗舰共创机制（`Gemini 4 Neon` × `GPT-6.3 Astra`）
遇到**重要项目、AI 建模造型、SVG 视觉设计、精致前端或复杂系统架构**时，走「先商讨、再拍板、后落地」：
1. **联合商讨方案**：主代理（`Gemini 4 Neon`）先提出初版创意/视觉/架构构想，再通过 `dispatch_codex.mjs --mode exec --effort high --sandbox read-only` 请 **`gpt-6.3-astra`** 从工程可行性、结构美感、SVG/3D 造型细节与边界风险角度共同推演、给出互补建议；
2. **整合汇报用户拍板**：主代理融合两家之长，向用户呈现定稿方案，拍板后再执行；
3. **分工落地与双向审查**：
   - **AI 建模 / SVG 代码 / 后端与重要工程**：按轻重交给 **`gpt-6.3-astra`**（轻量精致用 `low`、标准用 `medium`、重度/替 Carbon 用 `high` / `xhigh` / `persistent`），主代理亲自看图/跑测验收（不达标打回 `resume` 返工）；
   - **前端界面与交互**：由 **Gemini `Neon` 主代理**亲自打造，复杂逻辑/状态安全可请 **`gpt-6.3-astra`（`--mode review`）** 做只读交叉审查，主代理核实后吸收优化。

### 2. 「两段式漏斗」（严防 6.3A 烧大输入 & 避开 272K 翻倍线）
遇到大仓库、长日志、几十篇杂文或旧项目接手时：
1. 先派 **DeepSeek-V4.1-Flash-1214**（`dispatch_dsh.mjs --mode readonly`）吞掉海量素材，压缩成 **2～5 KB 的《事实简报》**（带精确文件路径 + 行号 + 原文引用）；
2. 主代理核验后，把精炼简报 + 明确规格喂给 **`gpt-6.3-astra`**（按份量选 `low`/`medium`/`high`）或 Gemini 动手，避免白烧几百 K 输入 Token。

### 3. Gemini 自身省额与多模态分工（Helium 全面接管省额档）
- **看普通视频 / 听音频 / 读多页 PDF / 并行读资料**：严禁用 `Neon` 硬吞！优先派 **`Gemini Helium`（如 `invoke_subagent(..., Model: "Gemini Helium (Low)" / "Gemini Helium (Medium)" / "flash" / "flash_lite")`）** 看完带回精简结论（Helium 原生支持视频 `auto` 模式与 288 DPI PDF 视觉，省 40%+ 输出 Token）；超长/多视频先轻转文字再交 **DeepSeek `1214`** 批量整理。
- **看单张/关键图、审美验图**：由 **Gemini `Neon` 主代理**亲自把关；大批量截图初筛可分流给 **DeepSeek `1214`**（原生视觉）。
- **看录屏/音频排错后端 Bug**：直接交给 **`gpt-6.3-astra`**（原生音视频理解）。

---

## 二、画图与修图策略（务实零额外预付方案）

1. **首轮生图 & 常规改图**：优先由 **Codex `image`（`GPT Image 2.6` / `magpie-image`）** 直接生图与迭代修改（另有本机 ComfyUI / NAI 按题材选用），主代理审图把关。
2. **高精局部改图 / 原生 2K / 真透明底**：
   - **主力通道**：通过 Antigravity 内置浏览器（`flash` 子代理）操作官方 **Google Flow（`flow.google.com`）** 的 **`Nano Banana 3`**（原生 2K 合规免费；外部本地图可由用户拖入 Flow 窗口后再由代理精修下载）；
   - **极速底牌**：**Antigravity 内置 Nano Banana 3（每 5 小时 10 张）**，仅在急需局部精准锁定且不想开网页时动用。

---

## 三、自然语言口令速查（说大白话自动路由）

- **「先和 6.3A 商量一下方案 / 审美再告诉我」** → 触发 **Gemini `Neon` × `gpt-6.3-astra`（`--effort high` 只读）双旗舰共创**，汇总最优方案等你拍板。
- **「这个小接口 / SVG 图标 / 小 Bug 让 6.3A 快速处理一下」** → `dispatch_codex.mjs --model gpt-6.3-astra --effort low`（轻量精致正经活，快且极省 Plus 额度）。
- **「交给 6.3A / Codex 去做（后端 / AI 建模 / SVG / 重要工程）」** → `dispatch_codex.mjs --model gpt-6.3-astra --effort medium`（超重度/原 Carbon 级攻坚自动升 `--effort high` / `xhigh` / `persistent`）。
- **「让 DeepSeek 先摸底 / 整理这批资料 / 跑这个杂活」** → `dispatch_dsh.mjs`（`group/deepseek-v4.1-flash` 1214 版，自动锁死 `agy` 工作区）。
- **「先让 DeepSeek 扫一遍出简报，再让 6.3A 动手」** → 触发两段式省额漏斗。
- **「用氦 / 低耗帮我看下这个视频 / PDF / 音频」** → 派 `Gemini Helium` / `flash` 子代理低耗读取。
- **「帮我操作桌面软件 / 6.3A 没额度了先降级跑」** → 按备用红线启用 `gpt-6.1-terra`。
- **「DeepSeek 挂了 / 限流了，临时顶一下杂活」** → 按备用红线启用 `gpt-6-luna`。

---

## 四、信息防火墙与执行工单模板

### ❌ 不发给子代理的内容
1. 讨论废案与纠结过程；
2. 无关全局设定（大仓库优先发经 DeepSeek `1214` 压缩后的 2～5 KB 事实简报切片）；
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

1. **轻量精致正经活（`--effort low`，上下文 < 100K，严禁干杂活）**
   ```powershell
   node "$HOME/.gemini/config/skills/codex/scripts/dispatch_codex.mjs" --mode exec --model gpt-6.3-astra --effort low --spec-file "<工单路径.md>" --sandbox workspace-write
   ```
2. **标准主力工程 / AI 建模 / SVG / 后端（默认 `--effort medium`）**
   ```powershell
   node "$HOME/.gemini/config/skills/codex/scripts/dispatch_codex.mjs" --mode exec --model gpt-6.3-astra --effort medium --spec-file "<工单路径.md>" --sandbox workspace-write
   ```
3. **重度攻坚（替代 Carbon）/ 精雕建模 / 长程自主（`high` / `xhigh` / `persistent`）**
   ```powershell
   node "$HOME/.gemini/config/skills/codex/scripts/dispatch_codex.mjs" --mode exec --model gpt-6.3-astra --effort high --spec-file "<工单路径.md>" --sandbox workspace-write
   ```
   - **双旗舰只读共创商讨（方案/审美碰撞）**：同上加 `--sandbox read-only`。
   - 指定外部项目目录加 `--cwd "<项目目录>"`；跑完自动切出客户端加 `--open-in-app`；需传参考图加 `--image "<图片路径>"`。
4. **特种备用调用（仅在命中红线时启用）**
   - Computer Use / 6.3A 额度保底：`--model gpt-6.1-terra`
   - DeepSeek 故障平替 / 纯 Codex 机械结构化轻活：`--model gpt-6-luna`
5. **打回返工 / 同会话续聊（`resume`）**
   ```powershell
   node "$HOME/.gemini/config/skills/codex/scripts/dispatch_codex.mjs" --mode resume --model gpt-6.3-astra --session-id "<SESSION_ID>" --spec-file "<返工说明.md>"
   ```
6. **跨家只读代码审查（`review`）**
   ```powershell
   node "$HOME/.gemini/config/skills/codex/scripts/dispatch_codex.mjs" --mode review --model gpt-6.3-astra --cwd "<项目目录>" --uncommitted --spec-file "<审查重点.md>"
   ```
7. **修复不可见旧会话**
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

1. **完成概览**：说明实际调用了哪个工具、模型与思考档位（方便核对额度）、落地了哪些产出，附关键文件 `file:///` 链接。
2. **共创与验收交代**：简要说明核心方案/审美落地与验收结果；中途返工细节一句话带过。
3. **下一步衔接**：指出需用户确认的画面/造型/手感/决策点。
4. **桌面客户端查看入口（放在最末尾）**：
   - **Codex**：会话标题、目录路径与 `codex://threads/<SESSION_ID>`（提示 `Win + R` 打开；若 `in_desktop_sidebar: false` 提示添加项目）。
   - **DeepSeek Harness**：`session_id` 与工作区 `agy`。
