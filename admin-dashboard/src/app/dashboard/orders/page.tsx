'use client';

import { useState } from 'react';
import { motion } from 'framer-motion';
import {
  Search, Filter, Eye, Edit2, Download,
  ShoppingCart, TrendingUp, Clock, Truck, CheckCircle,
} from 'lucide-react';
import Link from 'next/link';
import useSWR from 'swr';
import { formatPrice, formatDate, getOrderStatusColor, getOrderStatusLabel } from '../lib/utils';

const PAYMENT_STATUS_STYLES: Record<string, string> = {
  paid: 'bg-green-50 text-green-700',
  pending: 'bg-yellow-50 text-yellow-700',
  failed: 'bg-red-50 text-red-700',
  refunded: 'bg-purple-50 text-purple-700',
};

export default function OrdersPage() {
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [paymentFilter, setPaymentFilter] = useState('all');
  const [page, setPage] = useState(1);

  const params = new URLSearchParams();
  params.set('page', page.toString());
  params.set('limit', '20');
  if (statusFilter !== 'all') params.set('status', statusFilter);
  if (search) params.set('search', search);

  const { data: response, isLoading, error } = useSWR(`/orders/all?${params.toString()}`);

  const orders = response?.data || [];
  const total = response?.meta?.total || 0;
  const totalPages = response?.meta?.totalPages || 1;

  // Filter by payment status on client side (backend doesn't have this filter yet)
  const filtered = orders.filter((o: any) => {
    const matchesPayment = paymentFilter === 'all' || o.paymentStatus === paymentFilter;
    return matchesPayment;
  });

  // Summary stats from data
  const stats = {
    total,
    pending: orders.filter((o: any) => o.status === 'pending').length,
    processing: orders.filter((o: any) => ['confirmed', 'processing', 'packed'].includes(o.status)).length,
    delivered: orders.filter((o: any) => o.status === 'delivered').length,
  };

  return (
    <div className="p-6 space-y-5 max-w-screen-2xl mx-auto">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-bold text-gray-900">Orders</h1>
          <p className="text-sm text-gray-400 mt-0.5">{total} orders total</p>
        </div>
        <button className="admin-btn-secondary text-xs py-2 w-fit">
          <Download size={13} />
          Export Orders
        </button>
      </div>

      {/* Status Summary */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        {[
          { label: 'Total Orders', value: stats.total, icon: ShoppingCart, color: 'text-gray-600 bg-gray-50' },
          { label: 'Pending', value: stats.pending, icon: Clock, color: 'text-yellow-600 bg-yellow-50' },
          { label: 'In Progress', value: stats.processing, icon: Truck, color: 'text-blue-600 bg-blue-50' },
          { label: 'Delivered', value: stats.delivered, icon: CheckCircle, color: 'text-green-600 bg-green-50' },
        ].map((stat) => (
          <div key={stat.label} className="admin-card p-4 flex items-center gap-3">
            <div className={`p-2 rounded-sm ${stat.color}`}>
              <stat.icon size={16} />
            </div>
            <div>
              <p className="text-xl font-bold text-gray-900">{stat.value}</p>
              <p className="text-[10px] text-gray-400">{stat.label}</p>
            </div>
          </div>
        ))}
      </div>

      {/* Filters */}
      <div className="admin-card p-4 flex flex-col sm:flex-row gap-3">
        <div className="flex-1 relative">
          <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
          <input
            type="text"
            value={search}
            onChange={e => setSearch(e.target.value)}
            placeholder="Search by order ID, customer name or email..."
            className="admin-input pl-9 text-xs"
          />
        </div>
        <select value={statusFilter} onChange={e => { setStatusFilter(e.target.value); setPage(1); }} className="admin-input w-auto text-xs">
          <option value="all">All Status</option>
          <option value="pending">Pending</option>
          <option value="confirmed">Confirmed</option>
          <option value="processing">Processing</option>
          <option value="packed">Packed</option>
          <option value="dispatched">Dispatched</option>
          <option value="out_for_delivery">Out for Delivery</option>
          <option value="delivered">Delivered</option>
          <option value="cancelled">Cancelled</option>
          <option value="returned">Returned</option>
        </select>
        <select value={paymentFilter} onChange={e => setPaymentFilter(e.target.value)} className="admin-input w-auto text-xs">
          <option value="all">All Payments</option>
          <option value="paid">Paid</option>
          <option value="pending">Pending</option>
          <option value="failed">Failed</option>
          <option value="refunded">Refunded</option>
        </select>
      </div>

      {/* Orders Table */}
      <div className="admin-card overflow-hidden">
        {isLoading ? (
          <div className="p-8 space-y-3">
            {[1, 2, 3, 4, 5].map(i => <div key={i} className="h-14 skeleton" />)}
          </div>
        ) : error ? (
          <div className="text-center py-16">
            <ShoppingCart size={32} className="text-gray-200 mx-auto mb-3" />
            <p className="text-sm text-gray-500">Failed to load orders</p>
            <p className="text-xs text-gray-400 mt-1">Check backend connection</p>
          </div>
        ) : (
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-gray-100 bg-gray-50/60">
                <th className="p-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wide">Order</th>
                <th className="p-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wide">Customer</th>
                <th className="p-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wide">Amount</th>
                <th className="p-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wide">Store</th>
                <th className="p-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wide">Status</th>
                <th className="p-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wide">Payment</th>
                <th className="p-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wide">Date</th>
                <th className="p-3 w-20" />
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {filtered.map((order: any, i: number) => {
                const itemCount = order.items?.reduce((sum: number, item: any) => sum + (item.quantity || 1), 0) || 0;
                return (
                <motion.tr
                  key={order.id}
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ delay: i * 0.04 }}
                  className="hover:bg-gray-50/50 transition-colors"
                >
                  <td className="p-3">
                    <div>
                      <p className="text-xs font-mono font-semibold text-gray-900">{order.orderNumber}</p>
                      <p className="text-[10px] text-gray-400">{itemCount} item{itemCount !== 1 ? 's' : ''}</p>
                    </div>
                  </td>
                  <td className="p-3">
                    <div>
                      <p className="text-xs font-medium text-gray-900">{order.user?.name || 'Guest'}</p>
                      <p className="text-[10px] text-gray-400">{order.user?.email || ''}</p>
                    </div>
                  </td>
                  <td className="p-3">
                    <span className="text-xs font-semibold text-gray-900">{formatPrice(Number(order.totalAmount))}</span>
                  </td>
                  <td className="p-3">
                    <span className="text-xs text-gray-600">{order.store?.name || 'Online'}</span>
                  </td>
                  <td className="p-3">
                    <span className={`admin-badge text-[10px] ${getOrderStatusColor(order.status)}`}>
                      {getOrderStatusLabel(order.status)}
                    </span>
                  </td>
                  <td className="p-3">
                    <div>
                      <span className={`admin-badge text-[10px] ${PAYMENT_STATUS_STYLES[order.paymentStatus] || ''}`}>
                        {order.paymentStatus}
                      </span>
                      <p className="text-[10px] text-gray-400 mt-0.5 capitalize">{order.paymentMethod?.replace('_', ' ')}</p>
                    </div>
                  </td>
                  <td className="p-3">
                    <span className="text-xs text-gray-500">{formatDate(order.createdAt)}</span>
                  </td>
                  <td className="p-3">
                    <div className="flex gap-1">
                      <Link
                        href={`/dashboard/orders/${order.id}`}
                        className="p-1.5 text-gray-400 hover:text-blue-600 transition-colors"
                        title="View Details"
                      >
                        <Eye size={14} />
                      </Link>
                    </div>
                  </td>
                </motion.tr>
              );
              })}
            </tbody>
          </table>

          {filtered.length === 0 && (
            <div className="text-center py-16">
              <ShoppingCart size={32} className="text-gray-200 mx-auto mb-3" />
              <p className="text-sm text-gray-500">No orders found</p>
            </div>
          )}
        </div>
        )}

        {/* Pagination */}
        <div className="flex items-center justify-between px-4 py-3 border-t border-gray-100">
          <p className="text-xs text-gray-500">Showing {filtered.length} of {total} orders</p>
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
