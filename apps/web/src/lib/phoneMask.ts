// Formats input into Armenian phone mask: +374 XX XXX XXX
export function formatArmenianPhone(raw: string): string {
  const trimmedRaw = raw.trim();
  if (
    !trimmedRaw ||
    trimmedRaw === '+' ||
    trimmedRaw === '+3' ||
    trimmedRaw === '+37' ||
    trimmedRaw === '+374'
  ) {
    return '';
  }

  let localDigits = raw.replace(/\D/g, '');

  if (localDigits.startsWith('374')) {
    localDigits = localDigits.slice(3);
  }
  if (localDigits.startsWith('0')) {
    localDigits = localDigits.slice(1);
  }

  const trimmed = localDigits.slice(0, 8);
  if (trimmed.length === 0) return '';

  const part1 = trimmed.slice(0, 2);
  const part2 = trimmed.slice(2, 5);
  const part3 = trimmed.slice(5, 8);

  if (trimmed.length <= 2) return `+374 ${part1}`;
  if (trimmed.length <= 5) return `+374 ${part1} ${part2}`;
  return `+374 ${part1} ${part2} ${part3}`;
}

export function isValidArmenianPhone(value: string): boolean {
  const digits = value.replace(/\D/g, '');
  return (
    (digits.length === 11 && digits.startsWith('374')) ||
    (digits.length === 9 && digits.startsWith('0'))
  );
}

