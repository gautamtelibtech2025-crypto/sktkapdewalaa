'use client';

import { useState, useRef } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { motion } from 'framer-motion';
import { Heart, ShoppingBag, Eye, Star } from 'lucide-react';
import { useCartStore } from '../../store/cart.store';
import { useAuthStore } from '../../store/auth.store';
import { formatPrice, getDiscountPercent } from '../../lib/utils';
import { api } from '../../lib/api-client';
import toast from 'react-hot-toast';

interface ProductCardProps {
  product: {
    id: string;
    name: string;
    slug: string;
    isNew?: boolean;
    isFeatured?: boolean;
    category?: { name: string; slug: string };
    media: Array<{ url: string; alt_text?: string }>;
    variants: Array<{
      id: string;
      price: number;
      comparePrice?: number;
      size: string;
      color: string;
      colorHex?: string;
      inventory?: Array<{ quantity: number }>;
    }>;
    _count?: { reviews: number };
    averageRating?: number;
    totalStock?: number;
  };
  priority?: boolean;
  showQuickAdd?: boolean;
}

export function ProductCard({ product, priority = false, showQuickAdd = true }: ProductCardProps) {
  const [isWishlisted, setIsWishlisted] = useState(false);
  const [hoveredImage, setHoveredImage] = useState(0);
  const { addItem, openCart } = useCartStore();
  const { isAuthenticated } = useAuthStore();

  const primaryVariant = product.variants[0];
  const hasDiscount = primaryVariant?.comparePrice && primaryVariant.comparePrice > primaryVariant.price;
  const discountPercent = hasDiscount
    ? getDiscountPercent(primaryVariant.comparePrice!, primaryVariant.price)
    : 0;

  const variantsWithInventory = product.variants.filter(v => Array.isArray(v.inventory));
  const totalStock = product.totalStock ?? variantsWithInventory.reduce((sum, v) =>
    sum + (v.inventory?.reduce((s, i) => s + i.quantity, 0) ?? 0), 0);
  const isSoldOut = product.totalStock === 0 || (variantsWithInventory.length > 0 && totalStock === 0);

  const handleWishlist = async (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (!isAuthenticated) {
      toast.error('Sign in to save wishlist items');
      return;
    }
    setIsWishlisted(!isWishlisted);
    try {
      if (isWishlisted) {
        await api.wishlist.remove(product.id);
        toast.success('Removed from wishlist');
      } else {
        await api.wishlist.add(product.id);
        toast.success('Added to wishlist');
      }
    } catch {
      setIsWishlisted(!isWishlisted);
    }
  };

  const handleQuickAdd = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (isSoldOut || !primaryVariant) return;

    addItem({
      id: `${product.id}-${primaryVariant.id}`,
      variantId: primaryVariant.id,
      productId: product.id,
      name: product.name,
      slug: product.slug,
      image: product.media[0]?.url,
      size: primaryVariant.size,
      color: primaryVariant.color,
      colorHex: primaryVariant.colorHex,
      price: primaryVariant.price,
      comparePrice: primaryVariant.comparePrice,
      quantity: 1,
    });
    openCart();
    toast.success(`${product.name} added to cart`);
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '-50px' }}
      transition={{ duration: 0.5 }}
      className="card-product group"
    >
      <Link href={`/products/${product.slug}`} className="block">
        {/* Image container */}
        <div className="relative aspect-[3/4] overflow-hidden bg-cream-100">
          {product.media.length > 0 ? (
            <>
              <Image
                src={product.media[hoveredImage]?.url || product.media[0].url}
                alt={product.media[0].alt_text || product.name}
                fill
                sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw"
                className="object-cover transition-transform duration-700 group-hover:scale-105"
                priority={priority}
                unoptimized
              />
              {/* Second image on hover */}
              {product.media.length > 1 && (
                <Image
                  src={product.media[1].url}
                  alt={product.name}
                  fill
                  sizes="(max-width: 640px) 50vw, 25vw"
                  className="object-cover opacity-0 group-hover:opacity-100 transition-opacity duration-500 absolute inset-0"
                  unoptimized
                />
              )}
            </>
          ) : (
            <div className="w-full h-full bg-cream-200 flex items-center justify-center">
              <ShoppingBag size={32} className="text-stone-300" strokeWidth={1} />
            </div>
          )}

          {/* Badges */}
          <div className="absolute top-3 left-3 flex flex-col gap-1.5 z-10">
            {product.isNew && !isSoldOut && (
              <span className="badge-new">New</span>
            )}
            {discountPercent > 0 && !isSoldOut && (
              <span className="badge-sale">−{discountPercent}%</span>
            )}
            {isSoldOut && (
              <span className="badge-sold-out">Sold Out</span>
            )}
          </div>

          {/* Wishlist button */}
          <motion.button
            onClick={handleWishlist}
            whileHover={{ scale: 1.1 }}
            whileTap={{ scale: 0.9 }}
            className={`absolute top-3 right-3 z-10 w-8 h-8 flex items-center justify-center
              bg-ivory/90 backdrop-blur-sm border border-stone-100 shadow-sm
              transition-all duration-200 opacity-0 group-hover:opacity-100
              ${isWishlisted ? 'text-red-400' : 'text-charcoal hover:text-red-400'}`}
          >
            <Heart size={15} fill={isWishlisted ? 'currentColor' : 'none'} />
          </motion.button>

          {/* Quick Add */}
          {showQuickAdd && !isSoldOut && (
            <motion.button
              onClick={handleQuickAdd}
              initial={{ y: 10, opacity: 0 }}
              whileHover={{ scale: 1.02 }}
              className="absolute bottom-0 left-0 right-0 bg-charcoal/95 text-ivory font-sans text-xs tracking-[0.12em] uppercase
                         py-3 flex items-center justify-center gap-2 translate-y-full group-hover:translate-y-0
                         transition-transform duration-300 ease-out z-10"
            >
              <ShoppingBag size={13} strokeWidth={1.5} />
              Quick Add
            </motion.button>
          )}
        </div>

        {/* Info */}
        <div className="p-3.5">
          {/* Category */}
          {product.category && (
            <span className="font-sans text-[10px] tracking-[0.15em] uppercase text-mink">
              {product.category.name}
            </span>
          )}

          {/* Name */}
          <h3 className="font-serif text-base text-charcoal mt-1 line-clamp-2 group-hover:text-gold-600 transition-colors duration-200 leading-tight">
            {product.name}
          </h3>

          {/* Rating */}
          {product._count?.reviews && product._count.reviews > 0 && (
            <div className="flex items-center gap-1.5 mt-1.5">
              <div className="flex gap-0.5">
                {[1, 2, 3, 4, 5].map(star => (
                  <Star
                    key={star}
                    size={10}
                    className={star <= Math.round(product.averageRating || 0) ? 'text-gold-500 fill-gold-500' : 'text-stone-200 fill-stone-200'}
                  />
                ))}
              </div>
              <span className="font-sans text-[10px] text-mink">({product._count.reviews})</span>
            </div>
          )}

          {/* Price */}
          <div className="flex items-baseline gap-2 mt-2">
            <span className="price-display text-sm font-medium">
              {primaryVariant ? formatPrice(primaryVariant.price) : 'Price TBD'}
            </span>
            {hasDiscount && (
              <span className="price-compare text-xs">
                {formatPrice(primaryVariant.comparePrice!)}
              </span>
            )}
          </div>

          {/* Color dots */}
          {product.variants.length > 1 && (
            <div className="flex gap-1.5 mt-2 flex-wrap">
              {[...new Map(product.variants.map(v => [v.color, v])).values()].slice(0, 5).map(v => (
                <div
                  key={v.color}
                  title={v.color}
                  className="w-3.5 h-3.5 rounded-full border border-stone-200 cursor-pointer hover:scale-125 transition-transform"
                  style={{ backgroundColor: v.colorHex || '#cccccc' }}
                />
              ))}
              {product.variants.filter((v, i, arr) => arr.findIndex(a => a.color === v.color) === i).length > 5 && (
                <span className="font-sans text-[10px] text-mink">
                  +{product.variants.filter((v, i, arr) => arr.findIndex(a => a.color === v.color) === i).length - 5}
                </span>
              )}
            </div>
          )}
        </div>
      </Link>
    </motion.div>
  );
}
