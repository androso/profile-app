import axios from 'axios';

import {
  API_URL,
  getApiErrorMessage,
  logApiError,
} from '../../api/apiClient';
import { CategoryResponse } from '../models/category.model';

export type { CategoryResponse } from '../models/category.model';

export const CategoryService = {
  createCategory: async (
    name: string,
    description: string,
    token: string,
  ): Promise<CategoryResponse> => {
    try {
      const authTokenHeader = token.startsWith('Bearer ') ? token : `Bearer ${token}`;
      const response = await axios.post<CategoryResponse>(
        `${API_URL}/categories/create`,
        { name, description },
        {
          headers: {
            Authorization: authTokenHeader,
            'Content-Type': 'application/json',
          },
        },
      );

      console.info('[Categories] Created category.', { categoryId: response.data.id });
      return response.data;
    } catch (error: unknown) {
      logApiError('Categories.create', error);
      throw new Error(
        getApiErrorMessage(error, 'No se pudo guardar la categoría.'),
      );
    }
  },

  getCategories: async (token: string): Promise<CategoryResponse[]> => {
    try {
      const authTokenHeader = token.startsWith('Bearer ') ? token : `Bearer ${token}`;
      const response = await axios.get<CategoryResponse[]>(
        `${API_URL}/categories`,
        {
          headers: {
            Authorization: authTokenHeader,
          },
        },
      );

      console.info('[Categories] Loaded categories.', { count: response.data.length });
      return response.data;
    } catch (error: unknown) {
      logApiError('Categories.list', error);
      throw new Error(
        getApiErrorMessage(error, 'No se pudieron obtener las categorías.'),
      );
    }
  },
};
