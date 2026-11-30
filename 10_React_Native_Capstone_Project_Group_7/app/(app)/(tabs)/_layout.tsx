import React, { useState } from 'react';
import { View, Pressable, StyleSheet, useWindowDimensions } from 'react-native';
import { Tabs, useRouter, usePathname } from 'expo-router';
import { Text, useTheme, Icon, IconButton } from 'react-native-paper';
import { useCart } from '@/context/CartContext';
import { useAuth } from '@/context/AuthContext';
import { useMarketplace } from '@/context/MarketplaceContext';
import { WishlistModal } from '@/components/WishlistModal';

const NAV_ITEMS = [
  { name: 'home', label: 'Shop', icon: 'storefront-outline', path: '/(app)/(tabs)/home' },
  { name: 'categories', label: 'Explore', icon: 'compass-outline', path: '/(app)/(tabs)/categories' },
  { name: 'search', label: 'Search', icon: 'magnify', path: '/(app)/(tabs)/search' },
  { name: 'profile', label: 'Profile', icon: 'account-outline', path: '/(app)/(tabs)/profile' },
] as const;

const BUDGET_CAPS = [null, 100, 250, 500] as const;

function FloatingCommandNavbar() {
  const theme = useTheme();
  const router = useRouter();
  const pathname = usePathname();
  const { width } = useWindowDimensions();
  const isWide = width >= 860;
  const { totals } = useCart();
  const { user } = useAuth();
  const mkt = useMarketplace() as any;
  const wishlist: number[] = Array.isArray(mkt.wishlist) ? mkt.wishlist : Array.isArray(mkt.wishlistIds) ? mkt.wishlistIds : [];
  const { isDarkMode, toggleDarkMode } = mkt;
  const [wishlistOpen, setWishlistOpen] = useState(false);
  const [budgetIdx, setBudgetIdx] = useState(0);

  const cartTotal = Number((totals as any)?.total ?? (totals as any)?.finalTotal ?? (totals as any)?.grandTotal ?? (totals as any)?.subtotal ?? 0);
  const activeBudget = BUDGET_CAPS[budgetIdx];
  const budgetRatio = activeBudget ? Math.min(1.2, cartTotal / activeBudget) : 0;
  const overBudget = activeBudget !== null && cartTotal > activeBudget;

  return (
    <View style={styles.floatingOuter}>
      <View
        style={[
          styles.floatingPillBar,
          {
            backgroundColor: isDarkMode ? 'rgba(26, 29, 36, 0.96)' : 'rgba(255, 255, 255, 0.97)',
            borderColor: theme.colors.outlineVariant,
          },
        ]}
      >
        {/* Brand Emblem */}
        <Pressable style={styles.brand} onPress={() => router.push('/(app)/(tabs)/home')}>
          <View style={styles.brandBadge}>
            <Icon source="shopping" size={16} color="#FFFFFF" />
          </View>
          <Text variant="titleSmall" style={{ fontWeight: '900', letterSpacing: -0.3 }}>
            Market<Text style={{ color: '#EE4D2D' }}>Pulse</Text>
          </Text>
        </Pressable>

        {/* Center Navigation Pills (Desktop) */}
        {isWide && (
          <View style={styles.navLinks}>
            {NAV_ITEMS.map((item) => {
              const active = pathname.includes(`/${item.name}`);
              return (
                <Pressable
                  key={item.name}
                  onPress={() => router.push(item.path as any)}
                  style={[
                    styles.navLink,
                    active && { backgroundColor: '#EE4D2D' },
                  ]}
                >
                  <Icon
                    source={item.icon}
                    size={17}
                    color={active ? '#FFFFFF' : theme.colors.onSurfaceVariant}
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

        {/* Right Command Cluster: Smart Budget Guard + Wishlist + Live Cart Total + Theme */}
        <View style={styles.rightCluster}>
          <Pressable
            onPress={() => setBudgetIdx((i) => (i + 1) % BUDGET_CAPS.length)}
            style={[
              styles.commandChip,
              {
                backgroundColor: overBudget
                  ? '#FEE2E2'
                  : activeBudget
                  ? '#ECFDF5'
                  : theme.colors.surfaceVariant,
              },
            ]}
          >
            <Icon
              source="shield-check-outline"
              size={15}
              color={overBudget ? '#DC2626' : activeBudget ? '#059669' : theme.colors.onSurfaceVariant}
            />
            <Text
              variant="labelSmall"
              style={{
                fontWeight: '800',
                fontSize: 11,
                color: overBudget ? '#DC2626' : activeBudget ? '#059669' : theme.colors.onSurface,
              }}
            >
              {activeBudget ? `$${activeBudget}` : 'Budget'}
            </Text>
          </Pressable>

          <Pressable
            onPress={() => setWishlistOpen(true)}
            style={[styles.commandChip, { backgroundColor: theme.colors.surfaceVariant }]}
          >
            <Icon source="heart" size={14} color="#EE4D2D" />
            <Text variant="labelSmall" style={{ fontWeight: '800', fontSize: 11 }}>
              {wishlist.length}
            </Text>
          </Pressable>

          {/* Live Cart Peek Pill */}
          <Pressable
            onPress={() => router.push('/(app)/(tabs)/cart')}
            style={styles.cartLivePill}
          >
            <Icon source="cart" size={15} color="#FFFFFF" />
            <Text variant="labelSmall" style={{ color: '#FFFFFF', fontWeight: '900' }}>
              {Number((totals as any)?.totalQuantity ?? 0)} • ${cartTotal.toFixed(0)}
            </Text>
          </Pressable>

          <IconButton
            icon={isDarkMode ? 'weather-sunny' : 'weather-night'}
            size={17}
            style={{ margin: 0, width: 28, height: 28 }}
            onPress={toggleDarkMode}
          />

          {isWide && (
            <Pressable
              onPress={() => router.push('/(app)/(tabs)/profile')}
              style={[styles.avatarPill, { backgroundColor: theme.colors.primaryContainer }]}
            >
              <Text variant="labelMedium" style={{ fontWeight: '900', color: theme.colors.primary }}>
                {(user?.firstName?.[0] || 'U').toUpperCase()}
              </Text>
            </Pressable>
          )}
        </View>
      </View>

      {/* Live Smart Budget Guard Thin Indicator Line */}
      {activeBudget !== null && (
        <View style={styles.budgetTrack}>
          <View
            style={[
              styles.budgetFill,
              {
                width: `${Math.min(100, Math.round(budgetRatio * 100))}%`,
                backgroundColor: overBudget ? '#DC2626' : budgetRatio > 0.8 ? '#F59E0B' : '#10B981',
              },
            ]}
          />
        </View>
      )}

      <WishlistModal visible={wishlistOpen} onDismiss={() => setWishlistOpen(false)} />
    </View>
  );
}

export default function AppTabsLayout() {
  const theme = useTheme();
  const { totals } = useCart();
  const { width } = useWindowDimensions();
  const isWide = width >= 860;

  return (
    <View style={{ flex: 1, backgroundColor: theme.colors.background }}>
      <FloatingCommandNavbar />
      <Tabs
        screenOptions={{
          headerShown: false,
          tabBarActiveTintColor: '#EE4D2D',
          tabBarInactiveTintColor: theme.colors.onSurfaceVariant,
          tabBarStyle: isWide
            ? { display: 'none' }
            : {
                backgroundColor: theme.colors.surface,
                borderTopColor: theme.colors.outlineVariant,
                marginHorizontal: 12,
                marginBottom: 10,
                borderRadius: 24,
                height: 60,
                paddingBottom: 6,
                paddingTop: 6,
                elevation: 6,
              },
        }}
      >
        <Tabs.Screen
          name="home"
          options={{
            title: 'Shop',
            tabBarIcon: ({ color, size }) => <Icon source="storefront-outline" color={color} size={size} />,
          }}
        />
        <Tabs.Screen
          name="categories"
          options={{
            title: 'Explore',
            tabBarIcon: ({ color, size }) => <Icon source="compass-outline" color={color} size={size} />,
          }}
        />
        <Tabs.Screen
          name="search"
          options={{
            title: 'Search',
            tabBarIcon: ({ color, size }) => <Icon source="magnify" color={color} size={size} />,
          }}
        />
        <Tabs.Screen
          name="cart"
          options={{
            title: 'Cart',
            tabBarBadge: Number((totals as any)?.totalQuantity ?? 0) > 0 ? Number((totals as any)?.totalQuantity ?? 0) : undefined,
            tabBarIcon: ({ color, size }) => <Icon source="cart-outline" color={color} size={size} />,
          }}
        />
        <Tabs.Screen
          name="profile"
          options={{
            title: 'Profile',
            tabBarIcon: ({ color, size }) => <Icon source="account-outline" color={color} size={size} />,
          }}
        />
      </Tabs>
    </View>
  );
}

const styles = StyleSheet.create({
  floatingOuter: {
    paddingHorizontal: 12,
    paddingTop: 10,
    paddingBottom: 4,
    zIndex: 50,
  },
  floatingPillBar: {
    maxWidth: 1300,
    width: '100%',
    alignSelf: 'center',
    borderWidth: 1,
    paddingVertical: 7,
    paddingHorizontal: 12,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    flexWrap: 'wrap',
    borderRadius: 24,
    gap: 6,
  },
  brand: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  brandBadge: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: '#EE4D2D',
    alignItems: 'center',
    justifyContent: 'center',
  },
  navLinks: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  navLink: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 13,
    paddingVertical: 6,
    borderRadius: 999,
  },
  rightCluster: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  commandChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 8,
    paddingVertical: 5,
    borderRadius: 999,
  },
  cartLivePill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    backgroundColor: '#17153B',
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 999,
  },
  avatarPill: {
    width: 28,
    height: 28,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
  },
  budgetTrack: {
    maxWidth: 1240,
    width: '94%',
    alignSelf: 'center',
    height: 4,
    backgroundColor: 'rgba(0,0,0,0.08)',
    borderRadius: 4,
    marginTop: 4,
    overflow: 'hidden',
  },
  budgetFill: {
    height: '100%',
    borderRadius: 4,
  },
});
