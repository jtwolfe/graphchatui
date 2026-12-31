import type { Entry } from "./scenario.ts";
export type Fact = {
  run: string;
  entity: string;
  key: string;
  value: string;
  from: number;
  until?: number;
  sources: number[];
  writers: string[];
};
export function memory(entries: Entry[], run = "Pine Ridge") {
  const facts: Fact[] = [];
  entries.forEach(({ write, agent = "You", refs = [] }, i) => {
    if (!write) return;
    const [entity, key, value] = write;
    const old = facts.find(
      (f) => f.entity === entity && f.key === key && !f.until,
    );
    const sources = [i + 1, ...refs];
    if (old && old.value.toLowerCase() === value.toLowerCase()) {
      old.sources = [...new Set([...old.sources, ...sources])];
      old.writers = [...new Set([...old.writers, agent])];
      return;
    }
    if (old) old.until = i + 1;
    facts.push({
      run,
      entity,
      key,
      value,
      from: i + 1,
      sources,
      writers: [agent],
    });
  });
  return facts;
}
export function search(
  facts: Fact[],
  query: string,
  writer: string,
  history: boolean,
  run = "Pine Ridge",
) {
  const terms = query.toLowerCase().trim().split(/\s+/);
  return facts.filter(
    (f) =>
      f.run === run &&
      (history || !f.until) &&
      (!writer || f.writers.includes(writer)) &&
      terms.every((term) =>
        [f.entity, f.key, f.value].join(" ").toLowerCase().includes(term),
      ),
  );
}
