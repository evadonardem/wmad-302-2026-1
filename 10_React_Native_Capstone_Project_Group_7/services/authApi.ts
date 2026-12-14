/**
 * Auth API Service - DummyJSON Authentication
 * Docs: https://dummyjson.com/docs/auth
 */

import axios, { AxiosInstance, InternalAxiosRequestConfig } from 'axios';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { LoginCredentials, RegisterData, AuthUser, RefreshTokenResponse } from '@/types/auth';

const API_BASE_URL = 'https://dummyjson.com/auth';
const USERS_API_URL = 'https://dummyjson.com/users';
const AUTH_STORAGE_KEY = 'auth_user';

type UnauthorizedListener = () => void;

class AuthApiService {
  private client: AxiosInstance;
  private refreshTokenPromise: Promise<RefreshTokenResponse> | null = null;
  private currentUser: AuthUser | null = null;
  private onUnauthorized: UnauthorizedListener | null = null;

  constructor() {
    this.client = axios.create({
      baseURL: API_BASE_URL,
      timeout: 10000,
      headers: {
        'Content-Type': 'application/json',
      },
    });

    // Request interceptor to attach Bearer token
    this.client.interceptors.request.use(
      async (config: InternalAxiosRequestConfig) => {
        const token = await this.getAccessToken();
        if (token && config.headers) {
          config.headers.Authorization = `Bearer ${token}`;
        }
        return config;
      },
      (error) => Promise.reject(error)
    );

    // Response interceptor for automatic 401 token refresh
    this.client.interceptors.response.use(
      (response) => response,
      async (error) => {
        const originalRequest = error.config as InternalAxiosRequestConfig & { _retry?: boolean };

        if (error.response?.status === 401 && originalRequest && !originalRequest._retry) {
          originalRequest._retry = true;

          try {
            const tokens = await this.refreshAccessToken();
            if (originalRequest.headers) {
              originalRequest.headers.Authorization = `Bearer ${tokens.accessToken}`;
            }
            return this.client(originalRequest);
          } catch (refreshError) {
            await this.clearTokens();
            if (this.onUnauthorized) {
              this.onUnauthorized();
            }
            return Promise.reject(refreshError);
          }
        }

        return Promise.reject(error);
      }
    );
  }

  setUnauthorizedListener(listener: UnauthorizedListener | null): void {
    this.onUnauthorized = listener;
  }

  private async getAccessToken(): Promise<string | null> {
    if (this.currentUser?.token) {
      return this.currentUser.token;
    }
    const stored = await this.getStoredUser();
    return stored?.token ?? null;
  }

  private async getRefreshToken(): Promise<string | null> {
    if (this.currentUser?.refreshToken) {
      return this.currentUser.refreshToken;
    }
    const stored = await this.getStoredUser();
    return stored?.refreshToken ?? null;
  }

