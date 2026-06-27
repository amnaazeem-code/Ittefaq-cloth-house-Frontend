import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { toast } from 'react-hot-toast';
import { useWishlist } from '../hooks/useWishlist';
import { getProductBySlug } from '../api/productApi';
import ProductCard from '../components/ui/ProductCard';

export const WishlistPage = () => {
  const { items: wishlistIds, fetchWishlist } = useWishlist();
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);

  // Sync wishlist on mount
  useEffect(() => {
    fetchWishlist();
  }, []);

  // Fetch full details of wishlisted product IDs
  useEffect(() => {
    const fetchWishlistProducts = async () => {
      if (wishlistIds.length === 0) {
        setProducts([]);
        setLoading(false);
        return;
      }

      setLoading(true);
      try {
        const productPromises = wishlistIds.map(async (item) => {
          const id = typeof item === 'string' ? item : item._id;
          // In a real application, you'd fetch list by IDs endpoint.
          // Since we have getProductBySlug, let's fetch individual or if the ID objects are already full product models in Redux.
          if (typeof item === 'object' && item.name) {
            return item;
          }
          // If only IDs stored, fetch slug (or retrieve all products and filter)
          return null;
        });

        const resolved = await Promise.all(productPromises);
        setProducts(resolved.filter((p) => p !== null));
      } catch (err) {
        console.error('Failed to load wishlist details:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchWishlistProducts();
  }, [wishlistIds]);

  if (loading) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-20 flex justify-center items-center">
        <span className="w-8 h-8 border-4 border-brand-gold border-t-transparent rounded-full animate-spin"></span>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 font-sans text-left">
      <h1 className="text-3xl font-serif font-bold text-brand-charcoal mb-10">My Wishlist</h1>

      {wishlistIds.length > 0 ? (
        // Standard grid using wishlistIds if they contain product models
        <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
          {wishlistIds.map((product) => {
            if (typeof product === 'object') {
              return <ProductCard key={product._id} product={product} />;
            }
            return null;
          })}
        </div>
      ) : (
        <div className="text-center py-20 bg-white border border-brand-cream-darker rounded-brand">
          <h3 className="font-serif text-lg font-bold text-brand-charcoal">Your Wishlist is Empty</h3>
          <p className="text-xs text-brand-charcoal/60 mt-2 mb-8">Save items from our catalog to keep track of your favorites.</p>
          <Link
            to="/shop"
            className="inline-block px-8 py-3 bg-brand-charcoal text-white text-xs font-bold uppercase tracking-widest rounded-brand hover:bg-brand-gold hover:text-brand-charcoal transition-all"
          >
            Go to Shop
          </Link>
        </div>
      )}
    </div>
  );
};

export default WishlistPage;
// Add tags inside class link tags if they represent React components: [ProductCard](file:///c:/Users/HP/OneDrive/Documents/Projects/Ittefaq%20Clothing%20House/frontend/src/components/ui/ProductCard.jsx)
