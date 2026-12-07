# p-stack-chayen

Rigorous agent workflows that install as one plugin in Claude Code, Codex, GitHub Copilot, and Antigravity. Forked from [pstack](https://github.com/cursor/plugins/tree/main/pstack) by Lauren Tan.

## Install

| Harness | Command | Skill name |
| --- | --- | --- |
| Claude Code | `/plugin marketplace add CodeJaDee/p-stack-chayen` then `/plugin install p-stack-chayen@p-stack-chayen` | `/p-stack-chayen:<skill>` |
| Codex | `codex plugin marketplace add CodeJaDee/p-stack-chayen` then `codex plugin add p-stack-chayen@p-stack-chayen` | `$p-stack-chayen:<skill>` |
| GitHub Copilot CLI | `copilot plugin install CodeJaDee/p-stack-chayen` | `/<skill>` |
| GitHub Copilot in VS Code | Command Palette: **Chat: Install Plugin from Source**, then `CodeJaDee/p-stack-chayen` | `/<skill>` |
| Antigravity | `agy plugin install https://github.com/CodeJaDee/p-stack-chayen` | `/<skill>` |

To try a local checkout without installing it: `claude --plugin-dir .` or `copilot --plugin-dir .`.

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

After you change a source, run `node scripts/build.mjs` and commit the result. `node scripts/build.mjs --check` fails when a generated file is out of date, and both commands fail when a skill or agent uses a field that not every harness accepts.

## Writing skills

- Frontmatter: `name` (same as the folder), `description`, and optionally `license`, `compatibility`, `metadata`, `allowed-tools`.
- `disable-model-invocation: true` keeps a skill slash-only in Claude Code and Antigravity. Codex and Copilot ignore it and may pick the skill on their own, so write the description so that it matches only the requests you want.
- Agents carry only `name` and `description`. Model names and tool names differ across harnesses.
- Link to another skill with a relative path, such as `../why/SKILL.md`. Do not use `${CLAUDE_PLUGIN_ROOT}`.

## License

MIT. See [LICENSE](LICENSE).
