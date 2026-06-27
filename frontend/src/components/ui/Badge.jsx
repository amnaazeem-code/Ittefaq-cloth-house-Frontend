import React from 'react';
import { orderStatusColor } from '../../utils/orderStatusColor';

export const Badge = ({ children, status, className = '' }) => {
  const badgeStyle = status 
    ? orderStatusColor(status) 
    : 'bg-gray-100 text-gray-800 border border-gray-200';

  return (
    <span className={`inline-flex items-center px-2.5 py-1 rounded-full text-xs font-semibold tracking-wide ${badgeStyle} ${className}`}>
      {children || status}
    </span>
  );
};
export default Badge;
