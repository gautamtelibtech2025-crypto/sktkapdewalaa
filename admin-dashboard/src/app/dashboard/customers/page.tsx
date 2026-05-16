'use client';

import { useState } from 'react';
import useSWR from 'swr';
import { motion } from 'framer-motion';
import { Search, Users, Mail, Phone, ShieldCheck } from 'lucide-react';
import { formatDate } from '../lib/utils';

export default function CustomersPage() {
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);

  const params = new URLSearchParams();
  params.set('page', page.toString());
  params.set('limit', '30');
  if (search) params.set('search', search);

  const { data: response, isLoading, error } = useSWR(`/users?${params.toString()}`);
  const users = response?.data || response || [];
  const total = response?.meta?.total || users.length;

  const ROLE_STYLES: Record<string, string> = {
    customer: 'bg-blue-50 text-blue-700',
    admin: 'bg-purple-50 text-purple-700',
    superadmin: 'bg-red-50 text-red-700',
    store_manager: 'bg-orange-50 text-orange-700',
  };

  return (
    <div className="p-6 space-y-5 max-w-screen-2xl mx-auto">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-bold text-gray-900">Customers</h1>
          <p className="text-sm text-gray-400 mt-0.5">{total} users total</p>
        </div>
      </div>

      <div className="admin-card p-4">
        <div className="relative">
          <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
          <input type="text" value={search} onChange={e => setSearch(e.target.value)} placeholder="Search by name, email, or phone..." className="admin-input pl-9 text-xs" />
        </div>
      </div>

      <div className="admin-card overflow-hidden">
        {isLoading ? (
          <div className="p-8 space-y-3">{[1, 2, 3, 4, 5].map(i => <div key={i} className="h-12 skeleton" />)}</div>
        ) : error ? (
          <div className="text-center py-16">
            <Users size={32} className="text-gray-200 mx-auto mb-3" />
            <p className="text-sm text-gray-500">Failed to load users</p>
          </div>
        ) : (
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-gray-100 bg-gray-50/60">
                <th className="p-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wide">User</th>
                <th className="p-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wide">Contact</th>
                <th className="p-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wide">Role</th>
                <th className="p-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wide">Status</th>
                <th className="p-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wide">Joined</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {users.map((user: any, i: number) => (
                <motion.tr key={user.id} initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: i * 0.03 }} className="hover:bg-gray-50/50">
                  <td className="p-3">
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 bg-gray-100 rounded-full flex items-center justify-center text-xs font-bold text-gray-600">
                        {user.name?.charAt(0)?.toUpperCase() || 'U'}
                      </div>
                      <div>
                        <p className="text-xs font-medium text-gray-900">{user.name}</p>
                        <p className="text-[10px] font-mono text-gray-400">{user.id?.substring(0, 8)}</p>
                      </div>
                    </div>
                  </td>
                  <td className="p-3">
                    <div className="space-y-0.5">
                      {user.email && <div className="flex items-center gap-1.5 text-xs text-gray-600"><Mail size={10} />{user.email}</div>}
                      {user.phone && <div className="flex items-center gap-1.5 text-xs text-gray-500"><Phone size={10} />{user.phone}</div>}
                    </div>
                  </td>
                  <td className="p-3">
                    <span className={`admin-badge text-[10px] ${ROLE_STYLES[user.role] || 'bg-gray-100 text-gray-600'}`}>
                      {user.role?.replace('_', ' ')}
                    </span>
                  </td>
                  <td className="p-3">
                    <span className={`admin-badge text-[10px] ${user.isActive ? 'bg-green-50 text-green-700' : 'bg-red-50 text-red-600'}`}>
                      {user.isActive ? 'Active' : 'Inactive'}
                    </span>
                  </td>
                  <td className="p-3">
                    <span className="text-xs text-gray-500">{formatDate(user.createdAt)}</span>
                  </td>
                </motion.tr>
              ))}
            </tbody>
          </table>
        )}
        {users.length === 0 && !isLoading && !error && (
          <div className="text-center py-16">
            <Users size={32} className="text-gray-200 mx-auto mb-3" />
            <p className="text-sm text-gray-500">No customers yet</p>
          </div>
        )}
      </div>
    </div>
  );
}
