const { spawn } = require("child_process");
const path = require("path");
const fs = require("fs");

const PYTHON_SCRIPT = path.resolve(__dirname, "../../scripts/predict_risk.py");
const TIMEOUT_MS = Number(process.env.ML_PREDICTION_TIMEOUT_MS) || 5000;

function runPythonPrediction(data) {
  return new Promise((resolve) => {
    if (!fs.existsSync(PYTHON_SCRIPT)) return resolve(null);
    const python = process.env.PYTHON_BIN || (process.platform === "win32" ? "python" : "python3");
    let proc;
    try {
      proc = spawn(python, [PYTHON_SCRIPT], { stdio: ["pipe", "pipe", "pipe"] });
    } catch (error) {
      console.error("ML service could not start", { code: error.code || "spawn_error" });
      return resolve(null);
    }
    let out = "";
    let err = "";
    let done = false;
    const finish = (value) => { if (!done) { done = true; clearTimeout(timer); resolve(value); } };
    const timer = setTimeout(() => { proc.kill("SIGKILL"); console.error("ML prediction timed out"); finish(null); }, TIMEOUT_MS);
    proc.stdout.on("data", (chunk) => { out += chunk.toString(); if (out.length > 65536) proc.kill("SIGKILL"); });
    proc.stderr.on("data", (chunk) => { err += chunk.toString(); });
    proc.on("error", (error) => { console.error("ML service process error", { code: error.code || "process_error" }); finish(null); });
    proc.on("close", (code) => {
      if (code !== 0) {
        console.warn("ML service unavailable", { code: code ?? "unknown", detail: err.slice(0, 300) });
        return finish(null);
      }
      try { const result = JSON.parse(out); finish(result && !result.error ? result : null); }
      catch { console.warn("ML service returned invalid output"); finish(null); }
    });
    proc.stdin.on("error", () => {});
    proc.stdin.end(JSON.stringify(data));
  });
}

function fallbackHeuristic(data) {
  let score = 0.15;
  const reasons = [];
  if (data.spo2 < 92) { score += 0.25; reasons.push("Low SpO2"); }
  else if (data.spo2 < 95) { score += 0.1; reasons.push("Borderline SpO2"); }
  if (data.systolicBP > 160) { score += 0.2; reasons.push("High blood pressure"); }
  else if (data.systolicBP > 140) { score += 0.1; reasons.push("Elevated blood pressure"); }
  if (data.bloodSugar > 250) { score += 0.2; reasons.push("High blood sugar"); }
  if (data.pregnant && data.systolicBP > 130) { score += 0.25; reasons.push("Pregnancy with high blood pressure"); }
  if (data.temperature > 38.5) { score += 0.1; reasons.push("Fever"); }
  if (data.age > 60 || data.age < 5) { score += 0.08; reasons.push("Age risk"); }
  if (data.fever && data.cough && data.breathlessness) { score += 0.15; reasons.push("Respiratory symptoms"); }
  const riskProbability = Math.min(score, 0.95);
  return { riskCategory: riskProbability > 0.6 ? "Red" : riskProbability > 0.3 ? "Yellow" : "Green", topFeatures: reasons.slice(0, 3).map((feature) => ({ feature })), source: "rule_fallback" };
}

async function predictRisk(data) {
  const ml = await runPythonPrediction(data);
  if (ml && ["Green", "Yellow", "Red"].includes(ml.riskCategory)) return { ...ml, source: "ml_model" };
  return fallbackHeuristic(data);
}

module.exports = { predictRisk, runPythonPrediction, fallbackHeuristic };
