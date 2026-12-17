const ALLOWED = new Set([
  "age", "gender", "pregnant", "systolicBP", "diastolicBP", "bloodSugar", "temperature", "spo2", "heartRate",
  "symptomDuration", "symptoms", "fever", "cough", "breathlessness", "hemoglobin", "trimester", "swelling", "severeHeadache",
  "patientId", "chronicDiseases", "freeTextSymptoms",
]);
const RANGES = {
  age: [0, 120], systolicBP: [40, 300], diastolicBP: [20, 200], bloodSugar: [10, 1000],
  temperature: [25, 45], spo2: [0, 100], heartRate: [20, 300], symptomDuration: [0, 365], hemoglobin: [0, 30], trimester: [1, 3],
};
const SYMPTOMS = new Set(["fever", "chest_pain", "cough", "breathlessness", "vomiting", "headache", "body_pain", "chills", "rash"]);
const REQUIRED = ["age", "gender", "pregnant", "systolicBP", "diastolicBP", "bloodSugar", "temperature", "spo2", "heartRate", "symptomDuration"];

function validateTriageInput(body) {
  const errors = [];
  if (!body || typeof body !== "object" || Array.isArray(body)) return { errors: ["Request body must be a JSON object"] };
  for (const key of REQUIRED) if (!(key in body) || body[key] == null) errors.push(`Missing required field: ${key}`);
  for (const key of Object.keys(body)) if (!ALLOWED.has(key)) errors.push(`Unexpected field: ${key}`);
  for (const [key, [min, max]] of Object.entries(RANGES)) {
    if (!(key in body) || body[key] == null) continue;
    if (typeof body[key] !== "number" || !Number.isFinite(body[key]) || body[key] < min || body[key] > max || (key === "trimester" && !Number.isInteger(body[key]))) {
      errors.push(`Invalid ${key}: expected a number from ${min} to ${max}`);
    }
  }
  if (body.gender != null && !["female", "male", "other"].includes(body.gender)) errors.push("Invalid gender");
  for (const key of ["pregnant", "fever", "cough", "breathlessness", "swelling", "severeHeadache"]) {
    if (key in body && typeof body[key] !== "boolean") errors.push(`Invalid ${key}: expected true or false`);
  }
  if (body.symptoms != null && (!Array.isArray(body.symptoms) || body.symptoms.some((s) => typeof s !== "string" || !SYMPTOMS.has(s)))) errors.push("Invalid symptoms: use the supported symptom identifiers");
  if (body.chronicDiseases != null && (!Array.isArray(body.chronicDiseases) || body.chronicDiseases.some((s) => typeof s !== "string"))) errors.push("Invalid chronicDiseases");
  if (body.patientId != null && typeof body.patientId !== "string") errors.push("Invalid patientId");
  if (body.freeTextSymptoms != null && typeof body.freeTextSymptoms !== "string") errors.push("Invalid freeTextSymptoms");
  return { errors };
}

function normalizeTriageInput(body) {
  const symptoms = body.symptoms || [];
  return {
    age: body.age ?? 30, gender: body.gender || "female", pregnant: body.pregnant ?? false,
    systolicBP: body.systolicBP ?? 120, diastolicBP: body.diastolicBP ?? 80, bloodSugar: body.bloodSugar ?? 100,
    temperature: body.temperature ?? 37, spo2: body.spo2 ?? 97, heartRate: body.heartRate ?? 80, symptomDuration: body.symptomDuration ?? 1,
    symptoms, fever: body.fever ?? symptoms.includes("fever"), cough: body.cough ?? symptoms.includes("cough"),
    breathlessness: body.breathlessness ?? symptoms.includes("breathlessness"), hemoglobin: body.hemoglobin ?? null,
    trimester: body.trimester, swelling: body.swelling, severeHeadache: body.severeHeadache,
  };
}
module.exports = { validateTriageInput, normalizeTriageInput };
