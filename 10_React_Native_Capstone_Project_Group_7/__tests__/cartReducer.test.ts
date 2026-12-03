import { cartReducer, CartState, AVAILABLE_COUPONS } from '@/context/CartContext';
import { CartItem } from '@/types/product';

const sampleItem: CartItem = {
  productId: 10,
  title: 'Wireless Headphones',
  thumbnail: 'https://dummyjson.com/image/150',
  price: 100,
  discountPercentage: 10,
  quantity: 1,
  stock: 5,
};

const emptyState: CartState = {
  items: [],
  coupon: null,
  isHydrated: false,
  isCheckingOut: false,
};

describe('cartReducer', () => {
  it('hydrates cart items and marks isHydrated true', () => {
    const state = cartReducer(emptyState, { type: 'HYDRATE_CART', payload: [sampleItem] });
    expect(state.isHydrated).toBe(true);
    expect(state.items).toHaveLength(1);
  });

  it('adds a new item and increments quantity when added again up to stock cap', () => {
    let state = cartReducer(emptyState, { type: 'ADD_ITEM', payload: sampleItem });
    expect(state.items[0].quantity).toBe(1);

    state = cartReducer(state, { type: 'ADD_ITEM', payload: { ...sampleItem, quantity: 3 } });
    expect(state.items[0].quantity).toBe(4);

    // Exceeds stock of 5 -> capped at 5
    state = cartReducer(state, { type: 'ADD_ITEM', payload: { ...sampleItem, quantity: 4 } });
    expect(state.items[0].quantity).toBe(5);
  });

  it('updates item quantity and removes item if quantity <= 0', () => {
    const populated: CartState = { ...emptyState, items: [sampleItem] };
    const updated = cartReducer(populated, {
      type: 'UPDATE_QUANTITY',
      payload: { productId: 10, quantity: 3 },
    });
    expect(updated.items[0].quantity).toBe(3);

    const removed = cartReducer(updated, {
      type: 'UPDATE_QUANTITY',
      payload: { productId: 10, quantity: 0 },
    });
    expect(removed.items).toHaveLength(0);
  });

  it('applies and removes coupon codes', () => {
    const withCoupon = cartReducer(emptyState, {
      type: 'APPLY_COUPON',
      payload: AVAILABLE_COUPONS.WELCOME10,
    });
    expect(withCoupon.coupon?.code).toBe('WELCOME10');

    const clearedCoupon = cartReducer(withCoupon, { type: 'REMOVE_COUPON' });
    expect(clearedCoupon.coupon).toBeNull();
  });

  it('clears all items and coupon on CLEAR_CART', () => {
    const state: CartState = {
      items: [sampleItem],
      coupon: AVAILABLE_COUPONS.GROUP7,
      isHydrated: true,
      isCheckingOut: false,
    };
    const cleared = cartReducer(state, { type: 'CLEAR_CART' });
    expect(cleared.items).toHaveLength(0);
    expect(cleared.coupon).toBeNull();
  });
});
