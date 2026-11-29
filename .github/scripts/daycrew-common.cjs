const { execFileSync } = require("node:child_process");
const { createHash } = require("node:crypto");
const fs = require("node:fs");
const path = require("node:path");

function git(cwd, args, { env = {}, input, timeout = 120_000 } = {}) {
  return execFileSync("git", ["-c", "core.longpaths=true", ...args], {
    cwd,
    env: { ...process.env, GIT_TERMINAL_PROMPT: "0", ...env },
    encoding: "utf8",
    input,
    maxBuffer: 8 * 1024 * 1024,
    stdio: [input === undefined ? "ignore" : "pipe", "pipe", "pipe"],
    timeout,
  }).trim();
}

function gh(cwd, args, { timeout = 120_000 } = {}) {
  return execFileSync("gh", args, {
    cwd,
    encoding: "utf8",
    maxBuffer: 8 * 1024 * 1024,
    timeout,
  }).trim();
}

function isPrivateFile(file) {
  const normalized = file.replace(/\\/g, "/");
  const name = path.posix.basename(normalized);
  return (
    normalized.split("/").some((part) => part === ".daycrew-dev" || part === ".t3") ||
    (name !== ".env.example" && /^\.env(?:\.|$)/.test(name))
  );
}

function sha256File(file) {
  const hash = createHash("sha256");
  const fd = fs.openSync(file, "r");
  const buffer = Buffer.allocUnsafe(1024 * 1024);
  try {
    let bytesRead = 0;
    while ((bytesRead = fs.readSync(fd, buffer, 0, buffer.length, null)) > 0) {
      hash.update(buffer.subarray(0, bytesRead));
    }
  } finally {
    fs.closeSync(fd);
  }
  return hash.digest("hex");
}

module.exports = { git, gh, isPrivateFile, sha256File };
