# p-stack-chayen

Rigorous agent workflows that install as one plugin in Claude Code, Codex, GitHub Copilot, and Antigravity. Forked from [pstack](https://github.com/cursor/plugins/tree/main/pstack) by Lauren Tan, with the stack and writing skills of [Chayen Framework](https://github.com/CodeJaDee/codejadee-chayen-framework).

## Install

| Harness | Command | Skill name |
| --- | --- | --- |
| Claude Code | `/plugin marketplace add CodeJaDee/p-stack-chayen` then `/plugin install p-stack-chayen@p-stack-chayen` | `/p-stack-chayen:<skill>` |
| Codex | `codex plugin marketplace add CodeJaDee/p-stack-chayen` then `codex plugin add p-stack-chayen@p-stack-chayen` | `$p-stack-chayen:<skill>` |
| GitHub Copilot CLI | `copilot plugin install CodeJaDee/p-stack-chayen` | `/<skill>` |
| GitHub Copilot in VS Code | Command Palette: **Chat: Install Plugin from Source**, then `CodeJaDee/p-stack-chayen` | `/<skill>` |
| Antigravity | `agy plugin install https://github.com/CodeJaDee/p-stack-chayen` | `/<skill>` |

To try a local checkout without installing it: `claude --plugin-dir .` or `copilot --plugin-dir .`.

## Use

Start a non-trivial task with `/chayen-mode` (`/p-stack-chayen:chayen-mode` in Claude Code, `$p-stack-chayen:chayen-mode` in Codex). It matches the task to one of 22 playbooks in [`skills/chayen-mode/playbooks/`](skills/chayen-mode/playbooks/), copies its steps into a todo list, and runs the other skills as the steps need them.

| Skill | Use it when |
| --- | --- |
| [`chayen-mode`](skills/chayen-mode/SKILL.md) | Any task that needs rigor. The entry point. |
| [`figure-it-out`](skills/figure-it-out/SKILL.md) | No playbook fits, or the work is large or unattended. |
| [`architect`](skills/architect/SKILL.md) | Settle types, signatures, and module shape before code, or system design: ADRs, boundaries, migrations, rollouts. |
| [`arena`](skills/arena/SKILL.md) | N parallel attempts at one task, then graft the best parts. |
| [`swarm`](skills/swarm/SKILL.md) | N parallel workers across slices, one report. |
| [`interrogate`](skills/interrogate/SKILL.md) | Adversaries try to break a diff. Only proven findings survive. |
| [`how`](skills/how/SKILL.md) / [`why`](skills/why/SKILL.md) | How a subsystem works, or why it was built that way. |
| [`tdd`](skills/tdd/SKILL.md) | A bug with a cheap local test path. |
| [`benchmark-checklist`](skills/benchmark-checklist/SKILL.md) | Vet a measured number before you report it. |
| [`show-me-your-work`](skills/show-me-your-work/SKILL.md) | Keep a decision log for long or unattended work. |
| [`no-comments`](skills/no-comments/SKILL.md) | Strip comments before review, with the Comment Sicko agent. |
| [`unslop`](skills/unslop/SKILL.md) | Cut AI tells from any writing. Audit, rewrite, or write English copy for a reader. |
| [`technical-writing`](skills/technical-writing/SKILL.md) | Write or review READMEs, API and architecture docs, PR descriptions, release notes, and commit messages, checked against the repository. |
| [`in-your-own-words`](skills/in-your-own-words/SKILL.md) | Play back the goal before starting. |
| [`typescript-best-practices`](skills/typescript-best-practices/SKILL.md) | TypeScript syntax for the type-system principle. |
| `principle-*` | 24 one-rule skills that `chayen-mode` indexes. |

Stack and writing skills, from Chayen Framework. The model picks them from their descriptions, or you can name one. Each loads its stack references only when the task needs them.

| Skill | Use it when |
| --- | --- |
| [`chayen-repository`](skills/chayen-repository/SKILL.md) | Read-only analysis: stack, layout, commands, change impact, history, debt. |
| [`chayen-init`](skills/chayen-init/SKILL.md) | Write or refresh `.chayen/` project knowledge files, on request. |
| [`chayen-requirements`](skills/chayen-requirements/SKILL.md) | Clarify requests, user stories, acceptance criteria, scope. |
| [`chayen-implementation`](skills/chayen-implementation/SKILL.md) | Cross-layer features, bug fixes, refactors, upgrades in .NET, TypeScript, Python. |
| [`chayen-backend`](skills/chayen-backend/SKILL.md) | APIs, auth, data access, jobs, messaging in ASP.NET Core, Node, Python. |
| [`chayen-frontend`](skills/chayen-frontend/SKILL.md) | Web UI in Angular, React/Next.js, Vue/Nuxt, Vite, and app shells. |
| [`chayen-data`](skills/chayen-data/SKILL.md) | SQL Server and PostgreSQL schema, migrations, queries, backfills. |
| [`chayen-ai-engineering`](skills/chayen-ai-engineering/SKILL.md) | ML and LLM features, RAG, evals, agent permission reviews. |
| [`chayen-testing`](skills/chayen-testing/SKILL.md) | Test strategy, unit to end-to-end tests, flaky test triage. |
| [`chayen-security`](skills/chayen-security/SKILL.md) | Advisory secure code review, threat models, dependency triage. |
| [`chayen-performance`](skills/chayen-performance/SKILL.md) | Baselines, profiling, load tests, bottlenecks. |
| [`chayen-devops`](skills/chayen-devops/SKILL.md) | CI/CD, containers, IaC, releases, observability, runbooks. |
| [`chayen-humanizer-th`](skills/chayen-humanizer-th/SKILL.md) | Thai prose: audit, rewrite, new content, including localization files. |
| [`chayen-it-document-writer`](skills/chayen-it-document-writer/SKILL.md) / [`chayen-it-document-writer-th`](skills/chayen-it-document-writer-th/SKILL.md) | Technical, Application Design, and Infrastructure Design documents in English or Thai. |

If you have the `chayen@codejadee` plugin installed, uninstall it. Both plugins ship the Chayen skills.

Agents: [`chayen-agent`](agents/chayen-agent.md) runs delegated work during a `chayen-mode` run, and [`comment-sicko`](agents/comment-sicko.md) reviews comments for `no-comments`.

To have every ordinary reply follow the Thai and English style rules without a slash command, add the opt-in [response style policy](docs/response-style.md) to your own instruction file.

Model choice is left to the harness. Skills use the session model unless you name one. [`docs/harness.md`](docs/harness.md) maps each step to the tools of each harness.

## Layout

One set of sources, plus the files each harness needs:

| Path | Read by | Edit by hand |
| --- | --- | --- |
| `plugin.json` (Agent Plugins 1.0) | Codex, Copilot | Yes. It is the source for every manifest. |
| `skills/<name>/SKILL.md` | All four | Yes |
| `agents/<name>.md` | Claude Code, Antigravity | Yes |
| `.claude-plugin/plugin.json` | Claude Code | No, generated |
| `.claude-plugin/marketplace.json` | Claude Code, Codex, Copilot | No, generated |
| `.antigravity-plugin/plugin.json` | Antigravity | No, generated |
| `com.github.copilot/agents/<name>.agent.md` | Copilot | No, generated |
| `docs/response-style/chayen-response-style.instructions.md` | You, opt-in | No, generated from `chayen-response-style.md` |
| `tests/routing/` | Maintainers | Yes. See its [README](tests/routing/README.md). |

After you change a source, run `node scripts/build.mjs` and commit the result. `node scripts/build.mjs --check` fails when a generated file is out of date, and both commands fail when a skill or agent uses a field that not every harness accepts.

## Writing skills

- Frontmatter: `name` (same as the folder), `description`, and optionally `license`, `compatibility`, `metadata`, `allowed-tools`.
- `disable-model-invocation: true` keeps a skill slash-only in Claude Code and Antigravity. Codex and Copilot ignore it and may pick the skill on their own, so write the description so that it matches only the requests you want.
- Agents carry only `name` and `description`. Model names and tool names differ across harnesses.
- Link to another skill with a relative path, such as `../why/SKILL.md`. Do not use `${CLAUDE_PLUGIN_ROOT}`. The build fails on a relative link that does not resolve.
- Describe steps in plain words ("spawn a subagent", "ask the user") and add any harness-specific mapping to [`docs/harness.md`](docs/harness.md), not to the skill.

## Security

The scanner results, what ships, and how to report a problem are in [SECURITY.md](SECURITY.md).

## License

MIT. See [LICENSE](LICENSE).
