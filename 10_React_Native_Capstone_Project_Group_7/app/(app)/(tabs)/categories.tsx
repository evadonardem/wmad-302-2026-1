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
import { formatPHP, toPHP } from '@/utils/currency';
import { Product } from '@/types/product';

const LOOKBOOKS = [
  {
    id: 'wfh',
    title: 'WFH Desk & Tech Setup',
    tag: 'PRODUCTIVITY EDIT',
    desc: 'Flagship laptops, smart accessories & ergonomic workspace essentials.',
    categories: ['laptops', 'mobile-accessories'],
    bg: '#E8F3F1',
    accent: '#3B7A75',
  },
  {
    id: 'glow',
    title: 'Everyday Glow & Scent Kit',
    tag: 'SELF-CARE EDIT',
    desc: 'Top-rated skincare, clean cosmetics & signature fragrances.',
    categories: ['beauty', 'fragrances'],
    bg: '#FCECE4',
    accent: '#C97B5A',
  },
  {
    id: 'home',
    title: 'Cozy Condo & Living Room',
    tag: 'INTERIOR EDIT',
    desc: 'Warm ambient lamps, minimalist furniture & modern kitchenware.',
    categories: ['home-decoration', 'furniture'],
    bg: '#EEF2F6',
    accent: '#475569',
  },
];

const BUDGET_TIERS = [
  { key: 'sulit', label: 'Sulit Finds (Under ₱1,500)', maxPHP: 1500 },
  { key: 'mid', label: 'Best Value (₱1,500 – ₱6,000)', minPHP: 1500, maxPHP: 6000 },
  { key: 'flagship', label: 'Flagship Steals (₱6,000+)', minPHP: 6000 },
] as const;

