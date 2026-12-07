# Contributing

How the repository is laid out and the rules for adding or changing a skill.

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
| `tests/routing/` | Maintainers | Yes. See its [README](../tests/routing/README.md). |

After you change a source, run `node scripts/build.mjs` and commit the result. `node scripts/build.mjs --check` fails when a generated file is out of date, and both commands fail when a skill or agent uses a field that not every harness accepts, or when a routing case names a missing or slash-only skill.

Bump `version` in `plugin.json` for every release. Claude Code pins installs to the version, so an update reaches users only when the number changes.

## Writing skills

- Frontmatter: `name` (same as the folder), `description`, and optionally `license`, `compatibility`, `metadata`, `allowed-tools`.
- `disable-model-invocation: true` keeps a skill slash-only in Claude Code and Antigravity. Codex and Copilot ignore it and may pick the skill on their own, so write the description so that it matches only the requests you want.
- Agents carry only `name` and `description`. Model names and tool names differ across harnesses.
- Link to another skill with a relative path, such as `../why/SKILL.md`. Do not use `${CLAUDE_PLUGIN_ROOT}`. The build fails on a relative link that does not resolve.
- Describe steps in plain words ("spawn a subagent", "ask the user") and add any harness-specific mapping to [`harness.md`](harness.md), not to the skill.
- When you rename, merge, or make a skill slash-only, update the routing cases that name it.

## Security

[SECURITY.md](../SECURITY.md) records what ships, the scanner results, and how to rescan after a change.
