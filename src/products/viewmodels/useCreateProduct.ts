import { useRouter } from 'expo-router';
import { Alert } from 'react-native';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';

import {
  CategoryService,
  type CategoryResponse,
} from '../../categories/service/category.service';
import { useAuth } from '../../context/AuthContext';
import {
  decimalError,
  integerError,
  lettersOnlyError,
  sanitizeDecimal,
  sanitizeInteger,
  sanitizeLettersOnly,
  type DecimalFieldMessages,
  type LetterFieldMessages,
  type RequiredFieldMessages,
} from '../../forms/field-rules';
import type { CreateProductRequest, ProductItem } from '../models/product.model';
import { ProductService } from '../service/product.service';

const productNameMessages: LetterFieldMessages = {
  empty: 'Ingresa el nombre del producto.',
  number: 'El nombre del producto solo admite letras. No se permiten números.',
  symbol: 'El nombre del producto solo admite letras.',
};

const regularPriceMessages: DecimalFieldMessages = {
  empty: 'Ingresa un precio regular válido mayor que cero.',
  invalid: 'El precio regular solo admite números.',
  nonPositive: 'Ingresa un precio regular válido mayor que cero.',
};

const offerPriceMessages: DecimalFieldMessages = {
  empty: 'Ingresa un precio de oferta válido.',
  invalid: 'El precio de oferta solo admite números.',
  nonPositive: 'Ingresa un precio de oferta válido.',
};

const initialStockMessages: RequiredFieldMessages = {
  empty: 'Ingresa un stock inicial entero igual o mayor que cero.',
  invalid: 'El stock inicial solo admite números enteros.',
};

const minStockMessages: RequiredFieldMessages = {
  empty: 'Ingresa una alerta de stock mínimo entera igual o mayor que cero.',
  invalid: 'La alerta de stock mínimo solo admite números enteros.',
};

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
  const [nameError, setNameError] = useState<string | null>(null);
  const [regularPriceError, setRegularPriceError] = useState<string | null>(null);
  const [offerPriceError, setOfferPriceError] = useState<string | null>(null);
  const [initialStockError, setInitialStockError] = useState<string | null>(null);
  const [minStockAlertError, setMinStockAlertError] = useState<string | null>(null);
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

  const onNameChange = (value: string) => {
    const result = sanitizeLettersOnly(value, productNameMessages);
    setName(result.value);
    setNameError(result.error);
  };

  const onRegularPriceChange = (value: string) => {
    const result = sanitizeDecimal(value, regularPriceMessages.invalid);
    setRegularPrice(result.value);
    setRegularPriceError(result.error);
  };

  const onOfferPriceChange = (value: string) => {
    const result = sanitizeDecimal(value, offerPriceMessages.invalid);
    setOfferPrice(result.value);
    setOfferPriceError(result.error);
  };

  const onInitialStockChange = (value: string) => {
    const result = sanitizeInteger(value, initialStockMessages.invalid);
    setInitialStock(result.value);
    setInitialStockError(result.error);
  };

  const onMinStockAlertChange = (value: string) => {
    const result = sanitizeInteger(value, minStockMessages.invalid);
    setMinStockAlert(result.value);
    setMinStockAlertError(result.error);
  };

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
    setNameError(null);
    setRegularPriceError(null);
    setOfferPriceError(null);
    setInitialStockError(null);
    setMinStockAlertError(null);
  };

  const submitProduct = async () => {
    if (submissionInProgress.current) {
      return;
    }

    setErrorMessage(null);
    setNameError(null);
    setRegularPriceError(null);
    setOfferPriceError(null);
    setInitialStockError(null);
    setMinStockAlertError(null);

    const trimmedName = name.trim();
    const trimmedSku = sku.trim();
    const trimmedDescription = description.trim();
    const trimmedRegularPrice = regularPrice.trim();
    const trimmedOfferPrice = offerPrice.trim();
    const trimmedInitialStock = initialStock.trim();
    const trimmedMinStockAlert = minStockAlert.trim();

    const fail = (message: string, assignField?: (value: string) => void) => {
      setErrorMessage(message);
      assignField?.(message);
      Alert.alert('Revisa los datos', message);
    };

    if (!token?.trim()) {
      fail('No se encontró el token de sesión. Inicia sesión nuevamente.');
      return;
    }

    const nameIssue = lettersOnlyError(trimmedName, productNameMessages);
    if (nameIssue) {
      fail(nameIssue, setNameError);
      return;
    }

    if (categoryId === null) {
      fail('Selecciona una categoría para el producto.');
      return;
    }

    if (isLoadingCategories) {
      fail('Espera a que se carguen las categorías.');
      return;
    }

    if (!trimmedSku) {
      fail('Ingresa el SKU del producto.');
      return;
    }

    if (!trimmedDescription) {
      fail('Ingresa la descripción del producto.');
      return;
    }

    const regularPriceIssue = decimalError(trimmedRegularPrice, regularPriceMessages, {
      required: true,
    });
    if (regularPriceIssue) {
      fail(regularPriceIssue, setRegularPriceError);
      return;
    }

    const offerPriceIssue = decimalError(trimmedOfferPrice, offerPriceMessages, {
      required: false,
    });
    if (offerPriceIssue) {
      fail(offerPriceIssue, setOfferPriceError);
      return;
    }

    const initialStockIssue = integerError(trimmedInitialStock, initialStockMessages);
    if (initialStockIssue) {
      fail(initialStockIssue, setInitialStockError);
      return;
    }

    const minStockIssue = integerError(trimmedMinStockAlert, minStockMessages);
    if (minStockIssue) {
      fail(minStockIssue, setMinStockAlertError);
      return;
    }

    const parsedRegularPrice = Number(trimmedRegularPrice);
    const parsedOfferPrice =
      trimmedOfferPrice.length > 0 ? Number(trimmedOfferPrice) : undefined;
    const parsedInitialStock = Number(trimmedInitialStock);
    const parsedMinStockAlert = Number(trimmedMinStockAlert);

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
      Alert.alert('No se pudo crear el producto', message);
    } finally {
      submissionInProgress.current = false;
      setIsLoadingProduct(false);
    }
  };

  return {
    name,
    setName: onNameChange,
    nameError,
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
    setRegularPrice: onRegularPriceChange,
    regularPriceError,
    offerPrice,
    setOfferPrice: onOfferPriceChange,
    offerPriceError,
    initialStock,
    setInitialStock: onInitialStockChange,
    initialStockError,
    minStockAlert,
    setMinStockAlert: onMinStockAlertChange,
    minStockAlertError,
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

