'use client';

import { useState } from 'react';
import { motion } from 'framer-motion';
import { useRouter } from 'next/navigation';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import toast from 'react-hot-toast';
import { CreditCard, Truck, Store, Package, ChevronRight, Lock, Tag } from 'lucide-react';
import Image from 'next/image';
import Link from 'next/link';
import { useCartStore } from '../store/cart.store';
import { useAuthStore } from '../store/auth.store';
import { api } from '../lib/api-client';
import { formatPrice } from '../lib/utils';
import { Header } from '../components/layout/Header';
import { Footer } from '../components/layout/Footer';

const checkoutSchema = z.object({
  name: z.string().min(2, 'Name is required'),
  phone: z.string().regex(/^[6-9]\d{9}$/, 'Enter valid 10-digit phone number'),
  address: z.string().min(10, 'Complete address is required'),
  city: z.string().min(2, 'City is required'),
  state: z.string().min(2, 'State is required'),
  pincode: z.string().regex(/^\d{6}$/, 'Enter valid 6-digit pincode'),
  deliveryType: z.enum(['home_delivery', 'store_pickup']),
  paymentMethod: z.enum(['online', 'cod', 'pay_at_store']),
  storeId: z.string().optional(),
  notes: z.string().optional(),
});

type CheckoutFormData = z.infer<typeof checkoutSchema>;

const INDIAN_STATES = [
  'Andhra Pradesh', 'Arunachal Pradesh', 'Assam', 'Bihar', 'Chhattisgarh',
  'Goa', 'Gujarat', 'Haryana', 'Himachal Pradesh', 'Jharkhand', 'Karnataka',
  'Kerala', 'Madhya Pradesh', 'Maharashtra', 'Manipur', 'Meghalaya', 'Mizoram',
  'Nagaland', 'Odisha', 'Punjab', 'Rajasthan', 'Sikkim', 'Tamil Nadu', 'Telangana',
  'Tripura', 'Uttar Pradesh', 'Uttarakhand', 'West Bengal', 'Delhi',
];

const STORES = [
  { id: 'skt-bhinder', name: 'SKT Bhinder', address: 'Main Bazaar, Bhinder, Rajasthan' },
  { id: 'skt-udaipur', name: 'SKT Udaipur', address: 'Hiran Magri, Udaipur, Rajasthan' },
  { id: 'skt-commerce', name: 'SKT Commerce', address: 'Online Store' },
];

