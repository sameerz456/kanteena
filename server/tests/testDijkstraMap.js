import { validateHospitalGraph, findShortestPath, optimizeMultiWardRoute } from '../algorithms/wardRouter.js';
const health = validateHospitalGraph();
console.log(`Graph: valid=${health.valid} (${health.nodeCount} nodes, ${health.edgeCount} corridors)`);
if (!health.valid) { console.error(health.errors); process.exit(1); }
const single = findShortestPath('KITCHEN', 'WARD_B');
console.log(`KITCHEN -> WARD_B: ${single.totalSeconds}s path=${single.path.join(' -> ')}`);
const multi = optimizeMultiWardRoute(['DOCTOR_CABIN_1', 'WARD_B', 'ICU_WING'], 'KITCHEN');
console.log(`Multi tour: ${multi.totalSeconds}s sequence=${multi.stopSequence.map((s) => s.id).join(' ==> ')}`);
const outage = optimizeMultiWardRoute(['ICU_WING', 'DOCTOR_CABIN_1'], 'KITCHEN', { blockedNodes: ['ELEVATOR_A_F0', 'ELEVATOR_A_F1', 'ELEVATOR_A_F2'] });
console.log(`Lift outage reroute: ${outage.totalSeconds}s path=${outage.fullPath.join(' -> ')}`);
