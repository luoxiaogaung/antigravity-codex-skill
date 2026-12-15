#!/usr/bin/env node
/**
 * DeepSeek Harness Desktop-Visible Dispatcher (`dispatch_dsh.mjs`)
 *
 * Mirrors `dispatch_codex.mjs` for DeepSeek Harness (`dsh`):
 * 1. Auto-locates the bundled `dsh.cmd` inside DeepSeek Harness Desktop (no PATH setup required).
 * 2. Strips unsupported `ALL_PROXY`/`all_proxy` SOCKS env vars while preserving HTTP/HTTPS proxy.
 * 3. Runs `dsh --profile headless --json` (defaults to configured `agy` workspace) with optional `--add-dir`
 *    for external project directories and optional `--model` via temporary `--patch` overlay.
 * 4. Registers the workspace & persisted `sessionId` into `~/.dsh/storages/workspace.json` (with one-time backup)
 *    so every background task shows up natively in DeepSeek Harness Desktop under `agy` with full history & resume.
 */

import crypto from "node:crypto";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { spawn } from "node:child_process";
import { resolveAgyWorkspace } from "./workspace_config.mjs";

const DEFAULT_AGY_WORKSPACE = resolveAgyWorkspace();
const ALLOWED_DSH_MODELS = new Set([
  "group/deepseek-v4.1-flash",
  "deepseek/deepseek-flash",
]);

function parseArgs(argv) {
  const args = {
    mode: "exec", // exec | readonly | resume
    cwd: null,
    addDirs: [],
    specFile: null,
    task: null,
    sessionId: null,
    permissionMode: null,
    approvalPolicy: "never",
    model: null,
    provider: "magpie",
    outDir: null,
    registerWorkspace: true,
    dryRun: false,
  };

  for (let i = 2; i < argv.length; i++) {
    const a = argv[i];
    const next = () => {
      if (i + 1 >= argv.length) throw new Error(`Missing value for ${a}`);
      return argv[++i];
    };
    if (a === "--mode") args.mode = next();
    else if (a === "--cwd") args.cwd = next();
    else if (a === "--add-dir" || a === "--target-dir") args.addDirs.push(next());
    else if (a === "--spec-file") args.specFile = next();
    else if (a === "--task") args.task = next();
    else if (a === "--session-id") args.sessionId = next();
    else if (a === "--permission-mode") args.permissionMode = next();
    else if (a === "--approval-policy") args.approvalPolicy = next();
    else if (a === "--model") args.model = next();
    else if (a === "--provider") args.provider = next();
    else if (a === "--out-dir") args.outDir = next();
    else if (a === "--no-register-workspace") args.registerWorkspace = false;
    else if (a === "--dry-run") args.dryRun = true;
    else if (a === "-h" || a === "--help") {
      printHelp();
      process.exit(0);
    } else {
      throw new Error(`Unknown argument: ${a}`);
    }
  }
  return args;
}

function printHelp() {
  console.log(`Usage: node dispatch_dsh.mjs [options]

Modes (--mode):
  exec      workspace-write task (default)
  readonly  read-only sandbox review/research task
  resume    continue an existing persisted session (--session-id <session-...>)

Options:
  --cwd <dir>                  External dir to mount via --add-dir (session stays locked in configured agy workspace)
  --add-dir <dir>              Grant write/read access to another project dir while keeping session in agy (repeatable)
  --spec-file <file>           UTF-8 Markdown task spec file (or '-' for stdin)
  --task <text>                Inline task prompt text
  --session-id <id>            Target session id for --mode resume
  --permission-mode <preset>   Explicit dsh permission preset override
  --approval-policy <policy>   never (default) | ask
  --model <id>                 Optional model override (only group/deepseek-v4.1-flash / deepseek/deepseek-flash; deepseek-v4-pro retired)
  --provider <id>              Provider for --model override (default: magpie)
  --out-dir <dir>              Directory to write raw_last_message.md and events.jsonl
  --no-register-workspace      Do not update ~/.dsh/storages/workspace.json
  --dry-run                    Validate inputs and print planned command without running`);
}

