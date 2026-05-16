'use client';

import { useMemo, useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import useSWR from 'swr';
import toast from 'react-hot-toast';
import { Check, Heart, Minus, Plus, ShieldCheck, ShoppingBag, Truck } from 'lucide-react';
import { Header } from '../../components/layout/Header';
import { Footer } from '../../components/layout/Footer';
import { ProductCard } from '../../components/shop/ProductCard';
import { useCartStore } from '../../store/cart.store';
import { formatPrice, getDiscountPercent } from '../../lib/utils';

interface ProductMedia {
  url: string;
  altText?: string;
  alt_text?: string;
}

interface Variant {
  id: string;
  size: string;
  color: string;
  colorHex?: string;
  price: number;
  comparePrice?: number;
  sku?: string;
  inventory?: Array<{ quantity: number; store?: { name: string } }>;
  media?: ProductMedia[];
}

interface Product {
  id: string;
  name: string;
  slug: string;
  description?: string;
  fabric?: string;
  careInstructions?: string;
  category?: { name: string; slug: string };
  media: ProductMedia[];
  variants: Variant[];
  averageRating?: number;
  totalStock?: number;
  _count?: { reviews: number; wishlists?: number };
}

interface ProductPageProps {
  params: {
    slug: string;
  };
}

function variantStock(variant?: Variant) {
  if (!variant?.inventory?.length) return null;
  return variant.inventory.reduce((sum, item) => sum + item.quantity, 0);
}

export default function ProductDetailPage({ params }: ProductPageProps) {
  const { data: product, error, isLoading } = useSWR<Product>(`/v1/products/${params.slug}`);
  const [selectedImage, setSelectedImage] = useState(0);
  const [selectedVariantId, setSelectedVariantId] = useState<string>('');
  const [quantity, setQuantity] = useState(1);
  const { addItem, openCart } = useCartStore();

  const selectedVariant = useMemo(() => {
    if (!product?.variants?.length) return undefined;
    return product.variants.find(v => v.id === selectedVariantId) || product.variants[0];
  }, [product, selectedVariantId]);

  const images = useMemo(() => {
    if (!product) return [];
    const variantImages = selectedVariant?.media || [];
    return [...variantImages, ...(product.media || [])].filter(Boolean);
  }, [product, selectedVariant]);

  const stock = variantStock(selectedVariant);
  const isSoldOut = stock !== null ? stock <= 0 : product?.totalStock === 0;
  const hasDiscount = selectedVariant?.comparePrice && selectedVariant.comparePrice > selectedVariant.price;
  const discount = hasDiscount ? getDiscountPercent(selectedVariant.comparePrice!, selectedVariant.price) : 0;

  const relatedUrl = product?.id ? `/v1/products/${product.id}/related?limit=4` : null;
  const { data: related } = useSWR<any[]>(relatedUrl);

  const addToCart = () => {
    if (!product || !selectedVariant || isSoldOut) return;
    addItem({
      id: `${product.id}-${selectedVariant.id}`,
      variantId: selectedVariant.id,
      productId: product.id,
      name: product.name,
      slug: product.slug,
      image: images[0]?.url || '',
      size: selectedVariant.size,
      color: selectedVariant.color,
      colorHex: selectedVariant.colorHex,
      price: selectedVariant.price,
      comparePrice: selectedVariant.comparePrice,
      quantity,
    });
    openCart();
    toast.success(`${product.name} added to cart`);
  };

  if (isLoading) {
    return (
      <>
        <Header />
        <main className="min-h-screen bg-ivory">
          <div className="container-luxury py-10 grid lg:grid-cols-2 gap-10">
            <div className="aspect-[4/5] skeleton" />
            <div className="space-y-5">
              <div className="h-8 w-2/3 skeleton" />
              <div className="h-5 w-1/3 skeleton" />
              <div className="h-24 w-full skeleton" />
              <div className="h-12 w-full skeleton" />
            </div>
          </div>
        </main>
        <Footer />
      </>
    );
  }

  if (error || !product) {
    return (
      <>
        <Header />
        <main className="min-h-screen bg-ivory flex items-center justify-center">
          <div className="text-center py-20 px-6">
            <h1 className="font-serif text-5xl text-charcoal mb-4">Product unavailable</h1>
            <p className="font-sans text-sm text-mink mb-8">This product is not active or could not be loaded.</p>
            <Link href="/products" className="btn-primary inline-block">Shop Menswear</Link>
          </div>
        </main>
        <Footer />
      </>
    );
  }

  return (
    <>
      <Header />
      <main className="bg-ivory min-h-screen">
        <div className="container-luxury py-10">
          <div className="grid lg:grid-cols-[minmax(0,1.1fr)_minmax(360px,0.9fr)] gap-10 xl:gap-14">
            <section>
              <div className="relative aspect-[4/5] bg-cream-100 overflow-hidden">
                {images[selectedImage]?.url ? (
                  <Image
                    src={images[selectedImage].url}
                    alt={images[selectedImage].altText || images[selectedImage].alt_text || product.name}
                    fill
                    priority
                    className="object-cover"
                    sizes="(max-width: 1024px) 100vw, 55vw"
                  />
                ) : (
                  <div className="w-full h-full flex items-center justify-center text-mink">
                    <ShoppingBag size={48} strokeWidth={1} />
                  </div>
                )}
                {discount > 0 && (
                  <span className="badge-sale absolute top-4 left-4 z-10">-{discount}%</span>
                )}
              </div>
              {images.length > 1 && (
                <div className="grid grid-cols-5 gap-3 mt-3">
                  {images.slice(0, 5).map((image, index) => (
                    <button
                      key={`${image.url}-${index}`}
                      onClick={() => setSelectedImage(index)}
                      className={`relative aspect-square bg-cream-100 overflow-hidden border ${selectedImage === index ? 'border-charcoal' : 'border-transparent'}`}
                    >
                      <Image src={image.url} alt={product.name} fill className="object-cover" sizes="120px" />
                    </button>
                  ))}
                </div>
              )}
            </section>

            <section className="lg:sticky lg:top-28 self-start">
              {product.category && (
                <Link href={`/categories/${product.category.slug}`} className="label-caps text-gold-600 hover:text-gold-700">
                  {product.category.name}
                </Link>
              )}
              <h1 className="font-serif text-4xl md:text-5xl text-charcoal mt-3 leading-tight">{product.name}</h1>

              <div className="flex items-baseline gap-3 mt-5">
                {selectedVariant ? (
                  <>
                    <span className="price-display text-2xl">{formatPrice(selectedVariant.price)}</span>
                    {hasDiscount && (
                      <span className="price-compare text-base">{formatPrice(selectedVariant.comparePrice!)}</span>
                    )}
                  </>
                ) : (
                  <span className="font-sans text-mink">Price unavailable</span>
                )}
              </div>

              <div className="mt-6 border-y border-stone-100 py-5 space-y-3">
                <div className="flex items-center gap-2 font-sans text-sm text-charcoal">
                  <Check size={16} className="text-gold-600" />
                  {isSoldOut ? 'Out of stock' : stock !== null ? `${stock} units available` : 'Available for order'}
                </div>
                {selectedVariant?.sku && (
                  <p className="font-sans text-xs text-mink tracking-wide">SKU: {selectedVariant.sku}</p>
                )}
              </div>

              {product.variants.length > 0 && (
                <div className="mt-6">
                  <h2 className="label-luxury mb-3">Select Size & Colour</h2>
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                    {product.variants.map(variant => {
                      const currentStock = variantStock(variant);
                      const unavailable = currentStock !== null && currentStock <= 0;
                      return (
                        <button
                          key={variant.id}
                          onClick={() => {
                            setSelectedVariantId(variant.id);
                            setSelectedImage(0);
                          }}
                          disabled={unavailable}
                          className={`border px-3 py-3 text-left transition-all ${selectedVariant?.id === variant.id ? 'border-charcoal bg-charcoal text-ivory' : 'border-stone-200 hover:border-charcoal'} ${unavailable ? 'opacity-40 cursor-not-allowed' : ''}`}
                        >
                          <span className="block font-sans text-sm font-medium">{variant.size}</span>
                          <span className="mt-1 flex items-center gap-2 font-sans text-xs opacity-80">
                            <span className="w-3 h-3 rounded-full border border-stone-300" style={{ backgroundColor: variant.colorHex || '#d8d2c4' }} />
                            {variant.color}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}

              <div className="mt-6 flex gap-3">
                <div className="flex border border-stone-200">
                  <button onClick={() => setQuantity(q => Math.max(1, q - 1))} className="w-11 flex items-center justify-center">
                    <Minus size={14} />
                  </button>
                  <span className="w-12 flex items-center justify-center font-sans text-sm">{quantity}</span>
                  <button onClick={() => setQuantity(q => Math.min(10, q + 1))} className="w-11 flex items-center justify-center">
                    <Plus size={14} />
                  </button>
                </div>
                <button
                  onClick={addToCart}
                  disabled={!selectedVariant || isSoldOut}
                  className="btn-primary flex-1 flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  <ShoppingBag size={16} />
                  Add to Cart
                </button>
                <button className="w-12 border border-stone-200 flex items-center justify-center hover:border-charcoal transition-colors" aria-label="Save product">
                  <Heart size={18} />
                </button>
              </div>

              <div className="mt-8 prose prose-sm max-w-none font-sans text-mink">
                <p>{product.description || 'A refined menswear essential selected for premium fabric, considered fit, and versatile styling.'}</p>
              </div>

              <div className="mt-8 grid sm:grid-cols-3 gap-3">
                <div className="border border-stone-100 p-4">
                  <Truck size={18} className="text-gold-600 mb-2" />
                  <p className="font-sans text-xs text-charcoal font-medium">Fast Delivery</p>
                </div>
                <div className="border border-stone-100 p-4">
                  <ShieldCheck size={18} className="text-gold-600 mb-2" />
                  <p className="font-sans text-xs text-charcoal font-medium">Quality Checked</p>
                </div>
                <div className="border border-stone-100 p-4">
                  <Check size={18} className="text-gold-600 mb-2" />
                  <p className="font-sans text-xs text-charcoal font-medium">Store Pickup</p>
                </div>
              </div>
            </section>
          </div>

          {related && related.length > 0 && (
            <section className="mt-20">
              <div className="flex items-end justify-between mb-8">
                <div>
                  <span className="label-caps text-gold-600">Complete the wardrobe</span>
                  <h2 className="font-serif text-3xl text-charcoal mt-2">Related Products</h2>
                </div>
                <Link href="/products" className="font-sans text-sm text-gold-600 hover:text-gold-700">View all</Link>
              </div>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4 md:gap-6">
                {related.map((item, index) => (
                  <ProductCard key={item.id} product={item} priority={index < 2} />
                ))}
              </div>
            </section>
          )}
        </div>
      </main>
      <Footer />
    </>
  );
}
