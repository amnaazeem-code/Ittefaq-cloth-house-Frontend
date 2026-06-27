import React, { useEffect, useState } from 'react';
import { toast } from 'react-hot-toast';
import { getProducts, updateProduct } from '../api/productApi';

export const InventoryPage = () => {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [updatingId, setUpdatingId] = useState(null);

  const fetchProducts = async () => {
    setLoading(true);
    try {
      const res = await getProducts({ limit: 100 });
      setProducts(res.products || []);
    } catch (err) {
      toast.error('Failed to load inventory logs');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProducts();
  }, []);

  const handleStockUpdate = async (product, variantIndex, newStock) => {
    // Optimistic state update
    const updatedVariants = [...product.variants];
    updatedVariants[variantIndex] = {
      ...updatedVariants[variantIndex],
      stock: Math.max(0, parseInt(newStock) || 0),
    };

    setUpdatingId(product._id);
    try {
      await updateProduct(product._id, { variants: updatedVariants });
      toast.success('Stock adjusted successfully');
      setProducts((prev) =>
        prev.map((p) => (p._id === product._id ? { ...p, variants: updatedVariants } : p))
      );
    } catch (err) {
      toast.error('Failed to save stock adjustment');
    } finally {
      setUpdatingId(null);
    }
  };

  return (
    <div className="flex flex-col gap-8 font-sans">
      
      {/* Header */}
      <div className="flex justify-between items-center border-b border-brand-cream-darker pb-6">
        <div>
          <h1 className="text-3xl font-serif font-bold text-brand-charcoal">Inventory Logistics</h1>
          <p className="text-xs text-brand-charcoal/50 uppercase tracking-widest font-bold mt-1">Adjust variant stock limits</p>
        </div>
      </div>

      {/* Grid listing */}
      <div className="bg-white border border-brand-cream-darker rounded-brand shadow-soft overflow-hidden">
        {loading ? (
          <div className="py-12 text-center text-xs font-semibold">Loading logistics table...</div>
        ) : products.length > 0 ? (
          <div className="overflow-x-auto">
            <table className="w-full text-xs text-left">
              <thead>
                <tr className="bg-brand-cream/40 border-b border-brand-cream-darker text-[10px] uppercase font-bold text-brand-charcoal/60 font-sans">
                  <th className="py-3 px-6">Product</th>
                  <th className="py-3 px-6">Size / Option</th>
                  <th className="py-3 px-6">Color</th>
                  <th className="py-3 px-6">SKU</th>
                  <th className="py-3 px-6 w-32">Adjust Stock</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-brand-cream-darker">
                {products.flatMap((product) =>
                  product.variants.map((v, vIdx) => (
                    <tr key={`${product._id}-${vIdx}`} className="hover:bg-brand-cream/20">
                      <td className="py-3.5 px-6">
                        <div className="flex flex-col gap-0.5">
                          <span className="font-bold text-brand-charcoal">{product.name}</span>
                          <span className="text-[10px] text-brand-charcoal/50 uppercase font-semibold">{product.category}</span>
                        </div>
                      </td>
                      <td className="py-3.5 px-6 font-semibold">{v.size}</td>
                      <td className="py-3.5 px-6 font-semibold">{v.color}</td>
                      <td className="py-3.5 px-6 font-semibold uppercase">{v.sku || '-'}</td>
                      <td className="py-3.5 px-6">
                        <input
                          type="number"
                          disabled={updatingId === product._id}
                          defaultValue={v.stock}
                          onBlur={(e) => handleStockUpdate(product, vIdx, e.target.value)}
                          className={`w-20 px-2.5 py-1.5 border rounded-brand text-xs font-bold text-center ${
                            v.stock <= 5 
                              ? 'border-red-300 bg-red-50/20 text-red-600 focus:border-red-500' 
                              : 'border-[#E5E1D8] focus:border-brand-gold'
                          }`}
                        />
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="py-12 text-center text-xs text-brand-charcoal/50">No catalog products found.</div>
        )}
      </div>

    </div>
  );
};

export default InventoryPage;
