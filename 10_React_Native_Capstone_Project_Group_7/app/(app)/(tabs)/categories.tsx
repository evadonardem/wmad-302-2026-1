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
import { formatPHP } from '@/utils/currency';
import { Product } from '@/types/product';

const EDITORIAL_EDITS = [
  {
    id: 'tech-studio',
    issue: 'ISSUE 01 • TECH & DESK',
    title: 'The Modern Creator Studio',
    subtitle: 'Minimalist laptops, crisp audio gear & everyday mobile upgrades.',
    categories: ['laptops', 'smartphones', 'mobile-accessories'],
    tint: '#E6F2F0',
    accent: '#3B7A75',
  },
  {
    id: 'daily-ritual',
    issue: 'ISSUE 02 • SELF-CARE',
    title: 'Morning Glow & Signature Scents',
    subtitle: 'Clean skincare staples and subtle fragrances curated for daily wear.',
    categories: ['beauty', 'fragrances'],
    tint: '#FDF0EA',
    accent: '#C97B5A',
  },
  {
    id: 'sanctuary',
    issue: 'ISSUE 03 • LIVING SPACE',
    title: 'Calm & Cozy Home Sanctuary',
    subtitle: 'Warm ambient lighting, sculptural decor & functional furniture.',
    categories: ['home-decoration', 'furniture', 'kitchen-accessories'],
    tint: '#EEF2F6',
    accent: '#475569',
  },
];