export default function LookbooksScreen() {
  const router = useRouter();
  const theme = useTheme();
  const { width } = useWindowDimensions();
  const isWide = width >= 860;
  const { addToCart } = useCart();

  const [allProducts, setAllProducts] = useState<Product[]>([]);
  const [selectedTier, setSelectedTier] = useState<'sulit' | 'mid' | 'flagship'>('sulit');
  const [loading, setLoading] = useState(true);
  const [snackbarMsg, setSnackbarMsg] = useState('');

  useEffect(() => {
    productApi
      .getProducts({ limit: 60, skip: 0 })
      .then((res) => {
        setAllProducts(Array.isArray(res?.products) ? res.products : []);
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  const handleAddLookbookSet = (cats: string[], title: string) => {
    const picks = allProducts.filter((p) => cats.includes(p.category)).slice(0, 2);
    if (picks.length === 0) return;
    picks.forEach((p) => addToCart(p, 1));
    setSnackbarMsg(`Added ${picks.length} curated items from "${title}" to your bag!`);
  };

  const tierFiltered = allProducts
    .filter((p) => {
      const pricePHP = toPHP(p.price * (1 - (p.discountPercentage || 0) / 100));
      if (selectedTier === 'sulit') return pricePHP < 1500;
      if (selectedTier === 'mid') return pricePHP >= 1500 && pricePHP <= 6000;
      return pricePHP > 6000;
    })
    .slice(0, 6);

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
          gap: 18,
        }}
      >
        <View>
          <Text variant="headlineSmall" style={{ fontWeight: '900', color: theme.colors.onBackground }}>
            Curated Lookbooks
          </Text>
          <Text variant="bodySmall" style={{ color: theme.colors.onSurfaceVariant, marginTop: 2 }}>
            Shop ready-made lifestyle edits or browse by your Peso budget
          </Text>
        </View>

        {loading ? (
          <View style={{ paddingVertical: 48, alignItems: 'center' }}>
            <ActivityIndicator size="large" color={theme.colors.primary} />
          </View>
        ) : (
          <>
            {/* Curated Lifestyle Lookbook Cards */}
            <View style={{ flexDirection: isWide ? 'row' : 'column', gap: 14 }}>
              {LOOKBOOKS.map((lb) => {
                const items = allProducts.filter((p) => lb.categories.includes(p.category)).slice(0, 3);
                const setTotalUSD = items.reduce(
                  (s, p) => s + p.price * (1 - (p.discountPercentage || 0) / 100),
                  0
                );

                return (
                  <Surface
                    key={lb.id}
                    elevation={1}
                    style={[
                      styles.lookbookCard,
                      {
                        flex: isWide ? 1 : undefined,
                        backgroundColor: lb.bg,
                      },
                    ]}
                  >
                    <Text style={{ fontSize: 11, fontWeight: '800', color: lb.accent }}>
                      {lb.tag}
                    </Text>
                    <Text variant="titleLarge" style={{ fontWeight: '900', color: '#1E293B', marginTop: 2 }}>
                      {lb.title}
                    </Text>
                    <Text variant="bodySmall" style={{ color: '#475569', marginTop: 4 }}>
                      {lb.desc}
                    </Text>

                    {/* Mini Product Preview Strip inside Lookbook */}
                    <View style={styles.thumbStrip}>
                      {items.map((item) => (
                        <TouchableOpacity
                          key={item.id}
                          onPress={() => router.push(`/(app)/product/${item.id}`)}
                          style={styles.miniItem}
                        >
                          <Image source={{ uri: item.thumbnail }} style={styles.miniImg} />
                          <Text numberOfLines={1} style={{ fontSize: 11, fontWeight: '700', marginTop: 4 }}>
                            {item.title}
                          </Text>
                          <Text style={{ fontSize: 11, fontWeight: '900', color: lb.accent }}>
                            {formatPHP(item.price * (1 - (item.discountPercentage || 0) / 100))}
                          </Text>
                        </TouchableOpacity>
                      ))}
                    </View>

                    <View style={styles.lookbookFooter}>
                      <View>
                        <Text style={{ fontSize: 11, color: '#64748B' }}>3-Piece Set Value</Text>
                        <Text style={{ fontSize: 16, fontWeight: '900', color: '#1E293B' }}>
                          {formatPHP(setTotalUSD)}
                        </Text>
                      </View>
                      <Button
                        mode="contained"
                        compact
                        buttonColor={lb.accent}
                        icon="shopping-outline"
                        onPress={() => handleAddLookbookSet(lb.categories, lb.title)}
                      >
                        Add Set to Bag
                      </Button>
                    </View>
                  </Surface>
                );
              })}
            </View>

            {/* Shop by Peso Budget Tier */}
            <View style={{ marginTop: 4 }}>
              <Text variant="titleMedium" style={{ fontWeight: '900', marginBottom: 10 }}>
                Shop by Peso Budget
              </Text>
              <ScrollView
                horizontal
                showsHorizontalScrollIndicator={false}
                contentContainerStyle={{ gap: 8, marginBottom: 14 }}
              >
                {BUDGET_TIERS.map((t) => (
                  <Chip
                    key={t.key}
                    selected={selectedTier === t.key}
                    onPress={() => setSelectedTier(t.key)}
                  >
                    {t.label}
                  </Chip>
                ))}
              </ScrollView>

              <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 12 }}>
                {tierFiltered.map((prod) => {
                  const saleUSD = prod.price * (1 - (prod.discountPercentage || 0) / 100);
                  return (
                    <Surface
                      key={prod.id}
                      elevation={1}
                      style={[
                        styles.tierCard,
                        {
                          width: isWide ? '32%' : '48%',
                          backgroundColor: theme.colors.surface,
                        },
                      ]}
                    >
                      <TouchableOpacity onPress={() => router.push(`/(app)/product/${prod.id}`)}>
                        <Image source={{ uri: prod.thumbnail }} style={styles.tierImg} />
                        <View style={{ padding: 10 }}>
                          <Text variant="labelLarge" numberOfLines={1} style={{ fontWeight: '700' }}>
                            {prod.title}
                          </Text>
                          <Text
                            variant="titleMedium"
                            style={{ color: theme.colors.primary, fontWeight: '900', marginTop: 2 }}
                          >
                            {formatPHP(saleUSD)}
                          </Text>
                        </View>
                      </TouchableOpacity>
                      <View style={{ paddingHorizontal: 10, paddingBottom: 10 }}>
                        <Button
                          mode="contained-tonal"
                          compact
                          onPress={() => {
                            addToCart(prod, 1);
                            setSnackbarMsg(`Added "${prod.title}" to bag`);
                          }}
                        >
                          Add to Bag
                        </Button>
                      </View>
                    </Surface>
                  );
                })}
              </View>
            </View>
          </>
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
  lookbookCard: {
    borderRadius: 22,
    padding: 16,
  },
  thumbStrip: {
    flexDirection: 'row',
    gap: 8,
    marginTop: 12,
  },
  miniItem: {
    flex: 1,
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    padding: 8,
  },
  miniImg: {
    width: '100%',
    height: 64,
    borderRadius: 8,
    backgroundColor: '#F1F5F9',
  },
  lookbookFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 14,
    paddingTop: 10,
    borderTopWidth: 1,
    borderTopColor: 'rgba(30,41,59,0.08)',
  },
  tierCard: {
    borderRadius: 16,
    overflow: 'hidden',
  },
  tierImg: {
    width: '100%',
    height: 125,
    backgroundColor: '#F1F5F9',
  },
});
