import React, { useState } from 'react';
import { View, Pressable, StyleSheet } from 'react-native';
import { Tabs, useRouter } from 'expo-router';
import { Text, useTheme, Icon, Badge } from 'react-native-paper';
import { useCart } from '@/context/CartContext';
import { useMarketplace } from '@/context/MarketplaceContext';
import { WishlistModal } from '@/components/WishlistModal';

export default function AppTabsLayout() {
  const theme = useTheme();
  const router = useRouter();
  const { totals } = useCart();
  const mkt = useMarketplace() as any;

  const wishlist: number[] = Array.isArray(mkt.wishlist)
    ? mkt.wishlist
    : Array.isArray(mkt.wishlistIds)
    ? mkt.wishlistIds
    : [];

  const [wishlistOpen, setWishlistOpen] = useState(false);

  const cartQty = Number((totals as any)?.totalQuantity ?? (totals as any)?.itemCount ?? 0);
  const cartTotal = Number(
    (totals as any)?.total ??
      (totals as any)?.finalTotal ??
      (totals as any)?.grandTotal ??
      (totals as any)?.subtotal ??
      0
  );

  const freeShipGoal = 75;
  const remainingForFreeShip = Math.max(0, freeShipGoal - cartTotal);
  const progressPct = Math.min(100, Math.round((cartTotal / freeShipGoal) * 100));

  return (
    <View style={{ flex: 1, backgroundColor: theme.colors.background }}>
      {/* Clean, Airy Top Brand & Perks Header */}
      <View
        style={[
          styles.topHeader,
          {
            backgroundColor: theme.colors.surface,
            borderBottomColor: theme.colors.outlineVariant,
          },
        ]}
      >
        <View style={styles.headerInner}>
          <Pressable
            style={styles.brandRow}
            onPress={() => router.push('/(app)/(tabs)/home')}
          >
            <View style={[styles.logoBox, { backgroundColor: theme.colors.primary }]}>
              <Icon source="shopping" size={18} color="#FFFFFF" />
            </View>
            <View>
              <Text variant="titleMedium" style={{ fontWeight: '900', color: theme.colors.onSurface, lineHeight: 20 }}>
                Aether<Text style={{ color: theme.colors.primary }}>Shop</Text>
              </Text>
              <Text style={{ fontSize: 11, color: theme.colors.onSurfaceVariant }}>
                Curated Everyday Marketplace
              </Text>
            </View>
          </Pressable>

          <View style={styles.headerActions}>
            <Pressable
              onPress={() => setWishlistOpen(true)}
              style={[
                styles.actionPill,
                { backgroundColor: theme.colors.secondaryContainer },
              ]}
            >
              <Icon source="heart" size={17} color={theme.colors.secondary} />
              <Text style={{ fontSize: 13, fontWeight: '800', color: theme.colors.onSecondaryContainer }}>
                Saved ({wishlist.length})
              </Text>
            </Pressable>
          </View>
        </View>

        {/* Interactive Free Shipping Unlock Bar */}
        <View style={[styles.shipBanner, { backgroundColor: theme.colors.primaryContainer }]}>
          <View style={styles.shipTextRow}>
            <Icon
              source={remainingForFreeShip === 0 ? 'check-decagram' : 'truck-fast-outline'}
              size={15}
              color={theme.colors.primary}
            />
            <Text style={{ fontSize: 12, fontWeight: '700', color: theme.colors.onPrimaryContainer }}>
              {remainingForFreeShip === 0
                ? '🎉 You unlocked FREE Express Shipping!'
                : `Add $${remainingForFreeShip.toFixed(0)} more to unlock FREE Express Shipping`}
            </Text>
          </View>
          <View style={styles.shipTrack}>
            <View
              style={[
                styles.shipFill,
                { width: `${progressPct}%`, backgroundColor: theme.colors.primary },
              ]}
            />
          </View>
        </View>
      </View>

      {/* Main Screen Area */}
      <Tabs
        screenOptions={{
          headerShown: false,
          tabBarActiveTintColor: theme.colors.primary,
          tabBarInactiveTintColor: theme.colors.onSurfaceVariant,
          tabBarLabelStyle: {
            fontSize: 12,
            fontWeight: '700',
            marginTop: 2,
          },
          tabBarStyle: {
            backgroundColor: theme.colors.surface,
            borderTopColor: theme.colors.outlineVariant,
            borderTopWidth: 1,
            height: 68,
            paddingTop: 8,
            paddingBottom: 10,
          },
        }}
      >
        <Tabs.Screen
          name="home"
          options={{
            title: 'Shop',
            tabBarIcon: ({ color, focused }) => (
              <Icon source={focused ? 'storefront' : 'storefront-outline'} size={24} color={color} />
            ),
          }}
        />
        <Tabs.Screen
          name="categories"
          options={{
            title: 'Explore',
            tabBarIcon: ({ color, focused }) => (
              <Icon source={focused ? 'view-grid' : 'view-grid-outline'} size={24} color={color} />
            ),
          }}
        />
        <Tabs.Screen
          name="search"
          options={{
            title: 'Search',
            tabBarIcon: ({ color }) => (
              <Icon source="magnify" size={25} color={color} />
            ),
          }}
        />
        <Tabs.Screen
          name="cart"
          options={{
            title: 'Bag',
            tabBarIcon: ({ color, focused }) => (
              <View>
                <Icon source={focused ? 'shopping' : 'shopping-outline'} size={24} color={color} />
                {cartQty > 0 && (
                  <Badge
                    size={16}
                    style={{
                      position: 'absolute',
                      top: -4,
                      right: -10,
                      backgroundColor: theme.colors.secondary,
                      color: '#FFFFFF',
                      fontWeight: '800',
                    }}
                  >
                    {cartQty}
                  </Badge>
                )}
              </View>
            ),
          }}
        />
        <Tabs.Screen
          name="profile"
          options={{
            title: 'Account',
            tabBarIcon: ({ color, focused }) => (
              <Icon source={focused ? 'account-circle' : 'account-circle-outline'} size={24} color={color} />
            ),
          }}
        />
      </Tabs>

      <WishlistModal visible={wishlistOpen} onDismiss={() => setWishlistOpen(false)} />
    </View>
  );
}

const styles = StyleSheet.create({
  topHeader: {
    borderBottomWidth: 1,
    paddingTop: 10,
  },
  headerInner: {
    maxWidth: 1280,
    width: '100%',
    alignSelf: 'center',
    paddingHorizontal: 16,
    paddingBottom: 10,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  brandRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  logoBox: {
    width: 36,
    height: 36,
    borderRadius: 11,
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  actionPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 999,
  },
  shipBanner: {
    paddingHorizontal: 16,
    paddingVertical: 7,
  },
  shipTextRow: {
    maxWidth: 1280,
    width: '100%',
    alignSelf: 'center',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginBottom: 4,
  },
  shipTrack: {
    maxWidth: 1280,
    width: '100%',
    alignSelf: 'center',
    height: 4,
    borderRadius: 4,
    backgroundColor: 'rgba(59, 122, 117, 0.18)',
    overflow: 'hidden',
  },
  shipFill: {
    height: '100%',
    borderRadius: 4,
  },
});
