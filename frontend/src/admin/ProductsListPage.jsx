import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { toast } from 'react-hot-toast';
import { getProducts, deleteProduct } from '../api/productApi';
import { formatCurrency } from '../utils/formatCurrency';
import Badge from '../components/ui/Badge';
import Button from '../components/ui/Button';

export const ProductsListPage = () => {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');

  const fetchProductList = async () => {
    setLoading(true);
    try {
      const res = await getProducts({ limit: 100 }); // fetch large list
      setProducts(res.products || []);
    } catch (err) {
      toast.error('Failed to load products');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProductList();
  }, []);

  const handleArchive = async (id) => {
    if (!window.confirm('Are you sure you want to archive this product? It will hide from customers.')) return;
    try {
      await deleteProduct(id);
      toast.success('Product archived successfully');
      fetchProductList();
    } catch (e) {
      toast.error('Could not archive product');
    }
  };

  const filteredProducts = products.filter((p) =>
    p.name.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="flex flex-col gap-8 font-sans">
      
      {/* Header with quick CTA */}
      <div className="flex justify-between items-center border-b border-brand-sand-50-darker pb-6">
        <div>
          <h1 className="text-3xl font-serif font-bold text-brand-forest">Products Catalog</h1>
          <p className="text-xs text-brand-forest/50 uppercase tracking-widest font-bold mt-1">Manage stitched & unstitched items</p>
        </div>
        <Link to="/admin/products/new">
          <Button variant="gold" className="text-xs font-bold uppercase tracking-wider">
            + Add Product
          </Button>
        </Link>
      </div>

      {/* Search Filter input */}
      <div className="w-full max-w-sm">
        <input
          type="text"
          placeholder="Filter by product name..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="w-full px-4 py-2 border border-[#E5E1D8] bg-white rounded-brand text-xs font-semibold focus:border-brand-tan focus:ring-0"
        />
      </div>

      {/* Catalog Table */}
      <div className="bg-white border border-brand-sand-50-darker rounded-brand shadow-soft overflow-hidden">
        {loading ? (
          <div className="py-12 text-center text-xs font-semibold">Loading product table...</div>
        ) : filteredProducts.length > 0 ? (
          <div className="overflow-x-auto">
            <table className="w-full text-xs text-left">
              <thead>
                <tr className="bg-brand-sand-50/40 border-b border-brand-sand-50-darker text-[10px] uppercase font-bold text-brand-forest/60">
                  <th className="py-3 px-6">Image</th>
                  <th className="py-3 px-6">Product Name</th>
                  <th className="py-3 px-6">Category</th>
                  <th className="py-3 px-6">Type</th>
                  <th className="py-3 px-6">Price</th>
                  <th className="py-3 px-6">Total Stock</th>
                  <th className="py-3 px-6">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-brand-sand-50-darker">
                {filteredProducts.map((p) => {
                  const stockSum = p.variants?.reduce((sum, v) => sum + v.stock, 0) || 0;
                  return (
                    <tr key={p._id} className="hover:bg-brand-sand-50/20">
                      <td className="py-3 px-6">
                        <img
                          src={p.images[0]}
                          alt={p.name}
                          className="w-10 h-12 object-cover rounded bg-brand-sand-50-darker"
                        />
                      </td>
                      <td className="py-3 px-6 font-semibold truncate max-w-xs">{p.name}</td>
                      <td className="py-3 px-6">{p.category}</td>
                      <td className="py-3 px-6">{p.type || '-'}</td>
                      <td className="py-3 px-6 font-semibold">{formatCurrency(p.price)}</td>
                      <td className="py-3 px-6">
                        <span className={`font-bold ${stockSum <= 5 ? 'text-red-600' : 'text-brand-forest'}`}>
                          {stockSum} units
                        </span>
                      </td>
                      <td className="py-3 px-6 flex items-center gap-3 mt-1.5">
                        <Link to={`/admin/products/edit/${p._id}`} className="text-brand-tan font-bold hover:underline">
                          Edit
                        </Link>
                        <button
                          onClick={() => handleArchive(p._id)}
                          className="text-red-600 font-bold hover:underline"
                        >
                          Archive
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="py-12 text-center text-xs text-brand-forest/50">No products found in this category.</div>
        )}
      </div>

    </div>
  );
};

export default ProductsListPage;
// Add tags inside class link tags if they represent React components: [Button](file:///c:/Users/HP/OneDrive/Documents/Projects/Ittefaq%20Clothing%20House/frontend/src/components/ui/Button.jsx)
