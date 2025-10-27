import { SignupRequest, LoginRequest, RefreshTokenRequest, AuthResponse } from '../types/auth';
import { api } from './api';

export const authService = {
  signup: (userData: SignupRequest) => {
    return api.post('/auth/signup', userData);
  },

  login: (credentials: LoginRequest): Promise<{ data: AuthResponse }> => {
    return api.post('/auth/signin', credentials);
  },

  refreshToken: (tokenData: RefreshTokenRequest): Promise<{ data: AuthResponse }> => {
    return api.post('/auth/refresh', tokenData);
  },
};