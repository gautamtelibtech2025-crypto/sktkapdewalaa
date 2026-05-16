'use client';

import { motion } from 'framer-motion';
import useSWR from 'swr';
import {
  TrendingUp, TrendingDown, ShoppingBag, Users,
  Package, AlertTriangle, Clock, RefreshCw, IndianRupee,
} from 'lucide-react';
import {
  AreaChart, Area, BarChart, Bar, XAxis, YAxis,
  CartesianGrid, Tooltip, ResponsiveContainer,
  PieChart, Pie, Cell,
} from 'recharts';
import Link from 'next/link';
import dayjs from 'dayjs';
import relativeTime from 'dayjs/plugin/relativeTime';

dayjs.extend(relativeTime);

const STATUS_COLORS: Record<string, string> = {
  delivered: 'text-green-700 bg-green-50',
  processing: 'text-blue-700 bg-blue-50',
  pending: 'text-amber-700 bg-amber-50',
  dispatched: 'text-cyan-700 bg-cyan-50',
  cancelled: 'text-red-700 bg-red-50',
};

function StatCard({
  title, value, change, icon: Icon, iconBg, trend, prefix = '',
}: {
  title: string; value: number; change: number; icon: any;
  iconBg: string; trend: 'up' | 'down'; prefix?: string;
}) {
  return (
    <div className="admin-card p-5 flex flex-col gap-3">
      <div className="flex items-start justify-between">
        <div>
          <p className="text-xs font-medium text-gray-500 uppercase tracking-wide">{title}</p>
          <p className="text-2xl font-bold text-gray-900 mt-1">
            {prefix}{value.toLocaleString('en-IN')}
          </p>
        </div>
        <div className={`p-2.5 rounded-sm ${iconBg}`}>
          <Icon size={18} />
        </div>
      </div>
      <div className="flex items-center gap-1.5">
        {trend === 'up' ? (
          <TrendingUp size={13} className="text-green-500" />
        ) : (
          <TrendingDown size={13} className="text-red-500" />
        )}
        <span className={`text-xs font-medium ${trend === 'up' ? 'text-green-600' : 'text-red-600'}`}>
          {change > 0 ? '+' : ''}{change}%
        </span>
        <span className="text-xs text-gray-400">vs last month</span>
      </div>
    </div>
  );
}

