'use client';

import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Plus, Search, Filter, Edit2, Trash2, Eye, Upload,
  Package, MoreHorizontal, ChevronUp, ChevronDown,
  ArrowUpRight, CheckCircle, XCircle, Tag,
} from 'lucide-react';
import Link from 'next/link';
import Image from 'next/image';
import useSWR, { mutate } from 'swr';
import { formatPrice } from '../lib/utils';
import { api } from '@/lib/api-client';

const STATUS_STYLES: Record<string, string> = {
  active: 'bg-green-50 text-green-700 border-green-100',
  inactive: 'bg-gray-100 text-gray-500 border-gray-200',
  draft: 'bg-yellow-50 text-yellow-700 border-yellow-100',
  archived: 'bg-red-50 text-red-600 border-red-100',
};

export default function ProductsPage() {
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [categoryFilter, setCategoryFilter] = useState('all');
  const [selected, setSelected] = useState<string[]>([]);
  const [sortBy, setSortBy] = useState<{ field: string; dir: 'asc' | 'desc' }>({ field: 'createdAt', dir: 'desc' });
  const [deleteId, setDeleteId] = useState<string | null>(null);
  const [page, setPage] = useState(1);

  const params = new URLSearchParams();
  params.set('page', page.toString());
  params.set('limit', '50');
  params.set('sort', sortBy.field);
  params.set('order', sortBy.dir);
  if (statusFilter !== 'all') params.set('status', statusFilter);
  if (categoryFilter !== 'all') params.set('category', categoryFilter);
  if (search) params.set('search', search);

  const { data: response, error, isLoading } = useSWR(`/products?${params.toString()}`);
  const { data: categories } = useSWR('/categories');

  const products = response?.data || [];
  const total = response?.meta?.total || 0;
  const totalPages = response?.meta?.totalPages || 1;

  const handleDelete = async (id: string) => {
    try {
      await api.products.delete(id);
      mutate(`/products?${params.toString()}`);
      setDeleteId(null);
    } catch (err) {
      alert('Failed to delete product');
    }
  };

  const getStock = (product: any) => {
    if (!product.variants || product.variants.length === 0) return 0;
    return product.variants.reduce((sum: number, v: any) => {
      const invTotal = v.inventory?.reduce((s: number, i: any) => s + i.quantity, 0) || 0;
      return sum + invTotal;
    }, 0);
  };

  const getPrice = (product: any) => {
    if (!product.variants || product.variants.length === 0) return 0;
    return Math.min(...product.variants.map((v: any) => Number(v.price)));
  };

  const getComparePrice = (product: any) => {
    if (!product.variants || product.variants.length === 0) return null;
    const prices = product.variants.map((v: any) => v.comparePrice ? Number(v.comparePrice) : null).filter(Boolean);
    return prices.length > 0 ? Math.min(...prices) : null;
  };

  const toggleSelect = (id: string) => {
    setSelected(prev => prev.includes(id) ? prev.filter(s => s !== id) : [...prev, id]);
  };

  const toggleAll = () => {
    setSelected(selected.length === products.length ? [] : products.map((p: any) => p.id));
  };

  const SortIcon = ({ field }: { field: string }) => (
    <span className="ml-1 inline-flex flex-col gap-0.5">
      <ChevronUp size={8} className={sortBy.field === field && sortBy.dir === 'asc' ? 'text-gray-900' : 'text-gray-300'} />
      <ChevronDown size={8} className={sortBy.field === field && sortBy.dir === 'desc' ? 'text-gray-900' : 'text-gray-300'} />
    </span>
  );

  const handleSort = (field: string) => {
    setSortBy(prev => ({
      field,
      dir: prev.field === field && prev.dir === 'asc' ? 'desc' : 'asc',
    }));
  };

  return (
    <div className="p-6 space-y-5 max-w-screen-2xl mx-auto">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-bold text-gray-900">Products</h1>
          <p className="text-sm text-gray-400 mt-0.5">{total} products total</p>
        </div>
        <div className="flex gap-2">
          <button className="admin-btn-secondary text-xs py-2">
            <Upload size={13} />
            Import CSV
          </button>
          <Link href="/dashboard/products/new" className="admin-btn-primary text-xs py-2">
            <Plus size={13} />
            Add Product
          </Link>
        </div>
      </div>

      {/* Filters Bar */}
      <div className="admin-card p-4 flex flex-col sm:flex-row gap-3">
        {/* Search */}
        <div className="flex-1 relative">
          <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
          <input
            type="text"
            value={search}
            onChange={e => setSearch(e.target.value)}
            placeholder="Search by name or SKU..."
            className="admin-input pl-9 text-xs"
          />
        </div>

        {/* Status filter */}
        <select
          value={statusFilter}
          onChange={e => setStatusFilter(e.target.value)}
          className="admin-input w-auto text-xs"
        >
          <option value="all">All Status</option>
          <option value="active">Active</option>
          <option value="inactive">Inactive</option>
          <option value="draft">Draft</option>
          <option value="archived">Archived</option>
        </select>

        <select
          value={categoryFilter}
          onChange={e => setCategoryFilter(e.target.value)}
          className="admin-input w-auto text-xs"
        >
          <option value="all">All Categories</option>
          {categories?.map((cat: any) => (
            <option key={cat.id} value={cat.slug}>{cat.name}</option>
          ))}
        </select>

        <button className="admin-btn-secondary text-xs py-2">
          <Filter size={13} />
          More Filters
        </button>
      </div>

      {/* Bulk Actions */}
      <AnimatePresence>
        {selected.length > 0 && (
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className="admin-card p-3 flex items-center gap-3 border-blue-200 bg-blue-50"
          >
            <span className="text-xs font-medium text-blue-700">{selected.length} selected</span>
            <div className="flex gap-2 ml-auto">
              <button className="admin-btn-secondary text-xs py-1.5 border-blue-200 text-blue-700">Set Active</button>
              <button className="admin-btn-secondary text-xs py-1.5 border-blue-200 text-blue-700">Set Inactive</button>
              <button className="admin-btn-danger text-xs py-1.5">Delete</button>
              <button onClick={() => setSelected([])} className="text-xs text-gray-500 hover:text-gray-700 px-2">
                Cancel
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Table */}
      <div className="admin-card overflow-hidden">
        {isLoading ? (
          <div className="p-8 space-y-3">
            {[1, 2, 3, 4, 5].map(i => <div key={i} className="h-16 skeleton" />)}
          </div>
        ) : error ? (
          <div className="text-center py-16">
            <Package size={32} className="text-gray-200 mx-auto mb-3" />
            <p className="text-sm text-gray-500">Failed to load products</p>
            <p className="text-xs text-gray-400 mt-1">Check backend connection</p>
          </div>
        ) : (
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-gray-100 bg-gray-50/60">
                <th className="p-3 w-10">
                  <input
                    type="checkbox"
                    checked={selected.length === products.length && products.length > 0}
                    onChange={toggleAll}
                    className="rounded-sm"
                  />
                </th>
                <th className="p-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wide">
                  Product
                </th>
                <th
                  className="p-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wide cursor-pointer hover:text-gray-700 select-none"
                  onClick={() => handleSort('price')}
                >
                  Price <SortIcon field="price" />
                </th>
                <th className="p-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wide">
                  Category
                </th>
                <th
                  className="p-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wide cursor-pointer hover:text-gray-700 select-none"
                  onClick={() => handleSort('stock')}
                >
                  Stock <SortIcon field="stock" />
                </th>
                <th className="p-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wide">
                  Status
                </th>
                <th className="p-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wide">
                  Flags
                </th>
                <th className="p-3 w-16" />
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {products.map((product: any, i: number) => {
                const stock = getStock(product);
                const price = getPrice(product);
                const comparePrice = getComparePrice(product);
                const image = product.media?.[0]?.url;

                return (
                <motion.tr
                  key={product.id}
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ delay: i * 0.04 }}
                  className={`hover:bg-gray-50/50 transition-colors ${selected.includes(product.id) ? 'bg-blue-50/30' : ''}`}
                >
                  <td className="p-3">
                    <input
                      type="checkbox"
                      checked={selected.includes(product.id)}
                      onChange={() => toggleSelect(product.id)}
                      className="rounded-sm"
                    />
                  </td>
                  <td className="p-3">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-12 bg-gray-100 flex-shrink-0 overflow-hidden rounded-sm">
                        {image && (
                          <Image
                            src={image}
                            alt={product.name}
                            width={40}
                            height={48}
                            className="w-full h-full object-cover"
                          />
                        )}
                      </div>
                      <div className="min-w-0">
                        <p className="text-xs font-semibold text-gray-900 truncate max-w-[200px]">
                          {product.name}
                        </p>
                        <p className="text-[10px] text-gray-400 font-mono mt-0.5">{product.sku || 'N/A'}</p>
                      </div>
                    </div>
                  </td>
                  <td className="p-3">
                    <div>
                      <span className="text-xs font-semibold text-gray-900">{formatPrice(price)}</span>
                      {comparePrice && (
                        <span className="text-[10px] text-gray-400 line-through ml-1.5">
                          {formatPrice(comparePrice)}
                        </span>
                      )}
                    </div>
                  </td>
                  <td className="p-3">
                    <span className="text-xs text-gray-600">{product.category?.name || 'Uncategorized'}</span>
                  </td>
                  <td className="p-3">
                    <span className={`text-xs font-medium ${stock === 0 ? 'text-red-600' : stock <= 10 ? 'text-yellow-600' : 'text-gray-900'}`}>
                      {stock === 0 ? 'Out of Stock' : `${stock} units`}
                    </span>
                  </td>
                  <td className="p-3">
                    <span className={`admin-badge text-[10px] border ${STATUS_STYLES[product.status] || ''}`}>
                      {product.status}
                    </span>
                  </td>
                  <td className="p-3">
                    <div className="flex gap-1.5">
                      {product.isFeatured && (
                        <span className="w-5 h-5 bg-yellow-100 rounded-full flex items-center justify-center" title="Featured">
                          <Tag size={9} className="text-yellow-600" />
                        </span>
                      )}
                      {product.isNew && (
                        <span className="w-5 h-5 bg-green-100 rounded-full flex items-center justify-center" title="New Arrival">
                          <CheckCircle size={9} className="text-green-600" />
                        </span>
                      )}
                    </div>
                  </td>
                  <td className="p-3">
                    <div className="flex items-center gap-1">
                      <Link
                        href={`/products/${product.slug}`}
                        target="_blank"
                        className="p-1.5 text-gray-400 hover:text-gray-700 transition-colors"
                        title="View"
                      >
                        <Eye size={14} />
                      </Link>
                      <Link
                        href={`/dashboard/products/${product.id}/edit`}
                        className="p-1.5 text-gray-400 hover:text-blue-600 transition-colors"
                        title="Edit"
                      >
                        <Edit2 size={14} />
                      </Link>
                      <button
                        onClick={() => setDeleteId(product.id)}
                        className="p-1.5 text-gray-400 hover:text-red-500 transition-colors"
                        title="Delete"
                      >
                        <Trash2 size={14} />
                      </button>
                    </div>
                  </td>
                </motion.tr>
              );
              })}
            </tbody>
          </table>

          {products.length === 0 && (
            <div className="text-center py-16">
              <Package size={32} className="text-gray-200 mx-auto mb-3" />
              <p className="text-sm text-gray-500">No products found</p>
              <p className="text-xs text-gray-400 mt-1">Try adjusting your filters</p>
            </div>
          )}
        </div>
        )}

        {/* Pagination */}
        <div className="flex items-center justify-between px-4 py-3 border-t border-gray-100">
          <p className="text-xs text-gray-500">
            Showing {products.length} of {total} products
          </p>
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

      {/* Delete Confirmation Modal */}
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
                <h3 className="text-sm font-semibold text-gray-900">Delete Product?</h3>
              </div>
              <p className="text-xs text-gray-500 mb-5">
                This will archive the product and remove it from the storefront. This action cannot be undone.
              </p>
              <div className="flex gap-2">
                <button onClick={() => setDeleteId(null)} className="admin-btn-secondary flex-1 text-xs">
                  Cancel
                </button>
                <button
                  onClick={() => handleDelete(deleteId)}
                  className="admin-btn-danger flex-1 text-xs"
                >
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
