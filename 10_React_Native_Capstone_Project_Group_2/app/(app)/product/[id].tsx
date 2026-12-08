import React, { useEffect, useState } from 'react';
import { ActivityIndicator, Image, ScrollView, Share, Text, View } from 'react-native';
import { useLocalSearchParams } from 'expo-router';
import { Avatar, Button, Card, Chip, Divider, Title } from 'react-native-paper';
import { productApi } from '@/services/productApi';
import { Product } from '@/types/product';
import { useCart } from '@/context/CartContext';
import { styles } from './productStyles';
import { showAlert } from '@/utils/alerts';

export default function ProductDetailsScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { addItem } = useCart();
  const [product, setProduct] = useState<Product | null>(null);
  const [imageIndex, setImageIndex] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    const productId = Number(id);
    if (!Number.isInteger(productId) || productId <= 0) {
      setError('Invalid product.');
      setLoading(false);
      return;
    }

    productApi.getProductById(productId).then((result) => {
      if (active) setProduct(result);
    }).catch((loadError: unknown) => {
      if (active) setError(loadError instanceof Error ? loadError.message : 'Failed to load product');
    }).finally(() => {
      if (active) setLoading(false);
    });

    return () => {
      active = false;
    };
  }, [id]);

  if (loading) {
    return <View style={styles.center}><ActivityIndicator size="large" color="#214C3D" /></View>;
  }

  if (error || !product) {
    return (
      <View style={styles.center}>
        <Text style={styles.errorText}>{error ?? 'Product not found.'}</Text>
      </View>
    );
  }

  const discountedPrice = product.price * (1 - product.discountPercentage / 100);
  const images = product.images.length ? product.images : [product.thumbnail];

  const addToCart = async () => {
    try {
      await addItem({
        productId: product.id,
        title: product.title,
        thumbnail: product.thumbnail,
        price: product.price,
        discountPercentage: product.discountPercentage,
        quantity: product.minimumOrderQuantity,
        stock: product.stock,
      });
      showAlert('Added to cart', product.title);
    } catch {
      showAlert('Cart error', 'Could not save this item. Please try again.');
    }
  };

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <Image source={{ uri: images[imageIndex] }} style={styles.heroImage} resizeMode="contain" />
      {images.length > 1 && (
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.gallery}>
          {images.map((image, index) => (
            <Button
              key={`${image}-${index}`}
              mode={index === imageIndex ? 'contained' : 'outlined'}
              onPress={() => setImageIndex(index)}
              compact
            >
              {index + 1}
            </Button>
          ))}
        </ScrollView>
      )}

      <View style={styles.productHeader}>
        <Text style={styles.category}>{product.category}</Text>
        <Title style={styles.title}>{product.title}</Title>
        {product.brand && <Text style={styles.brand}>{product.brand}</Text>}
        <Text style={styles.rating}>★ {product.rating.toFixed(1)} · {product.stock > 0 ? 'In stock' : 'Out of stock'}</Text>
        <View style={styles.priceRow}>
          <Text style={styles.price}>${discountedPrice.toFixed(2)}</Text>
          {product.discountPercentage > 0 && (
            <Text style={styles.originalPrice}>${product.price.toFixed(2)}</Text>
          )}
        </View>
        <Button
          mode="contained"
          onPress={() => { void addToCart(); }}
          disabled={product.stock < product.minimumOrderQuantity}
          style={styles.addButton}
        >
          Add to cart
        </Button>
        <Button
          mode="text"
          icon="share-variant"
          onPress={() => {
            Share.share({ message: `${product.title} — $${discountedPrice.toFixed(2)}` }).catch((shareError: unknown) => {
              showAlert('Share failed', shareError instanceof Error ? shareError.message : 'Unable to share this product');
            });
          }}
        >
          Share
        </Button>
      </View>

      <Card style={styles.section}>
        <Card.Content>
          <Title>Description</Title>
          <Text style={styles.bodyText}>{product.description}</Text>
          <View style={styles.chips}>
            {product.tags.map((tag) => <Chip key={tag} compact>{tag}</Chip>)}
          </View>
        </Card.Content>
      </Card>

      <Card style={styles.section}>
        <Card.Content>
          <Title>Specifications</Title>
          <Text style={styles.bodyText}>SKU: {product.sku}</Text>
          <Text style={styles.bodyText}>Weight: {product.weight}</Text>
          <Text style={styles.bodyText}>
            Dimensions: {product.dimensions.width} × {product.dimensions.height} × {product.dimensions.depth}
          </Text>
          <Text style={styles.bodyText}>Availability: {product.availabilityStatus}</Text>
          <Text style={styles.bodyText}>Shipping: {product.shippingInformation}</Text>
          <Text style={styles.bodyText}>Warranty: {product.warrantyInformation}</Text>
          <Text style={styles.bodyText}>Returns: {product.returnPolicy}</Text>
        </Card.Content>
      </Card>

      <Card style={styles.section}>
        <Card.Content>
          <Title>Customer Reviews</Title>
          {product.reviews.length ? product.reviews.map((review, index) => (
            <View key={`${review.reviewerEmail}-${review.date}-${index}`} style={styles.review}>
              <View style={styles.reviewHeader}>
                <Avatar.Text size={36} label={review.reviewerName.slice(0, 1).toUpperCase()} />
                <View style={styles.reviewer}>
                  <Text style={styles.reviewerName}>{review.reviewerName}</Text>
                  <Text style={styles.reviewRating}>★ {review.rating} · {new Date(review.date).toLocaleDateString()}</Text>
                </View>
              </View>
              <Text style={styles.bodyText}>{review.comment}</Text>
              {index < product.reviews.length - 1 && <Divider style={styles.reviewDivider} />}
            </View>
          )) : <Text style={styles.bodyText}>No reviews yet.</Text>}
        </Card.Content>
      </Card>
    </ScrollView>
  );
}
