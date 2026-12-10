import React, { useMemo, useState } from 'react';
import { View, Text, FlatList, ActivityIndicator, Image } from 'react-native';
import { useRouter } from 'expo-router';
import { Title, Button, IconButton } from 'react-native-paper';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { useAuth } from '@/context/AuthContext';
import { useCart } from '@/context/CartContext';
import { productApi } from '@/services/productApi';
import { CartItem } from '@/types/product';
import { styles } from './cartStyles';
import { showAlert } from '@/utils/alerts';

export default function CartScreen() {
  const router = useRouter();
  const { user } = useAuth();
  const { items, isLoading, updateQuantity, removeItem, clearCart } = useCart();
  const [checkingOut, setCheckingOut] = useState(false);

  const totals = useMemo(() => ({
    subtotal: items.reduce((sum, item) => sum + item.price * item.quantity, 0),
    discountedTotal: items.reduce(
      (sum, item) => sum + item.price * (1 - item.discountPercentage / 100) * item.quantity,
      0
    ),
    totalQuantity: items.reduce((sum, item) => sum + item.quantity, 0),
  }), [items]);

  const handleQuantityChange = async (item: CartItem, quantity: number) => {
    if (quantity > item.stock) {
      showAlert('Out of Stock', `Only ${item.stock} items are available.`);
      return;
    }
    try {
      await updateQuantity(item.productId, quantity);
    } catch {
      showAlert('Cart error', 'Could not update your cart. Please try again.');
    }
  };

  const handleRemove = (item: CartItem) => {
    showAlert('Remove Item', `Remove ${item.title} from your cart?`, [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Remove',
        style: 'destructive',
        onPress: () => {
          removeItem(item.productId).catch(() => {
            showAlert('Cart error', 'Could not remove this item. Please try again.');
          });
        },
      },
    ]);
  };

  const placeOrder = async () => {
    if (!user || items.length === 0) return;
    setCheckingOut(true);
    try {
      const order = await productApi.addCart({
        userId: user.id,
        products: items.map(({ productId, quantity }) => ({ id: productId, quantity })),
      });
      await clearCart();
      showAlert(
        'Order placed',
        `Your order #${order.id} was placed successfully. Total: $${order.discountedTotal.toFixed(2)}`
      );
    } catch (error: unknown) {
      showAlert(
        'Checkout failed',
        error instanceof Error ? error.message : 'We could not place your order. Please try again.'
      );
    } finally {
      setCheckingOut(false);
    }
  };

  const handleCheckout = () => {
    if (!user) {
      showAlert('Sign in required', 'Please sign in before placing your order.');
      return;
    }
    showAlert('Confirm order', `Total: $${totals.discountedTotal.toFixed(2)}`, [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Place Order', onPress: () => { void placeOrder(); } },
    ]);
  };

  const renderItem = ({ item }: { item: CartItem }) => {
    const discountedPrice = item.price * (1 - item.discountPercentage / 100);
    return (
      <View style={styles.cartItem}>
        <Image source={{ uri: item.thumbnail }} style={styles.itemImage} resizeMode="contain" />
        <View style={styles.itemInfo}>
          <Text style={styles.itemTitle} numberOfLines={2}>{item.title}</Text>
          <View style={styles.itemPriceRow}>
            <Text style={styles.itemCurrentPrice}>${discountedPrice.toFixed(2)}</Text>
            {item.discountPercentage > 0 && (
              <Text style={styles.itemOriginalPrice}>${item.price.toFixed(2)}</Text>
            )}
          </View>
          <View style={styles.quantityControls}>
            <IconButton
              icon="minus"
              size={20}
              onPress={() => { void handleQuantityChange(item, item.quantity - 1); }}
              accessibilityLabel="Decrease quantity"
            />
            <Text style={styles.quantityText}>{item.quantity}</Text>
            <IconButton
              icon="plus"
              size={20}
              onPress={() => { void handleQuantityChange(item, item.quantity + 1); }}
              disabled={item.quantity >= item.stock}
              accessibilityLabel="Increase quantity"
            />
          </View>
        </View>
        <IconButton
          icon="delete-outline"
          size={24}
          iconColor="#C96545"
          onPress={() => handleRemove(item)}
          accessibilityLabel="Remove item"
        />
      </View>
    );
  };

  if (isLoading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#214C3D" />
        <Text style={styles.loadingText}>Loading cart...</Text>
      </View>
    );
  }

  if (items.length === 0) {
    return (
      <View style={styles.container}>
        <View style={styles.emptyState}>
          <MaterialCommunityIcons name="cart-outline" size={80} color="#C9CBBF" />
          <Text style={styles.emptyTitle}>Your Cart is Empty</Text>
          <Text style={styles.emptyText}>Add some products to get started</Text>
          <Button
            mode="contained"
            onPress={() => router.push('/(app)/(tabs)/home')}
            style={styles.browseButton}
            contentStyle={styles.buttonContent}
          >
            <Text style={styles.buttonText}>Continue Shopping</Text>
          </Button>
        </View>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <FlatList
        data={items}
        renderItem={renderItem}
        keyExtractor={(item) => item.productId.toString()}
        contentContainerStyle={styles.listContent}
        ItemSeparatorComponent={() => <View style={styles.separator} />}
        ListHeaderComponent={
          <View style={styles.header}>
            <Title style={styles.headerTitle}>Shopping Cart ({totals.totalQuantity} items)</Title>
          </View>
        }
      />

      <View style={styles.summaryContainer}>
        <View style={styles.summaryRow}>
          <Text style={styles.summaryLabel}>Subtotal</Text>
          <Text style={styles.summaryValue}>${totals.subtotal.toFixed(2)}</Text>
        </View>
        {totals.subtotal !== totals.discountedTotal && (
          <View style={styles.summaryRow}>
            <Text style={styles.summaryLabel}>Discount</Text>
            <Text style={styles.discountValue}>-${(totals.subtotal - totals.discountedTotal).toFixed(2)}</Text>
          </View>
        )}
        <View style={styles.summaryRowDivider} />
        <View style={styles.summaryRowTotal}>
          <Text style={styles.summaryLabelTotal}>Total</Text>
          <Text style={styles.summaryValueTotal}>${totals.discountedTotal.toFixed(2)}</Text>
        </View>
        <Button
          mode="contained"
          onPress={handleCheckout}
          loading={checkingOut}
          disabled={checkingOut}
          style={styles.checkoutButton}
          contentStyle={styles.buttonContent}
        >
          <Text style={styles.buttonText}>Checkout</Text>
        </Button>
      </View>
    </View>
  );
}
