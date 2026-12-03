import AsyncStorage from '@react-native-async-storage/async-storage';
import { AuthApiService } from '@/services/authApi';
import { ProductApiService } from '@/services/productApi';

const mockPost = jest.fn();
const mockGet = jest.fn();
const mockPut = jest.fn();
const mockDelete = jest.fn();

jest.mock('axios', () => ({
  __esModule: true,
  default: {
    create: jest.fn(() => ({
      post: mockPost,
      get: mockGet,
      put: mockPut,
      delete: mockDelete,
      interceptors: {
        request: { use: jest.fn() },
        response: { use: jest.fn() },
      },
    })),
    post: jest.fn().mockResolvedValue({
      data: {
        id: 209,
        username: 'newuser',
        email: 'new@example.com',
        firstName: 'New',
        lastName: 'User',
        gender: 'male',
        image: 'avatar.png',
      },
    }),
    put: jest.fn().mockResolvedValue({
      data: { firstName: 'Updated', lastName: 'Name', email: 'updated@example.com' },
    }),
    isAxiosError: jest.fn(() => false),
  },
}));

describe('API Services Integration', () => {
  beforeEach(async () => {
    jest.clearAllMocks();
    await AsyncStorage.clear();
  });

  it('authenticates user via login and persists tokens', async () => {
    mockPost.mockResolvedValueOnce({
      data: {
        id: 1,
        username: 'emilys',
        email: 'emily@example.com',
        firstName: 'Emily',
        lastName: 'Johnson',
        gender: 'female',
        image: 'avatar.png',
        token: 'jwt-abc',
        refreshToken: 'ref-abc',
      },
    });

    const authService = new AuthApiService();
    const user = await authService.login({ username: 'emilys', password: 'emilyspass' });

    expect(user.username).toBe('emilys');
    expect(await authService.hasValidTokens()).toBe(true);

    await authService.logout();
    expect(await authService.getStoredUser()).toBeNull();
  });

  it('registers a new user and updates profile', async () => {
    mockPost.mockRejectedValueOnce(new Error('Mock user not in login table'));
    const authService = new AuthApiService();
    const registered = await authService.register({
      firstName: 'New',
      lastName: 'User',
      username: 'newuser',
      password: 'password123',
      email: 'new@example.com',
    });

    expect(registered.username).toBe('newuser');
    expect(registered.token).toContain('mock-jwt-');

    const updated = await authService.updateProfile(registered.id, { firstName: 'Updated' });
    expect(updated.firstName).toBe('Updated');
  });

  it('fetches paginated products, categories, search, and places checkout order', async () => {
    mockGet
      .mockResolvedValueOnce({
        data: { products: [{ id: 1, title: 'iPhone 15', price: 999 }], total: 1, skip: 0, limit: 12 },
      })
      .mockResolvedValueOnce({
        data: { products: [{ id: 1, title: 'iPhone 15', price: 999 }], total: 1, skip: 0, limit: 10 },
      })
      .mockResolvedValueOnce({
        data: { products: [{ id: 1, title: 'iPhone 15', price: 999 }], total: 1, skip: 0, limit: 10 },
      })
      .mockResolvedValueOnce({ data: ['smartphones', 'laptops'] })
      .mockResolvedValueOnce({ data: { id: 1, title: 'iPhone 15', price: 999 } });

    mockPost.mockResolvedValueOnce({
      data: {
        id: 501,
        userId: 1,
        products: [{ id: 1, quantity: 2 }],
        total: 1998,
        discountedTotal: 1998,
        totalProducts: 1,
        totalQuantity: 2,
      },
    });

    const productService = new ProductApiService();
    const list = await productService.getProducts({ limit: 12, skip: 0 });
    expect(list.products).toHaveLength(1);

    const searched = await productService.searchProducts('iphone');
    expect(searched.products[0].title).toBe('iPhone 15');

    const byCat = await productService.getProductsByCategory('smartphones');
    expect(byCat.products).toHaveLength(1);

    const cats = await productService.getCategories();
    expect(cats).toContain('smartphones');

    const single = await productService.getProductById(1);
    expect(single.id).toBe(1);

    const order = await productService.addCart({
      userId: 1,
      products: [{ id: 1, quantity: 2 }],
    });
    expect(order.id).toBe(501);
  });
});
