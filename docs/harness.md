# p-stack-chayen in each harness

p-stack-chayen skills describe steps in plain words, such as "spawn a subagent" or "ask the user". This file maps those words to Claude Code, Codex, GitHub Copilot, and Antigravity. Read it once per session. `<plugin>` means the folder that holds `skills/`, `agents/`, and `docs/`.

When a step needs something your harness lacks, put one line in your reply, `Skipped in <harness>: <step>. <reason>.`, and go on to the next step. Do not stop, ask, or retry. Never pass a tool field or value that your harness's tool schema rejects.

## Skills

| Step | Claude Code | Codex | GitHub Copilot | Antigravity |
| --- | --- | --- | --- | --- |
| Run another bundled skill | Read `<plugin>/skills/<name>/SKILL.md` and follow it. The skill tool refuses skills marked `disable-model-invocation`. | Read `<plugin>/skills/<name>/SKILL.md` and follow it. | Same | Same |
| Tell the user to type a skill | `/p-stack-chayen:<name>` | `$p-stack-chayen:<name>` | `/<name>` | `/<name>` |

## Subagents

| Step | Claude Code | Codex | GitHub Copilot | Antigravity |
| --- | --- | --- | --- | --- |
| Spawn a subagent | `Agent` tool | The subagent tool, if the session has one | The subagent or custom-agent tool, if the session has one | The subagent tool |
| The `chayen-agent` or `comment-sicko` subagent | `subagent_type: "p-stack-chayen:chayen-agent"` or `"p-stack-chayen:comment-sicko"` | Plugins ship no agents. Spawn a general-purpose subagent whose brief starts with `Read <plugin>/agents/<name>.md and act as that agent.` | `chayen-agent` or `comment-sicko` | `chayen-agent` or `comment-sicko` |
| A general-purpose subagent | `subagent_type: "general-purpose"` | The default subagent | The default agent | The default subagent |
| A read-only subagent | `subagent_type: "Explore"`. It keeps `Bash`, so the brief says "do not edit files". | The brief says "do not edit files". | Same as Codex | Same as Codex |
| Its own git worktree | `isolation: "worktree"` | The brief tells it to create a worktree with `git worktree add` and work there. | Same as Codex | Same as Codex |
| Pick a model or effort | `model`: `opus`, `sonnet`, `haiku`, or `fable`. `effort`: `low` to `max`. | Omit, unless the session's subagent tool takes a model. | Omit, unless the session's tool takes a model. | `model`: `inherit`, `flash`, or `pro` in an agent file. Omit on a spawn. |

With no subagent tool at all, do the work in the main thread, keep its output short, and say so.

## Asking, tracking, and waiting

| Step | Claude Code | Codex | GitHub Copilot | Antigravity |
| --- | --- | --- | --- | --- |
| Ask the user | `AskUserQuestion`. In `-p` mode it is absent, so ask in plain text. | Ask in plain text. | Ask in plain text, or the ask tool if the session has one. | Ask in plain text. |
| The todo list | The session's todo or task tool. | The session's plan tool, if it has one. | The session's plan tool, if it has one. | The session's task list, if it has one. |
| The loop mechanism (wake later and re-check) | `/loop`, or `ScheduleWakeup` inside a loop. | No built-in loop. Keep working in this turn, and wait on an event with a blocking command such as `gh pr checks <pr> --watch`. | Same as Codex | Same as Codex |

Without a todo or plan tool, keep the list in your reply and update it at each phase.

## Paths

| What | Claude Code | Codex | GitHub Copilot | Antigravity |
| --- | --- | --- | --- | --- |
| Installed plugins | `~/.claude/plugins/` | `~/.codex/plugins/` | `~/.copilot/installed-plugins/` | `~/.gemini/config/plugins/` |
| Project skills | `.claude/skills/` | `.agents/skills/` | `.github/skills/`, `.agents/skills/`, or `.claude/skills/` | `.agents/skills/` |
| Always-applied instructions | `CLAUDE.md` | `AGENTS.md` | `AGENTS.md` or `.github/copilot-instructions.md` | `AGENTS.md` or `GEMINI.md` |
| Transcripts | `~/.claude/projects/<slug>/<session>.jsonl`. The slug is the workspace path with every character other than a letter, digit, or `-` changed to `-`, so `C:\src\@acmepp` is `C--src--acme-app`. | `~/.codex/sessions/<yyyy>/<mm>/<dd>/rollout-*.jsonl`. Keep only files whose session metadata `cwd` is this workspace. | `~/.copilot/session-state/<session>/`. Its `workspace.yaml` names the workspace. | `~/.gemini/antigravity/brain/<conversation>/` (IDE) or `~/.gemini/antigravity-cli/conversations/` (CLI). If a file is not text, skip it and say so. |

Read only this workspace's transcripts. Never glob across other workspaces, because that reads unrelated private chats.

## Features some harnesses lack

| Feature | Where it exists | Elsewhere |
| --- | --- | --- |
| Cloud agents | Codex cloud, Copilot coding agent, Cursor | Use a background subagent in its own worktree. |
| A slash-only skill (`disable-model-invocation`) | Claude Code, Antigravity | Codex and Copilot may pick the skill on their own. Each skill's description says when it runs. |
| Review bots on a PR (Bugbot, Copilot code review) | GitHub | Their comments are ordinary review threads. Triage them per `skills/chayen-mode/references/bot-review-triage.md`. |
