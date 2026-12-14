/**
 * Cart Context with useReducer + AsyncStorage Persistence
 * Supports quantity management, promo codes, and DummyJSON checkout
 */
import React, {
  createContext,
  useContext,
  useReducer,
  useEffect,
  useCallback,
  useMemo,
  ReactNode,
} from 'react';
import { CartItem, Cart, Product } from '@/types/product';
import { cartStorage } from '@/utils/storage';
import { productApi } from '@/services/productApi';

export interface Coupon {
  code: string;
  discountPercent: number;
  description: string;
}

export const AVAILABLE_COUPONS: Record<string, Coupon> = {
  WELCOME10: { code: 'WELCOME10', discountPercent: 10, description: '10% off your order' },
  SAVE20: { code: 'SAVE20', discountPercent: 20, description: '20% mega promo discount' },
  GROUP7: { code: 'GROUP7', discountPercent: 15, description: '15% Group 7 VIP voucher' },
};

export interface CartState {
  items: CartItem[];
  coupon: Coupon | null;
  isHydrated: boolean;
  isCheckingOut: boolean;
}

export type CartAction =
  | { type: 'HYDRATE_CART'; payload: CartItem[] }
  | { type: 'ADD_ITEM'; payload: CartItem }
  | { type: 'UPDATE_QUANTITY'; payload: { productId: number; quantity: number } }
  | { type: 'REMOVE_ITEM'; payload: number }
  | { type: 'APPLY_COUPON'; payload: Coupon }
  | { type: 'REMOVE_COUPON' }
  | { type: 'CLEAR_CART' }
  | { type: 'SET_CHECKING_OUT'; payload: boolean };

const initialState: CartState = {
  items: [],
  coupon: null,
  isHydrated: false,
  isCheckingOut: false,
};

export function cartReducer(state: CartState, action: CartAction): CartState {
  switch (action.type) {
    case 'HYDRATE_CART':
      return {
        ...state,
        items: action.payload,
        isHydrated: true,
      };

    case 'ADD_ITEM': {
      const existingIndex = state.items.findIndex(
        (item) => item.productId === action.payload.productId
      );
      if (existingIndex >= 0) {
        const updatedItems = [...state.items];
        const current = updatedItems[existingIndex];
        const maxStock = action.payload.stock || 99;
        updatedItems[existingIndex] = {
          ...current,
          quantity: Math.min(current.quantity + action.payload.quantity, maxStock),
        };
        return { ...state, items: updatedItems };
      }
      return {
        ...state,
        items: [...state.items, action.payload],
      };
    }

    case 'UPDATE_QUANTITY': {
      const { productId, quantity } = action.payload;
      if (quantity <= 0) {
        return {
          ...state,
          items: state.items.filter((item) => item.productId !== productId),
        };
      }
      return {
        ...state,
        items: state.items.map((item) =>
          item.productId === productId
            ? { ...item, quantity: Math.min(quantity, item.stock || 99) }
            : item
        ),
      };
    }

    case 'REMOVE_ITEM':
      return {
        ...state,
        items: state.items.filter((item) => item.productId !== action.payload),
      };

    case 'APPLY_COUPON':
      return {
        ...state,
        coupon: action.payload,
      };

    case 'REMOVE_COUPON':
      return {
        ...state,
        coupon: null,
      };

    case 'CLEAR_CART':
      return {
        ...state,
        items: [],
        coupon: null,
      };

    case 'SET_CHECKING_OUT':
      return {
        ...state,
        isCheckingOut: action.payload,
      };

    default:
      return state;
  }
}

interface CartTotals {
  subtotal: number;
  productDiscount: number;
  couponDiscount: number;
  shippingFee: number;
  finalTotal: number;
  totalProducts: number;
  totalQuantity: number;
}

interface CartContextType extends CartState {
  totals: CartTotals;
  addToCart: (product: Product, quantity?: number) => void;
  updateQuantity: (productId: number, quantity: number) => void;
  removeFromCart: (productId: number) => void;
  applyCoupon: (code: string) => { success: boolean; message: string };
  removeCoupon: () => void;
  clearCart: () => void;
  checkout: (userId: number) => Promise<Cart>;
}

const CartContext = createContext<CartContextType | undefined>(undefined);

