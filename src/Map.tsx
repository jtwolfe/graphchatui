import { useEffect, useRef, useState } from "react";
import {
  Background,
  BaseEdge,
  type EdgeProps,
  ReactFlow,
  Handle,
  Position,
  useReactFlow,
  MarkerType,
  type Node,
  type Edge,
  type NodeProps,
} from "@xyflow/react";
import {
  Orbit,
  UserRound,
  Telescope,
  Calculator,
  ShieldCheck,
  Terminal,
  Brain,
  GitMerge,
  NotebookText,
  Maximize,
  Minus,
  Plus,
  Scan,
  Link2,
  Check,
} from "lucide-react";
import { citations, lane, type Entry } from "./scenario";
import sky from "./sky.svg";
const icons = {
  You: UserRound,
  Chorus: Orbit,
  Scout: Telescope,
  Planner: Calculator,
  Verifier: ShieldCheck,
  Tool: Terminal,
  Memory: Brain,
  Summary: NotebookText,
  Merge: GitMerge,
};
export function Badge({ entry }: { entry: Entry }) {
  const Icon = icons[entry.role];
  return (
    <span className={"badge " + entry.role}>
      <Icon size={17} />
    </span>
  );
}
type GraphNode = Node<{
  entry: Entry;
  focus: boolean;
  picked: boolean;
  select: (id: number, multi: boolean) => void;
  inspect: (id: number) => void;
}>;
const ports = {
  t: Position.Top,
  b: Position.Bottom,
  l: Position.Left,
  r: Position.Right,
};
function Card({
  data: { entry: e, focus, picked, select, inspect },
  id,
}: NodeProps<GraphNode>) {
  const references = citations(e);
  return (
    <div
      className={
        "card " +
        e.role +
        (e.to ? " dispatch" : "") +
        (e.title === "Final answer" ? " final" : "") +
        (focus ? " focus" : "") +
        (picked ? " picked" : "")
      }
    >
      {Object.entries(ports).map(([k, position]) => (
        <Handle
          key={k}
          id={k}
          position={position}
          type={k === "t" ? "target" : "source"}
        />
      ))}
      <Handle id="left" type="target" position={Position.Left} />
      <Handle id="right" type="target" position={Position.Right} />
      <button
        tabIndex={focus ? 0 : -1}
        className="body"
        aria-label={"Focus " + id + " " + e.title}
        onClick={(ev) => select(+id, ev.shiftKey)}
        onDoubleClick={() => inspect(+id)}
      >
        {e.image && (
          <img
            alt={
              e.image === "sky"
                ? "Illustrated mountain observatory at dusk"
                : "Local attachment"
            }
            src={e.image === "sky" ? sky : e.image}
          />
        )}
        <span className="by">
          <Badge entry={e} />
          {e.role}
          {e.agent && <small>· {e.agent}</small>}
          <small className="number">#{id}</small>
        </span>
        {e.role !== "You" && <strong>{e.title}</strong>}
        <span className="excerpt">{e.text}</span>
      </button>
      <button
        tabIndex={focus ? 0 : -1}
        className="mark"
        aria-label={"Select " + id}
        aria-pressed={picked}
        title="Select for merge or reference"
        onClick={() => select(+id, true)}
      >
        {picked && <Check size={13} />}
      </button>
      <button
        tabIndex={focus ? 0 : -1}
        className="detail"
        title="Read message and sources"
        onClick={() => inspect(+id)}
        aria-label={"Details " + id}
      >
        {references.length ? (
          <>
            <Link2 size={12} /> {references.length}
          </>
        ) : (
          "•••"
        )}
      </button>
    </div>
  );
}
// Give non-adjacent links a track in the gutter instead of crossing intervening cards.
function GutterEdge({
  sourceX: x,
  sourceY: y,
  targetX: tx,
  targetY: ty,
  style,
  markerEnd,
  data,
}: EdgeProps) {
  const track = Number(data!.track);
  const end = tx + Number(data!.inset);
  const start = x + Number(data!.inset);
  const a = y + Number(data!.gap),
    b = ty - Number(data!.gap);
  const path = `M${start} ${y} V${a} H${track} V${b} H${end} V${ty}`;
  return (
    <BaseEdge
      path={path}
      style={style}
      markerEnd={markerEnd}
      interactionWidth={0}
    />
  );
}
const edgeTypes = { gutter: GutterEdge };
const nodeTypes = { entry: Card };
type Props = {
  entries: Entry[];
  active: number;
  picks: number[];
  select: (id: number, multi: boolean) => void;
  inspect: (id: number) => void;
  revision: number;
  pause: () => void;
};
function geometry(e: Entry) {
  const side = lane(e.role),
    width = side ? 252 : 344,
    height =
      (e.role === "You" ? 128 : e.title === "Final answer" ? 220 : 152) +
      (e.image ? 98 : 0);
  return {
    width,
    height,
    position: { x: side * 356 - width / 2, y: e.row * 184 + (e.row ? 74 : 0) },
  };
}
export default function Map({
  entries,
  active,
  picks,
  select,
  inspect,
  revision,
  pause,
}: Props) {
  const flow = useReactFlow();
  const ref = useRef<HTMLDivElement>(null);
  const [zoom, setZoom] = useState(1);
  const [size, resize] = useState([0, 0]);
  useEffect(() => {
    const observer = new ResizeObserver(([r]) =>
      resize([r.contentRect.width, r.contentRect.height]),
    );
    observer.observe(ref.current!);
    return () => observer.disconnect();
  }, []);
  const [width, height] = size;
  const nodes: GraphNode[] = entries.map((entry, i) => ({
    id: String(i + 1),
    type: "entry",
    ...geometry(entry),
    data: {
      entry,
      focus: active === i + 1,
      picked: picks.includes(i + 1),
      select,
      inspect,
    },
  }));
  // Rows stay fixed during playback, including earlier branches with an image.
  const compact = width < 800;
  let offset = 0;
  nodes.forEach((node, i) => {
    if (compact) {
      node.position.y = offset;
      node.position.x = lane(entries[i].role) * 40 - node.width! / 2;
      offset += node.height! + 32;
      return;
    }
    node.position.y += offset;
    if (entries[i].title === "Final answer") offset += 68;
    if (i && entries[i].image) offset += 100;
  });
  const edges: Edge[] = [];
  entries.forEach((e, i) => {
    const link = (id: number, reference: boolean, slot: number) => {
      const from = entries[id - 1],
        same = !compact && from.row === e.row,
        right = lane(from.role) < lane(e.role);
      const distant = compact ? i + 1 - id > 1 : e.row - from.row > 1;
      const highlighted = active === i + 1 || active === id;
      const side = lane(e.role) || lane(from.role) || 1;
      const track =
        side * (compact ? 178 + (slot % 3) * 4 : 188 + (slot % 4) * 9);
      const handoff = !!e.to && !reference;
      const color = handoff
        ? "#cf7909"
        : reference
          ? "#8751aa"
          : lane(e.role) > 0
            ? "#ac8ae9"
            : lane(e.role) < 0
              ? "#30a695"
              : "#788de4";
      edges.push({
        id: id + "-" + i + "-" + reference,
        className:
          (handoff ? "handoff " : "") +
          (i === entries.length - 1 ? "incoming" : ""),
        source: String(id),
        target: String(i + 1),
        sourceHandle: same ? (right ? "r" : "l") : "b",
        targetHandle: same ? (right ? "left" : "right") : "t",
        type: same ? "straight" : distant ? "gutter" : "default",
        data: distant
          ? {
              track,
              inset: (reference ? side : -side) * (22 + (slot % 5) * 23),
              gap: 11 + (slot % 4) * 4,
            }
          : undefined,
        style: {
          stroke: color,
          strokeLinejoin: "round",
          opacity: reference && !highlighted ? 0.42 : 1,
          strokeWidth: handoff ? 2.6 : reference ? 1.65 : 2,
          strokeDasharray: reference ? "5 5" : undefined,
        },
        markerEnd: { type: MarkerType.ArrowClosed, color },
        zIndex: reference ? -2 : -1,
      });
    };
    e.parents.forEach((id, slot) => link(id, false, slot));
    citations(e).forEach((id, slot) => link(id, true, slot));
  });
  const target = nodes[active - 1];
  const y = target.position.y + target.height! / 2;
  const fitted =
    width >= 800
      ? Math.min(1, (width - 44) / 964)
      : Math.min(1, (width - 8) / 378);
  const centerX = 0;
  const centerY = Math.max(
    active <= 2 && height > 470
      ? 0
      : target.data.entry.title === "Final answer" && height > 520
        ? y - (height * 0.12) / fitted
        : y,
    (height / 2 - 22) / fitted,
  );
  const duration = window.matchMedia("(prefers-reduced-motion: reduce)").matches
    ? 0
    : 200;
  useEffect(() => {
    if (width && height)
      void flow.setCenter(centerX, centerY, {
        zoom: fitted,
        duration: revision ? duration : 0,
      });
  }, [flow, centerX, centerY, width, height, fitted, revision, duration]);
  return (
    <div className="map" ref={ref}>
      <ReactFlow
        nodes={nodes}
        edges={edges}
        nodeTypes={nodeTypes}
        edgeTypes={edgeTypes}
        zoomOnDoubleClick={false}
        nodesDraggable={false}
        nodesConnectable={false}
        elementsSelectable={false}
        nodesFocusable={false}
        edgesFocusable={false}
        minZoom={0.06}
        maxZoom={1.6}
        onMove={(_, v) => setZoom(v.zoom)}
        onMoveStart={(event) => {
          if (event) pause();
        }}
        attributionPosition="bottom-left"
      >
        <Background gap={22} size={1.35} color="#c5cddd" />
      </ReactFlow>
      <div className="zoom">
        <button
          title="Zoom out"
          aria-label="Zoom out"
          onClick={() => {
            pause();
            flow.zoomOut({ duration });
          }}
        >
          <Minus />
        </button>
        <small>{Math.round(zoom * 100)}%</small>
        <button
          title="Zoom in"
          aria-label="Zoom in"
          onClick={() => {
            pause();
            flow.zoomIn({ duration });
          }}
        >
          <Plus />
        </button>
        <button
          title="Fit graph"
          aria-label="Fit graph"
          onClick={() => {
            pause();
            flow.fitView({ padding: 0.08, duration, minZoom: 0.06 });
          }}
        >
          <Maximize />
        </button>
        <button
          title="Center current step"
          aria-label="Center current step"
          onClick={() => {
            pause();
            flow.setCenter(centerX, centerY, { zoom: fitted, duration });
          }}
        >
          <Scan />
        </button>
      </div>
    </div>
  );
}