export default function EditorialCollectionsScreen() {
  const router = useRouter();
  const theme = useTheme();
  const { width } = useWindowDimensions();
  const isWide = width >= 860;
  const { addToCart } = useCart();

  const [products, setProducts] = useState<Product[]>([]);
  const [departments, setDepartments] = useState<{ slug: string; name: string }[]>([]);
  const [loading, setLoading] = useState(true);
  const [snackbarMsg, setSnackbarMsg] = useState('');

  useEffect(() => {
    Promise.all([
      productApi.getProducts({ limit: 80, skip: 0 }),
      productApi.getCategories(),
    ])
      .then(([prodRes, catRaw]) => {
        setProducts(Array.isArray(prodRes?.products) ? prodRes.products : []);
        if (Array.isArray(catRaw)) {
          setDepartments(
            catRaw.slice(0, 12).map((item: unknown) => {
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
            })
          );
        }
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  const handleAddBundle = (editProducts: Product[], title: string) => {
    const picks = editProducts.slice(0, 3);
    if (picks.length === 0) return;
    picks.forEach((p) => addToCart(p, 1));
    setSnackbarMsg(`Added ${picks.length} items from "${title}" to your bag!`);
  };

  return (
    <View style={{ flex: 1, backgroundColor: theme.colors.background }}>
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{
          paddingTop: 16,
          paddingBottom: 100,
          maxWidth: 1240,
          width: '100%',
          alignSelf: 'center',
          gap: 18,
        }}
      >
        {/* Header + Quick Department Strip */}
        <View style={{ paddingHorizontal: 18 }}>
          <Text variant="headlineSmall" style={{ fontWeight: '900', color: theme.colors.onBackground }}>
            Editorial Collections
          </Text>
          <Text variant="bodySmall" style={{ color: theme.colors.onSurfaceVariant, marginTop: 2 }}>
            Swipe through curated stories or jump straight to a department
          </Text>
        </View>

        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={{ paddingHorizontal: 18, gap: 8 }}
        >
          {departments.map((dept) => (
            <Chip
              key={dept.slug}
              compact
              onPress={() =>
                router.push({
                  pathname: '/(app)/(tabs)/search',
                  params: { category: dept.slug },
                })
              }
            >
              {dept.name}
            </Chip>
          ))}
        </ScrollView>

        {loading ? (
          <View style={{ paddingVertical: 48, alignItems: 'center' }}>
            <ActivityIndicator size="large" color={theme.colors.primary} />
          </View>
        ) : (
          <View style={{ paddingHorizontal: 18, gap: 20 }}>
            {EDITORIAL_EDITS.map((edit) => {
              const editItems = products.filter((p) => edit.categories.includes(p.category)).slice(0, 6);
              const coverItem = editItems[0];
              const bundleTotalUSD = editItems
                .slice(0, 3)
                .reduce((sum, p) => sum + p.price * (1 - (p.discountPercentage || 0) / 100), 0);

              return (
                <Surface
                  key={edit.id}
                  elevation={1}
                  style={[
                    styles.magazineCard,
                    {
                      backgroundColor: theme.colors.surface,
                      borderColor: theme.colors.outlineVariant,
                    },
                  ]}
                >
                  {/* Magazine Cover Banner */}
                  <View
                    style={[
                      styles.coverBanner,
                      {
                        backgroundColor: edit.tint,
                        flexDirection: isWide ? 'row' : 'column',
                      },
                    ]}
                  >
                    <View style={{ flex: 1, justifyContent: 'space-between', gap: 10 }}>
                      <View>
                        <View style={styles.issuePill}>
                          <Text style={{ fontSize: 10, fontWeight: '900', color: edit.accent }}>
                            {edit.issue}
                          </Text>
                        </View>
                        <Text
                          variant="headlineSmall"
                          style={{ fontWeight: '900', color: '#1E293B', marginTop: 8 }}
                        >
                          {edit.title}
                        </Text>
                        <Text variant="bodySmall" style={{ color: '#475569', marginTop: 4, lineHeight: 19 }}>
                          {edit.subtitle}
                        </Text>
                      </View>

                      <View style={styles.coverActions}>
                        <View>
                          <Text style={{ fontSize: 11, color: '#64748B' }}>3-Item Edit Bundle</Text>
                          <Text style={{ fontSize: 17, fontWeight: '900', color: '#1E293B' }}>
                            {formatPHP(bundleTotalUSD)}
                          </Text>
                        </View>
                        <Button
                          mode="contained"
                          compact
                          buttonColor={edit.accent}
                          icon="shopping-outline"
                          onPress={() => handleAddBundle(editItems, edit.title)}
                        >
                          Add Bundle
                        </Button>
                      </View>
                    </View>

                    {coverItem && (
                      <TouchableOpacity
                        activeOpacity={0.85}
                        onPress={() => router.push(`/(app)/product/${coverItem.id}`)}
                        style={[
                          styles.coverPhotoWrap,
                          { width: isWide ? 220 : '100%', height: isWide ? 180 : 140 },
                        ]}
                      >
                        <Image
                          source={{ uri: coverItem.thumbnail }}
                          style={styles.coverPhoto}
                          resizeMode="contain"
                        />
                        <View style={styles.featuredTag}>
                          <Text style={{ fontSize: 10, fontWeight: '800', color: '#1E293B' }}>
                            Featured • {formatPHP(coverItem.price)}
                          </Text>
                        </View>
                      </TouchableOpacity>
                    )}
                  </View>

                  {/* Horizontal Swipeable Product Shelf */}
                  <View style={{ padding: 14 }}>
                    <Text
                      variant="labelMedium"
                      style={{ fontWeight: '800', color: theme.colors.onSurfaceVariant, marginBottom: 10 }}
                    >
                      PIECES IN THIS COLLECTION ({editItems.length})
                    </Text>
                    <ScrollView
                      horizontal
                      showsHorizontalScrollIndicator={false}
                      contentContainerStyle={{ gap: 10 }}
                    >
                      {editItems.map((item) => {
                        const saleUSD = item.price * (1 - (item.discountPercentage || 0) / 100);
                        return (
                          <View
                            key={item.id}
                            style={[
                              styles.shelfItem,
                              {
                                backgroundColor: theme.colors.background,
                                borderColor: theme.colors.outlineVariant,
                              },
                            ]}
                          >
                            <TouchableOpacity onPress={() => router.push(`/(app)/product/${item.id}`)}>
                              <Image source={{ uri: item.thumbnail }} style={styles.shelfImg} />
                              <Text
                                numberOfLines={1}
                                style={{ fontSize: 12, fontWeight: '700', color: '#1E293B', marginTop: 6 }}
                              >
                                {item.title}
                              </Text>
                              <Text
                                style={{
                                  fontSize: 13,
                                  fontWeight: '900',
                                  color: edit.accent,
                                  marginTop: 2,
                                }}
                              >
                                {formatPHP(saleUSD)}
                              </Text>
                            </TouchableOpacity>
                            <Button
                              mode="outlined"
                              compact
                              style={{ marginTop: 8, borderRadius: 10 }}
                              onPress={() => {
                                addToCart(item, 1);
                                setSnackbarMsg(`Added "${item.title}" to bag`);
                              }}
                            >
                              + Bag
                            </Button>
                          </View>
                        );
                      })}
                    </ScrollView>
                  </View>
                </Surface>
              );
            })}
          </View>
        )}
      </ScrollView>

      <Snackbar
        visible={!!snackbarMsg}
        onDismiss={() => setSnackbarMsg('')}
        duration={2000}
        wrapperStyle={{ bottom: 86, zIndex: 90 }}
      >
        {snackbarMsg}
      </Snackbar>
    </View>
  );
}

const styles = StyleSheet.create({
  magazineCard: {
    borderRadius: 22,
    borderWidth: 1,
    overflow: 'hidden',
  },
  coverBanner: {
    padding: 18,
    gap: 14,
  },
  issuePill: {
    backgroundColor: '#FFFFFF',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 999,
    alignSelf: 'flex-start',
  },
  coverActions: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 6,
  },
  coverPhotoWrap: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 10,
    justifyContent: 'center',
    alignItems: 'center',
    position: 'relative',
  },
  coverPhoto: {
    width: '100%',
    height: '100%',
  },
  featuredTag: {
    position: 'absolute',
    bottom: 8,
    left: 8,
    backgroundColor: 'rgba(248,250,252,0.94)',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 8,
  },
  shelfItem: {
    width: 140,
    borderRadius: 14,
    padding: 10,
    borderWidth: 1,
  },
  shelfImg: {
    width: '100%',
    height: 84,
    borderRadius: 10,
    backgroundColor: '#FFFFFF',
  },
});
