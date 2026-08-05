export function normalizeCardNumber(value: string): string {
  return value.replace(/[\s-]/g, "");
}

export function isValidLuhn(number: string): boolean {
  let sum = 0;
  let double = false;

  for (let i = number.length - 1; i >= 0; i--) {
    let digit = Number(number[i]);

    if (double) {
      digit *= 2;

      if (digit > 9) {
        digit -= 9;
      }
    }

    sum += digit;
    double = !double;
  }

  return sum % 10 === 0;
}

export function detectBrand(number: string): string {
  if (/^4/.test(number)) {
    return "Visa";
  }

  if (/^(5[1-5]|2[2-7])/.test(number)) {
    return "Mastercard";
  }

  if (/^(34|37)/.test(number)) {
    return "Amex";
  }

  if (/^(6011|65|64[4-9])/.test(number)) {
    return "Discover";
  }

  return "Unknown";
}

export function getLast4(number: string): string {
  return number.slice(-4);
}