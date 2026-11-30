import React, { useState, useEffect } from 'react';
import {
  View,
  ScrollView,
  TouchableOpacity,
  Image,
  StyleSheet,
  useWindowDimensions,
} from 'react-native';
import { useRouter } from 'expo-router';
import {
  Text,
  Surface,
  Button,
  Chip,
  ActivityIndicator,
  Snackbar,
  useTheme,
  Icon,
} from 'react-native-paper';
import { productApi } from '@/services/productApi';
import { useCart } from '@/context/CartContext';
import { Product } from '@/types/product';

const DEPT_META: Record<string, { icon: string; accent: string; tagline: string }> = {
  beauty: { icon: 'sparkles', accent: '#EC4899', tagline: 'Clean skincare & daily glow essentials' },
  fragrances: { icon: 'spray', accent: '#8B5CF6', tagline: 'Signature scents & luxury perfumes' },
  furniture: { icon: 'sofa-outline', accent: '#C97B5A', tagline: 'Ergonomic WFH & modern living pieces' },
  groceries: { icon: 'basket-outline', accent: '#10B981', tagline: 'Pantry staples & organic fresh picks' },
  'home-decoration': { icon: 'lamp-outline', accent: '#F59E0B', tagline: 'Ambient lighting & aesthetic accents' },
  'kitchen-accessories': { icon: 'silverware-fork-knife', accent: '#EF4444', tagline: 'Chef-grade cookware & smart tools' },
  laptops: { icon: 'laptop', accent: '#3B82F6', tagline: 'Creator workstations & ultrabooks' },
  'mens-shirts': { icon: 'tshirt-crew-outline', accent: '#0EA5E9', tagline: 'Tailored casuals & breathable essentials' },
  'mens-shoes': { icon: 'shoe-sneaker', accent: '#6366F1', tagline: 'Streetwear kicks & everyday runners' },
  smartphones: { icon: 'cellphone', accent: '#4A7C78', tagline: 'Flagship cameras & 5G powerhouses' },
};

