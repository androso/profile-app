import { useEffect, useRef, useState } from 'react';
import { Alert } from 'react-native';

import { AuthService } from '../../auth/service/auth.service';
import { useAuth } from '../../context/AuthContext';
import {
  lettersOnlyError,
  phoneError,
  sanitizeLettersOnly,
  sanitizePhone,
  type LetterFieldMessages,
  type PhoneFieldMessages,
} from '../../forms/field-rules';

const nameMessages: LetterFieldMessages = {
  empty: 'Enter your name.',
  number: 'Name can only contain letters. Numbers are not allowed.',
  symbol: 'Name can only contain letters.',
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

export function useProfile() {
  const { user, token, updateUserSession } = useAuth();
  const [name, setName] = useState(user?.name ?? '');
  const [lastName, setLastName] = useState(user?.lastName ?? '');
  const [phone, setPhone] = useState(user?.phone ?? '');
  const [isUpdating, setIsUpdating] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [nameError, setNameError] = useState<string | null>(null);
  const [lastNameError, setLastNameError] = useState<string | null>(null);
  const [phoneErrorMessage, setPhoneErrorMessage] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  const updateInProgress = useRef(false);

  useEffect(() => {
    setName(user?.name ?? '');
    setLastName(user?.lastName ?? '');
    setPhone(user?.phone ?? '');
  }, [user]);

  const onNameChange = (value: string) => {
    const result = sanitizeLettersOnly(value, nameMessages);
    setName(result.value);
    setNameError(result.error);
  };

  const onLastNameChange = (value: string) => {
    const result = sanitizeLettersOnly(value, lastNameMessages);
    setLastName(result.value);
    setLastNameError(result.error);
  };

  const onPhoneChange = (value: string) => {
    const result = sanitizePhone(value, phoneMessages.invalid);
    setPhone(result.value);
    setPhoneErrorMessage(result.error);
  };

  const handleUpdateUser = async () => {
    if (updateInProgress.current) {
      return;
    }

    setErrorMessage(null);
    setSuccessMessage(null);

    const nextNameError = lettersOnlyError(name, nameMessages);
    const nextLastNameError = lettersOnlyError(lastName, lastNameMessages);
    const nextPhoneError = phoneError(phone, phoneMessages);
    setNameError(nextNameError);
    setLastNameError(nextLastNameError);
    setPhoneErrorMessage(nextPhoneError);

    const firstError = nextNameError ?? nextLastNameError ?? nextPhoneError;
    if (firstError) {
      Alert.alert('Check the form', firstError);
      return;
    }

    if (!user?.id || !token) {
      const message = 'Your session is unavailable. Please sign in again.';
      setErrorMessage(message);
      Alert.alert('Check the form', message);
      return;
    }

    const payload = {
      name: name.trim(),
      lastname: lastName.trim(),
      phone: phone.trim(),
    };

    updateInProgress.current = true;
    setIsUpdating(true);

    try {
      const updatedUser = await AuthService.updateUser(user.id, payload, token);
      await updateUserSession(updatedUser);
      setSuccessMessage('Your profile has been updated.');
      Alert.alert('Profile saved', 'Your changes were saved successfully.');
    } catch (error: unknown) {
      const message =
        error instanceof Error ? error.message : 'Unable to update your profile.';
      setErrorMessage(message);
      Alert.alert('Profile update failed', message);
    } finally {
      updateInProgress.current = false;
      setIsUpdating(false);
    }
  };

  return {
    name,
    setName: onNameChange,
    lastName,
    setLastName: onLastNameChange,
    phone,
    setPhone: onPhoneChange,
    isUpdating,
    errorMessage,
    nameError,
    lastNameError,
    phoneError: phoneErrorMessage,
    successMessage,
    handleUpdateUser,
  };
}
