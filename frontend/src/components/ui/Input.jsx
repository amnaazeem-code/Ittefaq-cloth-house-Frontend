import React, { forwardRef } from 'react';

export const Input = forwardRef(({
  label,
  type = 'text',
  error,
  className = '',
  id,
  required = false,
  ...props
}, ref) => {
  return (
    <div className={`w-full mb-4 ${className}`}>
      {label && (
        <label htmlFor={id} className="block text-xs font-semibold text-brand-charcoal/80 uppercase tracking-wider mb-2">
          {label} {required && <span className="text-red-500">*</span>}
        </label>
      )}
      <input
        ref={ref}
        type={type}
        id={id}
        className={`w-full px-4 py-3 bg-white border ${
          error ? 'border-red-500 focus:ring-red-500 focus:border-red-500' : 'border-[#E5E1D8] focus:ring-brand-gold focus:border-brand-gold'
        } rounded-brand text-brand-charcoal text-sm transition-all duration-300`}
        {...props}
      />
      {error && (
        <p className="mt-1 text-xs text-red-500 font-medium">
          {error.message || error}
        </p>
      )}
    </div>
  );
});

Input.displayName = 'Input';
export default Input;
