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
    setSnackbarMsg('All items from this order added back to your bag!');
  };

  return (
    <View style={{ flex: 1, backgroundColor: theme.colors.background }}>
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{
          padding: 16,
          maxWidth: 1240,
          width: '100%',
          alignSelf: 'center',
          gap: 16,
          paddingBottom: 36,
        }}
      >
        {/* Top Bento Row: VIP Identity Card + Quick Metrics */}
        <View style={{ flexDirection: isWide ? 'row' : 'column', gap: 14 }}>
          {/* Obsidian & Emerald VIP Member Card */}
          <Surface elevation={3} style={[styles.vipCard, { flex: 1.4 }]}>
            <View style={styles.vipTop}>
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
                {user?.image ? (
                  <Image source={{ uri: user.image }} style={styles.avatarImg} />
                ) : (
                  <View style={styles.avatarFallback}>
                    <Text style={{ color: '#0F172A', fontWeight: '900', fontSize: 20 }}>
                      {(user?.firstName?.[0] || 'E').toUpperCase()}
                    </Text>
                  </View>
                )}
                <View>
                  <View style={styles.tierBadge}>
                    <Icon source="crown" size={13} color="#FBBF24" />
                    <Text style={{ color: '#FBBF24', fontSize: 11, fontWeight: '800' }}>
                      EMERALD PRIORITY MEMBER
                    </Text>
                  </View>
                  <Text variant="headlineSmall" style={{ color: '#FFFFFF', fontWeight: '900', marginTop: 2 }}>
                    {user ? `${user.firstName} ${user.lastName}` : 'Emily Johnson'}
                  </Text>
                  <Text variant="bodySmall" style={{ color: '#94A3B8' }}>
                    {user?.email || 'emily.johnson@x.dummyjson.com'}
                  </Text>
                </View>
              </View>

              <Button
                mode="outlined"
                compact
                textColor="#2DD4BF"
                style={{ borderColor: '#2DD4BF' }}
                onPress={() => setEditModal(true)}
              >
                Edit Info
              </Button>
            </View>

            <Divider style={{ backgroundColor: 'rgba(255,255,255,0.12)', marginVertical: 14 }} />

            <View style={styles.vipMetaRow}>
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
                <Icon source="map-marker-outline" size={16} color="#2DD4BF" />
                <Text variant="labelMedium" style={{ color: '#E2E8F0' }}>
                  {shippingCity}
                </Text>
              </View>
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
                <Icon source="phone-outline" size={16} color="#2DD4BF" />
                <Text variant="labelMedium" style={{ color: '#E2E8F0' }}>
                  {phoneNum}
                </Text>
              </View>
            </View>
          </Surface>

          {/* Bento Stats Grid */}
          <View style={{ flex: 1, flexDirection: 'row', flexWrap: 'wrap', gap: 10 }}>
            <Surface elevation={1} style={[styles.statBox, { backgroundColor: theme.colors.surface }]}>
              <Icon source="package-variant-closed" size={22} color="#0F766E" />
              <Text variant="headlineSmall" style={{ fontWeight: '900', marginTop: 6 }}>
                {orders.length}
              </Text>
              <Text variant="labelSmall" style={{ color: theme.colors.onSurfaceVariant }}>
                Total Orders
              </Text>
            </Surface>

            <Surface elevation={1} style={[styles.statBox, { backgroundColor: theme.colors.surface }]}>
              <Icon source="wallet-outline" size={22} color="#D97706" />
              <Text variant="headlineSmall" style={{ fontWeight: '900', marginTop: 6 }}>
                ${totalSpent.toFixed(0)}
              </Text>
              <Text variant="labelSmall" style={{ color: theme.colors.onSurfaceVariant }}>
                Lifetime Spend
              </Text>
            </Surface>

            <Surface elevation={1} style={[styles.statBox, { backgroundColor: theme.colors.surface }]}>
              <Icon source="heart-outline" size={22} color="#0F766E" />
              <Text variant="headlineSmall" style={{ fontWeight: '900', marginTop: 6 }}>
                {wishlist.length}
              </Text>
              <Text variant="labelSmall" style={{ color: theme.colors.onSurfaceVariant }}>
                Saved Wishlist
              </Text>
            </Surface>

            <Pressable
              onPress={() => logout?.()}
              style={[styles.statBox, { backgroundColor: '#FEF2F2', borderWidth: 1, borderColor: '#FECACA' }]}
            >
              <Icon source="logout" size={22} color="#DC2626" />
              <Text variant="titleMedium" style={{ fontWeight: '900', color: '#DC2626', marginTop: 8 }}>
                Sign Out
              </Text>
              <Text variant="labelSmall" style={{ color: '#991B1B' }}>
                End Session
              </Text>
            </Pressable>
          </View>
        </View>

        {/* Interactive Order Tracker & Expandable Digital Receipts */}
        <Surface elevation={1} style={[styles.ordersPanel, { backgroundColor: theme.colors.surface }]}>
          <View style={styles.ordersHeader}>
            <View>
              <Text variant="titleLarge" style={{ fontWeight: '900' }}>
                📦 Live Order Tracker & Receipts
              </Text>
              <Text variant="bodySmall" style={{ color: theme.colors.onSurfaceVariant }}>
                Tap any order card to inspect itemized receipts, delivery progress, or 1-tap reorder
              </Text>
            </View>

            <View style={{ flexDirection: 'row', gap: 6 }}>
              {(['all', 'active', 'delivered'] as const).map((tab) => (
                <Chip
                  key={tab}
                  selected={orderTab === tab}
                  onPress={() => setOrderTab(tab)}
                >
                  {tab === 'all' ? 'All' : tab === 'active' ? 'In Transit' : 'Delivered'}
                </Chip>
              ))}
            </View>
          </View>

          {filteredOrders.length === 0 ? (
            <View style={styles.emptyOrders}>
              <Icon source="shopping-search" size={44} color="#0F766E" />
              <Text variant="titleMedium" style={{ fontWeight: '800', marginTop: 8 }}>
                No orders in this view yet
              </Text>
              <Text variant="bodySmall" style={{ color: theme.colors.onSurfaceVariant, marginTop: 4 }}>
                Once you complete a checkout, your live tracking timeline & digital receipt appear here.
              </Text>
              <Button
                mode="contained"
                buttonColor="#0F766E"
                style={{ marginTop: 14 }}
                onPress={() => router.push('/(app)/(tabs)/home')}
              >
                Explore Curated Deals
              </Button>
            </View>
          ) : (
            <View style={{ gap: 12, marginTop: 14 }}>
              {filteredOrders.map((order, idx) => {
                const oid = String(order?.id || `ORD-${1000 + idx}`);
                const isExpanded = expandedOrder === oid;
                const orderItems = Array.isArray(order?.items) ? order.items : [];
                const orderTotal = Number(order?.total ?? order?.finalTotal ?? 0);
                const statusLabel = order?.status || 'Confirmed & Packed';

                return (
                  <Surface
                    key={oid}
                    elevation={0}
                    style={[
                      styles.orderCard,
                      {
                        backgroundColor: theme.colors.surfaceVariant,
                        borderColor: isExpanded ? '#0F766E' : theme.colors.outlineVariant,
                      },
                    ]}
                  >
                    <Pressable onPress={() => setExpandedOrder(isExpanded ? null : oid)}>
                      <View style={styles.orderTopRow}>
                        <View>
                          <Text variant="labelSmall" style={{ color: '#0F766E', fontWeight: '800' }}>
                            ORDER #{oid} • {order?.date ? new Date(order.date).toLocaleDateString() : 'Today'}
                          </Text>
                          <Text variant="titleMedium" style={{ fontWeight: '900', marginTop: 2 }}>
                            {orderItems.length} {orderItems.length === 1 ? 'Item' : 'Items'} • ${orderTotal.toFixed(2)}
                          </Text>
                        </View>

                        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
                          <View style={styles.statusPill}>
                            <Icon source="truck-fast-outline" size={14} color="#0F766E" />
                            <Text style={{ color: '#0F766E', fontWeight: '800', fontSize: 11 }}>
                              {statusLabel}
                            </Text>
                          </View>
                          <Icon
                            source={isExpanded ? 'chevron-up' : 'chevron-down'}
                            size={20}
                            color={theme.colors.onSurfaceVariant}
                          />
                        </View>
                      </View>

                      {/* 3-Step Visual Progress Bar */}
                      <View style={styles.timelineRow}>
                        <View style={[styles.stepDot, { backgroundColor: '#0F766E' }]} />
                        <View style={[styles.stepLine, { backgroundColor: '#0F766E' }]} />
                        <View style={[styles.stepDot, { backgroundColor: '#0F766E' }]} />
                        <View style={[styles.stepLine, { backgroundColor: '#CBD5E1' }]} />
                        <View style={[styles.stepDot, { backgroundColor: '#CBD5E1' }]} />
                      </View>
                    </Pressable>

                    {isExpanded && (
                      <View style={{ marginTop: 12 }}>
                        <Divider style={{ marginBottom: 10 }} />
                        {orderItems.map((entry: any, iIdx: number) => {
                          const p = entry.product || entry;
                          return (
                            <View key={`${oid}-item-${iIdx}`} style={styles.receiptItemRow}>
                              <Text variant="bodySmall" style={{ flex: 1, fontWeight: '600' }}>
                                {entry.quantity || 1}x {p?.title || 'Marketplace Item'}
                              </Text>
                              <Text variant="labelMedium" style={{ fontWeight: '800' }}>
                                ${Number((p?.price || 0) * (entry.quantity || 1)).toFixed(2)}
                              </Text>
                            </View>
                          );
                        })}

                        <View style={{ flexDirection: 'row', justifyContent: 'flex-end', marginTop: 12, gap: 8 }}>
                          <Button
                            mode="contained"
                            compact
                            icon="refresh"
                            buttonColor="#0F766E"
                            onPress={() => handleReorder(order)}
                          >
                            Reorder All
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

      {/* Edit Delivery & Contact Modal */}
      <Portal>
        <Modal
          visible={editModal}
          onDismiss={() => setEditModal(false)}
          contentContainerStyle={[styles.editModal, { backgroundColor: theme.colors.surface }]}
        >
          <Text variant="titleLarge" style={{ fontWeight: '900', marginBottom: 12 }}>
            Update Delivery Preferences
          </Text>
          <TextInput
            mode="outlined"
            label="Default Shipping Hub"
            value={shippingCity}
            onChangeText={setShippingCity}
            style={{ marginBottom: 10 }}
          />
          <TextInput
            mode="outlined"
            label="SMS Tracking Number"
            value={phoneNum}
            onChangeText={setPhoneNum}
            style={{ marginBottom: 14 }}
          />
          <Button
            mode="contained"
            buttonColor="#0F766E"
            onPress={() => {
              setEditModal(false);
              setSnackbarMsg('Delivery profile updated!');
            }}
          >
            Save Preferences
          </Button>
        </Modal>
      </Portal>

      <Snackbar visible={!!snackbarMsg} onDismiss={() => setSnackbarMsg('')} duration={2000}>
        {snackbarMsg}
      </Snackbar>
    </View>
  );
}

const styles = StyleSheet.create({
  vipCard: {
    backgroundColor: '#0F172A',
    borderRadius: 24,
    padding: 20,
  },
  vipTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    flexWrap: 'wrap',
    gap: 10,
  },
  avatarImg: {
    width: 56,
    height: 56,
    borderRadius: 28,
    borderWidth: 2,
    borderColor: '#2DD4BF',
  },
  avatarFallback: {
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: '#2DD4BF',
    alignItems: 'center',
    justifyContent: 'center',
  },
  tierBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: 'rgba(251, 191, 36, 0.14)',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 999,
    alignSelf: 'flex-start',
  },
  vipMetaRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    gap: 8,
  },
  statBox: {
    width: '48%',
    borderRadius: 18,
    padding: 14,
  },
  ordersPanel: {
    borderRadius: 24,
    padding: 18,
  },
  ordersHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: 10,
  },
  emptyOrders: {
    paddingVertical: 36,
    alignItems: 'center',
  },
  orderCard: {
    borderRadius: 18,
    padding: 14,
    borderWidth: 1.5,
  },
  orderTopRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: 8,
  },
  statusPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    backgroundColor: '#CCFBF1',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 999,
  },
  timelineRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 12,
  },
  stepDot: {
    width: 10,
    height: 10,
    borderRadius: 5,
  },
  stepLine: {
    flex: 1,
    height: 3,
  },
  receiptItemRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 4,
  },
  editModal: {
    margin: 16,
    padding: 20,
    borderRadius: 24,
    maxWidth: 440,
    width: '92%',
    alignSelf: 'center',
  },
});
