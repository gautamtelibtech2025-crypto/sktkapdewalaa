'use client';

import { Header } from '../components/layout/Header';
import { Footer } from '../components/layout/Footer';
import { ShoppingBag } from 'lucide-react';
import Link from 'next/link';
import useSWR from 'swr';
import { formatPrice, formatDate, getOrderStatusLabel, getOrderStatusColor } from '../lib/utils';

export default function OrdersPage() {
  const { data, isLoading } = useSWR('/v1/orders');
  const orders = data?.data || [];

  return (
    <>
      <Header />
      <main className="min-h-screen bg-ivory">
        <div className="container-luxury py-16">
          <h1 className="font-serif text-4xl text-charcoal mb-8">My Orders</h1>

          {isLoading ? (
            <div className="space-y-4">
              {[1,2,3].map(i => <div key={i} className="h-24 skeleton" />)}
            </div>
          ) : orders.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-24 text-center">
              <ShoppingBag size={48} className="text-stone-200 mb-4" strokeWidth={1} />
              <p className="font-serif text-2xl text-charcoal mb-2">No orders yet</p>
              <p className="font-sans text-sm text-mink mb-8">Your order history will appear here</p>
              <Link href="/products" className="btn-primary">Start Shopping</Link>
            </div>
          ) : (
            <div className="space-y-4">
              {orders.map((order: any) => (
                <div key={order.id} className="bg-white border border-stone-100 p-6 flex items-center justify-between">
                  <div>
                    <p className="font-mono text-sm font-semibold text-charcoal">{order.orderNumber}</p>
                    <p className="font-sans text-xs text-mink mt-1">{formatDate(order.createdAt)} · {order.items?.length} items</p>
                  </div>
                  <div className="text-right">
                    <p className="font-sans font-semibold text-charcoal">{formatPrice(order.totalAmount)}</p>
                    <span className={`font-sans text-xs px-2 py-0.5 rounded-full mt-1 inline-block ${getOrderStatusColor(order.status)}`}>
                      {getOrderStatusLabel(order.status)}
                    </span>
                  </div>
                  <Link href={`/orders/${order.id}`} className="btn-secondary text-xs ml-4">View</Link>
                </div>
              ))}
            </div>
          )}
        </div>
      </main>
      <Footer />
    </>
  );
}
