import React, { useState, useEffect, useCallback } from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  Image,
  ActivityIndicator,
  RefreshControl,
  useWindowDimensions,
} from 'react-native';
import { useRouter } from 'expo-router';
import { Card, Chip, Button, Badge, Snackbar, Surface, useTheme, Icon } from 'react-native-paper';
import { useCart } from '@/context/CartContext';
import { useMarketplace } from '@/context/MarketplaceContext';
import { ProductQuickViewModal } from '@/components/ProductQuickViewModal';
import { FlashSaleHero } from '@/components/FlashSaleHero';
import { productApi } from '@/services/productApi';
import { Product } from '@/types/product';

const PAGE_SIZE = 12;

export default function HomeScreen() {
  const router = useRouter();
  const theme = useTheme();
  const { width } = useWindowDimensions();
  const containerWidth = Math.min(width, 1280);
  const numCols = width >= 1100 ? 4 : width >= 768 ? 3 : 2;
  const gapSize = 14;
  const CARD_WIDTH = (containerWidth - 36 - (numCols - 1) * gapSize) / numCols;

  const { addToCart } = useCart();
  const { isWishlisted, toggleWishlist } = useMarketplace();

  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<{ slug: string; name: string }[]>([]);
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [totalProducts, setTotalProducts] = useState<number>(0);
  const [loading, setLoading] = useState<boolean>(true);
  const [loadingMore, setLoadingMore] = useState<boolean>(false);
  const [refreshing, setRefreshing] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const [snackbarMsg, setSnackbarMsg] = useState<string>('');
  const [quickViewProduct, setQuickViewProduct] = useState<Product | null>(null);
  const [checkedIn, setCheckedIn] = useState<boolean>(false);

  const normalizeCategories = (raw: unknown[]): { slug: string; name: string }[] => {
    return raw.slice(0, 10).map((item) => {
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
  };

  const fetchInitialData = useCallback(async (categorySlug: string = 'all') => {
    try {
      setError(null);
      const [productsRes, catsRes] = await Promise.all([
        categorySlug === 'all'
          ? productApi.getProducts({ limit: PAGE_SIZE, skip: 0 })
          : productApi.getProductsByCategory(categorySlug, { limit: PAGE_SIZE, skip: 0 }),
        productApi.getCategories(),
      ]);

      setProducts(productsRes.products);
      setTotalProducts(productsRes.total);
      setCategories(normalizeCategories(catsRes as unknown[]));
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to load products');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    setLoading(true);
    fetchInitialData(selectedCategory);
  }, [selectedCategory, fetchInitialData]);

  const handleRefresh = () => {
    setRefreshing(true);
    fetchInitialData(selectedCategory);
  };

  const handleLoadMore = async () => {
    if (loadingMore || products.length >= totalProducts) return;
    setLoadingMore(true);
    try {
      const res =
        selectedCategory === 'all'
          ? await productApi.getProducts({ limit: PAGE_SIZE, skip: products.length })
          : await productApi.getProductsByCategory(selectedCategory, {
              limit: PAGE_SIZE,
              skip: products.length,
            });
      setProducts((prev) => [...prev, ...res.products]);
      setTotalProducts(res.total);
    } catch {
      setSnackbarMsg('Could not load more products');
    } finally {
      setLoadingMore(false);
    }
  };

  const handleQuickAdd = (product: Product) => {
    addToCart(product, 1);
    setSnackbarMsg(`Added "${product.title}" to your bag`);
  };

  return (
    <View style={{ flex: 1, backgroundColor: theme.colors.background }}>
      <ScrollView
        showsVerticalScrollIndicator={false}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={handleRefresh} />}
        contentContainerStyle={{
          paddingBottom: 96,
          maxWidth: 1280,
          width: '100%',
          alignSelf: 'center',
          gap: 18,
        }}
      >
        {/* Spacious Search Trigger Bar */}
        <View style={{ paddingHorizontal: 18, paddingTop: 16 }}>
          <TouchableOpacity
            onPress={() => router.push('/(app)/(tabs)/search')}
            style={{
              backgroundColor: theme.colors.surface,
              borderRadius: 16,
              borderWidth: 1,
              borderColor: theme.colors.outlineVariant,
              paddingHorizontal: 16,
              paddingVertical: 13,
              flexDirection: 'row',
              alignItems: 'center',
              justifyContent: 'space-between',
            }}
          >
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
              <Icon source="magnify" size={21} color={theme.colors.primary} />
              <Text style={{ color: theme.colors.onSurfaceVariant, fontSize: 14 }}>
                Search phones, beauty, home deals...
              </Text>
            </View>
            <View
              style={{
                backgroundColor: theme.colors.primaryContainer,
                paddingHorizontal: 10,
                paddingVertical: 4,
                borderRadius: 10,
              }}
            >
              <Text style={{ color: theme.colors.primary, fontWeight: '800', fontSize: 12 }}>
                Filter
              </Text>
            </View>
          </TouchableOpacity>
        </View>

        {/* Daily Check-In Streak & Instant Reward Card */}
        <View style={{ paddingHorizontal: 18 }}>
          <Surface
            elevation={1}
            style={{
              backgroundColor: theme.colors.surface,
              borderRadius: 18,
              padding: 16,
              borderWidth: 1,
              borderColor: theme.colors.outlineVariant,
              flexDirection: 'row',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: 12,
            }}
          >
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12, flex: 1 }}>
              <View
                style={{
                  width: 44,
                  height: 44,
                  borderRadius: 14,
                  backgroundColor: theme.colors.secondaryContainer,
                  alignItems: 'center',
                  justifyContent: 'center',
                }}
              >
                <Icon source="gift-outline" size={24} color={theme.colors.secondary} />
              </View>
              <View style={{ flex: 1 }}>
                <Text style={{ fontSize: 15, fontWeight: '800', color: theme.colors.onSurface }}>
                  {checkedIn ? '✨ +50 Shopper Points Claimed!' : 'Daily Shopper Bonus'}
                </Text>
                <Text style={{ fontSize: 12, color: theme.colors.onSurfaceVariant, marginTop: 2 }}>
                  {checkedIn
                    ? 'Use code WELCOME10 at checkout for 10% OFF'
                    : 'Tap Check-In to unlock today’s VIP discount code'}
                </Text>
              </View>
            </View>
            <Button
              mode={checkedIn ? 'outlined' : 'contained'}
              compact
              onPress={() => {
                setCheckedIn(true);
                setSnackbarMsg('Claimed! Use promo code WELCOME10 at checkout.');
              }}
            >
              {checkedIn ? 'Claimed' : 'Check In'}
            </Button>
          </Surface>
        </View>

        {/* Hero & Interactive Vouchers */}
        <FlashSaleHero onClaimVoucher={(msg) => setSnackbarMsg(msg)} />

        {/* Spacious Category Filter Pills */}
        <View>
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={{ paddingHorizontal: 18, gap: 10 }}
          >
            <Chip
              selected={selectedCategory === 'all'}
              onPress={() => setSelectedCategory('all')}
            >
              All Products
            </Chip>
            {categories.map((cat) => (
              <Chip
                key={cat.slug}
                selected={selectedCategory === cat.slug}
                onPress={() => setSelectedCategory(cat.slug)}
              >
                {cat.name}
              </Chip>
            ))}
          </ScrollView>
        </View>

        {/* Product Grid with Generous Breathing Room */}
        <View style={{ paddingHorizontal: 18 }}>
          <View
            style={{
              flexDirection: 'row',
              justifyContent: 'space-between',
              alignItems: 'center',
              marginBottom: 14,
            }}
          >
            <Text style={{ fontSize: 18, fontWeight: '800', color: theme.colors.onBackground }}>
              {selectedCategory === 'all'
                ? 'Trending For You'
                : selectedCategory.replace(/-/g, ' ').toUpperCase()}
            </Text>
            <Text style={{ fontSize: 13, color: theme.colors.onSurfaceVariant }}>
              {products.length} of {totalProducts}
            </Text>
          </View>

          {loading ? (
            <ActivityIndicator size="large" color={theme.colors.primary} style={{ marginTop: 32 }} />
          ) : error ? (
            <Card style={{ padding: 20, alignItems: 'center' }}>
              <Text style={{ color: theme.colors.error, marginBottom: 12 }}>{error}</Text>
              <Button mode="contained" onPress={() => fetchInitialData(selectedCategory)}>
                Retry
              </Button>
            </Card>
          ) : (
            <>
              <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: gapSize }}>
                {products.map((product) => {
                  const wishlisted = isWishlisted(product.id);
                  const discounted = product.price * (1 - (product.discountPercentage || 0) / 100);
                  const boughtToday = 12 + (product.id % 29);

                  return (
                    <Card
                      key={product.id}
                      style={{
                        width: CARD_WIDTH,
                        backgroundColor: theme.colors.surface,
                        borderRadius: 18,
                        overflow: 'hidden',
                      }}
                      elevation={1}
                    >
                      <TouchableOpacity
                        onPress={() => router.push(`/(app)/product/${product.id}`)}
                        activeOpacity={0.85}
                      >
                        <View style={{ position: 'relative' }}>
                          <Image
                            source={{ uri: product.thumbnail }}
                            style={{ width: '100%', height: 145, backgroundColor: '#F1F5F9' }}
                            resizeMode="cover"
                          />
                          {product.discountPercentage > 0 && (
                            <Badge
                              style={{
                                position: 'absolute',
                                top: 10,
                                left: 10,
                                backgroundColor: theme.colors.secondary,
                                color: '#FFFFFF',
                                fontWeight: '800',
                              }}
                            >
                              {`-${Math.round(product.discountPercentage)}%`}
                            </Badge>
                          )}
                          <View style={{ position: 'absolute', top: 8, right: 8, gap: 6 }}>
                            <TouchableOpacity
                              onPress={() => toggleWishlist(product.id)}
                              style={{
                                backgroundColor: 'rgba(255,255,255,0.95)',
                                borderRadius: 18,
                                padding: 6,
                              }}
                            >
                              <Icon
                                source={wishlisted ? 'heart' : 'heart-outline'}
                                size={18}
                                color={wishlisted ? theme.colors.secondary : '#64748B'}
                              />
                            </TouchableOpacity>
                            <TouchableOpacity
                              onPress={() => setQuickViewProduct(product)}
                              style={{
                                backgroundColor: 'rgba(255,255,255,0.95)',
                                borderRadius: 18,
                                padding: 6,
                              }}
                            >
                              <Icon source="eye-outline" size={18} color={theme.colors.primary} />
                            </TouchableOpacity>
                          </View>
                        </View>

                        <View style={{ padding: 12 }}>
                          <Text
                            numberOfLines={2}
                            style={{
                              fontSize: 14,
                              fontWeight: '700',
                              color: theme.colors.onSurface,
                              minHeight: 38,
                            }}
                          >
                            {product.title}
                          </Text>

                          <View style={{ flexDirection: 'row', alignItems: 'center', marginTop: 6, gap: 4 }}>
                            <Icon source="star" size={15} color="#EAB308" />
                            <Text style={{ fontSize: 12, color: theme.colors.onSurfaceVariant }}>
                              {product.rating.toFixed(1)} • {boughtToday} sold today
                            </Text>
                          </View>

                          <View
                            style={{
                              flexDirection: 'row',
                              alignItems: 'baseline',
                              marginTop: 8,
                              gap: 6,
                            }}
                          >
                            <Text style={{ fontSize: 17, fontWeight: '900', color: theme.colors.primary }}>
                              ${discounted.toFixed(2)}
                            </Text>
                            {product.discountPercentage > 0 && (
                              <Text
                                style={{
                                  fontSize: 12,
                                  color: theme.colors.onSurfaceVariant,
                                  textDecorationLine: 'line-through',
                                }}
                              >
                                ${product.price.toFixed(2)}
                              </Text>
                            )}
                          </View>
                        </View>
                      </TouchableOpacity>

                      <View style={{ paddingHorizontal: 12, paddingBottom: 14, gap: 8 }}>
                        <Button
                          mode="contained"
                          compact
                          icon="shopping-outline"
                          onPress={() => handleQuickAdd(product)}
                        >
                          Add to Bag
                        </Button>
                        <Button
                          mode="outlined"
                          compact
                          onPress={() => {
                            handleQuickAdd(product);
                            router.push('/(app)/(tabs)/cart');
                          }}
                        >
                          Buy Now
                        </Button>
                      </View>
                    </Card>
                  );
                })}
              </View>

              {products.length < totalProducts && (
                <Button
                  mode="outlined"
                  onPress={handleLoadMore}
                  loading={loadingMore}
                  disabled={loadingMore}
                  style={{ marginTop: 16 }}
                >
                  Load More Products
                </Button>
              )}
            </>
          )}
        </View>
      </ScrollView>

      <ProductQuickViewModal
        product={quickViewProduct}
        visible={!!quickViewProduct}
        onDismiss={() => setQuickViewProduct(null)}
        onAddToCart={(p) => handleQuickAdd(p)}
        onViewFullDetails={(id) => router.push(`/(app)/product/${id}`)}
      />

      <Snackbar
        visible={!!snackbarMsg}
        onDismiss={() => setSnackbarMsg('')}
        duration={2200}
        wrapperStyle={{ bottom: 86, zIndex: 90 }}
        action={{ label: 'View Bag', onPress: () => router.push('/(app)/(tabs)/cart') }}
      >
        {snackbarMsg}
      </Snackbar>
    </View>
  );
}
