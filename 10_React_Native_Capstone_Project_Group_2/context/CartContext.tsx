import React, { createContext, ReactNode, useCallback, useContext, useEffect, useMemo, useReducer, useRef } from 'react';
import type { CartItem } from '@/types/product';
import { cartStorage } from '@/utils/storage';

type CartAction =
  | { type: 'HYDRATE'; items: CartItem[] }
  | { type: 'SET_ITEMS'; items: CartItem[] };

function cartReducer(items: CartItem[], action: CartAction): CartItem[] {
  switch (action.type) {
    case 'HYDRATE':
    case 'SET_ITEMS':
      return action.items;
    default:
      return items;
  }
}

interface CartContextValue {
  items: CartItem[];
  isLoading: boolean;
  totalQuantity: number;
  addItem: (product: CartItem) => Promise<void>;
  updateQuantity: (productId: number, quantity: number) => Promise<void>;
  removeItem: (productId: number) => Promise<void>;
  clearCart: () => Promise<void>;
}

const CartContext = createContext<CartContextValue | undefined>(undefined);

export function CartProvider({ children }: { children: ReactNode }) {
  const [items, dispatch] = useReducer(cartReducer, []);
  const [isLoading, setIsLoading] = React.useState(true);
  const itemsRef = useRef<CartItem[]>([]);
  const queueRef = useRef<Promise<void>>(Promise.resolve());
  const hydrationRef = useRef<Promise<void>>(Promise.resolve());

  useEffect(() => {
    let active = true;
    hydrationRef.current = cartStorage.getCart().then((storedItems) => {
      if (active) {
        itemsRef.current = storedItems;
        dispatch({ type: 'HYDRATE', items: storedItems });
        setIsLoading(false);
      }
    }).catch((error: unknown) => {
      console.error('Failed to hydrate cart:', error);
      if (active) setIsLoading(false);
    });
    return () => {
      active = false;
    };
  }, []);

  const updateItems = useCallback((createNextItems: (currentItems: CartItem[]) => CartItem[]) => {
    const operation = queueRef.current.then(async () => {
      await hydrationRef.current;
      const nextItems = createNextItems(itemsRef.current);
      await cartStorage.setCart(nextItems);
      itemsRef.current = nextItems;
      dispatch({ type: 'SET_ITEMS', items: nextItems });
    });
    queueRef.current = operation.then(() => undefined, () => undefined);
    return operation;
  }, []);

  const addItem = useCallback(async (product: CartItem) => {
    await updateItems((currentItems) => {
      const existing = currentItems.find((item) => item.productId === product.productId);
      return existing
        ? currentItems.map((item) => item.productId === product.productId
            ? { ...item, quantity: Math.min(item.quantity + product.quantity, item.stock) }
            : item)
        : [...currentItems, product];
    });
  }, [updateItems]);

  const updateQuantity = useCallback(async (productId: number, quantity: number) => {
    await updateItems((currentItems) => quantity <= 0
      ? currentItems.filter((item) => item.productId !== productId)
      : currentItems.map((item) => item.productId === productId
          ? { ...item, quantity: Math.min(quantity, item.stock) }
          : item));
  }, [updateItems]);

  const removeItem = useCallback(async (productId: number) => {
    await updateItems((currentItems) => currentItems.filter((item) => item.productId !== productId));
  }, [updateItems]);

  const clearCart = useCallback(async () => {
    await updateItems(() => []);
  }, [updateItems]);

  const value = useMemo(() => ({
    items,
    isLoading,
    totalQuantity: items.reduce((total, item) => total + item.quantity, 0),
    addItem,
    updateQuantity,
    removeItem,
    clearCart,
  }), [items, isLoading, addItem, updateQuantity, removeItem, clearCart]);

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart(): CartContextValue {
  const context = useContext(CartContext);
  if (!context) throw new Error('useCart must be used within a CartProvider');
  return context;
}
