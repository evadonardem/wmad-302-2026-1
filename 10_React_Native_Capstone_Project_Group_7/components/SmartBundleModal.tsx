import React, { useState, useEffect } from 'react';
import { View, Image, ScrollView, StyleSheet } from 'react-native';
import {
  Modal,
  Portal,
  Text,
  Button,
  IconButton,
  useTheme,
  Chip,
  Surface,
  ActivityIndicator,
  Icon,
} from 'react-native-paper';
import { productApi } from '@/services/productApi';
import { useCart } from '@/context/CartContext';
import { Product } from '@/types/product';

interface Props {
  visible: boolean;
  onDismiss: () => void;
  onBundleAdded?: (msg: string) => void;
}

const SCENARIOS = [
  { key: 'wfh', label: '💻 WFH Desk Setup', queries: ['laptop', 'mouse', 'watch'] },
  { key: 'glow', label: '✨ Self-Care & Glow', queries: ['skincare', 'fragrance', 'beauty'] },
  { key: 'travel', label: '✈️ Weekend Travel', queries: ['bag', 'shoes', 'sunglasses'] },
] as const;

export function SmartBundleModal({ visible, onDismiss, onBundleAdded }: Props) {
  const theme = useTheme();
  const cart = useCart() as any;
  const { addToCart } = cart;
  const applyPromoSafe = (code: string) => (cart.applyPromoCode || cart.applyPromo || cart.setPromoCode || (() => {}))(code);
  const [selectedKey, setSelectedKey] = useState<'wfh' | 'glow' | 'travel'>('wfh');
  const [bundleItems, setBundleItems] = useState<Product[]>([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!visible) return;
    const scenario = SCENARIOS.find((s) => s.key === selectedKey) || SCENARIOS[0];
    let active = true;
    setLoading(true);

    Promise.all(
      scenario.queries.map((q) =>
        productApi
          .searchProducts(q, { limit: 3, skip: 0 })
          .then((r) => (Array.isArray(r?.products) && r.products[0] ? r.products[0] : null))
          .catch(() => null)
      )
    )
      .then((res) => {
        if (active) setBundleItems(res.filter((p): p is Product => p !== null));
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [visible, selectedKey]);

  const rawTotal = bundleItems.reduce((sum, p) => sum + p.price, 0);
  const bundlePrice = rawTotal * 0.88; // 12% extra bundle savings

  const handleAddBundle = () => {
    bundleItems.forEach((p) => addToCart(p, 1));
    applyPromoSafe('GROUP7');
    onBundleAdded?.(`🎉 Added ${bundleItems.length}-item Smart Bundle + 15% VIP Voucher!`);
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
            <Icon source="auto-fix" size={24} color="#EE4D2D" />
            <Text variant="titleLarge" style={{ fontWeight: '900' }}>
              AI Smart Bundle Builder
            </Text>
          </View>
          <IconButton icon="close" size={22} onPress={onDismiss} />
        </View>

        <Text variant="bodyMedium" style={{ color: theme.colors.onSurfaceVariant, marginBottom: 12 }}>
          Pick a lifestyle kit and get a curated 3-item combo with instant bundle savings:
        </Text>

        <View style={styles.chipRow}>
          {SCENARIOS.map((s) => (
            <Chip
              key={s.key}
              selected={selectedKey === s.key}
              onPress={() => setSelectedKey(s.key)}
            >
              {s.label}
            </Chip>
          ))}
        </View>

        {loading ? (
          <View style={styles.center}>
            <ActivityIndicator size="large" />
            <Text style={{ marginTop: 8 }}>Curating your 3-piece bundle...</Text>
          </View>
        ) : (
          <ScrollView style={{ maxHeight: 310, marginVertical: 12 }} contentContainerStyle={{ gap: 8 }}>
            {bundleItems.map((item, idx) => (
              <Surface
                key={item.id}
                elevation={1}
                style={[styles.itemRow, { backgroundColor: theme.colors.surfaceVariant }]}
              >
                <Image source={{ uri: item.thumbnail }} style={styles.thumb} />
                <View style={{ flex: 1 }}>
                  <Text variant="labelSmall" style={{ color: '#EE4D2D', fontWeight: '800' }}>
                    ITEM #{idx + 1} • {item.category.toUpperCase()}
                  </Text>
                  <Text variant="titleSmall" numberOfLines={1} style={{ fontWeight: '700' }}>
                    {item.title}
                  </Text>
                </View>
                <Text variant="titleSmall" style={{ fontWeight: '800' }}>
                  ${item.price.toFixed(2)}
                </Text>
              </Surface>
            ))}
          </ScrollView>
        )}

        {!loading && bundleItems.length > 0 && (
          <Surface elevation={2} style={styles.summaryBox}>
            <View>
              <Text variant="labelSmall" style={{ textDecorationLine: 'line-through', color: '#6B7280' }}>
                Regular Total: ${rawTotal.toFixed(2)}
              </Text>
              <Text variant="titleMedium" style={{ fontWeight: '900', color: '#EE4D2D' }}>
                Bundle Deal: ${bundlePrice.toFixed(2)} (Save 12%+)
              </Text>
            </View>
            <Button mode="contained" icon="cart-plus" onPress={handleAddBundle}>
              Add All 3
            </Button>
          </Surface>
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
  chipRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  center: {
    paddingVertical: 40,
    alignItems: 'center',
  },
  itemRow: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 10,
    borderRadius: 12,
    gap: 10,
  },
  thumb: {
    width: 48,
    height: 48,
    borderRadius: 8,
  },
  summaryBox: {
    padding: 14,
    borderRadius: 14,
    backgroundColor: '#FFF8E1',
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
});
