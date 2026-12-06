---
name: tree
description: Show the current conversation's decision tree, statuses, chronological revisits, and selectable continuation checkpoints. Use when the user invokes $tree or asks for the conversation map.
---

Show the conversation's decision history using Branch Conversation. Use the conversation ID already established by the branch-map skill; if no map exists, derive meaningful objectives and decisions from the conversation context and record them with branch_checkpoint, using a stable conversation ID for the current thread. Do not record every message.

In a terminal/text client, call branch_tree and present its returned ASCII tree and activity exactly as readable text. In a graphical client supporting MCP Apps, call branch_map to display the interactive map in the sidebar/fullscreen. If the user invokes $tree inline or explicitly requests an inline graph, call branch_map_inline instead. Never use branch_map_inline for the default $tree command. Only use branch_tree in a confirmed terminal/text-only client. In graphical applications never render a text tree. A successful map tool returns JSON as text for the widget; this is normal and does not indicate rendering failure. After a successful map call, stop with a brief confirmation, not another map. When asked to continue a selected checkpoint, call branch_continue and present the prepared prompt; do not send it automatically. Keep tracking meaningful changes throughout the conversation once enabled.

Set a lifecycle category plus an evidence-based, freely worded statusLabel for each objective. Do not default all historical nodes to active. Finish recording all status/outcome events before opening the graphical workspace. For graphical hosts prefer the dedicated fullscreen/panel view; don't also print an ASCII tree unless asked.

In JetBrains Air or IDE clients without MCP Apps rendering, call branch_export_html when a graphical map is requested. Return the local HTML file link/path and open the file using the available IDE preview or browser action if supported. Do not claim a widget opened merely because a tool returned JSON. Do not print a duplicate ASCII tree. The HTML is an immutable snapshot with interactive map controls, no server required.

When refreshing an existing map, use available conversation evidence to enrich objectives with original userRequest, meaningful checkpointTitle, and separate named checks with stable IDs and individual statuses/details. Do not invent prior requests or verification; do not duplicate existing checkpoints just to display the map. Preserve historical details.
