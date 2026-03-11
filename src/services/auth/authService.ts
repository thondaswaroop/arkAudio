// src/services/auth/authService.ts
import AsyncStorage from '@react-native-async-storage/async-storage';
import apiService from '../api/apiService';
import { ENV_CONFIG, API_ENDPOINTS } from '../../config/environment';

export interface User {
  id: string;
  email: string;
  name: string;
  avatar?: string;
  isPremium: boolean;
  premiumTier?: 'free' | 'premium' | 'family';
  createdAt: string;
}

export interface LoginCredentials {
  email: string;
  password: string;
  rememberMe?: boolean;
}

export interface SignupData {
  name: string;
  email: string;
  password: string;
  confirmPassword: string;
}

export interface AuthResponse {
  user: User;
  token: string;
  refreshToken: string;
}

export interface ResetPasswordData {
  email: string;
  code: string;
  newPassword: string;
}

class AuthService {
  // Login
  async login(credentials: LoginCredentials): Promise<AuthResponse> {
    try {
      // If using local data, return mock response
      if (ENV_CONFIG.USE_LOCAL_DATA) {
        return this.mockLogin(credentials);
      }

      const response = await apiService.post<AuthResponse>(API_ENDPOINTS.LOGIN, {
        email: credentials.email,
        password: credentials.password,
      });

      // Save tokens and user data
      await this.saveAuthData(
        response.data.token,
        response.data.refreshToken,
        response.data.user,
        credentials.rememberMe
      );

      return response.data;
    } catch (error: any) {
      throw new Error(error.message || 'Login failed');
    }
  }

  // Signup
  async signup(data: SignupData): Promise<AuthResponse> {
    try {
      // Validate passwords match
      if (data.password !== data.confirmPassword) {
        throw new Error('Passwords do not match');
      }

      // If using local data, return mock response
      if (ENV_CONFIG.USE_LOCAL_DATA) {
        return this.mockSignup(data);
      }

      const response = await apiService.post<AuthResponse>(API_ENDPOINTS.SIGNUP, {
        name: data.name,
        email: data.email,
        password: data.password,
      });

      // Save tokens and user data
      await this.saveAuthData(
        response.data.token,
        response.data.refreshToken,
        response.data.user,
        true
      );

      return response.data;
    } catch (error: any) {
      throw new Error(error.message || 'Signup failed');
    }
  }

  // Logout
  async logout(): Promise<void> {
    try {
      if (!ENV_CONFIG.USE_LOCAL_DATA) {
        await apiService.post(API_ENDPOINTS.LOGOUT);
      }
    } catch (error) {
      console.error('Logout API error:', error);
    } finally {
      // Clear all auth data
      await this.clearAuthData();
    }
  }

  // Get current user
  async getCurrentUser(): Promise<User | null> {
    try {
      const userData = await AsyncStorage.getItem(ENV_CONFIG.STORAGE_KEYS.USER_DATA);
      if (userData) {
        return JSON.parse(userData);
      }
      return null;
    } catch (error) {
      console.error('Error getting user data:', error);
      return null;
    }
  }

  // Check if user is authenticated
  async isAuthenticated(): Promise<boolean> {
    try {
      const token = await AsyncStorage.getItem(ENV_CONFIG.STORAGE_KEYS.AUTH_TOKEN);
      return !!token;
    } catch (error) {
      return false;
    }
  }

  // Refresh token
  async refreshToken(): Promise<string | null> {
    try {
      const refreshToken = await AsyncStorage.getItem(ENV_CONFIG.STORAGE_KEYS.REFRESH_TOKEN);
      if (!refreshToken) {
        return null;
      }

      if (ENV_CONFIG.USE_LOCAL_DATA) {
        return 'mock-new-token';
      }

      const response = await apiService.post(API_ENDPOINTS.REFRESH_TOKEN, { refreshToken });
      const newToken = response.data.token;

      await AsyncStorage.setItem(ENV_CONFIG.STORAGE_KEYS.AUTH_TOKEN, newToken);
      return newToken;
    } catch (error) {
      await this.clearAuthData();
      return null;
    }
  }

  // Forgot password
  async forgotPassword(email: string): Promise<void> {
    try {
      if (ENV_CONFIG.USE_LOCAL_DATA) {
        // Mock success
        return;
      }

      await apiService.post(API_ENDPOINTS.FORGOT_PASSWORD, { email });
    } catch (error: any) {
      throw new Error(error.message || 'Failed to send reset email');
    }
  }

