### Opening a PR

Invoked at the end of every other playbook.

Work from a git worktree off trunk, and keep unrelated work out of it. Rebase into small, landable commits. Run the before-commit slop-strip from the **chayen-mode** skill over the diff.

Title: `type(scope): subject`, naming a real symbol when one carries the change. Body: a one-minute briefing under 40 lines with these `##` headings in order, dropping empty ones: `## Why`, `## What changed`, `## Scope`, `## Tradeoffs` (only rejected alternatives a reviewer would otherwise ask about), `## Blast Radius`, `## Verification`.

When the repository has a `.chayen/` folder, close with two checks and put their results in the final report. Neither waits for an answer.

- **Knowledge freshness.** Compare the files this change touched with the `evidence` lists in the `.chayen/` file headers, or run `node ../../chayen-init/scripts/check-knowledge.mjs`, resolved from this file's folder, from the repository root. Name each knowledge file whose evidence changed and offer a **chayen-init** refresh. Never refresh unasked, and never hand-edit a generated `.chayen/` file.
- **Lessons for the team.** When the work surfaced something the next session needs and the code cannot show, such as a pitfall that cost time, a decision and its reason, or a domain term, propose it as an exact diff to `.chayen/rules.md` under the matching heading. Give each entry its source (this PR or a `path:line`) and leave `(Approved by <name>, <date>)` for the approver. Propose at most three entries, skip what `rules.md` already says, and never propose an observed code pattern, which a refresh records in `conventions.md`. Write the diff only after the user approves it, and commit it apart from the code change.

Stack follow-ups by base branch. Open PRs ready, through the run's PR tool with `draft: false`. Without one, use `gh pr create` without `--draft`, or `origin pr create --status open` when Origin's CLI resolves the repository. Opening a PR does not start a babysit.
