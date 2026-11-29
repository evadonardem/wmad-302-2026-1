/**
 * Categories Screen - Marketplace
 * Displays category grid with live product counts and navigates to filtered search
 */
import React, { useState, useEffect, useCallback } from 'react';
import { View, Text, FlatList, TouchableOpacity, ActivityIndicator } from 'react-native';
import { useRouter } from 'expo-router';
import { Card, Button, useTheme } from 'react-native-paper';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { productApi } from '@/services/productApi';

interface CategoryItem {
  slug: string;
  name: string;
  count: number;
}

const CATEGORY_ICONS: Record<string, keyof typeof MaterialCommunityIcons.glyphMap> = {
  beauty: 'lipstick',
  fragrances: 'spray',
  furniture: 'sofa',
  groceries: 'cart-variant',
  'home-decoration': 'lamp',
  'kitchen-accessories': 'silverware-fork-knife',
  laptops: 'laptop',
  'mens-shirts': 'tshirt-crew',
  'mens-shoes': 'shoe-formal',
  'mens-watches': 'watch',
  'mobile-accessories': 'headphones',
  motorcycle: 'motorbike',
  'skin-care': 'lotion-outline',
  smartphones: 'cellphone',
  'sports-accessories': 'basketball',
  sunglasses: 'sunglasses',
  tablets: 'tablet',
  tops: 'hanger',
  vehicle: 'car',
  'womens-bags': 'bag-personal',
  'womens-dresses': 'human-female',
  'womens-jewellery': 'diamond-stone',
  'womens-shoes': 'shoe-heel',
  'womens-watches': 'watch-variant',
};

export default function CategoriesScreen() {
  const router = useRouter();
  const theme = useTheme();
  const [categories, setCategories] = useState<CategoryItem[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  const loadCategories = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      const rawCategories = (await productApi.getCategories()) as unknown[];

      const normalized = rawCategories.map((entry) => {
        if (typeof entry === 'string') {
          return {
            slug: entry,
            name: entry.replace(/-/g, ' ').replace(/\b\w/g, (l) => l.toUpperCase()),
          };
        }
        const obj = entry as { slug?: string; name?: string };
        const slug = obj.slug || obj.name || 'general';
        const name = obj.name || slug.replace(/-/g, ' ').replace(/\b\w/g, (l) => l.toUpperCase());
        return { slug, name };
      });

      const withCounts = await Promise.all(
        normalized.map(async (cat) => {
          try {
            const res = await productApi.getProductsByCategory(cat.slug, { limit: 1 });
            return { ...cat, count: res.total };
          } catch {
            return { ...cat, count: 0 };
          }
        })
      );

      setCategories(withCounts);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load categories');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadCategories();
  }, [loadCategories]);

  return (
    <View style={{ flex: 1, backgroundColor: theme.colors.background }}>
      <View
        style={{
          backgroundColor: theme.colors.primary,
          paddingTop: 48,
          paddingBottom: 16,
          paddingHorizontal: 16,
        }}
      >
        <Text style={{ color: '#FFFFFF', fontSize: 22, fontWeight: '700' }}>All Categories</Text>
        <Text style={{ color: 'rgba(255,255,255,0.85)', fontSize: 13, marginTop: 2 }}>
          Browse {categories.length} departments
        </Text>
      </View>

      {loading ? (
        <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
          <ActivityIndicator size="large" color={theme.colors.primary} />
          <Text style={{ marginTop: 10, color: theme.colors.onSurfaceVariant }}>
            Loading categories...
          </Text>
        </View>
      ) : error ? (
        <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center', padding: 24 }}>
          <Text style={{ color: theme.colors.error, marginBottom: 12 }}>{error}</Text>
          <Button mode="contained" onPress={loadCategories}>
            Try Again
          </Button>
        </View>
      ) : (
        <FlatList
          data={categories}
          numColumns={2}
          keyExtractor={(item) => item.slug}
          contentContainerStyle={{ padding: 12 }}
          columnWrapperStyle={{ justifyContent: 'space-between' }}
          renderItem={({ item }) => {
            const iconName = CATEGORY_ICONS[item.slug] || 'tag-outline';
            return (
              <TouchableOpacity
                style={{ width: '48.5%', marginBottom: 12 }}
                activeOpacity={0.85}
                onPress={() =>
                  router.push({
                    pathname: '/(app)/(tabs)/search',
                    params: { category: item.slug },
                  })
                }
              >
                <Card
                  style={{
                    backgroundColor: theme.colors.surface,
                    borderRadius: 12,
                    paddingVertical: 16,
                    paddingHorizontal: 12,
                  }}
                  elevation={2}
                >
                  <View style={{ alignItems: 'center' }}>
                    <View
                      style={{
                        width: 52,
                        height: 52,
                        borderRadius: 26,
                        backgroundColor: theme.colors.primaryContainer,
                        alignItems: 'center',
                        justifyContent: 'center',
                        marginBottom: 10,
                      }}
                    >
                      <MaterialCommunityIcons
                        name={iconName}
                        size={26}
                        color={theme.colors.primary}
                      />
                    </View>
                    <Text
                      numberOfLines={1}
                      style={{
                        fontSize: 14,
                        fontWeight: '700',
                        color: theme.colors.onSurface,
                        textAlign: 'center',
                      }}
                    >
                      {item.name}
                    </Text>
                    <Text
                      style={{
                        fontSize: 12,
                        color: theme.colors.onSurfaceVariant,
                        marginTop: 4,
                      }}
                    >
                      {item.count} {item.count === 1 ? 'item' : 'items'}
                    </Text>
                  </View>
                </Card>
              </TouchableOpacity>
            );
          }}
        />
      )}
    </View>
  );
}
