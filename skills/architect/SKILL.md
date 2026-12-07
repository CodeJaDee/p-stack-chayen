---
name: architect
description: "Design before code at two levels. Sketch the types, signatures, and module structure of a change, or design, review, and plan system architecture from repository evidence: option trade-offs, ADRs, boundaries, domain models, data flows, multitenancy, resilience, fitness tests, phased migrations, and staged rollouts. Use for /architect, 'design this', or work where jumping to code would lock in the wrong shape. Not for implementing features, writing infrastructure code, or sizing backlog items."
---

# Architect

Before writing code, trace every system the change touches, then sketch two different shapes for it (types, signatures, module boundaries) and pick the one where each piece of state has one owner, each task has one way to do it, and callers need to know least. Redesign instead of patching if workarounds repeat.

For a large or contested design, run the **arena** skill instead of sketching alone.

## System architecture

For a question above one change, such as comparing options, writing an ADR, service or module boundaries, tenancy, resilience, realtime transport, a platform migration, or a rollout plan, follow [references/system-architecture.md](references/system-architecture.md). Its rules hold at both levels:

- Cite code, configuration, or an ADR for each claim about the current design, or label the claim inferred or unknown.
- An accepted decision stays in force. A design that contradicts one is a superseding ADR for its owner to approve.
- Label every design you produce as proposed. Only the user or a named owner accepts it.
- Keeping the current approach is always an option. Each recommendation names its cost, its risk, and what would change the answer.
