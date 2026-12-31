import { useLayoutEffect, useRef, useState } from "react";
import type { Fact } from "./memory";
import type { Entry } from "./scenario";

type Props = { entries: Entry[]; results: Fact[]; visit: (id: number) => void };
export default function MemoryGraph({ entries, results, visit }: Props) {
  const [focus, setFocus] = useState(0);
  const [episode, select] = useState(0);
  const fact =
    results.find((f) => f.from === focus) ??
    results.find((f) => f.until) ??
    results[0];
  const layer = useRef<SVGSVGElement>(null);
  // Route relationships between measured buttons, including wrapped rows on phones.
  useLayoutEffect(() => {
    const svg = layer.current;
    const root = svg?.parentElement;
    if (!svg || !root) return;
    const draw = () => {
      const origin = svg.getBoundingClientRect();
      const [entities, facts, episodes] = root.querySelectorAll(".vertices");
      const chosen = (group: Element) =>
        group.querySelector('[aria-pressed="true"]')!;
      svg.replaceChildren();
      function connect(a: Element, b: Element, selected: boolean) {
        const x = a.getBoundingClientRect(),
          y = b.getBoundingClientRect();
        const start = x.left + x.width / 2 - origin.left,
          end = y.left + y.width / 2 - origin.left;
        const top = x.bottom - origin.top,
          bottom = y.top - origin.top,
          mid = top + (bottom - top) * 0.45;
        const path = document.createElementNS(
          "http://www.w3.org/2000/svg",
          "path",
        );
        path.setAttribute(
          "d",
          `M ${start} ${top} C ${start} ${mid}, ${end} ${mid}, ${end} ${bottom}`,
        );
        path.setAttribute("stroke", selected ? "#6858ce" : "#b4aed8");
        path.setAttribute("stroke-width", selected ? "2" : "1.2");
        svg!.append(path);
      }
      const value = root.querySelector(".fact")!;
      facts
        .querySelectorAll("button")
        .forEach((node) =>
          connect(chosen(entities), node, node === chosen(facts)),
        );
      connect(chosen(facts), value, true);
      episodes
        .querySelectorAll("button")
        .forEach((node) => connect(value, node, node === chosen(episodes)));
      connect(chosen(episodes), root.querySelector(".episode")!, true);
    };
    draw();
    const observer = new ResizeObserver(draw);
    observer.observe(root);
    return () => observer.disconnect();
  });
  if (!fact) return null;
  function choose(id: number) {
    setFocus(id);
    select(0);
  }
  const previous = results.find((f) => f.until === fact.from);
  const next = results.find((f) => f.from === fact.until);
  const reads = entries.flatMap((e, i) =>
    e.recall && e.refs?.includes(fact.from) ? [i + 1] : [],
  );
  const links = [...new Set([...fact.sources, ...reads])];
  const id = links.includes(episode) ? episode : fact.from;
  const source = entries[id - 1];
  const related = results.filter(
    (f) =>
      f !== fact && (f.sources.includes(id) || source.refs?.includes(f.from)),
  );
  return (
    <section className="knowledge" aria-label="Memory graph">
      <div className="vertices">
        {[...new Set(results.map((f) => f.entity))].map((name) => (
          <button
            key={name}
            aria-pressed={fact.entity === name}
            onClick={() => choose(results.find((f) => f.entity === name)!.from)}
          >
            {name}
          </button>
        ))}
      </div>
      <div className="wire">
        <span>has facts</span>
      </div>
      <div className="vertices">
        {results
          .filter((f) => f.entity === fact.entity)
          .map((f) => (
            <button
              key={f.from}
              aria-pressed={fact.from === f.from}
              onClick={() => choose(f.from)}
            >
              {f.key} · #{f.from}
            </button>
          ))}
      </div>
      <div key={"f" + fact.from} className="fact">
        <small>
          {fact.writers.join(" + ")} · From #{fact.from} ·{" "}
          {fact.until ? "Superseded at #" + fact.until : "Current"}
        </small>
        <h3>
          {fact.entity} → {fact.key} → {fact.value}
        </h3>
        {previous && (
          <button onClick={() => choose(previous.from)}>
            ← Previous #{previous.from}
          </button>
        )}
        {next && (
          <button onClick={() => choose(next.from)}>
            Replacement #{next.from} →
          </button>
        )}
      </div>
      <div className="wire">
        <span>evidence & recall</span>
      </div>
      <div className="vertices">
        {links.map((n) => (
          <button key={n} aria-pressed={id === n} onClick={() => select(n)}>
            #{n}{" "}
            {reads.includes(n)
              ? entries[n - 1].agent + " read"
              : entries[n - 1].title}
          </button>
        ))}
      </div>
      <div key={"e" + id} className="episode">
        <small>
          Episode #{id} · {source.agent ?? source.role}
        </small>
        <p>{source.text}</p>
        <button className="primary" onClick={() => visit(id)}>
          Show #{id} on map
        </button>
        {related.length > 0 && (
          <>
            <p>Connected facts</p>
            {related.map((f) => (
              <button
                className="chip"
                key={f.from}
                onClick={() => choose(f.from)}
              >
                {f.entity} · {f.key} #{f.from}
              </button>
            ))}
          </>
        )}
      </div>
      <svg
        aria-hidden="true"
        className="relationships"
        ref={layer}
        fill="none"
      />
    </section>
  );
}
