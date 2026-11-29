import React, { useState } from 'react';
import { View, StyleSheet, Pressable } from 'react-native';
import { Modal, Portal, Text, Button, IconButton, useTheme, Surface, Icon } from 'react-native-paper';
import { useCart } from '@/context/CartContext';

interface Props {
  visible: boolean;
  onDismiss: () => void;
  onRewardClaimed?: (code: string, label: string) => void;
}

const PRIZES = [
  { code: 'VIP25', title: '25% OFF VIP Jackpot!', desc: 'Instant 25% discount unlocked for your cart.' },
  { code: 'GROUP7', title: '15% OFF Group 7 Special!', desc: 'Exclusive 15% savings applied automatically.' },
  { code: 'SAVE20', title: '$20 OFF Mega Voucher!', desc: '$20 instant deduction on orders $100+.' },
];

export function MysteryDealModal({ visible, onDismiss, onRewardClaimed }: Props) {
  const theme = useTheme();
  const cart = useCart() as any;
  const applyPromoSafe = (code: string) => cart.applyCoupon?.(code);
  const [selectedBox, setSelectedBox] = useState<number | null>(null);
  const [wonPrize, setWonPrize] = useState<(typeof PRIZES)[number] | null>(null);

  const handlePickBox = (index: number) => {
    if (selectedBox !== null) return;
    setSelectedBox(index);
    const prize = PRIZES[index % PRIZES.length];
    setWonPrize(prize);
    applyPromoSafe(prize.code);
    onRewardClaimed?.(prize.code, prize.title);
  };

  return (
    <Portal>
      <Modal
        visible={visible}
        onDismiss={onDismiss}
        contentContainerStyle={[styles.modal, { backgroundColor: theme.colors.surface }]}
      >
        <View style={styles.header}>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
            <Icon source="gift-open-outline" size={24} color="#EE4D2D" />
            <Text variant="titleLarge" style={{ fontWeight: '800' }}>
              Daily Mystery Deal Box
            </Text>
          </View>
          <IconButton icon="close" size={22} onPress={onDismiss} />
        </View>

        <Text variant="bodyMedium" style={{ color: theme.colors.onSurfaceVariant, marginBottom: 16 }}>
          Tap 1 of the 3 mystery boxes below to reveal an instant voucher applied straight to your cart!
        </Text>

        <View style={styles.boxesRow}>
          {[0, 1, 2].map((idx) => {
            const isPicked = selectedBox === idx;
            return (
              <Pressable
                key={idx}
                onPress={() => handlePickBox(idx)}
                style={[
                  styles.mysteryBox,
                  {
                    backgroundColor: isPicked ? '#EE4D2D' : theme.colors.surfaceVariant,
                    borderColor: isPicked ? '#FFB300' : theme.colors.outlineVariant,
                  },
                ]}
              >
                <Icon
                  source={isPicked ? 'party-popper' : 'gift'}
                  size={36}
                  color={isPicked ? '#FFFFFF' : '#EE4D2D'}
                />
                <Text
                  variant="labelLarge"
                  style={{
                    fontWeight: '800',
                    marginTop: 8,
                    color: isPicked ? '#FFFFFF' : theme.colors.onSurface,
                  }}
                >
                  {isPicked ? 'UNLOCKED!' : `Box #${idx + 1}`}
                </Text>
              </Pressable>
            );
          })}
        </View>

        {wonPrize && (
          <Surface elevation={2} style={styles.rewardCard}>
            <Text variant="titleMedium" style={{ fontWeight: '900', color: '#EE4D2D' }}>
              🎉 {wonPrize.title}
            </Text>
            <Text variant="bodySmall" style={{ marginTop: 2, color: '#374151' }}>
              Code <Text style={{ fontWeight: '900' }}>{wonPrize.code}</Text> — {wonPrize.desc}
            </Text>
            <Button mode="contained" style={{ marginTop: 12 }} onPress={onDismiss}>
              Start Shopping with {wonPrize.code}
            </Button>
          </Surface>
        )}
      </Modal>
    </Portal>
  );
}

const styles = StyleSheet.create({
  modal: {
    margin: 16,
    padding: 20,
    borderRadius: 24,
    maxWidth: 500,
    width: '92%',
    alignSelf: 'center',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  boxesRow: {
    flexDirection: 'row',
    gap: 10,
    justifyContent: 'space-between',
  },
  mysteryBox: {
    flex: 1,
    paddingVertical: 22,
    borderRadius: 16,
    borderWidth: 2,
    alignItems: 'center',
    justifyContent: 'center',
  },
  rewardCard: {
    marginTop: 16,
    padding: 14,
    borderRadius: 14,
    backgroundColor: '#FFF8E1',
  },
});
