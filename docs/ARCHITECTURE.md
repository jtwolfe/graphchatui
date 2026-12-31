# One execution graph and a separate memory view

`src/main.tsx` mounts App and React Flow. App owns the ordered story, visible prefix, focus, multi-selection and draft. A single timeout advances one step and is cancelled by pause or unmount. Opening a panel or navigating stops playback. The same controls can replay an edited story.

`src/scenario.ts` supplies typed episodes. One-based IDs are positions in an append-only prefix. Dependencies and citations always point to existing episodes. Appending after rewind creates a new suffix. A merge is one entry with multiple parents. No graph library state is written back into the story.

`src/Map.tsx` projects events into @xyflow/react nodes and edges. Stable rows and role lanes replace random fallback positions. Narrow maps stack events in order with small lateral offsets. Only navigation, playback and viewport changes request a fresh camera position. The activity list and Details remain usable independently of graph scale.

`src/memory.ts` projects writes into a separate temporal fact index. Its source links resolve against the same visible prefix. See [memory semantics](TECHNICAL_IMPLEMENTATION.md).

The previous entry point mounted GraphFlowSimple. GraphFlow and the Cytoscape container represented incompatible, unused alternatives. The old shell, composer and controls instantiated separate emulator objects. This version removes those paths and the stale Redux, animation, Tailwind and graph dependencies. Manual role selection replaces disconnected example-action buttons.

Agent status is a fold over job updates in the visible prefix. Overlapping assignments represent parallel work in simulated time. The timer serializes arrivals so each message can be inspected. Gold incoming edges mark direct messages and replies. Episode roles and recipients identify the sender and intended reader. The Team panel links back to visible handoffs. The graph stays deterministic across pause, replay and scrubbing.
