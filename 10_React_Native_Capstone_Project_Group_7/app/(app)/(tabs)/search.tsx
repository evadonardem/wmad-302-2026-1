import React, { useState, useEffect, useRef } from 'react';
import {
  View,
  ScrollView,
  TouchableOpacity,
  Image,
  StyleSheet,
  useWindowDimensions,
} from 'react-native';
import { useRouter, useLocalSearchParams } from 'expo-router';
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
  { key: 'relevance', label: 'Best Match' },
  { key: 'price-asc', label: 'Price: Low to High' },
  { key: 'price-desc', label: 'Price: High to Low' },
  { key: 'rating', label: 'Top Rated' },
] as const;

const PRICE_FILTERS = [
  { key: 'all', label: 'All Prices' },
  { key: 'under25', label: 'Under $25' },
  { key: '25to100', label: '$25 – $100' },
  { key: 'over100', label: '$100+' },
] as const;

export default function SearchScreen() {
  const router = useRouter();
  const params = useLocalSearchParams<{ category?: string }>();
  const theme = useTheme();
  const { width } = useWindowDimensions();
  const numCols = width >= 1100 ? 4 : width >= 768 ? 3 : 2;
  const cardWidth = (Math.min(width, 1280) - 36 - (numCols - 1) * 12) / numCols;

  const { addToCart } = useCart();
  const mkt = useMarketplace() as any;
  const { isWishlisted, toggleWishlist } = mkt;

  const [query, setQuery] = useState('');
  const [debouncedQuery, setDebouncedQuery] = useState('');
  const [categories, setCategories] = useState<{ slug: string; name: string }[]>([]);
  const [selectedCategory, setSelectedCategory] = useState<string>(params.category || 'all');
  const [sortBy, setSortBy] = useState<'relevance' | 'price-asc' | 'price-desc' | 'rating'>('relevance');
  const [priceRange, setPriceRange] = useState<'all' | 'under25' | '25to100' | 'over100'>('all');
  const [minRatingOnly, setMinRatingOnly] = useState(false);
  const [onSaleOnly, setOnSaleOnly] = useState(false);
  const [showFilters, setShowFilters] = useState(true);
  const [results, setResults] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [snackbarMsg, setSnackbarMsg] = useState('');
  const requestCounter = useRef(0);

  useEffect(() => {
    if (params.category) {
      setSelectedCategory(params.category);
    }
  }, [params.category]);

  useEffect(() => {
    let active = true;
    productApi
      .getCategories()
      .then((raw: unknown[]) => {
        if (!active || !Array.isArray(raw)) return;
        const normalized = raw.slice(0, 14).map((item) => {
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

  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedQuery(query.trim());
    }, 350);
    return () => clearTimeout(timer);
  }, [query]);

  useEffect(() => {
    const currentReq = ++requestCounter.current;
    setLoading(true);

    const fetchPromise = debouncedQuery
      ? productApi.searchProducts(debouncedQuery, { limit: 50, skip: 0 })
      : selectedCategory !== 'all'
      ? productApi.getProductsByCategory(selectedCategory, { limit: 50, skip: 0 })
      : productApi.getProducts({ limit: 40, skip: 0 });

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

  const filteredAndSorted = React.useMemo(() => {
    const filtered = results.filter((p) => {
      const effectivePrice = p.price * (1 - (p.discountPercentage || 0) / 100);
      if (priceRange === 'under25' && effectivePrice >= 25) return false;
      if (priceRange === '25to100' && (effectivePrice < 25 || effectivePrice > 100)) return false;
      if (priceRange === 'over100' && effectivePrice <= 100) return false;
      if (minRatingOnly && p.rating < 4.5) return false;
      if (onSaleOnly && (p.discountPercentage || 0) < 10) return false;
      return true;
    });

    if (sortBy === 'price-asc') return [...filtered].sort((a, b) => a.price - b.price);
    if (sortBy === 'price-desc') return [...filtered].sort((a, b) => b.price - a.price);
    if (sortBy === 'rating') return [...filtered].sort((a, b) => b.rating - a.rating);
    return filtered;
  }, [results, priceRange, minRatingOnly, onSaleOnly, sortBy]);

  const activeFilterCount =
    (selectedCategory !== 'all' ? 1 : 0) +
    (priceRange !== 'all' ? 1 : 0) +
    (minRatingOnly ? 1 : 0) +
    (onSaleOnly ? 1 : 0);

  return (
    <View style={[styles.container, { backgroundColor: theme.colors.background }]}>
      <View style={styles.inner}>
        {/* Compact Top Search Bar + Filter Toggle */}
        <View style={{ paddingHorizontal: 18, paddingTop: 12, flexDirection: 'row', gap: 8, alignItems: 'center' }}>
          <Searchbar
            placeholder="Search products, brands..."
            value={query}
            onChangeText={setQuery}
            style={{
              flex: 1,
              borderRadius: 14,
              backgroundColor: theme.colors.surface,
              height: 46,
            }}
            inputStyle={{ minHeight: 0 }}
          />
          <Button
            mode={showFilters ? 'contained' : 'outlined'}
            compact
            icon="tune-variant"
            onPress={() => setShowFilters((v) => !v)}
            style={{ borderRadius: 14, height: 46, justifyContent: 'center' }}
          >
            {activeFilterCount > 0 ? `Filters (${activeFilterCount})` : 'Filters'}
          </Button>
        </View>

        {/* Expandable Filter Options */}
        {showFilters && (
          <View style={{ paddingTop: 8, gap: 6 }}>
            {/* Row 1: Price Range & Quick Toggles */}
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={{ paddingHorizontal: 18, gap: 6 }}
            >
              {PRICE_FILTERS.map((pf) => (
                <Chip
                  key={pf.key}
                  compact
                  selected={priceRange === pf.key}
                  onPress={() => setPriceRange(pf.key)}
                >
                  {pf.label}
                </Chip>
              ))}
              <Chip
                compact
                selected={minRatingOnly}
                icon="star"
                onPress={() => setMinRatingOnly((v) => !v)}
              >
                4.5★ & Up
              </Chip>
              <Chip
                compact
                selected={onSaleOnly}
                icon="tag-outline"
                onPress={() => setOnSaleOnly((v) => !v)}
              >
                10%+ Off
              </Chip>
            </ScrollView>

            {/* Row 2: Sort Options */}
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={{ paddingHorizontal: 18, gap: 6 }}
            >
              {SORT_OPTIONS.map((opt) => (
                <Chip
                  key={opt.key}
                  compact
                  selected={sortBy === opt.key}
                  onPress={() => setSortBy(opt.key)}
                >
                  {opt.label}
                </Chip>
              ))}
            </ScrollView>

            {/* Row 3: Department Chips */}
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={{ paddingHorizontal: 18, gap: 6 }}
            >
              <Chip
                compact
                selected={selectedCategory === 'all'}
                onPress={() => setSelectedCategory('all')}
              >
                All Categories
              </Chip>
              {categories.map((c) => (
                <Chip
                  key={c.slug}
                  compact
                  selected={selectedCategory === c.slug}
                  onPress={() => setSelectedCategory(c.slug)}
                >
                  {c.name}
                </Chip>
              ))}
            </ScrollView>
          </View>
        )}

        {/* Results Header */}
        <View style={styles.resultsHeader}>
          <Text variant="titleSmall" style={{ fontWeight: '800' }}>
            {debouncedQuery ? `Results for "${debouncedQuery}"` : 'Catalog'}
          </Text>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
            {activeFilterCount > 0 && (
              <TouchableOpacity
                onPress={() => {
                  setSelectedCategory('all');
                  setPriceRange('all');
                  setMinRatingOnly(false);
                  setOnSaleOnly(false);
                }}
              >
                <Text variant="labelSmall" style={{ color: theme.colors.primary, fontWeight: '800' }}>
                  Clear Filters
                </Text>
              </TouchableOpacity>
            )}
            <Text variant="labelSmall" style={{ color: theme.colors.onSurfaceVariant }}>
              {loading ? 'Loading...' : `${filteredAndSorted.length} items`}
            </Text>
          </View>
        </View>

        {loading ? (
          <View style={styles.center}>
            <ActivityIndicator size="large" color={theme.colors.primary} />
          </View>
        ) : filteredAndSorted.length === 0 ? (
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
                setPriceRange('all');
                setMinRatingOnly(false);
                setOnSaleOnly(false);
              }}
            >
              Reset All Filters
            </Button>
          </View>
        ) : (
          <ScrollView
            showsVerticalScrollIndicator={false}
            contentContainerStyle={{ paddingHorizontal: 18, paddingBottom: 96 }}
          >
            <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 12 }}>
              {filteredAndSorted.map((product) => {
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
                          style={{ width: '100%', height: 135, backgroundColor: '#F1F5F9' }}
                        />
                        {product.discountPercentage > 0 && (
                          <Badge
                            style={[
                              styles.discountBadge,
                              { backgroundColor: theme.colors.secondary },
                            ]}
                          >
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
                            color={wishlisted ? theme.colors.secondary : '#64748B'}
                          />
                        </TouchableOpacity>
                      </View>
                      <View style={{ padding: 10 }}>
                        <Text variant="labelLarge" numberOfLines={2} style={{ minHeight: 36, fontWeight: '700' }}>
                          {product.title}
                        </Text>
                        <Text
                          variant="titleMedium"
                          style={{ color: theme.colors.primary, fontWeight: '900', marginTop: 4 }}
                        >
                          ${discounted.toFixed(2)}
                        </Text>
                      </View>
                    </TouchableOpacity>
                    <View style={{ paddingHorizontal: 10, paddingBottom: 10 }}>
                      <Button
                        mode="contained-tonal"
                        compact
                        icon="shopping-outline"
                        onPress={() => {
                          addToCart(product, 1);
                          setSnackbarMsg(`Added "${product.title}" to bag`);
                        }}
                      >
                        Add to Bag
                      </Button>
                    </View>
                  </Card>
                );
              })}
            </View>
          </ScrollView>
        )}
      </View>

      <Snackbar
        visible={!!snackbarMsg}
        onDismiss={() => setSnackbarMsg('')}
        duration={1800}
        wrapperStyle={{ bottom: 86, zIndex: 90 }}
      >
        {snackbarMsg}
      </Snackbar>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  inner: { flex: 1, maxWidth: 1280, width: '100%', alignSelf: 'center' },
  resultsHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 18,
    paddingTop: 10,
    paddingBottom: 8,
  },
  center: { flex: 1, justifyContent: 'center', alignItems: 'center', padding: 32 },
  discountBadge: {
    position: 'absolute',
    top: 8,
    left: 8,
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
