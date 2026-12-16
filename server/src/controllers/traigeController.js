const { runHybridTriage } = require("../services/hybridTriageService");

async function triage(req, res, next) {
  try {
    const result = await runHybridTriage(req.body || {});
    res.json(result);
  } catch (error) {
    next(error);
  }
}

module.exports = { triage };
