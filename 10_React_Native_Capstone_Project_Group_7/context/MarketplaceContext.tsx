/**
 * Marketplace Preferences & Features Context
 * Manages Wishlist, Saved Shipping Addresses, Order History, and Dark Mode
 */
import React, {
  createContext,
  useContext,
  useState,
  useEffect,
  useCallback,
  ReactNode,
} from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Cart } from '@/types/product';

export interface ShippingAddress {
  id: string;
  label: string;
  recipientName: string;
  phone: string;
  street: string;
  city: string;
  postalCode: string;
  isDefault: boolean;
}

export interface LocalOrder extends Cart {
  orderDate: string;
  status: 'Processing' | 'Shipped' | 'Delivered';
  shippingAddress: string;
  paymentMethod: string;
}

interface MarketplaceContextType {
  wishlistIds: number[];
  isWishlisted: (productId: number) => boolean;
  toggleWishlist: (productId: number) => void;
  addresses: ShippingAddress[];
  addAddress: (address: Omit<ShippingAddress, 'id'>) => void;
  removeAddress: (id: string) => void;
  setDefaultAddress: (id: string) => void;
  localOrders: LocalOrder[];
  recordOrder: (order: LocalOrder) => void;
  isDarkMode: boolean;
  toggleDarkMode: () => void;
}

const KEYS = {
  WISHLIST: 'marketplace_wishlist',
  ADDRESSES: 'marketplace_addresses',
  ORDERS: 'marketplace_orders',
  DARK_MODE: 'marketplace_dark_mode',
};

const DEFAULT_ADDRESSES: ShippingAddress[] = [
  {
    id: 'addr-1',
    label: 'Home',
    recipientName: 'Grylle Lapas',
    phone: '+63 917 555 0107',
    street: '104 Rizal Avenue, Brgy. Ili Norte',
    city: 'San Juan, La Union',
    postalCode: '2514',
    isDefault: true,
  },
];

const MarketplaceContext = createContext<MarketplaceContextType | undefined>(undefined);

export function MarketplaceProvider({ children }: { children: ReactNode }) {
  const [wishlistIds, setWishlistIds] = useState<number[]>([]);
  const [addresses, setAddresses] = useState<ShippingAddress[]>(DEFAULT_ADDRESSES);
  const [localOrders, setLocalOrders] = useState<LocalOrder[]>([]);
  const [isDarkMode, setIsDarkMode] = useState(false);

  useEffect(() => {
    const hydrate = async () => {
      try {
        const [rawWish, rawAddr, rawOrders, rawDark] = await AsyncStorage.multiGet([
          KEYS.WISHLIST,
          KEYS.ADDRESSES,
          KEYS.ORDERS,
          KEYS.DARK_MODE,
        ]);
        if (rawWish[1]) setWishlistIds(JSON.parse(rawWish[1]) as number[]);
        if (rawAddr[1]) setAddresses(JSON.parse(rawAddr[1]) as ShippingAddress[]);
        if (rawOrders[1]) setLocalOrders(JSON.parse(rawOrders[1]) as LocalOrder[]);
        if (rawDark[1]) setIsDarkMode(JSON.parse(rawDark[1]) as boolean);
      } catch (err) {
        console.error('Failed to hydrate marketplace preferences:', err);
      }
    };
    hydrate();
  }, []);

  const isWishlisted = useCallback(
    (productId: number) => wishlistIds.includes(productId),
    [wishlistIds]
  );

  const toggleWishlist = useCallback((productId: number) => {
    setWishlistIds((prev) => {
      const next = prev.includes(productId)
        ? prev.filter((id) => id !== productId)
        : [...prev, productId];
      AsyncStorage.setItem(KEYS.WISHLIST, JSON.stringify(next)).catch(() => {});
      return next;
    });
  }, []);

  const addAddress = useCallback((address: Omit<ShippingAddress, 'id'>) => {
    setAddresses((prev) => {
      const base = address.isDefault
        ? prev.map((a) => ({ ...a, isDefault: false }))
        : prev;
      const next = [
        ...base,
        {
          ...address,
          id: `addr-${Date.now()}`,
          isDefault: base.length === 0 ? true : address.isDefault,
        },
      ];
      AsyncStorage.setItem(KEYS.ADDRESSES, JSON.stringify(next)).catch(() => {});
      return next;
    });
  }, []);

  const removeAddress = useCallback((id: string) => {
    setAddresses((prev) => {
      const next = prev.filter((a) => a.id !== id);
      if (next.length > 0 && !next.some((a) => a.isDefault)) {
        next[0] = { ...next[0], isDefault: true };
      }
      AsyncStorage.setItem(KEYS.ADDRESSES, JSON.stringify(next)).catch(() => {});
      return next;
    });
  }, []);

  const setDefaultAddress = useCallback((id: string) => {
    setAddresses((prev) => {
      const next = prev.map((a) => ({ ...a, isDefault: a.id === id }));
      AsyncStorage.setItem(KEYS.ADDRESSES, JSON.stringify(next)).catch(() => {});
      return next;
    });
  }, []);

  const recordOrder = useCallback((order: LocalOrder) => {
    setLocalOrders((prev) => {
      const next = [order, ...prev];
      AsyncStorage.setItem(KEYS.ORDERS, JSON.stringify(next)).catch(() => {});
      return next;
    });
  }, []);

  const toggleDarkMode = useCallback(() => {
    setIsDarkMode((prev) => {
      const next = !prev;
      AsyncStorage.setItem(KEYS.DARK_MODE, JSON.stringify(next)).catch(() => {});
      return next;
    });
  }, []);

  return (
    <MarketplaceContext.Provider
      value={{
        wishlistIds,
        isWishlisted,
        toggleWishlist,
        addresses,
        addAddress,
        removeAddress,
        setDefaultAddress,
        localOrders,
        recordOrder,
        isDarkMode,
        toggleDarkMode,
      }}
    >
      {children}
    </MarketplaceContext.Provider>
  );
}

export function useMarketplace(): MarketplaceContextType {
  const context = useContext(MarketplaceContext);
  if (!context) {
    throw new Error('useMarketplace must be used within a MarketplaceProvider');
  }
  return context;
}
