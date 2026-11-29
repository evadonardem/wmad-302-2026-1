/**
 * Search Screen - Marketplace
 * Debounced search, category/brand/price-range filters, sorting, and pagination
 */
import React, { useState, useEffect, useMemo, useCallback } from 'react';
import {
  View,
  Text,
  ScrollView,
  FlatList,
  TouchableOpacity,
  Image,
  ActivityIndicator,
} from 'react-native';
import { useWindowDimensions } from 'react-native';
import { useRouter, useLocalSearchParams } from 'expo-router';
import {
  Card,
  Chip,
  Button,
  TextInput as PaperTextInput,
  Snackbar,
  useTheme,
} from 'react-native-paper';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { productApi } from '@/services/productApi';
import { useCart } from '@/context/CartContext';
import { Product } from '@/types/product';

type SortOption = 'rating' | 'price-asc' | 'price-desc' | 'discount';
type PriceRangeOption = 'all' | 'under-50' | '50-200' | 'over-200';

export default function SearchScreen() {
  const router = useRouter();
  const theme = useTheme();
  const { width } = useWindowDimensions();
  const containerWidth = Math.min(width, 1320);
  const numCols = width >= 1100 ? 5 : width >= 768 ? 3 : 2;
  const CARD_WIDTH = (containerWidth - 32 - (numCols - 1) * 12) / numCols;
  const params = useLocalSearchParams<{ category?: string }>();
  const { addToCart } = useCart();

  const [query, setQuery] = useState<string>('');
  const [debouncedQuery, setDebouncedQuery] = useState<string>('');
  const [rawProducts, setRawProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<{ slug: string; name: string }[]>([]);
  const [selectedCategory, setSelectedCategory] = useState<string | null>(
    params.category || null
  );
  const [selectedBrand, setSelectedBrand] = useState<string | null>(null);
  const [priceRange, setPriceRange] = useState<PriceRangeOption>('all');
  const [sortBy, setSortBy] = useState<SortOption>('rating');
  const [loading, setLoading] = useState<boolean>(true);
  const [snackbarMsg, setSnackbarMsg] = useState<string>('');

  // Sync incoming category route param
  useEffect(() => {
    if (params.category) {
      setSelectedCategory(params.category);
    }
  }, [params.category]);

  // Debounce search input (400ms)
  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedQuery(query.trim());
    }, 400);
    return () => clearTimeout(timer);
  }, [query]);

  // Load category list once
  useEffect(() => {
    productApi
      .getCategories()
      .then((raw) => {
        const mapped = (raw as unknown[]).slice(0, 14).map((entry) => {
          if (typeof entry === 'string') {
            return {
              slug: entry,
              name: entry.replace(/-/g, ' ').replace(/\b\w/g, (l) => l.toUpperCase()),
            };
          }
          const obj = entry as { slug?: string; name?: string };
          const slug = obj.slug || obj.name || 'general';
          const name = obj.name || slug.replace(/-/g, ' ').replace(/\b\w/g, (l) => l.toUpperCase());
          return { slug, name };
        });
        setCategories(mapped);
      })
      .catch(() => {});
  }, []);

  const fetchProducts = useCallback(async () => {
    setLoading(true);
    try {
      if (debouncedQuery) {
        const res = await productApi.searchProducts(debouncedQuery, { limit: 50 });
        setRawProducts(res.products);
      } else if (selectedCategory) {
        const res = await productApi.getProductsByCategory(selectedCategory, { limit: 50 });
        setRawProducts(res.products);
      } else {
        const res = await productApi.getProducts({ limit: 40, skip: 0 });
        setRawProducts(res.products);
      }
    } catch {
      setRawProducts([]);
    } finally {
      setLoading(false);
    }
  }, [debouncedQuery, selectedCategory]);

  useEffect(() => {
    fetchProducts();
  }, [fetchProducts]);

  // Extract unique brands from current result set
  const availableBrands = useMemo(() => {
    const set = new Set<string>();
    rawProducts.forEach((p) => {
      if (p.brand) set.add(p.brand);
    });
    return Array.from(set).slice(0, 10);
  }, [rawProducts]);

  // Apply local filters (category when searching, brand, price range) & sort
  const filteredProducts = useMemo(() => {
    let list = [...rawProducts];

    if (selectedCategory && debouncedQuery) {
      list = list.filter((p) => p.category === selectedCategory);
    }
    if (selectedBrand) {
      list = list.filter((p) => p.brand === selectedBrand);
    }
    if (priceRange === 'under-50') {
      list = list.filter((p) => p.price < 50);
    } else if (priceRange === '50-200') {
      list = list.filter((p) => p.price >= 50 && p.price <= 200);
    } else if (priceRange === 'over-200') {
      list = list.filter((p) => p.price > 200);
    }

    switch (sortBy) {
      case 'price-asc':
        list.sort((a, b) => a.price - b.price);
        break;
      case 'price-desc':
        list.sort((a, b) => b.price - a.price);
        break;
      case 'discount':
        list.sort((a, b) => b.discountPercentage - a.discountPercentage);
        break;
      case 'rating':
      default:
        list.sort((a, b) => b.rating - a.rating);
        break;
    }

    return list;
  }, [rawProducts, selectedCategory, debouncedQuery, selectedBrand, priceRange, sortBy]);

  const clearAllFilters = () => {
    setQuery('');
    setDebouncedQuery('');
    setSelectedCategory(null);
    setSelectedBrand(null);
    setPriceRange('all');
    setSortBy('rating');
  };

  return (
    <View style={{ flex: 1, backgroundColor: theme.colors.background }}>
      {/* Header Search Input */}
      <View
        style={{
          backgroundColor: theme.colors.primary,
          paddingTop: 48,
          paddingBottom: 14,
          paddingHorizontal: 16,
        }}
      >
        <Text style={{ color: '#FFFFFF', fontSize: 20, fontWeight: '700', marginBottom: 10 }}>
          Search & Filter
        </Text>
        <PaperTextInput
          mode="outlined"
          placeholder="Search products, brands, keywords..."
          value={query}
          onChangeText={setQuery}
          style={{ backgroundColor: '#FFFFFF', height: 46 }}
          left={<PaperTextInput.Icon icon="magnify" />}
          right={
            query ? (
              <PaperTextInput.Icon icon="close" onPress={() => setQuery('')} />
            ) : undefined
          }
        />
      </View>

      {/* Filter & Sort Controls */}
      <View style={{ backgroundColor: theme.colors.surface, paddingVertical: 10 }}>
        {/* Category Chips */}
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={{ paddingHorizontal: 14, marginBottom: 8 }}
        >
          <Chip
            selected={selectedCategory === null}
            onPress={() => {
              setSelectedCategory(null);
              setSelectedBrand(null);
            }}
            style={{ marginRight: 6 }}
          >
            All Categories
          </Chip>
          {categories.map((cat) => (
            <Chip
              key={cat.slug}
              selected={selectedCategory === cat.slug}
              onPress={() => {
                setSelectedCategory(selectedCategory === cat.slug ? null : cat.slug);
                setSelectedBrand(null);
              }}
              style={{ marginRight: 6 }}
            >
              {cat.name}
            </Chip>
          ))}
        </ScrollView>

        {/* Price Range & Sort Row */}
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={{ paddingHorizontal: 14 }}
        >
          <Chip
            icon="sort"
            selected={sortBy === 'rating'}
            onPress={() => setSortBy('rating')}
            style={{ marginRight: 6 }}
          >
            Top Rated
          </Chip>
          <Chip
            selected={sortBy === 'price-asc'}
            onPress={() => setSortBy('price-asc')}
            style={{ marginRight: 6 }}
          >
            Price: Low-High
          </Chip>
          <Chip
            selected={sortBy === 'price-desc'}
            onPress={() => setSortBy('price-desc')}
            style={{ marginRight: 6 }}
          >
            Price: High-Low
          </Chip>
          <Chip
            selected={sortBy === 'discount'}
            onPress={() => setSortBy('discount')}
            style={{ marginRight: 6 }}
          >
            Biggest Discount
          </Chip>
          <Chip
            selected={priceRange === 'under-50'}
            onPress={() => setPriceRange(priceRange === 'under-50' ? 'all' : 'under-50')}
            style={{ marginRight: 6 }}
          >
            Under $50
          </Chip>
          <Chip
            selected={priceRange === '50-200'}
            onPress={() => setPriceRange(priceRange === '50-200' ? 'all' : '50-200')}
            style={{ marginRight: 6 }}
          >
            $50 - $200
          </Chip>
          <Chip
            selected={priceRange === 'over-200'}
            onPress={() => setPriceRange(priceRange === 'over-200' ? 'all' : 'over-200')}
            style={{ marginRight: 6 }}
          >
            $200+
          </Chip>
        </ScrollView>

        {/* Brand Chips (if available) */}
        {availableBrands.length > 0 && (
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={{ paddingHorizontal: 14, marginTop: 8 }}
          >
            {availableBrands.map((brand) => (
              <Chip
                key={brand}
                compact
                selected={selectedBrand === brand}
                onPress={() => setSelectedBrand(selectedBrand === brand ? null : brand)}
                style={{ marginRight: 6 }}
              >
                {brand}
              </Chip>
            ))}
          </ScrollView>
        )}
      </View>

      {/* Results Header */}
      <View
        style={{
          flexDirection: 'row',
          justifyContent: 'space-between',
          alignItems: 'center',
          paddingHorizontal: 16,
          paddingVertical: 10,
        }}
      >
        <Text style={{ fontSize: 13, fontWeight: '600', color: theme.colors.onSurfaceVariant }}>
          {filteredProducts.length} {filteredProducts.length === 1 ? 'result' : 'results'} found
        </Text>
        {(query || selectedCategory || selectedBrand || priceRange !== 'all') && (
          <TouchableOpacity onPress={clearAllFilters}>
            <Text style={{ fontSize: 13, fontWeight: '600', color: theme.colors.primary }}>
              Reset Filters
            </Text>
          </TouchableOpacity>
        )}
      </View>

      {/* Results List */}
      {loading ? (
        <ActivityIndicator size="large" color={theme.colors.primary} style={{ marginTop: 40 }} />
      ) : filteredProducts.length === 0 ? (
        <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center', padding: 24 }}>
          <MaterialCommunityIcons
            name="magnify-close"
            size={56}
            color={theme.colors.onSurfaceVariant}
          />
          <Text
            style={{
              fontSize: 17,
              fontWeight: '700',
              color: theme.colors.onSurface,
              marginTop: 12,
            }}
          >
            No matching products
          </Text>
          <Text
            style={{
              fontSize: 13,
              color: theme.colors.onSurfaceVariant,
              textAlign: 'center',
              marginTop: 4,
              marginBottom: 16,
            }}
          >
            Try adjusting your search keywords, category, or price range.
          </Text>
          <Button mode="contained" onPress={clearAllFilters}>
            Clear All Filters
          </Button>
        </View>
      ) : (
        <FlatList
          data={filteredProducts}
          keyExtractor={(item) => String(item.id)}
          contentContainerStyle={{ paddingHorizontal: 16, paddingBottom: 24 }}
          renderItem={({ item }) => {
            const discounted = item.price * (1 - (item.discountPercentage || 0) / 100);
            return (
              <Card
                style={{
                  marginBottom: 12,
                  backgroundColor: theme.colors.surface,
                  borderRadius: 12,
                }}
                elevation={2}
              >
                <TouchableOpacity
                  onPress={() => router.push(`/(app)/product/${item.id}`)}
                  style={{ flexDirection: 'row', padding: 12, alignItems: 'center' }}
                >
                  <Image
                    source={{ uri: item.thumbnail }}
                    style={{ width: 84, height: 84, borderRadius: 10, backgroundColor: '#F1F3F4' }}
                    resizeMode="cover"
                  />
                  <View style={{ flex: 1, marginLeft: 12 }}>
                    <Text
                      numberOfLines={1}
                      style={{ fontSize: 15, fontWeight: '700', color: theme.colors.onSurface }}
                    >
                      {item.title}
                    </Text>
                    <Text
                      style={{
                        fontSize: 12,
                        color: theme.colors.onSurfaceVariant,
                        marginTop: 2,
                      }}
                    >
                      {item.brand ? `${item.brand} • ` : ''}
                      {item.category}
                    </Text>
                    <View style={{ flexDirection: 'row', alignItems: 'center', marginTop: 4 }}>
                      <MaterialCommunityIcons name="star" size={14} color="#F9AB00" />
                      <Text
                        style={{
                          fontSize: 12,
                          color: theme.colors.onSurfaceVariant,
                          marginLeft: 4,
                        }}
                      >
                        {item.rating.toFixed(1)} ({item.stock} in stock)
                      </Text>
                    </View>
                    <View
                      style={{
                        flexDirection: 'row',
                        justifyContent: 'space-between',
                        alignItems: 'center',
                        marginTop: 8,
                      }}
                    >
                      <Text
                        style={{ fontSize: 16, fontWeight: '700', color: theme.colors.primary }}
                      >
                        ${discounted.toFixed(2)}
                      </Text>
                      <Button
                        mode="contained-tonal"
                        compact
                        icon="cart-plus"
                        onPress={() => {
                          addToCart(item, 1);
                          setSnackbarMsg(`Added "${item.title}" to cart`);
                        }}
                      >
                        Add
                      </Button>
                    </View>
                  </View>
                </TouchableOpacity>
              </Card>
            );
          }}
        />
      )}

      <Snackbar
        visible={!!snackbarMsg}
        onDismiss={() => setSnackbarMsg('')}
        duration={2000}
        action={{ label: 'Cart', onPress: () => router.push('/(app)/(tabs)/cart') }}
      >
        {snackbarMsg}
      </Snackbar>
    </View>
  );
}
