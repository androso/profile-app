import { useState } from 'react';
import { Alert } from 'react-native';

import {
  isValidEmail,
  lettersOnlyError,
  phoneError,
  sanitizeLettersOnly,
  sanitizePhone,
  type LetterFieldMessages,
  type PhoneFieldMessages,
} from '../../forms/field-rules';
import { AuthService } from '../service/auth.service';

const fullNameMessages: LetterFieldMessages = {
  empty: 'Enter your full name.',
  number: 'Full name can only contain letters. Numbers are not allowed.',
  symbol: 'Full name can only contain letters.',
};

const lastNameMessages: LetterFieldMessages = {
  empty: 'Enter your last name.',
  number: 'Last name can only contain letters. Numbers are not allowed.',
  symbol: 'Last name can only contain letters.',
};

const phoneMessages: PhoneFieldMessages = {
  empty: 'Enter your phone number.',
  invalid: 'Phone number can only contain numbers.',
  length: 'Enter a phone number with 7 to 15 digits.',
};

export function useRegister() {
  const [fullName, setFullName] = useState('');
  const [lastname, setLastname] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [fullNameError, setFullNameError] = useState<string | null>(null);
  const [lastNameError, setLastNameError] = useState<string | null>(null);
  const [phoneErrorMessage, setPhoneErrorMessage] = useState<string | null>(null);
  const [emailError, setEmailError] = useState<string | null>(null);
  const [passwordError, setPasswordError] = useState<string | null>(null);
  const [confirmPasswordError, setConfirmPasswordError] = useState<string | null>(null);
  const [isPasswordVisible, setIsPasswordVisible] = useState(false);
  const [isConfirmPasswordVisible, setIsConfirmPasswordVisible] = useState(false);

  const togglePasswordVisibility = () => {
    setIsPasswordVisible((previousValue) => !previousValue);
  };

  const toggleConfirmPasswordVisibility = () => {
    setIsConfirmPasswordVisible((previousValue) => !previousValue);
  };

  const onFullNameChange = (value: string) => {
    const result = sanitizeLettersOnly(value, fullNameMessages);
    setFullName(result.value);
    setFullNameError(result.error);
  };

  const onLastNameChange = (value: string) => {
    const result = sanitizeLettersOnly(value, lastNameMessages);
    setLastname(result.value);
    setLastNameError(result.error);
  };

  const onPhoneChange = (value: string) => {
    const result = sanitizePhone(value, phoneMessages.invalid);
    setPhone(result.value);
    setPhoneErrorMessage(result.error);
  };

  const onEmailChange = (value: string) => {
    setEmail(value.replace(/\s/g, ''));
    setEmailError(null);
  };

  const onPasswordChange = (value: string) => {
    setPassword(value);
    setPasswordError(null);
    setConfirmPasswordError(null);
  };

  const onConfirmPasswordChange = (value: string) => {
    setConfirmPassword(value);
    setConfirmPasswordError(null);
  };

  const handleRegister = async (): Promise<boolean> => {
    setErrorMessage(null);
    const nextFullNameError = lettersOnlyError(fullName, fullNameMessages);
    const nextLastNameError = lettersOnlyError(lastname, lastNameMessages);
    const nextPhoneError = phoneError(phone, phoneMessages);
    const trimmedEmail = email.trim();
    const nextEmailError = !trimmedEmail
      ? 'Enter your email address.'
      : !isValidEmail(trimmedEmail)
        ? 'Enter a valid email address.'
        : null;
    const nextPasswordError = password ? null : 'Enter a password.';
    const nextConfirmPasswordError = !confirmPassword
      ? 'Confirm your password.'
      : password !== confirmPassword
        ? 'Passwords do not match.'
        : null;

    setFullNameError(nextFullNameError);
    setLastNameError(nextLastNameError);
    setPhoneErrorMessage(nextPhoneError);
    setEmailError(nextEmailError);
    setPasswordError(nextPasswordError);
    setConfirmPasswordError(nextConfirmPasswordError);

    const firstError =
      nextFullNameError ??
      nextLastNameError ??
      nextPhoneError ??
      nextEmailError ??
      nextPasswordError ??
      nextConfirmPasswordError;

    if (firstError) {
      Alert.alert('Check the form', firstError);
      return false;
    }

    setIsLoading(true);

    try {
      await AuthService.register({
        email: trimmedEmail,
        password,
        name: fullName.trim(),
        lastname: lastname.trim(),
        phone: phone.trim(),
      });

      return true;
    } catch (error: unknown) {
      const message =
        error instanceof Error ? error.message : 'An error occurred while registering.';
      setErrorMessage(message);
      Alert.alert('Registration failed', message);
      return false;
    } finally {
      setIsLoading(false);
    }
  };

  return {
    fullName,
    setFullName: onFullNameChange,
    lastname,
    setLastname: onLastNameChange,
    phone,
    setPhone: onPhoneChange,
    email,
    setEmail: onEmailChange,
    password,
    setPassword: onPasswordChange,
    confirmPassword,
    setConfirmPassword: onConfirmPasswordChange,
    isLoading,
    errorMessage,
    fullNameError,
    lastNameError,
    phoneError: phoneErrorMessage,
    emailError,
    passwordError,
    confirmPasswordError,
    isPasswordVisible,
    togglePasswordVisibility,
    isConfirmPasswordVisible,
    toggleConfirmPasswordVisibility,
    handleRegister,
  };
}
