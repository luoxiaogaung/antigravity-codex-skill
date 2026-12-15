# Antigravity 多模型旗舰协作 Skill（Gemini 4 × GPT-6.3 Astra × DeepSeek-V4.1-Flash-1214）

把 **Google Antigravity（Gemini 4）**、**OpenAI Codex（GPT-6.3 Astra）** 和 **DeepSeek Harness（DeepSeek-V4.1-Flash-1214）** 整合成一支分工明确、省额度、且所有后台任务都在各自桌面客户端 **`agy` 工作区原生留档可查** 的个人 AI 工作室。

> 🔒 **安全与隐私承诺**：本仓库 100% 纯开源本地脚本（仅依赖 Node.js 标准库，无任何第三方恶意依赖、无联网遥测、不包含任何 API Key、Token 或个人路径）。所有账号凭证完全由你本机已登录的官方客户端管理。

---

## 一、核心分工（一眼看懂谁干什么）

原则：**同系列只用最新最强模型**，不拿过时旧型号凑数。

| 成员 | 定位 | 负责什么 | 省额度秘诀 |
| :--- | :--- | :--- | :--- |
| **Antigravity（Gemini 4）**<br>主力 `Neon` / 省额 `Hydrogen & flash` / 终审 `Argon` | **总导演 + 主美 + 前端负责人 + 验货官** | 一切前端开发、交互审美把关、总体规划、看短视频、审图、验收后台产出 | 看普通视频/音频自动降档用 **氢 / `flash`**，不烧高端额度；一两行小改动直接顺手做完 |
| **Codex · `gpt-6.3-astra`（6.3A）** | **后端总工 + AI 建模 / SVG 主力 + 双旗舰共创搭档** | 重要工程、核心后端、**AI 建模（Blender/3D/Godot）**、**SVG 矢量绘图**、疑难 Bug、长程任务，并可与 Gemini `Neon` **联合商讨审美与方案** | 只吃精简上下文，不做全库盲扫前戏；充分用好 GPT Plus 额度不浪费 |
| **DeepSeek Harness · `V4.1-Flash-1214`** | **高性价比中坚工兵 + Token 吸尘器** | **需要一定能力但不核心/高耗 Token 的偏杂活**：两段式漏斗扫大仓库出简报、整理海量文章/万行日志、非核心工具脚本、批处理、常规桌面自动化、第一轮只读代码初审 | 1M 超大上下文 + 极低单价；但不派它干改两行字这类纯无脑微操 |

### 内置四大提效机制
1. **双旗舰共创**：重要项目先让 **Gemini `Neon` × `GPT-6.3 Astra`** 只读商讨审美与技术方案，汇报你拍板后再执行。
2. **两段式省额漏斗**：大仓库/长日志先由 **DeepSeek `1214`** 只读吞掉压缩成 2～5 KB 事实简报，再喂给 `6.3A` 精准动刀（常省 60%～80% Codex 输入 Token）。
3. **桌面端原生留档**：通过 `dispatch_codex.mjs`（`app-server` 协议）与 `dispatch_dsh.mjs` 自动写入 Codex 与 DeepSeek Harness 左侧的 `agy` 工作区，随时可看完整过程、随时可续聊。
4. **代码级白名单硬门禁**：自动锁定允许模型，拦截已退役旧型号（`gpt-6.2-sol`、`gpt-6.2-astra`、`deepseek-v4-pro`），防止误烧错模型。

---

## 二、小白 3 步快速上手（Windows / macOS / Linux）

### 前置条件
- 已安装 **Node.js 22+** 与 **Google Antigravity**
- 已安装并登录 **OpenAI Codex CLI `0.177.1+`**（支持 `gpt-6.3-astra`，更新命令：`npm install -g @openai/codex@latest`）
- （可选，强烈推荐）已安装并登录 **DeepSeek Harness**

### 第 1 步：把仓库克隆到 Antigravity 的 Skills 目录

在终端（PowerShell / Terminal）直接复制运行：

```powershell
# Windows (PowerShell)
git clone https://github.com/luoxiaogaung/antigravity-codex-skill.git "$HOME\.gemini\config\skills\codex"
```

```bash
# macOS / Linux
git clone https://github.com/luoxiaogaung/antigravity-codex-skill.git "$HOME/.gemini/config/skills/codex"
```

### 第 2 步：运行 1 条初始化命令（设置你的本地 `agy` 工作区）

```powershell
# 默认使用 ~/agy，也可以换成任意你想放产出的目录（例如 D:\MyAI\agy）
node "$HOME\.gemini\config\skills\codex\scripts\setup.mjs" --workspace "$HOME\agy"
```

该命令会自动生成受 `.gitignore` 保护的本机配置文件 `codex-skill.local.json`（永远不会被提交到 Git），并自动检测你的 Node.js、Codex CLI 和 DeepSeek Harness 环境。

### 第 3 步：直接用大白话开用！（不需要背任何命令）

打开 Antigravity 新开一段对话，直接用大白话指挥就行：

| 你想做什么 | 直接这么跟 Antigravity 说 |
| :--- | :--- |
| **双旗舰一起想好方案再做** | 「这个页面/建模先和 6.3A 商量一下方案和审美，整理好给我看再动手」 |
| **派重要后端 / AI 建模 / SVG** | 「把这个后端接口 / Blender 建模 / SVG 图标交给 6.3A 去做」 |
| **省额度两段式打法** | 「先让 DeepSeek 把这个旧项目摸底出份简报，再让 6.3A 改核心逻辑」 |
| **让 DeepSeek 吃高耗 Token 杂活** | 「让 DeepSeek 把这批文章/日志全读一遍整理重点」 |
| **省 Gemini 额度看视频** | 「帮我用低耗档位看看这个视频讲了什么」 |

---

## 三、后续如何一键更新（跟随仓库升级）

本 skill 会随模型迭代（如新旗舰模型发布、调度策略优化）持续更新。以后想同步最新版，**不用重装、不会覆盖你的本地路径配置**，只需跑 1 条命令：

```powershell
git -C "$HOME\.gemini\config\skills\codex" pull --ff-only
```

### 自己定制 / 二次扩展
- **改本地工作区路径**：编辑本机 `codex-skill.local.json`（参考 `codex-skill.local.example.json`）或设置环境变量 `AGY_WORKSPACE`。
- **调整模型白名单**：修改 `scripts/dispatch_codex.mjs` 顶部的 `ALLOWED_CODEX_MODELS` 或 `scripts/dispatch_dsh.mjs` 顶部的 `ALLOWED_DSH_MODELS`。
- **调整协作策略**：直接编辑 `SKILL.md` 中的规则段落，Antigravity 会自动按最新文档执行。

---

## 四、目录结构

```text
codex/
├── SKILL.md                         # Antigravity 主调度与协作规范（核心大脑）
├── README.md                        # 小白上手与更新指南
├── CHANGELOG.md                     # 版本更新记录
├── codex-skill.local.example.json   # 本机路径配置示例（真实配置写入 .gitignore）
├── scripts/
│   ├── setup.mjs                    # 一键初始化与环境体检脚本
│   ├── workspace_config.mjs         # 跨平台工作区路径解析模块
│   ├── dispatch_codex.mjs           # Codex app-server 派发器（桌面端原生留档 + 白名单门禁）
│   ├── dispatch_codex.py            # 兼容旧会话的转发器
│   └── dispatch_dsh.mjs             # DeepSeek Harness 派发器（自动锁死 agy 工作区 + 白名单门禁）
└── LICENSE                          # MIT License
```
