import type { PatientVitals } from './types';
import { API_BASE_URL } from './config';

export interface BackendTriageResult {
  riskCategory: 'Green' | 'Yellow' | 'Red' | 'Critical' | 'Emergency' | 'HighRiskPregnancy';
  riskLevel: string;
  riskProbability: number | null;
  predictionSource: 'ml_model' | 'rule_fallback' | 'safety_rule';
  warning: string;
  reason: string[];
  recommendedAction: string;
  maternal: unknown;
}


export async function runBackendTriage(vitals: PatientVitals): Promise<BackendTriageResult> {
  const controller = new AbortController();
  // Allow hosted APIs enough time to wake from an idle state.
  const timeout = window.setTimeout(() => controller.abort(), 30000);
  try {
  const response = await fetch(`${API_BASE_URL}/triage`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    signal: controller.signal,
    body: JSON.stringify({
      age: vitals.age,
      gender: vitals.gender,
      pregnant: vitals.pregnancyStatus,
      systolicBP: vitals.systolicBP,
      diastolicBP: vitals.diastolicBP,
      bloodSugar: vitals.bloodSugar,
      temperature: vitals.temperature,
      spo2: vitals.spo2,
      heartRate: vitals.heartRate,
      symptomDuration: vitals.symptomDuration,
      symptoms: vitals.symptoms,
      fever: vitals.symptoms.includes('fever'),
      cough: vitals.symptoms.includes('cough'),
      breathlessness: vitals.symptoms.includes('breathlessness'),
      hemoglobin: vitals.hemoglobin,
      trimester: vitals.trimester,
      swelling: vitals.swelling,
      severeHeadache: vitals.severeHeadache,
    }),
  });

  if (!response.ok) {
    throw new Error(`Backend triage request failed with status ${response.status}`);
  }

  const data = await response.json();
  return data as BackendTriageResult;
  } finally {
    window.clearTimeout(timeout);
  }
}