export function CartProvider({ children }: { children: ReactNode }) {
  const [state, dispatch] = useReducer(cartReducer, initialState);

  // Hydrate cart from AsyncStorage on mount
  useEffect(() => {
    const loadCart = async () => {
      const savedItems = await cartStorage.getCart();
      dispatch({ type: 'HYDRATE_CART', payload: savedItems });
    };
    loadCart();
  }, []);

  // Persist cart changes to AsyncStorage
  useEffect(() => {
    if (state.isHydrated) {
      cartStorage.setCart(state.items).catch((err) => {
        console.error('Failed to persist cart:', err);
      });
    }
  }, [state.items, state.isHydrated]);

  const addToCart = useCallback((product: Product, quantity: number = 1) => {
    dispatch({
      type: 'ADD_ITEM',
      payload: {
        productId: product.id,
        title: product.title,
        thumbnail: product.thumbnail,
        price: product.price,
        discountPercentage: product.discountPercentage || 0,
        quantity,
        stock: product.stock || 99,
      },
    });
  }, []);

  const updateQuantity = useCallback((productId: number, quantity: number) => {
    dispatch({ type: 'UPDATE_QUANTITY', payload: { productId, quantity } });
  }, []);

  const removeFromCart = useCallback((productId: number) => {
    dispatch({ type: 'REMOVE_ITEM', payload: productId });
  }, []);

  const applyCoupon = useCallback((rawCode: string): { success: boolean; message: string } => {
    const normalized = rawCode.trim().toUpperCase();
    if (!normalized) {
      return { success: false, message: 'Please enter a coupon code.' };
    }
    const found = AVAILABLE_COUPONS[normalized];
    if (!found) {
      return {
        success: false,
        message: 'Invalid coupon. Try WELCOME10, GROUP7, or SAVE20.',
      };
    }
    dispatch({ type: 'APPLY_COUPON', payload: found });
    return { success: true, message: `${found.code} applied (${found.description})!` };
  }, []);

  const removeCoupon = useCallback(() => {
    dispatch({ type: 'REMOVE_COUPON' });
  }, []);

  const clearCart = useCallback(() => {
    dispatch({ type: 'CLEAR_CART' });
  }, []);

  const totals = useMemo<CartTotals>(() => {
    let subtotal = 0;
    let productDiscount = 0;
    let totalQuantity = 0;

    for (const item of state.items) {
      const lineTotal = item.price * item.quantity;
      const lineDiscount = lineTotal * ((item.discountPercentage || 0) / 100);
      subtotal += lineTotal;
      productDiscount += lineDiscount;
      totalQuantity += item.quantity;
    }

    const afterProductDiscount = Math.max(0, subtotal - productDiscount);
    const couponDiscount = state.coupon
      ? afterProductDiscount * (state.coupon.discountPercent / 100)
      : 0;
    const discountedItemsTotal = Math.max(0, afterProductDiscount - couponDiscount);
    const shippingFee = state.items.length === 0 || discountedItemsTotal >= 50 ? 0 : 4.99;
    const finalTotal = discountedItemsTotal + shippingFee;

    return {
      subtotal,
      productDiscount,
      couponDiscount,
      shippingFee,
      finalTotal,
      totalProducts: state.items.length,
      totalQuantity,
    };
  }, [state.items, state.coupon]);

  const checkout = useCallback(
    async (userId: number): Promise<Cart> => {
      if (state.items.length === 0) {
        throw new Error('Your cart is empty');
      }
      dispatch({ type: 'SET_CHECKING_OUT', payload: true });
      try {
        // DummyJSON /carts/add expects valid user IDs (1..208); fallback to 1 for newly registered mock IDs
        const apiUserId = userId > 0 && userId <= 208 ? userId : 1;
        const createdCart = await productApi.addCart({
          userId: apiUserId,
          products: state.items.map((item) => ({
            id: item.productId,
            quantity: item.quantity,
          })),
        });
        dispatch({ type: 'CLEAR_CART' });
        return createdCart;
      } finally {
        dispatch({ type: 'SET_CHECKING_OUT', payload: false });
      }
    },
    [state.items]
  );

  return (
    <CartContext.Provider
      value={{
        ...state,
        totals,
        addToCart,
        updateQuantity,
        removeFromCart,
        applyCoupon,
        removeCoupon,
        clearCart,
        checkout,
      }}
    >
      {children}
    </CartContext.Provider>
  );
}

export function useCart(): CartContextType {
  const context = useContext(CartContext);
  if (!context) {
    throw new Error('useCart must be used within a CartProvider');
  }
  return context;
}
