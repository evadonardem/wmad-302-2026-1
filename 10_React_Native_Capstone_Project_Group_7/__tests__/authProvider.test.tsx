import React from 'react';
import { renderHook, act, waitFor } from '@testing-library/react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { AuthProvider, useAuth } from '@/context/AuthContext';
import { authApi } from '@/services/authApi';
import { productApi } from '@/services/productApi';
import {
  getMultipleStorageItems,
  setMultipleStorageItems,
  authStorage,
} from '@/utils/storage';

jest.mock('expo-router', () => ({
  useRouter: () => ({ replace: jest.fn(), push: jest.fn() }),
}));

describe('AuthProvider & Extended Storage/API Coverage', () => {
  beforeEach(async () => {
    jest.clearAllMocks();
    await AsyncStorage.clear();
  });

  it('hydrates mock session, registers, updates profile, and logs out via AuthProvider', async () => {
    const regSpy = jest.spyOn(authApi, 'register').mockResolvedValueOnce({
      id: 210,
      username: 'grylle7',
      email: 'grylle@group7.dev',
      firstName: 'Grylle',
      lastName: 'Lapas',
      gender: 'male',
      image: 'avatar.png',
      token: 'mock-jwt-210',
      refreshToken: 'mock-refresh-210',
    });

    const updSpy = jest.spyOn(authApi, 'updateProfile').mockResolvedValueOnce({
      id: 210,
      username: 'grylle7',
      email: 'updated@group7.dev',
      firstName: 'Grylle',
      lastName: 'Updated',
      gender: 'male',
      image: 'avatar.png',
      token: 'mock-jwt-210',
      refreshToken: 'mock-refresh-210',
    });

    const wrapper = ({ children }: { children: React.ReactNode }) => (
      <AuthProvider>{children}</AuthProvider>
    );
    const { result } = renderHook(() => useAuth(), { wrapper });

    await waitFor(() => expect(result.current.isLoading).toBe(false));
    expect(result.current.isAuthenticated).toBe(false);

    await act(async () => {
      await result.current.register({
        firstName: 'Grylle',
        lastName: 'Lapas',
        username: 'grylle7',
        password: 'password123',
        email: 'grylle@group7.dev',
      });
    });

    expect(regSpy).toHaveBeenCalled();
    expect(result.current.isAuthenticated).toBe(true);
    expect(result.current.user?.username).toBe('grylle7');

    await act(async () => {
      await result.current.updateProfile({ lastName: 'Updated', email: 'updated@group7.dev' });
    });
    expect(updSpy).toHaveBeenCalled();
    expect(result.current.user?.lastName).toBe('Updated');

    await act(async () => {
      await result.current.logout();
    });
    expect(result.current.isAuthenticated).toBe(false);
    expect(result.current.user).toBeNull();
  });

  it('handles multi-key storage helpers and authStorage', async () => {
    await setMultipleStorageItems([
      { key: 'user_settings', value: { darkMode: true } },
      { key: 'favorite_recipe_ids', value: [1, 2, 3] },
    ]);

    const multi = await getMultipleStorageItems<{
      user_settings: { darkMode: boolean };
      favorite_recipe_ids: number[];
    }>(['user_settings', 'favorite_recipe_ids']);

    expect(multi.user_settings.darkMode).toBe(true);
    expect(multi.favorite_recipe_ids).toEqual([1, 2, 3]);

    await authStorage.setUser({
      id: 1,
      username: 'emilys',
      email: 'e@x.com',
      firstName: 'E',
      lastName: 'J',
      token: 't',
      refreshToken: 'r',
    });
    expect((await authStorage.getUser())?.username).toBe('emilys');
    await authStorage.clearUser();
    expect(await authStorage.getUser()).toBeNull();
  });

  it('covers remaining productApi cart/brand endpoints', async () => {
    const getSpy = jest.spyOn(productApi['client'], 'get').mockResolvedValue({ data: { carts: [], total: 0 } });
    const putSpy = jest.spyOn(productApi['client'], 'put').mockResolvedValue({ data: { id: 1 } });
    const delSpy = jest.spyOn(productApi['client'], 'delete').mockResolvedValue({ data: { isDeleted: true, deletedOn: '2026-11-29' } });

    await productApi.getProductsByBrand('Apple');
    await productApi.getUserCart(1);
    await productApi.getCartById(1);
    await productApi.updateCart(1, [{ id: 1, quantity: 2 }]);
    await productApi.deleteCart(1);
    await productApi.getAllCarts({ limit: 5 });

    expect(getSpy).toHaveBeenCalledTimes(4);
    expect(putSpy).toHaveBeenCalledTimes(1);
    expect(delSpy).toHaveBeenCalledTimes(1);
  });
});
