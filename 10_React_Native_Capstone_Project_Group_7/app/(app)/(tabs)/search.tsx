import React, { useState, useEffect, useRef } from 'react';
import {
  View,
  ScrollView,
  TouchableOpacity,
  Image,
  StyleSheet,
  useWindowDimensions,
} from 'react-native';
import { useRouter } from 'expo-router';
import {
  Text,
  Searchbar,
  Chip,
  Card,
  Button,
  Badge,
  ActivityIndicator,
  Snackbar,
  useTheme,
  Icon,
} from 'react-native-paper';
import { productApi } from '@/services/productApi';
import { useCart } from '@/context/CartContext';
import { useMarketplace } from '@/context/MarketplaceContext';
import { Product } from '@/types/product';

const SORT_OPTIONS = [
  { key: 'relevance', label: '✨ Best Match' },
  { key: 'price-asc', label: '💲 Lowest Price' },
  { key: 'price-desc', label: '💎 Highest Price' },
  { key: 'rating', label: '⭐ Top Rated' },
] as const;

export default function SearchScreen() {
  const router = useRouter();
  const theme = useTheme();
  const { width } = useWindowDimensions();
  const numCols = width >= 1100 ? 4 : width >= 768 ? 3 : 2;
  const cardWidth = (Math.min(width, 1300) - 32 - (numCols - 1) * 12) / numCols;

  const { addToCart } = useCart();
  const mkt = useMarketplace() as any;
  const { isWishlisted, toggleWishlist } = mkt;

  const [query, setQuery] = useState('');
  const [debouncedQuery, setDebouncedQuery] = useState('');
  const [categories, setCategories] = useState<{ slug: string; name: string }[]>([]);
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [sortBy, setSortBy] = useState<'relevance' | 'price-asc' | 'price-desc' | 'rating'>('relevance');
  const [results, setResults] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [snackbarMsg, setSnackbarMsg] = useState('');
  const requestCounter = useRef(0);

  // Load categories once on mount
  useEffect(() => {
    let active = true;
    productApi
      .getCategories()
      .then((raw: unknown[]) => {
        if (!active || !Array.isArray(raw)) return;
        const normalized = raw.slice(0, 12).map((item) => {
          if (typeof item === 'string') {
            return {
              slug: item,
              name: item.replace(/-/g, ' ').replace(/\b\w/g, (l) => l.toUpperCase()),
            };
          }
          const obj = item as { slug?: string; name?: string };
          const slug = obj.slug || obj.name || 'general';
          const name = obj.name || slug.replace(/-/g, ' ').replace(/\b\w/g, (l) => l.toUpperCase());
          return { slug, name };
        });
        setCategories(normalized);
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, []);

  // Debounce search input cleanly (400ms)
  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedQuery(query.trim());
    }, 400);
    return () => clearTimeout(timer);
  }, [query]);

  // Fetch products only when debouncedQuery or selectedCategory changes (no unstable deps!)
  useEffect(() => {
    const currentReq = ++requestCounter.current;
    setLoading(true);

    const fetchPromise = debouncedQuery
      ? productApi.searchProducts(debouncedQuery, { limit: 40, skip: 0 })
      : selectedCategory !== 'all'
      ? productApi.getProductsByCategory(selectedCategory, { limit: 40, skip: 0 })
      : productApi.getProducts({ limit: 30, skip: 0 });

    fetchPromise
      .then((res) => {
        if (currentReq !== requestCounter.current) return;
        let list = Array.isArray(res?.products) ? res.products : [];
        if (debouncedQuery && selectedCategory !== 'all') {
          list = list.filter((p) => p.category === selectedCategory);
        }
        setResults(list);
      })
      .catch(() => {
        if (currentReq === requestCounter.current) setResults([]);
      })
      .finally(() => {
        if (currentReq === requestCounter.current) setLoading(false);
      });
  }, [debouncedQuery, selectedCategory]);

  const sortedResults = React.useMemo(() => {
    const copy = [...results];
    if (sortBy === 'price-asc') return copy.sort((a, b) => a.price - b.price);
    if (sortBy === 'price-desc') return copy.sort((a, b) => b.price - a.price);
    if (sortBy === 'rating') return copy.sort((a, b) => b.rating - a.rating);
    return copy;
  }, [results, sortBy]);

  return (
    <View style={[styles.container, { backgroundColor: theme.colors.background }]}>
      <View style={styles.inner}>
        {/* Search Input */}
        <View style={{ paddingHorizontal: 16, paddingTop: 46 }}>
          <Searchbar
            placeholder="Search gadgets, beauty, home, fashion..."
            value={query}
            onChangeText={setQuery}
            style={{ borderRadius: 16, backgroundColor: theme.colors.surface }}
          />
        </View>

        {/* Sort Pills */}
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={{ paddingHorizontal: 16, paddingTop: 10, gap: 8 }}
        >
          {SORT_OPTIONS.map((opt) => (
            <Chip
              key={opt.key}
              selected={sortBy === opt.key}
              onPress={() => setSortBy(opt.key)}
            >
              {opt.label}
            </Chip>
          ))}
        </ScrollView>

        {/* Category Filter Pills */}
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={{ paddingHorizontal: 16, paddingVertical: 8, gap: 8 }}
        >
          <Chip selected={selectedCategory === 'all'} onPress={() => setSelectedCategory('all')}>
            All Departments
          </Chip>
          {categories.map((c) => (
            <Chip
              key={c.slug}
              selected={selectedCategory === c.slug}
              onPress={() => setSelectedCategory(c.slug)}
            >
              {c.name}
            </Chip>
          ))}
        </ScrollView>

        {/* Results Header */}
        <View style={styles.resultsHeader}>
          <Text variant="titleMedium" style={{ fontWeight: '800' }}>
            {debouncedQuery ? `Results for "${debouncedQuery}"` : 'Curated Catalog'}
          </Text>
          <Text variant="labelMedium" style={{ color: theme.colors.onSurfaceVariant }}>
            {loading ? 'Searching...' : `${sortedResults.length} items`}
          </Text>
        </View>

        {loading ? (
          <View style={styles.center}>
            <ActivityIndicator size="large" color="#4A7C78" />
          </View>
        ) : sortedResults.length === 0 ? (
          <View style={styles.center}>
            <Icon source="magnify-close" size={44} color={theme.colors.onSurfaceVariant} />
            <Text variant="titleMedium" style={{ fontWeight: '700', marginTop: 8 }}>
              No matching products
            </Text>
            <Button
              mode="outlined"
              style={{ marginTop: 10 }}
              onPress={() => {
                setQuery('');
                setSelectedCategory('all');
              }}
            >
              Reset Filters
            </Button>
          </View>
        ) : (
          <ScrollView
            showsVerticalScrollIndicator={false}
            contentContainerStyle={{ paddingHorizontal: 16, paddingBottom: 32 }}
          >
            <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 12 }}>
              {sortedResults.map((product) => {
                const wishlisted = isWishlisted?.(product.id);
                const discounted = product.price * (1 - (product.discountPercentage || 0) / 100);
                return (
                  <Card
                    key={product.id}
                    style={{
                      width: cardWidth,
                      borderRadius: 16,
                      overflow: 'hidden',
                      backgroundColor: theme.colors.surface,
                    }}
                  >
                    <TouchableOpacity onPress={() => router.push(`/(app)/product/${product.id}`)}>
                      <View>
                        <Image
                          source={{ uri: product.thumbnail }}
                          style={{ width: '100%', height: 135, backgroundColor: '#F3F4F6' }}
                        />
                        {product.discountPercentage > 0 && (
                          <Badge style={styles.discountBadge}>
                            {`-${Math.round(product.discountPercentage)}%`}
                          </Badge>
                        )}
                        <TouchableOpacity
                          onPress={() => toggleWishlist?.(product.id)}
                          style={styles.heartBtn}
                        >
                          <Icon
                            source={wishlisted ? 'heart' : 'heart-outline'}
                            size={17}
                            color={wishlisted ? '#4A7C78' : '#4B5563'}
                          />
                        </TouchableOpacity>
                      </View>
                      <View style={{ padding: 10 }}>
                        <Text variant="labelLarge" numberOfLines={2} style={{ minHeight: 36, fontWeight: '700' }}>
                          {product.title}
                        </Text>
                        <Text variant="titleMedium" style={{ color: '#4A7C78', fontWeight: '900', marginTop: 4 }}>
                          ${discounted.toFixed(2)}
                        </Text>
                      </View>
                    </TouchableOpacity>
                    <View style={{ paddingHorizontal: 10, paddingBottom: 10 }}>
                      <Button
                        mode="contained-tonal"
                        compact
                        icon="cart-plus"
                        onPress={() => {
                          addToCart(product, 1);
                          setSnackbarMsg(`Added "${product.title}" to cart`);
                        }}
                      >
                        Add to Cart
                      </Button>
                    </View>
                  </Card>
                );
              })}
            </View>
          </ScrollView>
        )}
      </View>

      <Snackbar visible={!!snackbarMsg} onDismiss={() => setSnackbarMsg('')} duration={1800}>
        {snackbarMsg}
      </Snackbar>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  inner: { flex: 1, maxWidth: 1300, width: '100%', alignSelf: 'center' },
  resultsHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingBottom: 10,
  },
  center: { flex: 1, justifyContent: 'center', alignItems: 'center', padding: 32 },
  discountBadge: {
    position: 'absolute',
    top: 8,
    left: 8,
    backgroundColor: '#4A7C78',
    color: '#FFFFFF',
    fontWeight: '800',
  },
  heartBtn: {
    position: 'absolute',
    top: 8,
    right: 8,
    backgroundColor: 'rgba(255,255,255,0.92)',
    borderRadius: 16,
    padding: 5,
  },
});
