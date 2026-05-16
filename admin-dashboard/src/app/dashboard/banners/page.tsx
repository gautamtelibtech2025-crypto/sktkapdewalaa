'use client';

import { useState } from 'react';
import useSWR, { mutate } from 'swr';
import { motion, AnimatePresence } from 'framer-motion';
import { Plus, Edit2, Trash2, Image as ImageIcon, ExternalLink, X, Save, Eye, EyeOff } from 'lucide-react';
import Image from 'next/image';
import { api } from '@/lib/api-client';

export default function BannersPage() {
  const { data: banners, isLoading, error } = useSWR('/banners');
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState('');
  const [formData, setFormData] = useState({
    title: '', subtitle: '', imageUrl: '', mobileImageUrl: '',
    linkUrl: '', ctaText: '', position: 'hero', sortOrder: 0, isActive: true,
  });

  const openCreate = () => {
    setEditingId(null);
    setFormData({ title: '', subtitle: '', imageUrl: '', mobileImageUrl: '', linkUrl: '', ctaText: '', position: 'hero', sortOrder: 0, isActive: true });
    setShowForm(true);
    setFormError('');
  };

  const openEdit = (banner: any) => {
    setEditingId(banner.id);
    setFormData({
      title: banner.title, subtitle: banner.subtitle || '', imageUrl: banner.imageUrl,
      mobileImageUrl: banner.mobileImageUrl || '', linkUrl: banner.linkUrl || '',
      ctaText: banner.ctaText || '', position: banner.position || 'hero',
      sortOrder: banner.sortOrder || 0, isActive: banner.isActive,
    });
    setShowForm(true);
    setFormError('');
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setFormError('');
    try {
      if (editingId) { await api.banners.update(editingId, formData); }
      else { await api.banners.create(formData); }
      mutate('/banners');
      setShowForm(false);
    } catch (err: any) {
      setFormError(err.response?.data?.message || 'Failed to save banner');
    } finally { setSaving(false); }
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Delete this banner?')) return;
    try { await api.banners.delete(id); mutate('/banners'); }
    catch { alert('Failed to delete'); }
  };

  return (
    <div className="p-6 space-y-5 max-w-screen-2xl mx-auto">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-bold text-gray-900">Banners</h1>
          <p className="text-sm text-gray-400 mt-0.5">Manage homepage and promotional banners</p>
        </div>
        <button onClick={openCreate} className="admin-btn-primary text-xs py-2">
          <Plus size={13} /> Add Banner
        </button>
      </div>

      {isLoading ? (
        <div className="grid gap-4">{[1, 2].map(i => <div key={i} className="h-40 skeleton" />)}</div>
      ) : error ? (
        <div className="admin-card p-16 text-center"><ImageIcon size={32} className="text-gray-200 mx-auto mb-3" /><p className="text-sm text-gray-500">Failed to load banners</p></div>
      ) : (
        <div className="space-y-4">
          {(banners || []).map((banner: any, i: number) => (
            <motion.div
              key={banner.id}
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.08 }}
              className="admin-card p-4"
            >
              <div className="flex gap-4">
                <div className="w-40 h-24 bg-gray-100 rounded-sm overflow-hidden flex-shrink-0 relative">
                  {banner.imageUrl && (
                    <Image src={banner.imageUrl} alt={banner.title} fill className="object-cover" sizes="160px" />
                  )}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-start justify-between">
                    <div>
                      <h3 className="text-sm font-semibold text-gray-900">{banner.title}</h3>
                      {banner.subtitle && <p className="text-xs text-gray-500 mt-0.5">{banner.subtitle}</p>}
                    </div>
                    <span className={`admin-badge text-[10px] ${banner.isActive ? 'bg-green-50 text-green-700' : 'bg-gray-100 text-gray-500'}`}>
                      {banner.isActive ? 'Active' : 'Inactive'}
                    </span>
                  </div>
                  <div className="flex items-center gap-4 mt-3 text-xs text-gray-400">
                    <span>Position: <span className="text-gray-600 capitalize">{banner.position}</span></span>
                    <span>Order: <span className="text-gray-600">{banner.sortOrder}</span></span>
                    {banner.ctaText && <span>CTA: <span className="text-gray-600">{banner.ctaText}</span></span>}
                  </div>
                </div>
                <div className="flex items-center gap-1">
                  <button onClick={() => openEdit(banner)} className="p-1.5 text-gray-400 hover:text-blue-600"><Edit2 size={14} /></button>
                  <button onClick={() => handleDelete(banner.id)} className="p-1.5 text-gray-400 hover:text-red-500"><Trash2 size={14} /></button>
                </div>
              </div>
            </motion.div>
          ))}
          {(banners || []).length === 0 && (
            <div className="admin-card p-16 text-center"><ImageIcon size={32} className="text-gray-200 mx-auto mb-3" /><p className="text-sm text-gray-500">No banners yet</p></div>
          )}
        </div>
      )}

      {/* Modal */}
      <AnimatePresence>
        {showForm && (
          <>
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setShowForm(false)} className="fixed inset-0 bg-black/40 z-50" />
            <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.95 }} className="fixed top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 z-50 bg-white rounded-sm shadow-xl p-6 w-[500px] max-h-[90vh] overflow-y-auto">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-sm font-semibold text-gray-900">{editingId ? 'Edit' : 'Create'} Banner</h3>
                <button onClick={() => setShowForm(false)} className="text-gray-400 hover:text-gray-600"><X size={16} /></button>
              </div>
              {formError && <p className="text-xs text-red-600 mb-3">{formError}</p>}
              <form onSubmit={handleSubmit} className="space-y-3">
                <div>
                  <label className="block text-xs font-medium text-gray-700 mb-1">Title *</label>
                  <input required type="text" value={formData.title} onChange={e => setFormData(p => ({ ...p, title: e.target.value }))} className="admin-input text-sm" />
                </div>
                <div>
                  <label className="block text-xs font-medium text-gray-700 mb-1">Subtitle</label>
                  <input type="text" value={formData.subtitle} onChange={e => setFormData(p => ({ ...p, subtitle: e.target.value }))} className="admin-input text-sm" />
                </div>
                <div>
                  <label className="block text-xs font-medium text-gray-700 mb-1">Image URL *</label>
                  <input required type="url" value={formData.imageUrl} onChange={e => setFormData(p => ({ ...p, imageUrl: e.target.value }))} className="admin-input text-sm" placeholder="https://..." />
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-medium text-gray-700 mb-1">Link URL</label>
                    <input type="text" value={formData.linkUrl} onChange={e => setFormData(p => ({ ...p, linkUrl: e.target.value }))} className="admin-input text-sm" placeholder="/products" />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-gray-700 mb-1">CTA Text</label>
                    <input type="text" value={formData.ctaText} onChange={e => setFormData(p => ({ ...p, ctaText: e.target.value }))} className="admin-input text-sm" placeholder="Shop Now" />
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-medium text-gray-700 mb-1">Position</label>
                    <select value={formData.position} onChange={e => setFormData(p => ({ ...p, position: e.target.value }))} className="admin-input text-sm">
                      <option value="hero">Hero</option>
                      <option value="promotion">Promotion</option>
                      <option value="category">Category</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-gray-700 mb-1">Sort Order</label>
                    <input type="number" value={formData.sortOrder} onChange={e => setFormData(p => ({ ...p, sortOrder: Number(e.target.value) }))} className="admin-input text-sm" />
                  </div>
                </div>
                <label className="flex items-center gap-2 cursor-pointer pt-1">
                  <input type="checkbox" checked={formData.isActive} onChange={e => setFormData(p => ({ ...p, isActive: e.target.checked }))} className="rounded-sm" />
                  <span className="text-xs text-gray-700">Active</span>
                </label>
                <div className="flex gap-2 pt-2">
                  <button type="button" onClick={() => setShowForm(false)} className="admin-btn-secondary flex-1 text-xs">Cancel</button>
                  <button type="submit" disabled={saving} className="admin-btn-primary flex-1 text-xs disabled:opacity-50"><Save size={13} />{saving ? 'Saving...' : 'Save'}</button>
                </div>
              </form>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </div>
  );
}
