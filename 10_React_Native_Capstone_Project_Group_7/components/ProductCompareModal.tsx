import React from 'react';
import { View, Image, ScrollView, StyleSheet } from 'react-native';
import { Modal, Portal, Text, Button, IconButton, useTheme, Divider, Chip } from 'react-native-paper';
import { Product } from '@/types/product';

interface Props {
  products: Product[];
  visible: boolean;
  onDismiss: () => void;
  onRemoveProduct: (id: number) => void;
  onAddToCart: (product: Product) => void;
}

export function ProductCompareModal({
  products,
  visible,
  onDismiss,
  onRemoveProduct,
  onAddToCart,
}: Props) {
  const theme = useTheme();
  if (products.length === 0) return null;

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
          <Text variant="titleLarge" style={{ fontWeight: '700' }}>
            Compare Products ({products.length}/3)
          </Text>
          <IconButton icon="close" size={22} onPress={onDismiss} />
        </View>
        <Divider style={{ marginBottom: 12 }} />

        <ScrollView horizontal showsHorizontalScrollIndicator={false}>
          <View style={styles.columnsRow}>
            {products.map((item) => {
              const finalPrice = item.price * (1 - (item.discountPercentage || 0) / 100);
              return (
                <View
                  key={item.id}
                  style={[
                    styles.colCard,
                    {
                      backgroundColor: theme.colors.surfaceVariant,
                      borderColor: theme.colors.outlineVariant,
                    },
                  ]}
                >
                  <IconButton
                    icon="close-circle"
                    size={18}
                    style={{ alignSelf: 'flex-end', margin: 0 }}
                    onPress={() => onRemoveProduct(item.id)}
                  />
                  <Image source={{ uri: item.thumbnail }} style={styles.thumb} resizeMode="contain" />
                  <Text variant="titleSmall" numberOfLines={2} style={styles.prodTitle}>
                    {item.title}
                  </Text>

                  <Divider style={styles.divider} />
                  <Text variant="labelSmall" style={{ color: theme.colors.onSurfaceVariant }}>
                    Price
                  </Text>
                  <Text variant="titleMedium" style={{ fontWeight: '800', color: theme.colors.primary }}>
                    ${finalPrice.toFixed(2)}
                  </Text>

                  <Divider style={styles.divider} />
                  <Text variant="labelSmall" style={{ color: theme.colors.onSurfaceVariant }}>
                    Rating & Discount
                  </Text>
                  <View style={{ flexDirection: 'row', gap: 4, flexWrap: 'wrap', marginTop: 2 }}>
                    <Chip compact icon="star">{item.rating.toFixed(1)}</Chip>
                    {item.discountPercentage > 0 && (
                      <Chip compact>-{Math.round(item.discountPercentage)}%</Chip>
                    )}
                  </View>

                  <Divider style={styles.divider} />
                  <Text variant="labelSmall" style={{ color: theme.colors.onSurfaceVariant }}>
                    Brand & Stock
                  </Text>
                  <Text variant="bodySmall" style={{ fontWeight: '600' }}>
                    {item.brand || 'Generic'} • {item.stock > 0 ? `${item.stock} in stock` : 'Out of stock'}
                  </Text>

                  <Button
                    mode="contained"
                    compact
                    icon="cart-plus"
                    style={{ marginTop: 12 }}
                    disabled={item.stock <= 0}
                    onPress={() => {
                      onAddToCart(item);
                      onDismiss();
                    }}
                  >
                    Add to Cart
                  </Button>
                </View>
              );
            })}
          </View>
        </ScrollView>
      </Modal>
    </Portal>
  );
}

const styles = StyleSheet.create({
  modal: {
    margin: 16,
    padding: 18,
    borderRadius: 20,
    maxWidth: 820,
    width: '94%',
    alignSelf: 'center',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  columnsRow: {
    flexDirection: 'row',
    gap: 12,
  },
  colCard: {
    width: 220,
    padding: 12,
    borderRadius: 14,
    borderWidth: 1,
  },
  thumb: {
    width: '100%',
    height: 110,
    borderRadius: 8,
    marginBottom: 8,
  },
  prodTitle: {
    fontWeight: '700',
    minHeight: 40,
  },
  divider: {
    marginVertical: 8,
  },
});