export default function CheckoutPage() {
  const router = useRouter();
  const { items, subtotal, couponDiscount, clearCart } = useCartStore();
  const { isAuthenticated, user } = useAuthStore();
  const [isProcessing, setIsProcessing] = useState(false);
  const [couponInput, setCouponInput] = useState('');
  const [couponApplied, setCouponApplied] = useState(false);

  const sub = subtotal();
  const discount = couponDiscount;
  const shipping = sub - discount >= 999 ? 0 : 99;
  const tax = Math.round((sub - discount + shipping) * 0.18);
  const total = sub - discount + shipping + tax;

  const { register, handleSubmit, watch, formState: { errors } } = useForm<CheckoutFormData>({
    resolver: zodResolver(checkoutSchema),
    defaultValues: {
      name: user?.name || '',
      phone: user?.phone?.replace('+91', '') || '',
      deliveryType: 'home_delivery',
      paymentMethod: 'online',
      state: 'Rajasthan',
    },
  });

  const deliveryType = watch('deliveryType');
  const paymentMethod = watch('paymentMethod');

  const applyCoupon = async () => {
    if (!couponInput.trim()) return;
    try {
      const { data } = await api.cart.applyCoupon(couponInput.toUpperCase());
      if (data.valid) {
        setCouponApplied(true);
        toast.success(`Coupon applied! ₹${data.discount} off`);
      } else {
        toast.error(data.message || 'Invalid coupon');
      }
    } catch {
      toast.error('Invalid coupon code');
    }
  };

  const onSubmit = async (formData: CheckoutFormData) => {
    if (!isAuthenticated) {
      toast.error('Please sign in to place an order');
      router.push('/auth/login?redirect=/checkout');
      return;
    }

    if (items.length === 0) {
      toast.error('Your cart is empty');
      return;
    }

    setIsProcessing(true);

    try {
      const orderPayload = {
        items: items.map(item => ({ variantId: item.variantId, quantity: item.quantity })),
        deliveryType: formData.deliveryType,
        paymentMethod: formData.paymentMethod,
        shippingAddress: formData.deliveryType === 'home_delivery' ? {
          name: formData.name,
          phone: `+91${formData.phone}`,
          address: formData.address,
          city: formData.city,
          state: formData.state,
          pincode: formData.pincode,
        } : undefined,
        pickupStoreId: formData.deliveryType === 'store_pickup' ? formData.storeId : undefined,
        notes: formData.notes,
      };

      const { data: { order, payment } } = await api.orders.create(orderPayload);

      if (formData.paymentMethod === 'online' && payment) {
        // Open Razorpay
        const rzp = new (window as any).Razorpay({
          key: process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID,
          amount: payment.amount,
          currency: payment.currency,
          order_id: payment.razorpayOrderId,
          name: 'SKT KAPDEWALA',
          description: `Order #${order.orderNumber}`,
          image: '/logo.png',
          prefill: { name: formData.name, contact: `+91${formData.phone}`, email: user?.email || '' },
          theme: { color: '#1A1A1A' },
          handler: async (response: any) => {
            try {
              await api.orders.verifyPayment({
                razorpayOrderId: response.razorpay_order_id,
                razorpayPaymentId: response.razorpay_payment_id,
                razorpaySignature: response.razorpay_signature,
                orderId: order.id,
              });
              clearCart();
              toast.success('Payment successful! Order placed 🎉');
              router.push(`/orders/${order.id}?success=true`);
            } catch {
              toast.error('Payment verification failed');
            }
          },
          modal: {
            ondismiss: () => {
              setIsProcessing(false);
              toast.error('Payment cancelled');
            },
          },
        });
        rzp.open();
      } else {
        clearCart();
        toast.success('Order placed successfully!');
        router.push(`/orders/${order.id}?success=true`);
      }
    } catch (error: any) {
      toast.error(error?.response?.data?.message || 'Failed to place order');
      setIsProcessing(false);
    }
  };

  if (items.length === 0) {
    return (
      <>
        <Header />
        <div className="min-h-[60vh] flex flex-col items-center justify-center">
          <Package size={48} className="text-stone-200 mb-4" strokeWidth={1} />
          <h2 className="font-serif text-2xl mb-2">Your cart is empty</h2>
          <Link href="/products" className="btn-primary mt-4">Continue Shopping</Link>
        </div>
        <Footer />
      </>
    );
  }

  return (
    <>
      <Header />
      <main className="bg-cream-50 min-h-screen">
        <div className="container-luxury py-12">
          <div className="mb-8">
            <h1 className="font-serif text-4xl text-charcoal">Checkout</h1>
            <div className="flex items-center gap-2 mt-2 text-sm text-mink font-sans">
              <Link href="/cart" className="hover:text-charcoal transition-colors">Cart</Link>
              <ChevronRight size={14} />
              <span className="text-charcoal">Checkout</span>
            </div>
          </div>

          <form onSubmit={handleSubmit(onSubmit)}>
            <div className="grid lg:grid-cols-3 gap-8">
              {/* Left — Form */}
              <div className="lg:col-span-2 space-y-6">
                {/* Delivery Type */}
                <div className="bg-white border border-stone-100 p-6">
                  <h2 className="font-serif text-xl mb-4">Delivery Method</h2>
                  <div className="grid sm:grid-cols-2 gap-3">
                    {[
                      { value: 'home_delivery', label: 'Home Delivery', icon: Truck, desc: '3–7 business days' },
                      { value: 'store_pickup', label: 'Store Pickup', icon: Store, desc: 'Ready in 24 hours' },
                    ].map(option => (
                      <label
                        key={option.value}
                        className={`flex items-start gap-3 p-4 border cursor-pointer transition-all ${
                          deliveryType === option.value
                            ? 'border-charcoal bg-charcoal/5'
                            : 'border-stone-200 hover:border-stone-300'
                        }`}
                      >
                        <input type="radio" value={option.value} {...register('deliveryType')} className="mt-0.5" />
                        <div>
                          <div className="flex items-center gap-2">
                            <option.icon size={16} className="text-charcoal" strokeWidth={1.5} />
                            <span className="font-sans font-medium text-sm text-charcoal">{option.label}</span>
                          </div>
                          <span className="font-sans text-xs text-mink mt-0.5">{option.desc}</span>
                        </div>
                      </label>
                    ))}
                  </div>
                </div>

                {/* Address / Store Selection */}
                {deliveryType === 'home_delivery' ? (
                  <div className="bg-white border border-stone-100 p-6">
                    <h2 className="font-serif text-xl mb-5">Delivery Address</h2>
                    <div className="grid sm:grid-cols-2 gap-4">
                      <div className="sm:col-span-2">
                        <label className="label-luxury">Full Name *</label>
                        <input {...register('name')} className="input-luxury" placeholder="As on ID" />
                        {errors.name && <p className="text-red-500 text-xs mt-1">{errors.name.message}</p>}
                      </div>
                      <div>
                        <label className="label-luxury">Phone Number *</label>
                        <div className="flex">
                          <span className="flex items-center px-3 bg-stone-50 border border-stone-200 border-r-0 text-sm text-mink">+91</span>
                          <input {...register('phone')} className="input-luxury flex-1" placeholder="10-digit number" maxLength={10} />
                        </div>
                        {errors.phone && <p className="text-red-500 text-xs mt-1">{errors.phone.message}</p>}
                      </div>
                      <div>
                        <label className="label-luxury">Pincode *</label>
                        <input {...register('pincode')} className="input-luxury" placeholder="6-digit pincode" maxLength={6} />
                        {errors.pincode && <p className="text-red-500 text-xs mt-1">{errors.pincode.message}</p>}
                      </div>
                      <div className="sm:col-span-2">
                        <label className="label-luxury">Street Address *</label>
                        <input {...register('address')} className="input-luxury" placeholder="House/Flat no., Street, Area" />
                        {errors.address && <p className="text-red-500 text-xs mt-1">{errors.address.message}</p>}
                      </div>
                      <div>
                        <label className="label-luxury">City *</label>
                        <input {...register('city')} className="input-luxury" placeholder="City" />
                        {errors.city && <p className="text-red-500 text-xs mt-1">{errors.city.message}</p>}
                      </div>
                      <div>
                        <label className="label-luxury">State *</label>
                        <select {...register('state')} className="input-luxury">
                          {INDIAN_STATES.map(s => <option key={s}>{s}</option>)}
                        </select>
                      </div>
                    </div>
                  </div>
                ) : (
                  <div className="bg-white border border-stone-100 p-6">
                    <h2 className="font-serif text-xl mb-5">Select Pickup Store</h2>
                    <div className="space-y-3">
                      {STORES.filter(s => s.id !== 'skt-commerce').map(store => (
                        <label key={store.id} className={`flex items-start gap-3 p-4 border cursor-pointer transition-all ${
                          watch('storeId') === store.id ? 'border-charcoal bg-charcoal/5' : 'border-stone-200'
                        }`}>
                          <input type="radio" value={store.id} {...register('storeId')} className="mt-0.5" />
                          <div>
                            <p className="font-sans font-medium text-sm text-charcoal">{store.name}</p>
                            <p className="font-sans text-xs text-mink">{store.address}</p>
                          </div>
                        </label>
                      ))}
                    </div>
                  </div>
                )}

                {/* Payment */}
                <div className="bg-white border border-stone-100 p-6">
                  <h2 className="font-serif text-xl mb-5">Payment Method</h2>
                  <div className="space-y-3">
                    {[
                      { value: 'online', label: 'Pay Online', desc: 'Cards, UPI, Net Banking, Wallets', icon: CreditCard },
                      { value: 'cod', label: 'Cash on Delivery', desc: 'Pay when your order arrives', icon: Package },
                      ...(deliveryType === 'store_pickup' ? [{ value: 'pay_at_store', label: 'Pay at Store', desc: 'Pay when you pick up', icon: Store }] : []),
                    ].map(opt => (
                      <label key={opt.value} className={`flex items-center gap-3 p-4 border cursor-pointer transition-all ${
                        paymentMethod === opt.value ? 'border-charcoal bg-charcoal/5' : 'border-stone-200'
                      }`}>
                        <input type="radio" value={opt.value} {...register('paymentMethod')} />
                        <opt.icon size={16} strokeWidth={1.5} className="text-charcoal flex-shrink-0" />
                        <div>
                          <p className="font-sans font-medium text-sm text-charcoal">{opt.label}</p>
                          <p className="font-sans text-xs text-mink">{opt.desc}</p>
                        </div>
                      </label>
                    ))}
                  </div>
                </div>

                {/* Notes */}
                <div className="bg-white border border-stone-100 p-6">
                  <label className="label-luxury">Order Notes (Optional)</label>
                  <textarea
                    {...register('notes')}
                    rows={3}
                    className="input-luxury resize-none"
                    placeholder="Any special instructions for your order..."
                  />
                </div>
              </div>

              {/* Right — Summary */}
              <div className="space-y-4">
                {/* Items */}
                <div className="bg-white border border-stone-100 p-5">
                  <h2 className="font-serif text-lg mb-4">Order Summary</h2>
                  <div className="space-y-3 max-h-64 overflow-y-auto">
                    {items.map(item => (
                      <div key={item.variantId} className="flex gap-3">
                        <div className="w-14 h-16 bg-cream-100 flex-shrink-0">
                          {item.image && (
                            <Image src={item.image} alt={item.name} width={56} height={64}
                              className="w-full h-full object-cover" />
                          )}
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className="font-serif text-sm text-charcoal line-clamp-1">{item.name}</p>
                          <p className="font-sans text-xs text-mink">{item.size} · {item.color} · Qty: {item.quantity}</p>
                          <p className="font-sans font-medium text-sm mt-1">{formatPrice(item.price * item.quantity)}</p>
                        </div>
                      </div>
                    ))}
                  </div>

                  <div className="divider-subtle my-4" />

                  {/* Coupon */}
                  <div className="flex gap-2">
                    <div className="relative flex-1">
                      <Tag size={13} className="absolute left-3 top-1/2 -translate-y-1/2 text-mink" />
                      <input
                        type="text"
                        value={couponInput}
                        onChange={e => setCouponInput(e.target.value.toUpperCase())}
                        placeholder="Coupon code"
                        className="input-luxury pl-9 text-xs py-2.5"
                        disabled={couponApplied}
                      />
                    </div>
                    <button
                      type="button"
                      onClick={applyCoupon}
                      disabled={couponApplied}
                      className="admin-btn-secondary text-xs py-2"
                    >
                      Apply
                    </button>
                  </div>

                  <div className="divider-subtle my-4" />

                  {/* Totals */}
                  <div className="space-y-2 text-sm font-sans">
                    <div className="flex justify-between">
                      <span className="text-stone-500">Subtotal</span>
                      <span>{formatPrice(sub)}</span>
                    </div>
                    {discount > 0 && (
                      <div className="flex justify-between text-green-600">
                        <span>Discount</span>
                        <span>−{formatPrice(discount)}</span>
                      </div>
                    )}
                    <div className="flex justify-between">
                      <span className="text-stone-500">Shipping</span>
                      <span>{shipping === 0 ? <span className="text-green-600">Free</span> : formatPrice(shipping)}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-stone-500">GST (18%)</span>
                      <span>{formatPrice(tax)}</span>
                    </div>
                    <div className="divider-subtle" />
                    <div className="flex justify-between font-semibold text-base">
                      <span>Total</span>
                      <span>{formatPrice(total)}</span>
                    </div>
                  </div>
                </div>

                {/* Place Order */}
                <motion.button
                  type="submit"
                  disabled={isProcessing}
                  whileHover={{ scale: 1.01 }}
                  whileTap={{ scale: 0.99 }}
                  className="btn-primary w-full py-4 flex items-center justify-center gap-2 disabled:opacity-60"
                >
                  {isProcessing ? (
                    <>
                      <span className="w-4 h-4 border-2 border-ivory/30 border-t-ivory rounded-full animate-spin" />
                      Processing...
                    </>
                  ) : (
                    <>
                      <Lock size={14} />
                      {paymentMethod === 'online' ? `Pay ${formatPrice(total)}` : 'Place Order'}
                    </>
                  )}
                </motion.button>

                <p className="font-sans text-xs text-center text-mink">
                  <Lock size={10} className="inline mr-1" />
                  Secured by SSL. Your data is encrypted.
                </p>
              </div>
            </div>
          </form>
        </div>
      </main>
      <Footer />

      {/* Razorpay script */}
      <script src="https://checkout.razorpay.com/v1/checkout.js" async />
    </>
  );
}
