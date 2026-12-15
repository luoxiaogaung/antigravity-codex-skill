# Changelog

All notable changes to this skill will be documented in this file.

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
