import React, { useState, useEffect, useMemo } from 'react';
import { View, Image, ScrollView, StyleSheet } from 'react-native';
import {
  Modal,
  Portal,
  Text,
  Button,
  IconButton,
  Surface,
  ActivityIndicator,
  useTheme,
  Icon,
} from 'react-native-paper';
import { productApi } from '@/services/productApi';
import { useMarketplace } from '@/context/MarketplaceContext';
import { useCart } from '@/context/CartContext';
import { Product } from '@/types/product';

interface Props {
  visible: boolean;
  onDismiss: () => void;
}

export function WishlistModal({ visible, onDismiss }: Props) {
  const theme = useTheme();
  const mkt = useMarketplace() as any;
  const wishlistIds: number[] = useMemo(
    () => (Array.isArray(mkt.wishlist) ? mkt.wishlist : Array.isArray(mkt.wishlistIds) ? mkt.wishlistIds : []),
    [mkt.wishlist, mkt.wishlistIds]
  );
  const toggleWishlist = mkt.toggleWishlist;
  const { addToCart } = useCart();

  const [items, setItems] = useState<Product[]>([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!visible) return;
    if (wishlistIds.length === 0) {
      setItems([]);
      return;
    }
    let active = true;
    setLoading(true);
    Promise.all(wishlistIds.map((id) => productApi.getProductById(id).catch(() => null)))
      .then((res) => {
        if (active) setItems(res.filter((p): p is Product => p !== null));
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [visible, wishlistIds]);

  const totalBoardValue = items.reduce(
    (sum, p) => sum + p.price * (1 - (p.discountPercentage || 0) / 100),
    0
  );

  const handleMoveAllToCart = () => {
    items.forEach((p) => addToCart(p, 1));
    onDismiss();
  };

  return (
    <Portal>
      <Modal
        visible={visible}
        onDismiss={onDismiss}
        contentContainerStyle={[styles.modal, { backgroundColor: theme.colors.surface }]}
      >
        <View style={styles.header}>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
            <Icon source="heart-multiple" size={24} color="#EE4D2D" />
            <View>
              <Text variant="titleLarge" style={{ fontWeight: '900' }}>
                Saved Wishlist Board
              </Text>
              <Text variant="labelSmall" style={{ color: theme.colors.onSurfaceVariant }}>
                {items.length} saved • Est. Total ${totalBoardValue.toFixed(2)}
              </Text>
            </View>
          </View>
          <IconButton icon="close" size={22} onPress={onDismiss} />
        </View>

        {loading ? (
          <View style={styles.center}>
            <ActivityIndicator size="large" color="#EE4D2D" />
          </View>
        ) : items.length === 0 ? (
          <View style={styles.center}>
            <Icon source="heart-plus-outline" size={44} color={theme.colors.onSurfaceVariant} />
            <Text variant="titleMedium" style={{ fontWeight: '700', marginTop: 8 }}>
              Your wishlist board is empty
            </Text>
            <Text variant="bodySmall" style={{ color: theme.colors.onSurfaceVariant, textAlign: 'center', marginTop: 4 }}>
              Tap the heart icon on any product to track prices and save items for later.
            </Text>
          </View>
        ) : (
          <>
            <ScrollView style={{ maxHeight: 340, marginVertical: 10 }} contentContainerStyle={{ gap: 8 }}>
              {items.map((item) => {
                const salePrice = item.price * (1 - (item.discountPercentage || 0) / 100);
                return (
                  <Surface
                    key={item.id}
                    elevation={1}
                    style={[styles.rowCard, { backgroundColor: theme.colors.surfaceVariant }]}
                  >
                    <Image source={{ uri: item.thumbnail }} style={styles.thumb} />
                    <View style={{ flex: 1 }}>
                      <Text variant="titleSmall" numberOfLines={1} style={{ fontWeight: '700' }}>
                        {item.title}
                      </Text>
                      <Text variant="labelLarge" style={{ color: '#EE4D2D', fontWeight: '900' }}>
                        ${salePrice.toFixed(2)}
                      </Text>
                    </View>
                    <Button
                      mode="contained"
                      compact
                      buttonColor="#EE4D2D"
                      onPress={() => {
                        addToCart(item, 1);
                        toggleWishlist?.(item.id);
                      }}
                    >
                      Move to Cart
                    </Button>
                    <IconButton
                      icon="delete-outline"
                      size={18}
                      onPress={() => toggleWishlist?.(item.id)}
                    />
                  </Surface>
                );
              })}
            </ScrollView>

            <Button
              mode="contained"
              icon="cart-arrow-down"
              buttonColor="#17153B"
              onPress={handleMoveAllToCart}
            >
              Move All {items.length} Items to Cart (${totalBoardValue.toFixed(2)})
            </Button>
          </>
        )}
      </Modal>
    </Portal>
  );
}

const styles = StyleSheet.create({
  modal: {
    margin: 16,
    padding: 20,
    borderRadius: 24,
    maxWidth: 540,
    width: '94%',
    alignSelf: 'center',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  center: {
    paddingVertical: 36,
    alignItems: 'center',
  },
  rowCard: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 10,
    borderRadius: 14,
    gap: 8,
  },
  thumb: {
    width: 48,
    height: 48,
    borderRadius: 10,
  },
});
