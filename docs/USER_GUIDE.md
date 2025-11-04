# User Guide

## Getting Started

When you first open Graph Chat UI, you'll see an empty canvas. The system will automatically initialize with a root "Initial Chorus" node. From there, you can interact with the graph using the controls and gestures described below.

## Basic Interactions

### Viewport Navigation

- **Pan**: Click and drag anywhere on the canvas to move the graph
- **Zoom**: 
  - Mouse wheel + Ctrl (Windows/Linux)
  - Mouse wheel + Cmd (Mac)
  - Pinch gesture on touchpad
- **Scroll (Focus Depth)**: Scroll with mouse wheel (without modifiers) to adjust which nodes are large/small
  - Scrolling down makes newer nodes larger
  - Scrolling up makes older nodes larger
  - All nodes remain visible on screen, just change size

### Node Selection

- **Single Select**: Click on any node to select it
- **Multi-Select**: Hold Shift and click multiple nodes
- **Deselect**: Click on empty space to clear selection
- **Selected Indicator**: Selected nodes show a thicker white border

### Node Interaction

- **Double-Click Node**: Opens a modal to add user context/message to that node
- **Node Types**: Different node types have different colors:
  - Purple: Chorus (main conversation steps)
  - Blue: Agent nodes
  - Green: Tool actions
  - Yellow: Memory recalls
  - Orange: Thinking/processing
  - Pink: User messages

## Control Panel

The control panel on the right side provides buttons to simulate AI behaviors:

### Primary Actions

1. **Run Chorus Cycle**
   - Creates a new main conversation step
   - Automatically spawns default agents
   - Becomes the new active chorus

2. **Spawn Agent**
   - Adds an agent node to the active chorus
   - Projects to the left of the main chain
   - Requires an active chorus

3. **Tool Action**
   - Simulates a tool being used (e.g., web search)
   - Projects to the left of the main chain
   - Requires an active chorus with agents

4. **Recall Memory**
   - Adds a memory recall node
   - Projects to the right of the main chain
   - Can reference previous nodes
   - Requires at least one existing node

5. **Extract Thinking**
   - Adds a thinking/processing node
   - Projects to the right of the main chain
   - Requires an active chorus

6. **Add User Message**
   - Opens prompt to enter a message
   - Adds user message node to selected/active chorus
   - Requires an active chorus

7. **Merge Nodes**
   - Combines selected nodes into a new chorus
   - Shows selected count in button
   - Requires 2+ selected nodes (Shift+Click to select)
   - Creates merge edges showing the relationship

8. **Run Quick Demo**
   - Executes a pre-built demo scenario
   - Shows complete workflow:
     - Initial chorus
     - Agent spawning
     - Tool actions
     - Memory recalls
     - Thinking extraction
     - Multiple chorus cycles

## Understanding the Graph

### Main Chain (Vertical)

The main chain flows vertically from top to bottom:
- Represents the main conversation flow
- Each chorus node is a conversation turn
- Older choruses are at the top, newer at the bottom

### Left Branches

Nodes that project to the left represent:
- **Agent spawns**: When agents are created
- **Tool actions**: When tools are used (web search, API calls, etc.)

### Right Branches

Nodes that project to the right represent:
- **Memory recalls**: When previous context is retrieved
- **Thinking**: Internal processing/thinking steps
- **Context management**: Background activities

### Edge Types

- **Solid lines**: Parent-child relationships
- **Dashed yellow lines**: Reference links (memory to referenced node)
- **Purple lines**: Merge relationships

## Common Workflows

### Workflow 1: Basic Conversation

1. Click "Run Chorus Cycle" to create initial chorus
2. Agents automatically spawn (information-gathering, relevance-management, memory-management)
3. Click "Tool Action" to simulate a tool being used
4. Click "Recall Memory" to retrieve previous context
5. Click "Run Chorus Cycle" again for next conversation turn

### Workflow 2: Adding Context

1. Double-click any node
2. Enter your message/context in the modal
3. Click "Send"
4. A new user message node appears connected to that node

### Workflow 3: Merging Branches

1. Shift+Click to select multiple nodes (2+)
2. Click "Merge Nodes"
3. A new chorus node is created combining the selected nodes
4. Merge edges show the relationship

### Workflow 4: Quick Demo

1. Click "Run Quick Demo"
2. Watch as the system automatically:
   - Creates initial chorus
   - Spawns agents
   - Performs tool actions
   - Recalls memories
   - Extracts thinking
   - Creates follow-up chorus

## Tips and Tricks

1. **Focus Depth**: Use scroll to "zoom in" on different parts of the conversation timeline
   - Scroll down to see recent messages large
   - Scroll up to see older messages large

2. **Multi-Select**: Hold Shift while clicking to build up a selection for merging

3. **Navigation**: Pan and zoom to explore large graphs
   - Use Ctrl+Wheel to zoom
   - Drag to pan around

4. **Node Details**: Hover over nodes to see full content (if truncated)
   - Nodes with media show a 📎 indicator

5. **Selection Feedback**: The control panel shows how many nodes are selected

## Keyboard Shortcuts

Currently, the following keyboard interactions are supported:
- **Shift+Click**: Multi-select nodes
- **Ctrl+Wheel**: Zoom (or Cmd+Wheel on Mac)
- **Wheel**: Adjust focus depth (node sizing)

## Troubleshooting

### Nodes are too small/large
- Use mouse wheel (without modifiers) to adjust focus depth
- This changes which nodes are large vs small

### Can't see all nodes
- Use pan (click and drag) to move around
- Use zoom (Ctrl+Wheel) to zoom out

### Button is disabled
- Check the button label - it often shows what's required
- "Spawn Agent" requires an active chorus
- "Merge Nodes" requires 2+ selected nodes
- Selection count is shown in the button

### Graph looks messy
- Click "Run Quick Demo" to see a clean example
- Start fresh by refreshing the page

## Next Steps

After familiarizing yourself with the basic interactions:
1. Try creating a complex conversation with multiple chorus cycles
2. Experiment with branching by spawning agents and tools
3. Use memory recalls to reference previous nodes
4. Merge multiple branches to see how they combine
5. Use the quick demo to see the full workflow

## Future Features

This is a proof-of-concept. Future versions may include:
- Real AI integration
- Export/import conversations
- Collaborative editing
- Advanced search
- Custom styling
- Animation timeline
- More keyboard shortcuts

