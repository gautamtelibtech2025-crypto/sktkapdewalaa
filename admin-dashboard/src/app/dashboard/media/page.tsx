'use client';

import { motion } from 'framer-motion';
import { Image as ImageIcon, Upload, AlertCircle } from 'lucide-react';

export default function MediaPage() {
  return (
    <div className="p-6 space-y-5 max-w-screen-2xl mx-auto">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-bold text-gray-900">Media Library</h1>
          <p className="text-sm text-gray-400 mt-0.5">Upload and manage product images</p>
        </div>
        <button disabled className="admin-btn-primary text-xs py-2 opacity-50 cursor-not-allowed">
          <Upload size={13} />
          Upload Images
        </button>
      </div>

      <div className="admin-card p-4 flex items-center gap-3 bg-amber-50 border-amber-200">
        <AlertCircle size={16} className="text-amber-600 flex-shrink-0" />
        <p className="text-xs text-amber-700">
          Media upload requires a storage backend (e.g., Cloudinary, AWS S3). Configure your storage provider in Settings to enable uploads.
        </p>
      </div>

      <motion.div
        initial={{ opacity: 0, y: 15 }}
        animate={{ opacity: 1, y: 0 }}
        className="admin-card p-16 text-center"
      >
        <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
          <ImageIcon size={28} className="text-gray-300" />
        </div>
        <h3 className="text-sm font-semibold text-gray-900 mb-1">No media uploaded</h3>
        <p className="text-xs text-gray-500 max-w-sm mx-auto">
          Product images are currently linked via URL. To enable direct uploads, connect a cloud storage provider.
        </p>
      </motion.div>
    </div>
  );
}
