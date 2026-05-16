'use client';

import { motion, AnimatePresence } from 'framer-motion';
import { X, Minus, Plus, ShoppingBag, Trash2, ArrowRight } from 'lucide-react';
import Link from 'next/link';
import Image from 'next/image';
import { useCartStore } from '../../store/cart.store';
import { formatPrice } from '../../lib/utils';

export function CartDrawer() {
  const { isOpen, closeCart, items, updateQuantity, removeItem, subtotal, couponDiscount, totalItems } = useCartStore();

  const sub = subtotal();
  const discount = couponDiscount;
  const shipping = sub - discount >= 999 ? 0 : 99;
  const total = sub - discount + shipping;

  return (
    <>
      {/* Backdrop */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={closeCart}
            className="fixed inset-0 bg-charcoal/40 backdrop-blur-sm z-50"
          />
        )}
      </AnimatePresence>

      {/* Drawer */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ type: 'spring', damping: 30, stiffness: 300 }}
            className="fixed right-0 top-0 h-full w-full max-w-md bg-ivory z-50 flex flex-col shadow-luxury-lg"
          >
            {/* Header */}
            <div className="flex items-center justify-between px-6 py-5 border-b border-stone-100">
              <div className="flex items-center gap-3">
                <ShoppingBag size={18} strokeWidth={1.5} />
                <span className="font-serif text-xl">Your Cart</span>
                {totalItems() > 0 && (
                  <span className="font-sans text-xs text-mink">({totalItems()} items)</span>
                )}
              </div>
              <button
                onClick={closeCart}
                className="p-1.5 hover:text-gold-600 transition-colors"
              >
                <X size={20} strokeWidth={1.5} />
              </button>
            </div>

            {/* Items */}
            <div className="flex-1 overflow-y-auto px-6 py-4 space-y-5">
              {items.length === 0 ? (
                <div className="flex flex-col items-center justify-center h-64 text-center">
                  <ShoppingBag size={48} strokeWidth={1} className="text-stone-200 mb-4" />
                  <p className="font-serif text-xl text-charcoal mb-2">Your cart is empty</p>
                  <p className="font-sans text-sm text-mink mb-6">Discover our premium collections</p>
                  <button onClick={closeCart} className="btn-primary text-sm px-6 py-3">
                    Continue Shopping
                  </button>
                </div>
              ) : (
                items.map((item) => (
                  <motion.div
                    key={item.variantId}
                    layout
                    initial={{ opacity: 0, x: 20 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: -20 }}
                    className="flex gap-4"
                  >
                    {/* Image */}
                    <Link href={`/products/${item.slug}`} onClick={closeCart} className="flex-shrink-0">
                      <div className="w-20 h-24 bg-cream-100 overflow-hidden">
                        {item.image ? (
                          <Image
                            src={item.image}
                            alt={item.name}
                            width={80}
                            height={96}
                            className="w-full h-full object-cover"
                          />
                        ) : (
                          <div className="w-full h-full bg-cream-200" />
                        )}
                      </div>
                    </Link>

                    {/* Details */}
                    <div className="flex-1 min-w-0">
                      <Link
                        href={`/products/${item.slug}`}
                        onClick={closeCart}
                        className="font-serif text-base text-charcoal hover:text-gold-600 transition-colors line-clamp-1"
                      >
                        {item.name}
                      </Link>
                      <div className="flex gap-2 mt-1">
                        <span className="font-sans text-xs text-mink">{item.size}</span>
                        <span className="text-stone-200">·</span>
                        <span className="font-sans text-xs text-mink">{item.color}</span>
                      </div>
                      <p className="font-sans font-medium text-sm text-charcoal mt-1">
                        {formatPrice(item.price)}
                      </p>

                      <div className="flex items-center justify-between mt-2">
                        {/* Quantity */}
                        <div className="flex items-center gap-0 border border-stone-200">
                          <button
                            onClick={() => updateQuantity(item.variantId, item.quantity - 1)}
                            className="w-7 h-7 flex items-center justify-center text-charcoal hover:bg-stone-50 transition-colors"
                          >
                            <Minus size={12} />
                          </button>
                          <span className="w-8 text-center font-sans text-sm">{item.quantity}</span>
                          <button
                            onClick={() => updateQuantity(item.variantId, item.quantity + 1)}
                            className="w-7 h-7 flex items-center justify-center text-charcoal hover:bg-stone-50 transition-colors"
                          >
                            <Plus size={12} />
                          </button>
                        </div>

                        <button
                          onClick={() => removeItem(item.variantId)}
                          className="text-stone-300 hover:text-red-400 transition-colors p-1"
                        >
                          <Trash2 size={14} />
                        </button>
                      </div>
                    </div>
                  </motion.div>
                ))
              )}
            </div>

            {/* Summary & Checkout */}
            {items.length > 0 && (
              <div className="border-t border-stone-100 px-6 py-5 space-y-3 bg-cream-50">
                <div className="space-y-2 text-sm">
                  <div className="flex justify-between font-sans">
                    <span className="text-stone-500">Subtotal</span>
                    <span className="text-charcoal">{formatPrice(sub)}</span>
                  </div>
                  {discount > 0 && (
                    <div className="flex justify-between font-sans text-green-600">
                      <span>Discount</span>
                      <span>−{formatPrice(discount)}</span>
                    </div>
                  )}
                  <div className="flex justify-between font-sans">
                    <span className="text-stone-500">Shipping</span>
                    <span className="text-charcoal">
                      {shipping === 0 ? (
                        <span className="text-green-600">Free</span>
                      ) : formatPrice(shipping)}
                    </span>
                  </div>
                  {shipping > 0 && (
                    <p className="text-[11px] text-mink">
                      Add {formatPrice(999 - (sub - discount))} more for free shipping
                    </p>
                  )}
                  <div className="divider-subtle" />
                  <div className="flex justify-between font-sans font-semibold text-base">
                    <span>Total</span>
                    <span>{formatPrice(total)}</span>
                  </div>
                </div>

                <Link
                  href="/checkout"
                  onClick={closeCart}
                  className="btn-primary w-full flex items-center justify-center gap-2 mt-2"
                >
                  Proceed to Checkout
                  <ArrowRight size={16} />
                </Link>
                <button
                  onClick={closeCart}
                  className="w-full font-sans text-sm text-center text-mink hover:text-charcoal transition-colors py-1"
                >
                  Continue Shopping
                </button>
              </div>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
