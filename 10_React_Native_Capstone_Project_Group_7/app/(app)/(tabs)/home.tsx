/**
 * Home Screen - Marketplace Shop Tab
 * Features: Flash Deals banner, category quick-filter, paginated product grid, wishlist & cart actions
 */
import React, { useState, useEffect, useCallback } from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  Image,
  ActivityIndicator,
  RefreshControl,
} from 'react-native';
import { useWindowDimensions } from 'react-native';
import { useRouter } from 'expo-router';
import { Card, Chip, Button, Badge, Snackbar, useTheme } from 'react-native-paper';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { useAuth } from '@/context/AuthContext';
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
  const containerWidth = Math.min(width, 1320);
  const numCols = width >= 1100 ? 5 : width >= 768 ? 3 : 2;
  const CARD_WIDTH = (containerWidth - 32 - (numCols - 1) * 12) / numCols;
  const { user } = useAuth();
  const { addToCart, totals } = useCart();
  const { isWishlisted, toggleWishlist } = useMarketplace();

  const [products, setProducts] = useState<Product[]>([]);
  const [flashDeals, setFlashDeals] = useState<Product[]>([]);
  const [categories, setCategories] = useState<{ slug: string; name: string }[]>([]);
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [totalProducts, setTotalProducts] = useState<number>(0);
  const [loading, setLoading] = useState<boolean>(true);
  const [loadingMore, setLoadingMore] = useState<boolean>(false);
  const [refreshing, setRefreshing] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const [snackbarMsg, setSnackbarMsg] = useState<string>('');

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

      if (categorySlug === 'all') {
        const topDeals = [...productsRes.products]
          .sort((a, b) => b.discountPercentage - a.discountPercentage)
          .slice(0, 5);
        setFlashDeals(topDeals);
      }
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
    setSnackbarMsg(`Added "${product.title}" to cart`);
  };

  return (
    <View style={{ flex: 1, backgroundColor: theme.colors.background }}>
      {/* Top Store Header */}
      <View
        style={{
          backgroundColor: theme.colors.primary,
          paddingTop: 48,
          paddingBottom: 16,
          paddingHorizontal: 16,
        }}
      >
        <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
          <View>
            <Text style={{ color: '#FFFFFF', fontSize: 22, fontWeight: '700' }}>
              🛒 Marketplace
            </Text>
            <Text style={{ color: 'rgba(255,255,255,0.85)', fontSize: 13 }}>
              Welcome back, {user?.firstName || 'Shopper'}!
            </Text>
          </View>
          <TouchableOpacity
            onPress={() => router.push('/(app)/(tabs)/cart')}
            style={{
              flexDirection: 'row',
              alignItems: 'center',
              backgroundColor: 'rgba(255,255,255,0.18)',
              paddingHorizontal: 12,
              paddingVertical: 8,
              borderRadius: 20,
            }}
          >
            <MaterialCommunityIcons name="cart-outline" size={20} color="#FFFFFF" />
            <Text style={{ color: '#FFFFFF', fontWeight: '700', marginLeft: 6 }}>
              {totals.totalQuantity}
            </Text>
          </TouchableOpacity>
        </View>

        {/* Search Bar Trigger */}
        <TouchableOpacity
          onPress={() => router.push('/(app)/(tabs)/search')}
          style={{
            marginTop: 12,
            backgroundColor: '#FFFFFF',
            borderRadius: 10,
            paddingHorizontal: 14,
            paddingVertical: 11,
            flexDirection: 'row',
            alignItems: 'center',
          }}
        >
          <MaterialCommunityIcons name="magnify" size={20} color="#5F6368" />
          <Text style={{ color: '#5F6368', marginLeft: 8, fontSize: 14 }}>
            Search phones, laptops, skincare, deals...
          </Text>
        </TouchableOpacity>
      </View>

      <ScrollView
        showsVerticalScrollIndicator={false}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={handleRefresh} />}
        contentContainerStyle={{ paddingBottom: 24 }}
      >
        {/* Flash Deals Strip */}
        {flashDeals.length > 0 && selectedCategory === 'all' && (
          <View style={{ marginTop: 16, paddingHorizontal: 16 }}>
            <View
              style={{
                flexDirection: 'row',
                justifyContent: 'space-between',
                alignItems: 'center',
                marginBottom: 10,
              }}
            >
              <Text style={{ fontSize: 17, fontWeight: '700', color: theme.colors.onBackground }}>
                ⚡ Flash Deals
              </Text>
              <Text style={{ fontSize: 12, color: theme.colors.secondary, fontWeight: '700' }}>
                LIMITED TIME
              </Text>
            </View>
            <ScrollView horizontal showsHorizontalScrollIndicator={false}>
              {flashDeals.map((deal) => {
                const discountedPrice = deal.price * (1 - deal.discountPercentage / 100);
                return (
                  <TouchableOpacity
                    key={`deal-${deal.id}`}
                    onPress={() => router.push(`/(app)/product/${deal.id}`)}
                    style={{
                      width: 155,
                      marginRight: 12,
                      backgroundColor: theme.colors.surface,
                      borderRadius: 12,
                      padding: 10,
                      elevation: 2,
                    }}
                  >
                    <View style={{ position: 'relative' }}>
                      <Image
                        source={{ uri: deal.thumbnail }}
                        style={{ width: '100%', height: 100, borderRadius: 8 }}
                        resizeMode="cover"
                      />
                      <Badge
                        style={{
                          position: 'absolute',
                          top: 6,
                          left: 6,
                          backgroundColor: '#D93025',
                          color: '#FFFFFF',
                        }}
                      >
                        {`-${Math.round(deal.discountPercentage)}%`}
                      </Badge>
                    </View>
                    <Text
                      numberOfLines={1}
                      style={{
                        fontSize: 13,
                        fontWeight: '600',
                        marginTop: 8,
                        color: theme.colors.onSurface,
                      }}
                    >
                      {deal.title}
                    </Text>
                    <Text style={{ fontSize: 15, fontWeight: '700', color: theme.colors.primary }}>
                      ${discountedPrice.toFixed(2)}
                    </Text>
                    <Text
                      style={{
                        fontSize: 11,
                        color: theme.colors.onSurfaceVariant,
                        textDecorationLine: 'line-through',
                      }}
                    >
                      ${deal.price.toFixed(2)}
                    </Text>
                  </TouchableOpacity>
                );
              })}
            </ScrollView>
          </View>
        )}

        {/* Categories Horizontal Filter */}
        <View style={{ marginTop: 18 }}>
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={{ paddingHorizontal: 16 }}
          >
            <Chip
              selected={selectedCategory === 'all'}
              onPress={() => setSelectedCategory('all')}
              style={{ marginRight: 8 }}
            >
              All Products
            </Chip>
            {categories.map((cat) => (
              <Chip
                key={cat.slug}
                selected={selectedCategory === cat.slug}
                onPress={() => setSelectedCategory(cat.slug)}
                style={{ marginRight: 8 }}
              >
                {cat.name}
              </Chip>
            ))}
          </ScrollView>
        </View>

        {/* Product Grid */}
        <View style={{ paddingHorizontal: 16, marginTop: 16 }}>
          <View
            style={{
              flexDirection: 'row',
              justifyContent: 'space-between',
              alignItems: 'center',
              marginBottom: 12,
            }}
          >
            <Text style={{ fontSize: 17, fontWeight: '700', color: theme.colors.onBackground }}>
              {selectedCategory === 'all'
                ? 'Recommended For You'
                : selectedCategory.replace(/-/g, ' ').toUpperCase()}
            </Text>
            <Text style={{ fontSize: 12, color: theme.colors.onSurfaceVariant }}>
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
              <View
                style={{
                  flexDirection: 'row',
                  flexWrap: 'wrap',
                  justifyContent: 'space-between',
                }}
              >
                {products.map((product) => {
                  const wishlisted = isWishlisted(product.id);
                  const discounted = product.price * (1 - (product.discountPercentage || 0) / 100);
                  return (
                    <Card
                      key={product.id}
                      style={{
                        width: '48.5%',
                        marginBottom: 14,
                        backgroundColor: theme.colors.surface,
                        borderRadius: 12,
                        overflow: 'hidden',
                      }}
                      elevation={2}
                    >
                      <TouchableOpacity
                        onPress={() => router.push(`/(app)/product/${product.id}`)}
                        activeOpacity={0.85}
                      >
                        <View style={{ position: 'relative' }}>
                          <Image
                            source={{ uri: product.thumbnail }}
                            style={{ width: '100%', height: 135, backgroundColor: '#F1F3F4' }}
                            resizeMode="cover"
                          />
                          {product.discountPercentage > 0 && (
                            <Badge
                              style={{
                                position: 'absolute',
                                top: 8,
                                left: 8,
                                backgroundColor: '#D93025',
                                color: '#FFFFFF',
                              }}
                            >
                              {`-${Math.round(product.discountPercentage)}%`}
                            </Badge>
                          )}
                          <TouchableOpacity
                            onPress={() => toggleWishlist(product.id)}
                            style={{
                              position: 'absolute',
                              top: 6,
                              right: 6,
                              backgroundColor: 'rgba(255,255,255,0.9)',
                              borderRadius: 16,
                              padding: 5,
                            }}
                          >
                            <MaterialCommunityIcons
                              name={wishlisted ? 'heart' : 'heart-outline'}
                              size={18}
                              color={wishlisted ? '#D93025' : '#5F6368'}
                            />
                          </TouchableOpacity>
                        </View>

                        <View style={{ padding: 10 }}>
                          <Text
                            numberOfLines={2}
                            style={{
                              fontSize: 13,
                              fontWeight: '600',
                              color: theme.colors.onSurface,
                              minHeight: 34,
                            }}
                          >
                            {product.title}
                          </Text>

                          <View
                            style={{
                              flexDirection: 'row',
                              alignItems: 'center',
                              marginTop: 4,
                            }}
                          >
                            <MaterialCommunityIcons name="star" size={14} color="#F9AB00" />
                            <Text
                              style={{
                                fontSize: 12,
                                color: theme.colors.onSurfaceVariant,
                                marginLeft: 3,
                              }}
                            >
                              {product.rating.toFixed(1)} • {product.stock} left
                            </Text>
                          </View>

                          <View
                            style={{
                              flexDirection: 'row',
                              alignItems: 'baseline',
                              marginTop: 6,
                              gap: 6,
                            }}
                          >
                            <Text
                              style={{
                                fontSize: 16,
                                fontWeight: '700',
                                color: theme.colors.primary,
                              }}
                            >
                              ${discounted.toFixed(2)}
                            </Text>
                            {product.discountPercentage > 0 && (
                              <Text
                                style={{
                                  fontSize: 11,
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

                      <View style={{ paddingHorizontal: 10, paddingBottom: 10 }}>
                        <Button
                          mode="contained-tonal"
                          compact
                          icon="cart-plus"
                          onPress={() => handleQuickAdd(product)}
                        >
                          Add to Cart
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
                  style={{ marginTop: 8 }}
                >
                  Load More Products
                </Button>
              )}
            </>
          )}
        </View>
      </ScrollView>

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
