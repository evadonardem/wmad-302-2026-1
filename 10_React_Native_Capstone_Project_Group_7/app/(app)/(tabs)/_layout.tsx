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
  { name: 'home', label: 'Shop', icon: 'storefront-outline', path: '/(app)/(tabs)/home' },
  { name: 'categories', label: 'Explore', icon: 'view-grid-outline', path: '/(app)/(tabs)/categories' },
  { name: 'search', label: 'Search', icon: 'magnify', path: '/(app)/(tabs)/search' },
  { name: 'cart', label: 'Bag', icon: 'shopping-outline', path: '/(app)/(tabs)/cart' },
  { name: 'profile', label: 'Profile', icon: 'account-outline', path: '/(app)/(tabs)/profile' },
] as const;

const BUDGET_CAPS = [null, 100, 250, 500] as const;

function TopCommandShell() {
  const theme = useTheme();
  const router = useRouter();
  const pathname = usePathname();
  const { width } = useWindowDimensions();
  const isWide = width >= 860;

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
      {/* Compact Row 1: Fits cleanly inside 375px-412px phone screens */}
      <View style={styles.topRow}>
        <View style={styles.leftGroup}>
          {!isWide && (
            <IconButton
              icon="menu"
              size={20}
              style={{ margin: 0, width: 32, height: 32 }}
              onPress={() => setDrawerOpen(true)}
            />
          )}
          <Pressable
            style={styles.brand}
            onPress={() => router.push('/(app)/(tabs)/home')}
          >
            <View style={[styles.brandIcon, { backgroundColor: theme.colors.primary }]}>
              <Icon source="shopping" size={14} color="#F8FAFC" />
            </View>
            <Text variant="titleSmall" style={{ fontWeight: '800', color: theme.colors.onSurface }}>
              Aether<Text style={{ color: theme.colors.primary }}>Shop</Text>
            </Text>
          </Pressable>
        </View>

        {isWide && (
          <View style={[styles.desktopSegment, { backgroundColor: theme.colors.surfaceVariant }]}>
            {NAV_ITEMS.map((item) => {
              const active = pathname.includes(`/${item.name}`);
              return (
                <Pressable
                  key={item.name}
                  onPress={() => router.push(item.path as any)}
                  style={[
                    styles.segmentBtn,
                    active && { backgroundColor: theme.colors.primary },
                  ]}
                >
                  <Icon
                    source={item.icon}
                    size={15}
                    color={active ? '#F8FAFC' : theme.colors.onSurfaceVariant}
                  />
                  <Text
                    variant="labelMedium"
                    style={{
                      fontWeight: active ? '700' : '600',
                      color: active ? '#F8FAFC' : theme.colors.onSurface,
                    }}
                  >
                    {item.label}
                  </Text>
                </Pressable>
              );
            })}
          </View>
        )}

        <View style={styles.rightGroup}>
          <Pressable
            onPress={() => setBudgetIdx((i) => (i + 1) % BUDGET_CAPS.length)}
            style={[
              styles.utilityChip,
              {
                backgroundColor: overBudget
                  ? '#F8D7DA'
                  : activeBudget
                  ? theme.colors.primaryContainer
                  : theme.colors.surfaceVariant,
              },
            ]}
          >
            <Icon
              source="shield-check-outline"
              size={14}
              color={overBudget ? '#B94A48' : theme.colors.primary}
            />
            <Text
              variant="labelSmall"
              style={{
                fontWeight: '700',
                fontSize: 11,
                color: overBudget ? '#B94A48' : theme.colors.primary,
              }}
            >
              {activeBudget ? `$${activeBudget}` : 'Limit'}
            </Text>
          </Pressable>

          <Pressable
            onPress={() => setWishlistOpen(true)}
            style={[styles.utilityChip, { backgroundColor: theme.colors.surfaceVariant }]}
          >
            <Icon source="heart-outline" size={14} color={theme.colors.secondary} />
            <Text variant="labelSmall" style={{ fontWeight: '700', fontSize: 11 }}>
              {wishlist.length}
            </Text>
          </Pressable>

          <Pressable
            onPress={() => router.push('/(app)/(tabs)/cart')}
            style={[styles.bagBtn, { backgroundColor: theme.colors.primary }]}
          >
            <Icon source="shopping-outline" size={14} color="#F8FAFC" />
            <Text variant="labelSmall" style={{ color: '#F8FAFC', fontWeight: '800', fontSize: 11 }}>
              {cartQty} • ${cartTotal.toFixed(0)}
            </Text>
          </Pressable>

          <IconButton
            icon={isDarkMode ? 'white-balance-sunny' : 'moon-waning-crescent'}
            size={16}
            style={{ margin: 0, width: 28, height: 28 }}
            onPress={toggleDarkMode}
          />
        </View>
      </View>

      {/* Compact Row 2: Mobile Navigation Strip (fits comfortably without cutting off) */}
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
                    backgroundColor: active
                      ? theme.colors.primary
                      : theme.colors.surfaceVariant,
                  },
                ]}
              >
                <Icon
                  source={item.icon}
                  size={14}
                  color={active ? '#F8FAFC' : theme.colors.onSurfaceVariant}
                />
                <Text
                  variant="labelSmall"
                  style={{
                    fontWeight: active ? '700' : '600',
                    color: active ? '#F8FAFC' : theme.colors.onSurface,
                  }}
                >
                  {item.label}
                </Text>
              </Pressable>
            );
          })}
        </ScrollView>
      )}

      {activeBudget !== null && (
        <View style={styles.budgetBar}>
          <View
            style={{
              height: '100%',
              width: `${Math.min(100, Math.round(budgetRatio * 100))}%`,
              backgroundColor: overBudget ? '#B94A48' : theme.colors.primary,
            }}
          />
        </View>
      )}

      {/* Slide-out Side Drawer */}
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
              <View style={[styles.avatarCircle, { backgroundColor: theme.colors.primary }]}>
                <Text style={{ color: '#F8FAFC', fontWeight: '800', fontSize: 15 }}>
                  {(user?.firstName?.[0] || 'M').toUpperCase()}
                </Text>
              </View>
              <View>
                <Text variant="titleSmall" style={{ fontWeight: '800' }}>
                  {user ? `${user.firstName} ${user.lastName}` : 'Member'}
                </Text>
                <Text variant="labelSmall" style={{ color: theme.colors.primary }}>
                  Standard Member
                </Text>
              </View>
            </View>
            <IconButton icon="close" size={18} onPress={() => setDrawerOpen(false)} />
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
                  active && { backgroundColor: theme.colors.primaryContainer },
                ]}
              >
                <Icon
                  source={item.icon}
                  size={18}
                  color={active ? theme.colors.primary : theme.colors.onSurfaceVariant}
                />
                <Text
                  variant="bodyMedium"
                  style={{
                    fontWeight: active ? '700' : '500',
                    color: active ? theme.colors.primary : theme.colors.onSurface,
                  }}
                >
                  {item.label}
                </Text>
              </Pressable>
            );
          })}

          <Divider style={{ marginVertical: 10 }} />

          <Pressable
            onPress={() => {
              setDrawerOpen(false);
              logout?.();
            }}
            style={styles.drawerLink}
          >
            <Icon source="logout" size={18} color="#B94A48" />
            <Text variant="bodyMedium" style={{ color: '#B94A48', fontWeight: '600' }}>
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
    paddingTop: 6,
    paddingBottom: 8,
    zIndex: 40,
  },
  topRow: {
    maxWidth: 1280,
    width: '100%',
    alignSelf: 'center',
    paddingHorizontal: 10,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 4,
  },
  leftGroup: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 2,
  },
  brand: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  brandIcon: {
    width: 26,
    height: 26,
    borderRadius: 8,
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
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 999,
  },
  rightGroup: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  utilityChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 3,
    paddingHorizontal: 7,
    paddingVertical: 5,
    borderRadius: 999,
  },
  bagBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 9,
    paddingVertical: 5,
    borderRadius: 999,
  },
  mobilePillStrip: {
    paddingHorizontal: 10,
    paddingTop: 6,
    gap: 6,
  },
  mobilePill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 999,
  },
  budgetBar: {
    height: 3,
    backgroundColor: 'rgba(59, 110, 140, 0.15)',
    marginTop: 6,
  },
  drawerSheet: {
    marginLeft: 12,
    marginRight: 'auto',
    width: 260,
    maxWidth: '80%',
    borderRadius: 20,
    padding: 16,
  },
  drawerHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  avatarCircle: {
    width: 38,
    height: 38,
    borderRadius: 19,
    alignItems: 'center',
    justifyContent: 'center',
  },
  drawerLink: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingVertical: 10,
    paddingHorizontal: 10,
    borderRadius: 12,
  },
});
