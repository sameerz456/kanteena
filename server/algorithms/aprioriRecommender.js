import { checkDishClinicalSafety } from './knapsackMealOptimizer.js';

/**
 * MediBite KDS — Algorithm 3: Apriori Association Rule Mining
 * Mines frequent dish pairings from historical Orders:
 *   Support(A U B)   = count(A U B) / totalTransactions
 *   Confidence(A->B) = Support(A U B) / Support(A)
 *   Lift(A->B)       = Confidence(A->B) / Support(B)
 */

const mineAssociationRules = (
  historicalOrders = [],
  { minSupport = 0.15, minConfidence = 0.4 } = {}
) => {
  // Convert completed/non-rejected orders into unique item-ID transactions
  const transactions = historicalOrders
    .filter((o) => o.status !== 'Rejected' && Array.isArray(o.items) && o.items.length > 0)
    .map((o) => [...new Set(o.items.map((item) => String(item.menuItemId)))]);

  const totalTx = transactions.length;
  if (totalTx === 0) return [];

  // Step 1: Count 1-itemset frequencies (L1)
  const itemCounts = new Map();
  for (const tx of transactions) {
    for (const itemId of tx) {
      itemCounts.set(itemId, (itemCounts.get(itemId) || 0) + 1);
    }
  }

  const frequent1 = new Set();
  for (const [itemId, count] of itemCounts.entries()) {
    if (count / totalTx >= minSupport) {
      frequent1.add(itemId);
    }
  }

  // Step 2: Generate candidate 2-itemsets (C2) from L1 and count co-occurrences (L2)
  const pairCounts = new Map();
  for (const tx of transactions) {
    const frequentInTx = tx.filter((id) => frequent1.has(id)).sort();
    for (let i = 0; i < frequentInTx.length; i++) {
      for (let j = i + 1; j < frequentInTx.length; j++) {
        const pairKey = `${frequentInTx[i]}::${frequentInTx[j]}`;
        pairCounts.set(pairKey, (pairCounts.get(pairKey) || 0) + 1);
      }
    }
  }

  // Step 3: Build directed association rules A -> B meeting minSupport & minConfidence
  const rules = [];
  for (const [pairKey, pairCount] of pairCounts.entries()) {
    const support = pairCount / totalTx;
    if (support < minSupport) continue;

    const [itemA, itemB] = pairKey.split('::');
    const supportA = itemCounts.get(itemA) / totalTx;
    const supportB = itemCounts.get(itemB) / totalTx;

    const confAtoB = support / supportA;
    if (confAtoB >= minConfidence) {
      rules.push({
        antecedentId: itemA,
        consequentId: itemB,
        support: Number(support.toFixed(3)),
        confidence: Number(confAtoB.toFixed(3)),
        lift: Number((confAtoB / supportB).toFixed(3)),
      });
    }

    const confBtoA = support / supportB;
    if (confBtoA >= minConfidence) {
      rules.push({
        antecedentId: itemB,
        consequentId: itemA,
        support: Number(support.toFixed(3)),
        confidence: Number(confBtoA.toFixed(3)),
        lift: Number((confBtoA / supportA).toFixed(3)),
      });
    }
  }

  return rules.sort((a, b) => b.confidence - a.confidence || b.lift - a.lift);
};

/**
 * Recommends doctor-safe "Frequently Paired With Your Cart" dishes for a patient.
 */
const getDietSafePairedRecommendations = ({
  cartMenuItemIds = [],
  historicalOrders = [],
  menuItems = [],
  dietProfile = {},
  minSupport = 0.15,
  minConfidence = 0.4,
}) => {
  const cartSet = new Set(cartMenuItemIds.map(String));
  if (cartSet.size === 0) return [];

  const rules = mineAssociationRules(historicalOrders, { minSupport, minConfidence });
  const menuMap = new Map(menuItems.map((m) => [String(m._id), m]));

  const bestByConsequent = new Map();
  for (const rule of rules) {
    if (!cartSet.has(rule.antecedentId) || cartSet.has(rule.consequentId)) continue;

    const candidateDish = menuMap.get(rule.consequentId);
    if (!candidateDish) continue;

    // Enforce clinical diet safety before surfacing any association rule
    const safety = checkDishClinicalSafety(candidateDish, dietProfile);
    if (!safety.safe) continue;

    const existing = bestByConsequent.get(rule.consequentId);
    if (!existing || rule.confidence > existing.confidence) {
      bestByConsequent.set(rule.consequentId, {
        dish: candidateDish,
        pairedWithId: rule.antecedentId,
        support: rule.support,
        confidence: rule.confidence,
        lift: rule.lift,
      });
    }
  }

  return [...bestByConsequent.values()].sort((a, b) => b.confidence - a.confidence);
};

export {
  mineAssociationRules,
  getDietSafePairedRecommendations,
};