function resolveDshRuntime() {
  const baseDir = path.join(
    process.env.LOCALAPPDATA || path.join(os.homedir(), "AppData", "Local"),
    "Programs",
    "DeepSeek Harness"
  );
  const exePath = path.join(baseDir, "DeepSeek Harness.exe");
  const cliJsPath = path.join(
    baseDir,
    "resources",
    "app.asar",
    "dsh",
    "node_modules",
    "@deepseek-ai",
    "dsh-desktop-host",
    "lib",
    "cli.js"
  );
  if (fs.existsSync(exePath)) {
    return { mode: "electron-node", exePath, cliJsPath };
  }
  return { mode: "path-dsh", exePath: "dsh", cliJsPath: null };
}

function normalizePathForCompare(p) {
  return String(p || "").replace(/^\\\\\?\\/, "").replace(/[\\/]+$/, "").toLowerCase();
}

function registerSessionInWorkspaceJson(cwd, sessionId) {
  const wsPath = path.join(os.homedir(), ".dsh", "storages", "workspace.json");
  if (!fs.existsSync(wsPath)) {
    return { registered: false, reason: "workspace.json not found" };
  }
  const bakPath = `${wsPath}.bak-agy-unify`;
  if (!fs.existsSync(bakPath)) {
    fs.copyFileSync(wsPath, bakPath);
  }
  const raw = fs.readFileSync(wsPath, "utf8");
  const data = JSON.parse(raw);
  if (!data.global) data.global = {};
  if (!Array.isArray(data.global.workspaceIds)) data.global.workspaceIds = [];
  if (!data.tables) data.tables = {};
  if (!data.tables.workspaces) data.tables.workspaces = {};

  const targetNorm = normalizePathForCompare(cwd);
  let wsId = null;
  let wsEntry = null;
  for (const [id, entry] of Object.entries(data.tables.workspaces)) {
    if (normalizePathForCompare(entry?.path) === targetNorm) {
      wsId = id;
      wsEntry = entry;
      break;
    }
  }

  const nowIso = new Date().toISOString();
  let createdWorkspace = false;
  if (!wsEntry) {
    wsId = crypto.randomUUID();
    wsEntry = {
      path: cwd,
      title: path.basename(cwd) || cwd,
      sessionIds: [],
      createdAt: nowIso,
      updatedAt: nowIso,
    };
    data.tables.workspaces[wsId] = wsEntry;
    if (!data.global.workspaceIds.includes(wsId)) {
      data.global.workspaceIds.push(wsId);
    }
    createdWorkspace = true;
  }

  if (!Array.isArray(wsEntry.sessionIds)) wsEntry.sessionIds = [];
  if (sessionId) {
    wsEntry.sessionIds = [sessionId, ...wsEntry.sessionIds.filter((s) => s !== sessionId)];
  }
  wsEntry.updatedAt = nowIso;

  const tmpPath = `${wsPath}.tmp-${process.pid}-${Date.now()}`;
  fs.writeFileSync(tmpPath, JSON.stringify(data, null, 2) + "\n", "utf8");
  fs.renameSync(tmpPath, wsPath);

  return {
    registered: true,
    created_workspace: createdWorkspace,
    workspace_id: wsId,
    workspace_title: wsEntry.title,
    workspace_path: wsEntry.path,
    session_count: wsEntry.sessionIds.length,
  };
}

function readTaskText(args) {
  if (args.specFile) {
    if (args.specFile === "-") return fs.readFileSync(0, "utf8");
    return fs.readFileSync(path.resolve(args.specFile), "utf8");
  }
  if (args.task) return args.task;
  throw new Error("Provide --spec-file <path> or --task <text>");
}

