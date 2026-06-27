import React from 'react';

export const Skeleton = ({ variant = 'line', className = '' }) => {
  const styles = {
    circle: 'rounded-full',
    rect: 'rounded-brand',
    line: 'rounded h-3 w-full',
  };

  const currentStyle = styles[variant] || styles.line;

  return (
    <div className={`skeleton-animated ${currentStyle} ${className}`} />
  );
};

export const ProductSkeleton = () => {
  return (
    <div className="w-full flex flex-col gap-3">
      <Skeleton variant="rect" className="aspect-[3/4] w-full" />
      <Skeleton variant="line" className="w-2/3 h-4" />
      <Skeleton variant="line" className="w-1/3 h-3" />
    </div>
  );
};

export default Skeleton;
