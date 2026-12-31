import { useEffect, useRef, useState } from "react";
import { ReactFlowProvider } from "@xyflow/react";
import {
  Users,
  Workflow,
  Brain,
  Play,
  Pause,
  RotateCcw,
  StepForward,
  StepBack,
  Send,
  ImagePlus,
  HelpCircle,
  X,
  GitBranch,
  Link2,
  GitMerge,
  List,
  ChevronRight,
  Download,
} from "lucide-react";
import Map, { Badge } from "./Map";
import {
  citations,
  roster,
  statuses,
  append,
  script,
  type Entry,
  type Role,
} from "./scenario";
import { memory, search } from "./memory";
import MemoryGraph from "./MemoryGraph";
import sky from "./sky.svg";

function MemoryPanel({
  entries,
  visit,
}: {
  entries: Entry[];
  visit: (id: number) => void;
}) {
  const [query, setQuery] = useState("");
  const [writer, setWriter] = useState("");
  const [history, setHistory] = useState(true);
  const facts = memory(entries);
  const results = search(facts, query, writer, history);
  return (
    <>
      <p>
        Explore an entity, choose a fact, then open a source or recall episode.
      </p>
      <div className="filters">
        <input
          type="search"
          placeholder="Find an entity or fact"
          aria-label="Search memory"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
        />
        <select
          aria-label="Written by"
          value={writer}
          onChange={(e) => setWriter(e.target.value)}
        >
          <option value="">All writers</option>
          {[...new Set(facts.flatMap((f) => f.writers))].map((a) => (
            <option key={a}>{a}</option>
          ))}
        </select>
      </div>
      <label>
        <input
          type="checkbox"
          checked={history}
          onChange={() => setHistory(!history)}
        />{" "}
        Include superseded facts
      </label>
      <MemoryGraph results={results} entries={entries} visit={visit} />{" "}
      <details>
        <summary>All matching records ({results.length})</summary>
        {results.map((f) => (
          <article key={f.from}>
            <small>
              {f.writers.join(", ")} ·{" "}
              {f.until ? "Superseded at #" + f.until : "Current"} · From #
              {f.from}
            </small>
            <h3>
              {f.entity} → {f.key} → {f.value}
            </h3>
            {f.sources.map((id) => (
              <button className="chip" key={id} onClick={() => visit(id)}>
                #{id} {entries[id - 1].title} <ChevronRight />
              </button>
            ))}
          </article>
        ))}
      </details>
      {!results.length && <p>No matching facts at this step.</p>}
    </>
  );
}
export default function App() {
  const [story, setStory] = useState(script);
  const [count, setCount] = useState(6);
  const [active, setActive] = useState(2);
  const [revision, bump] = useState(0);
  const [playing, play] = useState(false);
  const [picks, pick] = useState<number[]>([]);
  const [message, write] = useState("");
  const [image, attach] = useState<string>();
  const [mode, choose] = useState<Role>("You");
  const [panel, open] = useState("");
  const dialog = useRef<HTMLDialogElement>(null);
  const input = useRef<HTMLTextAreaElement>(null);
  const reading = useRef<FileReader | null>(null);
  const entries = story.slice(0, count);
  const current = entries[active - 1];
  const finished = count === story.length;
  const edited = story !== script;
  const pause = () => play(false);
  function visit(id: number) {
    pause();
    setActive(id);
    bump((v) => v + 1);
    open("");
  }
  function show(name: string) {
    pause();
    open(name);
  }
  function select(id: number, multi: boolean) {
    if (!multi) return visit(id);
    pause();
    pick((p) => (p.includes(id) ? p.filter((n) => n !== id) : [...p, id]));
  }
  function seek(id: number) {
    setCount(id);
    visit(id);
    pick([]);
  }
  useEffect(() => {
    if (!playing) return;
    const timer = setTimeout(
      () => {
        setCount(count + 1);
        setActive(count + 1);
        bump((v) => v + 1);
        if (count + 1 === story.length) play(false);
      },
      story[count - 1].role === "You" || story[count - 1].role === "Chorus"
        ? 3600
        : 2300,
    );
    return () => clearTimeout(timer);
  }, [playing, count, story]);
  useEffect(() => {
    if (panel && dialog.current) {
      const modal = dialog.current;
      modal.showModal();
      modal.scrollTop = 0;
      if (panel === "Timeline")
        modal.querySelector(".current")?.scrollIntoView({ block: "center" });
    } else dialog.current?.close();
  }, [panel]);
  useEffect(() => {
    document
      .querySelector(".rail .current")
      ?.scrollIntoView({ block: "nearest" });
  }, [active]);
  function send(merge = false) {
    const refs = picks.filter((n) => n !== active);
    if (reading.current) return;
    const next = append(
      entries,
      merge ? picks : [active],
      merge ? "Merge" : mode,
      merge
        ? message.trim() ||
            "Combined " +
              picks
                .map((id) => "#" + id + " " + entries[id - 1].title)
                .join(" + ")
        : message,
      merge ? [] : refs,
      image,
    );
    if (next === entries) return;
    if (
      edited &&
      !finished &&
      !confirm("Replace the remaining steps in your custom run?")
    )
      return;
    setStory(next);
    seek(next.length);
    write("");
    attach(undefined);
    choose("You");
  }
  function reset() {
    if (
      edited &&
      !confirm("Discard your branches and restore the original walkthrough?")
    )
      return;
    write("");
    attach(undefined);
    choose("You");
    reading.current?.abort();
    reading.current = null;
    setStory(script);
    seek(1);
  }
  const state = statuses(entries);
  const timeline = (
    <div className="timeline">
      {entries.map((e, i) => (
        <button
          key={i}
          className={active === i + 1 ? "current" : ""}
          aria-current={active === i + 1 ? "step" : undefined}
          onClick={() => visit(i + 1)}
        >
          <Badge entry={e} />
          <span>
            <b>{e.role}</b>
            <small>{e.title}</small>
          </span>
          <small>{String(i + 1).padStart(2, "0")}</small>
        </button>
      ))}
    </div>
  );
  return (
    <ReactFlowProvider>
      <header>
        <div className="logo">
          <Workflow />
        </div>
        <h1>Graph Chat</h1>
        <span className="sim">Simulation</span>
        <span className="spacer" />
        <button
          aria-label="Team and tools"
          onClick={() => show("Team and tools")}
        >
          <Users />
          <span>Team</span>
        </button>
        <button onClick={() => show("Run memory")} aria-label="Run memory">
          <Brain />
          <span>Memory</span>
          <b>{memory(entries).filter((f) => !f.until).length}</b>
        </button>
        <button onClick={() => show("How to explore")} aria-label="Guide">
          <HelpCircle />
          <span>Guide</span>
        </button>
      </header>
      <main>
        <section className="rail">
          <div className="player">
            <div className="eyebrow">
              <span>{edited ? "Custom run" : "Quick demo"}</span>
              <span>
                {count} / {story.length}
              </span>
            </div>
            <h2>Night at the observatory</h2>
            <div className="progress">
              <input
                aria-label="Playback position"
                type="range"
                min="1"
                max={story.length}
                value={count}
                onChange={(e) => seek(+e.target.value)}
              />
              <div style={{ width: (count / story.length) * 100 + "%" }} />
            </div>
            <div className="buttons">
              <button
                className="primary"
                onClick={() => {
                  if (finished) seek(1);
                  pick([]);
                  play(!playing);
                }}
              >
                {playing ? <Pause /> : <Play fill="currentColor" />}
                {playing ? "Pause" : finished ? "Replay" : "Play"}
              </button>
              <button
                aria-label="Previous step"
                title="Previous step"
                disabled={count === 1}
                onClick={() => seek(count - 1)}
              >
                <StepBack />
              </button>
              <button
                aria-label="Next step"
                title="Next step"
                disabled={finished}
                onClick={() => seek(count + 1)}
              >
                <StepForward />
              </button>
              <button
                aria-label="Reset demo"
                title="Reset demo"
                onClick={reset}
              >
                <RotateCcw />
              </button>
              <button
                className="mobile"
                aria-label="Timeline"
                onClick={() => show("Timeline")}
              >
                <List />
              </button>
            </div>
          </div>
          <div className="eyebrow heading">Activity</div>
          {timeline}
          <div className="tip">
            Select cards with the corner squares to reference or merge them.
          </div>
        </section>
        <section className="work">
          <div className="crew" aria-label="Simulated tasks">
            {Object.entries(state).map(([name, status]) => (
              <button key={name} onClick={() => show("Team and tools")}>
                {name}
                <small key={status} className={status}>
                  {status}
                </small>
              </button>
            ))}
          </div>
          <div className="lanes">
            <span>Agents & tools</span>
            <span>Conversation</span>
            <span>Memory & context</span>
          </div>
          <Map
            {...{ entries, active, picks, select, revision, pause }}
            inspect={(id) => {
              visit(id);
              show("Step details");
            }}
          />
          <div className="composer">
            <div className="context">
              <button
                onClick={() => show("Step details")}
                aria-label={"Read step " + active + " details"}
                title="Read selected step"
              >
                <Badge entry={current} />
                <strong aria-live="polite">
                  #{active} {current.title}
                </strong>
                <ChevronRight />
              </button>
              {picks.length > 0 && (
                <>
                  <button
                    className="chip"
                    aria-label={"Clear " + picks.length + " selected cards"}
                    onClick={() => pick([])}
                  >
                    <Link2 />
                    {picks.length} selected
                    <X />
                  </button>
                  <button
                    disabled={picks.length < 2}
                    onClick={() => send(true)}
                  >
                    <GitMerge />
                    Merge
                  </button>
                </>
              )}
            </div>
            <form
              onSubmit={(e) => {
                e.preventDefault();
                send();
              }}
            >
              <GitBranch />
              <select
                aria-label="Branch type"
                value={mode}
                onFocus={pause}
                onChange={(e) => choose(e.target.value as Role)}
              >
                {[
                  "You",
                  "Chorus",
                  "Scout",
                  "Planner",
                  "Verifier",
                  "Tool",
                  "Memory",
                  "Summary",
                ].map((a) => (
                  <option value={a} key={a}>
                    {a === "You" ? "Reply" : a}
                  </option>
                ))}
              </select>
              <textarea
                rows={Math.min(3, message.split("\n").length)}
                maxLength={1500}
                ref={input}
                aria-label="Message"
                placeholder={"Branch from #" + active + "…"}
                value={message}
                onFocus={pause}
                onChange={(e) => write(e.target.value)}
                onKeyDown={(e) => {
                  if (
                    e.key === "Enter" &&
                    !e.shiftKey &&
                    !e.nativeEvent.isComposing
                  ) {
                    e.preventDefault();
                    send();
                  }
                }}
              />
              {image ? (
                <button
                  type="button"
                  aria-label="Remove image"
                  onClick={() => attach(undefined)}
                >
                  <img alt="Attached" src={image} />
                  <X />
                </button>
              ) : (
                <label title="Attach local image" className="attach">
                  <ImagePlus />
                  <input
                    aria-label="Attach image"
                    type="file"
                    accept="image/png,image/jpeg,image/webp"
                    onClick={pause}
                    onChange={(e) => {
                      const file = e.target.files?.[0];
                      e.target.value = "";
                      if (!file) return;
                      if (
                        !["image/png", "image/jpeg", "image/webp"].includes(
                          file.type,
                        ) ||
                        file.size > 2000000
                      )
                        return show("Choose a PNG, JPEG or WebP up to 2 MB");
                      const reader = new FileReader();
                      reading.current?.abort();
                      reading.current = reader;
                      reader.onload = () => {
                        reading.current = null;
                        attach(String(reader.result));
                      };
                      reader.onerror = () => {
                        reading.current = null;
                        show("Could not read the selected image");
                      };
                      reader.readAsDataURL(file);
                    }}
                  />
                </label>
              )}
              <button
                className="primary"
                aria-label="Send"
                disabled={!message.trim()}
              >
                <Send />
              </button>
            </form>
            <small>
              {!finished ? "Edits replace future steps. " : ""}
              Simulated · No live tools or AI
            </small>
          </div>
        </section>
      </main>
      <dialog
        ref={dialog}
        onCancel={() => open("")}
        aria-label={panel || "Details"}
      >
        <div className="dialoghead">
          <h2>{panel}</h2>
          <button aria-label="Close" onClick={() => open("")}>
            <X />
          </button>
        </div>
        {panel === "Run memory" && (
          <MemoryPanel entries={entries} visit={visit} />
        )}
        {panel === "Team and tools" && (
          <>
            <p>
              Simulated tasks at step {count}. Gold arrows connect messages and
              replies. Solid lines show dependencies and dashed lines cite
              sources.
            </p>
            {Object.entries(roster).map(([name, job]) => (
              <article key={name}>
                <h3>
                  {name} · {state[name as keyof typeof state]}
                </h3>
                <p>{job}</p>
                {script
                  .filter((e) => e.role === "Tool" && e.agent === name)
                  .map((tool) => (
                    <code key={tool.title}>{tool.title}</code>
                  ))}
                {entries.map((e, i) =>
                  e.to && e.role === name ? (
                    <button
                      className="chip"
                      key={i}
                      onClick={() => visit(i + 1)}
                    >
                      #{i + 1} {e.title}
                    </button>
                  ) : null,
                )}
              </article>
            ))}
            <p>
              Tools replay local fixtures. Memory reads filter active facts by
              key. No agents or services run outside this page.
            </p>
          </>
        )}
        {panel === "Timeline" && timeline}
        {panel === "Step details" && (
          <>
            <div className="identity">
              <Badge entry={current} />#{active} · {current.role}
              {current.agent && " / " + current.agent}
            </div>
            <h3 className="step-title">{current.title}</h3>
            {current.image && (
              <img
                className="large"
                src={current.image === "sky" ? sky : current.image}
                alt="Step illustration"
              />
            )}
            <p className="full-text">{current.text}</p>
            {current.to && (
              <p>
                Direct message from {current.role} to {current.to}
              </p>
            )}
            {current.recall && (
              <small>
                {current.agent} recalled {current.recall.length} facts from this
                run.
              </small>
            )}
            <div className="sources">
              {[...current.parents, ...citations(current)].map((id) => (
                <button key={id} className="chip" onClick={() => visit(id)}>
                  {current.parents.includes(id) ? "Parent" : "Reference"} #{id}{" "}
                  {entries[id - 1].title}
                </button>
              ))}
            </div>
            <div className="buttons">
              <button
                className="primary"
                onClick={() => {
                  dialog.current?.close();
                  open("");
                  input.current?.focus();
                }}
              >
                Branch here
              </button>
              <button
                onClick={() => {
                  select(active, true);
                  open("");
                }}
              >
                {picks.includes(active) ? "Deselect" : "Select"}
              </button>
            </div>
          </>
        )}
        {panel === "How to explore" && (
          <>
            <p>
              Play continues from the preview. Reset starts at the request.
              Scout, Planner and Verifier follow a fictional script. All tools,
              results and public summaries are simulated.
            </p>
            <p>
              Drag the map or pinch to zoom. Use Activity to center a step. Open
              its title above the composer for the full text and sources. Solid
              lines connect parents, dashed lines cite evidence.
            </p>
            <p>
              Send a reply from any step to create a branch. Pick extra cards
              with their squares or Shift-click to cite them. Select two or more
              and press Merge to join them, optionally adding a message.
            </p>
            <p>
              Choose Memory to update the shared notebook. Editing keeps visible
              steps and replaces future playback. Reload clears your changes.
              Export includes all steps and attached images.
            </p>
            <a
              download="graph-chat.json"
              href={
                "data:application/json;charset=utf-8," +
                encodeURIComponent(JSON.stringify(story, null, 2))
              }
            >
              <Download /> Export run
            </a>
          </>
        )}
      </dialog>
    </ReactFlowProvider>
  );
}
