'use client';

import useSWR from 'swr';
import { motion } from 'framer-motion';
import { Store, MapPin, Phone, Clock, Globe, CheckCircle, XCircle } from 'lucide-react';

export default function StoresPage() {
  const { data: stores, isLoading, error } = useSWR('/stores');

  return (
    <div className="p-6 space-y-5 max-w-screen-2xl mx-auto">
      <div>
        <h1 className="text-xl font-bold text-gray-900">Stores</h1>
        <p className="text-sm text-gray-400 mt-0.5">Manage physical and online store locations</p>
      </div>

      {isLoading ? (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {[1, 2, 3].map(i => <div key={i} className="h-52 skeleton" />)}
        </div>
      ) : error ? (
        <div className="admin-card p-16 text-center">
          <Store size={32} className="text-gray-200 mx-auto mb-3" />
          <p className="text-sm text-gray-500">Failed to load stores</p>
        </div>
      ) : (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {(stores || []).map((store: any, i: number) => (
            <motion.div
              key={store.id}
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.1 }}
              className="admin-card p-5"
            >
              <div className="flex items-start justify-between mb-4">
                <div>
                  <h3 className="text-sm font-semibold text-gray-900">{store.name}</h3>
                  {store.isOnline && (
                    <div className="flex items-center gap-1 mt-0.5">
                      <Globe size={10} className="text-blue-500" />
                      <span className="text-[10px] text-blue-500 font-medium">Online Store</span>
                    </div>
                  )}
                </div>
                <span className={`admin-badge text-[10px] flex items-center gap-1 ${
                  store.isActive ? 'bg-green-50 text-green-700' : 'bg-red-50 text-red-600'
                }`}>
                  {store.isActive ? <CheckCircle size={9} /> : <XCircle size={9} />}
                  {store.isActive ? 'Active' : 'Inactive'}
                </span>
              </div>

              <p className="text-xs text-gray-500 mb-4">{store.description}</p>

              <div className="space-y-2.5">
                <div className="flex items-start gap-2 text-xs text-gray-600">
                  <MapPin size={12} className="text-gray-400 flex-shrink-0 mt-0.5" />
                  <span>{store.address}, {store.city}, {store.state} - {store.pincode}</span>
                </div>
                <div className="flex items-center gap-2 text-xs text-gray-600">
                  <Phone size={12} className="text-gray-400" />
                  <span>{store.phone}</span>
                </div>
                {store.openingHours && (
                  <div className="flex items-center gap-2 text-xs text-gray-600">
                    <Clock size={12} className="text-gray-400" />
                    <span>{typeof store.openingHours === 'object' ? Object.values(store.openingHours).join(', ') : store.openingHours}</span>
                  </div>
                )}
              </div>
            </motion.div>
          ))}
        </div>
      )}
    </div>
  );
}
