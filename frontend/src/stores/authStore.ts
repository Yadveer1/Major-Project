import { create } from 'zustand';
import { UserSummary, LoginRequest, RegisterRequest } from '@/types/auth';
import { authApi } from '@/api/authApi';
import { getErrorMessage } from '@/api/client';

interface AuthState {
  user: UserSummary | null;
  accessToken: string | null;
  refreshToken: string | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  error: string | null;
  login: (credentials: LoginRequest) => Promise<void>;
  register: (payload: RegisterRequest) => Promise<void>;
  logout: () => Promise<void>;
  fetchCurrentUser: () => Promise<void>;
  initAuth: () => Promise<void>;
  clearError: () => void;
}

export const useAuthStore = create<AuthState>((set, get) => ({
  user: null,
  accessToken: localStorage.getItem('campusos_access_token'),
  refreshToken: localStorage.getItem('campusos_refresh_token'),
  isAuthenticated: !!localStorage.getItem('campusos_access_token'),
  isLoading: true,
  error: null,

  login: async (credentials: LoginRequest) => {
    set({ isLoading: true, error: null });
    try {
      const response = await authApi.login(credentials);
      const authData = response.data;

      localStorage.setItem('campusos_access_token', authData.accessToken);
      localStorage.setItem('campusos_refresh_token', authData.refreshToken);
      localStorage.setItem('campusos_user', JSON.stringify(authData.user));

      set({
        user: authData.user,
        accessToken: authData.accessToken,
        refreshToken: authData.refreshToken,
        isAuthenticated: true,
        isLoading: false,
        error: null,
      });
    } catch (err) {
      const message = getErrorMessage(err);
      set({ error: message, isLoading: false });
      throw err;
    }
  },

  register: async (payload: RegisterRequest) => {
    set({ isLoading: true, error: null });
    try {
      const response = await authApi.register(payload);
      const authData = response.data;

      localStorage.setItem('campusos_access_token', authData.accessToken);
      localStorage.setItem('campusos_refresh_token', authData.refreshToken);
      localStorage.setItem('campusos_user', JSON.stringify(authData.user));

      set({
        user: authData.user,
        accessToken: authData.accessToken,
        refreshToken: authData.refreshToken,
        isAuthenticated: true,
        isLoading: false,
        error: null,
      });
    } catch (err) {
      const message = getErrorMessage(err);
      set({ error: message, isLoading: false });
      throw err;
    }
  },

  logout: async () => {
    const refreshToken = localStorage.getItem('campusos_refresh_token');
    try {
      if (refreshToken) {
        await authApi.logout(refreshToken);
      }
    } catch {
      // Ignored during logout
    } finally {
      localStorage.removeItem('campusos_access_token');
      localStorage.removeItem('campusos_refresh_token');
      localStorage.removeItem('campusos_user');

      set({
        user: null,
        accessToken: null,
        refreshToken: null,
        isAuthenticated: false,
        isLoading: false,
        error: null,
      });
    }
  },

  fetchCurrentUser: async () => {
    try {
      const res = await authApi.getMe();
      if (res.data) {
        localStorage.setItem('campusos_user', JSON.stringify(res.data));
        set({ user: res.data, isAuthenticated: true });
      }
    } catch {
      // If fetching me fails with unauthorized, logout
      get().logout();
    }
  },

  initAuth: async () => {
    const token = localStorage.getItem('campusos_access_token');
    const cachedUser = localStorage.getItem('campusos_user');

    if (!token) {
      set({ isLoading: false, isAuthenticated: false, user: null });
      return;
    }

    if (cachedUser) {
      try {
        set({ user: JSON.parse(cachedUser), isAuthenticated: true });
      } catch {
        // Ignore json parse error
      }
    }

    try {
      await get().fetchCurrentUser();
    } finally {
      set({ isLoading: false });
    }
  },

  clearError: () => set({ error: null }),
}));

// Listen for global unauthorized events from axios interceptor
if (typeof window !== 'undefined') {
  window.addEventListener('auth:tokens-refreshed', (event: Event) => {
    const { accessToken, refreshToken } = (event as CustomEvent<{ accessToken: string; refreshToken: string }>).detail;
    useAuthStore.setState({ accessToken, refreshToken });
  });
  window.addEventListener('auth:unauthorized', () => {
    useAuthStore.getState().logout();
  });
}
