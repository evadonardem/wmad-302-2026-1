import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { View, Text, ScrollView, TouchableOpacity, ActivityIndicator, Image } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { Card, Title, Button, TextInput as PaperTextInput } from 'react-native-paper';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { productApi } from '@/services/productApi';
import { Product } from '@/types/product';
import { useDebounce } from '@/hooks';
import { styles } from './searchStyles';

const PAGE_SIZE = 20;

export default function SearchScreen() {
  const router = useRouter();
  const params = useLocalSearchParams<{ category?: string }>();
  const [query, setQuery] = useState('');
  const debouncedQuery = useDebounce(query.trim(), 350);
  const [results, setResults] = useState<Product[]>([]);
  const [brands, setBrands] = useState<string[]>([]);
  const [categories, setCategories] = useState<string[]>([]);
  const [total, setTotal] = useState(0);
  const [skip, setSkip] = useState(0);
  const [hasMore, setHasMore] = useState(false);
  const [loading, setLoading] = useState(false);
  const [loadingMore, setLoadingMore] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [selectedCategory, setSelectedCategory] = useState<string | null>(
    typeof params.category === 'string' ? params.category : null
  );
  const [selectedBrand, setSelectedBrand] = useState<string | null>(null);
  const [minPrice, setMinPrice] = useState('');
  const [maxPrice, setMaxPrice] = useState('');
  const [sortBy, setSortBy] = useState<'price' | 'rating' | 'discount' | 'newest'>('rating');
  const requestId = useRef(0);
  const loadingMoreRef = useRef(false);

  useEffect(() => {
    productApi.getCategories().then(setCategories).catch((loadError: unknown) => {
      setError(loadError instanceof Error ? loadError.message : 'Failed to load categories');
    });
  }, []);

  const loadPage = useCallback(async (nextSkip: number, append: boolean) => {
    const request = ++requestId.current;
    if (append) {
      loadingMoreRef.current = true;
      setLoadingMore(true);
    }
    else {
      loadingMoreRef.current = false;
      setLoadingMore(false);
      setLoading(true);
      setError(null);
    }

    try {
      const response = debouncedQuery
        ? await productApi.searchProducts(debouncedQuery, { limit: PAGE_SIZE, skip: nextSkip })
        : selectedCategory
          ? await productApi.getProductsByCategory(selectedCategory, { limit: PAGE_SIZE, skip: nextSkip })
          : await productApi.getProducts({ limit: PAGE_SIZE, skip: nextSkip });

      if (request !== requestId.current) return;
      setResults((current) => append ? [...current, ...response.products] : response.products);
      setTotal(response.total);
      setSkip(nextSkip);
      setHasMore(nextSkip + response.products.length < response.total);
      setBrands((current) => Array.from(new Set([
        ...(append ? current : []),
        ...response.products.map((product) => product.brand).filter((brand): brand is string => !!brand),
      ])).sort());
    } catch (loadError: unknown) {
      if (request === requestId.current) {
        setError(loadError instanceof Error ? loadError.message : 'Failed to search products');
      }
    } finally {
      if (request === requestId.current) {
        setLoading(false);
        setLoadingMore(false);
        loadingMoreRef.current = false;
      }
    }
  }, [debouncedQuery, selectedCategory]);

  useEffect(() => {
    setSelectedBrand(null);
    setSkip(0);
    loadPage(0, false);
  }, [loadPage]);

  const filteredResults = useMemo(() => {
    const minimum = minPrice.trim() ? Number(minPrice) : 0;
    const maximum = maxPrice.trim() ? Number(maxPrice) : Number.POSITIVE_INFINITY;
    return results
      .filter((product) => !selectedCategory || product.category === selectedCategory)
      .filter((product) => !selectedBrand || product.brand === selectedBrand)
      .filter((product) => product.price >= minimum && product.price <= maximum)
      .sort((a, b) => {
        if (sortBy === 'price') return a.price - b.price;
        if (sortBy === 'discount') return b.discountPercentage - a.discountPercentage;
        if (sortBy === 'newest') return Date.parse(b.meta.createdAt) - Date.parse(a.meta.createdAt);
        return b.rating - a.rating;
      });
  }, [results, selectedCategory, selectedBrand, minPrice, maxPrice, sortBy]);

  const renderResult = (item: Product) => {
    const discountedPrice = item.price * (1 - item.discountPercentage / 100);
    return (
      <TouchableOpacity
        key={item.id}
        style={styles.resultCard}
        onPress={() => router.push(`/(app)/product/${item.id}`)}
      >
        <Card style={styles.card} elevation={1}>
          <View style={styles.resultContent}>
            <Image source={{ uri: item.thumbnail }} style={styles.resultImage} resizeMode="contain" />
            <View style={styles.resultInfo}>
              <Text style={styles.resultCategory}>{item.category}</Text>
              <Title style={styles.resultTitle} numberOfLines={2}>{item.title}</Title>
              <View style={styles.resultPrice}>
                <Text style={styles.currentPrice}>${discountedPrice.toFixed(2)}</Text>
                {item.discountPercentage > 0 && (
                  <Text style={styles.originalPrice}>${item.price.toFixed(2)}</Text>
                )}
              </View>
              <Text style={styles.resultDetails}>
                ⭐ {item.rating} · {item.stock > 0 ? 'In Stock' : 'Out of Stock'}
              </Text>
            </View>
          </View>
        </Card>
      </TouchableOpacity>
    );
  };

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={styles.content}
      keyboardShouldPersistTaps="handled"
      scrollEventThrottle={400}
      onScroll={(event) => {
        const { contentOffset, contentSize, layoutMeasurement } = event.nativeEvent;
        const nearEnd = layoutMeasurement.height + contentOffset.y >= contentSize.height - 400;
        if (nearEnd && hasMore && !loading && !loadingMoreRef.current) {
          void loadPage(skip + PAGE_SIZE, true);
        }
      }}
    >
      <View style={styles.pageHeading}>
        <Text style={styles.eyebrow}>THE GOOD-FIND FINDER</Text>
        <Title style={styles.pageTitle}>Find your next favorite.</Title>
        <Text style={styles.pageSubtitle}>A few thoughtful filters. A lot of lovely options.</Text>
      </View>
      <View style={styles.searchBarContainer}>
        <PaperTextInput
          style={styles.searchInput}
          placeholder="Search products..."
          value={query}
          onChangeText={setQuery}
          returnKeyType="search"
          onSubmitEditing={() => loadPage(0, false)}
          left={<MaterialCommunityIcons name="magnify" size={24} color="#214C3D" style={{ marginLeft: 12 }} />}
          right={query ? (
            <TouchableOpacity onPress={() => setQuery('')} style={styles.clearButton}>
              <MaterialCommunityIcons name="close" size={24} color="#717970" style={{ marginRight: 12 }} />
            </TouchableOpacity>
          ) : undefined}
        />
      </View>

      <View style={styles.filterSection}>
        <Title style={styles.filterTitle}>Categories</Title>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.filterList}>
          {[{ name: 'All', value: null }, ...categories.map((category) => ({ name: category, value: category }))]
            .map(({ name, value }) => (
              <TouchableOpacity
                key={name}
                style={[styles.filterChip, selectedCategory === value && styles.filterChipSelected]}
                onPress={() => setSelectedCategory(value)}
              >
                <Text style={[styles.filterChipText, selectedCategory === value && styles.filterChipTextSelected]}>
                  {name.charAt(0).toUpperCase() + name.slice(1).replace('-', ' ')}
                </Text>
              </TouchableOpacity>
            ))}
        </ScrollView>
      </View>

      {brands.length > 0 && (
        <View style={styles.filterSection}>
          <Title style={styles.filterTitle}>Brands</Title>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.filterList}>
            {[{ name: 'All', value: null }, ...brands.map((brand) => ({ name: brand, value: brand }))]
              .map(({ name, value }) => (
                <TouchableOpacity
                  key={name}
                  style={[styles.filterChip, selectedBrand === value && styles.filterChipSelected]}
                  onPress={() => setSelectedBrand(value)}
                >
                  <Text style={[styles.filterChipText, selectedBrand === value && styles.filterChipTextSelected]}>
                    {name}
                  </Text>
                </TouchableOpacity>
              ))}
          </ScrollView>
        </View>
      )}

      <View style={styles.filterSection}>
        <Title style={styles.filterTitle}>Price Range</Title>
        <View style={styles.priceRange}>
          <PaperTextInput
            mode="outlined"
            label="Min"
            value={minPrice}
            onChangeText={setMinPrice}
            keyboardType="decimal-pad"
            style={styles.priceInput}
          />
          <PaperTextInput
            mode="outlined"
            label="Max"
            value={maxPrice}
            onChangeText={setMaxPrice}
            keyboardType="decimal-pad"
            style={styles.priceInput}
          />
        </View>
      </View>

      <View style={styles.sortSection}>
        <Title style={styles.filterTitle}>Sort By</Title>
        <View style={styles.sortOptions}>
          {(['price', 'rating', 'discount', 'newest'] as const).map((option) => (
            <TouchableOpacity
              key={option}
              style={[styles.sortChip, sortBy === option && styles.sortChipSelected]}
              onPress={() => setSortBy(option)}
            >
              <Text style={[styles.sortChipText, sortBy === option && styles.sortChipTextSelected]}>
                {option.charAt(0).toUpperCase() + option.slice(1)}
              </Text>
            </TouchableOpacity>
          ))}
        </View>
      </View>

      <View style={styles.resultsSection}>
        <Title style={styles.resultsTitle}>
          Results {query ? `for "${query}"` : ''} ({filteredResults.length}{hasMore ? '+' : ''} of {total})
        </Title>
        {loading ? (
          <View style={styles.loadingCenter}><ActivityIndicator size="large" color="#214C3D" /></View>
        ) : error ? (
          <View style={styles.emptyState}>
            <Text style={styles.emptyText}>{error}</Text>
            <Button mode="contained" onPress={() => loadPage(0, false)}>Retry</Button>
          </View>
        ) : filteredResults.length === 0 ? (
          <View style={styles.emptyState}>
            <MaterialCommunityIcons name="magnify" size={64} color="#C9CBBF" />
            <Text style={styles.emptyText}>No products found</Text>
            <Text style={styles.emptySubtext}>Try adjusting your search or filters</Text>
            {hasMore && (
              <Button
                mode="outlined"
                loading={loadingMore}
                disabled={loadingMore}
                onPress={() => loadPage(skip + PAGE_SIZE, true)}
              >
                Load more
              </Button>
            )}
          </View>
        ) : (
          <>
            {filteredResults.map(renderResult)}
            {hasMore && (
              <Button
                mode="outlined"
                loading={loadingMore}
                disabled={loadingMore}
                onPress={() => loadPage(skip + PAGE_SIZE, true)}
              >
                Load more
              </Button>
            )}
          </>
        )}
      </View>
    </ScrollView>
  );
}
