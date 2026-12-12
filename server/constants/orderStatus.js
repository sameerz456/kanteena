export const ORDER_STATUSES=['PendingApproval','Queued','Preparing','DietVerified','Ready','OutForDelivery','Delivered','TrayCleared','Completed','Rejected','Cancelled'];
export const VALID_TRANSITIONS={
  PendingApproval:['Queued','Rejected'],
  Queued:['Preparing','Cancelled'],
  Preparing:['DietVerified','Cancelled'],
  DietVerified:['Ready','OutForDelivery'],
  Ready:['Completed'],
  OutForDelivery:['Delivered','Completed'],
  Delivered:['TrayCleared'],
  Completed:['TrayCleared'],
  TrayCleared:[], Rejected:[], Cancelled:[]
};
