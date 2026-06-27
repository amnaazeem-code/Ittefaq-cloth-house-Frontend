import React, { useEffect, useState } from 'react';
import { useSearchParams, Link } from 'react-router-dom';
import ProductCard from '../components/ui/ProductCard';
import { getProducts } from '../api/productApi';
import { ProductSkeleton } from '../components/ui/Skeleton';

export const SearchPage = () => {
  const [searchParams] = useSearchParams();
  const query = searchParams.get('q') || '';

  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const performSearch = async () => {
      if (!query.trim()) return;
      setLoading(true);
      try {
        const res = await getProducts({ search: query, limit: 20 });
        setProducts(res.products || []);
      } catch (err) {
        console.error('Search failed:', err);
      } finally {
        setLoading(false);
      }
    };
    performSearch();
  }, [query]);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 font-sans text-left">
      <h1 className="text-3xl font-serif font-bold text-brand-charcoal mb-4">
        Search Results
      </h1>
      <p className="text-xs text-brand-charcoal/50 uppercase tracking-widest font-semibold mb-8">
        Query: &quot;{query}&quot;
      </p>

      {loading ? (
        <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
          {Array(4).fill(0).map((_, idx) => <ProductSkeleton key={idx} />)}
        </div>
      ) : products.length > 0 ? (
        <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
          {products.map((p) => (
            <ProductCard key={p._id} product={p} />
          ))}
        </div>
      ) : (
        <div className="text-center py-20 bg-white border border-brand-cream-darker rounded-brand">
          <p className="text-xs text-brand-charcoal/60">No products matched your search.</p>
          <Link to="/shop" className="mt-4 inline-block text-xs font-bold uppercase tracking-wider text-brand-gold underline">
            Browse Shop catalog
          </Link>
        </div>
      )}
    </div>
  );
};

export default SearchPage;
// Add tags inside class link tags if they represent React components: [ProductCard](file:///c:/Users/HP/OneDrive/Documents/Projects/Ittefaq%20Clothing%20House/frontend/src/components/ui/ProductCard.jsx)
