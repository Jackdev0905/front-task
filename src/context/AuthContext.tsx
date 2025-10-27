import React, { createContext, useState, useContext, useEffect, ReactNode } from 'react';
import { User, SignupRequest, LoginRequest, AuthContextType } from '../types/auth';
import { authService } from '../services/authService';

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const useAuth = (): AuthContextType => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

interface AuthProviderProps {
  children: ReactNode;
}

export const AuthProvider: React.FC<AuthProviderProps> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState<boolean>(true);

  useEffect(() => {
    const initializeAuth = () => {
      const userData = localStorage.getItem('user');
      const accessToken = localStorage.getItem('accessToken');
      
      console.log('🔄 Initializing auth:', { userData: !!userData, accessToken: !!accessToken });
      
      if (userData && accessToken) {
        try {
          setUser(JSON.parse(userData));
        } catch (error) {
          console.error('Error parsing user data:', error);
          localStorage.removeItem('user');
          localStorage.removeItem('accessToken');
          localStorage.removeItem('refreshToken');
        }
      }
      setLoading(false);
    };

    initializeAuth();
  }, []);

  const login = async (credentials: LoginRequest): Promise<{ success: boolean; message?: string }> => {
    try {
      console.log('🔐 Attempting login...');
      const response = await authService.login(credentials);
      const { accessToken, refreshToken } = response.data;
      
      console.log('✅ Login successful, tokens received');
      
      // Store tokens
      localStorage.setItem('accessToken', accessToken);
      localStorage.setItem('refreshToken', refreshToken);
      
      // In a real app, you might want to decode the token to get user info
      // For now, we'll store the username from the login credentials
      const userData: User = {
        username: credentials.username,
        name: credentials.username.split('@')[0], // Default name from email
      };
      
      localStorage.setItem('user', JSON.stringify(userData));
      setUser(userData);
      
      console.log('👤 User data stored');
      
      return { success: true };
    } catch (error: any) {
      console.error('❌ Login failed:', error);
      const message = error.response?.data?.message || 'Login failed';
      return { success: false, message };
    }
  };

  const signup = async (userData: SignupRequest): Promise<{ success: boolean; message?: string }> => {
    try {
      console.log('📝 Attempting signup...');
      await authService.signup(userData);
      console.log('✅ Signup successful, proceeding to login...');
      
      // After successful signup, automatically log the user in
      const loginResult = await login({
        username: userData.username,
        password: userData.password,
      });
      
      return loginResult;
    } catch (error: any) {
      console.error('❌ Signup failed:', error);
      const message = error.response?.data?.message || 'Signup failed';
      return { success: false, message };
    }
  };

  const logout = (): void => {
    console.log('🚪 Logging out...');
    localStorage.removeItem('accessToken');
    localStorage.removeItem('refreshToken');
    localStorage.removeItem('user');
    setUser(null);
  };

  const value: AuthContextType = {
    user,
    login,
    signup,
    logout,
    loading,
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
};