const test = require("node:test");
const assert = require("node:assert/strict");
const { validateTriageInput, normalizeTriageInput } = require("../src/services/validateTriageInput");
const { runHybridTriage } = require("../src/services/hybridTriageService");

test("synthetic routine patient completes triage and identifies its actual source", async () => {
  const sample = { age: 28, gender: "female", pregnant: false, systolicBP: 118, diastolicBP: 76, bloodSugar: 104, temperature: 36.8, spo2: 98, heartRate: 78, symptomDuration: 2, symptoms: ["cough"] };
  assert.deepEqual(validateTriageInput(sample).errors, []);
  const result = await runHybridTriage(normalizeTriageInput(sample));
  assert.ok(["ml_model", "rule_fallback"].includes(result.predictionSource));
  assert.ok(["Green", "Yellow", "Red"].includes(result.riskCategory));
  assert.equal(result.riskProbability, null, "uncalibrated confidence must not be reported");
  assert.equal(typeof result.recommendedAction, "string");
  assert.ok(result.warning.includes("not a"));
});

test("synthetic invalid and unexpected inputs are rejected", () => {
  assert.ok(validateTriageInput({}).errors.some((e) => e.includes("Missing required field")));
  assert.ok(validateTriageInput({ age: "28" }).errors.some((e) => e.includes("age")));
  assert.ok(validateTriageInput({ spo2: 140 }).errors.some((e) => e.includes("spo2")));
  assert.ok(validateTriageInput({ unknownClinicalField: 1 }).errors.some((e) => e.includes("Unexpected field")));
  assert.ok(validateTriageInput({ symptoms: ["invented"] }).errors.some((e) => e.includes("symptoms")));
});

test("synthetic emergency vital signs use the safety rule layer", async () => {
  const input = normalizeTriageInput({ age: 42, spo2: 86 });
  const result = await runHybridTriage(input);
  assert.equal(result.predictionSource, "safety_rule");
  assert.equal(result.riskCategory, "Critical");
  assert.match(result.recommendedAction, /hospital immediately/i);
});
