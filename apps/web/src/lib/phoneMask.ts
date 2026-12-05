// Formats input into Armenian phone mask: +374 XX XXX XXX
export function formatArmenianPhone(raw: string): string {
  const digitsOnly = raw.replace(/\D/g, '');
  let localDigits = digitsOnly;

  if (localDigits.startsWith('374')) {
    localDigits = localDigits.slice(3);
  } else if (localDigits.startsWith('0')) {
    localDigits = localDigits.slice(1);
  }

  const trimmed = localDigits.slice(0, 8);
  const part1 = trimmed.slice(0, 2);
  const part2 = trimmed.slice(2, 5);
  const part3 = trimmed.slice(5, 8);

  if (trimmed.length === 0) return '+374 ';
  if (trimmed.length <= 2) return `+374 ${part1}`;
  if (trimmed.length <= 5) return `+374 ${part1} ${part2}`;
  return `+374 ${part1} ${part2} ${part3}`;
}

export function isValidArmenianPhone(value: string): boolean {
  return /^\+374 \d{2} \d{3} \d{3}$/.test(value.trim());
}

