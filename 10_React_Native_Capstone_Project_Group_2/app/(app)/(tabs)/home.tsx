/**
 * Home Screen - Marketplace Shop Tab
 * Product discovery, categories, flash deals, and recommendations
 * APIs: https://dummyjson.com/docs/products
 */
import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  Image,
  ActivityIndicator,
  RefreshControl,
} from 'react-native';
import { useRouter } from 'expo-router';
import { useAuth } from '@/context/AuthContext';
import { useCart } from '@/context/CartContext';
import { Card, Title, Button, Badge, IconButton } from 'react-native-paper';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { styles } from './homeStyles';
import { favoritesStorage } from '@/utils/storage';
import { showAlert } from '@/utils/alerts';
import { productApi } from '@/services/productApi';
import { Product } from '@/types/product';

export default function HomeScreen() {
  const router = useRouter();
  const { user } = useAuth();
  const { addItem, totalQuantity } = useCart();
  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<string[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [totalProducts, setTotalProducts] = useState(0);
  const [favoriteIds, setFavoriteIds] = useState<number[]>([]);

  useEffect(() => {
    favoritesStorage.getIds().then(setFavoriteIds).catch((loadError: unknown) => {
      console.error('Failed to load wishlist:', loadError);
    });
  }, []);

  const toggleFavorite = async (productId: number) => {
    try {
      const isFavorite = await favoritesStorage.toggleId(productId);
      setFavoriteIds((current) => isFavorite
        ? [...current, productId]
        : current.filter((id) => id !== productId));
    } catch {
      showAlert('Wishlist error', 'Could not update your wishlist. Please try again.');
    }
  };

  const fetchData = async (isRefresh = false) => {
    try {
      if (isRefresh) setRefreshing(true);
      else setLoading(true);
      setError(null);

      const [productsData, categoriesData] = await Promise.all([
        productApi.getProducts({ limit: 20 }),
        productApi.getCategories(),
      ]);

      setProducts(productsData.products);
      setTotalProducts(productsData.total);
      setCategories(categoriesData);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load products');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const onRefresh = () => fetchData(true);

  const loadMore = async () => {
    if (loadingMore || products.length >= totalProducts) return;
    setLoadingMore(true);
    try {
      const data = await productApi.getProducts({ limit: 20, skip: products.length });
      setProducts((current) => [...current, ...data.products]);
      setTotalProducts(data.total);
    } catch (loadError: unknown) {
      showAlert('Products unavailable', loadError instanceof Error ? loadError.message : 'Could not load more products');
    } finally {
      setLoadingMore(false);
    }
  };

  const featuredProduct = products.find((product) => product.discountPercentage > 20) ?? products[0];

  const renderProduct = (item: Product) => {
    const discountedPrice = item.price * (1 - item.discountPercentage / 100);

    return (
      <TouchableOpacity
        key={item.id}
        style={styles.productCard}
        onPress={() => router.push(`/(app)/product/${item.id}`)}
        activeOpacity={0.8}
      >
        <Card style={styles.card} elevation={0}>
          <View style={styles.imageContainer}>
            <Image
              source={{ uri: item.thumbnail }}
              style={styles.productImage}
              resizeMode="contain"
            />
            {item.discountPercentage > 0 && (
              <Badge style={styles.discountBadge}>{`-${Math.round(item.discountPercentage)}%`}</Badge>
            )}
            <IconButton
              icon={favoriteIds.includes(item.id) ? 'heart' : 'heart-outline'}
              iconColor={favoriteIds.includes(item.id) ? '#C96545' : '#59645D'}
              style={styles.favoriteButton}
              accessibilityLabel={favoriteIds.includes(item.id) ? 'Remove from wishlist' : 'Add to wishlist'}
              onPress={() => { void toggleFavorite(item.id); }}
            />
          </View>
          <Card.Content style={styles.cardContent}>
            <Text style={styles.productCategory}>{item.category}</Text>
            <Title style={styles.productTitle} numberOfLines={2}>
              {item.title}
            </Title>
            <View style={styles.priceRow}>
              <Text style={styles.currentPrice}>${discountedPrice.toFixed(2)}</Text>
              {item.discountPercentage > 0 && (
                <Text style={styles.originalPrice}>${item.price.toFixed(2)}</Text>
              )}
            </View>
            <View style={styles.ratingRow}>
              <Text style={styles.ratingText}>
                ★ {item.rating.toFixed(1)}
              </Text>
              <Text style={styles.stockText}>{item.stock > 0 ? 'Ready to ship' : 'Sold out'}</Text>
            </View>
            <TouchableOpacity
              style={styles.addButton}
              disabled={item.stock <= 0}
              accessibilityRole="button"
              accessibilityLabel={`Add ${item.title} to cart`}
              onPress={async () => {
                try {
                  await addItem({
                    productId: item.id,
                    title: item.title,
                    thumbnail: item.thumbnail,
                    price: item.price,
                    discountPercentage: item.discountPercentage,
                    quantity: 1,
                    stock: item.stock,
                  });
                  showAlert('Added to your bag', item.title);
                } catch {
                  showAlert('Cart error', 'Could not save this item. Please try again.');
                }
              }}
            >
              <MaterialCommunityIcons name="plus" size={18} color="#214C3D" />
            </TouchableOpacity>
          </Card.Content>
        </Card>
      </TouchableOpacity>
    );
  };

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#214C3D" />
        <Text style={styles.loadingText}>Loading products...</Text>
      </View>
    );
  }

  if (error) {
    return (
      <View style={styles.errorContainer}>
        <Text style={styles.errorText}>{error}</Text>
        <Button mode="contained" onPress={() => fetchData()} style={styles.retryButton}>
          Retry
        </Button>
      </View>
    );
  }

  return (
    <ScrollView
      style={styles.scrollView}
      refreshControl={
        <RefreshControl refreshing={refreshing} onRefresh={onRefresh}         colors={['#214C3D']} />
      }
      contentContainerStyle={styles.scrollContent}
    >
      <View style={styles.page}>
        <View style={styles.topBar}>
          <View style={styles.brandLockup}>
            <View style={styles.brandMark}>
              <MaterialCommunityIcons name="leaf" size={21} color="#F7F5EF" />
            </View>
            <View>
              <Text style={styles.brandName}>morrow</Text>
              <Text style={styles.brandCaption}>GOOD FINDS, DAILY</Text>
            </View>
          </View>
          <View style={styles.topActions}>
            <IconButton
              icon="magnify"
              mode="outlined"
              size={21}
              containerColor="#FFFEFA"
              iconColor="#214C3D"
              style={styles.headerIcon}
              accessibilityLabel="Search products"
              onPress={() => router.push('/(app)/(tabs)/search')}
            />
            <View style={styles.bagButtonWrap}>
              <IconButton
                icon="shopping-outline"
                mode="contained"
                size={21}
                containerColor="#214C3D"
                iconColor="#FFFFFF"
                style={styles.headerIcon}
                accessibilityLabel="Open shopping bag"
                onPress={() => router.push('/(app)/(tabs)/cart')}
              />
              {totalQuantity > 0 && <View style={styles.bagDot}><Text style={styles.bagCount}>{totalQuantity}</Text></View>}
            </View>
          </View>
        </View>

        <View style={styles.greetingRow}>
          <Text style={styles.eyebrow}>A LITTLE SOMETHING GOOD</Text>
          <Text style={styles.greeting}>{user ? `Hi, ${user.firstName}.` : 'Find your new favorite.'}</Text>
          <Text style={styles.greetingSub}>Thoughtful finds for everyday living.</Text>
        </View>

        <TouchableOpacity
          style={styles.hero}
          activeOpacity={0.94}
          onPress={() => featuredProduct && router.push(`/(app)/product/${featuredProduct.id}`)}
        >
          <View style={styles.heroCopy}>
            <View style={styles.heroPill}>
              <View style={styles.heroPip} />
              <Text style={styles.heroPillText}>THE EVERYDAY EDIT</Text>
            </View>
            <Text style={styles.heroTitle}>Good things.{'\n'}Better living.</Text>
            <Text style={styles.heroDescription}>Little upgrades, lovely prices. Your next favorite is waiting.</Text>
            <View style={styles.heroCta}>
              <Text style={styles.heroCtaText}>Explore the edit</Text>
              <MaterialCommunityIcons name="arrow-up-right" size={18} color="#214C3D" />
            </View>
          </View>
          {featuredProduct && (
            <Image source={{ uri: featuredProduct.thumbnail }} style={styles.heroImage} resizeMode="contain" />
          )}
          <View style={styles.heroOrb} />
          <Text style={styles.heroStamp}>FRESH{'\n'}FINDS</Text>
        </TouchableOpacity>

        <View style={styles.perkRow}>
          <MaterialCommunityIcons name="truck-fast-outline" size={18} color="#214C3D" />
          <Text style={styles.perkText}>Free delivery on orders over $50</Text>
          <View style={styles.perkDivider} />
          <MaterialCommunityIcons name="refresh" size={18} color="#214C3D" />
          <Text style={styles.perkText}>Easy 30-day returns</Text>
        </View>

        <View style={styles.sectionContainer}>
          <View style={styles.sectionHeader}>
            <View>
              <Text style={styles.sectionKicker}>FIND YOUR THING</Text>
              <Title style={styles.sectionTitle}>Shop by mood</Title>
            </View>
            <TouchableOpacity onPress={() => router.push('/(app)/(tabs)/categories')} style={styles.seeAll}>
              <Text style={styles.seeAllText}>All categories</Text>
              <MaterialCommunityIcons name="arrow-right" size={16} color="#214C3D" />
            </TouchableOpacity>
          </View>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.categoryList}>
            {categories.slice(0, 8).map((item, index) => {
              const icons: React.ComponentProps<typeof MaterialCommunityIcons>['name'][] = [
                'cellphone', 'laptop', 'flower-tulip-outline', 'face-woman-outline',
                'basket-outline', 'home-outline', 'sofa-outline', 'silverware-fork-knife',
              ];
              return (
                <TouchableOpacity
                  key={item}
                  style={styles.categoryItem}
                  onPress={() => router.push(`/(app)/(tabs)/search?category=${encodeURIComponent(item)}`)}
                >
                  <View style={[styles.categoryIcon, index % 2 === 0 ? styles.categoryIconSage : styles.categoryIconPeach]}>
                    <MaterialCommunityIcons name={icons[index % icons.length]} size={23} color="#214C3D" />
                  </View>
                  <Text style={styles.categoryChipText} numberOfLines={1}>
                    {item.replace(/-/g, ' ')}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </ScrollView>
        </View>

        <View style={[styles.dealBanner, !featuredProduct && styles.dealBannerNoImage]}>
          <View style={styles.dealCopy}>
            <Text style={styles.dealKicker}>A BETTER KIND OF BARGAIN</Text>
            <Text style={styles.dealTitle}>The little luxuries sale</Text>
            <Text style={styles.dealDescription}>Beautifully useful things, now a little less.</Text>
            <Button
              mode="contained"
              buttonColor="#D7E889"
              textColor="#214C3D"
              compact
              onPress={() => router.push('/(app)/(tabs)/search')}
              style={styles.dealButton}
            >
              Shop the edit
            </Button>
          </View>
          {featuredProduct && (
            <Image source={{ uri: featuredProduct.thumbnail }} style={styles.dealImage} resizeMode="contain" />
          )}
        </View>

        <View style={styles.sectionContainer}>
          <View style={styles.sectionHeader}>
            <View>
              <Text style={styles.sectionKicker}>PICKED FOR YOU</Text>
              <Title style={styles.sectionTitle}>Worth a closer look</Title>
            </View>
            <TouchableOpacity onPress={() => router.push('/(app)/(tabs)/search')} style={styles.seeAll}>
              <Text style={styles.seeAllText}>See all</Text>
              <MaterialCommunityIcons name="arrow-right" size={16} color="#214C3D" />
            </TouchableOpacity>
          </View>
          <View style={styles.productGrid}>
            {products.map((item) => renderProduct(item))}
          </View>
          {products.length < totalProducts && (
            <Button
              mode="outlined"
              loading={loadingMore}
              disabled={loadingMore}
              onPress={() => { void loadMore(); }}
              style={styles.loadMoreButton}
              textColor="#214C3D"
            >
              Discover more
            </Button>
          )}
        </View>
      </View>
    </ScrollView>
  );
}