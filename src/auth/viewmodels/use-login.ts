import { useState } from 'react';
import { Alert } from 'react-native';

import { isValidEmail } from '../../forms/field-rules';
import { useAuth } from '../../context/AuthContext';
import { AuthService } from '../service/auth.service';

export function useLogin() {
  const { saveSession } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [emailError, setEmailError] = useState<string | null>(null);
  const [passwordError, setPasswordError] = useState<string | null>(null);
  const [isPasswordVisible, setIsPasswordVisible] = useState(false);

  const togglePasswordVisibility = () => {
    setIsPasswordVisible((previousValue) => !previousValue);
  };

  const onEmailChange = (value: string) => {
    setEmail(value.replace(/\s/g, ''));
    setEmailError(null);
  };

  const onPasswordChange = (value: string) => {
    setPassword(value);
    setPasswordError(null);
  };

  const handleLogin = async () => {
    const trimmedEmail = email.trim();
    const nextEmailError = !trimmedEmail
      ? 'Enter your email address.'
      : !isValidEmail(trimmedEmail)
        ? 'Enter a valid email address.'
        : null;
    const nextPasswordError = password ? null : 'Enter your password.';

    setEmailError(nextEmailError);
    setPasswordError(nextPasswordError);

    const firstError = nextEmailError ?? nextPasswordError;
    if (firstError) {
      setErrorMessage(firstError);
      Alert.alert('Check the form', firstError);
      return;
    }

    setErrorMessage(null);
    setIsLoading(true);

    try {
      const session = await AuthService.login(trimmedEmail, password);
      await saveSession(session.token, session.userResponse);
    } catch (error: unknown) {
      const message =
        error instanceof Error ? error.message : 'An error occurred while logging in.';
      console.error('[Auth] Login failed:', message);
      setErrorMessage(message);
      Alert.alert('Login failed', message);
    } finally {
      setIsLoading(false);
    }
  };

  return {
    email,
    password,
    setEmail: onEmailChange,
    setPassword: onPasswordChange,
    isLoading,
    errorMessage,
    emailError,
    passwordError,
    isPasswordVisible,
    togglePasswordVisibility,
    handleLogin,
  };
}
