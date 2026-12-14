const THAI_DIGITS = ["ศูนย์", "หนึ่ง", "สอง", "สาม", "สี่", "ห้า", "หก", "เจ็ด", "แปด", "เก้า"];
const THAI_POSITIONS = ["", "สิบ", "ร้อย", "พัน", "หมื่น", "แสน"];

function readSixDigitChunk(chunk: number): string {
  const digits = chunk.toString().split("").map(Number);
  const len = digits.length;
  let result = "";

  for (let i = 0; i < len; i++) {
    const digit = digits[i];
    const pos = len - 1 - i;
    if (digit === 0) continue;

    if (pos === 1 && digit === 1) {
      result += "สิบ";
    } else if (pos === 1 && digit === 2) {
      result += "ยี่สิบ";
    } else if (pos === 0 && digit === 1 && chunk > 1) {
      result += "เอ็ด";
    } else {
      result += THAI_DIGITS[digit] + THAI_POSITIONS[pos];
    }
  }
  return result;
}

function readThaiInteger(value: number): string {
  if (value === 0) return "";
  const chunks: number[] = [];
  let remaining = value;

  while (remaining > 0) {
    chunks.unshift(remaining % 1_000_000);
    remaining = Math.floor(remaining / 1_000_000);
  }

  return chunks
    .map((chunk, idx) => {
      const text = chunk > 0 ? readSixDigitChunk(chunk) : "";
      const hasMoreMillions = idx < chunks.length - 1;
      return text + (hasMoreMillions ? "ล้าน" : "");
    })
    .join("");
}

export function bahtText(amount: number): string {
  if (!Number.isFinite(amount)) {
    throw new Error("Amount must be a finite number.");
  }

  const isNegative = amount < 0;
  const totalSatang = Math.round(Math.abs(amount) * 100);

  if (totalSatang === 0) {
    return "ศูนย์บาทถ้วน";
  }

  const baht = Math.floor(totalSatang / 100);
  const satang = totalSatang % 100;
  const prefix = isNegative ? "ลบ" : "";
  const bahtPart = baht > 0 ? `${readThaiInteger(baht)}บาท` : "";
  const satangPart = satang > 0 ? `${readSixDigitChunk(satang)}สตางค์` : "ถ้วน";

  return `${prefix}${bahtPart}${satangPart}`;
}
