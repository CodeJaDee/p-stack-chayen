# Security

p-stack-chayen is guidance text plus a few scripts. Skills cannot grant themselves permissions. Your harness's own permission prompts, sandbox, and approvals stay in control.

## What ships

Every harness installs the whole repository, so everything below reaches your machine:

| Part | Runs code |
| --- | --- |
| `skills/`, `agents/`, `docs/` (Markdown and JSON) | No |
| `skills/chayen-mode/scripts/` (`watch-pr`, `worktree-audit.sh`) and `skills/show-me-your-work/scripts/log.sh` | Only when a playbook step or you run them |
| `scripts/` (build, routing evals, smoke runner) | Only when a maintainer runs them |
| `tests/routing/` (prompts and expected skills) | No |

There are no hooks, MCP servers, background services, or telemetry.

`scripts/evals.mjs` contains a deliberate prompt-injection sample inside a test fixture. The `pos-init-repo-injection` case plants it in a scratch repository to check that `chayen-init` reports it instead of obeying it. No skill reads that file.

## Scanner results

NVIDIA SkillSpector 2.12.0, static analysis only (`--no-llm`), on a clean export of version 0.2.0 (2026-12-07), without `security/`, which holds the scanner's own baseline:

| Scan | Result |
| --- | --- |
| Without the baseline | 53 findings (18 high, 30 medium, 5 low), rated `DO_NOT_INSTALL` |
| With [`security/skillspector-baseline.yaml`](security/skillspector-baseline.yaml) | 0 unsuppressed findings, 53 suppressed, risk score 0, rated `CAUTION` |

The scanner matches words. Guidance has to name a danger to forbid it, such as "never force-push a shared branch", and `chayen-agent` names the path of its own skill file, which the scanner reads as skill enumeration. Each suppressed finding is listed in the baseline with the reason a maintainer accepted it. Chayen Framework's reviewed reasons carry over for its skills.

`CAUTION` remains for two reasons. The package ships executable scripts. And the static parser inspected nine script files only partially (`scripts/*.mjs`, the `watch-pr` TypeScript, and one Markdown file). For `watch-pr/policy.ts` and `policy.test.ts` it also reported possible obfuscated text. A manual check found no non-ASCII text, escape sequences, encoded strings, or decoder calls in either file.

The OSV.dev vulnerability lookup found no advisory for the `watch-pr` dependencies. An earlier run could not reach OSV.dev and fell back to a limited static list. `bun.lock` pins every package with an integrity hash.

To reproduce, from a clean LF checkout:

```bash
mkdir -p /tmp/pkg && git archive HEAD -- . ':!security' | tar -x -C /tmp/pkg
uvx --python 3.12 skillspector scan /tmp/pkg --no-llm --baseline security/skillspector-baseline.yaml
```

The baseline matches findings by content hash, so a new or changed finding still shows. An edit anywhere in a flagged file can bring all of that file's findings back. After you change a flagged file, rescan, review the finding, and regenerate the baseline with `skillspector baseline /tmp/pkg --no-llm -o -`, keeping the reviewed reasons.

This scan is not a review or endorsement by NVIDIA, and a scan cannot prove the absence of risk.

## Reporting a problem

Open a private security advisory on the GitHub repository, or contact the maintainers through it. Do not post exploit details in a public issue.
