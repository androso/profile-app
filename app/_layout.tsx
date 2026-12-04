import { Stack, useRouter, useSegments } from 'expo-router';
import { useEffect } from 'react';
import { ActivityIndicator, Text, View } from 'react-native';
import 'react-native-reanimated';

import '../global.css';
import { AuthProvider, useAuth } from '../src/context/AuthContext';

function NavigationGuard() {
  const { token, isLoadingSession } = useAuth();
  const segments = useSegments();
  const router = useRouter();
  const inProtectedScreen = segments[0] === '(protected)';
  const showSessionLoading = isLoadingSession || Boolean(token) !== inProtectedScreen;

  useEffect(() => {
    if (isLoadingSession) {
      return;
    }

    if (token) {
      if (!inProtectedScreen) {
        router.replace('/dashboard');
      }
      return;
    }

    if (inProtectedScreen) {
      router.replace('/');
    }
  }, [token, isLoadingSession, inProtectedScreen, router]);

  return (
    <View className="flex-1">
      <View
        className="flex-1"
        accessibilityElementsHidden={showSessionLoading}
        importantForAccessibility={showSessionLoading ? 'no-hide-descendants' : 'auto'}
      >
        <Stack screenOptions={{ headerShown: false }}>
          <Stack.Screen name="(public)" />
          <Stack.Screen name="(protected)" />
        </Stack>
      </View>
      {showSessionLoading ? (
        <View
          accessibilityViewIsModal
          className="absolute inset-0 items-center justify-center gap-3 bg-white"
        >
          <ActivityIndicator size="large" color="#006C47" />
          <Text className="text-sm text-gray-600">Cargando sesión...</Text>
        </View>
      ) : null}
    </View>
  );
}

export default function RootLayout() {
  return (
    <AuthProvider>
      <NavigationGuard />
    </AuthProvider>
  );
}
