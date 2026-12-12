import Order from '../models/Order.js';
import { HOSPITAL_GRAPH } from '../config/hospitalGraph.js';
import { dijkstraMultiStop } from '../algorithms/wardRouter.js';
export async function deliveryRoute(){
  const orders=await Order.find({status:'OutForDelivery'}).lean();
  const destinations=[...new Set(orders.map(o=>o.destinationNode).filter(n=>HOSPITAL_GRAPH[n]))];
  const route=dijkstraMultiStop(HOSPITAL_GRAPH,'KITCHEN',destinations);
  return {...route,orders};
}
