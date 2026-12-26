/* Run with: node --test */
const test = require("node:test");
const assert = require("node:assert");
const R = require("./rules.js");

const base = { who: "person", outcome: "refused", lender: "digital", decider: "machine", bureau: "no", consent: "no", reasons: "no" };
const at = (x) => ({ ...base, ...x });
const find = (x, id) => R.assess(at(x)).findings.find((f) => f.id === id);
const dates = { today: "2026-12-28", decided: "2026-12-21" };

test("a result needs every answer, unless the case stops early", () => {
  assert.equal(R.ready({}), false);
  assert.equal(R.ready({ ...base, consent: undefined }), false);
  assert.equal(R.ready(base), true);
  assert.equal(R.ready({ who: "company" }), true);
  assert.equal(R.ready({ outcome: "waiting" }), true);
});

test("companies and undecided applications get no letter and no steps", () => {
  for (const x of [{ who: "company" }, { outcome: "waiting" }]) {
    assert.equal(R.assess(at(x)).applies, "outside");
    assert.equal(R.letterText(at(x), dates), "");
    assert.equal(R.steps(at(x), dates).length, 0);
  }
});

test("section 37 falls away where a person really decided", () => {
  assert.equal(R.assess(at({ decider: "person" })).applies, "unlikely");
  assert.equal(find({ decider: "person" }, "safeguards"), undefined);
  assert.ok(!R.letterText(at({ decider: "person" }), dates).includes("section 37"));
});

test("a rubber stamp is arguable and is marked as my reading", () => {
  assert.equal(R.assess(at({ decider: "relay" })).applies, "arguable");
  assert.equal(find({ decider: "relay" }, "rubber-stamp").basis, "argued");
});

test("consent never removes the safeguards, and the lender must prove it", () => {
  assert.ok(find({ consent: "yes" }, "safeguards"));
  assert.equal(find({ consent: "yes" }, "safeguards-stay").basis, "argued");
  assert.equal(find({ consent: "no" }, "consent-proof").basis, "express");
  assert.ok(R.letterText(at({ consent: "yes" }), dates).includes("disapplies only subsection (1)"));
});

test("a right to reasons under section 37 is never shown as express", () => {
  assert.equal(find({}, "reasons-contest").basis, "argued");
});

test("rules about loans that are 'declined' are only argued for a worse offer", () => {
  assert.equal(find({ bureau: "yes" }, "bureau-reason").basis, "express");
  assert.equal(find({ bureau: "yes", outcome: "worse" }, "bureau-reason").basis, "argued");
  assert.equal(find({ lender: "cbn" }, "cbn-reason").basis, "express");
  assert.equal(find({ lender: "cbn", outcome: "worse" }, "cbn-reason").basis, "argued");
});

test("the Central Bank rule is not used against lenders it does not license", () => {
  assert.equal(find({ lender: "digital" }, "cbn-reason"), undefined);
  assert.ok(!R.letterText(at({ lender: "digital" }), dates).includes("Central Bank"));
});

test("a loan app owes notice but no reason, unless a credit report was used", () => {
  assert.equal(find({}, "digital-notice").basis, "express");
  assert.equal(find({}, "digital-no-reason").basis, "gap");
  assert.equal(find({ bureau: "yes" }, "digital-no-reason"), undefined);
});

test("dates leave out weekends and the first day", () => {
  assert.equal(R.addWorkingDays("2026-12-18", 1), "2026-12-21");
  assert.equal(R.addWorkingDays("2026-11-10", 15), "2026-12-01");
  assert.equal(R.addDays("2026-12-28", 14), "2027-01-11");
  assert.equal(R.longDate("2026-12-01"), "1 December 2026");
});

test("every combination of answers gives a sound result", () => {
  const options = (id) => R.QUESTIONS.find((q) => q.id === id).options.map((o) => o[0]);
  let n = 0;
  for (const outcome of ["refused", "worse"]) for (const lender of options("lender"))
  for (const decider of options("decider")) for (const bureau of options("bureau"))
  for (const consent of options("consent")) for (const reasons of options("reasons")) {
    const a = { who: "person", outcome, lender, decider, bureau, consent, reasons };
    const { applies, findings } = R.assess(a);
    const ids = findings.map((f) => f.id);
    assert.equal(new Set(ids).size, ids.length, "a point appears twice");
    for (const f of findings) assert.ok(f.title && f.text && f.cite && ["express", "argued", "gap"].includes(f.basis));

    for (const d of [{}, dates]) {
      const letter = R.letterText(a, d);
      const all = letter + JSON.stringify(findings) + JSON.stringify(R.steps(a, d));
      assert.ok(!/undefined|null,null|NaN|\.\.|  |[\u2013\u2014]/.test(all.replace(/"cite":null/g, "")), "stray text");
      assert.equal(letter.includes("section 37"), applies !== "unlikely");
      assert.equal(letter.includes("Give me your reasons"), reasons !== "yes");
      if (letter.includes("5.2.10")) assert.ok(ids.includes("cbn-reason"));
      if (letter.includes("9(6)(c)")) assert.ok(ids.includes("bureau-reason"));
    }
    n++;
  }
  assert.equal(n, 648);
});
