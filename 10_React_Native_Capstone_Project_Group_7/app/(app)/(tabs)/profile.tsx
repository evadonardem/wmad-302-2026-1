import React, { useState } from 'react';
import {
  View,
  ScrollView,
  Pressable,
  Image,
  StyleSheet,
  useWindowDimensions,
} from 'react-native';
import { useRouter } from 'expo-router';
import {
  Text,
  Surface,
  Button,
  Chip,
  Divider,
  TextInput,
  Modal,
  Portal,
  Snackbar,
  useTheme,
  Icon,
} from 'react-native-paper';
import { useAuth } from '@/context/AuthContext';
import { useCart } from '@/context/CartContext';
import { useMarketplace } from '@/context/MarketplaceContext';
import { formatPHP } from '@/utils/currency';

export default function ProfileScreen() {
  const router = useRouter();
  const theme = useTheme();
  const { width } = useWindowDimensions();
  const isWide = width >= 860;

  const { user, logout } = useAuth();
  const { addToCart } = useCart();
  const mkt = useMarketplace() as any;

  const orders: any[] = Array.isArray(mkt.orders) ? mkt.orders : [];
  const wishlist: number[] = Array.isArray(mkt.wishlist)
    ? mkt.wishlist
    : Array.isArray(mkt.wishlistIds)
    ? mkt.wishlistIds
    : [];

  const [orderTab, setOrderTab] = useState<'all' | 'active' | 'delivered'>('all');
  const [expandedOrder, setExpandedOrder] = useState<string | null>(null);
  const [editModal, setEditModal] = useState(false);
  const [shippingCity, setShippingCity] = useState('Makati City, Metro Manila');
  const [phoneNum, setPhoneNum] = useState('+63 917 842 1094');
  const [snackbarMsg, setSnackbarMsg] = useState('');

  const totalSpent = orders.reduce(
    (sum, o) => sum + Number(o?.total ?? o?.finalTotal ?? o?.grandTotal ?? 0),
    0
  );

  const filteredOrders = orders.filter((o) => {
    const status = String(o?.status || 'Processing').toLowerCase();
    if (orderTab === 'delivered') return status.includes('deliver') || status.includes('complete');
    if (orderTab === 'active') return !status.includes('deliver') && !status.includes('complete');
    return true;
  });

  const handleReorder = (order: any) => {
    const items = Array.isArray(order?.items) ? order.items : [];
    items.forEach((entry: any) => {
      const prod = entry.product || entry;
      if (prod?.id) addToCart(prod, entry.quantity || 1);
    });
    setSnackbarMsg('Items added back to your bag!');
  };

  return (
    <View style={{ flex: 1, backgroundColor: theme.colors.background }}>
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{
          padding: 14, paddingTop: 52,
          maxWidth: 1180,
          width: '100%',
          alignSelf: 'center',
          gap: 14,
          paddingBottom: 32,
        }}
      >
        {/* Top Member Card + Clean Non-Overlapping Stats Row */}
        <View style={{ flexDirection: isWide ? 'row' : 'column', gap: 14 }}>
          {/* Soft Muted Slate Member Card (Not pure black, not pure white) */}
          <Surface
            elevation={1}
            style={[
              styles.memberCard,
              {
                flex: isWide ? 1.3 : undefined,
                backgroundColor: '#3D6B67',
              },
            ]}
          >
            <View style={styles.memberTop}>
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12, flex: 1 }}>
                {user?.image ? (
                  <Image source={{ uri: user.image }} style={styles.avatarImg} />
                ) : (
                  <View style={styles.avatarFallback}>
                    <Text style={{ color: '#3D6B67', fontWeight: '800', fontSize: 18 }}>
                      {(user?.firstName?.[0] || 'E').toUpperCase()}
                    </Text>
                  </View>
                )}
                <View style={{ flex: 1 }}>
                  <View style={styles.tierBadge}>
                    <Icon source="star-four-points" size={12} color="#E2D2B5" />
                    <Text style={{ color: '#E2D2B5', fontSize: 10, fontWeight: '700' }}>
                      VERIFIED MEMBER
                    </Text>
                  </View>
                  <Text
                    variant="titleLarge"
                    numberOfLines={1}
                    style={{ color: '#F1F5F9', fontWeight: '800', marginTop: 2 }}
                  >
                    {user ? `${user.firstName} ${user.lastName}` : 'Emily Johnson'}
                  </Text>
                  <Text variant="bodySmall" numberOfLines={1} style={{ color: '#CBD5E1' }}>
                    {user?.email || 'emily.johnson@x.dummyjson.com'}
                  </Text>
                </View>
              </View>

              <Button
                mode="outlined"
                compact
                textColor="#E2E8F0"
                style={{ borderColor: 'rgba(226,232,240,0.4)' }}
                onPress={() => setEditModal(true)}
              >
                Edit
              </Button>
            </View>

            <Divider style={{ backgroundColor: 'rgba(255,255,255,0.14)', marginVertical: 12 }} />

            <View style={{ gap: 6 }}>
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
                <Icon source="map-marker-outline" size={15} color="#A7C4D4" />
                <Text variant="bodySmall" style={{ color: '#E2E8F0' }}>
                  {shippingCity}
                </Text>
              </View>
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
                <Icon source="phone-outline" size={15} color="#A7C4D4" />
                <Text variant="bodySmall" style={{ color: '#E2E8F0' }}>
                  {phoneNum}
                </Text>
              </View>
            </View>
          </Surface>

          {/* Clean 2x2 Stats Grid (Explicit rows so cards NEVER overlap!) */}
          <View style={{ flex: isWide ? 1 : undefined, gap: 10 }}>
            <View style={{ flexDirection: 'row', gap: 10 }}>
              <Surface elevation={1} style={[styles.statBox, { backgroundColor: theme.colors.surface }]}>
                <Icon source="package-variant-closed" size={20} color={theme.colors.primary} />
                <Text variant="titleLarge" style={{ fontWeight: '800', marginTop: 4 }}>
                  {orders.length}
                </Text>
                <Text variant="labelSmall" style={{ color: theme.colors.onSurfaceVariant }}>
                  Orders
                </Text>
              </Surface>

              <Surface elevation={1} style={[styles.statBox, { backgroundColor: theme.colors.surface }]}>
                <Icon source="wallet-outline" size={20} color={theme.colors.secondary} />
                <Text variant="titleLarge" style={{ fontWeight: '800', marginTop: 4 }}>
                  {formatPHP(totalSpent)}
                </Text>
                <Text variant="labelSmall" style={{ color: theme.colors.onSurfaceVariant }}>
                  Total Spent
                </Text>
              </Surface>
            </View>

            <View style={{ flexDirection: 'row', gap: 10 }}>
              <Surface elevation={1} style={[styles.statBox, { backgroundColor: theme.colors.surface }]}>
                <Icon source="heart-outline" size={20} color={theme.colors.primary} />
                <Text variant="titleLarge" style={{ fontWeight: '800', marginTop: 4 }}>
                  {orders.length * 120 + 50}
                </Text>
                <Text variant="labelSmall" style={{ color: theme.colors.onSurfaceVariant }}>
                  Reward Pts
                </Text>
              </Surface>

              <Pressable
                onPress={() => logout?.()}
                style={[
                  styles.statBox,
                  {
                    backgroundColor: '#F6EAEA',
                    borderWidth: 1,
                    borderColor: '#E5C6C6',
                  },
                ]}
              >
                <Icon source="logout" size={20} color="#B94A48" />
                <Text variant="titleMedium" style={{ fontWeight: '800', color: '#B94A48', marginTop: 4 }}>
                  Sign Out
                </Text>
                <Text variant="labelSmall" style={{ color: '#8C3B3A' }}>
                  Log out safely
                </Text>
              </Pressable>
            </View>
          </View>
        </View>

        {/* Order Tracker & Digital Receipts (Fits cleanly in narrow phones) */}
        <Surface elevation={1} style={[styles.ordersPanel, { backgroundColor: theme.colors.surface }]}>
          <Text variant="titleMedium" style={{ fontWeight: '800' }}>
            Order History & Receipts
          </Text>
          <Text variant="bodySmall" style={{ color: theme.colors.onSurfaceVariant, marginTop: 2 }}>
            Tap any order to view itemized details or reorder
          </Text>

          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={{ gap: 8, marginTop: 10 }}
          >
            {(['all', 'active', 'delivered'] as const).map((tab) => (
              <Chip
                key={tab}
                selected={orderTab === tab}
                onPress={() => setOrderTab(tab)}
              >
                {tab === 'all' ? 'All Orders' : tab === 'active' ? 'In Transit' : 'Delivered'}
              </Chip>
            ))}
          </ScrollView>

          {filteredOrders.length === 0 ? (
            <View style={styles.emptyOrders}>
              <Icon source="package-variant" size={38} color={theme.colors.primary} />
              <Text variant="titleSmall" style={{ fontWeight: '700', marginTop: 8 }}>
                No orders yet
              </Text>
              <Text
                variant="bodySmall"
                style={{ color: theme.colors.onSurfaceVariant, textAlign: 'center', marginTop: 4 }}
              >
                Completed checkouts will appear here with live tracking and receipts.
              </Text>
              <Button
                mode="contained"
                style={{ marginTop: 12 }}
                onPress={() => router.push('/(app)/(tabs)/home')}
              >
                Browse Products
              </Button>
            </View>
          ) : (
            <View style={{ gap: 10, marginTop: 12 }}>
              {filteredOrders.map((order, idx) => {
                const oid = String(order?.id || `ORD-${1000 + idx}`);
                const isExpanded = expandedOrder === oid;
                const orderItems = Array.isArray(order?.items) ? order.items : [];
                const orderTotal = Number(order?.total ?? order?.finalTotal ?? 0);
                const statusLabel = order?.status || 'Processing';

                return (
                  <Surface
                    key={oid}
                    elevation={0}
                    style={[
                      styles.orderCard,
                      {
                        backgroundColor: theme.colors.surfaceVariant,
                        borderColor: isExpanded ? theme.colors.primary : theme.colors.outlineVariant,
                      },
                    ]}
                  >
                    <Pressable onPress={() => setExpandedOrder(isExpanded ? null : oid)}>
                      <View style={styles.orderTopRow}>
                        <View style={{ flex: 1 }}>
                          <Text variant="labelSmall" style={{ color: theme.colors.primary, fontWeight: '700' }}>
                            #{oid} • {order?.date ? new Date(order.date).toLocaleDateString() : 'Today'}
                          </Text>
                          <Text variant="titleSmall" style={{ fontWeight: '800', marginTop: 2 }}>
                            {orderItems.length} {orderItems.length === 1 ? 'item' : 'items'} • {formatPHP(orderTotal)}
                          </Text>
                        </View>

                        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
                          <View style={[styles.statusPill, { backgroundColor: theme.colors.primaryContainer }]}>
                            <Text style={{ color: theme.colors.primary, fontWeight: '700', fontSize: 11 }}>
                              {statusLabel}
                            </Text>
                          </View>
                          <Icon
                            source={isExpanded ? 'chevron-up' : 'chevron-down'}
                            size={18}
                            color={theme.colors.onSurfaceVariant}
                          />
                        </View>
                      </View>
                    </Pressable>

                    {isExpanded && (
                      <View style={{ marginTop: 10 }}>
                        <Divider style={{ marginBottom: 8 }} />
                        {orderItems.map((entry: any, iIdx: number) => {
                          const p = entry.product || entry;
                          return (
                            <View key={`${oid}-item-${iIdx}`} style={styles.receiptItemRow}>
                              <Text variant="bodySmall" style={{ flex: 1 }}>
                                {entry.quantity || 1}x {p?.title || 'Item'}
                              </Text>
                              <Text variant="labelMedium" style={{ fontWeight: '700' }}>
                                {formatPHP(Number((p?.price || 0) * (entry.quantity || 1)))}
                              </Text>
                            </View>
                          );
                        })}

                        <View style={{ flexDirection: 'row', justifyContent: 'flex-end', marginTop: 10 }}>
                          <Button
                            mode="contained-tonal"
                            compact
                            icon="refresh"
                            onPress={() => handleReorder(order)}
                          >
                            Reorder Items
                          </Button>
                        </View>
                      </View>
                    )}
                  </Surface>
                );
              })}
            </View>
          )}
        </Surface>
      </ScrollView>

      {editModal && (
        <View style={{ position: "absolute", top: 0, left: 0, right: 0, bottom: 0, zIndex: 120, backgroundColor: theme.colors.background, padding: 20 }}>
          <View style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginBottom: 16 }}>
            <Text variant="headlineSmall" style={{ fontWeight: "900" }}>Edit Delivery Details</Text>
            <Button mode="text" onPress={() => setEditModal(false)}>Close</Button>
          </View>
          <TextInput mode="outlined" label="City / Region" value={shippingCity} onChangeText={setShippingCity} style={{ marginBottom: 12 }} />
          <TextInput mode="outlined" label="Contact Number" value={phoneNum} onChangeText={setPhoneNum} style={{ marginBottom: 18 }} />
          <Button mode="contained" contentStyle={{ paddingVertical: 6 }} onPress={() => { setEditModal(false); setSnackbarMsg("Saved delivery details!"); }}>
            Save Preferences
          </Button>
        </View>
      )}

      <Snackbar visible={!!snackbarMsg} onDismiss={() => setSnackbarMsg('')} duration={2000}>
        {snackbarMsg}
      </Snackbar>
    </View>
  );
}

