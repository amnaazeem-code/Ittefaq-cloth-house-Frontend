import React from 'react';
import { motion } from 'framer-motion';

export const Button = ({
  children,
  onClick,
  type = 'button',
  variant = 'primary', // primary, secondary, danger, ghost
  disabled = false,
  className = '',
  loading = false,
  ...props
}) => {
  const baseStyle = "px-6 py-3 font-medium text-sm tracking-wide rounded-brand transition-all duration-300 flex items-center justify-center gap-2 focus:outline-none focus:ring-2 focus:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed";
  
  const variants = {
    primary: "bg-brand-charcoal text-white hover:bg-brand-gold hover:text-brand-charcoal focus:ring-brand-gold",
    secondary: "bg-transparent text-brand-charcoal border border-brand-charcoal hover:bg-brand-charcoal hover:text-white focus:ring-brand-charcoal",
    gold: "bg-brand-gold text-brand-charcoal hover:bg-brand-charcoal hover:text-white focus:ring-brand-gold",
    danger: "bg-red-600 text-white hover:bg-red-700 focus:ring-red-500",
    ghost: "bg-transparent text-brand-charcoal hover:bg-brand-cream-darker focus:ring-brand-charcoal",
  };

  const currentVariant = variants[variant] || variants.primary;

  return (
    <motion.button
      whileTap={{ scale: disabled || loading ? 1 : 0.98 }}
      type={type}
      onClick={onClick}
      disabled={disabled || loading}
      className={`${baseStyle} ${currentVariant} ${className}`}
      {...props}
    >
      {loading ? (
        <span className="w-4 h-4 border-2 border-current border-t-transparent rounded-full animate-spin"></span>
      ) : null}
      {children}
    </motion.button>
  );
};
export default Button;
