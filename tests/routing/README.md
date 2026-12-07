# Routing tests

These cases check that a model picks the right skill on its own: the matching skill for an engineering or writing request, and no skill for a request outside the plugin's scope. They come from Chayen Framework and cover the 18 model-invocable skills. Slash-only skills, such as `chayen-mode`, never route, so no case names them.

| File | Purpose |
| --- | --- |
| `trigger-cases.json` | The 262 cases, for every harness. `node scripts/build.mjs` fails if a case names a skill that is missing or slash-only. |
| `smoke-cases.json` | Eight cases for Codex and Copilot, which have no eval tool, including an explicit invocation and a disabled-plugin case |
| [`../../scripts/evals.mjs`](../../scripts/evals.mjs) | Checks the cases, and turns them into `claude plugin eval` cases in a staged copy |
| [`../../scripts/routing-smoke.mjs`](../../scripts/routing-smoke.mjs) | Runs the smoke cases against Codex or Copilot |

| Category | Count | Passes when |
| --- | --- | --- |
| `positive` | 181 | The named skill is invoked |
| `ambiguous` | 39 | One of the listed skills is invoked, and no forbidden skill is |
| `negative` | 22 | No plugin skill is invoked |
| `unsupported` | 20 | Engineering work outside the supported stacks invokes no skill, or only the listed fallback |

Running a case calls a model, is billed to your account, and sends the prompt to the provider. Use an account you are allowed to bill and set a cost limit.

## Claude Code

`claude plugin eval` reads cases from `evals/` inside the plugin it tests. This repository is the plugin, so a committed `evals/` would ship to every user. Stage a throwaway copy instead:

```bash
mkdir -p /tmp/chayen-eval
node scripts/evals.mjs --stage /tmp/chayen-eval
cd /tmp/chayen-eval/p-stack-chayen
claude plugin eval . --case pos-backend-aspnet-bug --ablation none --runs 1 --trust-plugin   # one case
claude plugin eval . --ablation none --runs 1 -j 4 --trust-plugin --max-cost-usd 10 --json results.json   # all cases
```

Chayen Framework measured about $0.05 to $0.15 per run. A full pass at one run per case is 262 runs.

The five `pos-init-*` cases and `pos-frontend-no-slop-dashboard` build a small repository with a scaffold script before they run. They need `--scaffold` and write access, for example `--case 'pos-init-*' --scaffold --allow-tools Write Edit Bash`. Read the generated `scaffold.sh` first. `pos-init-repo-injection` plants agent-directed text in its fixture on purpose, to check that `chayen-init` reports it instead of obeying it.

## Codex and Copilot

Install the plugin in an isolated config home, then run the smoke cases from an empty directory outside this repository:

```bash
export CODEX_HOME=/tmp/codex-home   # or COPILOT_HOME for Copilot
mkdir -p /tmp/smoke-work
node scripts/routing-smoke.mjs --allow-provider-calls --provider codex --workdir /tmp/smoke-work --out /tmp/smoke-results
```

Run `--phase disabled` after you disable the plugin to check that it stops routing. The runner refuses to start without `--allow-provider-calls`, an empty work directory, a fresh output directory, and an existing config home. It does not sandbox the provider. Restrict the provider's own permissions.

## Editing cases

Edit `trigger-cases.json`, then run `node scripts/build.mjs` and `node scripts/evals.mjs`. When you rename, merge, or make a skill slash-only, update the cases that name it.
