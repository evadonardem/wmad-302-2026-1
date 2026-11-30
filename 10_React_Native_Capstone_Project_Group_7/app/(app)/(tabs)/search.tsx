import React, { useState, useEffect, useMemo, useCallback } from 'react';
import {
  View,
  ScrollView,
  StyleSheet,
  useWindowDimensions,
  Platform,
} from 'react-native';
import {
  Searchbar,
  Text,
  Chip,
  Button,
  Card,
  IconButton,
  useTheme,
  ActivityIndicator,
  Divider,
  Snackbar,
  Surface,
} from 'react-native-paper';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { productApi } from '@/services/productApi';
import { useCart } from '@/context/CartContext';
import { useMarketplace } from '@/context/MarketplaceContext';
import { Product } from '@/types/product';
import { ProductQuickViewModal } from '@/components/ProductQuickViewModal';
import { ProductCompareModal } from '@/components/ProductCompareModal';

const TRENDING_TERMS = ['iPhone', 'Laptop', 'Skincare', 'Watch', 'Shoes', 'Fragrance'];

type SortOption = 'relevance' | 'price-asc' | 'price-desc' | 'rating-desc' | 'discount-desc';

const SORT_LABELS: { key: SortOption; label: string }[] = [
  { key: 'relevance', label: 'Relevance' },
  { key: 'price-asc', label: 'Price: Low to High' },
  { key: 'price-desc', label: 'Price: High to Low' },
  { key: 'rating-desc', label: 'Top Rated' },
  { key: 'discount-desc', label: 'Biggest Discount' },
];

