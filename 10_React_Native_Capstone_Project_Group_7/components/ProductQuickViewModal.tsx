import React from 'react';
import { View, Image, StyleSheet } from 'react-native';
import { Modal, Portal, Text, Button, Chip, IconButton, useTheme, Divider } from 'react-native-paper';
import { Product } from '@/types/product';

interface Props {
  product: Product | null;
  visible: boolean;
  onDismiss: () => void;
  onAddToCart: (product: Product) => void;
  onViewFullDetails: (productId: number) => void;
}

export function ProductQuickViewModal({
  product,
  visible,
  onDismiss,
  onAddToCart,
  onViewFullDetails,
}: Props) {
  const theme = useTheme();
  if (!product) return null;

  const discountedPrice = product.price * (1 - (product.discountPercentage || 0) / 100);

  return (
    <Portal>
      <Modal
        visible={visible}
        onDismiss={onDismiss}
        contentContainerStyle={[
          styles.modal,
          { backgroundColor: theme.colors.surface },
        ]}
      >
        <View style={styles.header}>
          <Chip compact icon="tag-outline">
            {product.category}
          </Chip>
          <IconButton icon="close" size={20} onPress={onDismiss} />
        </View>

        <Image source={{ uri: product.thumbnail }} style={styles.image} resizeMode="contain" />

        <Text variant="titleLarge" style={styles.title} numberOfLines={2}>
          {product.title}
        </Text>

        <View style={styles.metaRow}>
          <Text variant="headlineSmall" style={{ color: theme.colors.primary, fontWeight: '700' }}>
            ${discountedPrice.toFixed(2)}
          </Text>
          {product.discountPercentage > 0 && (
            <Text
              variant="bodyMedium"
              style={{ textDecorationLine: 'line-through', color: theme.colors.onSurfaceVariant }}
            >
              ${product.price.toFixed(2)}
            </Text>
          )}
          <Chip compact icon="star" style={{ marginLeft: 'auto' }}>
            {product.rating.toFixed(1)}
          </Chip>
        </View>

        <Text
          variant="bodyMedium"
          numberOfLines={3}
          style={{ color: theme.colors.onSurfaceVariant, marginVertical: 10 }}
        >
          {product.description}
        </Text>

        <Divider style={{ marginVertical: 8 }} />

        <View style={styles.actions}>
          <Button
            mode="outlined"
            style={{ flex: 1 }}
            onPress={() => {
              onDismiss();
              onViewFullDetails(product.id);
            }}
          >
            Full Details
          </Button>
          <Button
            mode="contained"
            icon="cart-plus"
            style={{ flex: 1 }}
            disabled={product.stock <= 0}
            onPress={() => {
              onAddToCart(product);
              onDismiss();
            }}
          >
            Add to Cart
          </Button>
        </View>
      </Modal>
    </Portal>
  );
}

const styles = StyleSheet.create({
  modal: {
    margin: 20,
    padding: 18,
    borderRadius: 20,
    maxWidth: 460,
    alignSelf: 'center',
    width: '92%',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  image: {
    width: '100%',
    height: 170,
    borderRadius: 12,
    marginVertical: 8,
  },
  title: {
    fontWeight: '700',
    marginTop: 4,
  },
  metaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    marginTop: 6,
  },
  actions: {
    flexDirection: 'row',
    gap: 10,
    marginTop: 6,
  },
});
