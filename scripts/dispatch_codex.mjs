#!/usr/bin/env node
/**
 * Codex Desktop-Visible Dispatcher (`dispatch_codex.mjs`)
 *
 * Ensures every task dispatched from Antigravity appears natively inside Codex Desktop App:
 * 1. Connects via `codex.cmd app-server --analytics-default-enabled` with `Codex Desktop` client identity
 *    so threads are recorded with `source = "vscode"`, `originator = "Codex Desktop"`, `thread_source = "user"`.
 * 2. Leaves `project_id = NULL` (matching native Codex Desktop threads, which group by `cwd` against Electron's
 *    `local-projects` sidebar list; setting synthetic backend `project_id` values can hide threads).
 * 3. Sets a clean Chinese thread title via the exact RPC method `thread/name/set` (auto-extracted from `# 执行任务：...`).
 * 4. Registers ungrouped working directories in the agy project and reports the sidebar match.
 * 5. Supports `--open-in-app` to jump directly to the thread in Codex Desktop, and `--mode rescue-history` to fix older records.
 */

import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { spawn, spawnSync } from "node:child_process";
import { randomUUID } from "node:crypto";
import { resolveAgyProjectName, resolveAgyWorkspace } from "./workspace_config.mjs";

const DEFAULT_AGY_WORKSPACE = resolveAgyWorkspace();
const DEFAULT_AGY_PROJECT_NAME = resolveAgyProjectName(DEFAULT_AGY_WORKSPACE);
const DEFAULT_CODEX_MODEL = "gpt-6.3-astra";
const ALLOWED_CODEX_MODELS = new Set(["gpt-6.3-astra", "gpt-6.1-terra", "gpt-6-luna"]);
const GLOBAL_STATE_DB = path.join(os.homedir(), ".codex", ".codex-global-state.sqlite");
const SELECT_LOCAL_PROJECTS = "SELECT value FROM settings WHERE scope = 'global' AND key = 'local-projects'";

function parseArgs(argv) {
  const args = {
    mode: "exec", // exec | resume | review | rescue-history
    cwd: null,
    specFile: null,
    title: null,
    sessionId: null,
    useLast: false,
    sandbox: "workspace-write", // read-only | workspace-write | danger-full-access
    effort: null, // low | medium | high | xhigh | max | ultra | persistent
    model: null,
    images: [],
    ephemeral: false,
    registerAgy: true,
    uncommitted: false,
    base: null,
    commit: null,
    outDir: null,
    openInApp: false,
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
    else if (a === "--spec-file") args.specFile = next();
    else if (a === "--title") args.title = next();
    else if (a === "--session-id") args.sessionId = next();
    else if (a === "--use-last") args.useLast = true;
    else if (a === "--sandbox") args.sandbox = next();
    else if (a === "--effort") args.effort = next();
    else if (a === "--model") args.model = next();
    else if (a === "--image") args.images.push(next());
    else if (a === "--ephemeral") args.ephemeral = true;
    else if (a === "--no-register-agy") args.registerAgy = false;
    else if (a === "--uncommitted") args.uncommitted = true;
    else if (a === "--base") args.base = next();
    else if (a === "--commit") args.commit = next();
    else if (a === "--out-dir") args.outDir = next();
    else if (a === "--open-in-app") args.openInApp = true;
    else if (a === "--worktree") {
      // Accepted for backward compatibility with legacy CLI callers; app-server runs in --cwd directly.
    } else if (a === "--dry-run") args.dryRun = true;
    else if (a === "-h" || a === "--help") {
      printHelp();
      process.exit(0);
    } else {
      throw new Error(`Unknown argument: ${a}`);
    }
  }
  return args;
}

