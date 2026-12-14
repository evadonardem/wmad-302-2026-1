import React from 'react';
import { renderHook, act } from '@testing-library/react-native';
import { render } from '@testing-library/react-native';
import { CartProvider, useCart } from '@/context/CartContext';
import { MarketplaceProvider, useMarketplace } from '@/context/MarketplaceContext';
import { ErrorBoundary } from '@/components/ErrorBoundary';
import { Product } from '@/types/product';

jest.mock('@/services/productApi', () => ({
  productApi: {
    addCart: jest.fn().mockResolvedValue({
      id: 777,
      userId: 1,
      products: [{ id: 1, quantity: 2 }],
      total: 120,
      discountedTotal: 108,
      totalProducts: 1,
      totalQuantity: 2,
    }),
  },
}));

const sampleProduct: Product = {
  id: 1,
  title: 'Mechanical Keyboard',
  description: 'RGB hot-swappable keyboard',
  category: 'electronics',
  price: 60,
  discountPercentage: 10,
  rating: 4.8,
  stock: 15,
  tags: ['keyboard'],
  sku: 'KB-001',
  weight: 800,
  dimensions: { width: 30, height: 4, depth: 12 },
  warrantyInformation: '1 year',
  shippingInformation: 'Ships tomorrow',
  availabilityStatus: 'In Stock',
  reviews: [],
  returnPolicy: '30 days',
  minimumOrderQuantity: 1,
  meta: { createdAt: '', updatedAt: '', barcode: '', qrCode: '' },
  images: ['kb.png'],
  thumbnail: 'kb.png',
};

describe('CartProvider & MarketplaceProvider Integration', () => {
  it('adds items, calculates discounts/coupons, and checks out', async () => {
    const wrapper = ({ children }: { children: React.ReactNode }) => (
      <CartProvider>{children}</CartProvider>
    );
    const { result } = renderHook(() => useCart(), { wrapper });

    act(() => {
      result.current.addToCart(sampleProduct, 2);
    });

    expect(result.current.totals.totalQuantity).toBe(2);
    expect(result.current.totals.subtotal).toBe(120);

    act(() => {
      const res = result.current.applyCoupon('WELCOME10');
      expect(res.success).toBe(true);
    });

    expect(result.current.coupon?.code).toBe('WELCOME10');
    expect(result.current.totals.couponDiscount).toBeGreaterThan(0);

    await act(async () => {
      const order = await result.current.checkout(1);
      expect(order.id).toBe(777);
    });

    expect(result.current.items).toHaveLength(0);
  });

  it('toggles wishlist, manages addresses, and toggles dark mode', () => {
    const wrapper = ({ children }: { children: React.ReactNode }) => (
      <MarketplaceProvider>{children}</MarketplaceProvider>
    );
    const { result } = renderHook(() => useMarketplace(), { wrapper });

    act(() => {
      result.current.toggleWishlist(42);
      result.current.toggleDarkMode();
      result.current.addAddress({
        label: 'Campus',
        recipientName: 'Group 7',
        phone: '09170000000',
        street: 'DMMMSU NLUC',
        city: 'Bacnotan, La Union',
        postalCode: '2515',
        isDefault: true,
      });
    });

    expect(result.current.isWishlisted(42)).toBe(true);
    expect(result.current.isDarkMode).toBe(true);
    expect(result.current.addresses.some((a) => a.label === 'Campus')).toBe(true);
  });

  it('renders fallback UI when a child throws inside ErrorBoundary', () => {
    const spy = jest.spyOn(console, 'error').mockImplementation(() => {});
    const Broken = () => {
      throw new Error('Test render crash');
    };

    const { getByText } = render(
      <ErrorBoundary>
        <Broken />
      </ErrorBoundary>
    );

    expect(getByText('Something went wrong')).toBeTruthy();
    expect(getByText('Test render crash')).toBeTruthy();
    spy.mockRestore();
  });
});