export default function CategoriesScreen() {
  const router = useRouter();
  const theme = useTheme();
  const { width } = useWindowDimensions();
  const isWide = width >= 820;
  const { addToCart } = useCart();

  const [categories, setCategories] = useState<{ slug: string; name: string }[]>([]);
  const [activeSlug, setActiveSlug] = useState<string>('smartphones');
  const [previewItems, setPreviewItems] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [snackbarMsg, setSnackbarMsg] = useState('');

  useEffect(() => {
    productApi
      .getCategories()
      .then((raw: unknown[]) => {
        if (!Array.isArray(raw)) return;
        const mapped = raw.slice(0, 14).map((item) => {
          if (typeof item === 'string') {
            return {
              slug: item,
              name: item.replace(/-/g, ' ').replace(/\b\w/g, (l) => l.toUpperCase()),
            };
          }
          const obj = item as { slug?: string; name?: string };
          const slug = obj.slug || obj.name || 'beauty';
          const name = obj.name || slug.replace(/-/g, ' ').replace(/\b\w/g, (l) => l.toUpperCase());
          return { slug, name };
        });
        setCategories(mapped);
        if (mapped.length > 0 && !mapped.some((m) => m.slug === 'smartphones')) {
          setActiveSlug(mapped[0].slug);
        }
      })
      .catch(() => {});
  }, []);

  useEffect(() => {
    let active = true;
    setLoading(true);
    productApi
      .getProductsByCategory(activeSlug, { limit: 8, skip: 0 })
      .then((res) => {
        if (active) setPreviewItems(Array.isArray(res?.products) ? res.products : []);
      })
      .catch(() => {
        if (active) setPreviewItems([]);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [activeSlug]);

  const meta = DEPT_META[activeSlug] || {
    icon: 'shape-outline',
    accent: '#4A7C78',
    tagline: 'Handpicked top-rated items in this collection',
  };
  const activeName =
    categories.find((c) => c.slug === activeSlug)?.name ||
    activeSlug.replace(/-/g, ' ').replace(/\b\w/g, (l) => l.toUpperCase());

  return (
    <View style={{ flex: 1, backgroundColor: theme.colors.background }}>
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{
          padding: 16, paddingTop: 52,
          maxWidth: 1300,
          width: '100%',
          alignSelf: 'center',
          gap: 16,
        }}
      >
        {/* Interactive Department Rail */}
        <View>
          <Text variant="titleLarge" style={{ fontWeight: '900', marginBottom: 4 }}>
            🧭 Interactive Department Explorer
          </Text>
          <Text variant="bodySmall" style={{ color: theme.colors.onSurfaceVariant, marginBottom: 10 }}>
            Tap any department pill to dynamically preview curated products & instant deals
          </Text>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 8 }}>
            {categories.map((cat) => {
              const selected = cat.slug === activeSlug;
              const cMeta = DEPT_META[cat.slug];
              return (
                <Chip
                  key={cat.slug}
                  selected={selected}
                  icon={cMeta?.icon || 'tag-outline'}
                  onPress={() => setActiveSlug(cat.slug)}
                  style={selected ? { backgroundColor: '#3D6B67' } : undefined}
                  textStyle={selected ? { color: '#FFFFFF', fontWeight: '800' } : undefined}
                >
                  {cat.name}
                </Chip>
              );
            })}
          </ScrollView>
        </View>

        {/* Featured Department Spotlight Banner */}
        <Surface
          elevation={2}
          style={[
            styles.spotlightCard,
            { backgroundColor: '#3D6B67', borderColor: meta.accent },
          ]}
        >
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12, flex: 1 }}>
            <View style={[styles.iconOrb, { backgroundColor: meta.accent }]}>
              <Icon source={meta.icon} size={26} color="#FFFFFF" />
            </View>
            <View style={{ flex: 1 }}>
              <Text variant="labelSmall" style={{ color: '#D8CEDB', fontWeight: '800' }}>
                CURATED COLLECTION • {previewItems.length} FEATURED ITEMS
              </Text>
              <Text variant="headlineSmall" style={{ color: '#FFFFFF', fontWeight: '900' }}>
                {activeName}
              </Text>
              <Text variant="bodySmall" style={{ color: 'rgba(255,255,255,0.8)', marginTop: 2 }}>
                {meta.tagline}
              </Text>
            </View>
          </View>
          <Button
            mode="contained"
            buttonColor="#4A7C78"
            icon="arrow-right"
            contentStyle={{ flexDirection: 'row-reverse' }}
            onPress={() => router.push('/(app)/(tabs)/search')}
          >
            Full Catalog
          </Button>
        </Surface>

        {/* Live Interactive Product Showcase for Selected Department */}
        {loading ? (
          <View style={{ paddingVertical: 40, alignItems: 'center' }}>
            <ActivityIndicator size="large" color="#4A7C78" />
          </View>
        ) : (
          <View
            style={{
              flexDirection: 'row',
              flexWrap: 'wrap',
              gap: 12,
            }}
          >
            {previewItems.map((item) => {
              const salePrice = item.price * (1 - (item.discountPercentage || 0) / 100);
              return (
                <Surface
                  key={item.id}
                  elevation={1}
                  style={[
                    styles.previewCard,
                    {
                      width: isWide ? '23.8%' : '48%',
                      backgroundColor: theme.colors.surface,
                    },
                  ]}
                >
                  <TouchableOpacity onPress={() => router.push(`/(app)/product/${item.id}`)}>
                    <Image source={{ uri: item.thumbnail }} style={styles.previewImg} />
                    <View style={{ padding: 10 }}>
                      <Text variant="labelSmall" style={{ color: meta.accent, fontWeight: '800' }}>
                        ⭐ {item.rating.toFixed(1)} • {item.stock} in stock
                      </Text>
                      <Text variant="titleSmall" numberOfLines={1} style={{ fontWeight: '700', marginTop: 2 }}>
                        {item.title}
                      </Text>
                      <Text variant="titleMedium" style={{ fontWeight: '900', color: '#4A7C78', marginTop: 4 }}>
                        ${salePrice.toFixed(2)}
                      </Text>
                    </View>
                  </TouchableOpacity>
                  <View style={{ paddingHorizontal: 10, paddingBottom: 10 }}>
                    <Button
                      mode="contained-tonal"
                      compact
                      icon="cart-plus"
                      onPress={() => {
                        addToCart(item, 1);
                        setSnackbarMsg(`Added "${item.title}" to cart!`);
                      }}
                    >
                      Quick Add
                    </Button>
                  </View>
                </Surface>
              );
            })}
          </View>
        )}
      </ScrollView>

      <Snackbar visible={!!snackbarMsg} onDismiss={() => setSnackbarMsg('')} duration={1800}>
        {snackbarMsg}
      </Snackbar>
    </View>
  );
}

const styles = StyleSheet.create({
  spotlightCard: {
    borderRadius: 22,
    padding: 18,
    borderWidth: 1.5,
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
  },
  iconOrb: {
    width: 52,
    height: 52,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
  },
  previewCard: {
    borderRadius: 16,
    overflow: 'hidden',
  },
  previewImg: {
    width: '100%',
    height: 130,
    backgroundColor: '#F3F4F6',
  },
});
