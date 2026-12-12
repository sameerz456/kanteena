/**
 * MediBite KDS — Algorithm 2: Multi-Constraint 0/1 Knapsack (Dynamic Programming)
 * Maximizes clinical nutritional utility subject to:
 *   1. Sum(sugar_i * x_i)  <= maxSugar
 *   2. Sum(sodium_i * x_i) <= maxSodium
 *   3. Sum(price_i * x_i)  <= maxBudget (walletBalance)
 * Time Complexity: O(m * S_buckets * Na_buckets)
 */

/**
 * Hard-constraint clinical safety check for a single dish against a patient's dietProfile.
 */
const checkDishClinicalSafety = (dish, dietProfile = {}) => {
  const violations = [];
  const nutrition = dish.nutritionVector || {};
  const forbiddenAllergens = new Set((dietProfile.forbiddenAllergens || []).map((a) => a.toLowerCase()));
  const restrictions = new Set((dietProfile.restrictions || []).map((r) => r.toLowerCase()));
  const allowedTextures = dietProfile.allowedTextures || ['liquid', 'soft', 'regular'];

  if (!dish.isAvailable || (dish.stockCount ?? 0) <= 0) {
    violations.push('Out of stock');
  }
  if (!allowedTextures.includes(dish.texture || 'regular')) {
    violations.push(`Texture "${dish.texture}" restricted (allowed: ${allowedTextures.join(', ')})`);
  }
  for (const allergen of dish.allergens || []) {
    if (forbiddenAllergens.has(allergen.toLowerCase())) {
      violations.push(`Contains forbidden allergen: ${allergen}`);
    }
  }
  for (const tag of dish.tags || []) {
    if (restrictions.has(tag.toLowerCase())) {
      violations.push(`Violates dietary restriction: ${tag}`);
    }
  }
  if (typeof dietProfile.maxSugar === 'number' && nutrition.sugar > dietProfile.maxSugar) {
    violations.push(`Sugar ${nutrition.sugar}g exceeds cap ${dietProfile.maxSugar}g`);
  }
  if (typeof dietProfile.maxSodium === 'number' && nutrition.sodium > dietProfile.maxSodium) {
    violations.push(`Sodium ${nutrition.sodium}mg exceeds cap ${dietProfile.maxSodium}mg`);
  }
  if (typeof dietProfile.maxCalories === 'number' && nutrition.calories > dietProfile.maxCalories) {
    violations.push(`Calories ${nutrition.calories}kcal exceeds cap ${dietProfile.maxCalories}kcal`);
  }

  return {
    safe: violations.length === 0,
    violations,
  };
};

/**
 * Computes clinical health utility value v_i for a dish based on patient's targetVector.
 */
const computeClinicalUtility = (dish, targetVector = {}) => {
  const n = dish.nutritionVector || {};
  const targetProtein = targetVector.protein || 25;
  // Reward high protein & balanced calories while penalizing excess sugar/sodium
  const proteinScore = Math.min(n.protein || 0, targetProtein * 1.5) * 3;
  const calorieScore = (n.calories || 0) * 0.05;
  const sugarPenalty = (n.sugar || 0) * 1.5;
  const sodiumPenalty = (n.sodium || 0) * 0.02;
  return Math.max(1, Math.round(proteinScore + calorieScore - sugarPenalty - sodiumPenalty));
};

/**
 * Solves 0/1 Knapsack DP to build an optimal full-meal tray (e.g., Main + Broth + Breakfast/Side).
 */
const optimizeDietMealTray = (
  menuItems = [],
  dietProfile = {},
  { maxBudget = Infinity, maxDishes = 3 } = {}
) => {
  // Step 1: Filter strictly to clinically safe, in-stock dishes
  const safeDishes = menuItems
    .filter((dish) => checkDishClinicalSafety(dish, dietProfile).safe)
    .map((dish) => ({
      dish,
      value: computeClinicalUtility(dish, dietProfile.targetVector),
      sugar: Math.ceil(dish.nutritionVector?.sugar || 0),
      sodiumBucket: Math.ceil((dish.nutritionVector?.sodium || 0) / 10), // 10mg buckets for fast DP
      price: Math.ceil(dish.price || 0),
    }))
    .filter((item) => item.price <= maxBudget);

  const sugarCap = Math.max(0, Math.floor(dietProfile.maxSugar ?? 50));
  const sodiumCapBuckets = Math.max(0, Math.floor((dietProfile.maxSodium ?? 1000) / 10));
  const calorieCap = Math.max(0, Math.floor(dietProfile.maxCalories ?? 1200));

  // DP state keyed by "sugar|sodiumBucket|count" -> { value, price, calories, items[] }
  let dp = new Map();
  dp.set('0|0|0', { value: 0, price: 0, calories: 0, items: [] });

  for (const candidate of safeDishes) {
    const nextDp = new Map(dp);

    for (const [key, state] of dp.entries()) {
      const [curSugar, curNaBucket, curCount] = key.split('|').map(Number);

      const newSugar = curSugar + candidate.sugar;
      const newNaBucket = curNaBucket + candidate.sodiumBucket;
      const newCount = curCount + 1;
      const newPrice = state.price + candidate.price;
      const newCalories = state.calories + (candidate.dish.nutritionVector?.calories || 0);

      if (
        newSugar <= sugarCap &&
        newNaBucket <= sodiumCapBuckets &&
        newCount <= maxDishes &&
        newPrice <= maxBudget &&
        newCalories <= calorieCap
      ) {
        const newKey = `${newSugar}|${newNaBucket}|${newCount}`;
        const newValue = state.value + candidate.value;
        const existing = nextDp.get(newKey);

        if (!existing || newValue > existing.value) {
          nextDp.set(newKey, {
            value: newValue,
            price: newPrice,
            calories: newCalories,
            items: [...state.items, candidate.dish],
          });
        }
      }
    }

    dp = nextDp;
  }

  // Extract highest-utility feasible meal tray
  let bestState = { value: 0, price: 0, calories: 0, items: [] };
  for (const state of dp.values()) {
    if (state.items.length > 0 && state.value > bestState.value) {
      bestState = state;
    }
  }

  const totals = bestState.items.reduce(
    (acc, d) => ({
      calories: acc.calories + (d.nutritionVector?.calories || 0),
      protein: acc.protein + (d.nutritionVector?.protein || 0),
      sugar: acc.sugar + (d.nutritionVector?.sugar || 0),
      sodium: acc.sodium + (d.nutritionVector?.sodium || 0),
      price: acc.price + (d.price || 0),
    }),
    { calories: 0, protein: 0, sugar: 0, sodium: 0, price: 0 }
  );

  return {
    selectedDishes: bestState.items,
    clinicalUtilityScore: bestState.value,
    totals,
    constraintsUsed: {
      maxSugar: sugarCap,
      maxSodium: dietProfile.maxSodium ?? 1000,
      maxCalories: calorieCap,
      maxBudget: Number.isFinite(maxBudget) ? maxBudget : null,
    },
  };
};

export {
  checkDishClinicalSafety,
  computeClinicalUtility,
  optimizeDietMealTray,
};
