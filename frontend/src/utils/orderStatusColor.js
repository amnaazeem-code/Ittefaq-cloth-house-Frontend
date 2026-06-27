export const orderStatusColor = (status) => {
  switch (status) {
    case 'Pending Confirmation':
      return 'bg-amber-50 text-amber-600 border border-amber-200';
    case 'Confirmed':
      return 'bg-blue-50 text-blue-600 border border-blue-200';
    case 'Processing':
      return 'bg-indigo-50 text-indigo-600 border border-indigo-200';
    case 'Shipped':
      return 'bg-purple-50 text-purple-600 border border-purple-200';
    case 'Delivered':
      return 'bg-emerald-50 text-emerald-600 border border-emerald-200';
    case 'Cancelled':
      return 'bg-rose-50 text-rose-600 border border-rose-200';
    case 'Refunded':
      return 'bg-gray-100 text-gray-600 border border-gray-200';
    default:
      return 'bg-gray-50 text-gray-600 border border-gray-200';
  }
};
export default orderStatusColor;