function resolveAndValidateModel(args) {
  if (args.mode === "rescue-history") return { model: null };
  const raw = (args.model || DEFAULT_CODEX_MODEL).trim().toLowerCase();
  if (!ALLOWED_CODEX_MODELS.has(raw)) {
    console.error(
      `BLOCKED [MODEL_ALLOWLIST]: Model "${raw}" is not allowed (gpt-6.2-sol and gpt-6.2-astra are retired).\n` +
        `Allowed Codex models: gpt-6.3-astra (default), gpt-6.1-terra, gpt-6-luna.`
    );
    process.exit(2);
  }
  return { model: raw };
}

function printHelp() {
  console.log(`Usage: node dispatch_codex.mjs [options]

Modes (--mode):
  exec            Start a new Codex Desktop-visible thread and run the spec (default)
  resume          Resume an existing thread (--session-id <UUID> or --use-last) and run follow-up
  review          Run a read-only cross-model review (--uncommitted, --base <branch>, --commit <sha>, or --spec-file)
  rescue-history  Repair hidden 'exec' / untitled / orphaned-projectId threads so Codex Desktop displays them

Options:
  --cwd <dir>           Project root (default: AGY_WORKSPACE / codex-skill.local.json / ~/agy, else current directory)
                        Resuming by ID without --cwd uses the saved thread directory
  --spec-file <file>    UTF-8 Markdown spec file (or '-' for stdin)
  --title <text>        Explicit thread title for Codex Desktop sidebar (auto-extracted from spec heading if omitted)
  --session-id <uuid>   Target thread UUID for --mode resume
  --use-last            Resume most recent thread in --cwd
  --sandbox <mode>      read-only | workspace-write (default) | danger-full-access
  --effort <level>      Optional reasoning effort override (low | medium | high | xhigh | max | ultra | persistent)
  --model <name>        Allowed: gpt-6.3-astra (default, always pinned) | gpt-6.1-terra | gpt-6-luna
  --image <file>        Attach reference image (repeatable)
  --ephemeral           Do not save thread history to disk
  --no-register-agy     Skip automatic registration in the agy sidebar project
  --open-in-app         Launch Codex Desktop directly to codex://threads/<SESSION_ID> when finished
  --out-dir <dir>       Directory to write raw_last_message.md and events.jsonl
  --dry-run             Validate inputs and print planned RPC configuration without running`);
}

function findCodexCommand() {
  if (process.platform === "win32") {
    const appDataNpm = path.join(process.env.APPDATA || "", "npm", "codex.cmd");
    if (fs.existsSync(appDataNpm)) return appDataNpm;
    const whereRes = spawnSync("where.exe", ["codex.cmd"], { encoding: "utf8", windowsHide: true });
    if (whereRes.status === 0 && whereRes.stdout.trim()) {
      return whereRes.stdout.trim().split(/\r?\n/)[0].trim();
    }
  }
  return "codex";
}

