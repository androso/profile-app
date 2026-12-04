import axios from 'axios';

import {
  API_URL,
  apiClient,
  getApiErrorMessage,
} from '../../api/apiClient';
import type {
  AuthResponse,
  RegisterRequest,
  UpdateUserRequest,
  UserResponse,
} from '../models/auth.model';

export const AuthService = {
  validateToken: async (token: string): Promise<boolean> => {
    try {
      const header = token.startsWith('Bearer ') ? token : `Bearer ${token}`;
      const { data } = await axios.get(`${API_URL}/auth/validate`, {
        headers: { Authorization: header },
        timeout: 1000,
      });

      return data.valid === true;
    } catch (error) {
      console.log('Error al validar el token.');
      if (axios.isAxiosError(error) && error.response?.status === 401) {
        return false;
      }

      throw error;
    }
  },

  login: async (email: string, password: string): Promise<AuthResponse> => {
    try {
      const response = await apiClient.post<AuthResponse>(`${API_URL}/auth/login`, {
        email,
        password,
      });

      return response.data;
    } catch (error: unknown) {
      throw new Error(
        getApiErrorMessage(error, 'An error occurred during login.'),
      );
    }
  },

  register: async (payload: RegisterRequest): Promise<AuthResponse> => {
    try {
      const response = await apiClient.post<AuthResponse>(`${API_URL}/auth/register`, payload);

      return response.data;
    } catch (error: unknown) {
      throw new Error(
        getApiErrorMessage(error, 'An error occurred during registration.'),
      );
    }
  },

  updateUser: async (
    userId: number,
    payload: UpdateUserRequest,
    token: string,
  ): Promise<UserResponse> => {
    try {
      const formData = new FormData();
      formData.append('name', payload.name);
      formData.append('lastname', payload.lastname);
      formData.append('phone', payload.phone);

      const authTokenHeader = token.startsWith('Bearer ') ? token : `Bearer ${token}`;
      const response = await apiClient.put<UserResponse>(
        `${API_URL}/users/upload/${userId}`,
        formData,
        {
          headers: {
            Authorization: authTokenHeader,
            'Content-Type': 'multipart/form-data',
          },
        },
      );

      return response.data;
    } catch (error: unknown) {
      throw new Error(
        getApiErrorMessage(error, 'An error occurred while updating your profile.'),
      );
    }
  },
};
