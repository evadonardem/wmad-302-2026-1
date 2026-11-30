import React, { useState } from 'react';
import {
  View,
  Pressable,
  ScrollView,
  StyleSheet,
  useWindowDimensions,
} from 'react-native';
import { Tabs, useRouter, usePathname } from 'expo-router';
import {
  Text,
  useTheme,
  Icon,
  IconButton,
  Modal,
  Portal,
  Divider,
} from 'react-native-paper';
import { useCart } from '@/context/CartContext';
import { useAuth } from '@/context/AuthContext';
import { useMarketplace } from '@/context/MarketplaceContext';
import { WishlistModal } from '@/components/WishlistModal';

const NAV_ITEMS = [
  { name: 'home', label: 'Discover', icon: 'compass-rose', path: '/(app)/(tabs)/home' },
  { name: 'categories', label: 'Collections', icon: 'view-grid-outline', path: '/(app)/(tabs)/categories' },
  { name: 'search', label: 'Search', icon: 'magnify', path: '/(app)/(tabs)/search' },
  { name: 'cart', label: 'Bag', icon: 'shopping-outline', path: '/(app)/(tabs)/cart' },
  { name: 'profile', label: 'Account', icon: 'account-circle-outline', path: '/(app)/(tabs)/profile' },
] as const;

const BUDGET_CAPS = [null, 100, 250, 500] as const;