function extractTitleFromSpec(specText, explicitTitle, fallbackPrefix = "Codex 执行工单") {
  if (explicitTitle && explicitTitle.trim()) return explicitTitle.trim().slice(0, 80);
  if (!specText) return fallbackPrefix;
  const lines = specText.split(/\r?\n/).map(l => l.trim()).filter(Boolean);
  for (const line of lines) {
    const m = line.match(/^#+\s*(?:执行任务\s*[：:·-]\s*)?(.+)$/);
    if (m && m[1].trim()) {
      return m[1].trim().replace(/[`*_]/g, "").slice(0, 72);
    }
  }
  if (lines.length > 0) {
    return lines[0].replace(/^#+\s*/, "").replace(/[`*_]/g, "").slice(0, 72);
  }
  return fallbackPrefix;
}

function buildSandboxPolicy(sandboxMode, cwd) {
  if (sandboxMode === "danger-full-access") {
    return { type: "dangerFullAccess" };
  }
  if (sandboxMode === "read-only") {
    return { type: "readOnly", networkAccess: true };
  }
  return {
    type: "workspaceWrite",
    writableRoots: [cwd],
    networkAccess: true,
  };
}

function normalizePathForCompare(p) {
  return String(p || "").replace(/^\\\\\?\\/, "").replace(/[\\/]+$/, "").toLowerCase();
}

function findSidebarProject(projects, cwd) {
  const target = normalizePathForCompare(cwd);
  return Object.values(projects).find(project =>
    (project.rootPaths || []).some(root => normalizePathForCompare(root) === target)
  );
}

async function checkDesktopSidebarProjects(cwd) {
  try {
    const { DatabaseSync } = await import("node:sqlite");
    if (!fs.existsSync(GLOBAL_STATE_DB)) return { in_desktop_sidebar: null, matched_project: null };
    const db = new DatabaseSync(GLOBAL_STATE_DB, { readOnly: true });
    try {
      db.exec("PRAGMA busy_timeout = 5000;");
      const projects = JSON.parse(db.prepare(SELECT_LOCAL_PROJECTS).get()?.value ?? "{}");
      const match = findSidebarProject(projects, cwd);
      if (match) return { in_desktop_sidebar: true, matched_project: match.name };
      return {
        in_desktop_sidebar: false,
        matched_project: null,
        registered_projects: Object.values(projects).map(p => ({ name: p.name, roots: p.rootPaths })),
      };
    } finally {
      db.close();
    }
  } catch (err) {
    console.warn("WARNING: Could not check Codex Desktop sidebar projects:", err.message);
    return { in_desktop_sidebar: null, matched_project: null };
  }
}

async function ensureCwdRegisteredInAgyProject(cwd) {
  try {
    const { DatabaseSync } = await import("node:sqlite");
    if (!fs.existsSync(GLOBAL_STATE_DB)) throw new Error("Codex global state database not found");
    const db = new DatabaseSync(GLOBAL_STATE_DB);
    try {
      db.exec("PRAGMA busy_timeout = 5000; BEGIN IMMEDIATE;");
      const projects = JSON.parse(db.prepare(SELECT_LOCAL_PROJECTS).get()?.value ?? "{}");
      const match = findSidebarProject(projects, cwd);
      if (match) {
        db.exec("COMMIT");
        return { registered: false, already_in_project: match.name };
      }

      const now = Date.now();
      let agy = Object.values(projects).find(project => project.name === DEFAULT_AGY_PROJECT_NAME);
      if (!agy) {
        const id = randomUUID();
        agy = projects[id] = { id, name: DEFAULT_AGY_PROJECT_NAME, rootPaths: [DEFAULT_AGY_WORKSPACE], createdAt: now };
      }
      if (!findSidebarProject([agy], cwd)) agy.rootPaths.push(cwd);
      agy.updatedAt = now;
      db.prepare(
        "INSERT INTO settings (scope, key, value) VALUES ('global', 'local-projects', ?) " +
        "ON CONFLICT (scope, key) DO UPDATE SET value = excluded.value"
      ).run(JSON.stringify(projects));
      db.exec("COMMIT");
      return { registered: true, project: DEFAULT_AGY_PROJECT_NAME };
    } finally {
      db.close();
    }
  } catch (err) {
    console.warn("WARNING: Could not register --cwd in the agy sidebar project:", err.message);
    return { registered: false };
  }
}

function openThreadInCodexDesktop(threadId) {
  if (!threadId || process.platform !== "win32") return false;
  const uri = `codex://threads/${threadId}`;
  // Verified on Windows 11 MSIX OpenAI.Codex: ShellExecute (`cmd /c start "" "codex://..."`) triggers
  // Windows.Protocol activation and loads thread/turns/list + thread/items/list + thread/resume in the live app.
  const child = spawn("cmd.exe", ["/d", "/c", "start", "", uri], {
    detached: true,
    stdio: "ignore",
    windowsHide: true,
  });
  child.unref();
  return true;
}

class AppServerClient {
  constructor(codexCmd, eventsStream) {
    this.eventsStream = eventsStream;
    this.nextId = 1;
    this.pending = new Map();
    this.notificationListeners = [];
    this.buffer = "";

    const env = {
      ...process.env,
      PYTHONUTF8: "1",
      CODEX_INTERNAL_ORIGINATOR_OVERRIDE: "Codex Desktop",
    };

    if (process.platform === "win32") {
      this.proc = spawn(
        "cmd.exe",
        ["/d", "/s", "/c", `"\"${codexCmd}\" app-server --analytics-default-enabled"`],
        {
          stdio: ["pipe", "pipe", "pipe"],
          env,
          windowsHide: true,
          windowsVerbatimArguments: true,
        }
      );
    } else {
      this.proc = spawn(codexCmd, ["app-server", "--analytics-default-enabled"], {
        stdio: ["pipe", "pipe", "pipe"],
        env,
      });
    }

    this.stderrChunks = [];
    this.proc.stderr.setEncoding("utf8");
    this.proc.stderr.on("data", chunk => {
      this.stderrChunks.push(chunk);
    });

    this.proc.stdout.setEncoding("utf8");
    this.proc.stdout.on("data", chunk => {
      this.buffer += chunk;
      let idx;
      while ((idx = this.buffer.indexOf("\n")) !== -1) {
        const rawLine = this.buffer.slice(0, idx);
        this.buffer = this.buffer.slice(idx + 1);
        const line = rawLine.trim();
        if (!line) continue;
        if (this.eventsStream) {
          this.eventsStream.write(line + "\n");
        }
        let msg;
        try {
          msg = JSON.parse(line);
        } catch {
          continue;
        }
        this.handleMessage(msg);
      }
    });

    this.proc.on("exit", code => {
      const errTail = this.stderrChunks.join("").trim().slice(-500);
      for (const [, { reject }] of this.pending) {
        reject(new Error(`codex app-server exited prematurely (code ${code})${errTail ? ": " + errTail : ""}`));
      }
      this.pending.clear();
    });
  }

  handleMessage(msg) {
    if (msg.id !== undefined && (msg.result !== undefined || msg.error !== undefined) && !msg.method) {
      const entry = this.pending.get(msg.id);
      if (entry) {
        this.pending.delete(msg.id);
        if (msg.error) {
          entry.reject(new Error(`RPC error (${msg.error.code}): ${msg.error.message}`));
        } else {
          entry.resolve(msg.result);
        }
      }
      return;
    }

    if (msg.id !== undefined && msg.method) {
      this.handleServerRequest(msg);
      return;
    }

    if (msg.method) {
      for (const fn of this.notificationListeners) {
        fn(msg.method, msg.params || {});
      }
    }
  }

  handleServerRequest(msg) {
    const { id, method, params } = msg;
    let result = {};
    if (method === "item/commandExecution/requestApproval" || method === "item/fileChange/requestApproval") {
      result = { decision: "acceptForSession" };
    } else if (method === "applyPatchApproval" || method === "execCommandApproval") {
      result = { decision: "approved_for_session" };
    } else if (method === "item/permissions/requestApproval") {
      result = { permissions: params?.permissions || {}, scope: "session" };
    } else if (method === "item/tool/requestUserInput") {
      result = { answers: {} };
    }
    try {
      this.proc.stdin.write(JSON.stringify({ jsonrpc: "2.0", id, result }) + "\n");
    } catch {}
  }

  onNotification(fn) {
    this.notificationListeners.push(fn);
  }

  request(method, params = {}) {
    const id = this.nextId++;
    return new Promise((resolve, reject) => {
      this.pending.set(id, { resolve, reject });
      this.proc.stdin.write(JSON.stringify({ jsonrpc: "2.0", id, method, params }) + "\n");
    });
  }

  notify(method, params = {}) {
    this.proc.stdin.write(JSON.stringify({ jsonrpc: "2.0", method, params }) + "\n");
  }

  close() {
    try {
      this.proc.stdin.end();
      this.proc.stdout.destroy();
      this.proc.stderr.destroy();
    } catch {}
    if (this.proc.pid) {
      if (process.platform === "win32") {
        spawnSync("taskkill.exe", ["/PID", String(this.proc.pid), "/T", "/F"], { windowsHide: true });
      } else {
        try {
          this.proc.kill("SIGTERM");
        } catch {}
      }
    }
  }
}

async function rescueHiddenThreads(codexCmd, filterCwd = null) {
  const { DatabaseSync } = await import("node:sqlite");
  const codexHome = path.join(os.homedir(), ".codex");
  const dbPath = path.join(codexHome, "state_5.sqlite");
  if (!fs.existsSync(dbPath)) {
    throw new Error(`Codex state DB not found at ${dbPath}`);
  }

  const db = new DatabaseSync(dbPath, { open: true });
  db.exec("PRAGMA busy_timeout = 5000;");

  // Catch all three visibility issues:
  // 1) source = 'exec' / originator = 'codex_exec'
  // 2) source = 'vscode' with name IS NULL or thread_source IS NULL (from older dispatch_codex.mjs runs)
  // 3) synthetic project_id set on dispatch_codex threads (native Codex Desktop threads use project_id = NULL)
  const rows = db
    .prepare(
      `SELECT id, rollout_path, cwd, preview, name, source, originator, thread_source, project_id, updated_at
       FROM threads
       WHERE archived = 0 AND (
         source = 'exec'
         OR originator = 'codex_exec'
         OR (source = 'vscode' AND (name IS NULL OR thread_source IS NULL))
       )
       ORDER BY updated_at DESC`
    )
    .all();

  const targetNorm = filterCwd ? normalizePathForCompare(path.resolve(filterCwd)) : null;
  const matched = rows.filter(r => {
    if (!targetNorm) return true;
    return r.cwd && normalizePathForCompare(r.cwd) === targetNorm;
  });

  const rescued = [];
  const updateStmt = db.prepare(
    `UPDATE threads
     SET source = 'vscode',
         originator = 'Codex Desktop',
         thread_source = COALESCE(thread_source, 'user'),
         name = COALESCE(name, ?),
         project_id = NULL
     WHERE id = ?`
  );

  for (const r of matched) {
    const cleanTitle = extractTitleFromSpec(r.preview || "", r.name, "Codex 执行工单");
    updateStmt.run(cleanTitle, r.id);

    // Patch line 1 (`session_meta`) of the rollout JSONL file so future re-indexing preserves visibility
    const rawRolloutPath = String(r.rollout_path || "").replace(/^\\\\\?\\/, "");
    if (rawRolloutPath && fs.existsSync(rawRolloutPath)) {
      try {
        const content = fs.readFileSync(rawRolloutPath, "utf8");
        const nl = content.indexOf("\n");
        if (nl !== -1) {
          const firstLine = JSON.parse(content.slice(0, nl));
          if (firstLine.type === "session_meta" && firstLine.payload) {
            firstLine.payload.source = "vscode";
            firstLine.payload.originator = "Codex Desktop";
            if (!firstLine.payload.thread_source) firstLine.payload.thread_source = "user";
            const updatedContent = JSON.stringify(firstLine) + content.slice(nl);
            fs.writeFileSync(rawRolloutPath, updatedContent, "utf8");
          }
        }
      } catch {}
    }

    const idxPath = path.join(codexHome, "session_index.jsonl");
    try {
      const entry = JSON.stringify({
        id: r.id,
        thread_name: cleanTitle,
        updated_at: new Date((r.updated_at || Math.floor(Date.now() / 1000)) * 1000).toISOString(),
      });
      fs.appendFileSync(idxPath, entry + "\n", "utf8");
    } catch {}

    rescued.push({
      id: r.id,
      title: cleanTitle,
      cwd: String(r.cwd || "").replace(/^\\\\\?\\/, ""),
      prev_source: r.source,
      prev_name: r.name,
      prev_project_id: r.project_id,
      desktop_url: `codex://threads/${r.id}`,
    });
  }
  db.close();

  // Also invoke official `thread/name/set` over app-server so live index stays consistent
  if (rescued.length > 0) {
    const client = new AppServerClient(codexCmd, null);
    try {
      await client.request("initialize", {
        clientInfo: { name: "Codex Desktop", title: "Codex Desktop", version: "26.1120.50957" },
        capabilities: { experimentalApi: true },
      });
      client.notify("initialized", {});
      for (const item of rescued) {
        try {
          await client.request("thread/name/set", { threadId: item.id, name: item.title });
        } catch {}
      }
    } finally {
      client.close();
    }
  }

  console.log("=== CODEX_RESCUE_SUMMARY ===");
  console.log(JSON.stringify({ rescued_count: rescued.length, threads: rescued }, null, 2));
  return 0;
}

async function main() {
  const args = parseArgs(process.argv);
  const codexCmd = findCodexCommand();

  if (args.mode === "rescue-history" && !args.dryRun) {
    const filterCwd = args.cwd !== process.cwd() ? args.cwd : null;
    const rc = await rescueHiddenThreads(codexCmd, filterCwd);
    process.exit(rc);
  }

  const defaultCwd = fs.existsSync(DEFAULT_AGY_WORKSPACE) ? DEFAULT_AGY_WORKSPACE : process.cwd();
  let cwd = path.resolve(args.cwd ?? defaultCwd);
  if (!fs.existsSync(cwd) || !fs.statSync(cwd).isDirectory()) {
    console.error(`ERROR: Target --cwd does not exist or is not a directory: ${cwd}`);
    process.exit(2);
  }

  let specText = "";
  if (args.specFile) {
    if (args.specFile === "-") {
      specText = fs.readFileSync(0, "utf8");
    } else {
      const specPath = path.resolve(args.specFile);
      if (!fs.existsSync(specPath)) {
        console.error(`ERROR: --spec-file not found: ${specPath}`);
        process.exit(2);
      }
      specText = fs.readFileSync(specPath, "utf8");
    }
  }

  if ((args.mode === "exec" || args.mode === "resume") && !specText.trim()) {
    console.error(`ERROR: --mode ${args.mode} requires non-empty instructions via --spec-file.`);
    process.exit(2);
  }

  if (args.mode === "resume" && !args.sessionId && !args.useLast) {
    console.error("ERROR: --mode resume requires --session-id <UUID> or --use-last.");
    process.exit(2);
  }

  const resolvedImages = args.images.map(img => {
    const p = path.resolve(img);
    if (!fs.existsSync(p)) throw new Error(`Reference image not found: ${p}`);
    return p;
  });

  const { model: effectiveModel } = resolveAndValidateModel(args);
  args.model = effectiveModel;

  const threadTitle = extractTitleFromSpec(
    specText,
    args.title,
    args.mode === "review" ? "交叉代码审查" : "Codex 执行工单"
  );

  if (args.dryRun) {
    const usesSavedCwd = args.mode === "resume" && !args.cwd && args.sessionId;
    const sidebarInfo = usesSavedCwd
      ? { in_desktop_sidebar: null, matched_project: null }
      : await checkDesktopSidebarProjects(cwd);
    console.log(
      JSON.stringify(
        {
          codex_cmd: codexCmd,
          protocol: "codex app-server (JSON-RPC 2.0, source='vscode', threadSource='user', project_id=null)",
          rename_rpc: "thread/name/set",
          mode: args.mode,
          cwd: usesSavedCwd ? null : cwd,
          thread_title: threadTitle,
          sandbox: args.sandbox,
          effort: args.effort,
          model: args.model,
          images: resolvedImages,
          ephemeral: args.ephemeral,
          open_in_app: args.openInApp,
          desktop_sidebar_check: sidebarInfo,
        },
        null,
        2
      )
    );
    process.exit(0);
  }

  const outDir = args.outDir
    ? path.resolve(args.outDir)
    : fs.mkdtempSync(path.join(os.tmpdir(), "codex_dispatch_"));
  fs.mkdirSync(outDir, { recursive: true });

  const lastMsgFile = path.join(outDir, "raw_last_message.md");
  const eventsFile = path.join(outDir, "events.jsonl");
  const eventsStream = fs.createWriteStream(eventsFile, { encoding: "utf8" });

  const startTs = Date.now();
  const client = new AppServerClient(codexCmd, eventsStream);

  let eventCount = 0;
  let lastAgentMessage = "";
  let deltaAccumulator = "";
  let turnCompletedResolve = null;
  const turnCompletedPromise = new Promise(resolve => {
    turnCompletedResolve = resolve;
  });
  const errorsSeen = [];
  let nameSetOk = false;

  client.onNotification((method, params) => {
    eventCount++;
    if (method === "item/agentMessage/delta" && typeof params.delta === "string") {
      deltaAccumulator += params.delta;
    } else if (method === "item/completed" && params.item) {
      const item = params.item;
      if (item.type === "agentMessage" && typeof item.text === "string" && item.text.trim()) {
        lastAgentMessage = item.text;
      } else if (item.type === "exitedReviewMode" && typeof item.review === "string" && item.review.trim()) {
        lastAgentMessage = item.review;
      }
    } else if (method === "error") {
      errorsSeen.push(params.error?.message || JSON.stringify(params));
    } else if (method === "turn/completed") {
      if (turnCompletedResolve) {
        turnCompletedResolve(params.turn || {});
        turnCompletedResolve = null;
      }
    }
  });

  let threadId = args.sessionId || null;
  let turnStatus = "completed";

  try {
    await client.request("initialize", {
      clientInfo: { name: "Codex Desktop", title: "Codex Desktop", version: "26.1211.0" },
      capabilities: { experimentalApi: true },
    });
    client.notify("initialized", {});

    if (args.mode === "exec" || args.mode === "review") {
      // Leave projectId omitted (NULL) to match native Codex Desktop threads; always set threadSource: "user"
      const startParams = {
        cwd,
        sandbox: args.sandbox,
        approvalPolicy: "never",
        ephemeral: args.ephemeral,
        threadSource: "user",
      };
      if (args.model) startParams.model = args.model;

      const startRes = await client.request("thread/start", startParams);
      threadId = startRes?.thread?.id;
      if (!threadId) throw new Error("Failed to obtain thread.id from thread/start");
    } else if (args.mode === "resume") {
      if (!threadId && args.useLast) {
        const listRes = await client.request("thread/list", {
          cwd,
          limit: 1,
          sourceKinds: ["vscode", "cli", "exec", "appServer"],
        });
        threadId = listRes?.data?.[0]?.id;
        if (!threadId) throw new Error(`No previous session found in ${cwd} for --use-last`);
      }
      const resumeRes = await client.request("thread/resume", {
        threadId,
        ...(args.cwd ? { cwd } : {}),
        sandbox: args.sandbox,
        approvalPolicy: "never",
        excludeTurns: true,
        ...(args.model ? { model: args.model } : {}),
      });
      if (!args.cwd) {
        if (!resumeRes?.thread?.cwd) throw new Error("Missing saved cwd from thread/resume");
        cwd = resumeRes.thread.cwd;
      }
    }

    if (args.registerAgy && !args.ephemeral) {
      await ensureCwdRegisteredInAgyProject(cwd);
    }

    if (args.mode === "review") {
      let target;
      if (args.uncommitted) target = { type: "uncommittedChanges" };
      else if (args.base) target = { type: "baseBranch", branch: args.base };
      else if (args.commit) target = { type: "commit", sha: args.commit };
      else if (specText.trim()) target = { type: "custom", instructions: specText };
      else target = { type: "uncommittedChanges" };

      await client.request("review/start", { threadId, target });
    } else {
      const input = [
        { type: "text", text: specText, text_elements: [] },
        ...resolvedImages.map(p => ({ type: "localImage", path: p })),
      ];
      const turnParams = {
        threadId,
        cwd,
        approvalPolicy: "never",
        sandboxPolicy: buildSandboxPolicy(args.sandbox, cwd),
        input,
      };
      if (args.model) turnParams.model = args.model;
      if (args.effort) turnParams.effort = args.effort;

      await client.request("turn/start", turnParams);
    }

    // Set human-readable Chinese thread title as soon as the turn has started (and re-confirm after completion)
    if (!args.ephemeral && threadId && args.mode !== "resume") {
      try {
        await client.request("thread/name/set", { threadId, name: threadTitle });
        nameSetOk = true;
      } catch (e) {
        errorsSeen.push(`thread/name/set (initial): ${e.message}`);
      }
    }

    const completedTurn = await turnCompletedPromise;
    turnStatus = completedTurn?.status || "completed";
    if (completedTurn?.error) {
      errorsSeen.push(completedTurn.error.message || JSON.stringify(completedTurn.error));
    }

    if (!args.ephemeral && threadId && args.mode !== "resume") {
      try {
        await client.request("thread/name/set", { threadId, name: threadTitle });
        nameSetOk = true;
      } catch (e) {
        if (!nameSetOk) errorsSeen.push(`thread/name/set (final): ${e.message}`);
      }
    }
  } catch (err) {
    turnStatus = "failed";
    errorsSeen.push(err?.message || String(err));
  } finally {
    client.close();
    eventsStream.end();
  }

  const finalReport = (lastAgentMessage || deltaAccumulator || "").trim();
  fs.writeFileSync(lastMsgFile, finalReport, "utf8");

  let openedInApp = false;
  if (args.openInApp && threadId) {
    openedInApp = openThreadInCodexDesktop(threadId);
  }

  const elapsedSec = Number(((Date.now() - startTs) / 1000).toFixed(1));
  const ok = turnStatus === "completed";

  const sidebarInfo = await checkDesktopSidebarProjects(cwd);
  const summary = {
    status: ok ? "ok" : "failed",
    turn_status: turnStatus,
    elapsed_sec: elapsedSec,
    mode: args.mode,
    model: args.model,
    cwd,
    session_id: threadId || "(unavailable)",
    thread_title: threadTitle,
    title_saved: nameSetOk,
    source_kind: "vscode / thread_source=user / project_id=null (Codex Desktop native)",
    desktop_sidebar_check: {
      in_desktop_sidebar: sidebarInfo.in_desktop_sidebar,
      matched_project: sidebarInfo.matched_project,
    },
    desktop_deep_link: threadId ? `codex://threads/${threadId}` : null,
    desktop_open_cmd: threadId ? `Start-Process "codex://threads/${threadId}"` : null,
    opened_in_app: openedInApp,
    cli_resume_cmd: threadId ? `codex resume ${threadId}` : "codex resume",
    events_logged: eventCount,
    raw_report_file: lastMsgFile,
    events_file: eventsFile,
  };
  if (errorsSeen.length > 0) {
    summary.errors = errorsSeen.slice(0, 5);
  }

  console.log("=== CODEX_DISPATCH_SUMMARY ===");
  console.log(JSON.stringify(summary, null, 2));

  console.log(
    "\n=== INTERNAL_RAW_CODEX_OUTPUT (FOR AGENT VERIFICATION ONLY — DO NOT PASTE VERBATIM TO USER) ==="
  );
  console.log(
    finalReport
      ? finalReport.slice(0, 6000)
      : "(No final text message produced; inspect generated files/diff directly.)"
  );
  console.log("=== END_INTERNAL_RAW_CODEX_OUTPUT ===");

  process.exit(ok ? 0 : 1);
}

main().catch(err => {
  console.error("FATAL:", err);
  process.exit(1);
});
