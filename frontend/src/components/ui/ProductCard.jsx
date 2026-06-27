import React from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { IoHeart, IoHeartOutline } from 'react-icons/io5';
import { formatCurrency } from '../../utils/formatCurrency';
import { useWishlist } from '../../hooks/useWishlist';
import { useAuth } from '../../hooks/useAuth';
import { toast } from 'react-hot-toast';

export const ProductCard = ({ product }) => {
  const { items: wishlistItems, toggle: toggleWishlist } = useWishlist();
  const { isAuthenticated } = useAuth();

  const isWishlisted = wishlistItems.some(
    (item) => (typeof item === 'string' ? item : item._id) === product._id
  );

  const handleWishlistClick = async (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (!isAuthenticated) {
      toast.error('Please login to save items to your wishlist');
      return;
    }
    const success = await toggleWishlist(product._id);
    if (success) {
      toast.success(isWishlisted ? 'Removed from wishlist' : 'Added to wishlist');
    }
  };

  const hasDiscount = product.discountPrice && product.discountPrice < product.price;
  const discountPercent = hasDiscount 
    ? Math.round(((product.price - product.discountPrice) / product.price) * 100)
    : 0;

  const mainImage = product.images?.[0] || 'https://images.unsplash.com/photo-1515886657613-9f3515b0c78f?w=600&auto=format&fit=crop&q=60';
  const hoverImage = product.images?.[1] || mainImage;

  const totalStock = product.variants.reduce((sum, v) => sum + v.stock, 0);
  const isOutOfStock = totalStock === 0;

  return (
    <Link to={`/products/${product.slug}`} className="group block relative">
      <div className="relative aspect-[3/4] w-full bg-brand-cream-darker overflow-hidden rounded-brand mb-4">
        {/* Discount Badge */}
        {hasDiscount && !isOutOfStock && (
          <span className="absolute top-3 left-3 z-10 bg-brand-gold text-brand-charcoal text-[10px] font-bold tracking-wider uppercase px-2 py-1 rounded">
            -{discountPercent}%
          </span>
        )}

        {/* Out of Stock Overlay */}
        {isOutOfStock && (
          <div className="absolute inset-0 bg-brand-charcoal/40 z-10 flex items-center justify-center">
            <span className="bg-white text-brand-charcoal text-xs font-bold uppercase tracking-widest px-3 py-1.5 rounded">
              Out of Stock
            </span>
          </div>
        )}

        {/* Favorite Heart Button */}
        <button
          onClick={handleWishlistClick}
          className="absolute top-3 right-3 z-10 p-2 rounded-full bg-white/80 hover:bg-white text-brand-charcoal shadow-soft transition-all duration-300 hover:scale-105"
        >
          {isWishlisted ? (
            <IoHeart className="text-red-500" size={18} />
          ) : (
            <IoHeartOutline size={18} />
          )}
        </button>

        {/* Dual Hover Images */}
        <div className="w-full h-full relative img-zoom-container">
          <img
            src={mainImage}
            alt={product.name}
            className="w-full h-full object-cover object-top absolute inset-0 transition-opacity duration-500 group-hover:opacity-0"
          />
          <img
            src={hoverImage}
            alt={`${product.name} alternate view`}
            className="w-full h-full object-cover object-top absolute inset-0 opacity-0 transition-opacity duration-500 group-hover:opacity-100"
          />
        </div>
      </div>

      {/* Info Strip */}
      <div className="flex flex-col gap-1">
        <span className="text-[10px] font-semibold text-brand-charcoal/50 uppercase tracking-widest">
          {product.category} {product.type ? `· ${product.type}` : ''}
        </span>
        <h3 className="font-sans text-sm font-semibold tracking-wide text-brand-charcoal group-hover:text-brand-gold transition-colors line-clamp-1">
          {product.name}
        </h3>
        
        {/* Pricing */}
        <div className="flex items-center gap-2 mt-1">
          {hasDiscount ? (
            <>
              <span className="font-sans text-sm font-bold text-brand-gold">
                {formatCurrency(product.discountPrice)}
              </span>
              <span className="font-sans text-xs text-brand-charcoal/45 line-through">
                {formatCurrency(product.price)}
              </span>
            </>
          ) : (
            <span className="font-sans text-sm font-bold text-brand-charcoal">
              {formatCurrency(product.price)}
            </span>
          )}
        </div>
      </div>
    </Link>
  );
};
export default ProductCard;
