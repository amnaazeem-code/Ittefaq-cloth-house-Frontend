import React, { useEffect, useState } from 'react';
import { useNavigate, useParams, Link } from 'react-router-dom';
import { toast } from 'react-hot-toast';
import { createProduct, updateProduct, getProductBySlug } from '../api/productApi';
import api from '../api/axios';
import Input from '../components/ui/Input';
import Button from '../components/ui/Button';

export const ProductFormPage = () => {
  const navigate = useNavigate();
  const { id } = useParams(); // present if edit mode
  const isEditMode = !!id;

  const [loading, setLoading] = useState(false);
  const [fetching, setFetching] = useState(false);

  // Form Fields State
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [price, setPrice] = useState('');
  const [discountPrice, setDiscountPrice] = useState('');
  const [category, setCategory] = useState('Women');
  const [type, setType] = useState('Stitched');
  const [season, setSeason] = useState('Both');
  const [fabric, setFabric] = useState('');
  const [images, setImages] = useState(['']); // array of image strings
  
  // Variants State
  const [variants, setVariants] = useState([{ size: 'M', color: 'White', colorHex: '#FFFFFF', stock: 10, sku: '' }]);

  useEffect(() => {
    if (!isEditMode) return;

    const fetchProduct = async () => {
      setFetching(true);
      try {
        // Since getProductBySlug takes slug, let's fetch product from list or ID endpoint
        // For convenience, we can query by ID directly from backend: GET /api/products/id (or list and filter)
        // Let's create a custom getProductById in productApi if needed, or query direct
        const res = await api.get(`/products`); // get list and filter
        const found = res.data.products?.find((p) => p._id === id);
        if (found) {
          setName(found.name);
          setDescription(found.description);
          setPrice(found.price);
          setDiscountPrice(found.discountPrice || '');
          setCategory(found.category);
          setType(found.type || '');
          setSeason(found.season);
          setFabric(found.fabric || '');
          setImages(found.images || ['']);
          setVariants(found.variants || []);
        }
      } catch (err) {
        toast.error('Failed to load product details');
      } finally {
        setFetching(false);
      }
    };
    fetchProduct();
  }, [id, isEditMode]);

  const handleAddImageRow = () => {
    setImages([...images, '']);
  };

  const handleImageChange = (index, value) => {
    const updated = [...images];
    updated[index] = value;
    setImages(updated);
  };

  const handleRemoveImageRow = (index) => {
    if (images.length === 1) return;
    setImages(images.filter((_, i) => i !== index));
  };

  const handleAddVariantRow = () => {
    setVariants([...variants, { size: 'M', color: 'White', colorHex: '#FFFFFF', stock: 10, sku: '' }]);
  };

  const handleVariantChange = (index, field, value) => {
    const updated = [...variants];
    updated[index][field] = value;
    setVariants(updated);
  };

  const handleRemoveVariantRow = (index) => {
    if (variants.length === 1) return;
    setVariants(variants.filter((_, i) => i !== index));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (variants.length === 0) {
      toast.error('Please add at least one Size/Color variant option');
      return;
    }

    setLoading(true);

    const payload = {
      name,
      description,
      price: parseFloat(price),
      discountPrice: discountPrice ? parseFloat(discountPrice) : null,
      category,
      type: category === 'Accessories' ? null : type,
      season,
      fabric,
      images: images.filter((img) => img.trim() !== ''),
      variants,
    };

    try {
      if (isEditMode) {
        await updateProduct(id, payload);
        toast.success('Product updated successfully!');
      } else {
        await createProduct(payload);
        toast.success('Product created successfully!');
      }
      navigate('/admin/products');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to save product details');
    } finally {
      setLoading(false);
    }
  };

  if (fetching) {
    return <div className="text-sm font-semibold py-10">Fetching product details...</div>;
  }

  return (
    <div className="max-w-4xl flex flex-col gap-8 font-sans text-left">
      <div>
        <h1 className="text-3xl font-serif font-bold text-brand-charcoal">
          {isEditMode ? 'Edit Product Details' : 'Add New Product'}
        </h1>
        <p className="text-xs text-brand-charcoal/50 uppercase tracking-widest font-bold mt-1">Specify catalog and variant stock properties</p>
      </div>

      <form onSubmit={handleSubmit} className="flex flex-col gap-6 bg-white border border-brand-cream-darker p-8 rounded-brand shadow-soft">
        
        {/* Core fields */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <Input
            label="Product Name"
            required
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="e.g. Ivory Lawn Kurta"
          />
          <Input
            label="Fabric Blend"
            value={fabric}
            onChange={(e) => setFabric(e.target.value)}
            placeholder="e.g. 100% Egyptian Lawn Cotton"
          />
          <Input
            label="Base Price (PKR)"
            type="number"
            required
            value={price}
            onChange={(e) => setPrice(e.target.value)}
            placeholder="5500"
          />
          <Input
            label="Discount Price (PKR - Optional)"
            type="number"
            value={discountPrice}
            onChange={(e) => setDiscountPrice(e.target.value)}
            placeholder="4950"
          />
        </div>

        {/* Dropdowns */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div>
            <label className="block text-xs font-semibold text-brand-charcoal/80 uppercase tracking-wider mb-2">Category</label>
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className="w-full px-4 py-3 bg-white border border-[#E5E1D8] rounded-brand text-brand-charcoal text-sm"
            >
              <option value="Women">Women</option>
              <option value="Men">Men</option>
              <option value="Accessories">Accessories</option>
            </select>
          </div>

          <div>
            <label className="block text-xs font-semibold text-brand-charcoal/80 uppercase tracking-wider mb-2">Fabric Type</label>
            <select
              value={type}
              disabled={category === 'Accessories'}
              onChange={(e) => setType(e.target.value)}
              className="w-full px-4 py-3 bg-white border border-[#E5E1D8] rounded-brand text-brand-charcoal text-sm disabled:opacity-30 disabled:cursor-not-allowed"
            >
              {category !== 'Men' && <option value="Stitched">Stitched</option>}
              <option value="Unstitched">Unstitched</option>
            </select>
          </div>

          <div>
            <label className="block text-xs font-semibold text-brand-charcoal/80 uppercase tracking-wider mb-2">Season</label>
            <select
              value={season}
              onChange={(e) => setSeason(e.target.value)}
              className="w-full px-4 py-3 bg-white border border-[#E5E1D8] rounded-brand text-brand-charcoal text-sm"
            >
              <option value="Summer">Summer Lawn</option>
              <option value="Winter">Winter Khaddar</option>
              <option value="Both">All Seasons / Neutral</option>
            </select>
          </div>
        </div>

        {/* Description */}
        <div>
          <label className="block text-xs font-semibold text-brand-charcoal/80 uppercase tracking-wider mb-2">Description</label>
          <textarea
            rows="5"
            required
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Intricate block prints, embroidery patches details..."
            className="w-full px-4 py-3 bg-white border border-[#E5E1D8] rounded-brand text-sm focus:border-brand-gold focus:ring-0"
          />
        </div>

        {/* Image URLs lists */}
        <div>
          <div className="flex justify-between items-center mb-3">
            <h4 className="text-xs font-bold uppercase tracking-widest text-brand-charcoal">Product Photos (Image URLs)</h4>
            <button
              type="button"
              onClick={handleAddImageRow}
              className="text-xs text-brand-gold underline font-bold"
            >
              + Add Image Row
            </button>
          </div>
          <div className="flex flex-col gap-2">
            {images.map((img, idx) => (
              <div key={idx} className="flex gap-2">
                <input
                  type="text"
                  required
                  value={img}
                  onChange={(e) => handleImageChange(idx, e.target.value)}
                  placeholder="https://images.unsplash.com/photo-..."
                  className="flex-1 px-4 py-2 border border-[#E5E1D8] rounded-brand text-xs focus:border-brand-gold focus:ring-0"
                />
                <button
                  type="button"
                  onClick={() => handleRemoveImageRow(idx)}
                  className="text-red-600 hover:text-red-500 text-xs font-bold"
                >
                  Remove
                </button>
              </div>
            ))}
          </div>
        </div>

        {/* Variant list builder */}
        <div className="border-t border-brand-cream-darker pt-6">
          <div className="flex justify-between items-center mb-4">
            <h4 className="text-xs font-bold uppercase tracking-widest text-brand-charcoal">Size & Color Stock Options</h4>
            <button
              type="button"
              onClick={handleAddVariantRow}
              className="text-xs text-brand-gold underline font-bold"
            >
              + Add Size Option
            </button>
          </div>

          <div className="flex flex-col gap-3">
            {variants.map((v, idx) => (
              <div key={idx} className="grid grid-cols-2 md:grid-cols-5 gap-2.5 items-end">
                <div>
                  <label className="block text-[10px] text-brand-charcoal/50 uppercase font-bold mb-1">Size</label>
                  <select
                    value={v.size}
                    onChange={(e) => handleVariantChange(idx, 'size', e.target.value)}
                    className="w-full px-3 py-2 bg-white border border-[#E5E1D8] rounded-brand text-xs font-semibold"
                  >
                    <option value="S">S</option>
                    <option value="M">M</option>
                    <option value="L">L</option>
                    <option value="XL">XL</option>
                    <option value="Standard">Standard</option>
                    <option value="Unstitched Fabric">Unstitched Fabric</option>
                  </select>
                </div>

                <div>
                  <label className="block text-[10px] text-brand-charcoal/50 uppercase font-bold mb-1">Color</label>
                  <input
                    type="text"
                    required
                    value={v.color}
                    onChange={(e) => handleVariantChange(idx, 'color', e.target.value)}
                    placeholder="e.g. Navy Blue"
                    className="w-full px-3 py-2 border border-[#E5E1D8] rounded-brand text-xs"
                  />
                </div>

                <div>
                  <label className="block text-[10px] text-brand-charcoal/50 uppercase font-bold mb-1">Color Hex</label>
                  <input
                    type="text"
                    required
                    value={v.colorHex}
                    onChange={(e) => handleVariantChange(idx, 'colorHex', e.target.value)}
                    placeholder="#000000"
                    className="w-full px-3 py-2 border border-[#E5E1D8] rounded-brand text-xs"
                  />
                </div>

                <div>
                  <label className="block text-[10px] text-brand-charcoal/50 uppercase font-bold mb-1">Stock Level</label>
                  <input
                    type="number"
                    required
                    value={v.stock}
                    onChange={(e) => handleVariantChange(idx, 'stock', parseInt(e.target.value))}
                    placeholder="10"
                    className="w-full px-3 py-2 border border-[#E5E1D8] rounded-brand text-xs"
                  />
                </div>

                <div className="flex gap-2 justify-between items-center">
                  <div className="flex-grow">
                    <label className="block text-[10px] text-brand-charcoal/50 uppercase font-bold mb-1">SKU (Opt)</label>
                    <input
                      type="text"
                      value={v.sku}
                      onChange={(e) => handleVariantChange(idx, 'sku', e.target.value)}
                      placeholder="ICH-LAWN-M"
                      className="w-full px-3 py-2 border border-[#E5E1D8] rounded-brand text-xs"
                    />
                  </div>
                  <button
                    type="button"
                    onClick={() => handleRemoveVariantRow(idx)}
                    className="text-red-600 font-bold text-xs hover:underline mt-6"
                  >
                    Remove
                  </button>
                </div>

              </div>
            ))}
          </div>
        </div>

        {/* Submit */}
        <div className="flex justify-end gap-4 mt-4">
          <Link to="/admin/products">
            <Button variant="secondary" className="px-6 py-2.5">
              Cancel
            </Button>
          </Link>
          <Button type="submit" loading={loading} variant="primary" className="px-8 py-2.5">
            Save Product
          </Button>
        </div>

      </form>
    </div>
  );
};

export default ProductFormPage;
// Add tags inside class link tags if they represent React components: [Input](file:///c:/Users/HP/OneDrive/Documents/Projects/Ittefaq%20Clothing%20House/frontend/src/components/ui/Input.jsx), [Button](file:///c:/Users/HP/OneDrive/Documents/Projects/Ittefaq%20Clothing%20House/frontend/src/components/ui/Button.jsx)
