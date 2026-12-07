# Response style policy (opt-in)

The response style policy is a short instruction block that steers how your agent words its everyday replies in Thai and English. It comes from Chayen Framework. Installing the plugin does not turn it on, and uninstalling the plugin does not turn it off. You add it to one of your own instruction files if you want it.

| You want | Use |
| --- | --- |
| Rigorous work with its replies in this style | `/chayen-mode`. Its "Writing the reply" section already carries the Thai and language rules. |
| An edit, audit, or rewrite of an article, README, landing page, or UI copy | The **unslop** skill for English, or **chayen-humanizer-th** for Thai. No setup needed. |
| Every ordinary reply worded this way, without a slash command | This policy, added once to your host's instruction file. `/chayen-response-style` does it for you and lets you pick Thai or English as the default reply language. |

No host lets a plugin add an always-on instruction file, and this plugin uses no hooks or installers to do it.

## What the policy says

The canonical text is [`response-style/chayen-response-style.md`](response-style/chayen-response-style.md), version 1. It asks the agent to:

- Reply in the language you ask for, otherwise the locale of the artifact, then the language of your latest message.
- Lead with the answer, keep facts and uncertainty exact, and skip stock assistant phrases and buzzwords.
- Write natural Thai, with no translated-English structure, no stacked การ or ความ, and consistent terms and particles. Keep the US or UK spelling already in use in English.
- Never restyle code, SQL, JSON, commands, paths, logs, error messages, API contracts, identifiers, quotations, or a required output format.

Your explicit requests, system and developer instructions, organization policies, and repository instructions all take precedence. The policy authorizes no action and does not start editing documents on its own.

## Where it goes

Pick one location per host. A dedicated file is easiest, because it never touches your other instructions and removing it is one file deletion. The locations come from each provider's documentation.

| Host | Recommended, user level | Format |
| --- | --- | --- |
| Claude Code | `~/.claude/rules/chayen-response-style.md` | Copy the canonical file as is |
| Codex | `~/.codex/AGENTS.md`, or `$CODEX_HOME/AGENTS.md` | Append the block. This file is shared. |
| GitHub Copilot CLI | `~/.copilot/copilot-instructions.md`, or `$COPILOT_HOME/copilot-instructions.md` | Append the block. This file is shared. |
| GitHub Copilot in VS Code | `~/.copilot/instructions/chayen-response-style.instructions.md` | Copy [`response-style/chayen-response-style.instructions.md`](response-style/chayen-response-style.instructions.md), which adds `applyTo: "**"` |
| Antigravity | Not checked yet | Add it to the global rules file your Antigravity version reads |

`~` is your home directory (`%USERPROFILE%` on Windows). A team can put the block in a repository file instead (`CLAUDE.md`, `.claude/rules/`, `AGENTS.md`, or `.github/copilot-instructions.md`), but only with the repository owner's agreement, because it changes every contributor's agent.

Load it once. VS Code Copilot Chat also reads `~/.claude/rules/` and `~/.claude/CLAUDE.md`, so if you use the Claude Code file, skip the Copilot file for VS Code. If `~/.codex/AGENTS.override.md` exists and is not empty, Codex reads it instead of `AGENTS.md`, so put the block there.

## Turn it on with the skill

Run `/chayen-response-style` (the prefix depends on your host, see the README). It asks for the mode, the default reply language (Thai or English) and the host, then shows the exact change and waits for your approval. It backs up an existing file, writes only the one target file, and reads it back to check. Run it again to switch language or remove the policy.

The skill copies the canonical text and makes two changes: the `BEGIN` line becomes `<!-- BEGIN chayen-response-style v1 lang=th -->` (or `lang=en`), and one paragraph is added after "Output language":

> **Default reply language.** Reply in Thai, whatever language the user's message is in, unless the user asks for another language or the artifact being written has an established locale in another language. This replaces the latest-message fallback above.

Without the skill, the canonical text has no default language, which is the behavior described above. The skill has not been tested on real hosts, and for Antigravity it asks you for the file path because that location is not verified.

## Turn it on by hand

1. Read the canonical file at the plugin version you want.
2. Back up the target file if it exists, for example as `<file>.bak-<date>`.
3. For a dedicated file, create it with the canonical content, or with the Copilot template for VS Code. For a shared file, append a blank line and the whole block, from `<!-- BEGIN chayen-response-style v1 -->` to the matching `END` line. Do not edit inside the markers.
4. Start a new session. Hosts read instruction files only when a session starts.

To have your agent do it, paste this with the host and file filled in:

> Set up the opt-in response style policy for **\<host\>** in **\<file\>**, using `docs/response-style/chayen-response-style.md` from the p-stack-chayen repository. Read the target file first. If it already contains `<!-- BEGIN chayen-response-style` or an unmarked copy of that text, stop and tell me. Otherwise show me the exact diff, list any existing lines about language, tone, or format that could conflict, and wait for my approval. Back the file up first. Change nothing else.

## Check that it loaded

| Host | Check |
| --- | --- |
| Claude Code | `/memory` lists the file |
| Codex | `/status` in a new session |
| Copilot CLI | `/instructions` in a new session |
| VS Code Copilot Chat | The file appears under References in a chat response |

A listed file shows that the host read it, not that the model follows it. Try a Thai question, a Thai request for an English reply, and a request for a JSON object, and check that each reply follows the policy.

## Turn it off

Run `/chayen-response-style` and choose remove, or do it by hand: delete the dedicated file, or delete the lines from `<!-- BEGIN chayen-response-style v1 -->` (with ` lang=th` or ` lang=en` if the skill wrote it) to the matching `END` line in a shared file. Restore your backup to roll back exactly. Start a new session afterwards.

## Cost and limits

- The block is about 3,000 characters, roughly 750 to 850 tokens by a character estimate, sent with every request in every session that loads it.
- It is advisory. The model may not follow it every time.
- Loading and behavior have not been tested on real hosts. The locations above come from provider documentation.
- Some agents skip instruction files, such as Claude Code's built-in Explore and Plan subagents. Copilot inline suggestions ignore them.
- Only Thai and English are styled.

## Changing the policy

Edit only [`response-style/chayen-response-style.md`](response-style/chayen-response-style.md), then run `node scripts/build.mjs` to regenerate the Copilot template. Bump the marker version, such as `v1` to `v2`, for any wording change, so that existing copies read as outdated.
