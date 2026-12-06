---
name: branch-map
description: Track meaningful objectives, decisions, outcomes, branches and focus revisits in a long-running AI conversation; inspect its decision map and prepare continuation prompts.
---

Use Branch tools when the user explicitly enables decision tracking for this conversation or asks to inspect the map. Ask for a conversation identifier if it is not already known. Keep it stable throughout the current conversation. Start by reading branch_graph; record new objectives with stable node identifiers, only record meaningful changes, and revisit existing nodes rather than duplicating them. Use parent identifiers for true sub-objectives. Mark completion only when an outcome is supported by the conversation; record blockers and uncertainty honestly. Do not copy secrets, private files or hidden reasoning into checkpoints. Use branch_map to present the interactive view in supported clients, or branch_tree for text-only clients. Use branch_continue to prepare a continuation prompt; never send it automatically. A historical checkpoint does not restore filesystem or external state.

For each objective, set the actual lifecycle category and a concise AI-defined statusLabel when useful (e.g. "Verified locally", "Awaiting input", "No result recorded"). Do not mark every objective active: distinguish completed findings, pending actions and blocked work, including on historical reconstruction. Record outcome evidence before presenting the map; preserve earlier details in checkpoints.

Graphical clients: use branch_map or branch_map_inline as requested. The JSON text payload is normal widget data; never interpret it as a failure or append a redundant ASCII tree. Only terminal/text-only clients use branch_tree. Inline is a fixed snapshot; sidebar/fullscreen can refresh.

Capture the original user request (userRequest) verbatim when known. Do not invent it when history is incomplete. For each meaningful event write a concrete checkpointTitle (e.g. "Migration written", "Database connection timed out"), not just a lifecycle label. For independent implementation/verification activities use checks with stable IDs, descriptive labels, individual statuses and evidence details. Define checks dynamically from the conversation; do not require a fixed checklist or infer a pass from a successful unrelated test. Update only changed check IDs.
