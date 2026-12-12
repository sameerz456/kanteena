export const ORDER_STATUSES=['PendingApproval','Queued','Preparing','DietVerified','Ready','OutForDelivery','Completed','Rejected'];
export const VALID_TRANSITIONS={
  PendingApproval:['Queued','Rejected'],
  Queued:['Preparing'],
  Preparing:['DietVerified'],
  DietVerified:['Ready','OutForDelivery'],
  Ready:['Completed'],
  OutForDelivery:['Completed'],
  Completed:[], Rejected:[]
};
