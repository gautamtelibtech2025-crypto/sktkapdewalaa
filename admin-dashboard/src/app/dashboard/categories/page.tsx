'use client';

import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Plus, Edit2, Trash2, Image as ImageIcon, X, Upload } from 'lucide-react';
import useSWR, { mutate } from 'swr';
import { api, apiClient } from '@/lib/api-client';

export default function CategoriesPage() {
  const { data: categories, isLoading } = useSWR('/categories');
  const [showModal, setShowModal] = useState(false);
  const [editingCategory, setEditingCategory] = useState<any>(null);
  const [deleteId, setDeleteId] = useState<string | null>(null);
  const [uploading, setUploading] = useState(false);

  const [formData, setFormData] = useState({
    name: '',
    description: '',
    imageUrl: '',
    icon: '',
    sortOrder: 0,
    seoTitle: '',
    seoDesc: '',
  });

  const openCreateModal = () => {
    setEditingCategory(null);
    setFormData({
      name: '',
      description: '',
      imageUrl: '',
      icon: '',
      sortOrder: 0,
      seoTitle: '',
      seoDesc: '',
    });
    setShowModal(true);
  };

  const openEditModal = (category: any) => {
    setEditingCategory(category);
    setFormData({
      name: category.name,
      description: category.description || '',
      imageUrl: category.imageUrl || '',
      icon: category.icon || '',
      sortOrder: category.sortOrder || 0,
      seoTitle: category.seoTitle || '',
      seoDesc: category.seoDesc || '',
    });
    setShowModal(true);
  };

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (file.size > 20 * 1024 * 1024) {
      alert('Image too large (max 20MB)');
      return;
    }

    setUploading(true);
    try {
      const formData = new FormData();
      formData.append('file', file);

      const { data } = await apiClient.post('/media/categories/image', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });

      setFormData(prev => ({ ...prev, imageUrl: data.url }));
    } catch (error: any) {
      alert(error.response?.data?.message || 'Upload failed');
    } finally {
      setUploading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    try {
      if (editingCategory) {
        await api.categories.update(editingCategory.id, formData);
      } else {
        await api.categories.create(formData);
      }
      
      mutate('/categories');
      setShowModal(false);
    } catch (error: any) {
      alert(error.response?.data?.message || 'Failed to save category');
    }
  };

  const handleDelete = async (id: string) => {
    try {
      await api.categories.delete(id);
      mutate('/categories');
      setDeleteId(null);
    } catch (error: any) {
      alert(error.response?.data?.message || 'Failed to delete category');
    }
  };

  return (
    <div className="p-6 space-y-5 max-w-screen-2xl mx-auto">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-bold text-gray-900">Categories</h1>
          <p className="text-sm text-gray-400 mt-0.5">
            {categories?.length || 0} categories total
          </p>
        </div>
        <button onClick={openCreateModal} className="admin-btn-primary text-xs py-2">
          <Plus size={13} />
          Add Category
        </button>
      </div>

      {/* Categories Grid */}
      <div className="admin-card overflow-hidden">
        {isLoading ? (
          <div className="p-8 space-y-3">
            {[1, 2, 3, 4].map(i => <div key={i} className="h-20 skeleton" />)}
          </div>
        ) : categories && categories.length > 0 ? (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-gray-100 bg-gray-50/60">
                  <th className="p-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wide">
                    Category
                  </th>
                  <th className="p-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wide">
                    Description
                  </th>
                  <th className="p-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wide">
                    Products
                  </th>
                  <th className="p-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wide">
                    Sort Order
                  </th>
                  <th className="p-3 w-20" />
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-50">
                {categories.map((category: any, i: number) => (
                  <motion.tr
                    key={category.id}
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ delay: i * 0.04 }}
                    className="hover:bg-gray-50/50 transition-colors"
                  >
                    <td className="p-3">
                      <div className="flex items-center gap-3">
                        {category.imageUrl ? (
                          <img
                            src={category.imageUrl}
                            alt={category.name}
                            className="w-12 h-12 object-cover rounded-sm"
                          />
                        ) : (
                          <div className="w-12 h-12 bg-gray-100 rounded-sm flex items-center justify-center">
                            <ImageIcon size={20} className="text-gray-400" />
                          </div>
                        )}
                        <div>
                          <p className="text-xs font-semibold text-gray-900">{category.name}</p>
                          <p className="text-[10px] text-gray-400">{category.slug}</p>
                        </div>
                      </div>
                    </td>
                    <td className="p-3">
                      <p className="text-xs text-gray-600 max-w-xs truncate">
                        {category.description || '—'}
                      </p>
                    </td>
                    <td className="p-3">
                      <span className="text-xs font-medium text-gray-900">
                        {category._count?.products || 0}
                      </span>
                    </td>
                    <td className="p-3">
                      <span className="text-xs text-gray-600">{category.sortOrder}</span>
                    </td>
                    <td className="p-3">
                      <div className="flex items-center gap-1">
                        <button
                          onClick={() => openEditModal(category)}
                          className="p-1.5 text-gray-400 hover:text-blue-600 transition-colors"
                          title="Edit"
                        >
                          <Edit2 size={14} />
                        </button>
                        <button
                          onClick={() => setDeleteId(category.id)}
                          className="p-1.5 text-gray-400 hover:text-red-500 transition-colors"
                          title="Delete"
                        >
                          <Trash2 size={14} />
                        </button>
                      </div>
                    </td>
                  </motion.tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="text-center py-16">
            <ImageIcon size={32} className="text-gray-200 mx-auto mb-3" />
            <p className="text-sm text-gray-500">No categories yet</p>
            <button onClick={openCreateModal} className="admin-btn-primary text-xs py-2 mt-4">
              <Plus size={13} />
              Create First Category
            </button>
          </div>
        )}
      </div>

      {/* Create/Edit Modal */}
      <AnimatePresence>
        {showModal && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setShowModal(false)}
              className="fixed inset-0 bg-black/40 z-50"
            />
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="fixed top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 z-50 bg-white rounded-sm shadow-xl p-6 w-full max-w-2xl max-h-[90vh] overflow-y-auto"
            >
              <div className="flex items-center justify-between mb-5">
                <h3 className="text-lg font-semibold text-gray-900">
                  {editingCategory ? 'Edit Category' : 'Create Category'}
                </h3>
                <button onClick={() => setShowModal(false)} className="text-gray-400 hover:text-gray-600">
                  <X size={20} />
                </button>
              </div>

              <form onSubmit={handleSubmit} className="space-y-4">
                <div>
                  <label className="block text-xs font-medium text-gray-700 mb-1">
                    Category Name *
                  </label>
                  <input
                    type="text"
                    required
                    value={formData.name}
                    onChange={e => setFormData(prev => ({ ...prev, name: e.target.value }))}
                    className="admin-input text-sm"
                    placeholder="e.g. Shirts, Jeans, Kurtas"
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium text-gray-700 mb-1">
                    Description
                  </label>
                  <textarea
                    value={formData.description}
                    onChange={e => setFormData(prev => ({ ...prev, description: e.target.value }))}
                    className="admin-input text-sm"
                    rows={3}
                    placeholder="Brief description of this category"
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium text-gray-700 mb-2">
                    Category Image
                  </label>
                  {formData.imageUrl ? (
                    <div className="relative inline-block">
                      <img
                        src={formData.imageUrl}
                        alt="Category"
                        className="w-32 h-32 object-cover rounded-sm"
                      />
                      <button
                        type="button"
                        onClick={() => setFormData(prev => ({ ...prev, imageUrl: '' }))}
                        className="absolute -top-2 -right-2 p-1 bg-red-500 text-white rounded-full hover:bg-red-600"
                      >
                        <X size={12} />
                      </button>
                    </div>
                  ) : (
                    <label className="flex flex-col items-center justify-center w-32 h-32 border-2 border-dashed border-gray-300 rounded-sm cursor-pointer hover:border-gray-400">
                      <Upload size={24} className="text-gray-400 mb-2" />
                      <span className="text-xs text-gray-500">Upload Image</span>
                      <input
                        type="file"
                        accept="image/jpeg,image/jpg,image/png,image/webp"
                        onChange={handleImageUpload}
                        className="hidden"
                        disabled={uploading}
                      />
                    </label>
                  )}
                  {uploading && <p className="text-xs text-gray-500 mt-2">Uploading...</p>}
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-medium text-gray-700 mb-1">
                      Icon (emoji or text)
                    </label>
                    <input
                      type="text"
                      value={formData.icon}
                      onChange={e => setFormData(prev => ({ ...prev, icon: e.target.value }))}
                      className="admin-input text-sm"
                      placeholder="👕 or icon name"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-medium text-gray-700 mb-1">
                      Sort Order
                    </label>
                    <input
                      type="number"
                      value={formData.sortOrder}
                      onChange={e => setFormData(prev => ({ ...prev, sortOrder: Number(e.target.value) }))}
                      className="admin-input text-sm"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-medium text-gray-700 mb-1">
                    SEO Title
                  </label>
                  <input
                    type="text"
                    value={formData.seoTitle}
                    onChange={e => setFormData(prev => ({ ...prev, seoTitle: e.target.value }))}
                    className="admin-input text-sm"
                    placeholder="Auto-generated if empty"
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium text-gray-700 mb-1">
                    SEO Description
                  </label>
                  <textarea
                    value={formData.seoDesc}
                    onChange={e => setFormData(prev => ({ ...prev, seoDesc: e.target.value }))}
                    className="admin-input text-sm"
                    rows={2}
                    placeholder="Auto-generated if empty"
                  />
                </div>

                <div className="flex gap-3 justify-end pt-4">
                  <button
                    type="button"
                    onClick={() => setShowModal(false)}
                    className="admin-btn-secondary text-sm py-2 px-6"
                  >
                    Cancel
                  </button>
                  <button type="submit" className="admin-btn-primary text-sm py-2 px-6">
                    {editingCategory ? 'Update' : 'Create'} Category
                  </button>
                </div>
              </form>
            </motion.div>
          </>
        )}
      </AnimatePresence>

      {/* Delete Confirmation */}
      <AnimatePresence>
        {deleteId && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setDeleteId(null)}
              className="fixed inset-0 bg-black/40 z-50"
            />
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="fixed top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 z-50 bg-white rounded-sm shadow-xl p-6 w-80"
            >
              <div className="flex items-center gap-3 mb-4">
                <div className="p-2 bg-red-100 rounded-full">
                  <Trash2 size={16} className="text-red-600" />
                </div>
                <h3 className="text-sm font-semibold text-gray-900">Delete Category?</h3>
              </div>
              <p className="text-xs text-gray-500 mb-5">
                This will hide the category. Products in this category will remain.
              </p>
              <div className="flex gap-2">
                <button onClick={() => setDeleteId(null)} className="admin-btn-secondary flex-1 text-xs">
                  Cancel
                </button>
                <button onClick={() => handleDelete(deleteId)} className="admin-btn-danger flex-1 text-xs">
                  Delete
                </button>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </div>
  );
}
