import { ProductDescription } from '@/components/product-detail/product-description';
import { TechnicalSpecifications } from '@/components/product-detail/technical-specifications';
import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useMemo } from 'react';
import { Alert, Image, ScrollView, Share, Text, TouchableOpacity, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

const STORE_NAME = 'ShopEase';

function readParam(value: string | string[] | undefined) {
  const result = Array.isArray(value) ? value[0] : value;
  const trimmed = result?.trim();
  return trimmed ? trimmed : undefined;
}

function readNumber(value: string | string[] | undefined) {
  const raw = readParam(value);
  if (!raw) {
    return undefined;
  }

  const parsed = Number(raw);
  return Number.isFinite(parsed) ? parsed : undefined;
}

export default function ProductDetailScreen() {
  const router = useRouter();
  const params = useLocalSearchParams<{
    name?: string;
    categoryName?: string;
    description?: string;
    regularPrice?: string;
    offerPrice?: string;
    initialStock?: string;
    imageUrl?: string;
  }>();

  const product = useMemo(() => {
    const name = readParam(params.name);
    if (!name) {
      return null;
    }

    const regularPrice = readNumber(params.regularPrice);
    const offerPrice = readNumber(params.offerPrice);
    const initialStock = readNumber(params.initialStock);
    const hasOffer =
      offerPrice !== undefined &&
      offerPrice >= 0 &&
      regularPrice !== undefined &&
      regularPrice > offerPrice;
    const hasStockData = initialStock !== undefined && initialStock >= 0;

    return {
      name,
      category: readParam(params.categoryName) ?? 'Productos',
      description: readParam(params.description),
      imageUrl: readParam(params.imageUrl),
      currentPrice: hasOffer ? offerPrice : regularPrice,
      originalPrice: hasOffer ? regularPrice : undefined,
      hasDiscount: hasOffer,
      hasStockData,
      initialStock: hasStockData ? initialStock : undefined,
    };
  }, [
    params.categoryName,
    params.description,
    params.imageUrl,
    params.initialStock,
    params.name,
    params.offerPrice,
    params.regularPrice,
  ]);

  const goBack = () => {
    if (router.canGoBack()) {
      router.back();
      return;
    }

    router.replace('/dashboard');
  };

  if (!product) {
    return (
      <SafeAreaView className="flex-1 items-center justify-center gap-4 bg-[#F6F8F9] px-6">
        <Text className="text-lg font-semibold text-[#1B2021]">Producto no disponible</Text>
        <TouchableOpacity accessibilityRole="button" onPress={goBack}>
          <Text className="text-base font-semibold text-[#006C47]">Regresar</Text>
        </TouchableOpacity>
      </SafeAreaView>
    );
  }

  const discount =
    product.currentPrice !== undefined &&
    product.originalPrice !== undefined &&
    product.originalPrice > 0
      ? Math.round((1 - product.currentPrice / product.originalPrice) * 100)
      : 0;

  const stockLabel = !product.hasStockData
    ? 'Stock no disponible'
    : product.initialStock !== undefined && product.initialStock > 0
      ? `En Stock (${product.initialStock} disponibles)`
      : 'Agotado (0 disponibles)';

  const shareProduct = async () => {
    try {
      await Share.share({
        title: product.name,
        message: `${product.name}${
          product.currentPrice === undefined ? '' : ` — $${product.currentPrice.toFixed(2)}`
        } en ${STORE_NAME}`,
      });
    } catch {
      Alert.alert('No se pudo compartir', 'Inténtalo de nuevo.');
    }
  };

  return (
    <SafeAreaView className="flex-1 bg-[#F6F8F9]">
      <View className="flex-row items-center justify-between px-4 py-3">
        <TouchableOpacity
          accessibilityRole="button"
          accessibilityLabel="Volver a la lista de productos"
          className="h-12 w-12 items-center justify-center"
          onPress={goBack}
        >
          <Ionicons name="arrow-back" size={28} color="#1B2021" />
        </TouchableOpacity>
        <View className="flex-1 items-center px-2">
          <Text className="text-center text-sm font-semibold tracking-wider text-[#424E48]">
            {product.category}
          </Text>
          <Text className="mt-1 text-2xl font-bold text-[#006C47]">{STORE_NAME}</Text>
        </View>
        <View className="w-12" />
      </View>

      <ScrollView className="flex-1" showsVerticalScrollIndicator={false}>
        <View className="mx-auto w-full max-w-2xl pb-8">
          <View className="rounded-b-3xl bg-white px-4 pb-6 pt-4 shadow-sm">
            <View className="relative aspect-square w-full overflow-hidden rounded-2xl bg-[#D9DEE1]">
              {product.imageUrl ? (
                <Image
                  source={{ uri: product.imageUrl }}
                  accessibilityLabel={product.name}
                  className="h-full w-full"
                  resizeMode="cover"
                />
              ) : (
                <View className="h-full w-full items-center justify-center gap-2">
                  <Ionicons name="image-outline" size={54} color="#9CA3AF" />
                  <Text className="text-base text-[#718078]">Sin imagen</Text>
                </View>
              )}
              <View className="absolute left-3 top-3 gap-2">
                {product.hasDiscount ? (
                  <View className="flex-row items-center gap-1 rounded-full bg-[#0DB981] px-3 py-1.5">
                    <Ionicons name="flash-outline" size={18} color="white" />
                    <Text className="text-sm font-bold tracking-wider text-white">-{discount}% OFF</Text>
                  </View>
                ) : null}
                <View className="flex-row items-center gap-1 rounded-full bg-white px-3 py-1">
                  <MaterialCommunityIcons name="check-decagram-outline" size={17} color="#387861" />
                  <Text className="text-sm font-semibold tracking-wide text-[#387861]">Oficial</Text>
                </View>
              </View>
              <TouchableOpacity
                accessibilityRole="button"
                accessibilityLabel="Compartir producto"
                className="absolute right-3 top-3 h-11 w-11 items-center justify-center rounded-full bg-[#F6F8F9]"
                onPress={() => void shareProduct()}
              >
                <Ionicons name="share-social-outline" size={22} color="#52645B" />
              </TouchableOpacity>
            </View>
          </View>

          <View className="px-4 pt-6">
            <View className="items-start gap-2">
              <View
                className={`flex-row items-center gap-1.5 rounded-full px-3 py-1 ${
                  product.hasStockData && product.initialStock === 0
                    ? 'bg-[#FEE2E2]'
                    : product.hasStockData
                      ? 'bg-[#AEF1D7]'
                      : 'bg-[#E5EBE8]'
                }`}
              >
                <View
                  className={`h-1.5 w-1.5 rounded-full ${
                    product.hasStockData && product.initialStock === 0
                      ? 'bg-[#B91C1C]'
                      : product.hasStockData
                        ? 'bg-[#006C47]'
                        : 'bg-[#718078]'
                  }`}
                />
                <Text
                  className={`text-sm font-semibold tracking-wide ${
                    product.hasStockData && product.initialStock === 0
                      ? 'text-[#B91C1C]'
                      : product.hasStockData
                        ? 'text-[#125746]'
                        : 'text-[#52645B]'
                  }`}
                >
                  {stockLabel}
                </Text>
              </View>
              <View className="flex-row items-center gap-1 rounded-full bg-[#D1E1FF] px-3 py-1">
                <MaterialCommunityIcons name="motorbike" size={18} color="#566780" />
                <Text className="text-sm font-semibold tracking-wide text-[#566780]">
                  Envío Motorizado Hoy
                </Text>
              </View>
            </View>

            <Text accessibilityRole="header" className="mt-4 text-[30px] font-bold leading-[38px] text-[#1B2021]">
              {product.name}
            </Text>

            <View className="mt-7 flex-row flex-wrap items-baseline gap-x-3 rounded-2xl border border-[#E5EBE8] bg-white px-4 py-4 shadow-sm">
              {product.currentPrice === undefined ? (
                <Text className="text-lg font-semibold text-[#718078]">Precio no disponible</Text>
              ) : (
                <Text className="text-[44px] font-bold text-[#006C47]">
                  ${product.currentPrice.toFixed(2)}
                </Text>
              )}
              {product.hasDiscount && product.originalPrice !== undefined ? (
                <Text
                  accessibilityLabel={`Precio original: $${product.originalPrice.toFixed(2)}`}
                  className="text-lg text-[#718078] line-through"
                >
                  ${product.originalPrice.toFixed(2)}
                </Text>
              ) : null}
            </View>
          </View>

          <ProductDescription description={product.description} />
          <TechnicalSpecifications />
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}