export default function SearchScreen() {
  const theme = useTheme();
  const router = useRouter();
  const params = useLocalSearchParams<{ category?: string; q?: string }>();
  const mktSearch = useMarketplace() as any;
  const { isWishlisted, toggleWishlist } = mktSearch;
  const recentSearches: string[] = mktSearch.recentSearches ?? [];
  const addRecentSearch = mktSearch.addRecentSearch ?? (() => {});
  const clearRecentSearches = mktSearch.clearRecentSearches ?? (() => {});

  const { width } = useWindowDimensions();
  const isDesktop = Platform.OS === 'web' && width >= 900;

  const [query, setQuery] = useState(params.q || '');
  const [debouncedQuery, setDebouncedQuery] = useState(params.q || '');
  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<string[]>([]);
  const [selectedCategory, setSelectedCategory] = useState<string>(params.category || 'all');
  const [minRating, setMinRating] = useState<number>(0);
  const [maxPrice, setMaxPrice] = useState<number | null>(null);
  const [inStockOnly, setInStockOnly] = useState<boolean>(false);
  const [sortBy, setSortBy] = useState<SortOption>('relevance');
  const [showMobileFilters, setShowMobileFilters] = useState<boolean>(false);
  const [loading, setLoading] = useState<boolean>(true);
  const [snackbarMsg, setSnackbarMsg] = useState<string>('');

  // Quick View & Product Comparison states
  const [quickViewProduct, setQuickViewProduct] = useState<Product | null>(null);
  const [compareList, setCompareList] = useState<Product[]>([]);
  const [compareVisible, setCompareVisible] = useState<boolean>(false);

  useEffect(() => {
    if (params.category) setSelectedCategory(params.category);
    if (params.q) {
      setQuery(params.q);
      setDebouncedQuery(params.q);
    }
  }, [params.category, params.q]);

  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedQuery(query.trim());
    }, 350);
    return () => clearTimeout(timer);
  }, [query]);

  useEffect(() => {
    productApi
      .getCategories()
      .then((cats) => {
        const normalized = Array.isArray(cats) ? cats.map((c: any) => (typeof c === 'string' ? c : c.slug || c.name)) : [];
        setCategories(normalized);
      })
      .catch(() => {});
  }, []);

  const fetchProducts = useCallback(async () => {
    setLoading(true);
    try {
      let list: Product[] = [];
      if (debouncedQuery) {
        const res = await productApi.searchProducts(debouncedQuery, { limit: 50, skip: 0 });
        list = Array.isArray(res?.products) ? res.products : Array.isArray(res) ? res : [];
        addRecentSearch?.(debouncedQuery);
      } else if (selectedCategory && selectedCategory !== 'all') {
        const res = await productApi.getProductsByCategory(selectedCategory, { limit: 50, skip: 0 });
        list = Array.isArray(res?.products) ? res.products : Array.isArray(res) ? res : [];
      } else {
        const res = await productApi.getProducts({ limit: 40, skip: 0 });
        list = Array.isArray(res?.products) ? res.products : Array.isArray(res) ? res : [];
      }
      setProducts(list);
    } catch {
      setProducts([]);
    } finally {
      setLoading(false);
    }
  }, [debouncedQuery, selectedCategory, addRecentSearch]);

  useEffect(() => {
    fetchProducts();
  }, [fetchProducts]);

  const filteredProducts = useMemo(() => {
    let result = [...products];

    if (debouncedQuery && selectedCategory !== 'all') {
      result = result.filter(
        (p) => p.category.toLowerCase() === selectedCategory.toLowerCase()
      );
    }
    if (minRating > 0) {
      result = result.filter((p) => p.rating >= minRating);
    }
    if (maxPrice !== null) {
      result = result.filter((p) => p.price <= maxPrice);
    }
    if (inStockOnly) {
      result = result.filter((p) => p.stock > 0);
    }

    switch (sortBy) {
      case 'price-asc':
        result.sort((a, b) => a.price - b.price);
        break;
      case 'price-desc':
        result.sort((a, b) => b.price - a.price);
        break;
      case 'rating-desc':
        result.sort((a, b) => b.rating - a.rating);
        break;
      case 'discount-desc':
        result.sort((a, b) => (b.discountPercentage || 0) - (a.discountPercentage || 0));
        break;
      default:
        break;
    }

    return result;
  }, [products, debouncedQuery, selectedCategory, minRating, maxPrice, inStockOnly, sortBy]);

  const activeFilterCount =
    (selectedCategory !== 'all' ? 1 : 0) +
    (minRating > 0 ? 1 : 0) +
    (maxPrice !== null ? 1 : 0) +
    (inStockOnly ? 1 : 0) +
    (sortBy !== 'relevance' ? 1 : 0);

  const resetAllFilters = () => {
    setSelectedCategory('all');
    setMinRating(0);
    setMaxPrice(null);
    setInStockOnly(false);
    setSortBy('relevance');
  };

  const toggleCompare = (product: Product) => {
    setCompareList((prev) => {
      const exists = prev.some((p) => p.id === product.id);
      if (exists) return prev.filter((p) => p.id !== product.id);
      if (prev.length >= 3) {
        setSnackbarMsg('You can compare up to 3 products at a time.');
        return prev;
      }
      setSnackbarMsg(`Added "${product.title}" to Compare tray.`);
      return [...prev, product];
    });
  };

  const containerWidth = Math.min(width, 1320);
  const gridAvailableWidth = isDesktop ? containerWidth - 290 - 48 : containerWidth - 32;
  const numCols = isDesktop ? (gridAvailableWidth >= 820 ? 3 : 2) : width >= 600 ? 3 : 2;
  const cardWidth = Math.max(150, (gridAvailableWidth - (numCols - 1) * 12) / numCols);

  const FilterPanel = (
    <Surface
      elevation={1}
      style={[
        styles.filterSidebar,
        {
          backgroundColor: theme.colors.surface,
          borderColor: theme.colors.outlineVariant,
          width: isDesktop ? 275 : '100%',
        },
      ]}
    >
      <View style={styles.filterHeaderRow}>
        <Text variant="titleMedium" style={{ fontWeight: '700' }}>
          Filters & Sort
        </Text>
        {activeFilterCount > 0 && (
          <Button compact mode="text" onPress={resetAllFilters}>
            Reset ({activeFilterCount})
          </Button>
        )}
      </View>

      <Divider style={{ marginVertical: 10 }} />

      {/* Sort By */}
      <Text variant="labelLarge" style={styles.filterSectionLabel}>
        Sort By
      </Text>
      <View style={styles.chipWrap}>
        {SORT_LABELS.map((s) => (
          <Chip
            key={s.key}
            compact
            selected={sortBy === s.key}
            onPress={() => setSortBy(s.key)}
          >
            {s.label}
          </Chip>
        ))}
      </View>

      <Divider style={{ marginVertical: 12 }} />

      {/* Price Ceiling */}
      <Text variant="labelLarge" style={styles.filterSectionLabel}>
        Price Range
      </Text>
      <View style={styles.chipWrap}>
        {[
          { label: 'Any Price', val: null },
          { label: 'Under $50', val: 50 },
          { label: 'Under $150', val: 150 },
          { label: 'Under $500', val: 500 },
        ].map((p) => (
          <Chip
            key={p.label}
            compact
            selected={maxPrice === p.val}
            onPress={() => setMaxPrice(p.val)}
          >
            {p.label}
          </Chip>
        ))}
      </View>

      <Divider style={{ marginVertical: 12 }} />

      {/* Minimum Rating & Availability */}
      <Text variant="labelLarge" style={styles.filterSectionLabel}>
        Rating & Stock
      </Text>
      <View style={styles.chipWrap}>
        {[0, 4, 4.5].map((r) => (
          <Chip
            key={r}
            compact
            icon={r > 0 ? 'star' : undefined}
            selected={minRating === r}
            onPress={() => setMinRating(r)}
          >
            {r === 0 ? 'All Ratings' : `${r}+ Stars`}
          </Chip>
        ))}
        <Chip
          compact
          icon="check-circle-outline"
          selected={inStockOnly}
          onPress={() => setInStockOnly((v) => !v)}
        >
          In Stock Only
        </Chip>
      </View>

      <Divider style={{ marginVertical: 12 }} />

      {/* Categories */}
      <Text variant="labelLarge" style={styles.filterSectionLabel}>
        Category
      </Text>
      <ScrollView
        style={{ maxHeight: isDesktop ? 260 : 140 }}
        nestedScrollEnabled
        showsVerticalScrollIndicator
      >
        <View style={styles.chipWrap}>
          <Chip
            compact
            selected={selectedCategory === 'all'}
            onPress={() => setSelectedCategory('all')}
          >
            All Categories
          </Chip>
          {categories.map((cat) => (
            <Chip
              key={cat}
              compact
              selected={selectedCategory === cat}
              onPress={() => setSelectedCategory(cat)}
            >
              {cat.replace(/-/g, ' ')}
            </Chip>
          ))}
        </View>
      </ScrollView>
    </Surface>
  );

  return (
    <View style={[styles.root, { backgroundColor: theme.colors.background }]}>
      <ScrollView
        contentContainerStyle={[
          styles.pageContainer,
          { maxWidth: 1320, width: '100%', alignSelf: 'center' },
        ]}
      >
        {/* Top Search Header */}
        <View style={styles.searchHeader}>
          <View style={styles.searchBarRow}>
            <Searchbar
              placeholder="Search products, brands, or categories..."
              value={query}
              onChangeText={setQuery}
              style={[styles.searchbar, { backgroundColor: theme.colors.surface }]}
            />
            {!isDesktop && (
              <Button
                mode={showMobileFilters || activeFilterCount > 0 ? 'contained' : 'outlined'}
                icon="tune-variant"
                onPress={() => setShowMobileFilters((v) => !v)}
                style={{ justifyContent: 'center' }}
              >
                {activeFilterCount > 0 ? `Filters (${activeFilterCount})` : 'Filters'}
              </Button>
            )}
          </View>

          {/* Trending & Recent Search Pills */}
          <View style={styles.suggestionsRow}>
            <Text variant="labelMedium" style={{ color: theme.colors.onSurfaceVariant, fontWeight: '700' }}>
              Trending:
            </Text>
            {TRENDING_TERMS.map((term) => (
              <Chip
                key={term}
                compact
                mode="outlined"
                onPress={() => setQuery(term)}
              >
                {term}
              </Chip>
            ))}
            {recentSearches.length > 0 && (
              <>
                <Text
                  variant="labelMedium"
                  style={{ color: theme.colors.onSurfaceVariant, fontWeight: '700', marginLeft: 8 }}
                >
                  Recent:
                </Text>
                {recentSearches.slice(0, 4).map((rs: string) => (
                  <Chip
                    key={rs}
                    compact
                    icon="history"
                    onPress={() => setQuery(rs)}
                  >
                    {rs}
                  </Chip>
                ))}
                <Button compact mode="text" onPress={() => clearRecentSearches?.()}>
                  Clear
                </Button>
              </>
            )}
          </View>
        </View>

        {/* Mobile Collapsible Filter Panel */}
        {!isDesktop && showMobileFilters && (
          <View style={{ marginBottom: 14 }}>{FilterPanel}</View>
        )}

        {/* Main Content Area: Sidebar (Desktop) + Results Grid */}
        <View style={[styles.mainRow, { flexDirection: isDesktop ? 'row' : 'column' }]}>
          {isDesktop && FilterPanel}

          <View style={{ flex: 1 }}>
            {/* Results Summary & Active Filter Chips */}
            <View style={styles.resultsToolbar}>
              <Text variant="titleMedium" style={{ fontWeight: '700' }}>
                {loading
                  ? 'Searching catalog...'
                  : `${filteredProducts.length} Product${filteredProducts.length === 1 ? '' : 's'} Found`}
              </Text>
              {selectedCategory !== 'all' && (
                <Chip compact onClose={() => setSelectedCategory('all')}>
                  Category: {selectedCategory}
                </Chip>
              )}
              {maxPrice !== null && (
                <Chip compact onClose={() => setMaxPrice(null)}>
                  Under ${maxPrice}
                </Chip>
              )}
              {minRating > 0 && (
                <Chip compact onClose={() => setMinRating(0)}>
                  {minRating}+ Stars
                </Chip>
              )}
              {inStockOnly && (
                <Chip compact onClose={() => setInStockOnly(false)}>
                  In Stock
                </Chip>
              )}
            </View>

            {loading ? (
              <View style={styles.centerBox}>
                <ActivityIndicator size="large" />
                <Text style={{ marginTop: 10 }}>Loading curated products...</Text>
              </View>
            ) : filteredProducts.length === 0 ? (
              <Surface style={styles.emptyBox} elevation={1}>
                <Text variant="titleMedium" style={{ fontWeight: '700' }}>
                  No matching products found
                </Text>
                <Text
                  variant="bodyMedium"
                  style={{ color: theme.colors.onSurfaceVariant, textAlign: 'center', marginVertical: 6 }}
                >
                  Try adjusting your search keywords or clearing active filters.
                </Text>
                <Button mode="contained" onPress={resetAllFilters} style={{ marginTop: 6 }}>
                  Reset All Filters
                </Button>
              </Surface>
            ) : (
              <View style={styles.grid}>
                {filteredProducts.map((item) => {
                  const discounted = item.price * (1 - (item.discountPercentage || 0) / 100);
                  const compared = compareList.some((p) => p.id === item.id);
                  return (
                    <Card
                      key={item.id}
                      style={[styles.card, { width: cardWidth }]}
                      onPress={() => router.push(`/(app)/product/${item.id}`)}
                    >
                      <View>
                        <Card.Cover source={{ uri: item.thumbnail }} style={styles.cardCover} />
                        <View style={styles.cardTopActions}>
                          <IconButton
                            icon={isWishlisted(item.id) ? 'heart' : 'heart-outline'}
                            iconColor={isWishlisted(item.id) ? theme.colors.error : theme.colors.onSurface}
                            size={18}
                            style={[styles.floatingIcon, { backgroundColor: theme.colors.surface }]}
                            onPress={() => toggleWishlist(item.id)}
                          />
                          <IconButton
                            icon="eye-outline"
                            size={18}
                            style={[styles.floatingIcon, { backgroundColor: theme.colors.surface }]}
                            onPress={() => setQuickViewProduct(item)}
                          />
                          <IconButton
                            icon={compared ? 'scale-balance' : 'compare-horizontal'}
                            iconColor={compared ? theme.colors.primary : theme.colors.onSurface}
                            size={18}
                            style={[styles.floatingIcon, { backgroundColor: theme.colors.surface }]}
                            onPress={() => toggleCompare(item)}
                          />
                        </View>
                      </View>

                      <Card.Content style={styles.cardContent}>
                        <Text variant="labelSmall" style={{ color: theme.colors.primary, textTransform: 'uppercase' }}>
                          {item.category}
                        </Text>
                        <Text variant="titleSmall" numberOfLines={2} style={styles.cardTitle}>
                          {item.title}
                        </Text>
                        <View style={styles.priceRow}>
                          <Text variant="titleMedium" style={{ fontWeight: '800', color: theme.colors.primary }}>
                            ${discounted.toFixed(2)}
                          </Text>
                          <Text variant="labelSmall" style={{ color: theme.colors.onSurfaceVariant }}>
                            ★ {item.rating.toFixed(1)}
                          </Text>
                        </View>
                        <Button
                          mode="contained-tonal"
                          compact
                          icon="cart-plus"
                          style={{ marginTop: 8 }}
                          disabled={item.stock <= 0}
                          onPress={() => {
                            addToCart(item, 1);
                            setSnackbarMsg(`Added "${item.title}" to cart!`);
                          }}
                        >
                          {item.stock > 0 ? 'Add to Cart' : 'Out of Stock'}
                        </Button>
                      </Card.Content>
                    </Card>
                  );
                })}
              </View>
            )}
          </View>
        </View>
      </ScrollView>

      {/* Floating Product Compare Bar */}
      {compareList.length > 0 && (
        <Surface
          elevation={4}
          style={[styles.compareBar, { backgroundColor: theme.colors.inverseSurface }]}
        >
          <Text style={{ color: theme.colors.inverseOnSurface, fontWeight: '700' }}>
            {compareList.length} selected for comparison
          </Text>
          <View style={{ flexDirection: 'row', gap: 8 }}>
            <Button
              mode="text"
              textColor={theme.colors.inverseOnSurface}
              onPress={() => setCompareList([])}
            >
              Clear
            </Button>
            <Button mode="contained" onPress={() => setCompareVisible(true)}>
              Compare Now
            </Button>
          </View>
        </Surface>
      )}

      <ProductQuickViewModal
        product={quickViewProduct}
        visible={!!quickViewProduct}
        onDismiss={() => setQuickViewProduct(null)}
        onAddToCart={(p) => {
          addToCart(p, 1);
          setSnackbarMsg(`Added "${p.title}" to cart!`);
        }}
        onViewFullDetails={(id) => router.push(`/(app)/product/${id}`)}
      />

      <ProductCompareModal
        products={compareList}
        visible={compareVisible}
        onDismiss={() => setCompareVisible(false)}
        onRemoveProduct={(id) =>
          setCompareList((prev) => prev.filter((p) => p.id !== id))
        }
        onAddToCart={(p) => {
          addToCart(p, 1);
          setSnackbarMsg(`Added "${p.title}" to cart!`);
        }}
      />

      <Snackbar
        visible={!!snackbarMsg}
        onDismiss={() => setSnackbarMsg('')}
        duration={2200}
      >
        {snackbarMsg}
      </Snackbar>
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
  },
  pageContainer: {
    padding: 16,
    paddingBottom: 90,
  },
  searchHeader: {
    marginBottom: 14,
  },
  searchBarRow: {
    flexDirection: 'row',
    gap: 10,
    alignItems: 'center',
  },
  searchbar: {
    flex: 1,
    borderRadius: 14,
    elevation: 1,
  },
  suggestionsRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    gap: 6,
    marginTop: 10,
  },
  mainRow: {
    gap: 18,
    alignItems: 'flex-start',
  },
  filterSidebar: {
    padding: 14,
    borderRadius: 16,
    borderWidth: 1,
  },
  filterHeaderRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  filterSectionLabel: {
    fontWeight: '700',
    marginBottom: 6,
  },
  chipWrap: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
  },
  resultsToolbar: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    gap: 8,
    marginBottom: 12,
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
  },
  card: {
    borderRadius: 14,
    overflow: 'hidden',
  },
  cardCover: {
    height: 150,
  },
  cardTopActions: {
    position: 'absolute',
    top: 6,
    right: 6,
    gap: 2,
  },
  floatingIcon: {
    margin: 0,
    opacity: 0.92,
  },
  cardContent: {
    paddingTop: 10,
  },
  cardTitle: {
    fontWeight: '700',
    marginTop: 2,
    minHeight: 38,
  },
  priceRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 6,
  },
  centerBox: {
    paddingVertical: 60,
    alignItems: 'center',
  },
  emptyBox: {
    padding: 32,
    borderRadius: 16,
    alignItems: 'center',
  },
  compareBar: {
    position: 'absolute',
    bottom: 16,
    left: 16,
    right: 16,
    maxWidth: 620,
    alignSelf: 'center',
    borderRadius: 14,
    paddingHorizontal: 16,
    paddingVertical: 10,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
});
