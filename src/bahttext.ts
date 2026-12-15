const THAI_DIGITS = ["ศูนย์", "หนึ่ง", "สอง", "สาม", "สี่", "ห้า", "หก", "เจ็ด", "แปด", "เก้า"];
const THAI_UNITS = ["", "สิบ", "ร้อย", "พัน", "หมื่น", "แสน"];

// แปลงกลุ่มตัวเลขไม่เกิน 6 หลัก (ถ้ามีหลักล้านข้างหน้า เช่น 1,000,001 ตัวท้ายต้องอ่านว่า "เอ็ด")
function convertSixDigitChunk(chunkStr: string, hasHigherGroup: boolean): string {
  const num = Number(chunkStr);
  if (num === 0) return "";

  const str = String(num);
  const len = str.length;
  let result = "";

  for (let i = 0; i < len; i++) {
    const digit = Number(str[i]);
    if (digit === 0) continue;

    const pos = len - 1 - i;
    if (pos === 1 && digit === 1) {
      result += "สิบ";
    } else if (pos === 1 && digit === 2) {
      result += "ยี่สิบ";
    } else if (pos === 0 && digit === 1 && (len > 1 || hasHigherGroup)) {
      result += "เอ็ด";
    } else {
      result += THAI_DIGITS[digit] + THAI_UNITS[pos];
    }
  }

  return result;
}

function convertIntegerString(intStr: string): string {
  const stripped = intStr.replace(/^0+/, "") || "0";
  if (stripped === "0") return THAI_DIGITS[0];

  const chunks: string[] = [];
  for (let i = stripped.length; i > 0; i -= 6) {
    chunks.unshift(stripped.slice(Math.max(0, i - 6), i));
  }

  let output = "";
  for (let idx = 0; idx < chunks.length; idx++) {
    const hasHigherGroup = idx > 0;
    const words = convertSixDigitChunk(chunks[idx], hasHigherGroup);
    if (words) output += words;
    if (idx < chunks.length - 1) output += "ล้าน";
  }

  return output;
}

export function bahtText(amount: number): string {
  if (!Number.isFinite(amount)) {
    throw new Error("bahtText requires a finite number.");
  }

  const isNegative = amount < 0;
  // ปัดเศษสตางค์ให้แม่นยำก่อนแยกบาทกับสตางค์
  const totalSatang = Math.round(Math.abs(amount) * 100);

  if (totalSatang === 0) {
    return "ศูนย์บาทถ้วน";
  }

  const baht = Math.floor(totalSatang / 100);
  const satang = totalSatang % 100;
  const prefix = isNegative ? "ลบ" : "";

  if (baht === 0) {
    return `${prefix}${convertSixDigitChunk(String(satang), false)}สตางค์`;
  }

  const bahtWords = `${convertIntegerString(String(baht))}บาท`;
  if (satang === 0) {
    return `${prefix}${bahtWords}ถ้วน`;
  }

  return `${prefix}${bahtWords}${convertSixDigitChunk(String(satang), false)}สตางค์`;
}
