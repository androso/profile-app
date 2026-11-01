import { useEffect, useRef, useState } from 'react';

import { AuthService } from '../../auth/service/auth.service';
import { useAuth } from '../../context/AuthContext';

export function useProfile() {
  const { user, token, updateUserSession } = useAuth();
  const [name, setName] = useState(user?.name ?? '');
  const [lastName, setLastName] = useState(user?.lastName ?? '');
  const [phone, setPhone] = useState(user?.phone ?? '');
  const [isUpdating, setIsUpdating] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  const updateInProgress = useRef(false);

  useEffect(() => {
    setName(user?.name ?? '');
    setLastName(user?.lastName ?? '');
    setPhone(user?.phone ?? '');
  }, [user]);

  const handleUpdateUser = async () => {
    if (updateInProgress.current) {
      return;
    }

    setErrorMessage(null);
    setSuccessMessage(null);

    const payload = {
      name: name.trim(),
      lastname: lastName.trim(),
      phone: phone.trim(),
    };

    if (!payload.name || !payload.lastname || !payload.phone) {
      setErrorMessage('Please enter your name, last name, and phone number.');
      return;
    }

    if (!user?.id || !token) {
      setErrorMessage('Your session is unavailable. Please sign in again.');
      return;
    }

    updateInProgress.current = true;
    setIsUpdating(true);

    try {
      const updatedUser = await AuthService.updateUser(user.id, payload, token);
      await updateUserSession(updatedUser);
      setSuccessMessage('Your profile has been updated.');
    } catch (error: unknown) {
      setErrorMessage(
        error instanceof Error ? error.message : 'Unable to update your profile.',
      );
    } finally {
      updateInProgress.current = false;
      setIsUpdating(false);
    }
  };

  return {
    name,
    setName,
    lastName,
    setLastName,
    phone,
    setPhone,
    isUpdating,
    errorMessage,
    successMessage,
    handleUpdateUser,
  };
}
