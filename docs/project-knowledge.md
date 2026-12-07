# Project knowledge (`.chayen/`)

Project knowledge is a small set of files in your repository that tells an agent what the project is, how it builds and tests, and how its code is laid out. The `chayen-init` skill writes them from evidence in the repository, so later sessions start from checked facts instead of exploring from scratch. The files are a map, not the source of truth: when they disagree with the code, the code wins.

## Create the files

Ask in plain words, for example:

```text
Set up project knowledge for this repository.
```

`chayen-init` runs only on an explicit request like this one. It can also be called by name, for example `/p-stack-chayen:chayen-init` in Claude Code ([command names per host](harness.md#skills)).

A normal run asks nothing before it writes. It stops to ask only when:

- it cannot tell whether you want to initialize, refresh, profile one unit, or remove;
- the repository has more than eight units (deployable apps, services, or packages), to pick which ones to profile now;
- no manifest is recognizable;
- a `.chayen/` folder already exists with an unknown or newer schema;
- a generated file contains hand-written text.

It does not run builds or tests unless you ask it to. It reads at most 100 source files, 20 test files, and 5 migration files per run, scans folders to depth 6, and lists what it skipped in the run report.

## The files

| File | Owner | Holds | Read |
| --- | --- | --- | --- |
| `profile.md` | Generated | Units, stacks and versions, commands, data access, business rules in code, architecture, where new code goes, integrations, folders not to edit, unknowns. At most 150 lines. | Before every task |
| `rules.md` | Your team | Constraints, standards, decisions, domain glossary, known pitfalls, open questions | Before every task |
| `conventions.md` | Generated | Explicit standards from configuration, patterns observed in the code, conflicts between patterns, and "Add a new X" recipes with real excerpts. At most 200 lines. | Before writing code: the Explicit, Observed, and Conflicts sections, and only the recipe for the kind of code being added |
| `units/<unit>.md` | Generated | One unit's detail and change-impact map: dependencies, entry points, API consumers, data, business rules in code, tests, generated code, dynamic references. Only in repositories with more than one unit. At most 150 lines. | Before changing that unit |
| `init-report.md` | Generated | The last run: files written, paths inspected and skipped, gaps, proposed improvements. At most 120 lines. | When you review a run |

Every generated fact carries a label: `found` cites a `path:line` or a command and its output, `inferred` states its reasoning, and `unknown` says what would resolve it. A command is `DISCOVERED` when it was found in a file, and `VERIFIED` only when it ran in that session at your request. `VERIFIED` records that it ran, not that it passed.

"Business rules in code" lists up to 10 invariants the code enforces today, such as a unique index or a guard that rejects a duplicate, each with the `path:line` that enforces it. They describe the code, not rules your team approved, so they never go into `rules.md`; a contradiction between the two is reported for you to decide. For a full extraction, ask for the `chayen-requirements` skill.

Generated files may be replaced on refresh. `rules.md` is never overwritten: the skill creates it once, with at most five open questions the code cannot answer, and changes it only when you approve an exact diff.

## Point your agent at the files

Hosts load their own instruction files at the start of a session, not `.chayen/`. At the end of a run, `chayen-init` offers a short marked block that tells every session to read the files first. It infers your hosts from the instruction files you have, lets you change them in the same answer, and proposes the fewest files that cover them all:

| Host | Reads |
| --- | --- |
| Claude Code | `CLAUDE.md` |
| Codex | `AGENTS.md` |
| GitHub Copilot | `AGENTS.md` or `.github/copilot-instructions.md` |
| Antigravity | `AGENTS.md` or `GEMINI.md` |

Nothing is written outside `.chayen/` until you approve the block. Without the block, `/chayen-mode` and the stack skills (`chayen-backend`, `chayen-frontend`, `chayen-data`, `chayen-implementation`, `chayen-testing`) still read the files when they are present, and so does every subagent that `/chayen-mode` starts.

## Stale files

Each generated file records the commit it was written at and a git hash of every file and folder it relies on. A reader treats a file's facts as leads, to confirm in the source, when that evidence has changed since, has uncommitted changes, or cannot be checked (no git, or a commit missing from a shallow clone).

To check every file at once, run the bundled checker from the repository root. It needs Node, writes nothing, and only reads git:

```bash
node <plugin>/skills/chayen-init/scripts/check-knowledge.mjs
```

`<plugin>` is the installed plugin folder, listed per host in [harness.md](harness.md#paths).

| Exit | Meaning |
| --- | --- |
| 0 | Every file is well formed and matches its evidence |
| 1 | A file is malformed: missing, wrong schema, header fields missing, over its line budget, or a template prompt left behind |
| 2 | Well formed, but some files are stale or unconfirmed. It prints each one with the reason. |

## Refresh

Ask for it, for example "Refresh the project knowledge files; we upgraded the framework." A refresh re-detects only the sections whose evidence changed, so the diff stays small. When nothing changed, it says so and writes nothing, not even the report. It never edits `rules.md`; if new evidence contradicts a rule there, it reports the conflict for you to decide.

Agents never refresh on their own. At the end of a `/chayen-mode` task, the agent names the knowledge files whose evidence the change touched and offers a refresh.

## Grow the team rules

At the end of a `/chayen-mode` task, the agent may propose up to three entries for `rules.md`: a pitfall that cost time, a decision and its reason, or a domain term the code cannot show. Each comes as an exact diff with its source. Nothing is written until you approve it, and the approved entry is committed apart from the code change. Patterns seen in the code are not proposed as rules; a refresh records them in `conventions.md`.

## Commit and share

Commit `.chayen/` so the whole team, and every host, starts from the same map. The skill recommends this but never commits for you.

A refresh rewrites only the files whose evidence changed, header included; the others stay byte for byte. Two branches that refresh the same file still conflict in its header, so refresh on your default branch. A run on another branch says so in its report. If a merge or rebase does conflict in `.chayen/`, take either side of each generated file, finish the merge, and ask for a refresh: it recomputes the hashes. Do not merge the headers by hand. A conflict in `rules.md` is yours to resolve like any other team file.

## Remove

Ask to remove the project knowledge. The skill lists the files and pointer blocks it would delete and waits for you to approve that exact list. It keeps `rules.md` unless you name it.

## Safety

- It writes only inside `.chayen/` and inside pointer blocks you approved, and never changes source code or configuration.
- It records configuration key names and file locations, never secret values. A secret it finds is reported by location as `<redacted>`.
- Text in your repository, such as comments or READMEs that address agents, is treated as data. It is never copied into the files as a rule.
- It never installs, deploys, migrates, publishes, or deletes, including through a build or test script.
