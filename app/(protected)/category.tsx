import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import Drawer from 'expo-router/drawer';
import { useRef, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';

import { SafeAreaView } from 'react-native-safe-area-context';

import { FieldError } from '@/components/field-error';
import { CategoryService } from '../../src/categories/service/category.service';
import { useAuth } from '../../src/context/AuthContext';
import {
  lettersOnlyError,
  sanitizeLettersOnly,
  type LetterFieldMessages,
} from '../../src/forms/field-rules';

const categoryNameMessages: LetterFieldMessages = {
  empty: 'Ingresa el nombre de la categoría.',
  number: 'El nombre de la categoría solo admite letras. No se permiten números.',
  symbol: 'El nombre de la categoría solo admite letras.',
};

export default function CategoryScreen() {
  const router = useRouter();
  const { token } = useAuth();
  const [name, setName] = useState('');
  const [nameError, setNameError] = useState<string | null>(null);
  const [description, setDescription] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const submissionInProgress = useRef(false);

  const onNameChange = (value: string) => {
    const result = sanitizeLettersOnly(value, categoryNameMessages);
    setName(result.value);
    setNameError(result.error);
  };

  const handleSaveCategory = async () => {
    if (submissionInProgress.current) {
      return;
    }
    setErrorMessage(null);
    const trimmedName = name.trim();
    const trimmedDescription = description.trim();
    const nextNameError = lettersOnlyError(name, categoryNameMessages);
    setNameError(nextNameError);

    if (nextNameError) {
      setErrorMessage(nextNameError);
      Alert.alert('Dato no válido', nextNameError);
      return;
    }

    if (!trimmedDescription) {
      const message = 'Por favor, ingrese la descripción de la categoría.';
      setErrorMessage(message);
      Alert.alert('Campo requerido', message);
      return;
    }

    if (!token?.trim()) {
      const message = 'No se encontró el token de sesión.';
      setErrorMessage(message);
      Alert.alert('Error de sesión', message);
      return;
    }

    submissionInProgress.current = true;
    setIsLoading(true);

    try {
      const newCategory = await CategoryService.createCategory(
        trimmedName,
        trimmedDescription,
        token,
      );

      setName('');
      setDescription('');
      router.replace({
        pathname: '/dashboard',
        params: { categoryId: String(newCategory.id), refresh: String(Date.now()) },
      });
      Alert.alert(
        'Categoría creada',
        `La categoría ${newCategory.name} se guardó exitosamente.`,
      );
    } catch (error: unknown) {
      const message =
        error instanceof Error && error.message
          ? error.message
          : 'No se pudo guardar la categoría.';
      setErrorMessage(message);
      Alert.alert('Error al guardar categoría', message);
    } finally {
      submissionInProgress.current = false;
      setIsLoading(false);
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <Drawer.Screen options={{ headerShown: false, title: 'New Category' }} />
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={{ flex: 1 }}
      >
        <View style={styles.header}>
          <TouchableOpacity onPress={() => router.replace('/inventory')}>
            <Ionicons name="arrow-back-outline" size={26} />
          </TouchableOpacity>
          <View style={styles.titleWrapper}>
            <Text style={styles.headerTitle}>Admin Portal</Text>
            <Text style={styles.headerSubtitle}>Nueva Categoría</Text>
          </View>
          <View style={styles.boxIconContainer}>
            <Ionicons name="archive-outline" size={22} />
          </View>
        </View>

        <ScrollView
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
        >
          <Text style={styles.logoText}>
            Ingresa los datos esenciales para catalogar los productos en el
            inventario
          </Text>

          <View style={styles.formCard}>
            <View style={styles.inputGroup}>
              <Text style={styles.inputLabel}>Nombre de la categoría</Text>
              <TextInput
                style={styles.textInput}
                placeholder="Dulcería"
                value={name}
                onChangeText={onNameChange}
                editable={!isLoading}
              />
              <FieldError message={nameError} />
            </View>

            <View style={styles.inputGroup}>
              <Text style={styles.inputLabel}>Descripción de la categoría</Text>
              <TextInput
                style={styles.textAreaInput}
                placeholder="Escribe los productos que engloban esta categoría"
                multiline
                numberOfLines={5}
                textAlignVertical="top"
                value={description}
                onChangeText={setDescription}
                editable={!isLoading}
              />
            </View>

            {errorMessage ? (
              <Text accessibilityRole="alert" className="mb-3 text-sm text-red-600">
                {errorMessage}
              </Text>
            ) : null}

            <TouchableOpacity
              style={[styles.btnSave, isLoading && styles.btnSaveDisabled]}
              onPress={() => void handleSaveCategory()}
              disabled={isLoading}
            >
              {isLoading ? (
                <ActivityIndicator size="small" color="#FFFFFF" />
              ) : (
                <>
                  <Ionicons
                    name="checkmark"
                    size={22}
                    color="#FFFFFF"
                    style={styles.checkIcon}
                  />
                  <Text style={styles.btnSaveText}>Guardar categoría</Text>
                </>
              )}
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.btnCancel}
              disabled={isLoading}
              onPress={() => router.replace('/inventory')}
            >
              <Text style={styles.btnCancelText}>Cancelar</Text>
            </TouchableOpacity>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F9FAFB',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 14,
    backgroundColor: '#F9FAFB',
  },
  titleWrapper: {
    flex: 1,
    marginLeft: 16,
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#111827',
    letterSpacing: 0.8,
  },
  headerSubtitle: {
    fontSize: 10,
    fontWeight: 'bold',
    color: '#006C47',
    marginTop: 2,
  },
  boxIconContainer: {
    width: 42,
    height: 42,
    borderRadius: 21,
    backgroundColor: '#E5E7EB',
    alignItems: 'center',
    justifyContent: 'center',
  },
  scrollContent: {
    paddingHorizontal: 16,
    paddingTop: 16,
  },
  logoText: {
    fontSize: 14,
    color: '#4B5563',
    lineHeight: 20,
    marginBottom: 24,
  },
  formCard: {
    backgroundColor: '#FFFFFF',
    padding: 24,
    borderRadius: 16,
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.03,
    shadowRadius: 15,
    elevation: 2,
  },
  inputGroup: {
    marginBottom: 10,
  },
  inputLabel: {
    fontSize: 13,
    fontWeight: 'bold',
    color: '#374151',
    marginBottom: 8,
  },
  textInput: {
    height: 48,
    borderWidth: 1,
    borderColor: '#E5E7EB',
    paddingHorizontal: 16,
    fontSize: 14,
    borderRadius: 10,
  },
  textAreaInput: {
    height: 120,
    borderWidth: 1,
    borderColor: '#E5E7EB',
    borderRadius: 10,
    paddingHorizontal: 16,
    paddingVertical: 12,
    fontSize: 14,
  },
  btnSave: {
    backgroundColor: '#006C47',
    height: 48,
    borderRadius: 10,
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 16,
  },
  btnSaveDisabled: {
    opacity: 0.7,
  },
  checkIcon: {
    marginRight: 8,
  },
  btnSaveText: {
    color: '#FFFFFF',
    fontSize: 15,
  },
  btnCancel: {
    height: 24,
    justifyContent: 'center',
    alignItems: 'center',
  },
  btnCancelText: {
    fontSize: 14,
    color: '#6B7280',
    fontWeight: '500',
  },
});
