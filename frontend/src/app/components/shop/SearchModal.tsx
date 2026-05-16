'use client';

import { useState, useEffect, useRef, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Search, X, ArrowRight, Clock, TrendingUp } from 'lucide-react';
import Link from 'next/link';
import Image from 'next/image';
import { api } from '../../lib/api-client';
import { formatPrice } from '../../lib/utils';
import { useDebounce } from '../../hooks/useDebounce';

const TRENDING = ['Linen Shirt', 'Oxford Shirt', 'Sherwani', 'Blazer', 'Slim Jeans', 'Leather Footwear'];
const RECENT_KEY = 'skt_recent_searches';

interface SearchModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export function SearchModal({ isOpen, onClose }: SearchModalProps) {
  const [query, setQuery] = useState('');
  const [results, setResults] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [recentSearches, setRecentSearches] = useState<string[]>([]);
  const inputRef = useRef<HTMLInputElement>(null);
  const debouncedQuery = useDebounce(query, 300);

  // Load recent searches
  useEffect(() => {
    const stored = localStorage.getItem(RECENT_KEY);
    if (stored) setRecentSearches(JSON.parse(stored));
  }, []);

  // Focus input on open
  useEffect(() => {
    if (isOpen) {
      setTimeout(() => inputRef.current?.focus(), 100);
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
      setQuery('');
      setResults([]);
    }
    return () => { document.body.style.overflow = ''; };
  }, [isOpen]);

  // Search
  useEffect(() => {
    if (!debouncedQuery.trim()) { setResults([]); return; }
    const search = async () => {
      setIsLoading(true);
      try {
        const { data } = await api.products.search(debouncedQuery, { limit: 6 });
        setResults(data.data || []);
      } catch { setResults([]); }
      finally { setIsLoading(false); }
    };
    search();
  }, [debouncedQuery]);

  // Save search
  const handleSearch = (term: string) => {
    if (!term.trim()) return;
    const updated = [term, ...recentSearches.filter(s => s !== term)].slice(0, 5);
    setRecentSearches(updated);
    localStorage.setItem(RECENT_KEY, JSON.stringify(updated));
    onClose();
  };

  // Keyboard shortcut
  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, [onClose]);

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 bg-charcoal/40 backdrop-blur-sm z-50"
          />

          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            transition={{ duration: 0.2 }}
            className="fixed top-0 left-0 right-0 z-50 bg-ivory shadow-luxury-lg"
          >
            {/* Search Input */}
            <div className="container-luxury">
              <div className="flex items-center gap-4 py-5">
                <Search size={20} className="text-mink flex-shrink-0" strokeWidth={1.5} />
                <input
                  ref={inputRef}
                  type="text"
                  value={query}
                  onChange={e => setQuery(e.target.value)}
                  onKeyDown={e => {
                    if (e.key === 'Enter' && query.trim()) {
                      handleSearch(query);
                      window.location.href = `/search?q=${encodeURIComponent(query)}`;
                    }
                  }}
                  placeholder="Search for shirts, kurtas, blazers..."
                  className="flex-1 bg-transparent font-serif text-xl text-charcoal placeholder:text-stone-300 focus:outline-none"
                />
                {isLoading && (
                  <span className="w-4 h-4 border-2 border-stone-200 border-t-charcoal rounded-full animate-spin" />
                )}
                <button
                  onClick={onClose}
                  className="p-1.5 text-mink hover:text-charcoal transition-colors"
                >
                  <X size={18} />
                </button>
              </div>
              <div className="divider-subtle" />
            </div>

            {/* Results / Suggestions */}
            <div className="container-luxury py-6 max-h-[70vh] overflow-y-auto">
              {/* Search Results */}
              {results.length > 0 && (
                <div>
                  <span className="label-caps text-mink block mb-4">Products</span>
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                    {results.map((product) => (
                      <Link
                        key={product.id}
                        href={`/products/${product.slug}`}
                        onClick={() => { handleSearch(query); onClose(); }}
                        className="flex gap-3 p-3 hover:bg-cream-100 transition-colors group"
                      >
                        <div className="w-16 h-20 bg-cream-100 flex-shrink-0 overflow-hidden">
                          {product.media?.[0]?.url && (
                            <Image
                              src={product.media[0].url}
                              alt={product.name}
                              width={64}
                              height={80}
                              className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                            />
                          )}
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className="font-serif text-sm text-charcoal line-clamp-2 group-hover:text-gold-600 transition-colors">
                            {product.name}
                          </p>
                          <p className="font-sans text-xs text-mink mt-1">{product.category?.name}</p>
                          {product.variants?.[0] && (
                            <p className="font-sans text-sm font-medium text-charcoal mt-1">
                              {formatPrice(product.variants[0].price)}
                            </p>
                          )}
                        </div>
                      </Link>
                    ))}
                  </div>

                  {results.length >= 6 && (
                    <Link
                      href={`/search?q=${encodeURIComponent(query)}`}
                      onClick={() => { handleSearch(query); onClose(); }}
                      className="flex items-center gap-2 mt-4 font-sans text-sm text-gold-600 hover:text-gold-700 transition-colors"
                    >
                      View all results for "{query}"
                      <ArrowRight size={14} />
                    </Link>
                  )}
                </div>
              )}

              {/* No results */}
              {query && !isLoading && results.length === 0 && (
                <p className="font-sans text-sm text-mink text-center py-8">
                  No results for "{query}" — try different keywords
                </p>
              )}

              {/* Default state */}
              {!query && (
                <div className="grid md:grid-cols-2 gap-10">
                  {/* Trending */}
                  <div>
                    <div className="flex items-center gap-2 mb-4">
                      <TrendingUp size={14} className="text-gold-500" />
                      <span className="label-caps text-mink">Trending</span>
                    </div>
                    <div className="flex flex-wrap gap-2">
                      {TRENDING.map(term => (
                        <button
                          key={term}
                          onClick={() => setQuery(term)}
                          className="px-3 py-1.5 border border-stone-200 font-sans text-sm text-charcoal hover:border-charcoal hover:bg-charcoal hover:text-ivory transition-all"
                        >
                          {term}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Recent Searches */}
                  {recentSearches.length > 0 && (
                    <div>
                      <div className="flex items-center gap-2 mb-4">
                        <Clock size={14} className="text-mink" />
                        <span className="label-caps text-mink">Recent</span>
                      </div>
                      <div className="space-y-2">
                        {recentSearches.map(term => (
                          <button
                            key={term}
                            onClick={() => setQuery(term)}
                            className="flex items-center gap-2 font-sans text-sm text-charcoal hover:text-gold-600 transition-colors w-full text-left"
                          >
                            <Search size={12} className="text-mink" />
                            {term}
                          </button>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              )}
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}