function TopCommandShell() {
  const theme = useTheme();
  const router = useRouter();
  const pathname = usePathname();
  const { width } = useWindowDimensions();
  const isWide = width >= 900;

  const { totals } = useCart();
  const { user, logout } = useAuth();
  const mkt = useMarketplace() as any;
  const wishlist: number[] = Array.isArray(mkt.wishlist)
    ? mkt.wishlist
    : Array.isArray(mkt.wishlistIds)
    ? mkt.wishlistIds
    : [];
  const { isDarkMode, toggleDarkMode } = mkt;

  const [drawerOpen, setDrawerOpen] = useState(false);
  const [wishlistOpen, setWishlistOpen] = useState(false);
  const [budgetIdx, setBudgetIdx] = useState(0);

  const cartTotal = Number(
    (totals as any)?.total ??
      (totals as any)?.finalTotal ??
      (totals as any)?.grandTotal ??
      (totals as any)?.subtotal ??
      0
  );
  const cartQty = Number((totals as any)?.totalQuantity ?? (totals as any)?.itemCount ?? 0);
  const activeBudget = BUDGET_CAPS[budgetIdx];
  const budgetRatio = activeBudget ? Math.min(1.2, cartTotal / activeBudget) : 0;
  const overBudget = activeBudget !== null && cartTotal > activeBudget;

  return (
    <View
      style={[
        styles.shellWrapper,
        {
          backgroundColor: theme.colors.surface,
          borderBottomColor: theme.colors.outlineVariant,
        },
      ]}
    >
      {/* Top Bar */}
      <View style={styles.topRow}>
        {/* Left: Drawer Trigger (Mobile) + Brand Mark */}
        <View style={styles.leftGroup}>
          {!isWide && (
            <IconButton
              icon="menu"
              size={22}
              style={{ margin: 0 }}
              onPress={() => setDrawerOpen(true)}
            />
          )}
          <Pressable
            style={styles.brand}
            onPress={() => router.push('/(app)/(tabs)/home')}
          >
            <View style={styles.brandIcon}>
              <Icon source="diamond-stone" size={16} color="#FFFFFF" />
            </View>
            <Text variant="titleMedium" style={{ fontWeight: '900', letterSpacing: -0.4 }}>
              Aether<Text style={{ color: '#0F766E' }}>Market</Text>
            </Text>
          </Pressable>
        </View>

        {/* Center: Desktop Segmented Navigation */}
        {isWide && (
          <View
            style={[
              styles.desktopSegment,
              { backgroundColor: theme.colors.surfaceVariant },
            ]}
          >
            {NAV_ITEMS.map((item) => {
              const active = pathname.includes(`/${item.name}`);
              return (
                <Pressable
                  key={item.name}
                  onPress={() => router.push(item.path as any)}
                  style={[
                    styles.segmentBtn,
                    active && { backgroundColor: '#0F172A' },
                  ]}
                >
                  <Icon
                    source={item.icon}
                    size={16}
                    color={active ? '#2DD4BF' : theme.colors.onSurfaceVariant}
                  />
                  <Text
                    variant="labelMedium"
                    style={{
                      fontWeight: active ? '800' : '600',
                      color: active ? '#FFFFFF' : theme.colors.onSurface,
                    }}
                  >
                    {item.label}
                  </Text>
                </Pressable>
              );
            })}
          </View>
        )}

        {/* Right: Smart Budget Guard + Wishlist + Live Bag + Theme */}
        <View style={styles.rightGroup}>
          <Pressable
            onPress={() => setBudgetIdx((i) => (i + 1) % BUDGET_CAPS.length)}
            style={[
              styles.utilityChip,
              {
                backgroundColor: overBudget
                  ? '#FEE2E2'
                  : activeBudget
                  ? '#CCFBF1'
                  : theme.colors.surfaceVariant,
              },
            ]}
          >
            <Icon
              source="shield-check"
              size={14}
              color={overBudget ? '#DC2626' : '#0F766E'}
            />
            <Text
              variant="labelSmall"
              style={{
                fontWeight: '800',
                fontSize: 11,
                color: overBudget ? '#DC2626' : '#0F766E',
              }}
            >
              {activeBudget ? `$${activeBudget}` : 'Guard'}
            </Text>
          </Pressable>

          <Pressable
            onPress={() => setWishlistOpen(true)}
            style={[styles.utilityChip, { backgroundColor: theme.colors.surfaceVariant }]}
          >
            <Icon source="heart" size={14} color="#D97706" />
            <Text variant="labelSmall" style={{ fontWeight: '800', fontSize: 11 }}>
              {wishlist.length}
            </Text>
          </Pressable>

          <Pressable
            onPress={() => router.push('/(app)/(tabs)/cart')}
            style={styles.bagBtn}
          >
            <Icon source="shopping" size={15} color="#FFFFFF" />
            <Text variant="labelSmall" style={{ color: '#FFFFFF', fontWeight: '900' }}>
              {cartQty} • ${cartTotal.toFixed(0)}
            </Text>
          </Pressable>

          <IconButton
            icon={isDarkMode ? 'white-balance-sunny' : 'moon-waning-crescent'}
            size={18}
            style={{ margin: 0, width: 30, height: 30 }}
            onPress={toggleDarkMode}
          />
        </View>
      </View>

      {/* Mobile Top Pill Strip (Replaces Bottom Tab Bar!) */}
      {!isWide && (
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.mobilePillStrip}
        >
          {NAV_ITEMS.map((item) => {
            const active = pathname.includes(`/${item.name}`);
            return (
              <Pressable
                key={item.name}
                onPress={() => router.push(item.path as any)}
                style={[
                  styles.mobilePill,
                  {
                    backgroundColor: active ? '#0F766E' : theme.colors.surfaceVariant,
                  },
                ]}
              >
                <Icon
                  source={item.icon}
                  size={15}
                  color={active ? '#FFFFFF' : theme.colors.onSurfaceVariant}
                />
                <Text
                  variant="labelSmall"
                  style={{
                    fontWeight: active ? '800' : '600',
                    color: active ? '#FFFFFF' : theme.colors.onSurface,
                  }}
                >
                  {item.label}
                </Text>
              </Pressable>
            );
          })}
        </ScrollView>
      )}

      {/* Smart Budget Progress Line */}
      {activeBudget !== null && (
        <View style={styles.budgetBar}>
          <View
            style={{
              height: '100%',
              width: `${Math.min(100, Math.round(budgetRatio * 100))}%`,
              backgroundColor: overBudget ? '#DC2626' : '#0F766E',
            }}
          />
        </View>
      )}

      {/* Side Navigation Drawer Modal */}
      <Portal>
        <Modal
          visible={drawerOpen}
          onDismiss={() => setDrawerOpen(false)}
          contentContainerStyle={[
            styles.drawerSheet,
            { backgroundColor: theme.colors.surface },
          ]}
        >
          <View style={styles.drawerHeader}>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
              <View style={styles.avatarCircle}>
                <Text style={{ color: '#FFFFFF', fontWeight: '900', fontSize: 16 }}>
                  {(user?.firstName?.[0] || 'M').toUpperCase()}
                </Text>
              </View>
              <View>
                <Text variant="titleMedium" style={{ fontWeight: '900' }}>
                  {user ? `${user.firstName} ${user.lastName}` : 'VIP Member'}
                </Text>
                <Text variant="labelSmall" style={{ color: '#0F766E', fontWeight: '700' }}>
                  Aether Emerald Tier
                </Text>
              </View>
            </View>
            <IconButton icon="close" size={20} onPress={() => setDrawerOpen(false)} />
          </View>

          <Divider style={{ marginVertical: 10 }} />

          {NAV_ITEMS.map((item) => {
            const active = pathname.includes(`/${item.name}`);
            return (
              <Pressable
                key={item.name}
                onPress={() => {
                  setDrawerOpen(false);
                  router.push(item.path as any);
                }}
                style={[
                  styles.drawerLink,
                  active && { backgroundColor: '#CCFBF1' },
                ]}
              >
                <Icon
                  source={item.icon}
                  size={20}
                  color={active ? '#0F766E' : theme.colors.onSurfaceVariant}
                />
                <Text
                  variant="titleSmall"
                  style={{
                    fontWeight: active ? '800' : '600',
                    color: active ? '#0F766E' : theme.colors.onSurface,
                  }}
                >
                  {item.label}
                </Text>
              </Pressable>
            );
          })}

          <Divider style={{ marginVertical: 12 }} />

          <Pressable
            onPress={() => {
              setDrawerOpen(false);
              logout?.();
            }}
            style={styles.drawerLink}
          >
            <Icon source="logout" size={20} color="#DC2626" />
            <Text variant="titleSmall" style={{ color: '#DC2626', fontWeight: '700' }}>
              Sign Out
            </Text>
          </Pressable>
        </Modal>
      </Portal>

      <WishlistModal visible={wishlistOpen} onDismiss={() => setWishlistOpen(false)} />
    </View>
  );
}

