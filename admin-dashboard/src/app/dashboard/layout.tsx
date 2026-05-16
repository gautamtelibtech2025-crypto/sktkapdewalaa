'use client';

import { useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { motion, AnimatePresence } from 'framer-motion';
import { SWRProvider } from '@/lib/swr-provider';
import {
  LayoutDashboard, Package, Tags, Store, ShoppingCart,
  Users, BarChart3, Image as ImageIcon, Percent,
  Settings, ChevronDown, Menu, X, Bell, Search,
  LogOut, RefreshCw, ChevronRight, ArrowUpRight,
} from 'lucide-react';

const NAV_SECTIONS = [
  {
    label: 'Overview',
    items: [
      { label: 'Dashboard', href: '/dashboard', icon: LayoutDashboard },
      { label: 'Analytics', href: '/dashboard/analytics', icon: BarChart3 },
    ],
  },
  {
    label: 'Catalog',
    items: [
      { label: 'Products', href: '/dashboard/products', icon: Package },
      { label: 'Categories', href: '/dashboard/categories', icon: Tags },
      { label: 'Inventory', href: '/dashboard/inventory', icon: RefreshCw },
    ],
  },
  {
    label: 'Sales',
    items: [
      { label: 'Orders', href: '/dashboard/orders', icon: ShoppingCart },
      { label: 'Returns', href: '/dashboard/returns', icon: RefreshCw },
      { label: 'Coupons', href: '/dashboard/coupons', icon: Percent },
    ],
  },
  {
    label: 'Customers',
    items: [
      { label: 'Users', href: '/dashboard/users', icon: Users },
    ],
  },
  {
    label: 'Store',
    items: [
      { label: 'Stores', href: '/dashboard/stores', icon: Store },
      { label: 'Banners', href: '/dashboard/banners', icon: ImageIcon },
      { label: 'Media', href: '/dashboard/media', icon: ImageIcon },
    ],
  },
  {
    label: 'System',
    items: [
      { label: 'Settings', href: '/dashboard/settings', icon: Settings },
    ],
  },
];

interface AdminLayoutProps {
  children: React.ReactNode;
}

export default function AdminDashboardLayout({ children }: AdminLayoutProps) {
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false);
  const pathname = usePathname();
  const frontendUrl = process.env.NEXT_PUBLIC_FRONTEND_URL || 'http://localhost:3000';

  const Sidebar = () => (
    <div className="flex flex-col h-full bg-white border-r border-gray-100">
      {/* Logo */}
      <div className="flex items-center justify-between px-5 py-4 border-b border-gray-100">
        <div>
          <span className="text-[9px] tracking-[0.3em] uppercase text-gray-400 block">Admin</span>
          <span className="font-bold text-gray-900 text-sm tracking-wide">SKT KAPDEWALA</span>
        </div>
        <button
          onClick={() => setSidebarOpen(false)}
          className="hidden lg:flex p-1 text-gray-400 hover:text-gray-600 transition-colors"
        >
          <ChevronRight size={16} />
        </button>
      </div>

      {/* Nav */}
      <nav className="flex-1 overflow-y-auto px-3 py-4 space-y-6">
        {NAV_SECTIONS.map((section) => (
          <div key={section.label}>
            <span className="px-3 text-[10px] font-semibold uppercase tracking-[0.15em] text-gray-400 block mb-1">
              {section.label}
            </span>
            <div className="space-y-0.5">
              {section.items.map((item) => {
                const isActive = pathname === item.href || pathname.startsWith(item.href + '/');
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    className={`nav-item ${isActive ? 'active' : ''}`}
                  >
                    <item.icon size={16} />
                    <span>{item.label}</span>
                    {isActive && (
                      <div className="ml-auto w-1 h-1 rounded-full bg-yellow-400" />
                    )}
                  </Link>
                );
              })}
            </div>
          </div>
        ))}
      </nav>

      {/* User */}
      <div className="px-3 py-4 border-t border-gray-100">
        <div className="flex items-center gap-3 px-3 py-2">
          <div className="w-8 h-8 bg-gray-900 rounded-full flex items-center justify-center text-white text-xs font-bold">
            A
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-xs font-medium text-gray-900 truncate">Admin</p>
            <p className="text-[10px] text-gray-400 truncate">admin@sktkapdewala.com</p>
          </div>
          <button className="text-gray-400 hover:text-red-500 transition-colors">
            <LogOut size={14} />
          </button>
        </div>
      </div>
    </div>
  );

  return (
    <SWRProvider>
    <div className="flex h-screen overflow-hidden bg-gray-50">
      {/* Desktop Sidebar */}
      <AnimatePresence initial={false}>
        {sidebarOpen && (
          <motion.aside
            initial={{ width: 0, opacity: 0 }}
            animate={{ width: 260, opacity: 1 }}
            exit={{ width: 0, opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="hidden lg:block flex-shrink-0 overflow-hidden"
          >
            <Sidebar />
          </motion.aside>
        )}
      </AnimatePresence>

      {/* Mobile Sidebar Overlay */}
      <AnimatePresence>
        {mobileSidebarOpen && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setMobileSidebarOpen(false)}
              className="fixed inset-0 bg-black/40 z-40 lg:hidden"
            />
            <motion.aside
              initial={{ x: -260 }}
              animate={{ x: 0 }}
              exit={{ x: -260 }}
              transition={{ type: 'spring', damping: 30, stiffness: 300 }}
              className="fixed left-0 top-0 bottom-0 w-[260px] z-50 lg:hidden"
            >
              <Sidebar />
            </motion.aside>
          </>
        )}
      </AnimatePresence>

      {/* Main content */}
      <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
        {/* Top header */}
        <header className="h-16 bg-white border-b border-gray-100 flex items-center justify-between px-6 flex-shrink-0">
          <div className="flex items-center gap-3">
            <button
              onClick={() => {
                if (window.innerWidth >= 1024) setSidebarOpen(!sidebarOpen);
                else setMobileSidebarOpen(!mobileSidebarOpen);
              }}
              className="p-1.5 text-gray-400 hover:text-gray-600 transition-colors"
            >
              <Menu size={18} />
            </button>

            {/* Breadcrumb */}
            <div className="hidden md:flex items-center gap-1 text-sm text-gray-400">
              <span>SKT KAPDEWALA</span>
              <ChevronRight size={14} />
              <span className="text-gray-900 font-medium capitalize">
                {pathname.split('/').pop()?.replace(/-/g, ' ') || 'Dashboard'}
              </span>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {/* Search */}
            <div className="hidden md:flex items-center gap-2 px-3 py-2 bg-gray-50 border border-gray-100 rounded-sm text-sm text-gray-400">
              <Search size={14} />
              <span>Search... </span>
              <kbd className="px-1 py-0.5 bg-gray-100 rounded text-[10px] font-mono">⌘K</kbd>
            </div>

            {/* Notifications */}
            <button className="relative p-2 text-gray-400 hover:text-gray-600 transition-colors">
              <Bell size={18} />
              <span className="absolute top-1 right-1 w-2 h-2 bg-red-500 rounded-full" />
            </button>

            {/* View site */}
            <a
              href={frontendUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="admin-btn-secondary text-xs py-2 px-3"
            >
              <ArrowUpRight size={13} />
              View Site
            </a>
          </div>
        </header>

        {/* Page content */}
        <main className="flex-1 overflow-auto">
          {children}
        </main>
      </div>
    </div>
    </SWRProvider>
  );
}
