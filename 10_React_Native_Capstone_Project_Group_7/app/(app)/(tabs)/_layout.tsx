import React, { useState } from 'react';
import {
  View,
  Pressable,
  StyleSheet,
  SafeAreaView,
} from 'react-native';
import { Tabs, useRouter, usePathname } from 'expo-router';
import {
  Text,
  useTheme,
  Icon,
  IconButton,
  Divider,
} from 'react-native-paper';
import { useCart } from '@/context/CartContext';
import { useAuth } from '@/context/AuthContext';
import { useMarketplace } from '@/context/MarketplaceContext';
import { WishlistModal } from '@/components/WishlistModal';

const NAV_ITEMS = [
  { name: 'home', label: 'Discover Shop', subtitle: 'Curated deals & daily drops', icon: 'storefront-outline', path: '/(app)/(tabs)/home' },
  { name: 'categories', label: 'Collections', subtitle: 'Browse by department', icon: 'view-grid-outline', path: '/(app)/(tabs)/categories' },
  { name: 'search', label: 'Search & Filter', subtitle: 'Find specific items fast', icon: 'magnify', path: '/(app)/(tabs)/search' },
  { name: 'cart', label: 'Shopping Bag', subtitle: 'Review items & checkout', icon: 'shopping-outline', path: '/(app)/(tabs)/cart' },
  { name: 'profile', label: 'My Account', subtitle: 'Orders, receipts & profile', icon: 'account-outline', path: '/(app)/(tabs)/profile' },
] as const;

export default function AppTabsLayout() {
  const theme = useTheme();
  const router = useRouter();
  const pathname = usePathname();

  const { totals } = useCart();
  const { user, logout } = useAuth();
  const mkt = useMarketplace() as any;
  const wishlist: number[] = Array.isArray(mkt.wishlist)
    ? mkt.wishlist
    : Array.isArray(mkt.wishlistIds)
    ? mkt.wishlistIds
    : [];

  const [fullMenuOpen, setFullMenuOpen] = useState(false);
  const [wishlistOpen, setWishlistOpen] = useState(false);

  const cartQty = Number((totals as any)?.totalQuantity ?? (totals as any)?.itemCount ?? 0);

  return (
    <View style={{ flex: 1, backgroundColor: theme.colors.background }}>
      {/* Minimalist Floating Corner Pills (Zero top bar, zero bottom bar!) */}
      <View style={styles.floatingCorner} pointerEvents="box-none">
        <Pressable
          onPress={() => setWishlistOpen(true)}
          style={[
            styles.cornerChip,
            { backgroundColor: theme.colors.surface, borderColor: theme.colors.outlineVariant },
          ]}
        >
          <Icon source="heart-outline" size={16} color={theme.colors.secondary} />
          <Text variant="labelSmall" style={{ fontWeight: '800', color: theme.colors.onSurface }}>
            {wishlist.length}
          </Text>
        </Pressable>

        <Pressable
          onPress={() => router.push('/(app)/(tabs)/cart')}
          style={[
            styles.cornerChip,
            { backgroundColor: theme.colors.surface, borderColor: theme.colors.outlineVariant },
          ]}
        >
          <Icon source="shopping-outline" size={16} color={theme.colors.primary} />
          <Text variant="labelSmall" style={{ fontWeight: '800', color: theme.colors.onSurface }}>
            {cartQty}
          </Text>
        </Pressable>

        <Pressable
          onPress={() => setFullMenuOpen(true)}
          style={[
            styles.menuPill,
            { backgroundColor: theme.colors.primary },
          ]}
        >
          <Icon source="menu" size={18} color="#FFFFFF" />
          <Text variant="labelSmall" style={{ color: '#FFFFFF', fontWeight: '800' }}>
            Menu
          </Text>
        </Pressable>
      </View>

      {/* Main Full-Screen Content */}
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

      {/* Full-Screen Navigation Overlay (No tiny popup!) */}
      {fullMenuOpen && (
        <SafeAreaView style={[styles.fullScreenOverlay, { backgroundColor: theme.colors.background }]}>
          <View style={styles.fullMenuHeader}>
            <View>
              <Text variant="labelSmall" style={{ color: theme.colors.primary, fontWeight: '800' }}>
                NAVIGATION
              </Text>
              <Text variant="headlineSmall" style={{ fontWeight: '900', color: theme.colors.onBackground }}>
                Where to next, {user?.firstName || 'Shopper'}?
              </Text>
            </View>
            <IconButton
              icon="close"
              size={24}
              mode="contained-tonal"
              onPress={() => setFullMenuOpen(false)}
            />
          </View>

          <View style={{ gap: 10, marginTop: 16 }}>
            {NAV_ITEMS.map((item) => {
              const active = pathname.includes(`/${item.name}`);
              return (
                <Pressable
                  key={item.name}
                  onPress={() => {
                    setFullMenuOpen(false);
                    router.push(item.path as any);
                  }}
                  style={[
                    styles.fullNavCard,
                    {
                      backgroundColor: active ? theme.colors.primaryContainer : theme.colors.surface,
                      borderColor: active ? theme.colors.primary : theme.colors.outlineVariant,
                    },
                  ]}
                >
                  <View
                    style={[
                      styles.navIconBox,
                      { backgroundColor: active ? theme.colors.primary : theme.colors.surfaceVariant },
                    ]}
                  >
                    <Icon
                      source={item.icon}
                      size={22}
                      color={active ? '#FFFFFF' : theme.colors.primary}
                    />
                  </View>
                  <View style={{ flex: 1 }}>
                    <Text variant="titleMedium" style={{ fontWeight: '800', color: theme.colors.onSurface }}>
                      {item.label}
                    </Text>
                    <Text variant="bodySmall" style={{ color: theme.colors.onSurfaceVariant }}>
                      {item.subtitle}
                    </Text>
                  </View>
                  <Icon source="chevron-right" size={22} color={theme.colors.onSurfaceVariant} />
                </Pressable>
              );
            })}
          </View>

          <Divider style={{ marginVertical: 20 }} />

          <Pressable
            onPress={() => {
              setFullMenuOpen(false);
              logout?.();
            }}
            style={[
              styles.fullNavCard,
              { backgroundColor: '#FDF2F2', borderColor: '#F5C2C2' },
            ]}
          >
            <Icon source="logout" size={22} color="#C25959" />
            <Text variant="titleMedium" style={{ fontWeight: '800', color: '#C25959' }}>
              Sign Out
            </Text>
          </Pressable>
        </SafeAreaView>
      )}

      {/* Full-Screen Wishlist View */}
      <WishlistModal visible={wishlistOpen} onDismiss={() => setWishlistOpen(false)} />
    </View>
  );
}

const styles = StyleSheet.create({
  floatingCorner: {
    position: 'absolute',
    top: 12,
    right: 14,
    zIndex: 60,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  cornerChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 10,
    paddingVertical: 7,
    borderRadius: 999,
    borderWidth: 1,
  },
  menuPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: 13,
    paddingVertical: 7,
    borderRadius: 999,
  },
  fullScreenOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    zIndex: 100,
    padding: 20,
  },
  fullMenuHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  fullNavCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
    padding: 14,
    borderRadius: 18,
    borderWidth: 1.5,
  },
  navIconBox: {
    width: 44,
    height: 44,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
