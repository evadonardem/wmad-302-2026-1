import React, { useState, useEffect } from 'react';
import {
  View,
  ScrollView,
  TouchableOpacity,
  StyleSheet,
  useWindowDimensions,
} from 'react-native';
import { useRouter } from 'expo-router';
import {
  Text,
  Surface,
  ActivityIndicator,
  useTheme,
  Icon,
} from 'react-native-paper';
import { productApi } from '@/services/productApi';

const DEPT_ICONS: Record<string, { icon: string; desc: string }> = {
  beauty: { icon: 'star-four-points', desc: 'Skincare & cosmetics' },
  fragrances: { icon: 'spray', desc: 'Perfumes & body mists' },
  furniture: { icon: 'sofa-outline', desc: 'Home & office pieces' },
  groceries: { icon: 'basket-outline', desc: 'Pantry & daily essentials' },
  'home-decoration': { icon: 'lamp-outline', desc: 'Lighting & room accents' },
  'kitchen-accessories': { icon: 'silverware-fork-knife', desc: 'Cookware & utensils' },
  laptops: { icon: 'laptop', desc: 'Workstations & notebooks' },
  'mens-shirts': { icon: 'tshirt-crew-outline', desc: 'Casual & formal tops' },
  'mens-shoes': { icon: 'shoe-sneaker', desc: 'Sneakers & footwear' },
  'mens-watches': { icon: 'watch', desc: 'Chronographs & classic' },
  'mobile-accessories': { icon: 'headphones', desc: 'Chargers, cases & audio' },
  smartphones: { icon: 'cellphone', desc: 'Flagship & 5G phones' },
};

export default function CategoriesScreen() {
  const router = useRouter();
  const theme = useTheme();
  const { width } = useWindowDimensions();
  const isWide = width >= 820;

  const [categories, setCategories] = useState<{ slug: string; name: string }[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    productApi
      .getCategories()
      .then((raw: unknown[]) => {
        if (!Array.isArray(raw)) return;
        const mapped = raw.map((item) => {
          if (typeof item === 'string') {
            return {
              slug: item,
              name: item.replace(/-/g, ' ').replace(/\b\w/g, (l) => l.toUpperCase()),
            };
          }
          const obj = item as { slug?: string; name?: string };
          const slug = obj.slug || obj.name || 'general';
          const name = obj.name || slug.replace(/-/g, ' ').replace(/\b\w/g, (l) => l.toUpperCase());
          return { slug, name };
        });
        setCategories(mapped);
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  return (
    <View style={{ flex: 1, backgroundColor: theme.colors.background }}>
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{
          paddingHorizontal: 18,
          paddingTop: 16,
          paddingBottom: 96,
          maxWidth: 1280,
          width: '100%',
          alignSelf: 'center',
        }}
      >
        <View style={{ marginBottom: 16 }}>
          <Text variant="headlineSmall" style={{ fontWeight: '900', color: theme.colors.onBackground }}>
            Shop by Department
          </Text>
          <Text variant="bodySmall" style={{ color: theme.colors.onSurfaceVariant, marginTop: 2 }}>
            Select a category to view all available items
          </Text>
        </View>

        {loading ? (
          <View style={{ paddingVertical: 48, alignItems: 'center' }}>
            <ActivityIndicator size="large" color={theme.colors.primary} />
          </View>
        ) : (
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 12 }}>
            {categories.map((cat) => {
              const meta = DEPT_ICONS[cat.slug] || {
                icon: 'tag-outline',
                desc: 'Browse department catalog',
              };
              return (
                <TouchableOpacity
                  key={cat.slug}
                  activeOpacity={0.8}
                  onPress={() =>
                    router.push({
                      pathname: '/(app)/(tabs)/search',
                      params: { category: cat.slug },
                    })
                  }
                  style={{ width: isWide ? '23.8%' : '48%' }}
                >
                  <Surface
                    elevation={1}
                    style={[
                      styles.deptCard,
                      {
                        backgroundColor: theme.colors.surface,
                        borderColor: theme.colors.outlineVariant,
                      },
                    ]}
                  >
                    <View
                      style={[
                        styles.iconCircle,
                        { backgroundColor: theme.colors.primaryContainer },
                      ]}
                    >
                      <Icon source={meta.icon} size={22} color={theme.colors.primary} />
                    </View>
                    <Text
                      variant="titleSmall"
                      numberOfLines={1}
                      style={{ fontWeight: '800', color: theme.colors.onSurface, marginTop: 10 }}
                    >
                      {cat.name}
                    </Text>
                    <Text
                      variant="bodySmall"
                      numberOfLines={1}
                      style={{ color: theme.colors.onSurfaceVariant, marginTop: 2 }}
                    >
                      {meta.desc}
                    </Text>
                  </Surface>
                </TouchableOpacity>
              );
            })}
          </View>
        )}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  deptCard: {
    borderRadius: 18,
    padding: 16,
    borderWidth: 1,
  },
  iconCircle: {
    width: 44,
    height: 44,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
