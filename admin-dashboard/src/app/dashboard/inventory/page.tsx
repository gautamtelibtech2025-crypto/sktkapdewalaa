'use client';

import { useState } from 'react';
import { motion } from 'framer-motion';
import { Search, AlertTriangle, TrendingDown, Plus, Edit2, RefreshCw, Store, Check, X } from 'lucide-react';
import useSWR, { mutate } from 'swr';
import { api } from '@/lib/api-client';

export default function InventoryPage() {
  const [search, setSearch] = useState('');
  const [storeFilter, setStoreFilter] = useState('');
  const [showLowStock, setShowLowStock] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editQty, setEditQty] = useState('');
  const [saving, setSaving] = useState(false);
  const [page, setPage] = useState(1);

  const params = new URLSearchParams();
  params.set('page', page.toString());
  params.set('limit', '50');
  if (storeFilter) params.set('storeId', storeFilter);
  if (showLowStock) params.set('lowStock', 'true');
  if (search) params.set('search', search);

  const { data: response, isLoading, error } = useSWR(`/inventory?${params.toString()}`);
  const { data: stores } = useSWR('/stores');
  const { data: lowStockData } = useSWR('/inventory/low-stock');

  const inventory = response?.data || [];
  const total = response?.meta?.total || 0;
  const totalPages = response?.meta?.totalPages || 1;

  const lowStockCount = lowStockData?.filter((i: any) => i.quantity > 0 && i.quantity <= i.lowStockThreshold).length || 0;
  const outOfStockCount = lowStockData?.filter((i: any) => i.quantity === 0).length || 0;
  const activeStores = stores?.filter((s: any) => s.isActive).length || 0;

  const getStockStatus = (item: any) => {
    const available = item.quantity - (item.reservedQty || 0);
    if (available === 0) return { label: 'Out of Stock', color: 'text-red-600 bg-red-50' };
    if (available <= item.lowStockThreshold) return { label: 'Low Stock', color: 'text-yellow-600 bg-yellow-50' };
    return { label: 'In Stock', color: 'text-green-600 bg-green-50' };
  };

  const handleSave = async (id: string) => {
    setSaving(true);
    try {
      await api.inventory.update(id, { quantity: Number(editQty) });
      mutate(`/inventory?${params.toString()}`);
      mutate('/inventory/low-stock');
      setEditingId(null);
    } catch (err) {
      alert('Failed to update inventory');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="p-6 space-y-5 max-w-screen-2xl mx-auto">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-bold text-gray-900">Inventory</h1>
          <p className="text-sm text-gray-400 mt-0.5">Manage stock levels across all stores</p>
        </div>
        <button className="admin-btn-primary text-xs py-2 w-fit">
          <Plus size={13} />
          Restock Items
        </button>
      </div>

      {/* Alert Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="admin-card p-4 border-l-4 border-l-red-400">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-red-50 rounded-sm">
              <TrendingDown size={16} className="text-red-500" />
            </div>
            <div>
              <p className="text-2xl font-bold text-gray-900">{outOfStockCount}</p>
              <p className="text-xs text-gray-500">Out of Stock</p>
            </div>
          </div>
        </div>
        <div className="admin-card p-4 border-l-4 border-l-yellow-400">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-yellow-50 rounded-sm">
              <AlertTriangle size={16} className="text-yellow-500" />
            </div>
            <div>
              <p className="text-2xl font-bold text-gray-900">{lowStockCount}</p>
              <p className="text-xs text-gray-500">Low Stock</p>
            </div>
          </div>
        </div>
        <div className="admin-card p-4 border-l-4 border-l-green-400">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-green-50 rounded-sm">
              <Store size={16} className="text-green-500" />
            </div>
            <div>
              <p className="text-2xl font-bold text-gray-900">{activeStores}</p>
              <p className="text-xs text-gray-500">Active Stores</p>
            </div>
          </div>
        </div>
      </div>

      {/* Filters */}
      <div className="admin-card p-4 flex flex-col sm:flex-row gap-3">
        <div className="flex-1 relative">
          <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
          <input
            type="text"
            value={search}
            onChange={e => setSearch(e.target.value)}
            placeholder="Search by product name or SKU..."
            className="admin-input pl-9 text-xs"
          />
        </div>
        <select
          value={storeFilter}
          onChange={e => { setStoreFilter(e.target.value); setPage(1); }}
          className="admin-input w-auto text-xs"
        >
          <option value="">All Stores</option>
          {stores?.map((s: any) => (
            <option key={s.id} value={s.id}>{s.name}</option>
          ))}
        </select>
        <label className="flex items-center gap-2 cursor-pointer">
          <input
            type="checkbox"
            checked={showLowStock}
            onChange={e => { setShowLowStock(e.target.checked); setPage(1); }}
            className="rounded-sm"
          />
          <span className="text-xs text-gray-600">Low stock only</span>
        </label>
      </div>

      {/* Inventory Table */}
      <div className="admin-card overflow-hidden">
        {isLoading ? (
          <div className="p-8 space-y-3">
            {[1, 2, 3, 4, 5].map(i => <div key={i} className="h-14 skeleton" />)}
          </div>
        ) : error ? (
          <div className="text-center py-16">
            <RefreshCw size={32} className="text-gray-200 mx-auto mb-3" />
            <p className="text-sm text-gray-500">Failed to load inventory</p>
            <p className="text-xs text-gray-400 mt-1">Check backend connection</p>
          </div>
        ) : (
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-gray-100 bg-gray-50/60">
                <th className="p-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wide">Product / SKU</th>
                <th className="p-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wide">Variant</th>
                <th className="p-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wide">Store</th>
                <th className="p-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wide">On Hand</th>
                <th className="p-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wide">Reserved</th>
                <th className="p-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wide">Available</th>
                <th className="p-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wide">Status</th>
                <th className="p-3 w-24" />
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {inventory.map((item: any, i: number) => {
                const available = item.quantity - (item.reservedQty || 0);
                const status = getStockStatus(item);
                const productName = item.variant?.product?.name || 'Unknown Product';
                const variantSku = item.variant?.sku || 'N/A';
                const variantLabel = `${item.variant?.color || ''} / ${item.variant?.size || ''}`;
                const storeName = item.store?.name || 'Unknown Store';

                return (
                  <motion.tr
                    key={item.id}
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ delay: i * 0.04 }}
                    className="hover:bg-gray-50/50 transition-colors"
                  >
                    <td className="p-3">
                      <p className="text-xs font-medium text-gray-900 max-w-[200px] truncate">{productName}</p>
                      <p className="text-[10px] font-mono text-gray-400">{variantSku}</p>
                    </td>
                    <td className="p-3">
                      <span className="text-xs text-gray-600">{variantLabel}</span>
                    </td>
                    <td className="p-3">
                      <span className="text-xs text-gray-600">{storeName}</span>
                    </td>
                    <td className="p-3">
                      {editingId === item.id ? (
                        <div className="flex items-center gap-1">
                          <input
                            type="number"
                            value={editQty}
                            onChange={e => setEditQty(e.target.value)}
                            className="admin-input w-20 text-xs py-1"
                            autoFocus
                            min="0"
                          />
                        </div>
                      ) : (
                        <span className="text-xs font-semibold text-gray-900">{item.quantity}</span>
                      )}
                    </td>
                    <td className="p-3">
                      <span className="text-xs text-gray-500">{item.reservedQty || 0}</span>
                    </td>
                    <td className="p-3">
                      <span className={`text-xs font-semibold ${
                        available === 0 ? 'text-red-600' :
                        available <= item.lowStockThreshold ? 'text-yellow-600' : 'text-gray-900'
                      }`}>
                        {available}
                      </span>
                    </td>
                    <td className="p-3">
                      <span className={`admin-badge text-[10px] ${status.color}`}>{status.label}</span>
                    </td>
                    <td className="p-3">
                      {editingId === item.id ? (
                        <div className="flex gap-1">
                          <button
                            onClick={() => handleSave(item.id)}
                            disabled={saving}
                            className="p-1.5 text-green-600 hover:text-green-700 transition-colors"
                            title="Save"
                          >
                            <Check size={14} />
                          </button>
                          <button
                            onClick={() => setEditingId(null)}
                            className="p-1.5 text-gray-400 hover:text-gray-600 transition-colors"
                            title="Cancel"
                          >
                            <X size={14} />
                          </button>
                        </div>
                      ) : (
                        <button
                          onClick={() => { setEditingId(item.id); setEditQty(item.quantity.toString()); }}
                          className="p-1.5 text-gray-400 hover:text-blue-600 transition-colors"
                          title="Edit Stock"
                        >
                          <Edit2 size={14} />
                        </button>
                      )}
                    </td>
                  </motion.tr>
                );
              })}
            </tbody>
          </table>

          {inventory.length === 0 && (
            <div className="text-center py-16">
              <RefreshCw size={32} className="text-gray-200 mx-auto mb-3" />
              <p className="text-sm text-gray-500">No inventory records found</p>
            </div>
          )}
        </div>
        )}

        {/* Pagination */}
        <div className="flex items-center justify-between px-4 py-3 border-t border-gray-100">
          <p className="text-xs text-gray-500">Showing {inventory.length} of {total} records</p>
          <div className="flex gap-1">
            {Array.from({ length: Math.min(totalPages, 5) }, (_, i) => i + 1).map(p => (
              <button
                key={p}
                onClick={() => setPage(p)}
                className={`w-7 h-7 flex items-center justify-center text-xs rounded-sm transition-colors ${
                  page === p ? 'bg-gray-900 text-white' : 'text-gray-500 hover:bg-gray-100'
                }`}
              >
                {p}
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
