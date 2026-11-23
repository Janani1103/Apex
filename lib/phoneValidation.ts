/**
 * Sri Lankan & International Phone Number Validation Utilities
 * Recognizes 10-digit Sri Lankan local numbers (07X XXX XXXX / 011 XXX XXXX)
 * as well as +94 / 94 / 0094 international format (9 subscriber digits = 10-digit SL number).
 */

export interface PhoneValidationResult {
  valid: boolean;
  isSriLankan: boolean;
  localDigitCount: number;
  normalized: string;
  message: string;
}

export function stripPhoneFormatting(raw: string): string {
  return (raw || '').trim().replace(/[\s\-().]/g, '');
}

/**
 * Strict validator for Sri Lankan phone / WhatsApp numbers.
 * Accepts 10-digit local format (0771234567) or +94 / 94 / 0094 + 9 digits (+94771234567).
 */
export function validateSriLankanPhone(raw: string): PhoneValidationResult {
  const cleaned = stripPhoneFormatting(raw);

  if (!cleaned) {
    return {
      valid: false,
      isSriLankan: true,
      localDigitCount: 0,
      normalized: '',
      message: 'WhatsApp / phone number is required (10 digits, e.g. 077 123 4567).',
    };
  }

  if (!/^\+?\d+$/.test(cleaned)) {
    return {
      valid: false,
      isSriLankan: true,
      localDigitCount: 0,
      normalized: cleaned,
      message: 'Phone number can only contain digits, spaces, hyphens, and an optional leading +.',
    };
  }

  // Handle +94, 0094, or 94 prefix
  let localDigits = cleaned;
  if (cleaned.startsWith('+94')) {
    const rest = cleaned.slice(3);
    localDigits = rest.startsWith('0') ? rest : `0${rest}`;
  } else if (cleaned.startsWith('0094')) {
    const rest = cleaned.slice(4);
    localDigits = rest.startsWith('0') ? rest : `0${rest}`;
  } else if (cleaned.startsWith('94') && cleaned.length >= 10) {
    const rest = cleaned.slice(2);
    localDigits = rest.startsWith('0') ? rest : `0${rest}`;
  }

  const digitCount = localDigits.replace(/\D/g, '').length;

  if (!/^0[1-9]\d{8}$/.test(localDigits)) {
    return {
      valid: false,
      isSriLankan: true,
      localDigitCount: digitCount,
      normalized: cleaned,
      message: `Sri Lankan number must be 10 digits (e.g. 077 123 4567 or +94 77 123 4567). Detected ${digitCount}/10 digits.`,
    };
  }

  return {
    valid: true,
    isSriLankan: true,
    localDigitCount: 10,
    normalized: `+94 ${localDigits.slice(1, 3)} ${localDigits.slice(3, 6)} ${localDigits.slice(6)}`,
    message: 'Valid 10-digit Sri Lankan number ✓',
  };
}

/**
 * Validator for employer / general contact numbers.
 * If the number is Sri Lankan (starts with 0, +94, 0094, or 94...), enforces the 10-digit SL rule.
 * Otherwise validates international phone numbers (8 to 15 digits).
 */
export function validateContactPhone(raw: string): PhoneValidationResult {
  const cleaned = stripPhoneFormatting(raw);

  if (!cleaned) {
    return {
      valid: false,
      isSriLankan: false,
      localDigitCount: 0,
      normalized: '',
      message: 'Phone / WhatsApp number is required.',
    };
  }

  if (!/^\+?\d+$/.test(cleaned)) {
    return {
      valid: false,
      isSriLankan: false,
      localDigitCount: 0,
      normalized: cleaned,
      message: 'Phone number can only contain digits, spaces, hyphens, and an optional leading +.',
    };
  }

  const looksSriLankan =
    cleaned.startsWith('+94') ||
    cleaned.startsWith('0094') ||
    cleaned.startsWith('94') ||
    cleaned.startsWith('0');

  if (looksSriLankan) {
    return validateSriLankanPhone(raw);
  }

  const digitsOnly = cleaned.replace(/\D/g, '');
  if (digitsOnly.length < 8 || digitsOnly.length > 15) {
    return {
      valid: false,
      isSriLankan: false,
      localDigitCount: digitsOnly.length,
      normalized: cleaned,
      message: 'International phone number must be between 8 and 15 digits (include country code, e.g. +971...).',
    };
  }

  return {
    valid: true,
    isSriLankan: false,
    localDigitCount: digitsOnly.length,
    normalized: cleaned.startsWith('+') ? cleaned : `+${cleaned}`,
    message: 'Valid international contact number ✓',
  };
}