  async setTokens(user: AuthUser): Promise<void> {
    this.currentUser = user;
    await AsyncStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify(user));
  }

  async clearTokens(): Promise<void> {
    this.currentUser = null;
    await AsyncStorage.removeItem(AUTH_STORAGE_KEY);
  }

  /**
   * Login user with username and password
   * POST /auth/login
   */
  async login(credentials: LoginCredentials): Promise<AuthUser> {
    try {
      const response = await this.client.post<AuthUser & { accessToken?: string }>('/login', {
        username: credentials.username,
        password: credentials.password,
        expiresInMins: credentials.expiresInMins || 60,
      });

      const normalizedUser: AuthUser = {
        ...response.data,
        token: response.data.token || response.data.accessToken || '',
      };

      await this.setTokens(normalizedUser);
      return normalizedUser;
    } catch (error) {
      if (axios.isAxiosError(error)) {
        const message =
          (error.response?.data as { message?: string } | undefined)?.message ||
          'Invalid username or password';
        throw new Error(message);
      }
      throw error;
    }
  }

  /**
   * Register new user and establish authenticated session
   * POST /users/add (DummyJSON registration endpoint)
   */
  async register(data: RegisterData): Promise<AuthUser> {
    try {
      const response = await axios.post<Partial<AuthUser>>(`${USERS_API_URL}/add`, {
        firstName: data.firstName,
        lastName: data.lastName,
        username: data.username,
        password: data.password,
        email: data.email,
        age: data.age ?? 22,
        gender: data.gender ?? 'male',
        image:
          data.image ||
          `https://dummyjson.com/icon/${encodeURIComponent(data.username)}/128`,
      });

      // Attempt real login if credentials match an existing account; otherwise construct valid session from registered profile
      try {
        return await this.login({
          username: data.username,
          password: data.password,
        });
      } catch {
        const newUser: AuthUser = {
          id: response.data.id ?? Date.now(),
          username: response.data.username || data.username,
          email: response.data.email || data.email,
          firstName: response.data.firstName || data.firstName,
          lastName: response.data.lastName || data.lastName,
          gender: (response.data.gender as 'male' | 'female') || data.gender || 'male',
          image:
            response.data.image ||
            `https://dummyjson.com/icon/${encodeURIComponent(data.username)}/128`,
          token: `mock-jwt-${Date.now()}`,
          refreshToken: `mock-refresh-${Date.now()}`,
        };
        await this.setTokens(newUser);
        return newUser;
      }
    } catch (error) {
      if (axios.isAxiosError(error)) {
        const message =
          (error.response?.data as { message?: string } | undefined)?.message ||
          'Registration failed. Please try again.';
        throw new Error(message);
      }
      throw error;
    }
  }

  /**
   * Update user profile
   * PUT /users/{id}
   */
  async updateProfile(
    userId: number,
    updates: Partial<Pick<AuthUser, 'firstName' | 'lastName' | 'email' | 'username'>>
  ): Promise<AuthUser> {
    const current = await this.getStoredUser();
    try {
      const response = await axios.put<Partial<AuthUser>>(`${USERS_API_URL}/${userId}`, updates);
      const updatedUser: AuthUser = {
        ...(current as AuthUser),
        ...updates,
        ...response.data,
        token: current?.token || '',
        refreshToken: current?.refreshToken || '',
      };
      await this.setTokens(updatedUser);
      return updatedUser;
    } catch {
      // Fallback for newly created mock IDs not yet persisted on DummyJSON server
      if (!current) throw new Error('No authenticated user found');
      const updatedUser: AuthUser = {
        ...current,
        ...updates,
      };
      await this.setTokens(updatedUser);
      return updatedUser;
    }
  }

  /**
   * Get current user profile (requires valid token)
   * GET /auth/me
   */
  async getMe(): Promise<AuthUser> {
    const response = await this.client.get<AuthUser>('/me');
    return response.data;
  }

  /**
   * Refresh access token using refresh token
   * POST /auth/refresh
   */
  async refreshAccessToken(): Promise<RefreshTokenResponse> {
    if (this.refreshTokenPromise) {
      return this.refreshTokenPromise;
    }

    const refreshToken = await this.getRefreshToken();
    if (!refreshToken) {
      throw new Error('No refresh token available');
    }

    this.refreshTokenPromise = this.client
      .post<RefreshTokenResponse>('/refresh', {
        refreshToken,
        expiresInMins: 60,
      })
      .then(async (response) => {
        const currentUser = await this.getStoredUser();
        if (currentUser) {
          const updatedUser: AuthUser = {
            ...currentUser,
            token: response.data.accessToken,
            refreshToken: response.data.refreshToken,
          };
          await this.setTokens(updatedUser);
        }
        return response.data;
      })
      .catch(async (error) => {
        await this.clearTokens();
        throw error;
      })
      .finally(() => {
        this.refreshTokenPromise = null;
      });

    return this.refreshTokenPromise;
  }

  /**
   * Get stored user data from AsyncStorage
   */
  async getStoredUser(): Promise<AuthUser | null> {
    if (this.currentUser) {
      return this.currentUser;
    }
    try {
      const userData = await AsyncStorage.getItem(AUTH_STORAGE_KEY);
      if (userData) {
        this.currentUser = JSON.parse(userData) as AuthUser;
        return this.currentUser;
      }
      return null;
    } catch {
      return null;
    }
  }

  /**
   * Logout - clear local tokens
   */
  async logout(): Promise<void> {
    await this.clearTokens();
  }

  /**
   * Check if user has valid tokens stored
   */
  async hasValidTokens(): Promise<boolean> {
    const user = await this.getStoredUser();
    return !!(user?.token && user?.refreshToken);
  }
}

export const authApi = new AuthApiService();
export { AuthApiService };
