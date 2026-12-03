import React, { useState, useEffect } from 'react';
import { View, StyleSheet } from 'react-native';
import { Text, Button, Surface, Icon } from 'react-native-paper';
import { useCart } from '@/context/CartContext';
import { SmartBundleModal } from './SmartBundleModal';
import { MysteryDealModal } from './MysteryDealModal';

interface Props {
  onClaimVoucher?: (msg: string) => void;
}

const VOUCHERS = [
  { code: 'WELCOME10', title: '10% OFF', subtitle: 'Any Order • No Minimum' },
  { code: 'GROUP7', title: '15% OFF', subtitle: 'VIP Pass • Instant Savings' },
  { code: 'SAVE20', title: '₱1,100 OFF', subtitle: 'Orders ₱5,500 & Above' },
];

export function FlashSaleHero({ onClaimVoucher }: Props) {
  const cart = useCart() as any;
  const applyPromoSafe = (code: string) =>
    (cart.applyPromoCode || cart.applyPromo || cart.setPromoCode || (() => {}))(code);

  const [secondsLeft, setSecondsLeft] = useState(10080);
  const [claimedCode, setClaimedCode] = useState<string | null>(null);
  const [bundleOpen, setBundleOpen] = useState(false);
  const [mysteryOpen, setMysteryOpen] = useState(false);

  useEffect(() => {
    const interval = setInterval(() => {
      setSecondsLeft((prev) => (prev > 0 ? prev - 1 : 10080));
    }, 1000);
    return () => clearInterval(interval);
  }, []);

  const hrs = String(Math.floor(secondsLeft / 3600)).padStart(2, '0');
  const mins = String(Math.floor((secondsLeft % 3600) / 60)).padStart(2, '0');
  const secs = String(secondsLeft % 60).padStart(2, '0');

  const handleClaim = (code: string) => {
    applyPromoSafe(code);
    setClaimedCode(code);
    onClaimVoucher?.(`Voucher ${code} applied to your bag!`);
  };

  return (
    <View style={{ paddingHorizontal: 18 }}>
      <Surface elevation={1} style={styles.heroCard}>
        {/* Top Row: Drop Badge & Countdown */}
        <View style={styles.topRow}>
          <View style={styles.dropPill}>
            <Icon source="lightning-bolt" size={14} color="#3B7A75" />
            <Text style={styles.dropText}>TODAY’S CURATED DROP</Text>
          </View>
          <View style={styles.timerPill}>
            <Icon source="clock-outline" size={14} color="#7A3E24" />
            <Text style={styles.timerText}>{`${hrs}:${mins}:${secs}`}</Text>
          </View>
        </View>

        <Text variant="headlineSmall" style={styles.headline}>
          Fresh Finds. Soft Prices. Zero Clutter.
        </Text>
        <Text variant="bodyMedium" style={styles.subhead}>
          Claim a one-tap voucher below or build an instant AI bundle with extra savings.
        </Text>

        {/* Interactive Feature Buttons */}
        <View style={styles.featureRow}>
          <Button
            mode="contained"
            icon="auto-fix"
            buttonColor="#3B7A75"
            onPress={() => setBundleOpen(true)}
            style={{ flex: 1 }}
          >
            AI Bundle
          </Button>
          <Button
            mode="contained-tonal"
            icon="gift-outline"
            buttonColor="#FCECE4"
            textColor="#7A3E24"
            onPress={() => setMysteryOpen(true)}
            style={{ flex: 1 }}
          >
            Mystery Box
          </Button>
        </View>

        {/* Clean Voucher Cards */}
        <View style={styles.voucherList}>
          {VOUCHERS.map((v) => {
            const isClaimed = claimedCode === v.code;
            return (
              <View key={v.code} style={styles.voucherRow}>
                <View style={{ flex: 1 }}>
                  <Text style={styles.voucherCode}>
                    {v.code} • <Text style={{ color: '#3B7A75' }}>{v.title}</Text>
                  </Text>
                  <Text style={styles.voucherSub}>{v.subtitle}</Text>
                </View>
                <Button
                  mode={isClaimed ? 'outlined' : 'contained'}
                  compact
                  buttonColor={isClaimed ? undefined : '#3B7A75'}
                  onPress={() => handleClaim(v.code)}
                >
                  {isClaimed ? 'Applied' : 'Claim'}
                </Button>
              </View>
            );
          })}
        </View>
      </Surface>

      <SmartBundleModal
        visible={bundleOpen}
        onDismiss={() => setBundleOpen(false)}
        onBundleAdded={(msg) => onClaimVoucher?.(msg)}
      />
      <MysteryDealModal
        visible={mysteryOpen}
        onDismiss={() => setMysteryOpen(false)}
        onPrizeWon={(msg) => onClaimVoucher?.(msg)}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  heroCard: {
    backgroundColor: '#EBF4F2',
    borderRadius: 22,
    padding: 18,
    borderWidth: 1,
    borderColor: '#CFE3DF',
    gap: 12,
  },
  topRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: 8,
  },
  dropPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: '#FFFFFF',
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 999,
  },
  dropText: {
    fontSize: 11,
    fontWeight: '800',
    color: '#1F4744',
  },
  timerPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: '#FCECE4',
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 999,
  },
  timerText: {
    fontSize: 12,
    fontWeight: '800',
    color: '#7A3E24',
  },
  headline: {
    fontWeight: '900',
    color: '#1E293B',
  },
  subhead: {
    color: '#475569',
    lineHeight: 20,
  },
  featureRow: {
    flexDirection: 'row',
    gap: 10,
  },
  voucherList: {
    gap: 8,
    marginTop: 2,
  },
  voucherRow: {
    backgroundColor: '#FFFFFF',
    borderRadius: 14,
    paddingHorizontal: 14,
    paddingVertical: 10,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 10,
    borderWidth: 1,
    borderColor: '#DCEAE7',
  },
  voucherCode: {
    fontSize: 13,
    fontWeight: '900',
    color: '#1E293B',
  },
  voucherSub: {
    fontSize: 11,
    color: '#64748B',
    marginTop: 1,
  },
});
