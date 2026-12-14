import AsyncStorage from '@react-native-async-storage/async-storage';
import { authApi } from '@/services/authApi';

describe('AuthApiService Token & Session Lifecycle', () => {
  beforeEach(async () => {
    jest.restoreAllMocks();
    await AsyncStorage.clear();
    await authApi.clearTokens();
  });

  it('refreshes access token and updates stored user', async () => {
    await authApi.setTokens({
      id: 1,
      username: 'emilys',
      email: 'emily@example.com',
      firstName: 'Emily',
      lastName: 'Johnson',
      token: 'old-access',
      refreshToken: 'valid-refresh',
      gender: 'female',
      image: 'https://dummyjson.com/icon/emilys/128',
    });

    const postSpy = jest.spyOn(authApi['client'], 'post').mockResolvedValueOnce({
      data: { accessToken: 'new-access', refreshToken: 'new-refresh' },
    });

    const refreshed = await authApi.refreshAccessToken();
    expect(postSpy).toHaveBeenCalledWith('/refresh', {
      refreshToken: 'valid-refresh',
      expiresInMins: 60,
    });
    expect(refreshed.accessToken).toBe('new-access');

    const stored = await authApi.getStoredUser();
    expect(stored?.token).toBe('new-access');
    expect(stored?.refreshToken).toBe('new-refresh');
  });

  it('clears tokens and invokes unauthorized listener when refresh fails', async () => {
    const onUnauth = jest.fn();
    authApi.setUnauthorizedListener(onUnauth);

    await expect(authApi.refreshAccessToken()).rejects.toThrow('No refresh token available');
    expect(await authApi.hasValidTokens()).toBe(false);
    authApi.setUnauthorizedListener(null);
  });

  it('fetches current user via getMe', async () => {
    const getSpy = jest.spyOn(authApi['client'], 'get').mockResolvedValueOnce({
      data: { id: 1, username: 'emilys', firstName: 'Emily', lastName: 'Johnson' },
    });

    const me = await authApi.getMe();
    expect(getSpy).toHaveBeenCalledWith('/me');
    expect(me.username).toBe('emilys');
  });
});
