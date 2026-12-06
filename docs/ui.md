# UI specification

## Visual direction

A precise, calm editorial workspace: warm off-white / deep ink surfaces, legible typography, a single indigo focus accent, muted semantic status colors, visible edges, and generous graph spacing. Dark theme parity. Avoid decorative gradients and excessive cards. Motion communicates navigation and change, not decoration.

## Main workspace

```
┌ Conversations ────────┬ Decision map                 ┬ Inspector ────────┐
│ Search / project      │ Graph  Activity  Split       │ Improve artifacts │
│ Current thread ●      │                              │ Active            │
│ Other conversations   │   Fix icons ✓                │ Decision          │
│                       │     ├── Icon sizes ✓          │ Outcome / evidence│
│ Mini-map              │     └── Artifacts ●           │ Checkpoint history│
│  ●─●                  │           ├── Previews ✓      │ Source messages   │
│  └●─◌                 │           └── Rendering !     │ [Continue from…]  │
│                       │                              │                   │
│                       │ ◀  Replay ▶ ━━━━━━━●━━  07/09 │                   │
└───────────────────────┴──────────────────────────────┴───────────────────┘
```

- Graph: objective nodes contain a concise title, status, checkpoint count and optional child count. Edges distinguish decomposition, supersession and references. Selected and active nodes are separate visual states.
- Activity: chronological event list or commit lanes, with a highlighted current topic and repeated node visits. Select events to inspect historical checkpoint state. Replay scrubber reconstructs state at the selected event; live updates do not interrupt historical inspection.
- Split view: selecting activity centers the corresponding graph node; selecting a node filters its events without losing global order.
- Inspector: goal, why, decisions, outcomes, blockers, evidence links, checkpoint revisions and continuation action. Correct mistaken classification or status.
- Minimap: compact branch overview with viewport/focus indicators, pending/blocked markers and click-to-navigate. Native sidebar where genuinely supported; otherwise a companion panel or embeddable widget.
- Search by objective, source text, decision, status and artifact. Collapse branches, isolate subtree, fit graph, return to the current topic.

## Motion

Animate focus travel, branch insertion, status transitions and replay. Keep stable node positions when practical; avoid relayout that makes reading impossible. Use short 150–250ms transitions for changes, slower deliberate playback for replay, pause/step/speed controls, and reduced-motion behavior with no animated camera travel. No motion should obscure a blocker or steal keyboard focus.

## Accessibility and scale

Keyboard traversal, accessible graph list alternative, labelled status icons (not color alone), screen reader announcements for intentional navigation, contrast targets WCAG AA, responsive inspector drawer, zoom/fit controls. Collapse and virtualize large graphs; avoid rendering every historical event at once. Preserve user viewport across live updates.

## Terminal

Unicode branches, emoji status markers, readable status labels, and a current-topic indicator. Long lines wrap at the terminal width without breaking the branch structure. The CLI adds ANSI colors only on compatible TTYs; `NO_COLOR=1` disables color, `CTREE_ASCII=1` forces the plain ASCII fallback. MCP text output never includes ANSI escapes; request `ascii: true` for older clients. Recent changes show revisits and changed decisions instead of repeating each initial topic. Use the interactive console controls j/k, n/p, /search, c, and q.

```text
Conversation map · 5 topics

🔵 Fix icons [In progress]
├─ ✅ Standardize sizes [Done]
└─ 🔵 Improve artifacts [In progress]
   ├─ ✅ Previews [Done]
   └─ 🔴 Rendering [Blocked] ← current

Recent changes:
  - Rendering (status update)
```

## Continuation UI

Selected objective and exact checkpoint, historical/current context switch, editable prompt preview, source coverage and missing information warnings, destination selector, copy and supported launch actions. No new thread until user explicitly chooses launch.

## Empty and failure states

Import or connect first conversation; indexing progress with cancel; missing permissions with actionable guidance; partial history badge; offline/stale status; extraction failure retry; no results with clear filters; unsupported host action falls back to copy prompt.

### Codex desktop workspace update

The native desktop graph opens in the dedicated fullscreen/panel surface (an inline host may show only an opener). It adapts to host dark/light appearance, fits the graph initially, pans by dragging, and zooms by wheel or controls without visible map scrollbars. Details open on selecting a node and can be closed. Live mode periodically reads the current graph; manual refresh is enabled only when Live is off. Continuation copies the generated prompt directly instead of opening an editor. AI-defined status labels accompany lifecycle colors, with backward-compatible labels for previously saved graphs. Desktop Activity tab and replay scrubber are removed; the shared library and terminal clients retain their existing history capabilities.

### Verification and history

A node can contain zero or more AI-defined named checks. Each check has a stable ID, a lifecycle category and optional result detail; updates merge by ID rather than replacing unrelated checks. Graph nodes show grouped status chips when checks exist; the inspector lists each check and its result in Verification. The inspector presents Request, Decision, Outcome (when recorded), Verification, and History; the latter tracks chronological checkpoints. User requests summarize the objective across messages, including clarifications and constraints, and can be refined without rewriting historical checkpoints. Checkpoints have descriptive event titles, recorded timestamps, and independently expandable chronological details, with explicitly labelled verification at that historical point; consecutive identical records are grouped without changing the journal. Copying from a checkpoint uses its exact revision. The inspector slides open and closed, supports pointer and keyboard resizing, and copy feedback uses a dismissible animated notification with reduced-motion support. Previously saved events are replayed with derived factual titles where possible; unavailable user requests and independent checks are not invented.

Checkpoint history is a vertical stepper with a continuous rail and status markers. Selecting an event expands its historical outcome, decision, checks and a dedicated continuation-copy action directly beneath that event, without changing the node summary above it. All events start collapsed; selecting the same event collapses it without closing other expanded events. The inspector is limited to half the map width (up to 520px), or 70% on narrow screens. Missing historical timestamps are omitted rather than repeated as placeholder text.

Wheel gestures over the map zoom around the pointer and do not scroll the host conversation. Outside the canvas, normal scrolling is preserved.

The example explorer shows actual nested objectives, and dashed connection lines represent related topics or shared dependencies without duplicating the destination. The terminal tree lists the same connections below the hierarchy.

Inline maps request a 560 CSS pixel height, limited by the host’s declared fixed or maximum container height. Hosts may impose additional limits.

Section headings offer accessible hover/focus explanations. History labels verification as it was recorded at each checkpoint. Map documents use the supplied conversation title, or the first root topic, followed by ‘– Conversation Map’; the host controls its outer tab label.

Native graphical hosts display a reply action on the topic card. It copies a short topic-specific prefix for pasting into the host chat; no message is sent. Standalone HTML snapshots retain the existing continuation copy action.

Website demos fill and focus the editable chat composer directly in Sidebar or Inline mode. No dialog opens and the draft is never submitted.
