/**
 * AsyncStorage Utilities
 * Wrapper for @react-native-async-storage/async-storage with TypeScript
 */

import AsyncStorage from '@react-native-async-storage/async-storage';
import type { AuthUser } from '@/types/auth';
import type { CartItem } from '@/types/product';

const STORAGE_KEYS = {
  AUTH_USER: 'auth_user',
  FAVORITES: 'favorite_recipe_ids',
  CART: 'cart_items',
  SETTINGS: 'user_settings',
  ADDRESSES: 'user_addresses',
  PAYMENT_METHODS: 'payment_methods',
} as const;

export type StorageKey = typeof STORAGE_KEYS[keyof typeof STORAGE_KEYS];

/**
 * Get item from storage with type safety
 */
export async function getStorageItem<T>(key: StorageKey): Promise<T | null> {
  try {
    const value = await AsyncStorage.getItem(key);
    return value ? JSON.parse(value) : null;
  } catch (error) {
    console.error(`Failed to get storage item ${key}:`, error);
    return null;
  }
}

/**
 * Set item in storage
 */
export async function setStorageItem<T>(key: StorageKey, value: T): Promise<void> {
  try {
    await AsyncStorage.setItem(key, JSON.stringify(value));
  } catch (error) {
    console.error(`Failed to set storage item ${key}:`, error);
    throw error;
  }
}

/**
 * Remove item from storage
 */
export async function removeStorageItem(key: StorageKey): Promise<void> {
  try {
    await AsyncStorage.removeItem(key);
  } catch (error) {
    console.error(`Failed to remove storage item ${key}:`, error);
  }
}

/**
 * Clear all app storage
 */
export async function clearAllStorage(): Promise<void> {
  try {
    await AsyncStorage.multiRemove(Object.values(STORAGE_KEYS));
  } catch (error) {
    console.error('Failed to clear storage:', error);
  }
}

/**
 * Get multiple items at once
 */
export async function getMultipleStorageItems<T extends Record<string, unknown>>(
  keys: StorageKey[]
): Promise<T> {
  try {
    const pairs = await AsyncStorage.multiGet(keys);
    const result = {} as T;
    pairs.forEach(([key, value]) => {
      (result as Record<string, unknown>)[key] = value ? JSON.parse(value) : null;
    });
    return result;
  } catch (error) {
    console.error('Failed to get multiple storage items:', error);
    return {} as T;
  }
}

/**
 * Set multiple items at once
 */
export async function setMultipleStorageItems(
  items: { key: StorageKey; value: unknown }[]
): Promise<void> {
  try {
    const pairs = items.map(({ key, value }): [string, string] => [key, JSON.stringify(value)]);
    await AsyncStorage.multiSet(pairs);
  } catch (error) {
    console.error('Failed to set multiple storage items:', error);
    throw error;
  }
}

// Specific helpers for common use cases

export const authStorage = {
  getUser: () => getStorageItem<AuthUser>(STORAGE_KEYS.AUTH_USER),
  setUser: (user: AuthUser) => setStorageItem(STORAGE_KEYS.AUTH_USER, user),
  clearUser: () => removeStorageItem(STORAGE_KEYS.AUTH_USER),
};

export const profileStorage = {
  getAddresses: async (): Promise<string[]> =>
    (await getStorageItem<string[]>(STORAGE_KEYS.ADDRESSES)) ?? [],
  setAddresses: (addresses: string[]) => setStorageItem(STORAGE_KEYS.ADDRESSES, addresses),
  getPaymentMethods: async (): Promise<string[]> =>
    (await getStorageItem<string[]>(STORAGE_KEYS.PAYMENT_METHODS)) ?? [],
  setPaymentMethods: (methods: string[]) => setStorageItem(STORAGE_KEYS.PAYMENT_METHODS, methods),
  getSettings: async (): Promise<{ notifications: boolean; darkMode: boolean }> =>
    (await getStorageItem<{ notifications: boolean; darkMode: boolean }>(STORAGE_KEYS.SETTINGS)) ?? {
      notifications: true,
      darkMode: false,
    },
  setSettings: (settings: { notifications: boolean; darkMode: boolean }) =>
    setStorageItem(STORAGE_KEYS.SETTINGS, settings),
};

export const favoritesStorage = {
  getIds: async (): Promise<number[]> =>
    (await getStorageItem<number[]>(STORAGE_KEYS.FAVORITES)) ?? [],
  setIds: (ids: number[]) => setStorageItem(STORAGE_KEYS.FAVORITES, ids),
  addId: async (id: number) => {
    const ids = await favoritesStorage.getIds();
    if (!ids.includes(id)) {
      await favoritesStorage.setIds([...ids, id]);
    }
  },
  removeId: async (id: number) => {
    const ids = await favoritesStorage.getIds();
    await favoritesStorage.setIds(ids.filter((i) => i !== id));
  },
  toggleId: async (id: number) => {
    const ids = await favoritesStorage.getIds();
    if (ids.includes(id)) {
      await favoritesStorage.removeId(id);
      return false;
    } else {
      await favoritesStorage.addId(id);
      return true;
    }
  },
};

export const cartStorage = {
  getCart: async (): Promise<CartItem[]> =>
    (await getStorageItem<CartItem[]>(STORAGE_KEYS.CART)) ?? [],
  setCart: (items: CartItem[]) => setStorageItem(STORAGE_KEYS.CART, items),
  addItem: async (item: CartItem) => {
    const items = await cartStorage.getCart();
    const existingIndex = items.findIndex((i) => i.productId === item.productId);
    if (existingIndex >= 0) {
      items[existingIndex].quantity += item.quantity;
    } else {
      items.push(item);
    }
    await cartStorage.setCart(items);
  },
  updateQuantity: async (productId: number, quantity: number) => {
    const items = await cartStorage.getCart();
    const index = items.findIndex((i) => i.productId === productId);
    if (index >= 0) {
      if (quantity <= 0) {
        items.splice(index, 1);
      } else {
        items[index].quantity = quantity;
      }
      await cartStorage.setCart(items);
    }
  },
  removeItem: async (productId: number) => {
    const items = await cartStorage.getCart();
    await cartStorage.setCart(items.filter((i) => i.productId !== productId));
  },
  clear: () => removeStorageItem(STORAGE_KEYS.CART),
};
