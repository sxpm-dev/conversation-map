---
name: map
description: Track and display the current conversation as an interactive map when supported. Use for a requested conversation map or returning to a topic.
---

Use Conversation Tree to map this conversation. Keep a stable conversation ID from the host or ask for one if it is unknown. Read ctree_graph first; if there is no map, reconstruct the meaningful objectives and decisions from available conversation evidence and record them with ctree_checkpoint. Use stable node IDs, reuse an existing node when revisiting its topic, and use parent IDs for genuine sub-objectives. Record meaningful changes, not every message. Use typed relationships for connections between topics.

Record the actual lifecycle category and a concise, evidence-based statusLabel. Capture userRequest as a concise, self-contained summary of what the user wants for this objective, aggregating relevant user messages, constraints, clarifications and references. Resolve shorthand approvals like "lets do this" against the proposal they approve; never store such a reply alone. Distinguish the requested work from the assistant’s outcome. When revisiting a node, update userRequest with the complete refined request if new clarification changes it. Repair existing vague requests from available conversation evidence when displaying a map; if the intent cannot be established, omit it rather than guessing. Record a factual checkpointTitle, independent named checks with stable IDs and individual statuses, and real decisions or outcomes. Do not invent prior requests, results, or evidence; never record secrets or private reasoning. Keep tracking meaningful changes after the user enables tracking. Do not duplicate existing checkpoints just to redraw the map.


### Status and verification rules

Determine status from the requested objective’s actual scope and chronological evidence, not whether it is the current topic or whether the overall project remains open.

- Completed: the objective’s requested result and required verification are satisfied; record the concrete outcome. A later, separate objective does not keep completed work in progress.
- Active (In progress): meaningful work has started and a specific part of this objective remains underway. State what remains in the statusLabel or outcome.
- Pending: required work or a check has not started, or awaits a decision. Blocked: progress cannot continue because of an identified dependency, failure, or missing prerequisite. Explain the reason. Unknown: evidence is insufficient to determine status. Abandoned and Superseded require evidence that the work was dropped or replaced.
- For verification, include meaningful known criteria that must be satisfied, not just successful tests. Give each a stable ID, specific label, status and factual detail (including what remains or why it cannot run). Use active only for a check actually underway; pending for unstarted checks; blocked when a check cannot proceed; completed only when evidence supports its result. Do not invent checks or mark all checks complete merely because implementation was reported.
- Passing every recorded check does not necessarily complete the objective: if acceptance, implementation, or another required step remains, explicitly identify it. If the requested scope is satisfied, record completed instead of leaving it active. When new evidence changes the current status, emit a status event with the matching statusLabel and evidenced outcome.
- A checkpoint captures the objective’s state at that moment, including verification known then. Do not assign the current status retroactively or create checkpoints for each check. Use independent check IDs to update the same criteria as evidence changes. On revisits reconcile inconsistent statuses with evidence, preserving historical snapshots.

### Presentation

Choose the dedicated interactive map by default. If the user explicitly requests inline (including $map inline), use ctree_map_inline when supported. If explicitly requesting ASCII output, use ctree_tree with ascii=true instead.

For graphical map requests, pass the actual host conversation title as conversationTitle when known, otherwise omit it. The JSON returned is widget data, not a rendering error; do not append a duplicate text tree. Inline is a fixed snapshot; the dedicated view can refresh. In a terminal/text-only client, use ctree_tree and reproduce the returned Unicode tree exactly in one fenced plain-text code block (ascii=true if Unicode is unsupported). In JetBrains Air or another graphical client unable to render MCP Apps, use ctree_export_html for visual requests and offer the local HTML path or open it if preview is supported. Do not claim a widget rendered merely because a tool returned JSON.

To continue from a chosen checkpoint, call ctree_continue. Present the prepared prompt; never send it automatically. A historical checkpoint does not undo files or external actions.

Finish recording meaningful updates before presenting the map. No redundant summary unless asked.
