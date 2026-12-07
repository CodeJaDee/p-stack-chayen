#!/usr/bin/env node
// Check a repository's .chayen/ project knowledge files, read-only.
//
//   node check-knowledge.mjs [repo-root]
//
// Structure: every file has a known schema and the header fields its kind needs, and stays within its line budget.
// Freshness: every evidence blob and tree still matches git, so a reader knows which files hold leads, not facts.
// Exit 0 when the files are well formed and fresh, 1 when any file is malformed, 2 when they are well formed but some are stale or unconfirmed.
// It runs only git hash-object (without -w), rev-parse, cat-file and status, so it writes nothing.

import { execFileSync } from "node:child_process";
import { existsSync, readdirSync, readFileSync } from "node:fs";
import { join, resolve } from "node:path";

const SCHEMA = "project-knowledge/1";
// kind -> line budget (null: no budget) and whether the file is generated
const KINDS = {
  profile: { budget: 150, generated: true },
  unit: { budget: 150, generated: true },
  conventions: { budget: 200, generated: true },
  "init-report": { budget: 120, generated: true },
  rules: { budget: null, generated: false },
};

const root = resolve(process.argv[2] ?? ".");
const dir = join(root, ".chayen");
if (!existsSync(dir)) {
  console.log(`No .chayen/ folder in ${root}.`);
  process.exit(1);
}

const git = (...args) => {
  try {
    return execFileSync("git", args, { cwd: root, encoding: "utf8", stdio: ["ignore", "pipe", "ignore"] }).trim();
  } catch {
    return null;
  }
};
const hasGit = git("rev-parse", "--is-inside-work-tree") === "true";

// Reads the subset of YAML the templates write: scalar `key: value` lines and an `evidence` list of `path` with `blob` or `tree`.
function header(text) {
  const lines = text.replace(/\r\n/g, "\n").split("\n");
  if (lines[0] !== "---") return null;
  const end = lines.indexOf("---", 1);
  if (end < 0) return null;
  const fields = { evidence: [] };
  const unquote = (v) => v.trim().replace(/^(["'])(.*)\1$/, "$2");
  for (const line of lines.slice(1, end)) {
    let m;
    if ((m = line.match(/^\s+-\s+path:\s*(.+)$/))) fields.evidence.push({ path: unquote(m[1]) });
    else if ((m = line.match(/^\s+(blob|tree):\s*(.+)$/)) && fields.evidence.length) fields.evidence.at(-1)[m[1]] = unquote(m[2]);
    else if ((m = line.match(/^([a-z_]+):\s*(.*)$/))) {
      if (m[1] !== "evidence") fields[m[1]] = unquote(m[2]);
    }
  }
  return fields;
}

const files = readdirSync(dir).filter((n) => n.endsWith(".md")).map((n) => `.chayen/${n}`);
if (existsSync(join(dir, "units"))) {
  files.push(...readdirSync(join(dir, "units")).filter((n) => n.endsWith(".md")).map((n) => `.chayen/units/${n}`));
}

const problems = [];
const stale = [];
for (const name of ["profile.md", "rules.md", "conventions.md"]) {
  if (!existsSync(join(dir, name))) problems.push(`.chayen/${name}: missing`);
}

for (const path of files) {
  const text = readFileSync(join(root, path), "utf8");
  const fields = header(text);
  if (!fields) {
    problems.push(`${path}: no header between --- lines`);
    continue;
  }
  if (fields.schema !== SCHEMA) {
    problems.push(`${path}: schema is ${fields.schema ?? "missing"}, expected ${SCHEMA}; stop and ask before changing it`);
    continue;
  }
  const kind = KINDS[fields.file];
  if (!kind) {
    problems.push(`${path}: unknown file kind ${fields.file ?? "(missing)"}`);
    continue;
  }
  const expected = path.startsWith(".chayen/units/") ? "unit" : path.slice(".chayen/".length, -".md".length);
  if (fields.file !== expected) problems.push(`${path}: file is ${fields.file}, expected ${expected}`);
  if (fields.file === "unit" && !fields.unit) problems.push(`${path}: unit name missing`);

  const lines = text.replace(/\r\n/g, "\n").replace(/\n$/, "").split("\n").length;
  if (kind.budget && lines > kind.budget) problems.push(`${path}: ${lines} lines, budget ${kind.budget}`);
  if (!kind.generated) continue;

  for (const key of ["generated_commit", "generated_date"]) {
    if (!fields[key]) problems.push(`${path}: ${key} missing`);
    else if (fields[key].startsWith("<")) problems.push(`${path}: ${key} is still a template prompt`);
  }
  if (fields.evidence.length === 0) problems.push(`${path}: evidence list empty`);

  // Freshness. init-report.md is a record of one run, so it is never stale.
  if (fields.file === "init-report") continue;
  const reasons = [];
  const commit = fields.generated_commit;
  if (!hasGit) reasons.push("no git repository, so freshness cannot be checked");
  else if (!commit || commit === "none") reasons.push("generated_commit is none");
  else if (git("cat-file", "-e", `${commit}^{commit}`) === null) reasons.push(`generated_commit ${commit.slice(0, 12)} is not in local history`);
  if (hasGit) {
    for (const ev of fields.evidence) {
      if (ev.path.startsWith("<")) {
        problems.push(`${path}: evidence path is still a template prompt`);
        continue;
      }
      if ("tree" in ev) {
        const now = git("rev-parse", `HEAD:${ev.path.replace(/\/$/, "")}`);
        if (ev.tree === "none") reasons.push(`${ev.path}: tree recorded as none`);
        else if (now !== ev.tree) reasons.push(`${ev.path}: ${now ? "folder changed" : "folder gone"}`);
        else if (git("status", "--porcelain", "--", ev.path)) reasons.push(`${ev.path}: uncommitted changes`);
      } else {
        const now = existsSync(join(root, ev.path)) ? git("hash-object", "--", ev.path) : null;
        if (!ev.blob || ev.blob === "none") reasons.push(`${ev.path}: blob recorded as none`);
        else if (now !== ev.blob) reasons.push(`${ev.path}: ${now ? "changed" : "gone"}`);
      }
    }
  }
  if (reasons.length) stale.push({ path, reasons });
}

for (const p of problems) console.log(`MALFORMED ${p}`);
for (const { path, reasons } of stale) {
  console.log(`STALE ${path}: treat its facts as leads and confirm them in the source`);
  for (const r of reasons) console.log(`  - ${r}`);
}
if (!problems.length && !stale.length) console.log(`OK ${files.length} files in .chayen/ are well formed and match their evidence.`);
process.exit(problems.length ? 1 : stale.length ? 2 : 0);
