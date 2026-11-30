/**
 * Product Detail Screen
 * Image gallery, product specs, ratings & reviews (with write-a-review), share, wishlist, and add-to-cart
 */
import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  ScrollView,
  Image,
  TouchableOpacity,
  ActivityIndicator,
  Share,
  Alert,
} from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import {
  Button,
  Card,
  Chip,
  Divider,
  IconButton,
  Modal,
  Portal,
  TextInput as PaperTextInput,
  Snackbar,
  useTheme,
} from 'react-native-paper';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { productApi } from '@/services/productApi';
import { useCart } from '@/context/CartContext';
import { useMarketplace } from '@/context/MarketplaceContext';
import { useAuth } from '@/context/AuthContext';
import { Product } from '@/types/product';

export default function ProductDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const theme = useTheme();
  const { user } = useAuth();
  const { addToCart } = useCart();
  const { isWishlisted, toggleWishlist } = useMarketplace();

  const [product, setProduct] = useState<Product | null>(null);
  const [relatedProducts, setRelatedProducts] = useState<Product[]>([]);
  const [priceAlertActive, setPriceAlertActive] = useState(false);
  const [simulatedDropBanner, setSimulatedDropBanner] = useState(false);
  const [selectedImageIdx, setSelectedImageIdx] = useState<number>(0);
  const [quantity, setQuantity] = useState<number>(1);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [snackbarMsg, setSnackbarMsg] = useState<string>('');

  // Write Review Modal state
  const [reviewModalVisible, setReviewModalVisible] = useState<boolean>(false);
  const [reviewRating, setReviewRating] = useState<number>(5);
  const [reviewComment, setReviewComment] = useState<string>('');

  useEffect(() => {
    const productId = Number(id);
    if (!productId) {
      setError('Invalid product ID');
      setLoading(false);
      return;
    }

    setLoading(true);
    productApi
      .getProductById(productId)
      .then((data) => {
        setProduct(data);
      (useMarketplace as any)?.trackProductView?.(data);
      productApi.getProductsByCategory(data.category, { limit: 6, skip: 0 }).then((res) => {
        const list = Array.isArray(res?.products) ? res.products : [];
        setRelatedProducts(list.filter((p: Product) => p.id !== data.id).slice(0, 4));
      }).catch(() => {});
        setSelectedImageIdx(0);
        setError(null);
      })
      .catch((err) => {
        setError(err instanceof Error ? err.message : 'Unable to load product');
      })
      .finally(() => setLoading(false));
  }, [id]);

  const handleShare = async () => {
    if (!product) return;
    try {
      await Share.share({
        message: `Check out ${product.title} on Marketplace for $${product.price.toFixed(2)}!`,
        title: product.title,
      });
    } catch {
      // User dismissed share sheet
    }
  };

  const handleAddToCart = () => {
    if (!product) return;
    addToCart(product, quantity);
    setSnackbarMsg(`Added ${quantity} × "${product.title}" to cart`);
  };

  const handleBuyNow = () => {
    if (!product) return;
    addToCart(product, quantity);
    router.push('/(app)/(tabs)/cart');
  };

  const handleSubmitReview = () => {
    if (!product) return;
    if (!reviewComment.trim()) {
      Alert.alert('Review Required', 'Please enter your review comment.');
      return;
    }

    const newReview = {
      rating: reviewRating,
      comment: reviewComment.trim(),
      date: new Date().toISOString(),
      reviewerName: user ? `${user.firstName} ${user.lastName}` : 'Verified Buyer',
      reviewerEmail: user?.email || 'buyer@marketplace.app',
    };

    setProduct({
      ...product,
      reviews: [newReview, ...(product.reviews || [])],
    });
    setReviewComment('');
    setReviewRating(5);
    setReviewModalVisible(false);
    setSnackbarMsg('Thank you! Your review has been posted.');
  };

  if (loading) {
    return (
      <View
        style={{
          flex: 1,
          justifyContent: 'center',
          alignItems: 'center',
          backgroundColor: theme.colors.background,
        }}
      >
        <ActivityIndicator size="large" color={theme.colors.primary} />
      </View>
    );
  }

  if (error || !product) {
    return (
      <View
        style={{
          flex: 1,
          justifyContent: 'center',
          alignItems: 'center',
          padding: 24,
          backgroundColor: theme.colors.background,
        }}
      >
        <Text style={{ color: theme.colors.error, fontSize: 16, marginBottom: 12 }}>
          {error || 'Product not found'}
        </Text>
        <Button mode="contained" onPress={() => router.back()}>
          Go Back
        </Button>
      </View>
    );
  }

  const gallery = product.images && product.images.length > 0 ? product.images : [product.thumbnail];
  const discountedPrice = product.price * (1 - (product.discountPercentage || 0) / 100);
  const wishlisted = isWishlisted(product.id);

  return (
    <View style={{ flex: 1, backgroundColor: theme.colors.background }}>
      {/* Top Navigation Bar */}
      <View
        style={{
          backgroundColor: theme.colors.surface,
          paddingTop: 44,
          paddingBottom: 8,
          paddingHorizontal: 8,
          flexDirection: 'row',
          alignItems: 'center',
          justifyContent: 'space-between',
          elevation: 2,
        }}
      >
        <IconButton icon="arrow-left" onPress={() => router.back()} />
        <Text
          numberOfLines={1}
          style={{
            flex: 1,
            fontSize: 16,
            fontWeight: '700',
            color: theme.colors.onSurface,
            marginHorizontal: 4,
          }}
        >
          {product.title}
        </Text>
        <View style={{ flexDirection: 'row' }}>
          <IconButton
            icon={wishlisted ? 'heart' : 'heart-outline'}
            iconColor={wishlisted ? '#D93025' : theme.colors.onSurface}
            onPress={() => toggleWishlist(product.id)}
          />
          <IconButton icon="share-variant" onPress={handleShare} />
          <IconButton icon="cart-outline" onPress={() => router.push('/(app)/(tabs)/cart')} />
        </View>
      </View>

      <ScrollView contentContainerStyle={{ paddingBottom: 100 }}>
        {/* Main Image & Thumbnails */}
        <View style={{ backgroundColor: '#FFFFFF', paddingVertical: 16, alignItems: 'center' }}>
          <Image
            source={{ uri: gallery[selectedImageIdx] || product.thumbnail }}
            style={{ width: '90%', height: 260 }}
            resizeMode="contain"
          />
          {gallery.length > 1 && (
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={{ paddingHorizontal: 16, marginTop: 12 }}
            >
              {gallery.map((imgUrl, idx) => (
                <TouchableOpacity
                  key={`${imgUrl}-${idx}`}
                  onPress={() => setSelectedImageIdx(idx)}
                  style={{
                    borderWidth: 2,
                    borderColor:
                      selectedImageIdx === idx ? theme.colors.primary : 'transparent',
                    borderRadius: 8,
                    marginRight: 8,
                    padding: 2,
                  }}
                >
                  <Image
                    source={{ uri: imgUrl }}
                    style={{ width: 56, height: 56, borderRadius: 6 }}
                    resizeMode="cover"
                  />
                </TouchableOpacity>
              ))}
            </ScrollView>
          )}
        </View>

        {/* Core Product Info */}
        <View style={{ padding: 16 }}>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 6 }}>
            <Chip compact>{product.category}</Chip>
            {product.brand ? <Chip compact>{product.brand}</Chip> : null}
          </View>

          <Text style={{ fontSize: 22, fontWeight: '700', color: theme.colors.onBackground }}>
            {product.title}
          </Text>

          <View style={{ flexDirection: 'row', alignItems: 'center', marginTop: 8, gap: 10 }}>
            <Text style={{ fontSize: 26, fontWeight: '800', color: theme.colors.primary }}>
              ${discountedPrice.toFixed(2)}
            </Text>
            {product.discountPercentage > 0 && (
              <>
                <Text
                  style={{
                    fontSize: 16,
                    color: theme.colors.onSurfaceVariant,
                    textDecorationLine: 'line-through',
                  }}
                >
                  ${product.price.toFixed(2)}
                </Text>
                <Chip compact style={{ backgroundColor: '#FCE8E6' }}>
                  {`-${Math.round(product.discountPercentage)}% OFF`}
                </Chip>
              </>
            )}
          </View>

          <View style={{ flexDirection: 'row', alignItems: 'center', marginTop: 10 }}>
            <MaterialCommunityIcons name="star" size={18} color="#F9AB00" />
            <Text style={{ fontWeight: '700', marginLeft: 4, color: theme.colors.onSurface }}>
              {product.rating.toFixed(1)}
            </Text>
            <Text style={{ color: theme.colors.onSurfaceVariant, marginLeft: 6 }}>
              ({product.reviews?.length || 0} reviews) • {product.availabilityStatus} ({product.stock} left)
            </Text>
          </View>

          <Text
            style={{
              marginTop: 14,
              fontSize: 14,
              lineHeight: 21,
              color: theme.colors.onSurface,
            }}
          >
            {product.description}
          </Text>

          {/* Quantity Picker */}
          <Card
            style={{
              marginTop: 16,
              backgroundColor: theme.colors.surface,
              borderRadius: 12,
              padding: 12,
            }}
          >
            <View
              style={{
                flexDirection: 'row',
                justifyContent: 'space-between',
                alignItems: 'center',
              }}
            >
              <Text style={{ fontSize: 15, fontWeight: '600', color: theme.colors.onSurface }}>
                Quantity
              </Text>
              <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                <IconButton
                  icon="minus"
                  mode="outlined"
                  size={18}
                  disabled={quantity <= 1}
                  onPress={() => setQuantity((q) => Math.max(1, q - 1))}
                />
                <Text
                  style={{
                    fontSize: 16,
                    fontWeight: '700',
                    marginHorizontal: 14,
                    color: theme.colors.onSurface,
                  }}
                >
                  {quantity}
                </Text>
                <IconButton
                  icon="plus"
                  mode="outlined"
                  size={18}
                  disabled={quantity >= product.stock}
                  onPress={() => setQuantity((q) => Math.min(product.stock || 99, q + 1))}
                />
              </View>
            </View>
          </Card>

          {/* Specifications Card */}
          <Card
            style={{
              marginTop: 16,
              backgroundColor: theme.colors.surface,
              borderRadius: 12,
              padding: 14,
            }}
          >
            <Text
              style={{
                fontSize: 16,
                fontWeight: '700',
                color: theme.colors.onSurface,
                marginBottom: 10,
              }}
            >
              Product Specifications
            </Text>
            <Text style={{ color: theme.colors.onSurfaceVariant, marginBottom: 4 }}>
              • SKU: {product.sku || 'N/A'}
            </Text>
            <Text style={{ color: theme.colors.onSurfaceVariant, marginBottom: 4 }}>
              • Warranty: {product.warrantyInformation || 'Standard Warranty'}
            </Text>
            <Text style={{ color: theme.colors.onSurfaceVariant, marginBottom: 4 }}>
              • Shipping: {product.shippingInformation || 'Ships in 2-3 business days'}
            </Text>
            <Text style={{ color: theme.colors.onSurfaceVariant }}>
              • Return Policy: {product.returnPolicy || '30-day return policy'}
            </Text>
          </Card>

          {/* Reviews Section */}
          <Card
            style={{
              marginTop: 16,
              backgroundColor: theme.colors.surface,
              borderRadius: 12,
              padding: 14,
            }}
          >
            <View
              style={{
                flexDirection: 'row',
                justifyContent: 'space-between',
                alignItems: 'center',
                marginBottom: 10,
              }}
            >
              <Text style={{ fontSize: 16, fontWeight: '700', color: theme.colors.onSurface }}>
                Customer Reviews ({product.reviews?.length || 0})
              </Text>
              <Button mode="text" compact onPress={() => setReviewModalVisible(true)}>
                Write Review
              </Button>
            </View>

            {product.reviews && product.reviews.length > 0 ? (
              product.reviews.map((rev, index) => (
                <View key={`rev-${index}`}>
                  {index > 0 && <Divider style={{ marginVertical: 10 }} />}
                  <View
                    style={{
                      flexDirection: 'row',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                    }}
                  >
                    <Text style={{ fontWeight: '700', color: theme.colors.onSurface }}>
                      {rev.reviewerName}
                    </Text>
                    <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                      <MaterialCommunityIcons name="star" size={14} color="#F9AB00" />
                      <Text style={{ marginLeft: 3, fontWeight: '600' }}>{rev.rating}</Text>
                    </View>
                  </View>
                  <Text style={{ color: theme.colors.onSurface, marginTop: 4 }}>{rev.comment}</Text>
                </View>
              ))
            ) : (
              <Text style={{ color: theme.colors.onSurfaceVariant }}>
                No reviews yet. Be the first to review!
              </Text>
            )}
          </Card>
        </View>
      </ScrollView>

      {/* Bottom Sticky Action Bar */}
      <View
        style={{
          position: 'absolute',
          bottom: 0,
          left: 0,
          right: 0,
          backgroundColor: theme.colors.surface,
          padding: 12,
          flexDirection: 'row',
          gap: 10,
          elevation: 10,
        }}
      >
        <Button
          mode="outlined"
          icon="cart-plus"
          style={{ flex: 1 }}
          onPress={handleAddToCart}
          disabled={product.stock <= 0}
        >
          Add to Cart
        </Button>
        <Button
          mode="contained"
          style={{ flex: 1 }}
          onPress={handleBuyNow}
          disabled={product.stock <= 0}
        >
          Buy Now
        </Button>
      </View>

      {/* Write Review Modal */}
      <Portal>
        <Modal
          visible={reviewModalVisible}
          onDismiss={() => setReviewModalVisible(false)}
          contentContainerStyle={{
            backgroundColor: theme.colors.surface,
            margin: 20,
            padding: 20,
            borderRadius: 16,
          }}
        >
          <Text style={{ fontSize: 18, fontWeight: '700', marginBottom: 12 }}>
            Write a Product Review
          </Text>
          <View style={{ flexDirection: 'row', marginBottom: 12 }}>
            {[1, 2, 3, 4, 5].map((star) => (
              <IconButton
                key={star}
                icon={star <= reviewRating ? 'star' : 'star-outline'}
                iconColor="#F9AB00"
                onPress={() => setReviewRating(star)}
              />
            ))}
          </View>
          <PaperTextInput
            mode="outlined"
            label="Your Review"
            multiline
            numberOfLines={3}
            value={reviewComment}
            onChangeText={setReviewComment}
            style={{ marginBottom: 14 }}
          />
          <View style={{ flexDirection: 'row', justifyContent: 'flex-end', gap: 8 }}>
            <Button onPress={() => setReviewModalVisible(false)}>Cancel</Button>
            <Button mode="contained" onPress={handleSubmitReview}>
              Submit
            </Button>
          </View>
        </Modal>
      </Portal>

      <Snackbar
        visible={!!snackbarMsg}
        onDismiss={() => setSnackbarMsg('')}
        duration={2000}
        action={{ label: 'View Cart', onPress: () => router.push('/(app)/(tabs)/cart') }}
      >
        {snackbarMsg}
      </Snackbar>
    </View>
  );
}
