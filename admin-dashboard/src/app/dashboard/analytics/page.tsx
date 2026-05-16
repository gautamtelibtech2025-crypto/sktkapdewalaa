'use client';

import useSWR from 'swr';
import { BarChart3, TrendingUp, Package, IndianRupee } from 'lucide-react';
import {
  AreaChart, Area, BarChart, Bar, XAxis, YAxis,
  CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell,
} from 'recharts';
import { formatPrice } from '../lib/utils';

export default function AnalyticsPage() {
  const { data: stats, isLoading: statsLoading } = useSWR('/analytics/dashboard');
  const { data: revenueData, isLoading: revLoading } = useSWR('/analytics/revenue?period=daily&days=30');
  const { data: topProducts, isLoading: topLoading } = useSWR('/analytics/top-products?limit=10');
  const { data: storePerf } = useSWR('/analytics/stores');
  const { data: orderStatus } = useSWR('/analytics/orders/status');

  const statusColors: Record<string, string> = {
    delivered: '#22C55E', processing: '#3B82F6', confirmed: '#3B82F6',
    pending: '#F59E0B', cancelled: '#EF4444', returned: '#EF4444',
  };

  const pieData = orderStatus?.map((s: any) => ({
    name: s.status.replace('_', ' '),
    value: s._count.id,
    color: statusColors[s.status] || '#9CA3AF',
  })) || [];

  if (statsLoading || revLoading) {
    return (
      <div className="p-6 space-y-6 max-w-screen-2xl mx-auto">
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {[1, 2, 3, 4].map(i => <div key={i} className="h-28 skeleton" />)}
        </div>
        <div className="h-80 skeleton" />
      </div>
    );
  }

  return (
    <div className="p-6 space-y-6 max-w-screen-2xl mx-auto">
      <div>
        <h1 className="text-xl font-bold text-gray-900">Analytics</h1>
        <p className="text-sm text-gray-400 mt-0.5">Business intelligence & performance metrics</p>
      </div>

      {/* KPIs */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { label: 'Total Revenue', value: `₹${(stats?.revenue?.total || 0).toLocaleString('en-IN')}`, icon: IndianRupee, bg: 'bg-green-50 text-green-600' },
          { label: 'Monthly Revenue', value: `₹${(stats?.revenue?.thisMonth || 0).toLocaleString('en-IN')}`, icon: TrendingUp, bg: 'bg-blue-50 text-blue-600' },
          { label: 'Total Orders', value: stats?.orders?.total || 0, icon: Package, bg: 'bg-purple-50 text-purple-600' },
          { label: 'Active Products', value: stats?.products?.total || 0, icon: BarChart3, bg: 'bg-orange-50 text-orange-600' },
        ].map(kpi => (
          <div key={kpi.label} className="admin-card p-5">
            <div className="flex items-start justify-between">
              <div>
                <p className="text-xs font-medium text-gray-500 uppercase tracking-wide">{kpi.label}</p>
                <p className="text-2xl font-bold text-gray-900 mt-1">{kpi.value}</p>
              </div>
              <div className={`p-2.5 rounded-sm ${kpi.bg}`}><kpi.icon size={18} /></div>
            </div>
          </div>
        ))}
      </div>

      {/* Revenue Chart */}
      <div className="admin-card p-5">
        <h2 className="text-sm font-semibold text-gray-900 mb-1">Daily Revenue (Last 30 Days)</h2>
        <p className="text-xs text-gray-400 mb-5">Revenue trends</p>
        <ResponsiveContainer width="100%" height={280}>
          <AreaChart data={revenueData || []} margin={{ top: 4, right: 4, left: 0, bottom: 0 }}>
            <defs>
              <linearGradient id="revGrad" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#1A1A1A" stopOpacity={0.1} />
                <stop offset="95%" stopColor="#1A1A1A" stopOpacity={0} />
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="3 3" stroke="#F3F4F6" />
            <XAxis dataKey="date" tick={{ fontSize: 10, fill: '#9CA3AF' }} axisLine={false} tickLine={false} />
            <YAxis tick={{ fontSize: 10, fill: '#9CA3AF' }} axisLine={false} tickLine={false} tickFormatter={v => `₹${(v / 1000).toFixed(0)}k`} />
            <Tooltip formatter={(v: any) => [`₹${Number(v).toLocaleString('en-IN')}`, 'Revenue']} />
            <Area type="monotone" dataKey="revenue" stroke="#1A1A1A" strokeWidth={2} fill="url(#revGrad)" />
          </AreaChart>
        </ResponsiveContainer>
      </div>

      <div className="grid lg:grid-cols-2 gap-4">
        {/* Top Products */}
        <div className="admin-card p-5">
          <h2 className="text-sm font-semibold text-gray-900 mb-4">Top Selling Products</h2>
          {topLoading ? (
            <div className="space-y-3">{[1, 2, 3, 4, 5].map(i => <div key={i} className="h-10 skeleton" />)}</div>
          ) : (topProducts || []).length === 0 ? (
            <p className="text-xs text-gray-400 text-center py-8">No sales data</p>
          ) : (
            <div className="space-y-3">
              {(topProducts || []).slice(0, 8).map((item: any, i: number) => (
                <div key={i} className="flex items-center justify-between py-1.5">
                  <div className="flex items-center gap-3 min-w-0">
                    <span className="text-xs font-mono text-gray-400 w-5">#{i + 1}</span>
                    <div className="min-w-0">
                      <p className="text-xs font-medium text-gray-900 truncate">{item.product?.name || 'Unknown'}</p>
                      <p className="text-[10px] text-gray-400">{item.totalSold || 0} sold</p>
                    </div>
                  </div>
                  <span className="text-xs font-semibold text-gray-900">{formatPrice(Number(item.totalRevenue || 0))}</span>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Order Status Distribution */}
        <div className="admin-card p-5">
          <h2 className="text-sm font-semibold text-gray-900 mb-4">Order Status Distribution</h2>
          {pieData.length === 0 ? (
            <p className="text-xs text-gray-400 text-center py-8">No order data</p>
          ) : (
            <>
              <ResponsiveContainer width="100%" height={180}>
                <PieChart>
                  <Pie data={pieData} cx="50%" cy="50%" innerRadius={50} outerRadius={80} paddingAngle={3} dataKey="value">
                    {pieData.map((entry: any, i: number) => <Cell key={i} fill={entry.color} />)}
                  </Pie>
                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>
              <div className="space-y-2 mt-2">
                {pieData.map((item: any) => (
                  <div key={item.name} className="flex items-center justify-between text-xs">
                    <div className="flex items-center gap-2">
                      <div className="w-2 h-2 rounded-full" style={{ backgroundColor: item.color }} />
                      <span className="text-gray-600 capitalize">{item.name}</span>
                    </div>
                    <span className="font-semibold text-gray-900">{item.value}</span>
                  </div>
                ))}
              </div>
            </>
          )}
        </div>
      </div>

      {/* Store Performance */}
      {storePerf && storePerf.length > 0 && (
        <div className="admin-card p-5">
          <h2 className="text-sm font-semibold text-gray-900 mb-4">Store Performance</h2>
          <div className="grid sm:grid-cols-3 gap-4">
            {storePerf.map((store: any) => (
              <div key={store.id} className="border border-gray-100 p-4 rounded-sm">
                <p className="text-xs font-semibold text-gray-900">{store.name}</p>
                <div className="mt-3 space-y-2">
                  <div className="flex justify-between text-xs"><span className="text-gray-500">Revenue</span><span className="font-semibold">{formatPrice(store.totalRevenue)}</span></div>
                  <div className="flex justify-between text-xs"><span className="text-gray-500">Orders</span><span className="font-semibold">{store.totalOrders}</span></div>
                  <div className="flex justify-between text-xs"><span className="text-gray-500">Stock</span><span className="font-semibold">{store.totalStock} units</span></div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
