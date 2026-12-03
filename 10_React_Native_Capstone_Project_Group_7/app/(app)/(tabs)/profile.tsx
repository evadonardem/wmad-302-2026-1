import React, { useState } from 'react';
import {
  View,
  ScrollView,
  Pressable,
  Image,
  StyleSheet,
  SafeAreaView,
} from 'react-native';
import { useRouter } from 'expo-router';
import {
  Text,
  Surface,
  Button,
  Divider,
  TextInput,
  Snackbar,
  useTheme,
  Icon,
  IconButton,
} from 'react-native-paper';
import { useAuth } from '@/context/AuthContext';
import { useCart } from '@/context/CartContext';
import { useMarketplace } from '@/context/MarketplaceContext';
import { formatPHP } from '@/utils/currency';

export default function ProfileScreen() {
  const router = useRouter();
  const theme = useTheme();
  const { user, logout } = useAuth();
  const { addToCart } = useCart();
  const mkt = useMarketplace() as any;

  const orders: any[] = Array.isArray(mkt.orders) ? mkt.orders : [];

  const [activeTab, setActiveTab] = useState<'orders' | 'delivery' | 'rewards'>('orders');
  const [expandedOrder, setExpandedOrder] = useState<string | null>(null);
  const [editScreenOpen, setEditScreenOpen] = useState(false);

  const [recipientName, setRecipientName] = useState(
    user ? `${user.firstName} ${user.lastName}` : 'Emily Johnson'
  );
  const [shippingAddress, setShippingAddress] = useState(
    'Unit 14B, Ayala Avenue, Makati City, Metro Manila'
  );
  const [phoneNum, setPhoneNum] = useState('+63 917 842 1094');
  const [snackbarMsg, setSnackbarMsg] = useState('');

  const totalSpentUSD = orders.reduce(
    (sum, o) => sum + Number(o?.total ?? o?.finalTotal ?? o?.grandTotal ?? 0),
    0
  );
  const rewardPoints = orders.length * 150 + 100;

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
          paddingHorizontal: 18,
          paddingTop: 16,
          paddingBottom: 100,
          maxWidth: 960,
          width: '100%',
          alignSelf: 'center',
          gap: 16,
        }}
      >
        {/* Crisp Daylight Member Passport Card */}
        <Surface
          elevation={1}
          style={[
            styles.passportCard,
            {
              backgroundColor: theme.colors.surface,
              borderColor: theme.colors.outlineVariant,
            },
          ]}
        >
          <View style={styles.passportTop}>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 14, flex: 1 }}>
              {user?.image ? (
                <Image source={{ uri: user.image }} style={styles.avatar} />
              ) : (
                <View style={[styles.avatarPlaceholder, { backgroundColor: theme.colors.primaryContainer }]}>
                  <Text style={{ fontSize: 22, fontWeight: '900', color: theme.colors.primary }}>
                    {(user?.firstName?.[0] || 'E').toUpperCase()}
                  </Text>
                </View>
              )}

              <View style={{ flex: 1 }}>
                <View style={[styles.badgePill, { backgroundColor: theme.colors.primaryContainer }]}>
                  <Icon source="check-decagram" size={13} color={theme.colors.primary} />
                  <Text style={{ fontSize: 11, fontWeight: '800', color: theme.colors.primary }}>
                    AETHER CLUB MEMBER
                  </Text>
                </View>
                <Text
                  variant="titleLarge"
                  numberOfLines={1}
                  style={{ fontWeight: '900', color: theme.colors.onSurface, marginTop: 4 }}
                >
                  {recipientName}
                </Text>
                <Text variant="bodySmall" numberOfLines={1} style={{ color: theme.colors.onSurfaceVariant }}>
                  {user?.email || 'emily.johnson@x.dummyjson.com'}
                </Text>
              </View>
            </View>

            <IconButton
              icon="logout"
              size={20}
              iconColor="#DC2626"
              style={{ backgroundColor: '#FEF2F2', margin: 0 }}
              onPress={() => logout?.()}
            />
          </View>

          <Divider style={{ marginVertical: 14 }} />

          {/* Clean 3-Column Metrics Ribbon */}
          <View style={styles.metricsRow}>
            <View style={styles.metricCell}>
              <Text variant="titleLarge" style={{ fontWeight: '900', color: theme.colors.onSurface }}>
                {orders.length}
              </Text>
              <Text variant="labelSmall" style={{ color: theme.colors.onSurfaceVariant }}>
                Orders
              </Text>
            </View>

            <View style={[styles.metricDivider, { backgroundColor: theme.colors.outlineVariant }]} />

            <View style={styles.metricCell}>
              <Text variant="titleLarge" style={{ fontWeight: '900', color: theme.colors.primary }}>
                {formatPHP(totalSpentUSD)}
              </Text>
              <Text variant="labelSmall" style={{ color: theme.colors.onSurfaceVariant }}>
                Total Spent
              </Text>
            </View>

            <View style={[styles.metricDivider, { backgroundColor: theme.colors.outlineVariant }]} />

            <View style={styles.metricCell}>
              <Text variant="titleLarge" style={{ fontWeight: '900', color: theme.colors.secondary }}>
                {rewardPoints}
              </Text>
              <Text variant="labelSmall" style={{ color: theme.colors.onSurfaceVariant }}>
                Aether Pts
              </Text>
            </View>
          </View>
        </Surface>

        {/* Segmented Workspace Switcher */}
        <View style={[styles.segmentBar, { backgroundColor: theme.colors.surfaceVariant }]}>
          {[
            { key: 'orders', label: 'My Orders', icon: 'package-variant-closed' },
            { key: 'delivery', label: 'Address', icon: 'map-marker-outline' },
            { key: 'rewards', label: 'Perks', icon: 'gift-outline' },
          ].map((tab) => {
            const active = activeTab === tab.key;
            return (
              <Pressable
                key={tab.key}
                onPress={() => setActiveTab(tab.key as any)}
                style={[
                  styles.segmentTab,
                  active && { backgroundColor: theme.colors.surface },
                ]}
              >
                <Icon
                  source={tab.icon}
                  size={16}
                  color={active ? theme.colors.primary : theme.colors.onSurfaceVariant}
                />
                <Text
                  variant="labelMedium"
                  style={{
                    fontWeight: active ? '800' : '600',
                    color: active ? theme.colors.primary : theme.colors.onSurfaceVariant,
                  }}
                >
                  {tab.label}
                </Text>
              </Pressable>
            );
          })}
        </View>

        {/* TAB 1: MY ORDERS & DIGITAL RECEIPTS */}
        {activeTab === 'orders' && (
          <Surface
            elevation={1}
            style={[
              styles.sectionCard,
              {
                backgroundColor: theme.colors.surface,
                borderColor: theme.colors.outlineVariant,
              },
            ]}
          >
            <Text variant="titleMedium" style={{ fontWeight: '900' }}>
              Order History & Receipts
            </Text>
            <Text variant="bodySmall" style={{ color: theme.colors.onSurfaceVariant, marginTop: 2 }}>
              Tap any order to inspect purchased items or reorder in one tap
            </Text>

            {orders.length === 0 ? (
              <View style={styles.emptyBox}>
                <Icon source="shopping-search" size={42} color={theme.colors.primary} />
                <Text variant="titleSmall" style={{ fontWeight: '800', marginTop: 10 }}>
                  No orders placed yet
                </Text>
                <Text
                  variant="bodySmall"
                  style={{ color: theme.colors.onSurfaceVariant, textAlign: 'center', marginTop: 4 }}
                >
                  Your completed checkouts will appear here with itemized Peso receipts.
                </Text>
                <Button
                  mode="contained"
                  style={{ marginTop: 14, borderRadius: 12 }}
                  onPress={() => router.push('/(app)/(tabs)/home')}
                >
                  Start Shopping
                </Button>
              </View>
            ) : (
              <View style={{ gap: 10, marginTop: 14 }}>
                {orders.map((order, idx) => {
                  const oid = String(order?.id || `ORD-${1000 + idx}`);
                  const isExpanded = expandedOrder === oid;
                  const orderItems = Array.isArray(order?.items) ? order.items : [];
                  const orderTotalUSD = Number(order?.total ?? order?.finalTotal ?? 0);

                  return (
                    <View
                      key={oid}
                      style={[
                        styles.orderRow,
                        {
                          backgroundColor: theme.colors.background,
                          borderColor: isExpanded ? theme.colors.primary : theme.colors.outlineVariant,
                        },
                      ]}
                    >
                      <Pressable onPress={() => setExpandedOrder(isExpanded ? null : oid)}>
                        <View style={styles.orderHeader}>
                          <View style={{ flex: 1 }}>
                            <Text variant="labelSmall" style={{ color: theme.colors.primary, fontWeight: '800' }}>
                              #{oid} • {order?.date ? new Date(order.date).toLocaleDateString() : 'Today'}
                            </Text>
                            <Text variant="titleSmall" style={{ fontWeight: '800', marginTop: 2 }}>
                              {orderItems.length} {orderItems.length === 1 ? 'item' : 'items'} •{' '}
                              {formatPHP(orderTotalUSD)}
                            </Text>
                          </View>

                          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
                            <View style={[styles.statusBadge, { backgroundColor: theme.colors.primaryContainer }]}>
                              <Text style={{ fontSize: 11, fontWeight: '800', color: theme.colors.primary }}>
                                {order?.status || 'Confirmed'}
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
                              <View key={`${oid}-item-${iIdx}`} style={styles.receiptLine}>
                                <Text variant="bodySmall" style={{ flex: 1 }}>
                                  {entry.quantity || 1}x {p?.title || 'Item'}
                                </Text>
                                <Text variant="labelMedium" style={{ fontWeight: '800' }}>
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
                    </View>
                  );
                })}
              </View>
            )}
          </Surface>
        )}

        {/* TAB 2: SAVED DELIVERY ADDRESS */}
        {activeTab === 'delivery' && (
          <Surface
            elevation={1}
            style={[
              styles.sectionCard,
              {
                backgroundColor: theme.colors.surface,
                borderColor: theme.colors.outlineVariant,
                gap: 12,
              },
            ]}
          >
            <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
              <Text variant="titleMedium" style={{ fontWeight: '900' }}>
                Default Delivery Hub
              </Text>
              <Button mode="outlined" compact onPress={() => setEditScreenOpen(true)}>
                Edit Address
              </Button>
            </View>

            <View style={[styles.addressBox, { backgroundColor: theme.colors.background }]}>
              <Text variant="titleSmall" style={{ fontWeight: '800' }}>
                {recipientName}
              </Text>
              <Text variant="bodySmall" style={{ color: theme.colors.onSurfaceVariant, marginTop: 4 }}>
                {shippingAddress}
              </Text>
              <Text variant="labelMedium" style={{ color: theme.colors.primary, marginTop: 6, fontWeight: '700' }}>
                {phoneNum}
              </Text>
            </View>
          </Surface>
        )}

        {/* TAB 3: REWARDS & PERKS */}
        {activeTab === 'rewards' && (
          <Surface
            elevation={1}
            style={[
              styles.sectionCard,
              {
                backgroundColor: theme.colors.surface,
                borderColor: theme.colors.outlineVariant,
                gap: 12,
              },
            ]}
          >
            <Text variant="titleMedium" style={{ fontWeight: '900' }}>
              Available Member Vouchers
            </Text>
            {[
              { code: 'WELCOME10', desc: '10% OFF any order • Active for all members' },
              { code: 'GROUP7', desc: '15% OFF VIP Pass • Instant bag discount' },
              { code: 'SAVE20', desc: '₱1,100 OFF orders ₱5,500 and above' },
            ].map((v) => (
              <View
                key={v.code}
                style={[styles.voucherTile, { backgroundColor: theme.colors.primaryContainer }]}
              >
                <View style={{ flex: 1 }}>
                  <Text style={{ fontWeight: '900', color: theme.colors.onPrimaryContainer }}>
                    {v.code}
                  </Text>
                  <Text style={{ fontSize: 12, color: theme.colors.onPrimaryContainer, marginTop: 2 }}>
                    {v.desc}
                  </Text>
                </View>
                <Icon source="ticket-percent-outline" size={24} color={theme.colors.primary} />
              </View>
            ))}
          </Surface>
        )}
      </ScrollView>

      {/* Full-Screen Edit Delivery Address View */}
      {editScreenOpen && (
        <SafeAreaView style={[styles.fullEditOverlay, { backgroundColor: theme.colors.background }]}>
          <View style={styles.fullEditInner}>
            <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
              <Text variant="headlineSmall" style={{ fontWeight: '900' }}>
                Edit Delivery Address
              </Text>
              <IconButton icon="close" size={22} mode="contained-tonal" onPress={() => setEditScreenOpen(false)} />
            </View>

            <TextInput
              mode="outlined"
              label="Recipient Full Name"
              value={recipientName}
              onChangeText={setRecipientName}
              style={{ marginBottom: 12 }}
            />
            <TextInput
              mode="outlined"
              label="Complete Street / City Address"
              value={shippingAddress}
              onChangeText={setShippingAddress}
              multiline
              numberOfLines={3}
              style={{ marginBottom: 12 }}
            />
            <TextInput
              mode="outlined"
              label="Mobile Number"
              value={phoneNum}
              onChangeText={setPhoneNum}
              style={{ marginBottom: 20 }}
            />

            <Button
              mode="contained"
              contentStyle={{ paddingVertical: 6 }}
              onPress={() => {
                setEditScreenOpen(false);
                setSnackbarMsg('Delivery address updated!');
              }}
            >
              Save Address
            </Button>
          </View>
        </SafeAreaView>
      )}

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
  passportCard: {
    borderRadius: 22,
    padding: 18,
    borderWidth: 1,
  },
  passportTop: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 10,
  },
  avatar: {
    width: 58,
    height: 58,
    borderRadius: 29,
  },
  avatarPlaceholder: {
    width: 58,
    height: 58,
    borderRadius: 29,
    alignItems: 'center',
    justifyContent: 'center',
  },
  badgePill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 9,
    paddingVertical: 3,
    borderRadius: 999,
    alignSelf: 'flex-start',
  },
  metricsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-around',
  },
  metricCell: {
    alignItems: 'center',
    flex: 1,
  },
  metricDivider: {
    width: 1,
    height: 30,
  },
  segmentBar: {
    flexDirection: 'row',
    padding: 4,
    borderRadius: 16,
    gap: 4,
  },
  segmentTab: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    paddingVertical: 10,
    borderRadius: 12,
  },
  sectionCard: {
    borderRadius: 20,
    padding: 18,
    borderWidth: 1,
  },
  emptyBox: {
    paddingVertical: 32,
    alignItems: 'center',
  },
  orderRow: {
    borderRadius: 14,
    padding: 14,
    borderWidth: 1.5,
  },
  orderHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: 8,
  },
  statusBadge: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 999,
  },
  receiptLine: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 4,
  },
  addressBox: {
    padding: 14,
    borderRadius: 14,
  },
  voucherTile: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 14,
    borderRadius: 14,
    gap: 10,
  },
  fullEditOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    zIndex: 110,
  },
  fullEditInner: {
    flex: 1,
    padding: 20,
    maxWidth: 640,
    width: '100%',
    alignSelf: 'center',
  },
});
