import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";

const SKILL_ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const LOCAL_CONFIG_PATH = path.join(SKILL_ROOT, "codex-skill.local.json");

export function readLocalConfig() {
  try {
    if (!fs.existsSync(LOCAL_CONFIG_PATH)) return {};
    const parsed = JSON.parse(fs.readFileSync(LOCAL_CONFIG_PATH, "utf8"));
    return parsed && typeof parsed === "object" ? parsed : {};
  } catch {
    return {};
  }
}

function expandHome(rawPath) {
  const s = String(rawPath || "").trim();
  if (!s) return "";
  if (s === "~") return os.homedir();
  if (s.startsWith("~/") || s.startsWith("~\\")) {
    return path.join(os.homedir(), s.slice(2));
  }
  return s;
}

export function resolveAgyWorkspace() {
  const envWs = expandHome(process.env.AGY_WORKSPACE);
  if (envWs) return path.resolve(envWs);

  const cfg = readLocalConfig();
  if (typeof cfg.workspace === "string" && cfg.workspace.trim()) {
    return path.resolve(expandHome(cfg.workspace));
  }

  return path.join(os.homedir(), "agy");
}

export function resolveAgyProjectName(workspaceDir = resolveAgyWorkspace()) {
  const cfg = readLocalConfig();
  if (typeof cfg.projectName === "string" && cfg.projectName.trim()) {
    return cfg.projectName.trim();
  }
  return path.basename(workspaceDir) || "agy";
}

export { SKILL_ROOT, LOCAL_CONFIG_PATH };
