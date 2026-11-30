import React, { useState, useEffect } from 'react';
import {
  View,
  ScrollView,
  Image,
  TouchableOpacity,
  StyleSheet,
  useWindowDimensions,
} from 'react-native';
import { useRouter } from 'expo-router';
import {
  Text,
  Surface,
  Button,
  IconButton,
  Checkbox,
  Divider,
  TextInput,
  Chip,
  Snackbar,
  useTheme,
  Icon,
} from 'react-native-paper';
import { useCart } from '@/context/CartContext';
import { formatPHP } from '@/utils/currency';

const QUICK_PROMOS = ['WELCOME10', 'GROUP7', 'SAVE20'];

export default function CartScreen() {
  const router = useRouter();
  const theme = useTheme();
  const { width } = useWindowDimensions();
  const isWide = width >= 860;

  const cart = useCart() as any;
  const items: any[] = Array.isArray(cart.items) ? cart.items : [];
  const { updateQuantity, removeFromCart } = cart;

  // Track which product IDs are selected for checkout (default: all selected)
  const [selectedIds, setSelectedIds] = useState<number[]>([]);
  const [promoInput, setPromoInput] = useState('');
  const [appliedCode, setAppliedCode] = useState<string | null>(cart.promoCode || null);
  const [deliveryMode, setDeliveryMode] = useState<'standard' | 'express'>('standard');
  const [snackbarMsg, setSnackbarMsg] = useState('');

  // Automatically select newly added items while preserving unchecked items
  useEffect(() => {
    setSelectedIds((prev) => {
      const currentIds = items.map((entry, idx) => Number(entry.productId ?? entry.product?.id ?? entry.id ?? idx + 1));
      if (prev.length === 0 && currentIds.length > 0) return currentIds;
      const stillInCart = prev.filter((id) => currentIds.includes(id));
      const brandNew = currentIds.filter((id) => !prev.includes(id));
      return [...stillInCart, ...brandNew];
    });
  }, [items]);

  const toggleSelect = (id: number) => {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const allSelected = items.length > 0 && selectedIds.length === items.length;
  const toggleSelectAll = () => {
    if (allSelected) {
      setSelectedIds([]);
    } else {
      setSelectedIds(items.map((entry, idx) => Number(entry.productId ?? entry.product?.id ?? entry.id ?? idx + 1)));
    }
  };

  const selectedEntries = items.filter((entry) =>
    selectedIds.includes(Number(entry.productId ?? entry.product?.id ?? entry.id))
  );

  const selectedSubtotal = selectedEntries.reduce((sum, entry) => {
    const p = entry.product || entry;
    const unit = p.price * (1 - (p.discountPercentage || 0) / 100);
    return sum + unit * (entry.quantity || 1);
  }, 0);

  const selectedCount = selectedEntries.reduce((sum, entry) => sum + (entry.quantity || 1), 0);

  const discountAmount =
    appliedCode === 'WELCOME10'
      ? selectedSubtotal * 0.1
      : appliedCode === 'GROUP7'
      ? selectedSubtotal * 0.15
      : appliedCode === 'SAVE20' && selectedSubtotal >= 100
      ? 20
      : 0;

  const shippingFee =
    selectedSubtotal === 0
      ? 0
      : deliveryMode === 'express'
      ? 9.99
      : selectedSubtotal >= 75
      ? 0
      : 4.99;

  const finalSelectedTotal = Math.max(0, selectedSubtotal - discountAmount + shippingFee);

  const handleApplyPromo = (codeRaw: string) => {
    const code = codeRaw.trim().toUpperCase();
    if (!code) return;
    if (QUICK_PROMOS.includes(code)) {
      setAppliedCode(code);
      cart.applyPromoCode?.(code);
      setSnackbarMsg(`Promo ${code} applied!`);
    } else {
      setSnackbarMsg('Invalid promo code. Try WELCOME10, GROUP7, or SAVE20.');
    }
  };

  const handleProceedCheckout = () => {
    if (selectedIds.length === 0) {
      setSnackbarMsg('Please check at least 1 item to checkout.');
      return;
    }
    router.push({
      pathname: '/checkout' as any,
      params: {
        selectedIds: selectedIds.join(','),
        deliveryMode,
        promo: appliedCode || '',
      },
    });
  };

  if (items.length === 0) {
    return (
      <View style={[styles.emptyContainer, { backgroundColor: theme.colors.background }]}>
        <View style={[styles.emptyOrb, { backgroundColor: theme.colors.primaryContainer }]}>
          <Icon source="shopping-outline" size={44} color={theme.colors.primary} />
        </View>
        <Text variant="headlineSmall" style={{ fontWeight: '900', marginTop: 14 }}>
          Your bag is empty
        </Text>
        <Text
          variant="bodyMedium"
          style={{ color: theme.colors.onSurfaceVariant, textAlign: 'center', marginTop: 6, maxWidth: 290 }}
        >
          Add multiple items to your bag—you can check out one item at a time while keeping the rest saved!
        </Text>
        <Button
          mode="contained"
          style={{ marginTop: 18, borderRadius: 14 }}
          onPress={() => router.push('/(app)/(tabs)/home')}
        >
          Start Shopping
        </Button>
      </View>
    );
  }

  return (
    <View style={{ flex: 1, backgroundColor: theme.colors.background }}>
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{
          padding: 16,
          paddingBottom: 110,
          maxWidth: 1240,
          width: '100%',
          alignSelf: 'center',
        }}
      >
        <View style={{ flexDirection: isWide ? 'row' : 'column', gap: 16 }}>
          {/* Left Column: Selectable Bag Items */}
          <View style={{ flex: isWide ? 1.4 : undefined, gap: 12 }}>
            {/* Select All Bar */}
            <Surface
              elevation={1}
              style={[styles.selectAllBar, { backgroundColor: theme.colors.surface }]}
            >
              <TouchableOpacity
                onPress={toggleSelectAll}
                style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}
              >
                <Checkbox
                  status={allSelected ? 'checked' : selectedIds.length > 0 ? 'indeterminate' : 'unchecked'}
                  onPress={toggleSelectAll}
                />
                <Text variant="titleSmall" style={{ fontWeight: '800' }}>
                  Select All ({selectedIds.length}/{items.length} selected)
                </Text>
              </TouchableOpacity>
              <Text variant="labelSmall" style={{ color: theme.colors.onSurfaceVariant }}>
                Unchecked items stay in bag
              </Text>
            </Surface>

            {/* Item Cards with Individual Checkboxes */}
            {items.map((entry, idx) => {
              const product = entry.product || entry;
              const itemId = Number(entry.productId ?? product.id ?? idx + 1);
              const isChecked = selectedIds.includes(itemId);
              const unitPrice = product.price * (1 - (product.discountPercentage || 0) / 100);

              return (
                <Surface
                  key={`cart-item-${itemId}-${idx}`}
                  elevation={1}
                  style={[
                    styles.itemCard,
                    {
                      backgroundColor: theme.colors.surface,
                      borderColor: isChecked ? theme.colors.primary : theme.colors.outlineVariant,
                      opacity: isChecked ? 1 : 0.72,
                    },
                  ]}
                >
                  <Checkbox
                    status={isChecked ? 'checked' : 'unchecked'}
                    onPress={() => toggleSelect(itemId)}
                  />

                  <TouchableOpacity
                    onPress={() => router.push(`/(app)/product/${itemId}` as any)}
                    style={{ flexDirection: 'row', alignItems: 'center', gap: 12, flex: 1 }}
                  >
                    <Image source={{ uri: product.thumbnail }} style={styles.thumb} />
                    <View style={{ flex: 1 }}>
                      <Text variant="titleSmall" numberOfLines={2} style={{ fontWeight: '700' }}>
                        {product.title}
                      </Text>
                      <Text
                        variant="titleMedium"
                        style={{ color: theme.colors.primary, fontWeight: '900', marginTop: 4 }}
                      >
                        {formatPHP(unitPrice * (entry.quantity || 1))}
                      </Text>
                      {!isChecked && (
                        <Text style={{ fontSize: 11, color: theme.colors.onSurfaceVariant, marginTop: 2 }}>
                          Saved for next checkout
                        </Text>
                      )}
                    </View>
                  </TouchableOpacity>

                  {/* Quantity Stepper & Delete */}
                  <View style={{ alignItems: 'flex-end', gap: 4 }}>
                    <IconButton
                      icon="delete-outline"
                      size={18}
                      style={{ margin: 0 }}
                      onPress={() => removeFromCart(itemId)}
                    />
                    <View style={[styles.qtyBox, { backgroundColor: theme.colors.surfaceVariant }]}>
                      <TouchableOpacity
                        onPress={() =>
                          entry.quantity > 1
                            ? updateQuantity(itemId, entry.quantity - 1)
                            : removeFromCart(itemId)
                        }
                        style={styles.qtyBtn}
                      >
                        <Text style={{ fontWeight: '900', fontSize: 15 }}>−</Text>
                      </TouchableOpacity>
                      <Text style={{ fontWeight: '800', paddingHorizontal: 8 }}>
                        {entry.quantity}
                      </Text>
                      <TouchableOpacity
                        onPress={() => updateQuantity(itemId, entry.quantity + 1)}
                        style={styles.qtyBtn}
                      >
                        <Text style={{ fontWeight: '900', fontSize: 15 }}>+</Text>
                      </TouchableOpacity>
                    </View>
                  </View>
                </Surface>
              );
            })}
          </View>

          {/* Right Column: Selected Items Checkout Summary */}
          <Surface
            elevation={1}
            style={[
              styles.summaryCard,
              {
                flex: isWide ? 1 : undefined,
                backgroundColor: theme.colors.surface,
              },
            ]}
          >
            <Text variant="titleMedium" style={{ fontWeight: '900' }}>
              Selected Order Summary
            </Text>
            <Text variant="bodySmall" style={{ color: theme.colors.onSurfaceVariant, marginTop: 2 }}>
              Checking out {selectedCount} {selectedCount === 1 ? 'item' : 'items'} •{' '}
              {items.length - selectedIds.length} remaining in bag
            </Text>

            {/* Delivery Speed Toggle */}
            <View style={{ flexDirection: 'row', gap: 8, marginTop: 14 }}>
              <Chip
                selected={deliveryMode === 'standard'}
                icon="truck-outline"
                onPress={() => setDeliveryMode('standard')}
                style={{ flex: 1 }}
              >
                Standard
              </Chip>
              <Chip
                selected={deliveryMode === 'express'}
                icon="lightning-bolt"
                onPress={() => setDeliveryMode('express')}
                style={{ flex: 1 }}
              >
                Express (+₱560)
              </Chip>
            </View>

            {/* Promo Input */}
            <View style={{ flexDirection: 'row', gap: 8, marginTop: 14, alignItems: 'center' }}>
              <TextInput
                mode="outlined"
                dense
                placeholder="Promo code"
                value={promoInput}
                onChangeText={setPromoInput}
                style={{ flex: 1 }}
              />
              <Button mode="contained-tonal" onPress={() => handleApplyPromo(promoInput)}>
                Apply
              </Button>
            </View>

            <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 6, marginTop: 8 }}>
              {QUICK_PROMOS.map((code) => (
                <Chip
                  key={code}
                  compact
                  selected={appliedCode === code}
                  onPress={() => handleApplyPromo(code)}
                >
                  {code}
                </Chip>
              ))}
            </View>

            <Divider style={{ marginVertical: 14 }} />

            <View style={styles.priceRow}>
              <Text variant="bodyMedium" style={{ color: theme.colors.onSurfaceVariant }}>
                Selected Subtotal ({selectedCount} items)
              </Text>
              <Text variant="bodyMedium" style={{ fontWeight: '700' }}>
                {formatPHP(selectedSubtotal)}
              </Text>
            </View>

            {discountAmount > 0 && (
              <View style={styles.priceRow}>
                <Text variant="bodyMedium" style={{ color: theme.colors.primary }}>
                  Voucher ({appliedCode})
                </Text>
                <Text variant="bodyMedium" style={{ color: theme.colors.primary, fontWeight: '800' }}>
                  -{formatPHP(discountAmount)}
                </Text>
              </View>
            )}

            <View style={styles.priceRow}>
              <Text variant="bodyMedium" style={{ color: theme.colors.onSurfaceVariant }}>
                Shipping
              </Text>
              <Text variant="bodyMedium" style={{ fontWeight: '700' }}>
                {shippingFee === 0 ? 'FREE' : `$${shippingFee.toFixed(2)}`}
              </Text>
            </View>

            <Divider style={{ marginVertical: 10 }} />

            <View style={styles.priceRow}>
              <Text variant="titleMedium" style={{ fontWeight: '900' }}>
                Checkout Total
              </Text>
              <Text variant="headlineSmall" style={{ fontWeight: '900', color: theme.colors.primary }}>
                {formatPHP(finalSelectedTotal)}
              </Text>
            </View>

            <Button
              mode="contained"
              icon="arrow-right"
              contentStyle={{ flexDirection: 'row-reverse', paddingVertical: 6 }}
              style={{ marginTop: 14, borderRadius: 14 }}
              disabled={selectedIds.length === 0}
              onPress={handleProceedCheckout}
            >
              {selectedIds.length === 0
                ? 'Select Items to Checkout'
                : `Checkout Selected (${selectedIds.length})`}
            </Button>
          </Surface>
        </View>
      </ScrollView>

      <Snackbar
        visible={!!snackbarMsg}
        onDismiss={() => setSnackbarMsg('')}
        duration={2000}
        wrapperStyle={{ bottom: 86, zIndex: 90 }}
      >
        {snackbarMsg}
      </Snackbar>
    </View>
  );
}

const styles = StyleSheet.create({
  emptyContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 24,
  },
  emptyOrb: {
    width: 84,
    height: 84,
    borderRadius: 42,
    alignItems: 'center',
    justifyContent: 'center',
  },
  selectAllBar: {
    borderRadius: 16,
    paddingHorizontal: 12,
    paddingVertical: 8,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    flexWrap: 'wrap',
    gap: 6,
  },
  itemCard: {
    borderRadius: 18,
    padding: 12,
    borderWidth: 1.5,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  thumb: {
    width: 64,
    height: 64,
    borderRadius: 12,
    backgroundColor: '#F1F5F9',
  },
  qtyBox: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: 10,
    paddingHorizontal: 4,
    paddingVertical: 2,
  },
  qtyBtn: {
    paddingHorizontal: 8,
    paddingVertical: 2,
  },
  summaryCard: {
    borderRadius: 20,
    padding: 18,
    alignSelf: 'flex-start',
    width: '100%',
  },
  priceRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginVertical: 3,
  },
});
