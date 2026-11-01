import { useFocusEffect } from 'expo-router';
import { useCallback, useState } from 'react';

import { useAuth } from '../../context/AuthContext';
import type { CategoryResponse } from '../models/category.model';
import { CategoryService } from '../service/category.service';

interface CategoriesState {
  categories: CategoryResponse[];
  isLoadingCategories: boolean;
  categoriesErrorMessage: string | null;
}

export function useCategories(refreshKey?: string) {
  const { token } = useAuth();
  const [retryCount, setRetryCount] = useState(0);
  const [state, setState] = useState<CategoriesState>({
    categories: [],
    isLoadingCategories: true,
    categoriesErrorMessage: null,
  });

  useFocusEffect(useCallback(() => {
    let isActive = true;

    const load = async () => {
      if (!token?.trim()) {
        setState({
          categories: [],
          isLoadingCategories: false,
          categoriesErrorMessage: 'No se encontró el token de sesión. Inicia sesión nuevamente.',
        });
        return;
      }

      setState({
        categories: [],
        isLoadingCategories: true,
        categoriesErrorMessage: null,
      });

      try {
        const categories = await CategoryService.getCategories(token);
        if (isActive) {
          setState({ categories, isLoadingCategories: false, categoriesErrorMessage: null });
        }
      } catch (error: unknown) {
        if (isActive) {
          setState({
            categories: [],
            isLoadingCategories: false,
            categoriesErrorMessage: error instanceof Error
              ? error.message
              : 'No se pudieron obtener las categorías.',
          });
        }
      }
    };

    void load();
    return () => { isActive = false; };
  }, [token, refreshKey, retryCount]));

  const refreshCategories = useCallback(() => {
    setRetryCount((count) => count + 1);
  }, []);

  return { ...state, refreshCategories };
}
