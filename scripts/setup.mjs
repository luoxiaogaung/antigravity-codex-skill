#!/usr/bin/env node
/**
 * One-step beginner setup & self-check for Antigravity Codex Skill.
 * Usage:
 *   node scripts/setup.mjs
 *   node scripts/setup.mjs --workspace "D:\MyWork\agy" --project-name "agy"
 */
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { spawnSync } from "node:child_process";
import { LOCAL_CONFIG_PATH, resolveAgyProjectName, resolveAgyWorkspace } from "./workspace_config.mjs";

function parseArgs(argv) {
  const opts = { workspace: null, projectName: null, checkOnly: false };
  for (let i = 2; i < argv.length; i++) {
    const a = argv[i];
    if (a === "--workspace" && i + 1 < argv.length) opts.workspace = argv[++i];
    else if (a === "--project-name" && i + 1 < argv.length) opts.projectName = argv[++i];
    else if (a === "--check") opts.checkOnly = true;
    else if (a === "-h" || a === "--help") {
      console.log(`Usage: node scripts/setup.mjs [--workspace <path>] [--project-name <name>] [--check]`);
      process.exit(0);
    }
  }
  return opts;
}

function checkCmd(cmd, args = ["--version"]) {
  const res = spawnSync(cmd, args, { encoding: "utf8", shell: process.platform === "win32", windowsHide: true });
  return { ok: res.status === 0, output: (res.stdout || res.stderr || "").trim().split(/\r?\n/)[0] || "" };
}

function main() {
  const opts = parseArgs(process.argv);
  const currentWs = resolveAgyWorkspace();
  const targetWs = opts.workspace ? path.resolve(opts.workspace) : currentWs;
  const projectName = opts.projectName || resolveAgyProjectName(targetWs);

  if (!opts.checkOnly) {
    fs.mkdirSync(targetWs, { recursive: true });
    if (opts.workspace || opts.projectName || !fs.existsSync(LOCAL_CONFIG_PATH)) {
      fs.writeFileSync(
        LOCAL_CONFIG_PATH,
        JSON.stringify({ workspace: targetWs, projectName }, null, 2) + "\n",
        "utf8"
      );
      console.log(`[OK] Wrote local config (git-ignored): ${LOCAL_CONFIG_PATH}`);
    }
  }

  console.log(`\n=== Antigravity Codex Skill Environment Check ===`);
  console.log(`Workspace     : ${targetWs} (exists=${fs.existsSync(targetWs)})`);
  console.log(`Project Name  : ${projectName}`);
  console.log(`Node.js       : ${process.version}`);

  const codexRes = checkCmd("codex", ["--version"]);
  console.log(`Codex CLI     : ${codexRes.ok ? codexRes.output : "NOT FOUND (run: npm install -g @openai/codex@latest)"}`);

  const dshDesktopExe = path.join(
    process.env.LOCALAPPDATA || path.join(os.homedir(), "AppData", "Local"),
    "Programs",
    "DeepSeek Harness",
    "DeepSeek Harness.exe"
  );
  const dshCli = checkCmd("dsh", ["--version"]);
  console.log(
    `DeepSeek DSH  : ${
      fs.existsSync(dshDesktopExe)
        ? "Desktop runtime found"
        : dshCli.ok
          ? dshCli.output
          : "Not detected (optional; install DeepSeek Harness if you want DeepSeek routing)"
    }`
  );
  console.log(`\nDone! Restart Antigravity or start a new chat and say: "先和 6.3A 商量一下方案"`);
}

main();
