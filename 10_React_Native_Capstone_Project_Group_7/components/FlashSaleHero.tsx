import React, { useEffect, useState } from 'react';
import { View, StyleSheet, Pressable } from 'react-native';
import { Surface, Text, Button, useTheme, Icon } from 'react-native-paper';
import { useRouter } from 'expo-router';
import { useCart } from '@/context/CartContext';
import { MysteryDealModal } from './MysteryDealModal';
import { SmartBundleModal } from './SmartBundleModal';

interface Props {
  onClaimVoucher?: (code: string) => void;
}

export function FlashSaleHero({ onClaimVoucher }: Props) {
  const theme = useTheme();
  const router = useRouter();
  const cart = useCart() as any;
  const applyPromoSafe = (code: string) => cart.applyCoupon?.(code);
  const [secondsLeft, setSecondsLeft] = useState(2 * 3600 + 48 * 60 + 35);
  const [claimedCode, setClaimedCode] = useState<string | null>(null);
  const [mysteryOpen, setMysteryOpen] = useState(false);
  const [bundleOpen, setBundleOpen] = useState(false);

  useEffect(() => {
    const timer = setInterval(() => {
      setSecondsLeft((prev) => (prev > 0 ? prev - 1 : 2 * 3600));
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  const hrs = String(Math.floor(secondsLeft / 3600)).padStart(2, '0');
  const mins = String(Math.floor((secondsLeft % 3600) / 60)).padStart(2, '0');
  const secs = String(secondsLeft % 60).padStart(2, '0');

  const handleClaim = (code: string) => {
    setClaimedCode(code);
    applyPromoSafe(code);
    onClaimVoucher?.(code);
  };

  return (
    <View style={styles.wrapper}>
      {/* Multi-Layered Midnight-to-Coral Glassmorphic Hero */}
      <View style={styles.heroCanvas}>
        {/* Decorative Ambient Glow Circles */}
        <View style={styles.glowOrbTopRight} />
        <View style={styles.glowOrbBottomLeft} />

        <View style={styles.heroContent}>
          <View style={styles.badgeRow}>
            <View style={styles.hotPill}>
              <Icon source="lightning-bolt" size={14} color="#14132B" />
              <Text style={styles.hotPillText}>PAYDAY MEGA DROP</Text>
            </View>
            <View style={styles.timerBox}>
              <Text style={styles.timerText}>
                ⏱ {hrs}:{mins}:{secs}
              </Text>
            </View>
            <Pressable style={styles.mysteryPill} onPress={() => setBundleOpen(true)}>
              <Icon source="auto-fix" size={14} color="#FFFFFF" />
              <Text style={[styles.mysteryPillText, { color: '#FFFFFF' }]}>AI Bundle Builder →</Text>
            </Pressable>
            <Pressable style={styles.mysteryPill} onPress={() => setMysteryOpen(true)}>
              <Icon source="gift" size={14} color="#FFD54F" />
              <Text style={styles.mysteryPillText}>Open Mystery Box →</Text>
            </Pressable>
          </View>

          <Text variant="headlineMedium" style={styles.headline}>
            Curated Deals. Instant Savings. Zero Regrets.
          </Text>
          <Text variant="bodyMedium" style={styles.subheadline}>
            Grab limited-edition flash drops, compare specs side-by-side, and track your spending live with Smart Budget Guard.
          </Text>

          {/* Translucent Glass Voucher Strip */}
          <View style={styles.voucherRow}>
            {[
              { code: 'WELCOME10', desc: '10% OFF • Any Order' },
              { code: 'GROUP7', desc: '15% OFF • VIP Pass' },
              { code: 'SAVE20', desc: '$20 OFF • Min. $100' },
            ].map((v) => {
              const isClaimed = claimedCode === v.code;
              return (
                <View key={v.code} style={styles.glassVoucher}>
                  <View>
                    <Text style={styles.voucherCode}>{v.code}</Text>
                    <Text style={styles.voucherDesc}>{v.desc}</Text>
                  </View>
                  <Button
                    mode="contained"
                    compact
                    buttonColor={isClaimed ? '#10B981' : '#EE4D2D'}
                    textColor="#FFFFFF"
                    onPress={() => handleClaim(v.code)}
                  >
                    {isClaimed ? 'Active ✓' : 'Claim'}
                  </Button>
                </View>
              );
            })}
          </View>
        </View>
      </View>

      {/* Bento Merchandising Spotlight Cards (Quick-Jump Discovery) */}
      <View style={styles.bentoRow}>
        <Surface
          elevation={1}
          style={[styles.bentoCard, { backgroundColor: theme.colors.surface, borderLeftColor: '#EE4D2D' }]}
        >
          <Pressable style={styles.bentoInner} onPress={() => router.push('/(app)/(tabs)/search?q=phone')}>
            <View style={[styles.bentoIconWrap, { backgroundColor: '#FFE4DE' }]}>
              <Icon source="fire" size={22} color="#EE4D2D" />
            </View>
            <View style={{ flex: 1 }}>
              <Text variant="titleSmall" style={{ fontWeight: '800' }}>Trending Tech</Text>
              <Text variant="bodySmall" style={{ color: theme.colors.onSurfaceVariant }}>
                Flagship phones & accessories
              </Text>
            </View>
            <Icon source="chevron-right" size={20} color={theme.colors.onSurfaceVariant} />
          </Pressable>
        </Surface>

        <Surface
          elevation={1}
          style={[styles.bentoCard, { backgroundColor: theme.colors.surface, borderLeftColor: '#FF8F00' }]}
        >
          <Pressable style={styles.bentoInner} onPress={() => router.push('/(app)/(tabs)/search?q=beauty')}>
            <View style={[styles.bentoIconWrap, { backgroundColor: '#FFF0D6' }]}>
              <Icon source="star-shooting" size={22} color="#FF8F00" />
            </View>
            <View style={{ flex: 1 }}>
              <Text variant="titleSmall" style={{ fontWeight: '800' }}>4.5★ Best Sellers</Text>
              <Text variant="bodySmall" style={{ color: theme.colors.onSurfaceVariant }}>
                Top-rated skincare & lifestyle
              </Text>
            </View>
            <Icon source="chevron-right" size={20} color={theme.colors.onSurfaceVariant} />
          </Pressable>
        </Surface>

        <Surface
          elevation={1}
          style={[styles.bentoCard, { backgroundColor: theme.colors.surface, borderLeftColor: '#10B981' }]}
        >
          <Pressable style={styles.bentoInner} onPress={() => setMysteryOpen(true)}>
            <View style={[styles.bentoIconWrap, { backgroundColor: '#D1FAE5' }]}>
              <Icon source="gift-outline" size={22} color="#059669" />
            </View>
            <View style={{ flex: 1 }}>
              <Text variant="titleSmall" style={{ fontWeight: '800' }}>Mystery Deal Box</Text>
              <Text variant="bodySmall" style={{ color: theme.colors.onSurfaceVariant }}>
                Win up to 25% OFF instantly
              </Text>
            </View>
            <Icon source="chevron-right" size={20} color={theme.colors.onSurfaceVariant} />
          </Pressable>
        </Surface>
      </View>

      <SmartBundleModal
        visible={bundleOpen}
        onDismiss={() => setBundleOpen(false)}
        onBundleAdded={(msg) => onClaimVoucher?.(msg)}
      />
      <MysteryDealModal
        visible={mysteryOpen}
        onDismiss={() => setMysteryOpen(false)}
        onRewardClaimed={(code, title) => onClaimVoucher?.(`${title} (${code})`)}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    paddingHorizontal: 16,
    paddingTop: 12,
  },
  heroCanvas: {
    borderRadius: 24,
    backgroundColor: '#17153B',
    overflow: 'hidden',
    position: 'relative',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.14)',
  },
  glowOrbTopRight: {
    position: 'absolute',
    top: -60,
    right: -40,
    width: 260,
    height: 260,
    borderRadius: 130,
    backgroundColor: 'rgba(238, 77, 45, 0.42)',
  },
  glowOrbBottomLeft: {
    position: 'absolute',
    bottom: -80,
    left: -40,
    width: 240,
    height: 240,
    borderRadius: 120,
    backgroundColor: 'rgba(255, 143, 0, 0.25)',
  },
  heroContent: {
    padding: 22,
  },
  badgeRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    gap: 8,
    marginBottom: 10,
  },
  hotPill: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFD54F',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 999,
    gap: 4,
  },
  hotPillText: {
    color: '#14132B',
    fontWeight: '900',
    fontSize: 11,
    letterSpacing: 0.5,
  },
  timerBox: {
    backgroundColor: 'rgba(255,255,255,0.14)',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 999,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.2)',
  },
  timerText: {
    color: '#FFFFFF',
    fontWeight: '800',
    fontSize: 12,
  },
  mysteryPill: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(238, 77, 45, 0.35)',
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: 999,
    borderWidth: 1,
    borderColor: '#FFD54F',
    gap: 6,
  },
  mysteryPillText: {
    color: '#FFD54F',
    fontWeight: '800',
    fontSize: 12,
  },
  headline: {
    color: '#FFFFFF',
    fontWeight: '900',
    marginBottom: 6,
  },
  subheadline: {
    color: 'rgba(255,255,255,0.84)',
    marginBottom: 16,
    maxWidth: 680,
  },
  voucherRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
  },
  glassVoucher: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: 'rgba(255, 255, 255, 0.12)',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.22)',
    borderRadius: 14,
    paddingHorizontal: 14,
    paddingVertical: 10,
    gap: 12,
    minWidth: 215,
    flex: 1,
  },
  voucherCode: {
    color: '#FFD54F',
    fontWeight: '900',
    fontSize: 13,
    letterSpacing: 0.5,
  },
  voucherDesc: {
    color: '#FFFFFF',
    fontSize: 11,
    fontWeight: '600',
  },
  bentoRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
    marginTop: 12,
  },
  bentoCard: {
    flex: 1,
    minWidth: 230,
    borderRadius: 14,
    borderLeftWidth: 4,
  },
  bentoInner: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 12,
    gap: 10,
  },
  bentoIconWrap: {
    width: 40,
    height: 40,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
