import Order from '../models/Order.js';
import { HOSPITAL_NODES } from '../config/hospitalGraph.js';
import { optimizeMultiWardRoute } from '../algorithms/wardRouter.js';
export async function deliveryRoute(blocked) {
  const orders = await Order.find({ status: 'OutForDelivery' }).lean();
  const destinations = [...new Set(orders.map((o) => o.destinationNode).filter((n) => HOSPITAL_NODES[n]))];
  const blockedNodes = blocked === 'ELEVATOR_A' ? ['ELEVATOR_A_F0', 'ELEVATOR_A_F1', 'ELEVATOR_A_F2'] : [];
  const routePlan = optimizeMultiWardRoute(destinations, 'KITCHEN', { blockedNodes });
  return { activeOrderCount: orders.length, orders, routePlan, orderedStops: routePlan.orderedStops, totalTimeSeconds: routePlan.totalTimeSeconds, liftBlocked: blockedNodes.length > 0 };
}
