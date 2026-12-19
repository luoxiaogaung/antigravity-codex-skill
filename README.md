# Antigravity 多模型旗舰协作 Skill（v2.1.0）

把 **Google Antigravity（Gemini 4 `Neon` / `Helium`）**、**OpenAI Codex（`GPT-6.3 Astra` + `Terra` / `Luna` 特种兜底）** 和 **DeepSeek Harness（`DeepSeek-V4.1-Flash-1214`）** 整合成一支分工清晰、按思考档位精准省额、且所有后台任务都在各自桌面端 **`agy` 工作区原生留档可查** 的个人 AI 工作室。

> 🔒 **安全与隐私承诺**：本仓库 100% 纯开源本地脚本（仅依赖 Node.js 标准库，无任何第三方依赖、无联网遥测、不包含任何 API Key、Token 或个人路径）。所有账号凭证完全由你本机已登录的官方客户端管理。

---

## 📦 版本迭代与直接下载成品 Skill（GitHub Releases）

不会用 Git 也没关系！每一版都已在 [**GitHub Releases**](https://github.com/luoxiaogaung/antigravity-codex-skill/releases) 打包好**开箱即用的成品 Skill 压缩包（`.zip`）**，按需直接下载即可：

| 版本 | 发布日期 | 核心变化 | 直接下载 |
| :--- | :--- | :--- | :--- |
| **[v2.1.0](https://github.com/luoxiaogaung/antigravity-codex-skill/releases/tag/v2.1.0)** *(最新推荐)* | 2026-12-19 | **Gemini 4 `Helium（氦）` 正式替代 `Hydrogen（氢）`**；停用 `Carbon` 并由 **`6.3A high+`** 接管重度攻坚；正式启用 **`6.3A --effort low`** 专打轻量精致正经活（严禁干杂活）；补齐 **`Terra` / `Luna`** 价格与特种兜底红线 | [前往 v2.1.0 下载成品 `.zip`](https://github.com/luoxiaogaung/antigravity-codex-skill/releases/tag/v2.1.0) |
| **[v2.0.0](https://github.com/luoxiaogaung/antigravity-codex-skill/releases/tag/v2.0.0)** *(上一版归档)* | 2026-12-15 | 确立 `Gemini 4` × `GPT-6.3 Astra` 双旗舰共创 + `DeepSeek-V4.1-Flash-1214` 两段式漏斗 + `agy` 工作区原生留档与白名单硬门禁 | [前往 v2.0.0 下载成品 `.zip`](https://github.com/luoxiaogaung/antigravity-codex-skill/releases/tag/v2.0.0) |

---

## 一、核心分工（一眼看懂谁干什么、怎么省额度）

原则：**同系列只用最新最强模型、精简主力池、绝不拿旗舰干杂活**。

### 1. 日常三强主力（95% 任务只围绕这几个档位转）

| 成员 | 定位与档位 | 负责什么 | 省额度与边界秘诀 |
| :--- | :--- | :--- | :--- |
| **Antigravity · Gemini 4**<br>**`Neon（氖）`** + **`Helium（氦）`** | **总导演 + 主美 + 前端 + 验货官** | · **`Neon`**：前端开发、交互审美、规划拍板、与 `6.3A` 共创、验收<br>· **`Helium`（替 Hydrogen）**：看视频(`auto`)、听音频、288 DPI 读 PDF、并行子代理调研 | **不再用 `Carbon` 和旧 `Hydrogen`**；Helium 比 Hydrogen 省 40%+ 输出 Token、速度翻倍；改几行字这类秒级微操直接顺手做 |
| **Codex · `gpt-6.3-astra`（6.3A）**<br>*(API \$8/\$40，缓存 \$0.40)* | **后端总工 + AI 建模/SVG 主力 + 替 Carbon 重度攻坚** | · **`--effort low`**：需求清晰、上下文短（`< 100K`）的**轻量精致正经活**（单接口、精准修 Bug、精致 SVG 图标、Blender 简单脚本、快审）<br>· **`--effort medium`**：标准后端、中等重构、常规 AI 建模与精细 SVG、跨家 `review`<br>· **`--effort high` / `xhigh` / `persistent`**：双旗舰共创、**替代 Carbon 级超重度架构攻坚**、疑难 Bug、长程大工程 | **哪怕 `low` 档很省额度，也绝不干杂活！** 大仓库/长日志一律先过 DeepSeek 漏斗，严防超过 272K 翻倍计费线 |
| **DeepSeek Harness · `V4.1-Flash-1214`**<br>*(DeepSeek 唯一模型；~\$0.15～0.30 输入)* | **高吞吐中坚工兵 + Token 吸尘器** | 两段式漏斗扫大仓库出 2～5 KB 事实简报、翻万行日志、批量消化文章/剧本、非核心辅助脚本、批量数据处理、大批量文档/Mock/单测、一审 | 1M 上下文 + 384K 输出；两头不碰（核心精致活给 `6.3A`，秒级微操主代理顺手做） |

### 2. 特殊情况备用与退役红线

- **`gpt-6.1-terra`（\$1 / \$5 · 特种备用）**：仅在 ① **Computer Use / GUI 桌面视觉操控**、② **6.3A 额度告急时的 1/8 耗额工程保底替补** 时启用。
- **`gpt-6-luna`（\$0.10 / \$0.50 · 超低价兜底）**：仅在 ① **DeepSeek-V4.1-Flash 限流/耗尽/故障时的平替**、② **纯 Codex 链路内超高频机械结构化轻活** 时启用。
- **已退役/停用**：`gpt-6.2-sol`（\$2/\$10，上下夹死）、`gpt-6.2-astra`、`deepseek-v4-pro`（代码硬拦截）；`Gemini 4 Carbon / Hydrogen`（不再启用）。

---

## 二、小白 3 步快速上手（Windows / macOS / Linux）

### 前置条件
- 已安装 **Node.js 22+** 与 **Google Antigravity**
- 已安装并登录 **OpenAI Codex CLI `0.177.1+`**（更新命令：`npm install -g @openai/codex@latest`）
- （可选，强烈推荐）已安装并登录 **DeepSeek Harness**

### 第 1 步：安装本 Skill（两种方式任选其一）

#### 方式 A：直接下载成品压缩包（不会 Git 的小白首选）
1. 打开 [**Releases 页面**](https://github.com/luoxiaogaung/antigravity-codex-skill/releases/latest)，下载最新成品包 `antigravity-codex-skill-v2.1.0.zip`；
2. 将压缩包解压到 Antigravity 的 Skills 目录：
   - **Windows**：`%USERPROFILE%\.gemini\config\skills\codex`
   - **macOS / Linux**：`~/.gemini/config/skills/codex`
   *(确保解压后该目录里直接就能看到 `SKILL.md` 和 `scripts/` 文件夹。)*

#### 方式 B：`git clone`（推荐，以后可 1 条命令平滑升级）
```powershell
# Windows (PowerShell)
git clone https://github.com/luoxiaogaung/antigravity-codex-skill.git "$HOME\.gemini\config\skills\codex"
```
```bash
# macOS / Linux
git clone https://github.com/luoxiaogaung/antigravity-codex-skill.git "$HOME/.gemini/config/skills/codex"
```

### 第 2 步：运行 1 条初始化命令（绑定你的本地 `agy` 工作区）

```powershell
# 默认使用 ~/agy，也可以换成任意你想放产出的目录（例如 D:\MyAI\agy）
node "$HOME\.gemini\config\skills\codex\scripts\setup.mjs" --workspace "$HOME\agy"
```

该命令会生成受 `.gitignore` 保护的本机配置文件 `codex-skill.local.json`（永不上传 Git），并自动体检你的 Node.js、Codex CLI 与 DeepSeek Harness 环境。

### 第 3 步：直接用大白话指挥（不用背任何命令）

打开 Antigravity 新开一段对话，直接说大白话就行：

| 你想做什么 | 直接这么跟 Antigravity 说 |
| :--- | :--- |
| **双旗舰一起想好方案再做** | 「这个页面/建模先和 6.3A 商量一下方案和审美，整理好给我看再动手」 |
| **轻量精致正经活（极省额度）** | 「这个小接口 / SVG 图标 / 小 Bug 让 6.3A 低思考档快速精准搞定」 |
| **重度攻坚 / 后端 / AI 建模** | 「把这个复杂架构 / Blender 建模 / 后端模块交给 6.3A 去做」 |
| **省额度两段式打法** | 「先让 DeepSeek 把这个旧项目摸底出份简报，再让 6.3A 改核心逻辑」 |
| **让 DeepSeek 吃高耗 Token 杂活** | 「让 DeepSeek 把这批文章/日志全读一遍整理重点」 |
| **用氦省额看视频 / 读 PDF** | 「用 Helium / 低耗档帮我看下这个视频或 PDF 讲了什么」 |

---

## 三、后续如何更新

- **Git 方式安装的**：跑 1 条命令平滑升级，**不会覆盖你的本地路径配置**：
  ```powershell
  git -C "$HOME\.gemini\config\skills\codex" pull --ff-only
  ```
- **成品压缩包方式安装的**：去 [**Releases**](https://github.com/luoxiaogaung/antigravity-codex-skill/releases) 下载新版 `.zip` 覆盖解压即可（保留你原来的 `codex-skill.local.json` 不用重配）。

---

## 四、目录结构

```text
codex/
├── SKILL.md                         # Antigravity 主调度与协作规范（核心大脑）
├── README.md                        # 小白上手、成品包下载与更新指南
├── CHANGELOG.md                     # 版本迭代日志
├── codex-skill.local.example.json   # 本机路径配置示例（真实配置写入 .gitignore）
├── scripts/
│   ├── setup.mjs                    # 一键初始化与环境体检脚本
│   ├── workspace_config.mjs         # 跨平台工作区路径解析模块
│   ├── dispatch_codex.mjs           # Codex app-server 派发器（桌面端原生留档 + 白名单门禁）
│   ├── dispatch_codex.py            # 兼容旧会话的转发器
│   └── dispatch_dsh.mjs             # DeepSeek Harness 派发器（自动锁死 agy 工作区 + 白名单门禁）
└── LICENSE                          # MIT License
```
