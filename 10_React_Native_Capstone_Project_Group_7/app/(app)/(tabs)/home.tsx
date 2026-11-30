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
import { Card, Chip, Button, Badge, Snackbar, useTheme } from 'react-native-paper';
import { MaterialCommunityIcons } from '@expo/vector-icons';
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

  const { addToCart } = useCart();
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
  const [quickViewProduct, setQuickViewProduct] = useState<Product | null>(null);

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
          .slice(0, 6);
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
      <ScrollView
        showsVerticalScrollIndicator={false}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={handleRefresh} />}
        contentContainerStyle={{
          paddingBottom: 32,
          maxWidth: 1320,
          width: '100%',
          alignSelf: 'center',
        }}
      >
        {/* Instant Search Trigger Bar */}
        <View style={{ paddingHorizontal: 16, paddingTop: 10 }}>
          <TouchableOpacity
            onPress={() => router.push('/(app)/(tabs)/search')}
            style={{
              backgroundColor: theme.colors.surface,
              borderRadius: 14,
              borderWidth: 1,
              borderColor: theme.colors.outlineVariant,
              paddingHorizontal: 14,
              paddingVertical: 11,
              flexDirection: 'row',
              alignItems: 'center',
              justifyContent: 'space-between',
            }}
          >
            <View style={{ flexDirection: 'row', alignItems: 'center' }}>
              <MaterialCommunityIcons name="magnify" size={20} color="#EE4D2D" />
              <Text style={{ color: theme.colors.onSurfaceVariant, marginLeft: 8, fontSize: 13 }}>
                Search phones, laptops, skincare, bundles...
              </Text>
            </View>
            <View
              style={{
                backgroundColor: '#FFE4DE',
                paddingHorizontal: 8,
                paddingVertical: 3,
                borderRadius: 8,
              }}
            >
              <Text style={{ color: '#EE4D2D', fontWeight: '800', fontSize: 11 }}>Filter & Compare</Text>
            </View>
          </TouchableOpacity>
        </View>

        {/* Layered Glassmorphic Hero + AI Smart Bundle Builder + Mystery Deal Box + Bento Spotlights */}
        <FlashSaleHero onClaimVoucher={(msg) => setSnackbarMsg(msg)} />

        {/* Flash Deals Strip */}
        {flashDeals.length > 0 && selectedCategory === 'all' && (
          <View style={{ marginTop: 18, paddingHorizontal: 16 }}>
            <View
              style={{
                flexDirection: 'row',
                justifyContent: 'space-between',
                alignItems: 'center',
                marginBottom: 10,
              }}
            >
              <Text style={{ fontSize: 17, fontWeight: '800', color: theme.colors.onBackground }}>
                ⚡ Hot Flash Deals
              </Text>
              <Text style={{ fontSize: 12, color: '#EE4D2D', fontWeight: '800' }}>
                UP TO 50% OFF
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
                      borderRadius: 14,
                      padding: 10,
                      borderWidth: 1,
                      borderColor: theme.colors.outlineVariant,
                    }}
                  >
                    <View style={{ position: 'relative' }}>
                      <Image
                        source={{ uri: deal.thumbnail }}
                        style={{ width: '100%', height: 100, borderRadius: 10 }}
                        resizeMode="cover"
                      />
                      <Badge
                        style={{
                          position: 'absolute',
                          top: 6,
                          left: 6,
                          backgroundColor: '#EE4D2D',
                          color: '#FFFFFF',
                          fontWeight: '800',
                        }}
                      >
                        {`-${Math.round(deal.discountPercentage)}%`}
                      </Badge>
                    </View>
                    <Text
                      numberOfLines={1}
                      style={{
                        fontSize: 13,
                        fontWeight: '700',
                        marginTop: 8,
                        color: theme.colors.onSurface,
                      }}
                    >
                      {deal.title}
                    </Text>
                    <Text style={{ fontSize: 15, fontWeight: '900', color: '#EE4D2D' }}>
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
            <Text style={{ fontSize: 17, fontWeight: '800', color: theme.colors.onBackground }}>
              {selectedCategory === 'all'
                ? '🔥 Trending & Recommended'
                : selectedCategory.replace(/-/g, ' ').toUpperCase()}
            </Text>
            <Text style={{ fontSize: 12, color: theme.colors.onSurfaceVariant }}>
              {products.length} of {totalProducts}
            </Text>
          </View>

          {loading ? (
            <ActivityIndicator size="large" color="#EE4D2D" style={{ marginTop: 32 }} />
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
                  gap: 12,
                }}
              >
                {products.map((product) => {
                  const wishlisted = isWishlisted(product.id);
                  const discounted = product.price * (1 - (product.discountPercentage || 0) / 100);
                  const claimedPct = Math.min(96, Math.max(58, 100 - (product.stock || 15)));
                  return (
                    <Card
                      key={product.id}
                      style={{
                        width: CARD_WIDTH,
                        marginBottom: 4,
                        backgroundColor: theme.colors.surface,
                        borderRadius: 16,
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
                            style={{ width: '100%', height: 140, backgroundColor: '#F1F3F4' }}
                            resizeMode="cover"
                          />
                          {product.discountPercentage > 0 && (
                            <Badge
                              style={{
                                position: 'absolute',
                                top: 8,
                                left: 8,
                                backgroundColor: '#EE4D2D',
                                color: '#FFFFFF',
                                fontWeight: '800',
                              }}
                            >
                              {`-${Math.round(product.discountPercentage)}%`}
                            </Badge>
                          )}
                          <View style={{ position: 'absolute', top: 6, right: 6, gap: 4 }}>
                            <TouchableOpacity
                              onPress={() => toggleWishlist(product.id)}
                              style={{
                                backgroundColor: 'rgba(255,255,255,0.92)',
                                borderRadius: 16,
                                padding: 5,
                              }}
                            >
                              <MaterialCommunityIcons
                                name={wishlisted ? 'heart' : 'heart-outline'}
                                size={17}
                                color={wishlisted ? '#EE4D2D' : '#5F6368'}
                              />
                            </TouchableOpacity>
                            <TouchableOpacity
                              onPress={() => setQuickViewProduct(product)}
                              style={{
                                backgroundColor: 'rgba(255,255,255,0.92)',
                                borderRadius: 16,
                                padding: 5,
                              }}
                            >
                              <MaterialCommunityIcons name="eye-outline" size={17} color="#17153B" />
                            </TouchableOpacity>
                          </View>
                        </View>

                        <View style={{ padding: 10 }}>
                          <Text
                            numberOfLines={2}
                            style={{
                              fontSize: 13,
                              fontWeight: '700',
                              color: theme.colors.onSurface,
                              minHeight: 34,
                            }}
                          >
                            {product.title}
                          </Text>

                          <View style={{ flexDirection: 'row', alignItems: 'center', marginTop: 4 }}>
                            <MaterialCommunityIcons name="star" size={14} color="#F9AB00" />
                            <Text
                              style={{
                                fontSize: 11,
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
                              marginTop: 5,
                              gap: 6,
                            }}
                          >
                            <Text style={{ fontSize: 16, fontWeight: '900', color: '#EE4D2D' }}>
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

                          {/* Inventory Demand Meter */}
                          <View style={{ marginTop: 6 }}>
                            <Text style={{ fontSize: 10, fontWeight: '800', color: '#EE4D2D', marginBottom: 2 }}>
                              🔥 {claimedPct}% claimed
                            </Text>
                            <View style={{ height: 4, borderRadius: 4, backgroundColor: '#FFE4DE', overflow: 'hidden' }}>
                              <View
                                style={{
                                  height: '100%',
                                  width: `${claimedPct}%`,
                                  backgroundColor: '#EE4D2D',
                                }}
                              />
                            </View>
                          </View>
                        </View>
                      </TouchableOpacity>

                      <View style={{ paddingHorizontal: 10, paddingBottom: 10, gap: 6 }}>
                        <Button
                          mode="contained-tonal"
                          compact
                          icon="cart-plus"
                          onPress={() => handleQuickAdd(product)}
                        >
                          Add to Cart
                        </Button>
                        <Button
                          mode="outlined"
                          compact
                          icon="flash"
                          style={{ borderColor: '#EE4D2D' }}
                          textColor="#EE4D2D"
                          onPress={() => {
                            handleQuickAdd(product);
                            router.push('/(app)/(tabs)/cart' as any);
                          }}
                        >
                          Express Buy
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
                  style={{ marginTop: 12 }}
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
        action={{ label: 'Cart', onPress: () => router.push('/(app)/(tabs)/cart') }}
      >
        {snackbarMsg}
      </Snackbar>
    </View>
  );
}
