import { KdsMinHeap, ROLE_WEIGHTS } from '../algorithms/priorityQueue.js';
import { optimizeDietMealTray } from '../algorithms/knapsackMealOptimizer.js';
import { mineAssociationRules, getDietSafePairedRecommendations } from '../algorithms/aprioriRecommender.js';

console.log('======================================================');
console.log('[MediBite KDS — Textbook Algorithms Verification Suite]');
console.log('======================================================\n');

// 1. Test Dynamic Min-Heap + Shortest Job First (SJF) with Aging
const now = Date.now();
const heap = new KdsMinHeap();

// Visitor walk-in waiting 22 minutes (aging pulls P down: 50 + 10 - 1.5*22 = 27.0)
heap.insert({
  ticketNumber: 'ORD-VISITOR-OLD',
  roleUrgencyWeight: ROLE_WEIGHTS.VISITOR_WALKIN,
  maxPrepTimeMins: 10,
  createdAt: new Date(now - 22 * 60000),
}, now);

// Standard patient fresh order (30 + 14 - 0 = 44.0)
heap.insert({
  ticketNumber: 'ORD-PATIENT-STD',
  roleUrgencyWeight: ROLE_WEIGHTS.STANDARD_PATIENT,
  maxPrepTimeMins: 14,
  createdAt: new Date(now),
}, now);

// Medication-scheduled diabetic patient with short 6-min SJF prep time (10 + 6 - 0 = 16.0)
heap.insert({
  ticketNumber: 'ORD-PATIENT-MED-SJF',
  roleUrgencyWeight: ROLE_WEIGHTS.MEDICATION_PATIENT,
  maxPrepTimeMins: 6,
  createdAt: new Date(now),
}, now);

const orderedTickets = heap.getOrderedTickets(now);
console.log('1. Dynamic Min-Heap + SJF + Aging Order:');
orderedTickets.forEach((t, idx) => {
  console.log(`   #${idx + 1} ${t.ticketNumber} -> Score P = ${t.dynamicPriorityScore}`);
});

// 2. Test Multi-Constraint 0/1 Knapsack DP
const sampleMenu = [
  {
    _id: 'm1',
    name: 'Steamed Chicken & Quinoa Khichdi',
    price: 180,
    texture: 'soft',
    isAvailable: true,
    stockCount: 15,
    nutritionVector: { calories: 380, protein: 30, sugar: 2, sodium: 280 },
    tags: ['diabetic_friendly', 'low_sodium'],
    allergens: [],
  },
  {
    _id: 'm2',
    name: 'Clear Vegetable & Lentil Broth',
    price: 120,
    texture: 'liquid',
    isAvailable: true,
    stockCount: 20,
    nutritionVector: { calories: 190, protein: 12, sugar: 3, sodium: 210 },
    tags: ['diabetic_friendly', 'low_sodium'],
    allergens: [],
  },
  {
    _id: 'm3',
    name: 'Oats & Chia Sugar-Free Porridge',
    price: 140,
    texture: 'soft',
    isAvailable: true,
    stockCount: 10,
    nutritionVector: { calories: 310, protein: 14, sugar: 4, sodium: 150 },
    tags: ['diabetic_friendly'],
    allergens: [],
  },
  {
    _id: 'm4',
    name: 'Gulab Jamun (2 pcs)',
    price: 90,
    texture: 'soft',
    isAvailable: true,
    stockCount: 30,
    nutritionVector: { calories: 350, protein: 4, sugar: 38, sodium: 110 },
    tags: ['high_sugar', 'fried'],
    allergens: ['dairy'],
  },
];

const diabeticDiet = {
  restrictions: ['high_sugar', 'fried'],
  forbiddenAllergens: ['peanuts'],
  allowedTextures: ['soft', 'regular'],
  maxSugar: 6,
  maxSodium: 550,
  maxCalories: 650,
  targetVector: { calories: 550, protein: 40, sugar: 5, sodium: 500 },
};

const optimalTray = optimizeDietMealTray(sampleMenu, diabeticDiet, {
  maxBudget: 350,
  maxDishes: 2,
});
console.log('\n2. 0/1 Knapsack Optimal Diet Tray (Max Sugar 6g, Max Sodium 550mg, Budget Rs.350):');
console.log(`   Selected: ${optimalTray.selectedDishes.map((d) => d.name).join(' + ')}`);
console.log(`   Totals  : Protein=${optimalTray.totals.protein}g, Sugar=${optimalTray.totals.sugar}g, Sodium=${optimalTray.totals.sodium}mg, Cost=Rs.${optimalTray.totals.price}`);

// 3. Test Apriori Association Rule Mining + Clinical Safety Filter
const historicalOrders = [
  { status: 'Completed', items: [{ menuItemId: 'm1' }, { menuItemId: 'm2' }] },
  { status: 'Completed', items: [{ menuItemId: 'm1' }, { menuItemId: 'm2' }] },
  { status: 'Completed', items: [{ menuItemId: 'm1' }, { menuItemId: 'm4' }] }, // Unsafe pairing for diabetics
  { status: 'Completed', items: [{ menuItemId: 'm1' }, { menuItemId: 'm2' }] },
  { status: 'Completed', items: [{ menuItemId: 'm3' }, { menuItemId: 'm2' }] },
];

const rules = mineAssociationRules(historicalOrders, { minSupport: 0.2, minConfidence: 0.5 });
const safeAddOns = getDietSafePairedRecommendations({
  cartMenuItemIds: ['m1'],
  historicalOrders,
  menuItems: sampleMenu,
  dietProfile: diabeticDiet,
  minSupport: 0.2,
  minConfidence: 0.5,
});

console.log('\n3. Apriori Association Rules & Diet-Safe Cart Add-Ons:');
console.log(`   Total Mined Rules: ${rules.length}`);
safeAddOns.forEach((rec) => {
  console.log(
    `   Safe Pairing for m1 -> ${rec.dish.name} (Support=${rec.support}, Confidence=${rec.confidence}, Lift=${rec.lift})`
  );
});
console.log('\n======================================================');
