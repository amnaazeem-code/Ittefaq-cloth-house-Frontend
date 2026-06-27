import React, { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import ProductCard from '../components/ui/ProductCard';
import { getProducts } from '../api/productApi';
import { ProductSkeleton } from '../components/ui/Skeleton';
import Breadcrumb from '../components/ui/Breadcrumb';

export const ShopPage = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  
  // Products States
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [totalPages, setTotalPages] = useState(1);
  const [currentPage, setCurrentPage] = useState(1);
  const [totalCount, setTotalCount] = useState(0);

  // Filters from URL/State
  const categoryFilter = searchParams.get('category') || '';
  const typeFilter = searchParams.get('type') || '';
  const seasonFilter = searchParams.get('season') || '';
  const searchFilter = searchParams.get('search') || '';
  const sortOption = searchParams.get('sort') || '-createdAt';

  const [priceRange, setPriceRange] = useState(25000);
  const [selectedSize, setSelectedSize] = useState('');
  const [selectedColor, setSelectedColor] = useState('');

  // Dropdown options
  const sizes = ['S', 'M', 'L', 'XL', 'Standard', 'Unstitched Fabric'];
  const colors = ['White', 'Black', 'Blue', 'Beige', 'Gold', 'Red', 'Pink', 'Grey', 'Green'];

  useEffect(() => {
    const fetchFilteredProducts = async () => {
      setLoading(true);
      try {
        const queryParams = {
          page: currentPage,
          limit: 12,
          sort: sortOption,
        };

        if (categoryFilter) queryParams.category = categoryFilter;
        if (typeFilter) queryParams.type = typeFilter;
        if (seasonFilter) queryParams.season = seasonFilter;
        if (searchFilter) queryParams.search = searchFilter;
        
        // Add ranges & variant queries if active
        if (priceRange) queryParams['price[lte]'] = priceRange;
        if (selectedSize) queryParams['variants.size'] = selectedSize;
        if (selectedColor) queryParams['variants.color'] = selectedColor;

        const res = await getProducts(queryParams);
        setProducts(res.products || []);
        setTotalPages(res.totalPages || 1);
        setTotalCount(res.totalCount || 0);
      } catch (err) {
        console.error('Failed to load products:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchFilteredProducts();
  }, [categoryFilter, typeFilter, seasonFilter, searchFilter, sortOption, priceRange, selectedSize, selectedColor, currentPage]);

  const handleCategoryChange = (cat) => {
    const params = new URLSearchParams(searchParams);
    if (cat) {
      params.set('category', cat);
      // Clean type constraints if not Women/Men
      if (cat === 'Accessories') {
        params.delete('type');
      }
    } else {
      params.delete('category');
      params.delete('type');
    }
    params.set('page', '1');
    setCurrentPage(1);
    setSearchParams(params);
  };

  const handleTypeChange = (type) => {
    const params = new URLSearchParams(searchParams);
    if (type) {
      params.set('type', type);
    } else {
      params.delete('type');
    }
    params.set('page', '1');
    setCurrentPage(1);
    setSearchParams(params);
  };

  const handleSeasonChange = (season) => {
    const params = new URLSearchParams(searchParams);
    if (season) {
      params.set('season', season);
    } else {
      params.delete('season');
    }
    params.set('page', '1');
    setCurrentPage(1);
    setSearchParams(params);
  };

  const handleSortChange = (sort) => {
    const params = new URLSearchParams(searchParams);
    params.set('sort', sort);
    setSearchParams(params);
  };

  const resetAllFilters = () => {
    setSearchParams({});
    setPriceRange(25000);
    setSelectedSize('');
    setSelectedColor('');
    setCurrentPage(1);
  };

  // Breadcrumb paths helper
  const breadcrumbItems = [];
  if (categoryFilter) {
    breadcrumbItems.push({ label: categoryFilter, link: `/shop?category=${categoryFilter}` });
  }
  if (typeFilter) {
    breadcrumbItems.push({ label: typeFilter, link: `/shop?category=${categoryFilter}&type=${typeFilter}` });
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 font-sans">
      <Breadcrumb items={breadcrumbItems} />

      {/* Title Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-end border-b border-brand-cream-darker pb-6 mb-8 gap-4">
        <div>
          <h1 className="text-3xl font-serif font-bold text-brand-charcoal">
            {categoryFilter ? `${categoryFilter} Collection` : 'Shop All Products'}
          </h1>
          {searchFilter && (
            <p className="text-xs text-brand-charcoal/60 mt-1">
              Search results for: &quot;{searchFilter}&quot; ({totalCount} items found)
            </p>
          )}
        </div>

        {/* Sort select options */}
        <div className="flex items-center gap-2">
          <label className="text-[10px] font-bold uppercase tracking-wider text-brand-charcoal/50">Sort By:</label>
          <select
            value={sortOption}
            onChange={(e) => handleSortChange(e.target.value)}
            className="text-xs font-semibold px-3 py-2 bg-white border border-[#E5E1D8] rounded-brand focus:border-brand-gold focus:ring-0"
          >
            <option value="-createdAt">Newest Arrivals</option>
            <option value="price">Price: Low to High</option>
            <option value="-price">Price: High to Low</option>
            <option value="-soldCount">Best Sellers</option>
          </select>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
        
        {/* Left Side Sidebar Filters */}
        <aside className="flex flex-col gap-8">
          
          {/* Category Filter */}
          <div>
            <h3 className="text-xs font-bold uppercase tracking-widest text-brand-charcoal mb-4">Categories</h3>
            <div className="flex flex-col gap-2.5 text-sm">
              <button
                onClick={() => handleCategoryChange('')}
                className={`text-left ${!categoryFilter ? 'text-brand-gold font-bold' : 'text-brand-charcoal/80 hover:text-brand-gold'}`}
              >
                All Products
              </button>
              <button
                onClick={() => handleCategoryChange('Women')}
                className={`text-left ${categoryFilter === 'Women' ? 'text-brand-gold font-bold' : 'text-brand-charcoal/80 hover:text-brand-gold'}`}
              >
                Women
              </button>
              <button
                onClick={() => handleCategoryChange('Men')}
                className={`text-left ${categoryFilter === 'Men' ? 'text-brand-gold font-bold' : 'text-brand-charcoal/80 hover:text-brand-gold'}`}
              >
                Men
              </button>
              <button
                onClick={() => handleCategoryChange('Accessories')}
                className={`text-left ${categoryFilter === 'Accessories' ? 'text-brand-gold font-bold' : 'text-brand-charcoal/80 hover:text-brand-gold'}`}
              >
                Accessories
              </button>
            </div>
          </div>

          {/* Type Filter (Conditional based on Category enum requirements) */}
          {categoryFilter !== 'Accessories' && (
            <div>
              <h3 className="text-xs font-bold uppercase tracking-widest text-brand-charcoal mb-4">Fabric Type</h3>
              <div className="flex flex-col gap-2.5 text-sm">
                <button
                  onClick={() => handleTypeChange('')}
                  className={`text-left ${!typeFilter ? 'text-brand-gold font-bold' : 'text-brand-charcoal/80 hover:text-brand-gold'}`}
                >
                  All Types
                </button>
                {categoryFilter !== 'Men' && (
                  <button
                    onClick={() => handleTypeChange('Stitched')}
                    className={`text-left ${typeFilter === 'Stitched' ? 'text-brand-gold font-bold' : 'text-brand-charcoal/80 hover:text-brand-gold'}`}
                  >
                    Stitched
                  </button>
                )}
                <button
                  onClick={() => handleTypeChange('Unstitched')}
                  className={`text-left ${typeFilter === 'Unstitched' ? 'text-brand-gold font-bold' : 'text-brand-charcoal/80 hover:text-brand-gold'}`}
                >
                  Unstitched
                </button>
              </div>
            </div>
          )}

          {/* Season Filter */}
          <div>
            <h3 className="text-xs font-bold uppercase tracking-widest text-brand-charcoal mb-4">Season</h3>
            <div className="flex flex-col gap-2.5 text-sm">
              <button
                onClick={() => handleSeasonChange('')}
                className={`text-left ${!seasonFilter ? 'text-brand-gold font-bold' : 'text-brand-charcoal/80 hover:text-brand-gold'}`}
              >
                All Seasons
              </button>
              <button
                onClick={() => handleSeasonChange('Summer')}
                className={`text-left ${seasonFilter === 'Summer' ? 'text-brand-gold font-bold' : 'text-brand-charcoal/80 hover:text-brand-gold'}`}
              >
                Summer Lawn
              </button>
              <button
                onClick={() => handleSeasonChange('Winter')}
                className={`text-left ${seasonFilter === 'Winter' ? 'text-brand-gold font-bold' : 'text-brand-charcoal/80 hover:text-brand-gold'}`}
              >
                Winter Khaddar & Linen
              </button>
            </div>
          </div>

          {/* Price Range Filter */}
          <div>
            <div className="flex justify-between items-center mb-4">
              <h3 className="text-xs font-bold uppercase tracking-widest text-brand-charcoal">Max Price</h3>
              <span className="text-xs font-bold text-brand-gold">PKR {priceRange.toLocaleString()}</span>
            </div>
            <input
              type="range"
              min="1000"
              max="25000"
              step="500"
              value={priceRange}
              onChange={(e) => {
                setCurrentPage(1);
                setPriceRange(parseInt(e.target.value));
              }}
              className="w-full accent-brand-gold"
            />
          </div>

          {/* Size Filter */}
          <div>
            <h3 className="text-xs font-bold uppercase tracking-widest text-brand-charcoal mb-4">Sizes</h3>
            <div className="flex flex-wrap gap-2">
              {sizes.map((s) => (
                <button
                  key={s}
                  onClick={() => {
                    setCurrentPage(1);
                    setSelectedSize(selectedSize === s ? '' : s);
                  }}
                  className={`px-3 py-1.5 border text-xs font-semibold rounded-brand transition-all ${
                    selectedSize === s
                      ? 'bg-brand-charcoal text-white border-brand-charcoal'
                      : 'bg-white text-brand-charcoal border-[#E5E1D8] hover:border-brand-gold'
                  }`}
                >
                  {s}
                </button>
              ))}
            </div>
          </div>

          {/* Color Filter */}
          <div>
            <h3 className="text-xs font-bold uppercase tracking-widest text-brand-charcoal mb-4">Colors</h3>
            <div className="flex flex-wrap gap-2">
              {colors.map((c) => (
                <button
                  key={c}
                  onClick={() => {
                    setCurrentPage(1);
                    setSelectedColor(selectedColor === c ? '' : c);
                  }}
                  className={`px-3 py-1.5 border text-xs font-semibold rounded-brand transition-all ${
                    selectedColor === c
                      ? 'bg-brand-gold text-brand-charcoal border-brand-gold'
                      : 'bg-white text-brand-charcoal border-[#E5E1D8] hover:border-brand-gold'
                  }`}
                >
                  {c}
                </button>
              ))}
            </div>
          </div>

          {/* Clear Filters CTA */}
          <button
            onClick={resetAllFilters}
            className="w-full py-2.5 text-center text-xs font-bold uppercase tracking-widest border border-brand-charcoal text-brand-charcoal hover:bg-brand-charcoal hover:text-white rounded-brand transition-all duration-300"
          >
            Clear Filters
          </button>
        </aside>

        {/* Right Side Products Grid */}
        <main className="lg:col-span-3">
          {loading ? (
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-6">
              {Array(6)
                .fill(0)
                .map((_, idx) => (
                  <ProductSkeleton key={idx} />
                ))}
            </div>
          ) : products.length > 0 ? (
            <>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-6">
                {products.map((product) => (
                  <ProductCard key={product._id} product={product} />
                ))}
              </div>

              {/* Simple Pagination */}
              {totalPages > 1 && (
                <div className="flex justify-center items-center gap-4 mt-12 border-t border-brand-cream-darker pt-8">
                  <button
                    disabled={currentPage === 1}
                    onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                    className="px-4 py-2 border border-[#E5E1D8] hover:border-brand-gold hover:text-brand-gold rounded-brand text-xs font-bold disabled:opacity-30 disabled:cursor-not-allowed"
                  >
                    Previous
                  </button>
                  <span className="text-xs font-bold">
                    Page {currentPage} of {totalPages}
                  </span>
                  <button
                    disabled={currentPage === totalPages}
                    onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
                    className="px-4 py-2 border border-[#E5E1D8] hover:border-brand-gold hover:text-brand-gold rounded-brand text-xs font-bold disabled:opacity-30 disabled:cursor-not-allowed"
                  >
                    Next
                  </button>
                </div>
              )}
            </>
          ) : (
            <div className="text-center py-20 bg-white rounded-brand border border-brand-cream-darker">
              <h3 className="font-serif text-lg font-bold text-brand-charcoal">No Products Found</h3>
              <p className="text-xs text-brand-charcoal/60 mt-2">Try relaxing your filters or typing another search query.</p>
              <button
                onClick={resetAllFilters}
                className="mt-6 inline-block px-6 py-2.5 bg-brand-charcoal text-white text-xs font-bold uppercase tracking-wider rounded-brand hover:bg-brand-gold hover:text-brand-charcoal transition-all"
              >
                Show All Products
              </button>
            </div>
          )}
        </main>
      </div>
    </div>
  );
};

export default ShopPage;
