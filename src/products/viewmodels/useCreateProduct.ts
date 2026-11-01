import { useRouter } from 'expo-router';
import { Alert } from 'react-native';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';

import {
  CategoryService,
  type CategoryResponse,
} from '../../categories/service/category.service';
import { useAuth } from '../../context/AuthContext';
import type { CreateProductRequest, ProductItem } from '../models/product.model';
import { ProductService } from '../service/product.service';

export function useCreateProduct() {
  const router = useRouter();
  const { token } = useAuth();

  const [name, setName] = useState('');
  const [categoryId, setCategoryId] = useState<number | null>(null);
  const [selectedCategoryName, setSelectedCategoryName] = useState('');
  const [categories, setCategories] = useState<CategoryResponse[]>([]);
  const [isLoadingCategories, setIsLoadingCategories] = useState(false);
  const [isCategoryShowModal, setIsCategoryShowModal] = useState(false);
  const [sku, setSku] = useState('');
  const [description, setDescription] = useState('');
  const [regularPrice, setRegularPrice] = useState('');
  const [offerPrice, setOfferPrice] = useState('');
  const [initialStock, setInitialStock] = useState('');
  const [minStockAlert, setMinStockAlert] = useState('');
  const [isLoadingProduct, setIsLoadingProduct] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const submissionInProgress = useRef(false);
  const [selectedCategoryId, setSelectedCategoryId] = useState<number | null>(null);
  const [products, setProducts] = useState<ProductItem[]>([]);
  const [searchQuery, setSearchQuery] = useState('');

  const fetchCategories = async () => {
    if (!token) {
      return;
    }

    setIsLoadingCategories(true);
    try {
      const data = await CategoryService.getCategories(token);
      setCategories(data);
    } catch {
      console.log('Error al cargar las categorías.');
    } finally {
      setIsLoadingCategories(false);
    }
  };

  const fetchProducts = useCallback(async () => {
    if (!token) {
      return;
    }

    setIsLoadingProduct(true);
    try {
      if (selectedCategoryId === null) {
        const data = await ProductService.getProductsByCategoryId(1, token);
        setProducts(data);
      } else {
        const data = await ProductService.getProductsByCategoryId(
          Number(selectedCategoryId),
          token,
        );
        setProducts(data);
      }
    } catch {
      console.log('Error al traer los productos.');
      setProducts([]);
    } finally {
      setIsLoadingProduct(false);
    }
  }, [token, selectedCategoryId]);

  useEffect(() => {
    if (token) {
      void fetchCategories();
    }
  }, [token]);

  useEffect(() => {
    void fetchProducts();
  }, [fetchProducts]);

  const filteredProducts = useMemo(() => {
    return products.filter((product) => {
      const query = searchQuery.toLowerCase().trim();
      if (!query) {
        return true;
      }

      return (
        product.name.toLowerCase().includes(query) ||
        (product.description
          ? product.description.toLowerCase().includes(query)
          : false)
      );
    });
  }, [products, searchQuery]);

  const resetForm = () => {
    setName('');
    setCategoryId(null);
    setSelectedCategoryName('');
    setSku('');
    setDescription('');
    setRegularPrice('');
    setOfferPrice('');
    setInitialStock('');
    setMinStockAlert('');
    setErrorMessage(null);
  };

  const submitProduct = async () => {
    if (submissionInProgress.current) {
      return;
    }

    setErrorMessage(null);

    const trimmedName = name.trim();
    const trimmedSku = sku.trim();
    const trimmedDescription = description.trim();
    const trimmedRegularPrice = regularPrice.trim();
    const trimmedOfferPrice = offerPrice.trim();
    const trimmedInitialStock = initialStock.trim();
    const trimmedMinStockAlert = minStockAlert.trim();
    const parsedRegularPrice = Number(trimmedRegularPrice);
    const parsedOfferPrice =
      trimmedOfferPrice.length > 0 ? Number(trimmedOfferPrice) : undefined;
    const parsedInitialStock = Number(trimmedInitialStock);
    const parsedMinStockAlert = Number(trimmedMinStockAlert);

    if (!token?.trim()) {
      setErrorMessage('No se encontró el token de sesión. Inicia sesión nuevamente.');
      return;
    }

    if (!trimmedName) {
      setErrorMessage('Ingresa el nombre del producto.');
      return;
    }

    if (categoryId === null) {
      setErrorMessage('Selecciona una categoría para el producto.');
      return;
    }

    if (isLoadingCategories) {
      setErrorMessage('Espera a que se carguen las categorías.');
      return;
    }

    if (!trimmedSku) {
      setErrorMessage('Ingresa el SKU del producto.');
      return;
    }

    if (!trimmedDescription) {
      setErrorMessage('Ingresa la descripción del producto.');
      return;
    }

    if (
      !trimmedRegularPrice ||
      !Number.isFinite(parsedRegularPrice) ||
      parsedRegularPrice <= 0
    ) {
      setErrorMessage('Ingresa un precio regular válido mayor que cero.');
      return;
    }

    if (
      parsedOfferPrice !== undefined &&
      (!Number.isFinite(parsedOfferPrice) || parsedOfferPrice < 0)
    ) {
      setErrorMessage('Ingresa un precio de oferta válido.');
      return;
    }

    if (
      !trimmedInitialStock ||
      !Number.isInteger(parsedInitialStock) ||
      parsedInitialStock < 0
    ) {
      setErrorMessage('Ingresa un stock inicial entero igual o mayor que cero.');
      return;
    }

    if (
      !trimmedMinStockAlert ||
      !Number.isInteger(parsedMinStockAlert) ||
      parsedMinStockAlert < 0
    ) {
      setErrorMessage('Ingresa una alerta de stock mínimo entera igual o mayor que cero.');
      return;
    }

    const productRequest: CreateProductRequest = {
      name: trimmedName,
      categoryId: Number(categoryId),
      sku: trimmedSku,
      description: trimmedDescription,
      regularPrice: parsedRegularPrice,
      ...(parsedOfferPrice === undefined ? {} : { offerPrice: parsedOfferPrice }),
      initialStock: parsedInitialStock,
      minStockAlert: parsedMinStockAlert,
    };

    submissionInProgress.current = true;
    setIsLoadingProduct(true);

    try {
      await ProductService.createProduct(productRequest, token);
      resetForm();
      router.replace({
        pathname: '/dashboard',
        params: {
          categoryId: String(productRequest.categoryId),
          refresh: String(Date.now()),
        },
      });
      Alert.alert('Éxito', 'Producto creado correctamente');
    } catch (error: unknown) {
      const message =
        error instanceof Error && error.message
          ? error.message
          : 'No se pudo crear el producto.';
      setErrorMessage(message);
    } finally {
      submissionInProgress.current = false;
      setIsLoadingProduct(false);
    }
  };

  return {
    name,
    setName,
    categoryId,
    setCategoryId,
    selectedCategoryName,
    setSelectedCategoryName,
    categories,
    isLoadingCategories,
    fetchCategories,
    isCategoryShowModal,
    setIsCategoryShowModal,
    sku,
    setSku,
    description,
    setDescription,
    regularPrice,
    setRegularPrice,
    offerPrice,
    setOfferPrice,
    initialStock,
    setInitialStock,
    minStockAlert,
    setMinStockAlert,
    isLoadingProduct,
    errorMessage,
    submitProduct,
    selectedCategoryId,
    setSelectedCategoryId,
    products: filteredProducts,
    searchQuery,
    setSearchQuery,
    refreshProducts: fetchProducts,
  };
}

