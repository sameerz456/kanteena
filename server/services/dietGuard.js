import { passesHardFilter } from '../algorithms/dietRecommender.js';
export function assertDishAllowed(patient,menuItem){
  if(!patient.dietProfile) return {allowed:true};
  const result=passesHardFilter(patient.dietProfile,menuItem);
  if(!result.pass){
    const err=new Error(`Diet violation: ${result.reason}`);
    err.code='DIET_VIOLATION'; err.statusCode=403; err.reason=result.reason;
    throw err;
  }
  return {allowed:true};
}
