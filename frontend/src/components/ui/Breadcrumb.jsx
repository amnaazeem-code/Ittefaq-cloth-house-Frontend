import React from 'react';
import { Link } from 'react-router-dom';
import { IoChevronForwardOutline } from 'react-icons/io5';

export const Breadcrumb = ({ items = [] }) => {
  return (
    <nav className="flex items-center gap-1.5 py-4 text-xs font-semibold uppercase tracking-wider text-brand-charcoal/50">
      <Link to="/" className="hover:text-brand-gold transition-colors">
        Home
      </Link>
      {items.map((item, index) => {
        const isLast = index === items.length - 1;
        return (
          <React.Fragment key={index}>
            <IoChevronForwardOutline size={10} className="text-brand-charcoal/30" />
            {isLast ? (
              <span className="text-brand-charcoal font-bold truncate max-w-[200px]">
                {item.label}
              </span>
            ) : (
              <Link
                to={item.link}
                className="hover:text-brand-gold transition-colors truncate max-w-[150px]"
              >
                {item.label}
              </Link>
            )}
          </React.Fragment>
        );
      })}
    </nav>
  );
};
export default Breadcrumb;
