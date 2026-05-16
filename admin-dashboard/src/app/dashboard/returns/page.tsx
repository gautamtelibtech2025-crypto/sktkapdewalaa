'use client';

import { motion } from 'framer-motion';
import { RefreshCw, AlertCircle } from 'lucide-react';
import useSWR from 'swr';

export default function ReturnsPage() {
  // Note: Returns/refunds endpoint needs to be created in the backend
  // For now, show orders with status 'returned' or 'return_requested'
  const { data: response, isLoading, error } = useSWR('/orders/all?status=returned&limit=50');
  const orders = response?.data || [];

  return (
    <div className="p-6 space-y-5 max-w-screen-2xl mx-auto">
      <div>
        <h1 className="text-xl font-bold text-gray-900">Returns & Refunds</h1>
        <p className="text-sm text-gray-400 mt-0.5">Manage return requests and refunds</p>
      </div>

      <div className="admin-card p-4 flex items-center gap-3 bg-amber-50 border-amber-200">
        <AlertCircle size={16} className="text-amber-600 flex-shrink-0" />
        <p className="text-xs text-amber-700">
          Returns are currently tracked through order status transitions. A dedicated returns module with tracking and refund processing is planned.
        </p>
      </div>

      <div className="admin-card overflow-hidden">
        {isLoading ? (
          <div className="p-8 space-y-3">{[1, 2, 3].map(i => <div key={i} className="h-12 skeleton" />)}</div>
        ) : error ? (
          <div className="text-center py-16">
            <RefreshCw size={32} className="text-gray-200 mx-auto mb-3" />
            <p className="text-sm text-gray-500">Failed to load return requests</p>
          </div>
        ) : orders.length === 0 ? (
          <div className="text-center py-16">
            <RefreshCw size={32} className="text-gray-200 mx-auto mb-3" />
            <p className="text-sm text-gray-500">No return requests</p>
            <p className="text-xs text-gray-400 mt-1">Return requests will appear here when customers initiate returns</p>
          </div>
        ) : (
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-gray-100 bg-gray-50/60">
                <th className="p-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wide">Order</th>
                <th className="p-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wide">Customer</th>
                <th className="p-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wide">Amount</th>
                <th className="p-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wide">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {orders.map((order: any, i: number) => (
                <motion.tr key={order.id} initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: i * 0.04 }} className="hover:bg-gray-50/50">
                  <td className="p-3"><span className="text-xs font-mono font-semibold text-gray-900">{order.orderNumber}</span></td>
                  <td className="p-3"><span className="text-xs text-gray-700">{order.user?.name || 'Guest'}</span></td>
                  <td className="p-3"><span className="text-xs font-semibold text-gray-900">₹{Number(order.totalAmount).toLocaleString('en-IN')}</span></td>
                  <td className="p-3"><span className="admin-badge text-[10px] bg-red-50 text-red-600">Returned</span></td>
                </motion.tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}