export default function DashboardPage() {
  const { data: stats, isLoading: statsLoading } = useSWR('/analytics/dashboard');
  const { data: revenueData, isLoading: revenueLoading } = useSWR('/analytics/revenue?period=monthly&days=365');
  const { data: orderStatusData, isLoading: statusLoading } = useSWR('/analytics/orders/status');
  const { data: recentOrders, isLoading: ordersLoading } = useSWR('/analytics/orders/recent?limit=5');

  const orderStatusChart = orderStatusData?.map((item: any) => {
    const colors: Record<string, string> = {
      delivered: '#22C55E',
      processing: '#3B82F6',
      confirmed: '#3B82F6',
      pending: '#F59E0B',
      cancelled: '#EF4444',
      returned: '#EF4444',
    };
    return {
      name: item.status.replace('_', ' '),
      value: item._count.id,
      color: colors[item.status] || '#9CA3AF',
    };
  }) || [];

  const STATUS_COLORS: Record<string, string> = {
    delivered: 'text-green-700 bg-green-50',
    processing: 'text-blue-700 bg-blue-50',
    confirmed: 'text-blue-700 bg-blue-50',
    pending: 'text-amber-700 bg-amber-50',
    dispatched: 'text-cyan-700 bg-cyan-50',
    cancelled: 'text-red-700 bg-red-50',
  };

  if (statsLoading || revenueLoading) {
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
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-bold text-gray-900">Dashboard</h1>
          <p className="text-sm text-gray-500 mt-0.5">
            {new Date().toLocaleDateString('en-IN', {
              weekday: 'long', day: 'numeric', month: 'long', year: 'numeric',
            })}
          </p>
        </div>
        <button className="admin-btn-primary text-xs py-2">Export Report</button>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard title="Total Revenue" value={stats?.revenue?.thisMonth || 0} prefix="₹" change={stats?.revenue?.growth || 0} trend={stats?.revenue?.growth >= 0 ? 'up' : 'down'} icon={IndianRupee} iconBg="bg-green-50 text-green-600" />
        <StatCard title="Total Orders" value={stats?.orders?.total || 0} change={0} trend="up" icon={ShoppingBag} iconBg="bg-blue-50 text-blue-600" />
        <StatCard title="Customers" value={stats?.users?.total || 0} change={0} trend="up" icon={Users} iconBg="bg-purple-50 text-purple-600" />
        <StatCard title="Products" value={stats?.products?.total || 0} change={0} trend="up" icon={Package} iconBg="bg-orange-50 text-orange-600" />
      </div>

      {/* Charts */}
      <div className="grid lg:grid-cols-3 gap-4">
        {/* Revenue Chart */}
        <div className="admin-card p-5 lg:col-span-2">
          <h2 className="text-sm font-semibold text-gray-900 mb-1">Revenue Overview</h2>
          <p className="text-xs text-gray-400 mb-5">Monthly revenue trends</p>
          {revenueLoading ? (
            <div className="h-[220px] skeleton" />
          ) : (
          <ResponsiveContainer width="100%" height={220}>
            <AreaChart data={revenueData || []} margin={{ top: 4, right: 4, left: 0, bottom: 0 }}>
              <defs>
                <linearGradient id="rev" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#1A1A1A" stopOpacity={0.1} />
                  <stop offset="95%" stopColor="#1A1A1A" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="#F3F4F6" />
              <XAxis dataKey="date" tick={{ fontSize: 11, fill: '#9CA3AF' }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fontSize: 11, fill: '#9CA3AF' }} axisLine={false} tickLine={false} tickFormatter={v => `₹${(v / 1000).toFixed(0)}k`} />
              <Tooltip formatter={(v: any) => [`₹${Number(v).toLocaleString('en-IN')}`, 'Revenue']} />
              <Area type="monotone" dataKey="revenue" stroke="#1A1A1A" strokeWidth={2} fill="url(#rev)" />
            </AreaChart>
          </ResponsiveContainer>
          )}
        </div>

        {/* Pie Chart */}
        <div className="admin-card p-5">
          <h2 className="text-sm font-semibold text-gray-900 mb-1">Order Status</h2>
          <p className="text-xs text-gray-400 mb-4">Distribution</p>
          {statusLoading ? (
            <div className="h-[200px] skeleton" />
          ) : orderStatusChart.length > 0 ? (
            <>
              <ResponsiveContainer width="100%" height={160}>
                <PieChart>
                  <Pie data={orderStatusChart} cx="50%" cy="50%" innerRadius={45} outerRadius={70} paddingAngle={3} dataKey="value">
                    {orderStatusChart.map((entry: any, i: number) => (
                      <Cell key={i} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>
              <div className="space-y-2 mt-2">
                {orderStatusChart.map((item: any) => (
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
          ) : (
            <p className="text-xs text-gray-400 text-center py-8">No order data</p>
          )}
        </div>
      </div>

      {/* Recent Orders */}
      <div className="admin-card p-5">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-sm font-semibold text-gray-900">Recent Orders</h2>
          <Link href="/dashboard/orders" className="text-xs text-gray-500 hover:text-gray-900">View all →</Link>
        </div>
        {ordersLoading ? (
          <div className="space-y-3">
            {[1, 2, 3, 4, 5].map(i => <div key={i} className="h-12 skeleton" />)}
          </div>
        ) : recentOrders && recentOrders.length > 0 ? (
          <div className="space-y-0 divide-y divide-gray-50">
            {recentOrders.map((order: any) => (
              <div key={order.id} className="flex items-center justify-between py-3">
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 bg-gray-100 rounded-full flex items-center justify-center text-xs font-bold text-gray-600">
                    {order.user?.name?.charAt(0) || 'U'}
                  </div>
                  <div>
                    <p className="text-xs font-medium text-gray-900">{order.user?.name || 'Guest'}</p>
                    <p className="text-[10px] text-gray-400 font-mono">{order.orderNumber}</p>
                  </div>
                </div>
                <div className="flex items-center gap-4">
                  <span className={`text-[10px] px-2 py-0.5 rounded-full font-medium ${STATUS_COLORS[order.status] || 'text-gray-600 bg-gray-100'}`}>
                    {order.status}
                  </span>
                  <span className="text-xs font-semibold text-gray-900">₹{Number(order.totalAmount).toLocaleString('en-IN')}</span>
                  <span className="text-[10px] text-gray-400">{dayjs(order.createdAt).fromNow()}</span>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <p className="text-xs text-gray-400 text-center py-8">No recent orders</p>
        )}
      </div>

      {/* Alerts */}
      <div className="grid sm:grid-cols-3 gap-4">
        <div className="admin-card p-4 flex items-center gap-3 border-l-4 border-l-yellow-400">
          <AlertTriangle size={16} className="text-yellow-500 flex-shrink-0" />
          <div>
            <p className="text-xs font-semibold text-gray-900">{stats?.products?.lowStock || 0} Low Stock Items</p>
            <Link href="/dashboard/inventory" className="text-[10px] text-gray-400 hover:text-gray-600">Review inventory →</Link>
          </div>
        </div>
        <div className="admin-card p-4 flex items-center gap-3 border-l-4 border-l-blue-400">
          <Clock size={16} className="text-blue-500 flex-shrink-0" />
          <div>
            <p className="text-xs font-semibold text-gray-900">{stats?.orders?.pending || 0} Pending Orders</p>
            <Link href="/dashboard/orders" className="text-[10px] text-gray-400 hover:text-gray-600">Process now →</Link>
          </div>
        </div>
        <div className="admin-card p-4 flex items-center gap-3 border-l-4 border-l-green-400">
          <Clock size={16} className="text-green-500 flex-shrink-0" />
          <div>
            <p className="text-xs font-semibold text-gray-900">{stats?.orders?.today || 0} Orders Today</p>
            <Link href="/dashboard/orders" className="text-[10px] text-gray-400 hover:text-gray-600">View orders →</Link>
          </div>
        </div>
      </div>
    </div>
  );
}
