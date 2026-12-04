export type SanitizedInput = {
  value: string;
  error: string | null;
};

export type LetterFieldMessages = {
  empty: string;
  number: string;
  symbol: string;
};

export type RequiredFieldMessages = {
  empty: string;
  invalid: string;
};

export type PhoneFieldMessages = RequiredFieldMessages & {
  length: string;
};

export type DecimalFieldMessages = {
  empty: string;
  invalid: string;
  nonPositive: string;
};

export function sanitizeLettersOnly(
  value: string,
  messages: Pick<LetterFieldMessages, 'number' | 'symbol'>,
): SanitizedInput {
  const hasDigit = /\d/.test(value);
  const cleaned = value.replace(/[^\p{L}\s'.-]/gu, '');

  if (hasDigit) {
    return { value: cleaned, error: messages.number };
  }

  if (cleaned !== value) {
    return { value: cleaned, error: messages.symbol };
  }

  return { value: cleaned, error: null };
}

export function lettersOnlyError(
  value: string,
  messages: LetterFieldMessages,
): string | null {
  const trimmed = value.trim();

  if (!trimmed) {
    return messages.empty;
  }

  if (/\d/.test(trimmed)) {
    return messages.number;
  }

  if (!/\p{L}/u.test(trimmed) || !/^[\p{L}\s'.-]+$/u.test(trimmed)) {
    return messages.symbol;
  }

  return null;
}

export function sanitizePhone(value: string, invalidMessage: string): SanitizedInput {
  let cleaned = '';

  for (const character of value) {
    if (/[\d+\s()-]/.test(character)) {
      cleaned += character;
      continue;
    }

    return { value: cleaned, error: invalidMessage };
  }

  return { value: cleaned, error: null };
}

export function phoneError(value: string, messages: PhoneFieldMessages): string | null {
  const trimmed = value.trim();

  if (!trimmed) {
    return messages.empty;
  }

  if (/[^\d+\s()-]/.test(trimmed)) {
    return messages.invalid;
  }

  const digitCount = trimmed.replace(/\D/g, '').length;

  if (digitCount < 7 || digitCount > 15) {
    return messages.length;
  }

  return null;
}

export function sanitizeDecimal(value: string, invalidMessage: string): SanitizedInput {
  const normalized = value.replace(/,/g, '.');
  let cleaned = '';
  let seenDot = false;

  for (const character of normalized) {
    if (character >= '0' && character <= '9') {
      cleaned += character;
      continue;
    }

    if (character === '.' && !seenDot) {
      seenDot = true;
      cleaned += character;
      continue;
    }

    return { value: cleaned, error: invalidMessage };
  }

  return { value: cleaned, error: null };
}

export function decimalError(
  value: string,
  messages: DecimalFieldMessages,
  options: { required: boolean },
): string | null {
  const trimmed = value.trim();

  if (!trimmed) {
    return options.required ? messages.empty : null;
  }

  if (!/^\d+(\.\d+)?$/.test(trimmed)) {
    return messages.invalid;
  }

  const parsed = Number(trimmed);

  if (!Number.isFinite(parsed) || parsed < 0) {
    return messages.invalid;
  }

  if (options.required && parsed <= 0) {
    return messages.nonPositive;
  }

  return null;
}

export function sanitizeInteger(value: string, invalidMessage: string): SanitizedInput {
  let cleaned = '';

  for (const character of value) {
    if (character >= '0' && character <= '9') {
      cleaned += character;
      continue;
    }

    return { value: cleaned, error: invalidMessage };
  }

  return { value: cleaned, error: null };
}

export function integerError(value: string, messages: RequiredFieldMessages): string | null {
  const trimmed = value.trim();

  if (!trimmed) {
    return messages.empty;
  }

  if (!/^\d+$/.test(trimmed)) {
    return messages.invalid;
  }

  return null;
}

export function isValidEmail(value: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value.trim());
}
