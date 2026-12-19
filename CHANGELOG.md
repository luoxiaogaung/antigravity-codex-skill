# Changelog

All notable changes to this skill will be documented in this file.

## [2.1.0] - 2026-12-19

### Added
- **Gemini 4 `Helium（氦）` 正式接班**：全面启用 2026-12-18 发布的最新极速主力模型 `Gemini Helium` 替代旧版 `Hydrogen（氢）`，负责看视频（原生 `auto` 模式）、听音频、288 DPI 视觉读 PDF 与并行子代理分片调研（输出省 40%+、速度翻倍）。
- **`GPT-6.3 Astra` `--effort low` 战术分档**：正式将 `6.3A` 划分为 `low`（轻量精致正经活：单接口、单点精准修 Bug、精致 SVG 图标、简单 Blender 脚本、快审）/ `medium`（标准主力工程）/ `high`~`persistent`（重度攻坚与双旗舰共创）三档，明确 **哪怕 `low` 很省额度也严禁干大输入杂活**。
- **特种备用与兜底红线**：明确 `gpt-6.1-terra`（\$1/\$5，专打 Computer Use 桌面视觉操控与 6.3A 额度告急保底）与 `gpt-6-luna`（\$0.10/\$0.50，专打 DeepSeek 故障/限流平替与纯 Codex 链路超高频机械结构化轻活）的价格与启用条件。
- **GitHub Releases 成品 Skill 压缩包分发**：README 新增版本迭代速查表与免 Git 小白直接下载 `.zip` 成品包安装指南。

### Changed
- **Gemini 4 主力池精简为双核（`Neon` + `Helium`）**：正式停用 `Carbon（碳）` 与旧 `Hydrogen（氢）`，原 Carbon 级超重度架构与长程深度攻坚任务全部改由 **`gpt-6.3-astra`（`--effort high` / `xhigh` / `persistent`）** 接管替代。
- **DeepSeek 唯一主力再确认**：全链路严格锁定 `group/deepseek-v4.1-flash`（1214 版），专注两段式漏斗摸底与高吞吐偏杂任务，与 `6.3A --effort low` 彻底划清边界。

### Removed
- 从日常流转中移除 `Gemini 4 Carbon`、`Gemini 4 Hydrogen`；继续在代码白名单层硬拦截 `gpt-6.2-sol`、`gpt-6.2-astra`、`deepseek/deepseek-v4-pro`。

---

## [2.0.0] - 2026-12-15

### Added
- **双旗舰共创机制**：支持 `Gemini 4 Neon` 与 `Codex GPT-6.3 Astra` 先只读商讨审美、造型与技术方案，经用户拍板后再分工落地。
- **DeepSeek-V4.1-Flash-1214 分流策略**：接入最新 `1214` 版本承担「需要一定能力但不核心、偏杂或高耗 Token」的任务与两段式省额漏斗。
- **AI 建模与 SVG 绘图专项归口**：明确 AI 建模（Blender/3D/Godot）、SVG 矢量绘图与重要工程归属 `GPT-6.3 Astra`。
- **Gemini 降档省额与多模态分工**：看普通视频/听音频自动优先使用低档 `Hydrogen` / `flash` / `flash_lite` 子代理。
- **开箱即用可移植配置**：新增 `scripts/workspace_config.mjs`、`scripts/setup.mjs`、`codex-skill.local.example.json` 与 `.gitignore`，彻底解耦个人本机路径，支持小白一键初始化与 `git pull` 平滑升级。

### Changed
- **Codex 默认主力升级**：由旧版 `gpt-6.2-sol` 切换为 **`gpt-6.3-astra`**（需要 `@openai/codex >= 0.177.1`），`dispatch_codex.mjs` 更新 `app-server` 客户端版本与推理档位支持。
- **DeepSeek 工作区物理锁死**：`dispatch_dsh.mjs` 强制将所有会话归属在配置的 `agy` 工作区，外部目录自动转 `--add-dir` 挂载。

### Removed
- 彻底退役并由代码门禁拦截 `gpt-6.2-sol`、`gpt-6.2-astra`、`deepseek/deepseek-v4-pro`。
