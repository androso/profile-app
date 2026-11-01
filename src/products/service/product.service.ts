import axios from 'axios';

import {
  API_URL,
  getApiErrorMessage,
  logApiError,
} from '../../api/apiClient';
import type {
  CreateProductRequest,
  ProductItem,
  ProductResponse,
} from '../models/product.model';

export const ProductService = {
  createProduct: async (
    productRequest: CreateProductRequest,
    token: string,
  ): Promise<ProductResponse> => {
    try {
      const authTokenHeader = token.startsWith('Bearer ') ? token : `Bearer ${token}`;
      console.info('[Products] Creating product.', { categoryId: productRequest.categoryId });
      const response = await axios.post<ProductResponse>(
        `${API_URL}/products/create`,
        productRequest,
        {
          headers: {
            Authorization: authTokenHeader,
            'Content-Type': 'application/json',
          },
        },
      );

      console.info('[Products] Created product.', {
        productId: response.data.id,
        categoryId: productRequest.categoryId,
      });
      return response.data;
    } catch (error: unknown) {
      logApiError('Products.create', error);
      throw new Error(getApiErrorMessage(error, 'No se pudo crear el producto.'));
    }
  },

  getProductsByCategoryId: async (
    categoryId: number,
    token: string,
  ): Promise<ProductItem[]> => {
    try {
      const authTokenHeader = token.startsWith('Bearer ') ? token : `Bearer ${token}`;
      const response = await axios.get<ProductItem[]>(
        `${API_URL}/products/category/${categoryId}`,
        { headers: { Authorization: authTokenHeader } },
      );

      console.info('[Products] Loaded products.', {
        categoryId,
        count: response.data.length,
      });
      return response.data;
    } catch (error: unknown) {
      logApiError('Products.list', error);
      throw new Error(getApiErrorMessage(error, 'No se pudieron obtener los productos.'));
    }
  },
};
