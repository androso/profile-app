import { Text } from 'react-native';

type FieldErrorProps = {
  message: string | null;
};

export function FieldError({ message }: FieldErrorProps) {
  if (!message) {
    return null;
  }

  return (
    <Text accessibilityRole="alert" className="mt-1 text-sm text-red-600">
      {message}
    </Text>
  );
}
