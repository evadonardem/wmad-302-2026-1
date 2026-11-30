import React, { useEffect, useState } from 'react';
import { View, Image, ScrollView, StyleSheet } from 'react-native';
import {
  Modal,
  Portal,
  Text,
  Button,
  IconButton,
  useTheme,
  Divider,
  ActivityIndicator,
  Surface,
} from 'react-native-paper';
import { useRouter } from 'expo-router';
import { useMarketplace } from '@/context/MarketplaceContext';
import { useCart } from '@/context/CartContext';
import { productApi } from '@/services/productApi';
import { Product } from '@/types/product';

interface Props {
  visible: boolean;
  onDismiss: () => void;
  onNotify?: (msg: string) => void;
}

export function WishlistModal({ visible, onDismiss, onNotify }: Props) {
  const theme = useTheme();
  const router = useRouter();
  const mkt = useMarketplace() as any;
  const wishlist: number[] = Array.isArray(mkt.wishlist) ? mkt.wishlist : Array.isArray(mkt.wishlistIds) ? mkt.wishlistIds : [];
  const toggleWishlist = mkt.toggleWishlist;
  const { addToCart } = useCart();

  const [items, setItems] = useState<Product[]>([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!visible) return;
    if (!wishlist || wishlist.length === 0) {
      setItems([]);
      return;
    }
    let active = true;
    setLoading(true);
    Promise.all(
      wishlist.map((id: number) => productApi.getProductById(id).catch(() => null))
    )
      .then((res) => {
        if (active) setItems(res.filter((p): p is Product => p !== null));
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [visible, wishlist]);

  const handleMoveAllToCart = () => {
    items.forEach((item) => {
      if (item.stock > 0) addToCart(item, 1);
    });
    onNotify?.(`Added ${items.length} wishlist item(s) to cart!`);
    onDismiss();
  };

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
          <Text variant="titleLarge" style={{ fontWeight: '800' }}>
            My Wishlist ({wishlist.length})
          </Text>
          <IconButton icon="close" size={22} onPress={onDismiss} />
        </View>
        <Divider style={{ marginBottom: 12 }} />

        {loading ? (
          <View style={styles.center}>
            <ActivityIndicator size="large" />
          </View>
        ) : items.length === 0 ? (
          <View style={styles.center}>
            <Text variant="titleMedium" style={{ fontWeight: '700' }}>
              Your wishlist is empty
            </Text>
            <Text
              variant="bodyMedium"
              style={{ color: theme.colors.onSurfaceVariant, marginTop: 4 }}
            >
              Tap the heart icon on any product to save it here.
            </Text>
          </View>
        ) : (
          <>
            <ScrollView style={{ maxHeight: 380 }} contentContainerStyle={{ gap: 10 }}>
              {items.map((item) => (
                <Surface
                  key={item.id}
                  elevation={1}
                  style={[styles.rowCard, { backgroundColor: theme.colors.surfaceVariant }]}
                >
                  <Image source={{ uri: item.thumbnail }} style={styles.thumb} />
                  <View style={{ flex: 1 }}>
                    <Text
                      variant="titleSmall"
                      numberOfLines={1}
                      style={{ fontWeight: '700' }}
                      onPress={() => {
                        onDismiss();
                        router.push(`/(app)/product/${item.id}`);
                      }}
                    >
                      {item.title}
                    </Text>
                    <Text
                      variant="bodyMedium"
                      style={{ color: theme.colors.primary, fontWeight: '800' }}
                    >
                      ${item.price.toFixed(2)}
                    </Text>
                  </View>
                  <IconButton
                    icon="cart-plus"
                    size={20}
                    onPress={() => {
                      addToCart(item, 1);
                      onNotify?.(`Added "${item.title}" to cart!`);
                    }}
                  />
                  <IconButton
                    icon="delete-outline"
                    iconColor={theme.colors.error}
                    size={20}
                    onPress={() => toggleWishlist(item.id)}
                  />
                </Surface>
              ))}
            </ScrollView>

            <Divider style={{ marginVertical: 12 }} />
            <Button mode="contained" icon="cart-arrow-down" onPress={handleMoveAllToCart}>
              Add All to Cart ({items.length})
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
    padding: 18,
    borderRadius: 20,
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
    paddingVertical: 40,
    alignItems: 'center',
  },
  rowCard: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 8,
    borderRadius: 12,
    gap: 10,
  },
  thumb: {
    width: 54,
    height: 54,
    borderRadius: 8,
  },
});