  // Reset password
  async resetPassword(data: ResetPasswordData): Promise<void> {
    try {
      if (ENV_CONFIG.USE_LOCAL_DATA) {
        // Mock success
        return;
      }

      await apiService.post(API_ENDPOINTS.RESET_PASSWORD, data);
    } catch (error: any) {
      throw new Error(error.message || 'Failed to reset password');
    }
  }

  // Update profile
  async updateProfile(data: Partial<User>): Promise<User> {
    try {
      if (ENV_CONFIG.USE_LOCAL_DATA) {
        const currentUser = await this.getCurrentUser();
        const updatedUser = { ...currentUser, ...data } as User;
        await AsyncStorage.setItem(
          ENV_CONFIG.STORAGE_KEYS.USER_DATA,
          JSON.stringify(updatedUser)
        );
        return updatedUser;
      }

      const response = await apiService.put<User>(API_ENDPOINTS.UPDATE_PROFILE, data);
      await AsyncStorage.setItem(
        ENV_CONFIG.STORAGE_KEYS.USER_DATA,
        JSON.stringify(response.data)
      );
      return response.data;
    } catch (error: any) {
      throw new Error(error.message || 'Failed to update profile');
    }
  }

  // Private helper methods
  private async saveAuthData(
    token: string,
    refreshToken: string,
    user: User,
    rememberMe: boolean = true
  ): Promise<void> {
    await Promise.all([
      AsyncStorage.setItem(ENV_CONFIG.STORAGE_KEYS.AUTH_TOKEN, token),
      AsyncStorage.setItem(ENV_CONFIG.STORAGE_KEYS.REFRESH_TOKEN, refreshToken),
      AsyncStorage.setItem(ENV_CONFIG.STORAGE_KEYS.USER_DATA, JSON.stringify(user)),
      AsyncStorage.setItem(ENV_CONFIG.STORAGE_KEYS.REMEMBER_ME, rememberMe.toString()),
    ]);
  }

  private async clearAuthData(): Promise<void> {
    const keys = [
      ENV_CONFIG.STORAGE_KEYS.AUTH_TOKEN,
      ENV_CONFIG.STORAGE_KEYS.REFRESH_TOKEN,
      ENV_CONFIG.STORAGE_KEYS.USER_DATA,
    ];
    await Promise.all(keys.map(key => AsyncStorage.removeItem(key)));
  }

  // Mock methods for local development
  private async mockLogin(credentials: LoginCredentials): Promise<AuthResponse> {
    // Simulate API delay
    await new Promise((resolve) => setTimeout(resolve, 1000));

    // Mock validation
    if (credentials.email === 'test@example.com' && credentials.password === 'password') {
      const mockUser: User = {
        id: '1',
        email: credentials.email,
        name: 'Test User',
        avatar: 'https://i.pravatar.cc/150?img=1',
        isPremium: false,
        premiumTier: 'free',
        createdAt: new Date().toISOString(),
      };

      const mockResponse: AuthResponse = {
        user: mockUser,
        token: 'mock-token-' + Date.now(),
        refreshToken: 'mock-refresh-token-' + Date.now(),
      };

      await this.saveAuthData(
        mockResponse.token,
        mockResponse.refreshToken,
        mockResponse.user,
        credentials.rememberMe
      );

      return mockResponse;
    }

    throw new Error('Invalid email or password');
  }

  private async mockSignup(data: SignupData): Promise<AuthResponse> {
    // Simulate API delay
    await new Promise((resolve) => setTimeout(resolve, 1000));

    const mockUser: User = {
      id: Date.now().toString(),
      email: data.email,
      name: data.name,
      avatar: `https://i.pravatar.cc/150?img=${Math.floor(Math.random() * 70)}`,
      isPremium: false,
      premiumTier: 'free',
      createdAt: new Date().toISOString(),
    };

    const mockResponse: AuthResponse = {
      user: mockUser,
      token: 'mock-token-' + Date.now(),
      refreshToken: 'mock-refresh-token-' + Date.now(),
    };

    await this.saveAuthData(mockResponse.token, mockResponse.refreshToken, mockResponse.user, true);

    return mockResponse;
  }
}

export default new AuthService();
