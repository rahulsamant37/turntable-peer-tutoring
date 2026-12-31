import { readFileSync } from "node:fs";
import assert from "node:assert/strict";
import vm from "node:vm";

const page = readFileSync(new URL("./index.html", import.meta.url), "utf8");
const { match, capacityGroup } = vm.runInNewContext(
  page.split('<script id="solver">')[1].split("</script>")[0] + "\n({match,capacityGroup})",
);
const students = Array.from({ length: 4 }, (_, i) => ({ topic: String(i) }));

// Check all legal plans, including the option of leaving each student waiting.
// Count seats first (16 points each), then favor early arrivals (8, 4, 2, 1).
function oracle(rows, used = 0, i = 0) {
  if (i === 4) return 0;
  let score = oracle(rows, used, i + 1);
  for (let j = 0; j < 3; j++) {
    if (rows[i] & (1 << j) && !(used & (1 << j)))
      score = Math.max(score, 16 + (8 >> i) + oracle(rows, used | (1 << j), i + 1));
  }
  return score;
}

for (let mask = 0; mask < 4096; mask++) {
  const rows = students.map((_, i) => (mask >> (3 * i)) & 7);
  const tutors = [0, 1, 2].map((j) => ({
    skills: students.filter((_, i) => rows[i] & (1 << j)).map((x) => x.topic),
  }));
  const plan = match(students, tutors);
  const used = plan.filter((x) => x !== -1);
  assert.equal(used.length, new Set(used).size);
  plan.forEach((j, i) => {
    if (j >= 0) assert.ok(rows[i] & (1 << j));
  });
  plan.forEach((j, i) => {
    if (j >= 0) return;
    const group = capacityGroup(students, tutors, plan, i);
    // Every reachable tutor is occupied. Exactly one request is unseated.
    assert.equal(group.people.length, group.tutors.length + 1);
    const reachable = tutors.flatMap((_, k) =>
      group.people.some((r) => rows[r] & (1 << k)) ? [k] : [],
    );
    assert.deepEqual(new Set(group.tutors), new Set(reachable));
  });
  assert.equal(
    plan.reduce((n, j, i) => (j < 0 ? n : n + 16 + (8 >> i)), 0),
    oracle(rows),
  );
}
assert.equal(match([], []).length, 0);
assert.equal(match(students, []).join(), "-1,-1,-1,-1");
console.log("All 4,096 four-student, three-tutor graphs passed, plus empty cases.");

// At the roster limit, the last student needs a chain through all 150 tutors.
const chain = Array.from({ length: 150 }, (_, i) => ({ topic: String(i) }));
const roster = chain.map((_, i) => ({
  skills: [String(i === 0 ? 149 : i - 1), ...(i < 149 ? [String(i)] : [])],
}));
assert.equal(match(chain, roster, false).at(-1), -1);
assert.deepEqual(Array.from(match(chain, roster)), chain.map((_, i) => (i + 1) % 150));
// A fully connected roster gives every student a unique seat.
const dense = chain.map(() => ({ skills: ["same"] }));
const densePlan = match(chain.map(() => ({ topic: "same" })), dense);
assert.equal(new Set(densePlan).size, 150);
assert.ok(densePlan.every((j) => j >= 0 && j < 150));
console.log("Both 150-student roster checks passed.");
