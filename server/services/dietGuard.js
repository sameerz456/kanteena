import { passesHardFilter } from '../algorithms/dietRecommender.js';
import { decryptArray } from '../utils/encryption.js';
const DRUG_FOOD_RULES = [
  { drug: 'warfarin', tags: ['high_vitamin_k','leafy_green'], reason: 'Warfarin interaction: high Vitamin K' },
  { drug: 'ace inhibitor', tags: ['high_potassium'], reason: 'ACE Inhibitor interaction: high potassium' },
  { drug: 'metformin', tags: ['high_sugar','alcohol'], reason: 'Metformin interaction: high sugar/alcohol' },
  { drug: 'insulin', tags: ['high_sugar'], reason: 'Insulin interaction: high sugar' },
];
export function patientMedications(patient) {
  const dp = patient.dietProfile || {};
  if (Array.isArray(dp.medications) && dp.medications.length) return dp.medications;
  return decryptArray(dp.medicationsEncrypted || []);
}
export function drugFoodViolation(patient, menuItem) {
  const meds = patientMedications(patient).map((m) => String(m).toLowerCase());
  const tags = (menuItem.tags || []).map((t) => String(t).toLowerCase());
  for (const rule of DRUG_FOOD_RULES)
    if (meds.some((m) => m.includes(rule.drug)) && rule.tags.some((t) => tags.includes(t))) return rule.reason;
  return null;
}
export function assertDishAllowed(patient, menuItem) {
  if (patient.dietProfile?.isNPO) {
    const err = new Error('Patient is NPO (Nil Per Os) — food orders frozen');
    err.code = 'NPO_FREEZE'; err.statusCode = 403; err.reason = 'NPO freeze';
    throw err;
  }
  const drugReason = drugFoodViolation(patient, menuItem);
  if (drugReason) {
    const err = new Error(`Drug-food interaction: ${drugReason}`);
    err.code = 'DRUG_FOOD_INTERACTION'; err.statusCode = 403; err.reason = drugReason;
    throw err;
  }
  if (!patient.dietProfile) return { allowed: true };
  const result = passesHardFilter(patient.dietProfile, menuItem);
  if (!result.pass) {
    const err = new Error(`Diet violation: ${result.reason}`);
    err.code = 'DIET_VIOLATION'; err.statusCode = 403; err.reason = result.reason;
    throw err;
  }
  return { allowed: true };
}
