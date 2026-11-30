import React from 'react';
import { View, Pressable, StyleSheet } from 'react-native';
import { Tabs, useRouter, usePathname } from 'expo-router';
import { Text, Icon, Surface } from 'react-native-paper';
import { useCart } from '@/context/CartContext';
import { toPHP } from '@/utils/currency';

const DOCK_TABS = [
  { name: 'home', label: 'Shop', icon: 'storefront', path: '/(app)/(tabs)/home' },
  { name: 'categories', label: 'Lookbooks', icon: 'compass-outline', path: '/(app)/(tabs)/categories' },
  { name: 'search', label: 'Search', icon: 'magnify', path: '/(app)/(tabs)/search' },
  { name: 'cart', label: 'Bag', icon: 'shopping', path: '/(app)/(tabs)/cart' },
  { name: 'profile', label: 'Account', icon: 'account-circle', path: '/(app)/(tabs)/profile' },
] as const;

export default function AppTabsLayout() {
  const router = useRouter();
  const pathname = usePathname();
  const { totals } = useCart();

  const cartQty = Number((totals as any)?.totalQuantity ?? (totals as any)?.itemCount ?? 0);
  const cartTotalUSD = Number(
    (totals as any)?.total ??
      (totals as any)?.finalTotal ??
      (totals as any)?.grandTotal ??
      (totals as any)?.subtotal ??
      0
  );

  const freeShipGoalPHP = 4200;
  const currentPHP = toPHP(cartTotalUSD);
  const remainingPHP = Math.max(0, freeShipGoalPHP - currentPHP);

  return (
    <View style={{ flex: 1, backgroundColor: '#F8FAFC' }}>
      {/* Clean Top Brand Header + Peso Free Shipping Tracker (No Wishlist button) */}
      <View style={styles.brandHeader}>
        <View style={styles.brandInner}>
          <Pressable style={styles.brandLeft} onPress={() => router.push('/(app)/(tabs)/home')}>
            <View style={styles.logoDot}>
              <Icon source="leaf" size={16} color="#FFFFFF" />
            </View>
            <Text variant="titleMedium" style={{ fontWeight: '900', color: '#1E293B' }}>
              Aether<Text style={{ color: '#3B7A75' }}>Shop</Text>
            </Text>
          </Pressable>

          <View style={styles.shipPill}>
            <Icon source="truck-fast-outline" size={14} color="#3B7A75" />
            <Text style={{ fontSize: 11, fontWeight: '700', color: '#1F4744' }}>
              {remainingPHP === 0
                ? 'Free Shipping Unlocked!'
                : `₱${remainingPHP.toLocaleString('en-PH')} to Free Ship`}
            </Text>
          </View>
        </View>
      </View>

      {/* Main Content */}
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

      {/* Floating Pill Dock Navbar */}
      <View style={styles.dockWrapper} pointerEvents="box-none">
        <Surface elevation={4} style={styles.floatingDock}>
          {DOCK_TABS.map((tab) => {
            const active = pathname.includes(`/${tab.name}`);
            return (
              <Pressable
                key={tab.name}
                onPress={() => router.push(tab.path as any)}
                style={[styles.dockItem, active && styles.dockItemActive]}
              >
                <View style={{ position: 'relative' }}>
                  <Icon source={tab.icon} size={21} color={active ? '#FFFFFF' : '#64748B'} />
                  {tab.name === 'cart' && cartQty > 0 && !active && (
                    <View style={styles.dotBadge}>
                      <Text style={{ color: '#FFFFFF', fontSize: 9, fontWeight: '900' }}>
                        {cartQty}
                      </Text>
                    </View>
                  )}
                </View>

                {active && (
                  <Text style={styles.dockActiveText}>
                    {tab.name === 'cart' && cartQty > 0 ? `${tab.label} (${cartQty})` : tab.label}
                  </Text>
                )}
              </Pressable>
            );
          })}
        </Surface>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  brandHeader: {
    backgroundColor: '#FFFFFF',
    borderBottomWidth: 1,
    borderBottomColor: '#E2E8F0',
    paddingVertical: 10,
    paddingHorizontal: 16,
  },
  brandInner: {
    maxWidth: 1280,
    width: '100%',
    alignSelf: 'center',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
  },
  brandLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  logoDot: {
    width: 30,
    height: 30,
    borderRadius: 10,
    backgroundColor: '#3B7A75',
    alignItems: 'center',
    justifyContent: 'center',
  },
  shipPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    backgroundColor: '#E2F1EF',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 999,
  },
  dockWrapper: {
    position: 'absolute',
    bottom: 14,
    left: 0,
    right: 0,
    alignItems: 'center',
    zIndex: 50,
  },
  floatingDock: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    borderRadius: 999,
    padding: 6,
    gap: 6,
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  dockItem: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 13,
    paddingVertical: 10,
    borderRadius: 999,
    gap: 6,
  },
  dockItemActive: {
    backgroundColor: '#3B7A75',
    paddingHorizontal: 16,
  },
  dockActiveText: {
    color: '#FFFFFF',
    fontSize: 13,
    fontWeight: '800',
  },
  dotBadge: {
    position: 'absolute',
    top: -5,
    right: -7,
    minWidth: 15,
    height: 15,
    borderRadius: 8,
    backgroundColor: '#D9825B',
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 3,
  },
});
