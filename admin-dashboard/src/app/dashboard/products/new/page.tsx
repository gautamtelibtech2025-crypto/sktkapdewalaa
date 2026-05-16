'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { motion } from 'framer-motion';
import { Save, X, Plus, Trash2, Upload, Image as ImageIcon } from 'lucide-react';
import useSWR from 'swr';
import { api, apiClient } from '@/lib/api-client';

export default function NewProductPage() {
  const router = useRouter();
  const { data: categories } = useSWR('/categories');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [uploadingImages, setUploadingImages] = useState(false);
  const [productId, setProductId] = useState<string | null>(null);
  const [uploadedImages, setUploadedImages] = useState<any[]>([]);

  const [formData, setFormData] = useState({
    name: '',
    description: '',
    shortDesc: '',
    categoryId: '',
    brand: 'SKT KAPDEWALA',
    status: 'draft' as 'draft' | 'active' | 'inactive',
    isFeatured: false,
    isNew: false,
    tags: [] as string[],
    material: '',
    careInstructions: '',
    variants: [
      { size: 'M', color: 'Black', colorHex: '#000000', price: 0, comparePrice: 0, costPrice: 0, sku: '' }
    ],
  });

  const [tagInput, setTagInput] = useState('');

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    if (files.length === 0) return;

    if (!formData.name || !formData.categoryId) {
      alert('Please enter product name and select category first');
      return;
    }

    setUploadingImages(true);
    try {
      let currentProductId = productId;

      // Create product if not exists
      if (!currentProductId) {
        const tempPayload = {
          name: formData.name,
          categoryId: formData.categoryId,
          status: 'draft' as const,
          brand: formData.brand,
          variants: [{ size: 'M', color: 'Default', price: 0, sku: '' }],
        };

        const response = await api.products.create(tempPayload);
        currentProductId = response.data?.id || response.id;
        setProductId(currentProductId);
      }

      // Upload images
      for (const file of files) {
        if (file.size > 20 * 1024 * 1024) {
          alert(`${file.name} is too large (max 20MB)`);
          continue;
        }

        const uploadFormData = new FormData();
        uploadFormData.append('file', file);

        const { data } = await apiClient.post(`/media/products/${currentProductId}/images`, uploadFormData, {
          headers: { 'Content-Type': 'multipart/form-data' },
        });

        setUploadedImages(prev => [...prev, data]);
      }
    } catch (error: any) {
      alert(error.response?.data?.message || 'Upload failed');
    } finally {
      setUploadingImages(false);
    }
  };

  const removeImage = async (mediaId: string, index: number) => {
    try {
      await apiClient.delete(`/media/${mediaId}`);
      setUploadedImages(prev => prev.filter((_, i) => i !== index));
    } catch (error) {
      alert('Failed to delete image');
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      const payload = {
        ...formData,
        variants: formData.variants.map(v => ({
          ...v,
          price: Number(v.price),
          comparePrice: v.comparePrice ? Number(v.comparePrice) : undefined,
          costPrice: v.costPrice ? Number(v.costPrice) : undefined,
        })),
      };

      if (productId) {
        // Update existing draft
        await api.products.update(productId, payload);
      } else {
        // Create new
        await api.products.create(payload);
      }

      router.push('/dashboard/products');
    } catch (err: any) {
      setError(err.response?.data?.message || 'Failed to save product');
    } finally {
      setLoading(false);
    }
  };

  const addVariant = () => {
    setFormData(prev => ({
      ...prev,
      variants: [...prev.variants, { size: 'M', color: 'Black', colorHex: '#000000', price: 0, comparePrice: 0, costPrice: 0, sku: '' }],
    }));
  };

  const removeVariant = (index: number) => {
    setFormData(prev => ({
      ...prev,
      variants: prev.variants.filter((_, i) => i !== index),
    }));
  };

  const updateVariant = (index: number, field: string, value: any) => {
    setFormData(prev => ({
      ...prev,
      variants: prev.variants.map((v, i) => i === index ? { ...v, [field]: value } : v),
    }));
  };

  const addTag = () => {
    if (tagInput.trim() && !formData.tags.includes(tagInput.trim())) {
      setFormData(prev => ({ ...prev, tags: [...prev.tags, tagInput.trim()] }));
      setTagInput('');
    }
  };

  const removeTag = (tag: string) => {
    setFormData(prev => ({ ...prev, tags: prev.tags.filter(t => t !== tag) }));
  };

  return (
    <div className="p-6 max-w-5xl mx-auto">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-xl font-bold text-gray-900">Create New Product</h1>
          <p className="text-sm text-gray-400 mt-0.5">Add a new product to your catalog</p>
        </div>
        <button
          onClick={() => router.back()}
          className="admin-btn-secondary text-xs py-2"
        >
          <X size={13} />
          Cancel
        </button>
      </div>

      {error && (
        <div className="admin-card p-4 mb-5 bg-red-50 border-red-200">
          <p className="text-xs text-red-600">{error}</p>
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-5">
        {/* Basic Info */}
        <div className="admin-card p-5">
          <h2 className="text-sm font-semibold text-gray-900 mb-4">Basic Information</h2>
          <div className="space-y-4">
            <div>
              <label className="block text-xs font-medium text-gray-700 mb-1">Product Name *</label>
              <input
                type="text"
                required
                value={formData.name}
                onChange={e => setFormData(prev => ({ ...prev, name: e.target.value }))}
                className="admin-input text-sm"
                placeholder="e.g. Premium Cotton Shirt"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-gray-700 mb-1">Short Description</label>
              <input
                type="text"
                value={formData.shortDesc}
                onChange={e => setFormData(prev => ({ ...prev, shortDesc: e.target.value }))}
                className="admin-input text-sm"
                placeholder="Brief product description"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-gray-700 mb-1">Full Description</label>
              <textarea
                value={formData.description}
                onChange={e => setFormData(prev => ({ ...prev, description: e.target.value }))}
                className="admin-input text-sm"
                rows={4}
                placeholder="Detailed product description"
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-medium text-gray-700 mb-1">Category *</label>
                <select
                  required
                  value={formData.categoryId}
                  onChange={e => setFormData(prev => ({ ...prev, categoryId: e.target.value }))}
                  className="admin-input text-sm"
                >
                  <option value="">Select category</option>
                  {categories?.map((cat: any) => (
                    <option key={cat.id} value={cat.id}>{cat.name}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-medium text-gray-700 mb-1">Brand</label>
                <input
                  type="text"
                  value={formData.brand}
                  onChange={e => setFormData(prev => ({ ...prev, brand: e.target.value }))}
                  className="admin-input text-sm"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-medium text-gray-700 mb-1">Material</label>
                <input
                  type="text"
                  value={formData.material}
                  onChange={e => setFormData(prev => ({ ...prev, material: e.target.value }))}
                  className="admin-input text-sm"
                  placeholder="e.g. 100% Cotton"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-gray-700 mb-1">Status</label>
                <select
                  value={formData.status}
                  onChange={e => setFormData(prev => ({ ...prev, status: e.target.value as any }))}
                  className="admin-input text-sm"
                >
                  <option value="draft">Draft</option>
                  <option value="active">Active</option>
                  <option value="inactive">Inactive</option>
                </select>
              </div>
            </div>

            <div>
              <label className="block text-xs font-medium text-gray-700 mb-1">Care Instructions</label>
              <textarea
                value={formData.careInstructions}
                onChange={e => setFormData(prev => ({ ...prev, careInstructions: e.target.value }))}
                className="admin-input text-sm"
                rows={2}
                placeholder="Washing and care instructions"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-gray-700 mb-2">Tags</label>
              <div className="flex gap-2 mb-2">
                <input
                  type="text"
                  value={tagInput}
                  onChange={e => setTagInput(e.target.value)}
                  onKeyPress={e => e.key === 'Enter' && (e.preventDefault(), addTag())}
                  className="admin-input text-sm flex-1"
                  placeholder="Add tag and press Enter"
                />
                <button type="button" onClick={addTag} className="admin-btn-secondary text-xs py-2">
                  Add
                </button>
              </div>
              <div className="flex flex-wrap gap-2">
                {formData.tags.map(tag => (
                  <span key={tag} className="admin-badge text-xs bg-gray-100 text-gray-700 flex items-center gap-1">
                    {tag}
                    <button type="button" onClick={() => removeTag(tag)} className="hover:text-red-600">
                      <X size={12} />
                    </button>
                  </span>
                ))}
              </div>
            </div>

            <div className="flex gap-4">
              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={formData.isFeatured}
                  onChange={e => setFormData(prev => ({ ...prev, isFeatured: e.target.checked }))}
                  className="rounded-sm"
                />
                <span className="text-xs text-gray-700">Featured Product</span>
              </label>
              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={formData.isNew}
                  onChange={e => setFormData(prev => ({ ...prev, isNew: e.target.checked }))}
                  className="rounded-sm"
                />
                <span className="text-xs text-gray-700">New Arrival</span>
              </label>
            </div>
          </div>
        </div>

        {/* Product Images */}
        <div className="admin-card p-5">
          <h2 className="text-sm font-semibold text-gray-900 mb-4">Product Images</h2>
          
          <div className="space-y-4">
            <div>
              <label className="flex flex-col items-center justify-center w-full h-32 border-2 border-dashed border-gray-300 rounded-sm cursor-pointer hover:border-gray-400">
                <Upload size={32} className="text-gray-400 mb-2" />
                <span className="text-sm text-gray-600">Click to upload images</span>
                <span className="text-xs text-gray-400 mt-1">JPG, PNG, WEBP (max 20MB each)</span>
                <input
                  type="file"
                  accept="image/jpeg,image/jpg,image/png,image/webp"
                  multiple
                  onChange={handleImageUpload}
                  className="hidden"
                  disabled={uploadingImages}
                />
              </label>
              {uploadingImages && <p className="text-xs text-gray-500 mt-2">Uploading...</p>}
            </div>

            {uploadedImages.length > 0 && (
              <div className="grid grid-cols-4 gap-4">
                {uploadedImages.map((img, index) => (
                  <div key={img.id} className="relative group">
                    <img
                      src={img.url}
                      alt={`Product ${index + 1}`}
                      className="w-full h-32 object-cover rounded-sm"
                    />
                    <button
                      type="button"
                      onClick={() => removeImage(img.id, index)}
                      className="absolute top-2 right-2 p-1 bg-red-500 text-white rounded-full opacity-0 group-hover:opacity-100 transition-opacity"
                    >
                      <X size={14} />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Variants */}
        <div className="admin-card p-5">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-sm font-semibold text-gray-900">Product Variants</h2>
            <button type="button" onClick={addVariant} className="admin-btn-secondary text-xs py-1.5">
              <Plus size={13} />
              Add Variant
            </button>
          </div>

          <div className="space-y-4">
            {formData.variants.map((variant, index) => (
              <div key={index} className="border border-gray-100 p-4 rounded-sm">
                <div className="flex items-center justify-between mb-3">
                  <span className="text-xs font-medium text-gray-700">Variant {index + 1}</span>
                  {formData.variants.length > 1 && (
                    <button
                      type="button"
                      onClick={() => removeVariant(index)}
                      className="text-red-500 hover:text-red-600"
                    >
                      <Trash2 size={14} />
                    </button>
                  )}
                </div>

                <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
                  <div>
                    <label className="block text-xs font-medium text-gray-700 mb-1">Size *</label>
                    <input
                      type="text"
                      required
                      value={variant.size}
                      onChange={e => updateVariant(index, 'size', e.target.value)}
                      className="admin-input text-sm"
                      placeholder="S, M, L, XL"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-medium text-gray-700 mb-1">Color *</label>
                    <input
                      type="text"
                      required
                      value={variant.color}
                      onChange={e => updateVariant(index, 'color', e.target.value)}
                      className="admin-input text-sm"
                      placeholder="Black, White"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-medium text-gray-700 mb-1">Color Hex</label>
                    <input
                      type="text"
                      value={variant.colorHex}
                      onChange={e => updateVariant(index, 'colorHex', e.target.value)}
                      className="admin-input text-sm"
                      placeholder="#000000"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-medium text-gray-700 mb-1">Price (₹) *</label>
                    <input
                      type="number"
                      required
                      min="0"
                      step="0.01"
                      value={variant.price}
                      onChange={e => updateVariant(index, 'price', e.target.value)}
                      className="admin-input text-sm"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-medium text-gray-700 mb-1">Compare Price (₹)</label>
                    <input
                      type="number"
                      min="0"
                      step="0.01"
                      value={variant.comparePrice}
                      onChange={e => updateVariant(index, 'comparePrice', e.target.value)}
                      className="admin-input text-sm"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-medium text-gray-700 mb-1">Cost Price (₹)</label>
                    <input
                      type="number"
                      min="0"
                      step="0.01"
                      value={variant.costPrice}
                      onChange={e => updateVariant(index, 'costPrice', e.target.value)}
                      className="admin-input text-sm"
                    />
                  </div>

                  <div className="md:col-span-3">
                    <label className="block text-xs font-medium text-gray-700 mb-1">SKU</label>
                    <input
                      type="text"
                      value={variant.sku}
                      onChange={e => updateVariant(index, 'sku', e.target.value)}
                      className="admin-input text-sm"
                      placeholder="Auto-generated if empty"
                    />
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Actions */}
        <div className="flex gap-3 justify-end">
          <button
            type="button"
            onClick={() => router.back()}
            className="admin-btn-secondary text-sm py-2 px-6"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={loading}
            className="admin-btn-primary text-sm py-2 px-6 disabled:opacity-50"
          >
            <Save size={14} />
            {loading ? 'Creating...' : 'Create Product'}
          </button>
        </div>
      </form>
    </div>
  );
}
