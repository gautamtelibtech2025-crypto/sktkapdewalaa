'use client';

import { useState } from 'react';
import useSWR, { mutate } from 'swr';
import { motion } from 'framer-motion';
import { Settings as SettingsIcon, Save, Loader2 } from 'lucide-react';
import { api } from '@/lib/api-client';

const SETTING_KEYS = [
  { key: 'store_name', label: 'Store Name', type: 'text', placeholder: 'SKT KAPDEWALA' },
  { key: 'store_email', label: 'Support Email', type: 'email', placeholder: 'support@sktkapdewala.com' },
  { key: 'store_phone', label: 'Support Phone', type: 'text', placeholder: '+91 9876543210' },
  { key: 'currency', label: 'Currency', type: 'text', placeholder: 'INR' },
  { key: 'tax_rate', label: 'Tax Rate (%)', type: 'number', placeholder: '18' },
  { key: 'free_shipping_min', label: 'Free Shipping Minimum (₹)', type: 'number', placeholder: '999' },
  { key: 'low_stock_threshold', label: 'Default Low Stock Threshold', type: 'number', placeholder: '5' },
  { key: 'maintenance_mode', label: 'Maintenance Mode', type: 'toggle', placeholder: '' },
];

export default function SettingsPage() {
  const { data: settings, isLoading } = useSWR('/admin/settings');
  const [saving, setSaving] = useState<string | null>(null);
  const [values, setValues] = useState<Record<string, any>>({});

  // Populate values from settings
  const getValue = (key: string) => {
    if (values[key] !== undefined) return values[key];
    const setting = (settings || []).find((s: any) => s.key === key);
    return setting?.value ?? '';
  };

  const handleSave = async (key: string) => {
    setSaving(key);
    try {
      await api.stores.list(); // Use a simple endpoint to construct the path
      // Settings have their own endpoint
      const { apiClient } = await import('@/lib/api-client');
      await apiClient.post('/admin/settings', { key, value: getValue(key) });
      mutate('/admin/settings');
    } catch (err) {
      alert('Failed to save setting');
    } finally {
      setSaving(null);
    }
  };

  return (
    <div className="p-6 space-y-5 max-w-3xl mx-auto">
      <div>
        <h1 className="text-xl font-bold text-gray-900">Settings</h1>
        <p className="text-sm text-gray-400 mt-0.5">Platform configuration</p>
      </div>

      {isLoading ? (
        <div className="space-y-3">{[1, 2, 3, 4].map(i => <div key={i} className="h-16 skeleton" />)}</div>
      ) : (
        <div className="admin-card p-5 space-y-5">
          {SETTING_KEYS.map((setting, i) => (
            <motion.div
              key={setting.key}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.04 }}
              className="flex items-center gap-4"
            >
              <div className="flex-1">
                <label className="block text-xs font-medium text-gray-700 mb-1">{setting.label}</label>
                {setting.type === 'toggle' ? (
                  <label className="flex items-center gap-2 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={getValue(setting.key) === true || getValue(setting.key) === 'true'}
                      onChange={e => setValues(p => ({ ...p, [setting.key]: e.target.checked }))}
                      className="rounded-sm"
                    />
                    <span className="text-xs text-gray-500">{getValue(setting.key) ? 'Enabled' : 'Disabled'}</span>
                  </label>
                ) : (
                  <input
                    type={setting.type}
                    value={getValue(setting.key)}
                    onChange={e => setValues(p => ({ ...p, [setting.key]: setting.type === 'number' ? Number(e.target.value) : e.target.value }))}
                    placeholder={setting.placeholder}
                    className="admin-input text-sm"
                  />
                )}
              </div>
              <button
                onClick={() => handleSave(setting.key)}
                disabled={saving === setting.key}
                className="admin-btn-secondary text-xs py-2 mt-4"
              >
                {saving === setting.key ? <Loader2 size={13} className="animate-spin" /> : <Save size={13} />}
                Save
              </button>
            </motion.div>
          ))}
        </div>
      )}
    </div>
  );
}
