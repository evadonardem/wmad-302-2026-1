import React from 'react';
import { Platform, View, Pressable, StyleSheet, useWindowDimensions } from 'react-native';
import { Tabs, useRouter, usePathname } from 'expo-router';
import { Text, Badge, useTheme, Icon, Button } from 'react-native-paper';
import { useCart } from '@/context/CartContext';
import { useAuth } from '@/context/AuthContext';
import { useMarketplace } from '@/context/MarketplaceContext';
import { WishlistModal } from '@/components/WishlistModal';

const NAV_ITEMS = [
  { name: 'home', label: 'Shop', icon: 'storefront-outline', path: '/(app)/(tabs)/home' },
  { name: 'categories', label: 'Categories', icon: 'view-grid-outline', path: '/(app)/(tabs)/categories' },
  { name: 'search', label: 'Search', icon: 'magnify', path: '/(app)/(tabs)/search' },
  { name: 'cart', label: 'Cart', icon: 'cart-outline', path: '/(app)/(tabs)/cart' },
  { name: 'profile', label: 'Profile', icon: 'account-outline', path: '/(app)/(tabs)/profile' },
] as const;

function DesktopTopNavbar() {
  const theme = useTheme();
  const router = useRouter();
  const pathname = usePathname();
  const { totals } = useCart();
  const { user } = useAuth();
  const { wishlist = [] } = useMarketplace();
  const [wishlistOpen, setWishlistOpen] = React.useState(false);

  return (
    <View
      style={[
        styles.navbar,
        {
          backgroundColor: theme.colors.surface,
          borderBottomColor: theme.colors.outlineVariant,
        },
      ]}
    >
      <View style={styles.navInner}>
        <Pressable style={styles.brand} onPress={() => router.push('/(app)/(tabs)/home')}>
          <Icon source="shopping" size={26} color={theme.colors.primary} />
          <Text variant="titleLarge" style={{ fontWeight: '800', color: theme.colors.primary }}>
            MarketPlace
          </Text>
        </Pressable>

        <View style={styles.navLinks}>
          {NAV_ITEMS.map((item) => {
            const active = pathname.includes(`/${item.name}`);
            return (
              <Pressable
                key={item.name}
                onPress={() => router.push(item.path as any)}
                style={[
                  styles.navLink,
                  active && { backgroundColor: theme.colors.secondaryContainer },
                ]}
              >
                <Icon
                  source={item.icon}
                  size={20}
                  color={active ? theme.colors.primary : theme.colors.onSurfaceVariant}
                />
                <Text
                  variant="labelLarge"
                  style={{
                    fontWeight: active ? '700' : '500',
                    color: active ? theme.colors.primary : theme.colors.onSurface,
                  }}
                >
                  {item.label}
                </Text>
                {item.name === 'cart' && totals.totalQuantity > 0 && (
                  <Badge size={18} style={{ backgroundColor: theme.colors.primary }}>
                    {totals.totalQuantity}
                  </Badge>
                )}
              </Pressable>
            );
          })}
        </View>

        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
          <Button
            mode="outlined"
            compact
            icon="heart"
            onPress={() => setWishlistOpen(true)}
          >
            Wishlist ({wishlist.length})
          </Button>
          <Button
            mode="text"
            icon="account-circle"
          onPress={() => router.push('/(app)/(tabs)/profile')}
        >
          {user?.firstName || 'Account'}
          </Button>
        </View>
        <WishlistModal visible={wishlistOpen} onDismiss={() => setWishlistOpen(false)} />
      </View>
    </View>
  );
}

export default function AppTabsLayout() {
  const theme = useTheme();
  const { totals } = useCart();
  const { width } = useWindowDimensions();
  const isDesktopWeb = Platform.OS === 'web' && width >= 768;

  return (
    <View style={{ flex: 1, backgroundColor: theme.colors.background }}>
      {isDesktopWeb && <DesktopTopNavbar />}
      <Tabs
        screenOptions={{
          headerShown: false,
          tabBarActiveTintColor: theme.colors.primary,
          tabBarInactiveTintColor: theme.colors.onSurfaceVariant,
          tabBarStyle: isDesktopWeb
            ? { display: 'none' }
            : {
                backgroundColor: theme.colors.surface,
                borderTopColor: theme.colors.outlineVariant,
                height: 62,
                paddingBottom: 6,
                paddingTop: 6,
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
            title: 'Categories',
            tabBarIcon: ({ color, size }) => <Icon source="view-grid-outline" color={color} size={size} />,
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
  navbar: {
    borderBottomWidth: 1,
    paddingVertical: 10,
    paddingHorizontal: 24,
  },
  navInner: {
    maxWidth: 1320,
    width: '100%',
    alignSelf: 'center',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 16,
  },
  brand: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  navLinks: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  navLink: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 999,
  },
});
