import test from "node:test";
import assert from "node:assert/strict";
import { script, append, lane } from "../src/scenario.ts";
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
  assert.equal(b.length, 19);
  assert.deepEqual(b[17].refs, [5]);
  assert.equal(append(b, [18, 18], "Merge", "invalid"), b);
  assert.equal(append(b, [20], "You", "invalid"), b);
  assert.deepEqual(append(b, [18, 19], "Merge", "AB").at(-1).parents, [18, 19]);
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
  assert.equal(memory(three).at(-2).until, 20);
  assert.equal(memory(three).at(-1).value, "Clear");
});
