import test from "node:test";
import assert from "node:assert/strict";
import { script, citations, append, lane, statuses } from "../src/scenario.ts";
import { memory, search } from "../src/memory.ts";
test("Each step has a free slot and only depends on earlier evidence", () => {
  const occupied = new Set();
  script.forEach((e, i) => {
    const slot = e.row + ":" + lane(e.role);
    assert(!occupied.has(slot));
    occupied.add(slot);
    if (i) assert(e.parents.length);
    for (const id of [...e.parents, ...(e.refs ?? [])])
      assert(id > 0 && id <= i);
  });
  assert.equal(script.at(-1).parents.length, 2);
});
test("Branch, cite and merge without modifying other paths", () => {
  const a = append(script, [1], "You", "A", [5]);
  const b = append(a, [1], "You", "B");
  assert.equal(b.length, 42);
  assert.deepEqual(b[40].refs, [5]);
  assert.equal(append(b, [41, 41], "Merge", "invalid"), b);
  assert.equal(append(b, [43], "You", "invalid"), b);
  assert.deepEqual(append(b, [41, 42], "Merge", "AB").at(-1).parents, [41, 42]);
});
test("Versions rewind, matching writes retain evidence and scope", () => {
  const facts = memory(script);
  assert.equal(search(facts, "dome", "Scout", true).length, 2);
  assert.equal(search(facts, "dome", "Scout", false)[0].value, "8:30 pm");
  assert.equal(
    search(memory(script.slice(0, 7)), "dome", "", false)[0].value,
    "9 pm",
  );
  assert.equal(search(facts, "dome", "Planner", false).length, 0);
  assert.equal(search(facts, "", "", true, "other").length, 0);
  assert.deepEqual(
    search(facts, "group budget", "Planner", false)[0].sources,
    [1, 11],
  );
});
test("Notebook edits supersede only the previous notebook value", () => {
  const one = append(script, [1], "Memory", "Rain");
  const two = append(one, [1], "Memory", "rain");
  assert.equal(memory(two).length, memory(one).length);
  const three = append(two, [1], "Memory", "Clear");
  assert.equal(memory(three).at(-2).until, 43);
  assert.equal(memory(three).at(-1).value, "Clear");
});

test("Five turns, parallel assignments, handoffs and scoped recall", () => {
  assert.equal(script.filter((e) => e.role === "You").length, 5);
  assert.deepEqual(statuses(script.slice(0, 2)), {
    Scout: "Running",
    Planner: "Running",
    Verifier: "Waiting",
  });
  assert(Object.values(statuses(script)).every((s) => s === "Done"));
  assert.equal(script[15].to, script[14].role);
  assert.deepEqual(script[34].refs, [25, 26, 31, 33]);
  assert.equal(script[34].text.includes("Lower gate"), false);
  assert.deepEqual(
    search(memory(script), "total", "", false).map((f) => f.value),
    ["$114"],
  );
});

test("A parent that also supplied a fact remains provenance without a redundant edge", () => {
  const recall = script[34];
  assert(recall.refs.includes(33));
  assert.deepEqual(citations(recall), [25, 26, 31]);
  for (const entry of script) {
    const links = [...entry.parents, ...citations(entry)];
    assert.equal(new Set(links).size, links.length);
  }
});
