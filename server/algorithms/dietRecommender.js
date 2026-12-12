// ─────────────────────────────────────────────────────────────
// MediBite KDS — Algorithm 2: Diet Recommender
// Stage 1: Hard constraint filter (allergen, texture, caps)
// Stage 2: Cosine similarity ranking on nutrition vectors
// Complexity: O(m·f) where m = menu size, f = features (4)
// ─────────────────────────────────────────────────────────────

export function passesHardFilter(dietProfile, menuItem) {
  if (!dietProfile || !menuItem) return { pass: false, reason: 'Missing diet profile or menu item' };

  const forbiddenAllergens = dietProfile.forbiddenAllergens || [];
  const restrictions = dietProfile.restrictions || [];
  const allowedTextures = dietProfile.allowedTextures || ['liquid', 'soft', 'regular'];
  const itemAllergens = menuItem.allergens || [];
  const itemTags = menuItem.tags || [];
  const nutrition = menuItem.nutritionVector || {};

  // 1. Allergen exclusion
  for (const allergen of itemAllergens) {
    if (forbiddenAllergens.includes(allergen)) return { pass: false, reason: `Allergen: ${allergen}` };
  }
  // 2. Texture permission
  if (!allowedTextures.includes(menuItem.texture)) {
    return { pass: false, reason: `Texture not permitted: ${menuItem.texture}` };
  }
  // 3. Tag-based restriction
  for (const tag of itemTags) {
    if (restrictions.includes(tag)) return { pass: false, reason: `Restricted: ${tag}` };
  }
  // 4. Nutrition caps
  const caps = [['sugar', dietProfile.maxSugar], ['sodium', dietProfile.maxSodium], ['calories', dietProfile.maxCalories]];
  for (const [key, cap] of caps) {
    if (typeof cap === 'number' && typeof nutrition[key] === 'number' && nutrition[key] > cap) {
      const label = { sugar: 'Sugar', sodium: 'Sodium', calories: 'Calories' }[key];
      return { pass: false, reason: `${label} ${nutrition[key]}g > ${cap}g cap` };
    }
  }
  return { pass: true };
}

export function cosineSimilarity(vecA, vecB) {
  const keys = ['calories', 'protein', 'sugar', 'sodium'];
  let dot = 0, magA = 0, magB = 0;
  for (const k of keys) {
    const a = Number(vecA?.[k]) || 0;
    const b = Number(vecB?.[k]) || 0;
    dot += a * b;
    magA += a * a;
    magB += b * b;
  }
  if (magA === 0 || magB === 0) return 0; // guard against NaN
  return dot / (Math.sqrt(magA) * Math.sqrt(magB));
}

export function rankMeals(dietProfile, menuItems) {
  const safe = [];
  const blocked = [];
  for (const item of menuItems) {
    const result = passesHardFilter(dietProfile, item);
    if (!result.pass) { blocked.push({ item, reason: result.reason }); continue; }
    const score = cosineSimilarity(dietProfile.targetVector, item.nutritionVector);
    safe.push({ item, score });
  }
  safe.sort((a, b) => b.score - a.score);
  return { safe, blocked };
}
