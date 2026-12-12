import { describe, it, expect } from '@jest/globals';
import { passesHardFilter, cosineSimilarity, rankMeals } from '../../algorithms/dietRecommender.js';

const diabeticProfile = {
  dietType: 'Diabetic / Low-Sugar',
  restrictions: ['high_sugar', 'fried'],
  forbiddenAllergens: ['peanuts'],
  allowedTextures: ['liquid', 'soft', 'regular'],
  maxSugar: 6, maxSodium: 600, maxCalories: 600,
  targetVector: { calories: 400, protein: 28, sugar: 3, sodium: 350 },
};

const cake = {
  name: 'Gulab Jamun',
  nutritionVector: { calories: 350, protein: 4, sugar: 38, sodium: 110 },
  texture: 'soft', tags: ['high_sugar', 'fried'], allergens: ['dairy', 'gluten'],
};

const khichdi = {
  name: 'Steamed Khichdi',
  nutritionVector: { calories: 380, protein: 30, sugar: 2, sodium: 280 },
  texture: 'soft', tags: ['diabetic_friendly', 'low_sodium'], allergens: [],
};

describe('passesHardFilter', () => {
  it('rejects high_sugar cake', () => {
    expect(passesHardFilter(diabeticProfile, cake).pass).toBe(false);
  });
  it('rejects forbidden allergen', () => {
    const p = { ...diabeticProfile, forbiddenAllergens: ['dairy'] };
    expect(passesHardFilter(p, cake).pass).toBe(false);
  });
  it('rejects disallowed texture', () => {
    const p = { ...diabeticProfile, allowedTextures: ['liquid'] };
    expect(passesHardFilter(p, khichdi).pass).toBe(false);
  });
  it('rejects sugar above cap when no tag matches', () => {
    const p = { ...diabeticProfile, restrictions: [] };
    const r = passesHardFilter(p, cake);
    expect(r.pass).toBe(false);
    expect(r.reason).toMatch(/Sugar 38g > 6g/);
  });
  it('accepts safe dish', () => {
    expect(passesHardFilter(diabeticProfile, khichdi).pass).toBe(true);
  });
});

describe('cosineSimilarity', () => {
  it('identical vectors → 1', () => {
    const v = { calories: 1, protein: 1, sugar: 1, sodium: 1 };
    expect(cosineSimilarity(v, v)).toBeCloseTo(1, 5);
  });
  it('orthogonal vectors → 0', () => {
    expect(cosineSimilarity(
      { calories: 1, protein: 0, sugar: 0, sodium: 0 },
      { calories: 0, protein: 1, sugar: 0, sodium: 0 }
    )).toBe(0);
  });
  it('returns 0 for zero vector (no NaN)', () => {
    const zero = { calories: 0, protein: 0, sugar: 0, sodium: 0 };
    const v = { calories: 100, protein: 10, sugar: 5, sodium: 50 };
    expect(cosineSimilarity(zero, v)).toBe(0);
  });
});

describe('rankMeals', () => {
  const menu = [cake, khichdi, {
    name: 'Clear Broth',
    nutritionVector: { calories: 190, protein: 12, sugar: 3, sodium: 210 },
    texture: 'liquid', tags: ['diabetic_friendly'], allergens: [],
  }];
  it('excludes cake and ranks safe items', () => {
    const { safe, blocked } = rankMeals(diabeticProfile, menu);
    expect(blocked).toHaveLength(1);
    expect(blocked[0].item.name).toBe('Gulab Jamun');
    expect(safe).toHaveLength(2);
    expect(safe[0].score).toBeGreaterThanOrEqual(safe[1].score);
  });
  it('handles empty menu', () => {
    expect(rankMeals(diabeticProfile, [])).toEqual({ safe: [], blocked: [] });
  });
});
