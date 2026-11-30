/**
 * Cart & Checkout Screen - Marketplace
 * Uses CartContext (useReducer + AsyncStorage), promo codes, and DummyJSON POST /carts/add
 */
import React, { useState } from 'react';
import {
  View,
  Text,
  ScrollView,
  Image,
  TouchableOpacity,
  Alert,
} from 'react-native';
import { useRouter } from 'expo-router';
import {
  Card,
  Button,
  IconButton,
  TextInput as PaperTextInput,
  Divider,
  Modal,
  Portal,
  Chip,
  useTheme,
} from 'react-native-paper';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { useCart } from '@/context/CartContext';
import { useAuth } from '@/context/AuthContext';
import { useMarketplace } from '@/context/MarketplaceContext';

export default function CartScreen() {
  const router = useRouter();
  const theme = useTheme();
  const { user } = useAuth();
  const {
    items,
    coupon,
    totals,
    isCheckingOut,
    updateQuantity,
    removeFromCart,
    applyCoupon,
    removeCoupon,
    checkout,
  } = useCart();
  const { addresses, recordOrder } = useMarketplace();

  const [couponInput, setCouponInput] = useState<string>('');
  const [couponFeedback, setCouponFeedback] = useState<{ ok: boolean; text: string } | null>(null);

  // Checkout & Confirmation Modals
  const [checkoutVisible, setCheckoutVisible] = useState<boolean>(false);
  const [recipientName, setRecipientName] = useState<string>(
    user ? `${user.firstName} ${user.lastName}` : ''
  );
  const [shippingAddress, setShippingAddress] = useState<string>(() => {
    const def = addresses.find((a) => a.isDefault) || addresses[0];
    return def ? `${def.street}, ${def.city} ${def.postalCode}` : '';
  });
  const [paymentMethod, setPaymentMethod] = useState<string>('Cash on Delivery');
  const [confirmedOrderId, setConfirmedOrderId] = useState<number | null>(null);
  const [confirmedTotal, setConfirmedTotal] = useState<number>(0);

  const handleApplyCoupon = () => {
    const result = applyCoupon(couponInput);
    setCouponFeedback({ ok: result.success, text: result.message });
    if (result.success) {
      setCouponInput('');
    }
  };

  const openCheckoutModal = () => {
    const def = addresses.find((a) => a.isDefault) || addresses[0];
    if (!recipientName && user) {
      setRecipientName(`${user.firstName} ${user.lastName}`);
    }
    if (!shippingAddress && def) {
      setShippingAddress(`${def.street}, ${def.city} ${def.postalCode}`);
    }
    setCheckoutVisible(true);
  };

  const handlePlaceOrder = async () => {
    if (!recipientName.trim()) {
      Alert.alert('Validation Error', 'Recipient name is required.');
      return;
    }
    if (!shippingAddress.trim()) {
      Alert.alert('Validation Error', 'Shipping address is required.');
      return;
    }

    const orderSnapshotTotal = totals.finalTotal;
    const orderSnapshotItems = items.map((item) => {
      const discountedUnit = item.price * (1 - (item.discountPercentage || 0) / 100);
      return {
        id: item.productId,
        title: item.title,
        price: item.price,
        quantity: item.quantity,
        total: item.price * item.quantity,
        discountPercentage: item.discountPercentage,
        discountedTotal: discountedUnit * item.quantity,
        thumbnail: item.thumbnail,
      };
    });

    try {
      const apiResponse = await checkout(user?.id ?? 1);
      const orderId = apiResponse.id || Math.floor(1000 + Math.random() * 9000);

      recordOrder({
        id: orderId,
        userId: user?.id ?? 1,
        products: orderSnapshotItems,
        total: totals.subtotal,
        discountedTotal: orderSnapshotTotal,
        totalProducts: orderSnapshotItems.length,
        totalQuantity: orderSnapshotItems.reduce((acc, i) => acc + i.quantity, 0),
        orderDate: new Date().toISOString(),
        status: 'Processing',
        shippingAddress: `${recipientName.trim()} — ${shippingAddress.trim()}`,
        paymentMethod,
      });

      setCheckoutVisible(false);
      setConfirmedOrderId(orderId);
      setConfirmedTotal(orderSnapshotTotal);
      setCouponFeedback(null);
    } catch (err) {
      Alert.alert(
        'Checkout Failed',
        err instanceof Error ? err.message : 'Could not complete order.'
      );
    }
  };

  return (
    <View style={{ flex: 1, backgroundColor: theme.colors.background }}>
      {/* Header */}
      <View
        style={{
          backgroundColor: theme.colors.primary,
          paddingTop: 48,
          paddingBottom: 16,
          paddingHorizontal: 16,
        }}
      >
        <Text style={{ color: '#FFFFFF', fontSize: 22, fontWeight: '700' }}>Shopping Cart</Text>
        <Text style={{ color: 'rgba(255,255,255,0.85)', fontSize: 13, marginTop: 2 }}>
          {totals.totalQuantity} {totals.totalQuantity === 1 ? 'item' : 'items'} in your cart
        </Text>
      </View>

      {items.length === 0 ? (
        <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center', padding: 24 }}>
          <MaterialCommunityIcons
            name="cart-outline"
            size={72}
            color={theme.colors.onSurfaceVariant}
          />
          <Text
            style={{
              fontSize: 19,
              fontWeight: '700',
              color: theme.colors.onBackground,
              marginTop: 14,
            }}
          >
            Your cart is empty
          </Text>
          <Text
            style={{
              fontSize: 14,
              color: theme.colors.onSurfaceVariant,
              textAlign: 'center',
              marginTop: 6,
              marginBottom: 20,
            }}
          >
            Explore flash deals and top-rated items to start building your order.
          </Text>
          <Button
            mode="contained"
            icon="storefront"
            onPress={() => router.push('/(app)/(tabs)/home')}
          >
            Browse Products
          </Button>
        </View>
      ) : (
        <ScrollView contentContainerStyle={{ padding: 16, paddingBottom: 32 }}>
          {/* Cart Items */}
          {items.map((item) => {
            const unitDiscounted = item.price * (1 - (item.discountPercentage || 0) / 100);
            return (
              <Card
                key={item.productId}
                style={{
                  marginBottom: 12,
                  backgroundColor: theme.colors.surface,
                  borderRadius: 12,
                }}
                elevation={2}
              >
                <View style={{ flexDirection: 'row', padding: 12, alignItems: 'center' }}>
                  <TouchableOpacity
                    onPress={() => router.push(`/(app)/product/${item.productId}`)}
                  >
                    <Image
                      source={{ uri: item.thumbnail }}
                      style={{ width: 76, height: 76, borderRadius: 10, backgroundColor: '#F1F3F4' }}
                      resizeMode="cover"
                    />
                  </TouchableOpacity>
                  <View style={{ flex: 1, marginLeft: 12 }}>
                    <Text
                      numberOfLines={2}
                      style={{ fontSize: 14, fontWeight: '700', color: theme.colors.onSurface }}
                    >
                      {item.title}
                    </Text>
                    <Text
                      style={{
                        fontSize: 15,
                        fontWeight: '700',
                        color: theme.colors.primary,
                        marginTop: 4,
                      }}
                    >
                      ${unitDiscounted.toFixed(2)}
                    </Text>
                    <View
                      style={{
                        flexDirection: 'row',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        marginTop: 6,
                      }}
                    >
                      <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                        <IconButton
                          icon="minus"
                          size={16}
                          mode="outlined"
                          onPress={() => updateQuantity(item.productId, item.quantity - 1)}
                        />
                        <Text
                          style={{
                            fontWeight: '700',
                            marginHorizontal: 8,
                            color: theme.colors.onSurface,
                          }}
                        >
                          {item.quantity}
                        </Text>
                        <IconButton
                          icon="plus"
                          size={16}
                          mode="outlined"
                          disabled={item.quantity >= item.stock}
                          onPress={() => updateQuantity(item.productId, item.quantity + 1)}
                        />
                      </View>
                      <IconButton
                        icon="trash-can-outline"
                        iconColor={theme.colors.error}
                        size={20}
                        onPress={() => removeFromCart(item.productId)}
                      />
                    </View>
                  </View>
                </View>
              </Card>
            );
          })}

          {/* Promo Code Card */}
          <Card
            style={{
              marginTop: 4,
              marginBottom: 14,
              backgroundColor: theme.colors.surface,
              borderRadius: 12,
              padding: 14,
            }}
          >
            <Text style={{ fontSize: 15, fontWeight: '700', color: theme.colors.onSurface }}>
              Promo Code
            </Text>
            <Text style={{ fontSize: 12, color: theme.colors.onSurfaceVariant, marginBottom: 8 }}>
              Try: WELCOME10, GROUP7, or SAVE20
            </Text>
            {coupon ? (
              <View
                style={{
                  flexDirection: 'row',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                }}
              >
                <Chip icon="ticket-percent" onClose={removeCoupon}>
                  {`${coupon.code} (-${coupon.discountPercent}%)`}
                </Chip>
              </View>
            ) : (
              <View style={{ flexDirection: 'row', gap: 8, alignItems: 'center' }}>
                <PaperTextInput
                  mode="outlined"
                  placeholder="Enter voucher code"
                  value={couponInput}
                  onChangeText={setCouponInput}
                  autoCapitalize="characters"
                  style={{ flex: 1, height: 44 }}
                />
                <Button mode="contained-tonal" onPress={handleApplyCoupon}>
                  Apply
                </Button>
              </View>
            )}
            {couponFeedback ? (
              <Text
                style={{
                  marginTop: 6,
                  fontSize: 12,
                  color: couponFeedback.ok ? theme.colors.tertiary : theme.colors.error,
                }}
              >
                {couponFeedback.text}
              </Text>
            ) : null}
          </Card>

          {/* Order Summary Card */}
          <Card
            style={{
              backgroundColor: theme.colors.surface,
              borderRadius: 12,
              padding: 16,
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
              Order Summary
            </Text>

            <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginBottom: 6 }}>
              <Text style={{ color: theme.colors.onSurfaceVariant }}>Subtotal</Text>
              <Text style={{ color: theme.colors.onSurface }}>${totals.subtotal.toFixed(2)}</Text>
            </View>

            {totals.productDiscount > 0 && (
              <View
                style={{ flexDirection: 'row', justifyContent: 'space-between', marginBottom: 6 }}
              >
                <Text style={{ color: theme.colors.tertiary }}>Item Discounts</Text>
                <Text style={{ color: theme.colors.tertiary }}>
                  -${totals.productDiscount.toFixed(2)}
                </Text>
              </View>
            )}

            {totals.couponDiscount > 0 && (
              <View
                style={{ flexDirection: 'row', justifyContent: 'space-between', marginBottom: 6 }}
              >
                <Text style={{ color: theme.colors.tertiary }}>
                  Promo ({coupon?.code})
                </Text>
                <Text style={{ color: theme.colors.tertiary }}>
                  -${totals.couponDiscount.toFixed(2)}
                </Text>
              </View>
            )}

            <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginBottom: 10 }}>
              <Text style={{ color: theme.colors.onSurfaceVariant }}>
                Shipping {totals.shippingFee === 0 ? '(Free over $50)' : ''}
              </Text>
              <Text style={{ color: theme.colors.onSurface }}>
                {totals.shippingFee === 0 ? 'FREE' : `$${totals.shippingFee.toFixed(2)}`}
              </Text>
            </View>

            <Divider style={{ marginBottom: 10 }} />

            <View
              style={{
                flexDirection: 'row',
                justifyContent: 'space-between',
                alignItems: 'center',
                marginBottom: 16,
              }}
            >
              <Text style={{ fontSize: 17, fontWeight: '700', color: theme.colors.onSurface }}>
                Total
              </Text>
              <Text style={{ fontSize: 21, fontWeight: '800', color: theme.colors.primary }}>
                ${totals.finalTotal.toFixed(2)}
              </Text>
            </View>

            <Button
              mode="contained"
              icon="lock-check"
              onPress={openCheckoutModal}
              contentStyle={{ paddingVertical: 6 }}
            >
              Instant Express Checkout →
            </Button>
          </Card>
        </ScrollView>
      )}

      {/* Checkout Modal */}
      <Portal>
        <Modal
          visible={checkoutVisible}
          onDismiss={() => setCheckoutVisible(false)}
          contentContainerStyle={{
            backgroundColor: theme.colors.surface,
            margin: 20,
            padding: 20,
            borderRadius: 16,
          }}
        >
          <Text style={{ fontSize: 19, fontWeight: '700', marginBottom: 12 }}>
            Confirm Order Details
          </Text>
          <PaperTextInput
            mode="outlined"
            label="Recipient Full Name"
            value={recipientName}
            onChangeText={setRecipientName}
            style={{ marginBottom: 10 }}
          />
          <PaperTextInput
            mode="outlined"
            label="Delivery Address"
            value={shippingAddress}
            onChangeText={setShippingAddress}
            multiline
            numberOfLines={2}
            style={{ marginBottom: 12 }}
          />
          <Text style={{ fontSize: 13, fontWeight: '600', marginBottom: 8 }}>Payment Method</Text>
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginBottom: 16 }}>
            {['Cash on Delivery', 'GCash / E-Wallet', 'Credit / Debit Card'].map((method) => (
              <Chip
                key={method}
                selected={paymentMethod === method}
                onPress={() => setPaymentMethod(method)}
              >
                {method}
              </Chip>
            ))}
          </View>
          <View
            style={{
              flexDirection: 'row',
              justifyContent: 'space-between',
              marginBottom: 16,
            }}
          >
            <Text style={{ fontWeight: '700' }}>Amount Payable:</Text>
            <Text style={{ fontWeight: '800', color: theme.colors.primary, fontSize: 17 }}>
              ${totals.finalTotal.toFixed(2)}
            </Text>
          </View>
          <View style={{ flexDirection: 'row', justifyContent: 'flex-end', gap: 8 }}>
            <Button onPress={() => setCheckoutVisible(false)} disabled={isCheckingOut}>
              Cancel
            </Button>
            <Button
              mode="contained"
              loading={isCheckingOut}
              disabled={isCheckingOut}
              onPress={handlePlaceOrder}
            >
              Place Order
            </Button>
          </View>
        </Modal>

        {/* Order Confirmation Modal */}
        <Modal
          visible={confirmedOrderId !== null}
          onDismiss={() => setConfirmedOrderId(null)}
          contentContainerStyle={{
            backgroundColor: theme.colors.surface,
            margin: 24,
            padding: 24,
            borderRadius: 16,
            alignItems: 'center',
          }}
        >
          <MaterialCommunityIcons name="check-circle" size={64} color="#2E7D32" />
          <Text style={{ fontSize: 20, fontWeight: '800', marginTop: 12 }}>
            Order Placed Successfully!
          </Text>
          <Text style={{ fontSize: 14, color: theme.colors.onSurfaceVariant, marginTop: 6 }}>
            Order Reference: #{confirmedOrderId}
          </Text>
          <Text style={{ fontSize: 15, fontWeight: '700', marginTop: 4, marginBottom: 18 }}>
            Total Paid: ${confirmedTotal.toFixed(2)}
          </Text>
          <Button
            mode="contained"
            onPress={() => {
              setConfirmedOrderId(null);
              router.push('/(app)/(tabs)/profile');
            }}
            style={{ width: '100%', marginBottom: 8 }}
          >
            View Order History
          </Button>
          <Button
            mode="text"
            onPress={() => {
              setConfirmedOrderId(null);
              router.push('/(app)/(tabs)/home');
            }}
          >
            Continue Shopping
          </Button>
        </Modal>
      </Portal>
    </View>
  );
}
