const { createHash } = require("node:crypto");
const fs = require("node:fs");
const path = require("node:path");
const { git, isPrivateFile } = require("./daycrew-common.cjs");

function directory(cwd) {
  return path.join(
    git(cwd, ["rev-parse", "--path-format=absolute", "--git-common-dir"], { timeout: 60_000 }),
    "daycrew-backups",
  );
}

function readJsonSafe(file) {
  try {
    return JSON.parse(fs.readFileSync(file, "utf8"));
  } catch {
    return null;
  }
}

function backupStatuses(cwd) {
  const dir = directory(cwd);
  if (!fs.existsSync(dir)) return [];
  return fs
    .readdirSync(dir)
    .filter((name) => name.endsWith(".json"))
    .map((name) => readJsonSafe(path.join(dir, name)))
    .filter(Boolean);
}

function backup(cwd, { threadId, title = "Daycrew changes", runId } = {}) {
  if (!threadId) throw new Error("A chat ID is required for an automatic backup.");
  if (git(cwd, ["diff", "--name-only", "--diff-filter=U"], { timeout: 60_000 }))
    throw new Error("Resolve merge conflicts before backing up source. Your edits are preserved.");
  const dir = directory(cwd);
  fs.mkdirSync(dir, { recursive: true });
  const key = createHash("sha256").update(threadId).digest("hex").slice(0, 12);
  const statusPath = path.join(dir, `${key}.json`);
  const previous = fs.existsSync(statusPath) ? readJsonSafe(statusPath) : null;
  const area =
    /\b(ui|backend|windows|macos|mobile|docs|tooling)\b/i.exec(title)?.[1].toLowerCase() ||
    "feature";
  const slug =
    title
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-|-$/g, "")
      .slice(0, 36)
      .replace(/-$/, "") || "changes";
  const branch = previous?.branch || `codex/backup-${area}-${slug}-${key.slice(0, 6)}`;
  const ref = `refs/heads/${branch}`;
  const head = git(cwd, ["rev-parse", "HEAD"], { timeout: 60_000 });
  const indexDir = fs.mkdtempSync(path.join(dir, "index-"));
  const indexPath = path.join(indexDir, "index");
  const env = { GIT_INDEX_FILE: indexPath };
  let tree;
  try {
    git(cwd, ["read-tree", "HEAD"], { env, timeout: 60_000 });
    git(cwd, ["add", "--all", "--", "."], { env, timeout: 60_000 });
    // The private index starts at HEAD, never at the user's partially staged edits.
    const files = git(cwd, ["ls-files", "-z"], { env, timeout: 60_000 })
      .split("\0")
      .filter(Boolean);
    const privateFiles = files.filter(isPrivateFile);
    if (privateFiles.length > 0) {
      git(cwd, ["update-index", "--force-remove", "-z", "--stdin"], {
        env,
        input: `${privateFiles.join("\0")}\0`,
        timeout: 60_000,
      });
    }
    tree = git(cwd, ["write-tree"], { env, timeout: 60_000 });
  } finally {
    try {
      fs.rmSync(indexDir, { recursive: true, force: true });
    } catch {
      // Never mask the primary backup error with a transient temp cleanup failure.
    }
  }
  let parent;
  try {
    parent = git(cwd, ["rev-parse", "--verify", ref], { timeout: 60_000 });
  } catch {
    parent = null;
  }
  let aheadOfOriginMain = true;
  try {
    aheadOfOriginMain =
      git(cwd, ["rev-list", "--count", "origin/main..HEAD"], { timeout: 60_000 }) !== "0";
  } catch {
    aheadOfOriginMain = true;
  }
  if (
    !parent &&
    tree === git(cwd, ["rev-parse", "HEAD^{tree}"], { timeout: 60_000 }) &&
    !aheadOfOriginMain
  )
    return { noChanges: true };
  const sameTree =
    parent && tree === git(cwd, ["rev-parse", `${parent}^{tree}`], { timeout: 60_000 });
  const commit = sameTree
    ? parent
    : git(
        cwd,
        [
          "commit-tree",
          tree,
          "-p",
          head,
          ...(parent && parent !== head ? ["-p", parent] : []),
          "-m",
          `chore(backup): ${title.replace(/[\r\n]/g, " ").slice(0, 120)}\n\nDaycrew chat: ${threadId}\nRun: ${runId || "manual"}`,
        ],
        { timeout: 60_000 },
      );
  if (!sameTree)
    git(cwd, ["update-ref", ref, commit, parent || "0".repeat(40)], { timeout: 60_000 });
  const state = {
    threadId,
    title,
    branch,
    commit,
    pending: true,
    savedAt: new Date().toISOString(),
  };
  const writeStatus = () => {
    const temp = `${statusPath}.${process.pid}.tmp`;
    fs.writeFileSync(temp, `${JSON.stringify(state, null, 2)}\n`);
    fs.renameSync(temp, statusPath);
  };
  writeStatus();
  // A failed upload leaves both a durable Git ref and a pending record for the next attempt.
  git(cwd, ["push", "origin", `${commit}:${ref}`], { timeout: 60_000 });
  state.pending = false;
  writeStatus();
  return state;
}

module.exports = { backup, backupStatuses };
