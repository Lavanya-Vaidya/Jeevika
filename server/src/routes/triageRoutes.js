const express = require("express");
const router = express.Router();
const { runHybridTriage } = require("../services/hybridTriageService");
const { generateDoctorSummary, toCopyableText } = require("../services/summaryService");
const { createEncounter, saveTriageToDb } = require("../db/patientStore");
const { getDb } = require("../db/schema");
const { optionalAuth, requireRole } = require("../middleware/auth");
const { validateTriageInput, normalizeTriageInput } = require("../services/validateTriageInput");

router.use(optionalAuth);

// POST /triage - Hybrid triage (rules + ML)
router.post("/", async (req, res) => {
  const body = req.body;
  const validation = validateTriageInput(body);
  if (validation.errors.length) return res.status(400).json({ error: "Invalid triage input", details: validation.errors });
  const vitals = normalizeTriageInput(body);

  let result;
  try {
    result = await runHybridTriage(vitals);
  } catch (err) {
    console.error("Hybrid triage processing failed", { name: err.name || "Error" });
    return res.status(503).json({ error: "Triage service unavailable", warning: "Unable to assess this case. Retry or follow local clinical protocol." });
  }

  const patientId = body.patientId || null;
  let encounterId = null;

  // Persist the encounter only when the caller supplies an existing patient ID.
  // Triage remains available if storage is unavailable; the response still returns.
  if (patientId) {
    try {
      const patient = getDb().prepare("SELECT id FROM Patient WHERE id = ?").get(patientId);
      if (patient) {
        encounterId = createEncounter(patientId);
        saveTriageToDb(patientId, encounterId, vitals, result);
      }
    } catch (storageError) {
      console.error("Unable to persist triage encounter", { code: storageError.code || "storage_error" });
    }
  }

  res.json({
    patientId,
    encounterId,
    riskLevel: result.riskLabel,
    riskCategory: result.riskCategory,
    riskProbability: result.riskProbability,
    predictionSource: result.predictionSource,
    warning: result.warning,
    reason: result.topContributingFactors,
    recommendedAction: result.recommendedAction,
    maternal: result.maternal,
    triggeredByRule: result.triggeredByRule,
  });
});

// POST /triage/summary - Doctor summary
router.post("/summary", (req, res) => {
  const { patient, vitals, triageResult, ruleTrigger, maternalResult } = req.body;
  const summary = generateDoctorSummary({
    patient,
    vitals,
    triageResult: triageResult || { riskCategory: req.body.riskCategory, riskProbability: req.body.riskProbability, topFeatures: req.body.topFeatures },
    ruleTrigger,
    maternalResult,
  });
  const format = req.query.format || "json";
  if (format === "text") {
    return res.type("text/plain").send(toCopyableText(summary));
  }
  res.json(summary);
});

module.exports = router;
