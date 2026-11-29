import { authReducer } from '@/context/AuthContext';
import { AuthState, AuthUser } from '@/types/auth';

const mockUser: AuthUser = {
  id: 1,
  username: 'emilys',
  email: 'emily@example.com',
  firstName: 'Emily',
  lastName: 'Johnson',
  gender: 'female',
  image: 'https://dummyjson.com/icon/emilys/128',
  token: 'access-token-123',
  refreshToken: 'refresh-token-123',
};

const baseState: AuthState = {
  user: null,
  isAuthenticated: false,
  isLoading: false,
  error: null,
};

describe('authReducer', () => {
  it('sets loading true on AUTH_START and clears previous errors', () => {
    const state = authReducer({ ...baseState, error: 'Old error' }, { type: 'AUTH_START' });
    expect(state.isLoading).toBe(true);
    expect(state.error).toBeNull();
  });

  it('stores user and sets authenticated on AUTH_SUCCESS', () => {
    const state = authReducer(baseState, { type: 'AUTH_SUCCESS', payload: mockUser });
    expect(state.isAuthenticated).toBe(true);
    expect(state.user).toEqual(mockUser);
    expect(state.isLoading).toBe(false);
  });

  it('records error message and resets auth on AUTH_FAILURE', () => {
    const state = authReducer(
      { ...baseState, isLoading: true },
      { type: 'AUTH_FAILURE', payload: 'Invalid credentials' }
    );
    expect(state.isAuthenticated).toBe(false);
    expect(state.user).toBeNull();
    expect(state.error).toBe('Invalid credentials');
  });

  it('clears user session on AUTH_LOGOUT', () => {
    const loggedIn: AuthState = { user: mockUser, isAuthenticated: true, isLoading: false, error: null };
    const state = authReducer(loggedIn, { type: 'AUTH_LOGOUT' });
    expect(state.user).toBeNull();
    expect(state.isAuthenticated).toBe(false);
  });

  it('hydrates stored user on AUTH_HYDRATE', () => {
    const state = authReducer({ ...baseState, isLoading: true }, { type: 'AUTH_HYDRATE', payload: mockUser });
    expect(state.isAuthenticated).toBe(true);
    expect(state.user?.username).toBe('emilys');
    expect(state.isLoading).toBe(false);
  });

  it('updates partial profile fields on AUTH_UPDATE_USER', () => {
    const loggedIn: AuthState = { user: mockUser, isAuthenticated: true, isLoading: false, error: null };
    const state = authReducer(loggedIn, {
      type: 'AUTH_UPDATE_USER',
      payload: { firstName: 'Grylle', email: 'grylle@example.com' },
    });
    expect(state.user?.firstName).toBe('Grylle');
    expect(state.user?.email).toBe('grylle@example.com');
    expect(state.user?.username).toBe('emilys');
  });

  it('clears error message on AUTH_CLEAR_ERROR', () => {
    const state = authReducer({ ...baseState, error: 'Network error' }, { type: 'AUTH_CLEAR_ERROR' });
    expect(state.error).toBeNull();
  });
});
