export function isValidThaiNationalId(id: string): boolean {
  const cleaned = id.replace(/[\s-]/g, "");
  if (!/^\d{13}$/.test(cleaned)) {
    return false;
  }

  let sum = 0;
  for (let i = 0; i < 12; i++) {
    sum += Number(cleaned[i]) * (13 - i);
  }

  const checkDigit = (11 - (sum % 11)) % 10;
  return checkDigit === Number(cleaned[12]);
}

export function isValidThaiMobileNumber(phone: string): boolean {
  const cleaned = phone.replace(/[\s-]/g, "");
  const normalized = cleaned.startsWith("+66")
    ? "0" + cleaned.slice(3)
    : cleaned;

  return /^0[689]\d{8}$/.test(normalized);
}
