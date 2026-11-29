import React, { useState } from 'react';
import { Platform, View, Pressable, StyleSheet, useWindowDimensions } from 'react-native';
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
  { name: 'profile', label: 'Orders & Profile', icon: 'account-outline', path: '/(app)/(tabs)/profile' },
] as const;

const BUDGET_CAPS = [null, 100, 250, 500] as const;

function FloatingCommandNavbar() {
  const theme = useTheme();
  const router = useRouter();
  const pathname = usePathname();
  const { totals } = useCart();
  const { user } = useAuth();
  const { wishlist = [], isDarkMode, toggleDarkMode } = useMarketplace();
  const [wishlistOpen, setWishlistOpen] = useState(false);
  const [budgetIdx, setBudgetIdx] = useState(0);

  const activeBudget = BUDGET_CAPS[budgetIdx];
  const budgetRatio = activeBudget ? Math.min(1.2, totals.total / activeBudget) : 0;
  const overBudget = activeBudget !== null && totals.total > activeBudget;

  return (
    <View style={styles.floatingOuter}>
      <View
        style={[
          styles.floatingPillBar,
          {
            backgroundColor: isDarkMode ? 'rgba(26, 29, 36, 0.94)' : 'rgba(255, 255, 255, 0.95)',
            borderColor: theme.colors.outlineVariant,
          },
        ]}
      >
        {/* Brand Emblem */}
        <Pressable style={styles.brand} onPress={() => router.push('/(app)/(tabs)/home')}>
          <View style={styles.brandBadge}>
            <Icon source="shopping" size={18} color="#FFFFFF" />
          </View>
          <Text variant="titleMedium" style={{ fontWeight: '900', letterSpacing: -0.3 }}>
            Market<Text style={{ color: '#EE4D2D' }}>Pulse</Text>
          </Text>
        </Pressable>

        {/* Center Navigation Pills */}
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
                  size={18}
                  color={active ? '#FFFFFF' : theme.colors.onSurfaceVariant}
                />
                <Text
                  variant="labelLarge"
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
              source="shield-account-outline"
              size={16}
              color={overBudget ? '#DC2626' : activeBudget ? '#059669' : theme.colors.onSurfaceVariant}
            />
            <Text
              variant="labelSmall"
              style={{
                fontWeight: '800',
                color: overBudget ? '#DC2626' : activeBudget ? '#059669' : theme.colors.onSurface,
              }}
            >
              {activeBudget ? `Cap: $${activeBudget}` : 'Budget Guard'}
            </Text>
          </Pressable>

          <Pressable
            onPress={() => setWishlistOpen(true)}
            style={[styles.commandChip, { backgroundColor: theme.colors.surfaceVariant }]}
          >
            <Icon source="heart" size={16} color="#EE4D2D" />
            <Text variant="labelSmall" style={{ fontWeight: '800' }}>
              {wishlist.length}
            </Text>
          </Pressable>

          {/* Live Cart Peek Pill */}
          <Pressable
            onPress={() => router.push('/(app)/(tabs)/cart')}
            style={styles.cartLivePill}
          >
            <Icon source="cart" size={17} color="#FFFFFF" />
            <Text variant="labelMedium" style={{ color: '#FFFFFF', fontWeight: '900' }}>
              {totals.totalQuantity} • ${totals.total.toFixed(2)}
            </Text>
          </Pressable>

          <IconButton
            icon={isDarkMode ? 'weather-sunny' : 'weather-night'}
            size={18}
            style={{ margin: 0 }}
            onPress={toggleDarkMode}
          />

          <Pressable
            onPress={() => router.push('/(app)/(tabs)/profile')}
            style={[styles.avatarPill, { backgroundColor: theme.colors.primaryContainer }]}
          >
            <Text variant="labelMedium" style={{ fontWeight: '900', color: theme.colors.primary }}>
              {(user?.firstName?.[0] || 'U').toUpperCase()}
            </Text>
          </Pressable>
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
  const isDesktopWeb = Platform.OS === 'web' && width >= 860;

  return (
    <View style={{ flex: 1, backgroundColor: theme.colors.background }}>
      {isDesktopWeb && <FloatingCommandNavbar />}
      <Tabs
        screenOptions={{
          headerShown: false,
          tabBarActiveTintColor: '#EE4D2D',
          tabBarInactiveTintColor: theme.colors.onSurfaceVariant,
          tabBarStyle: isDesktopWeb
            ? { display: 'none' }
            : {
                backgroundColor: theme.colors.surface,
                borderTopColor: theme.colors.outlineVariant,
                marginHorizontal: 12,
                marginBottom: 10,
                borderRadius: 24,
                height: 62,
                paddingBottom: 6,
                paddingTop: 6,
                position: 'absolute',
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
            tabBarBadge: totals.totalQuantity > 0 ? totals.totalQuantity : undefined,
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
    paddingHorizontal: 16,
    paddingTop: 10,
    paddingBottom: 4,
    zIndex: 50,
  },
  floatingPillBar: {
    maxWidth: 1300,
    width: '100%',
    alignSelf: 'center',
    borderRadius: 999,
    borderWidth: 1,
    paddingVertical: 8,
    paddingHorizontal: 16,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
  },
  brand: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  brandBadge: {
    width: 32,
    height: 32,
    borderRadius: 16,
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
    paddingHorizontal: 14,
    paddingVertical: 7,
    borderRadius: 999,
  },
  rightCluster: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  commandChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 999,
  },
  cartLivePill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: '#17153B',
    paddingHorizontal: 13,
    paddingVertical: 7,
    borderRadius: 999,
  },
  avatarPill: {
    width: 30,
    height: 30,
    borderRadius: 15,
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
