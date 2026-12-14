import React, { useState, useEffect, useMemo } from 'react';
import { View, Image, ScrollView, StyleSheet, SafeAreaView } from 'react-native';
import {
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

  if (!visible) return null;

  const totalBoardValue = items.reduce(
    (sum, p) => sum + p.price * (1 - (p.discountPercentage || 0) / 100),
    0
  );

  const handleMoveAllToCart = () => {
    items.forEach((p) => addToCart(p, 1));
    onDismiss();
  };

  return (
    <SafeAreaView style={[styles.fullScreen, { backgroundColor: theme.colors.background }]}>
      <View style={styles.innerContainer}>
        {/* Spaced Header */}
        <View style={styles.header}>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
            <View style={[styles.heartBadge, { backgroundColor: theme.colors.secondaryContainer }]}>
              <Icon source="heart" size={22} color={theme.colors.secondary} />
            </View>
            <View>
              <Text variant="titleLarge" style={{ fontWeight: '900', color: theme.colors.onBackground }}>
                Saved Wishlist
              </Text>
              <Text variant="bodySmall" style={{ color: theme.colors.onSurfaceVariant, marginTop: 2 }}>
                {items.length} {items.length === 1 ? 'item' : 'items'} • Total ${totalBoardValue.toFixed(2)}
              </Text>
            </View>
          </View>
          <IconButton icon="close" size={22} mode="contained-tonal" onPress={onDismiss} />
        </View>

        {loading ? (
          <View style={styles.center}>
            <ActivityIndicator size="large" color={theme.colors.primary} />
          </View>
        ) : items.length === 0 ? (
          <View style={styles.center}>
            <Icon source="heart-plus-outline" size={52} color={theme.colors.primary} />
            <Text variant="titleLarge" style={{ fontWeight: '800', marginTop: 12 }}>
              No saved items yet
            </Text>
            <Text
              variant="bodyMedium"
              style={{ color: theme.colors.onSurfaceVariant, textAlign: 'center', marginTop: 6, maxWidth: 300 }}
            >
              Tap the heart icon on any item while browsing to save it here.
            </Text>
            <Button mode="contained" style={{ marginTop: 18 }} onPress={onDismiss}>
              Back to Shop
            </Button>
          </View>
        ) : (
          <>
            <ScrollView
              style={{ flex: 1, marginTop: 16, marginBottom: 14 }}
              contentContainerStyle={{ gap: 12, paddingBottom: 12 }}
            >
              {items.map((item) => {
                const salePrice = item.price * (1 - (item.discountPercentage || 0) / 100);
                return (
                  <Surface
                    key={item.id}
                    elevation={1}
                    style={[styles.rowCard, { backgroundColor: theme.colors.surface }]}
                  >
                    <Image source={{ uri: item.thumbnail }} style={styles.thumb} />
                    <View style={{ flex: 1, paddingRight: 4 }}>
                      <Text variant="titleSmall" numberOfLines={2} style={{ fontWeight: '700' }}>
                        {item.title}
                      </Text>
                      <Text
                        variant="titleMedium"
                        style={{ color: theme.colors.primary, fontWeight: '900', marginTop: 4 }}
                      >
                        ${salePrice.toFixed(2)}
                      </Text>
                    </View>
                    <Button
                      mode="contained"
                      compact
                      onPress={() => {
                        addToCart(item, 1);
                        toggleWishlist?.(item.id);
                      }}
                    >
                      Add to Bag
                    </Button>
                    <IconButton
                      icon="delete-outline"
                      size={20}
                      style={{ margin: 0 }}
                      onPress={() => toggleWishlist?.(item.id)}
                    />
                  </Surface>
                );
              })}
            </ScrollView>

            <Button
              mode="contained"
              icon="shopping-outline"
              contentStyle={{ paddingVertical: 8 }}
              style={{ borderRadius: 16 }}
              onPress={handleMoveAllToCart}
            >
              Move All {items.length} Items to Bag (${totalBoardValue.toFixed(2)})
            </Button>
          </>
        )}
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  fullScreen: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    zIndex: 110,
  },
  innerContainer: {
    flex: 1,
    paddingHorizontal: 20,
    paddingTop: 20,
    paddingBottom: 24,
    maxWidth: 720,
    width: '100%',
    alignSelf: 'center',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingBottom: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#E2E8F0',
  },
  heartBadge: {
    width: 44,
    height: 44,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
  },
  center: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  rowCard: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 14,
    borderRadius: 16,
    gap: 12,
  },
  thumb: {
    width: 60,
    height: 60,
    borderRadius: 12,
    backgroundColor: '#F1F5F9',
  },
});
