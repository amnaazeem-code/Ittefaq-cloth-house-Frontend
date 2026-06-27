import React, { useState } from 'react';
import { IoStar, IoStarOutline, IoStarHalf } from 'react-icons/io5';

export const StarRating = ({
  rating = 0,
  onChange = null, // if present, rating is interactive (input mode)
  size = 18,
  className = '',
}) => {
  const [hoverRating, setHoverRating] = useState(null);

  const displayRating = hoverRating !== null ? hoverRating : rating;

  const stars = [];

  for (let i = 1; i <= 5; i++) {
    const starValue = i;
    
    if (onChange) {
      // Interactive Mode
      stars.push(
        <button
          key={i}
          type="button"
          onClick={() => onChange(starValue)}
          onMouseEnter={() => setHoverRating(starValue)}
          onMouseLeave={() => setHoverRating(null)}
          className="text-brand-gold focus:outline-none transition-transform hover:scale-110"
        >
          {starValue <= displayRating ? (
            <IoStar size={size} />
          ) : (
            <IoStarOutline size={size} />
          )}
        </button>
      );
    } else {
      // Read Only Mode
      const isFull = rating >= starValue;
      const isHalf = !isFull && rating >= starValue - 0.5;

      stars.push(
        <span key={i} className="text-brand-gold">
          {isFull ? (
            <IoStar size={size} />
          ) : isHalf ? (
            <IoStarHalf size={size} />
          ) : (
            <IoStarOutline size={size} />
          )}
        </span>
      );
    }
  }

  return (
    <div className={`flex items-center gap-0.5 ${className}`}>
      {stars}
    </div>
  );
};
export default StarRating;