async function main() {
  const args = parseArgs(process.argv);
  const runtime = resolveDshRuntime();
  const agyWorkspace = path.resolve(DEFAULT_AGY_WORKSPACE);
  const cwd = fs.existsSync(agyWorkspace)
    ? agyWorkspace
    : path.resolve(args.cwd || process.cwd());
  if (!fs.existsSync(cwd)) {
    throw new Error(`Working directory does not exist: ${cwd}`);
  }
  const extraDirs = [...args.addDirs];
  if (args.cwd && normalizePathForCompare(path.resolve(args.cwd)) !== normalizePathForCompare(cwd)) {
    extraDirs.unshift(args.cwd);
  }
  const seenDirs = new Set([normalizePathForCompare(cwd)]);
  const resolvedAddDirs = [];
  for (const d of extraDirs) {
    const abs = path.resolve(d);
    const norm = normalizePathForCompare(abs);
    if (!seenDirs.has(norm)) {
      seenDirs.add(norm);
      resolvedAddDirs.push(abs);
    }
  }
  const taskText = readTaskText(args);
  if (!taskText.trim()) {
    throw new Error("Task prompt is empty");
  }

  if (args.mode === "resume" && !args.sessionId) {
    throw new Error("--mode resume requires --session-id <session-...>");
  }

  const permissionMode =
    args.permissionMode || (args.mode === "readonly" ? "read-only" : "workspace-write");

  const dshArgs = ["--profile", "headless"];
  let tempPatchPath = null;
  if (args.model) {
    const normalizedModel = args.model.trim();
    if (!ALLOWED_DSH_MODELS.has(normalizedModel)) {
      console.error(
        `BLOCKED [DSH_MODEL_ALLOWLIST]: Model "${normalizedModel}" is not allowed.\n` +
          `Allowed DeepSeek Harness models: ${Array.from(ALLOWED_DSH_MODELS).join(", ")}`
      );
      process.exit(2);
    }
    args.model = normalizedModel;
    tempPatchPath = path.join(os.tmpdir(), `dsh-model-patch-${process.pid}-${Date.now()}.yml`);
    const safeProvider = JSON.stringify(args.provider || "magpie");
    const safeModel = JSON.stringify(args.model);
    const patchYaml = `- id: agent-default-model\n  config:\n    provider: ${safeProvider}\n    model: ${safeModel}\n`;
    if (!args.dryRun) {
      fs.writeFileSync(tempPatchPath, patchYaml, "utf8");
    }
    dshArgs.push("--patch", tempPatchPath);
  }

  dshArgs.push("--json", "--permission-mode", permissionMode, "--approval-policy", args.approvalPolicy);
  if (args.mode === "resume") {
    dshArgs.push("--session-id", args.sessionId);
  }
  for (const dir of resolvedAddDirs) {
    if (normalizePathForCompare(dir) !== normalizePathForCompare(cwd)) {
      dshArgs.push("--add-dir", dir);
    }
  }
  dshArgs.push("-"); // read task from stdin to avoid Windows cmd length/quoting issues

  const spawnExe = runtime.exePath;
  const spawnArgs =
    runtime.mode === "electron-node"
      ? ["--expose-internals", runtime.cliJsPath, ...dshArgs]
      : dshArgs;

  if (args.dryRun) {
    console.log(
      JSON.stringify(
        {
          dsh_runtime_mode: runtime.mode,
          dsh_exe: spawnExe,
          dsh_exists: runtime.mode === "electron-node" ? fs.existsSync(spawnExe) : true,
          mode: args.mode,
          cwd,
          add_dirs: resolvedAddDirs,
          permission_mode: permissionMode,
          approval_policy: args.approvalPolicy,
          model: args.model || "(profile default: group/deepseek-v4.1-flash)",
          register_workspace: args.registerWorkspace,
          planned_args: dshArgs,
        },
        null,
        2
      )
    );
    return;
  }

  const outDir = args.outDir
    ? path.resolve(args.outDir)
    : fs.mkdtempSync(path.join(os.tmpdir(), "dsh-dispatch-"));
  fs.mkdirSync(outDir, { recursive: true });
  const eventsFile = path.join(outDir, "events.jsonl");
  const lastMsgFile = path.join(outDir, "raw_last_message.md");
  const eventsStream = fs.createWriteStream(eventsFile, { flags: "w", encoding: "utf8" });

  const env = { ...process.env };
  delete env.ALL_PROXY;
  delete env.all_proxy;
  if (runtime.mode === "electron-node") {
    env.ELECTRON_RUN_AS_NODE = "1";
  }

  const startTs = Date.now();
  let sessionId = args.sessionId || null;
  let finalText = "";
  let textAccumulator = "";
  let finalReason = null;
  let usageSummary = null;
  let eventCount = 0;
  let stderrText = "";

  const exitCode = await new Promise((resolve, reject) => {
    const proc = spawn(spawnExe, spawnArgs, {
      cwd,
      env,
      shell: runtime.mode !== "electron-node" && process.platform === "win32",
      stdio: ["pipe", "pipe", "pipe"],
      windowsHide: true,
    });

    let buf = "";
    proc.stdout.setEncoding("utf8");
    proc.stdout.on("data", (chunk) => {
      buf += chunk;
      let idx;
      while ((idx = buf.indexOf("\n")) !== -1) {
        const line = buf.slice(0, idx).trim();
        buf = buf.slice(idx + 1);
        if (!line) continue;
        eventsStream.write(line + "\n");
        eventCount++;
        try {
          const ev = JSON.parse(line);
          if (ev.sessionId) sessionId = ev.sessionId;
          if (ev.type === "text" && typeof ev.text === "string") {
            textAccumulator += ev.text;
          } else if (ev.type === "status" && ev.usage) {
            usageSummary = ev.usage;
          } else if (ev.type === "final") {
            if (typeof ev.text === "string") finalText = ev.text;
            finalReason = ev.reason || null;
          }
        } catch {}
      }
    });

    proc.stderr.setEncoding("utf8");
    proc.stderr.on("data", (chunk) => {
      stderrText += chunk;
    });

    proc.on("error", reject);
    proc.on("close", resolve);

    proc.stdin.write(taskText);
    proc.stdin.end();
  }).finally(() => {
    eventsStream.end();
    if (tempPatchPath) {
      try { fs.unlinkSync(tempPatchPath); } catch {}
    }
  });

  const report = (finalText || textAccumulator || "").trim();
  fs.writeFileSync(lastMsgFile, report, "utf8");

  let workspaceReg = null;
  if (args.registerWorkspace && sessionId) {
    try {
      workspaceReg = registerSessionInWorkspaceJson(cwd, sessionId);
    } catch (err) {
      workspaceReg = { registered: false, error: err.message };
    }
  }

  const ok = exitCode === 0 && Boolean(sessionId);
  const elapsedSec = Number(((Date.now() - startTs) / 1000).toFixed(1));

  const summary = {
    status: ok ? "ok" : "failed",
    exit_code: exitCode,
    elapsed_sec: elapsedSec,
    mode: args.mode,
    cwd,
    add_dirs: resolvedAddDirs,
    model: args.model || "group/deepseek-v4.1-flash",
    session_id: sessionId || "(unavailable)",
    finish_reason: finalReason,
    usage: usageSummary,
    workspace_registration: workspaceReg,
    events_logged: eventCount,
    raw_report_file: lastMsgFile,
    events_file: eventsFile,
    resume_cmd: sessionId
      ? `node "${fileURLToPath(import.meta.url)}" --mode resume --session-id "${sessionId}" --spec-file "<返工说明.md>"`
      : null,
  };
  if (stderrText.trim()) {
    summary.stderr_tail = stderrText.trim().slice(-600);
  }

  console.log("=== DSH_DISPATCH_SUMMARY ===");
  console.log(JSON.stringify(summary, null, 2));

  console.log("\n=== INTERNAL_RAW_DSH_OUTPUT (FOR AGENT VERIFICATION ONLY — DO NOT PASTE VERBATIM TO USER) ===");
  console.log(report ? report.slice(0, 6000) : "(No text output produced)");
  console.log("=== END_INTERNAL_RAW_DSH_OUTPUT ===");

  process.exit(ok ? 0 : 1);
}

main().catch((err) => {
  console.error("FATAL:", err?.message || err);
  process.exit(1);
});