export default function AppTabsLayout() {
  const theme = useTheme();

  return (
    <View style={{ flex: 1, backgroundColor: theme.colors.background }}>
      <TopCommandShell />
      <Tabs
        screenOptions={{
          headerShown: false,
          tabBarStyle: { display: 'none' },
        }}
      >
        <Tabs.Screen name="home" />
        <Tabs.Screen name="categories" />
        <Tabs.Screen name="search" />
        <Tabs.Screen name="cart" />
        <Tabs.Screen name="profile" />
      </Tabs>
    </View>
  );
}

const styles = StyleSheet.create({
  shellWrapper: {
    borderBottomWidth: 1,
    paddingTop: 8,
    paddingBottom: 8,
    zIndex: 40,
  },
  topRow: {
    maxWidth: 1320,
    width: '100%',
    alignSelf: 'center',
    paddingHorizontal: 14,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
  },
  leftGroup: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  brand: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  brandIcon: {
    width: 30,
    height: 30,
    borderRadius: 10,
    backgroundColor: '#0F766E',
    alignItems: 'center',
    justifyContent: 'center',
  },
  desktopSegment: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 4,
    borderRadius: 999,
    gap: 4,
  },
  segmentBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 14,
    paddingVertical: 7,
    borderRadius: 999,
  },
  rightGroup: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  utilityChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 9,
    paddingVertical: 6,
    borderRadius: 999,
  },
  bagBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    backgroundColor: '#0F766E',
    paddingHorizontal: 11,
    paddingVertical: 6,
    borderRadius: 999,
  },
  mobilePillStrip: {
    paddingHorizontal: 14,
    paddingTop: 8,
    gap: 8,
  },
  mobilePill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 999,
  },
  budgetBar: {
    height: 3,
    backgroundColor: 'rgba(15, 118, 110, 0.12)',
    marginTop: 6,
  },
  drawerSheet: {
    marginLeft: 12,
    marginRight: 'auto',
    width: 280,
    maxWidth: '82%',
    borderRadius: 24,
    padding: 18,
  },
  drawerHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  avatarCircle: {
    width: 42,
    height: 42,
    borderRadius: 21,
    backgroundColor: '#0F766E',
    alignItems: 'center',
    justifyContent: 'center',
  },
  drawerLink: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingVertical: 11,
    paddingHorizontal: 12,
    borderRadius: 14,
  },
});
