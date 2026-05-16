'use client';

import { useState } from 'react';
import useSWR, { mutate } from 'swr';
import { motion, AnimatePresence } from 'framer-motion';
import { Plus, Edit2, Trash2, Percent, Search, X, Save, ToggleLeft, ToggleRight } from 'lucide-react';
import { api } from '@/lib/api-client';
import { formatPrice, formatDate } from '../lib/utils';

export default function CouponsPage() {
  const { data: coupons, isLoading, error } = useSWR('/coupons');
  const [search, setSearch] = useState('');
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState('');
  const [formData, setFormData] = useState({
    code: '', name: '', description: '', type: 'percentage' as string,
    value: 0, minPurchase: 0, maxDiscount: 0, usageLimit: 100, perUserLimit: 1, isActive: true,
  });

  const filtered = (coupons || []).filter((c: any) =>
    c.code?.toLowerCase().includes(search.toLowerCase()) ||
    c.name?.toLowerCase().includes(search.toLowerCase())
  );

  const openCreate = () => {
    setEditingId(null);
    setFormData({ code: '', name: '', description: '', type: 'percentage', value: 0, minPurchase: 0, maxDiscount: 0, usageLimit: 100, perUserLimit: 1, isActive: true });
    setShowForm(true);
    setFormError('');
  };

  const openEdit = (coupon: any) => {
    setEditingId(coupon.id);
    setFormData({
      code: coupon.code, name: coupon.name, description: coupon.description || '',
      type: coupon.type, value: Number(coupon.value), minPurchase: Number(coupon.minPurchase || 0),
      maxDiscount: Number(coupon.maxDiscount || 0), usageLimit: coupon.usageLimit || 100,
      perUserLimit: coupon.perUserLimit || 1, isActive: coupon.isActive,
    });
    setShowForm(true);
    setFormError('');
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setFormError('');
    try {
      if (editingId) { await api.coupons.update(editingId, formData); }
      else { await api.coupons.create(formData); }
      mutate('/coupons');
      setShowForm(false);
    } catch (err: any) {
      setFormError(err.response?.data?.message || 'Failed to save coupon');
    } finally { setSaving(false); }
  };

  const TYPE_LABELS: Record<string, string> = {
    percentage: 'Percentage', fixed: 'Fixed Amount', free_shipping: 'Free Shipping',
  };

  return (
    <div className="p-6 space-y-5 max-w-screen-2xl mx-auto">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-bold text-gray-900">Coupons</h1>
          <p className="text-sm text-gray-400 mt-0.5">{coupons?.length || 0} coupon codes</p>
        </div>
        <button onClick={openCreate} className="admin-btn-primary text-xs py-2">
          <Plus size={13} /> Add Coupon
        </button>
      </div>

      <div className="admin-card p-4">
        <div className="relative">
          <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
          <input type="text" value={search} onChange={e => setSearch(e.target.value)} placeholder="Search coupons..." className="admin-input pl-9 text-xs" />
        </div>
      </div>

      <div className="admin-card overflow-hidden">
        {isLoading ? (
          <div className="p-8 space-y-3">{[1, 2, 3].map(i => <div key={i} className="h-14 skeleton" />)}</div>
        ) : error ? (
          <div className="text-center py-16"><Percent size={32} className="text-gray-200 mx-auto mb-3" /><p className="text-sm text-gray-500">Failed to load coupons</p></div>
        ) : (
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-gray-100 bg-gray-50/60">
                <th className="p-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wide">Code</th>
                <th className="p-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wide">Name</th>
                <th className="p-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wide">Type</th>
                <th className="p-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wide">Value</th>
                <th className="p-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wide">Min. Purchase</th>
                <th className="p-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wide">Status</th>
                <th className="p-3 w-20" />
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {filtered.map((coupon: any, i: number) => (
                <motion.tr key={coupon.id} initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: i * 0.03 }} className="hover:bg-gray-50/50">
                  <td className="p-3"><span className="text-xs font-mono font-semibold text-gray-900">{coupon.code}</span></td>
                  <td className="p-3"><span className="text-xs text-gray-700">{coupon.name}</span></td>
                  <td className="p-3"><span className="admin-badge text-[10px] bg-blue-50 text-blue-700">{TYPE_LABELS[coupon.type] || coupon.type}</span></td>
                  <td className="p-3"><span className="text-xs font-semibold text-gray-900">{coupon.type === 'percentage' ? `${coupon.value}%` : coupon.type === 'free_shipping' ? '—' : formatPrice(Number(coupon.value))}</span></td>
                  <td className="p-3"><span className="text-xs text-gray-500">{formatPrice(Number(coupon.minPurchase || 0))}</span></td>
                  <td className="p-3"><span className={`admin-badge text-[10px] ${coupon.isActive ? 'bg-green-50 text-green-700' : 'bg-gray-100 text-gray-500'}`}>{coupon.isActive ? 'Active' : 'Inactive'}</span></td>
                  <td className="p-3">
                    <button onClick={() => openEdit(coupon)} className="p-1.5 text-gray-400 hover:text-blue-600"><Edit2 size={14} /></button>
                  </td>
                </motion.tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      {/* Modal */}
      <AnimatePresence>
        {showForm && (
          <>
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setShowForm(false)} className="fixed inset-0 bg-black/40 z-50" />
            <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.95 }} className="fixed top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 z-50 bg-white rounded-sm shadow-xl p-6 w-[450px] max-h-[90vh] overflow-y-auto">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-sm font-semibold text-gray-900">{editingId ? 'Edit' : 'Create'} Coupon</h3>
                <button onClick={() => setShowForm(false)} className="text-gray-400 hover:text-gray-600"><X size={16} /></button>
              </div>
              {formError && <p className="text-xs text-red-600 mb-3">{formError}</p>}
              <form onSubmit={handleSubmit} className="space-y-3">
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-medium text-gray-700 mb-1">Code *</label>
                    <input required type="text" value={formData.code} onChange={e => setFormData(p => ({ ...p, code: e.target.value.toUpperCase() }))} className="admin-input text-sm font-mono" />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-gray-700 mb-1">Name *</label>
                    <input required type="text" value={formData.name} onChange={e => setFormData(p => ({ ...p, name: e.target.value }))} className="admin-input text-sm" />
                  </div>
                </div>
                <div>
                  <label className="block text-xs font-medium text-gray-700 mb-1">Description</label>
                  <input type="text" value={formData.description} onChange={e => setFormData(p => ({ ...p, description: e.target.value }))} className="admin-input text-sm" />
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-medium text-gray-700 mb-1">Type</label>
                    <select value={formData.type} onChange={e => setFormData(p => ({ ...p, type: e.target.value }))} className="admin-input text-sm">
                      <option value="percentage">Percentage</option>
                      <option value="fixed">Fixed Amount</option>
                      <option value="free_shipping">Free Shipping</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-gray-700 mb-1">Value</label>
                    <input type="number" min="0" value={formData.value} onChange={e => setFormData(p => ({ ...p, value: Number(e.target.value) }))} className="admin-input text-sm" />
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-medium text-gray-700 mb-1">Min Purchase (₹)</label>
                    <input type="number" min="0" value={formData.minPurchase} onChange={e => setFormData(p => ({ ...p, minPurchase: Number(e.target.value) }))} className="admin-input text-sm" />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-gray-700 mb-1">Max Discount (₹)</label>
                    <input type="number" min="0" value={formData.maxDiscount} onChange={e => setFormData(p => ({ ...p, maxDiscount: Number(e.target.value) }))} className="admin-input text-sm" />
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