const styles = StyleSheet.create({
  memberCard: {
    borderRadius: 20,
    padding: 16, paddingTop: 52,
  },
  memberTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: 8,
  },
  avatarImg: {
    width: 48,
    height: 48,
    borderRadius: 24,
    borderWidth: 1.5,
    borderColor: '#A7C4D4',
  },
  avatarFallback: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: '#E3EFEA',
    alignItems: 'center',
    justifyContent: 'center',
  },
  tierBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: 'rgba(226, 210, 181, 0.16)',
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 999,
    alignSelf: 'flex-start',
  },
  statBox: {
    flex: 1,
    borderRadius: 16,
    padding: 12,
    minHeight: 88,
    justifyContent: 'center',
  },
  ordersPanel: {
    borderRadius: 20,
    padding: 16,
  },
  emptyOrders: {
    paddingVertical: 28,
    alignItems: 'center',
  },
  orderCard: {
    borderRadius: 14,
    padding: 12,
    borderWidth: 1,
  },
  orderTopRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: 8,
  },
  statusPill: {
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 999,
  },
  receiptItemRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 3,
  },
  editModal: {
    margin: 16,
    padding: 18,
    borderRadius: 20,
    maxWidth: 420,
    width: '92%',
    alignSelf: 'center',
  },
});
