import React, { useEffect, useState } from 'react';
import { View, StyleSheet } from 'react-native';
import { Surface, Text, Button, Chip, useTheme, Icon } from 'react-native-paper';
import { useCart } from '@/context/CartContext';

interface Props {
  onClaimVoucher?: (code: string) => void;
}

export function FlashSaleHero({ onClaimVoucher }: Props) {
  const theme = useTheme();
  const { applyPromoCode } = useCart();
  const [secondsLeft, setSecondsLeft] = useState(2 * 3600 + 48 * 60 + 35);
  const [claimedCode, setClaimedCode] = useState<string | null>(null);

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
    applyPromoCode(code);
    onClaimVoucher?.(code);
  };

  return (
    <View style={styles.wrapper}>
      {/* Main Coral-Orange Promo Banner */}
      <Surface
        elevation={2}
        style={[styles.banner, { backgroundColor: theme.colors.primary }]}
      >
        <View style={styles.bannerTop}>
          <View style={{ flex: 1 }}>
            <View style={styles.badgeRow}>
              <View style={styles.hotPill}>
                <Icon source="lightning-bolt" size={14} color="#EE4D2D" />
                <Text style={styles.hotPillText}>PAYDAY FLASH SALE</Text>
              </View>
              <View style={styles.timerBox}>
                <Text style={styles.timerText}>
                  Ends in {hrs}:{mins}:{secs}
                </Text>
              </View>
            </View>

            <Text variant="headlineSmall" style={styles.headline}>
              Up to 50% OFF + Free Express Shipping!
            </Text>
            <Text variant="bodyMedium" style={styles.subheadline}>
              Claim your instant voucher below and save big on top-rated gadgets, beauty & lifestyle picks.
            </Text>
          </View>
        </View>

        {/* Claimable Voucher Strip */}
        <View style={styles.voucherRow}>
          {[
            { code: 'WELCOME10', desc: '10% OFF No Min.' },
            { code: 'GROUP7', desc: '15% OFF VIP Deal' },
            { code: 'SAVE20', desc: '$20 OFF Orders $100+' },
          ].map((v) => {
            const isClaimed = claimedCode === v.code;
            return (
              <Surface key={v.code} elevation={1} style={styles.voucherTicket}>
                <View>
                  <Text style={styles.voucherCode}>{v.code}</Text>
                  <Text style={styles.voucherDesc}>{v.desc}</Text>
                </View>
                <Button
                  mode={isClaimed ? 'outlined' : 'contained'}
                  compact
                  buttonColor={isClaimed ? '#FFFFFF' : '#EE4D2D'}
                  textColor={isClaimed ? '#EE4D2D' : '#FFFFFF'}
                  onPress={() => handleClaim(v.code)}
                >
                  {isClaimed ? 'Claimed ✓' : 'Claim'}
                </Button>
              </Surface>
            );
          })}
        </View>
      </Surface>

      {/* Trust & Shopping Perks Strip */}
      <View style={styles.perksRow}>
        <Chip compact icon="truck-fast-outline">Free Shipping $100+</Chip>
        <Chip compact icon="shield-check-outline">100% Authentic</Chip>
        <Chip compact icon="cash-refund">7-Day Easy Return</Chip>
        <Chip compact icon="cash-multiple">COD & E-Wallet Ready</Chip>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    paddingHorizontal: 16,
    paddingTop: 12,
  },
  banner: {
    borderRadius: 20,
    padding: 18,
    overflow: 'hidden',
  },
  bannerTop: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  badgeRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    gap: 8,
    marginBottom: 8,
  },
  hotPill: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFF3E0',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 999,
    gap: 4,
  },
  hotPillText: {
    color: '#EE4D2D',
    fontWeight: '900',
    fontSize: 11,
    letterSpacing: 0.5,
  },
  timerBox: {
    backgroundColor: 'rgba(0,0,0,0.28)',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 8,
  },
  timerText: {
    color: '#FFFFFF',
    fontWeight: '800',
    fontSize: 12,
    fontVariant: ['tabular-nums'],
  },
  headline: {
    color: '#FFFFFF',
    fontWeight: '900',
    marginBottom: 4,
  },
  subheadline: {
    color: 'rgba(255,255,255,0.92)',
    marginBottom: 14,
  },
  voucherRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
  },
  voucherTicket: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    paddingHorizontal: 12,
    paddingVertical: 8,
    gap: 12,
    minWidth: 215,
    flex: 1,
  },
  voucherCode: {
    color: '#EE4D2D',
    fontWeight: '900',
    fontSize: 13,
  },
  voucherDesc: {
    color: '#4A5568',
    fontSize: 11,
    fontWeight: '600',
  },
  perksRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginTop: 10,
  },
});
