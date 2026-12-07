#!/usr/bin/env node
// Builds every vendor-specific file from the portable sources, so one repo installs in
// Claude Code, Codex, GitHub Copilot, and Antigravity.
//
// Sources:   plugin.json (Agent Plugins 1.0), skills/<name>/SKILL.md, agents/<name>.md
// Generated: .claude-plugin/plugin.json, .claude-plugin/marketplace.json,
//            .antigravity-plugin/plugin.json, com.github.copilot/agents/<name>.agent.md,
//            docs/response-style/chayen-response-style.instructions.md
//
// node scripts/build.mjs           write the generated files
// node scripts/build.mjs --check   fail if a generated file is missing or out of date

import { existsSync, mkdirSync, readdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { dirname, join, relative } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const COMMAND = "node scripts/build.mjs";

// Agent Skills spec fields, plus disable-model-invocation, which Claude Code and Antigravity
// honor. Codex and Copilot do not document it, so the smoke test checks they still load the skill.
const SKILL_KEYS = new Set(["name", "description", "license", "compatibility", "metadata", "allowed-tools", "disable-model-invocation"]);
// model and tools take different values in each harness, so agents carry neither.
const AGENT_KEYS = new Set(["name", "description"]);
const NAME = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const COPILOT_AGENTS = "com.github.copilot/agents";
// Opt-in response style policy. The Copilot copy adds applyTo frontmatter to the canonical text.
const RESPONSE_STYLE = "docs/response-style/chayen-response-style";

const problems = [];
const read = (path) => readFileSync(join(ROOT, path), "utf8").replace(/\r\n/g, "\n");

function frontmatter(path) {
  const block = read(path).match(/^---\n([\s\S]*?)\n---\n/)?.[1];
  if (block === undefined) {
    problems.push(`${path} has no frontmatter`);
    return new Map();
  }
  const fields = new Map();
  for (const line of block.split("\n")) {
    const match = line.match(/^([A-Za-z][\w-]*):\s*(.*)$/);
    if (match) fields.set(match[1], match[2].trim().replace(/^(["'])(.*)\1$/, "$2"));
  }
  return fields;
}

function checkFields(path, fields, allowed, expectedName) {
  for (const key of fields.keys()) if (!allowed.has(key)) problems.push(`${path} uses ${key}, which not every harness accepts`);
  const name = fields.get("name");
  if (name !== expectedName) problems.push(`${path} has name ${JSON.stringify(name ?? "")}, expected ${expectedName}`);
  if (!NAME.test(expectedName) || expectedName.length > 64) problems.push(`${path}: ${expectedName} must be lowercase words joined by single hyphens, at most 64 characters`);
  const description = fields.get("description") ?? "";
  if (description.length < 1 || description.length > 1024) problems.push(`${path} needs a description of 1-1024 characters`);
}

const plugin = JSON.parse(read("plugin.json"));
if (!NAME.test(plugin.name)) problems.push(`plugin.json name ${plugin.name} must be lowercase words joined by single hyphens`);
if (/^(claude|anthropic|anthropics|cc-plugin)-/.test(plugin.name)) problems.push(`plugin.json name ${plugin.name} uses a prefix Claude Code rejects`);

const skills = readdirSync(join(ROOT, "skills"), { withFileTypes: true }).filter((entry) => entry.isDirectory()).map((entry) => entry.name);
for (const skill of skills) {
  const path = `skills/${skill}/SKILL.md`;
  if (!existsSync(join(ROOT, path))) problems.push(`skills/${skill} has no SKILL.md`);
  else checkFields(path, frontmatter(path), SKILL_KEYS, skill);
}

// Routing cases may name only skills a model can pick on its own.
const TRIGGER_CASES = "tests/routing/trigger-cases.json";
if (existsSync(join(ROOT, TRIGGER_CASES))) {
  const routable = new Set(skills.filter((skill) => existsSync(join(ROOT, `skills/${skill}/SKILL.md`)) && frontmatter(`skills/${skill}/SKILL.md`).get("disable-model-invocation") !== "true"));
  for (const c of JSON.parse(read(TRIGGER_CASES)).cases) {
    for (const name of [...(c.expect.any_of ?? []), ...(c.expect.none_or ?? []), ...(c.forbid ?? [])]) {
      if (!routable.has(name)) problems.push(`${TRIGGER_CASES} case ${c.id} names ${name}, which is not a model-invocable skill`);
    }
  }
}

const agents = existsSync(join(ROOT, "agents")) ? readdirSync(join(ROOT, "agents")).filter((name) => name.endsWith(".md")).map((name) => name.slice(0, -3)) : [];
for (const agent of agents) checkFields(`agents/${agent}.md`, frontmatter(`agents/${agent}.md`), AGENT_KEYS, agent);

// Every relative Markdown link must resolve, because each harness installs only this folder.
function markdownFiles(dir) {
  if (!existsSync(join(ROOT, dir))) return [];
  return readdirSync(join(ROOT, dir), { withFileTypes: true }).flatMap((entry) => {
    const path = `${dir}/${entry.name}`;
    if (entry.isDirectory()) return entry.name === "node_modules" ? [] : markdownFiles(path);
    return entry.name.endsWith(".md") ? [path] : [];
  });
}
for (const path of ["README.md", ...markdownFiles("skills"), ...markdownFiles("agents"), ...markdownFiles("docs")]) {
  for (const [, href] of read(path).matchAll(/\]\(([^)\s]+)\)/g)) {
    const target = href.replace(/[#?].*/, "");
    if (!target || /^[a-z][a-z0-9+.-]*:/i.test(target)) continue;
    if (!existsSync(join(ROOT, dirname(path), target))) problems.push(`${path} links to ${href}, which does not exist`);
  }
}

for (const problem of problems) console.log(`FAIL ${problem}`);
if (problems.length > 0) process.exit(1);

const json = (value) => `${JSON.stringify(value, null, 2)}\n`;
const metadata = Object.fromEntries(
  ["name", "version", "description", "author", "homepage", "repository", "license", "keywords"].filter((key) => key in plugin).map((key) => [key, plugin[key]]),
);

const generated = new Map([
  [".claude-plugin/plugin.json", json(metadata)],
  [
    ".claude-plugin/marketplace.json",
    json({
      name: plugin.name,
      owner: { name: plugin.author.name },
      metadata: { description: plugin.description },
      plugins: [{ name: plugin.name, source: "./", description: plugin.description, version: plugin.version }],
    }),
  ],
  [".antigravity-plugin/plugin.json", json({ $schema: "https://antigravity.google/schemas/v1/plugin.json", ...metadata })],
  ...agents.map((agent) => [`${COPILOT_AGENTS}/${agent}.agent.md`, read(`agents/${agent}.md`)]),
  [`${RESPONSE_STYLE}.instructions.md`, `---\napplyTo: "**"\n---\n${read(`${RESPONSE_STYLE}.md`)}`],
]);

const stale = existsSync(join(ROOT, COPILOT_AGENTS))
  ? readdirSync(join(ROOT, COPILOT_AGENTS)).map((name) => `${COPILOT_AGENTS}/${name}`).filter((path) => !generated.has(path))
  : [];

if (process.argv.includes("--check")) {
  const drifted = [...generated].filter(([path, text]) => !existsSync(join(ROOT, path)) || read(path) !== text).map(([path]) => path);
  for (const path of [...drifted, ...stale]) console.log(`OUT OF DATE ${path}`);
  if (drifted.length + stale.length > 0) {
    console.log(`Generated files are out of date. Run \`${COMMAND}\` and commit the result.`);
    process.exit(1);
  }
  console.log("Generated files are up to date.");
} else {
  for (const path of stale) rmSync(join(ROOT, path));
  for (const [path, text] of generated) {
    mkdirSync(dirname(join(ROOT, path)), { recursive: true });
    writeFileSync(join(ROOT, path), text);
  }
  console.log(`${skills.length} skills, ${agents.length} agents, ${generated.size} generated files`);
  for (const path of generated.keys()) console.log(`  ${relative(ROOT, join(ROOT, path)).replace(/\\/g, "/")}`);
}
