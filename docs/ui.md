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
- Activity: chronological event list or commit lanes, with a highlighted HEAD and repeated node visits. Select events to inspect historical checkpoint state. Replay scrubber reconstructs state at the selected event; live updates do not interrupt historical inspection.
- Split view: selecting activity centers the corresponding graph node; selecting a node filters its events without losing global order.
- Inspector: goal, why, decisions, outcomes, blockers, evidence links, checkpoint revisions and continuation action. Correct mistaken classification or status.
- Minimap: compact branch overview with viewport/focus indicators, pending/blocked markers and click-to-navigate. Native sidebar where genuinely supported; otherwise a companion panel or embeddable widget.
- Search by objective, source text, decision, status and artifact. Collapse branches, isolate subtree, fit graph, return to live HEAD.

## Motion

Animate focus travel, branch insertion, status transitions and replay. Keep stable node positions when practical; avoid relayout that makes reading impossible. Use short 150–250ms transitions for changes, slower deliberate playback for replay, pause/step/speed controls, and reduced-motion behavior with no animated camera travel. No motion should obscure a blocker or steal keyboard focus.

## Accessibility and scale

Keyboard traversal, accessible graph list alternative, labelled status icons (not color alone), screen reader announcements for intentional navigation, contrast targets WCAG AA, responsive inspector drawer, zoom/fit controls. Collapse and virtualize large graphs; avoid rendering every historical event at once. Preserve user viewport across live updates.

## Terminal

ASCII-only fallback, plus optional ANSI colors. Interactive graph/tree with chronological log, selected node inspector, search, expand/collapse, next/previous event, replay stepping and continuation. Plain-text output when not in a TTY or when accessibility demands it. No unsupported native overlay requirement.

```
* A Fix icons [ACTIVE]
|-- B Standardize sizes [DONE]
`-- C Improve artifacts [ACTIVE]
    |-- D Previews [DONE]
    `-- E Rendering [BLOCKED] <HEAD

Activity: A > B > C > D > A > E
j/k Move   Enter Inspect   c Continue   t Timeline   / Search
```

## Continuation UI

Selected objective and exact checkpoint, historical/current context switch, editable prompt preview, source coverage and missing information warnings, destination selector, copy and supported launch actions. No new thread until user explicitly chooses launch.

## Empty and failure states

Import or connect first conversation; indexing progress with cancel; missing permissions with actionable guidance; partial history badge; offline/stale status; extraction failure retry; no results with clear filters; unsupported host action falls back to copy prompt.

### Codex desktop workspace update

The native desktop graph opens in the dedicated fullscreen/panel surface (an inline host may show only an opener). It adapts to host dark/light appearance, fits the graph initially, pans by dragging, and zooms by wheel or controls without visible map scrollbars. Details open on selecting a node and can be closed. Live mode periodically reads the current graph; manual refresh is enabled only when Live is off. Continuation copies the generated prompt directly instead of opening an editor. AI-defined status labels accompany lifecycle colors, with backward-compatible labels for previously saved graphs. Desktop Activity tab and replay scrubber are removed; the shared library and terminal clients retain their existing history capabilities.

### Independent checks and readable checkpoint history

A node can contain zero or more AI-defined named checks. Each check has a stable ID, a lifecycle category and optional result detail; updates merge by ID rather than replacing unrelated checks. Graph nodes show grouped status chips when checks exist; the inspector lists each check and its result. Original user requests are stored separately when known. Checkpoints have descriptive event titles, recorded timestamps, and independently expandable chronological details; consecutive identical records are grouped without changing the journal. Copying from a checkpoint uses its exact revision. The inspector slides open and closed, supports pointer and keyboard resizing, and copy feedback uses a dismissible animated notification with reduced-motion support. Previously saved events are replayed with derived factual titles where possible; unavailable user requests and independent checks are not invented.

Checkpoint history is a vertical stepper with a continuous rail and status markers. Selecting an event expands its historical outcome, decision, checks and a dedicated continuation-copy action directly beneath that event, without changing the node summary above it. All events start collapsed; selecting the same event collapses it without closing other expanded events. The inspector is limited to half the map width (up to 520px), or 70% on narrow screens. Missing historical timestamps are omitted rather than repeated as placeholder text.
