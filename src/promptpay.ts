export interface PromptPayOptions {
  /** ยอดเงินบาท (ถ้าไม่ระบุจะได้เป็น Static QR ให้คนสแกนกรอกยอดเอง) */
  amount?: number;
}

// คำนวณ CRC-16/CCITT (poly 0x1021, init 0xFFFF) ตามสเปก EMVCo Tag 63
export function crc16ccitt(payload: string): string {
  let crc = 0xffff;
  for (let i = 0; i < payload.length; i++) {
    crc ^= payload.charCodeAt(i) << 8;
    for (let bit = 0; bit < 8; bit++) {
      crc = (crc & 0x8000) !== 0 ? ((crc << 1) ^ 0x1021) & 0xffff : (crc << 1) & 0xffff;
    }
  }
  return crc.toString(16).toUpperCase().padStart(4, "0");
}

function tlv(id: string, value: string): string {
  return `${id}${value.length.toString().padStart(2, "0")}${value}`;
}

function formatTargetAccount(rawTarget: string): { subTag: string; value: string } {
  // ตัดขีดและช่องว่างออกก่อนเช็กความยาว
  let cleaned = rawTarget.replace(/[\s-]/g, "");

  // แปลงเบอร์ +66 หรือ 66 นำหน้า ให้กลับมาเป็น 0xxxxxxxxx
  if (/^\+?66[689]\d{8}$/.test(cleaned)) {
    cleaned = "0" + cleaned.replace(/^\+?66/, "");
  }

  if (/^0\d{9}$/.test(cleaned)) {
    return { subTag: "01", value: `0066${cleaned.slice(1)}` };
  }
  if (/^\d{13}$/.test(cleaned)) {
    return { subTag: "02", value: cleaned };
  }
  if (/^\d{15}$/.test(cleaned)) {
    return { subTag: "03", value: cleaned };
  }

  throw new Error(
    `Invalid PromptPay target "${rawTarget}". Expected 10-digit mobile, 13-digit ID, or 15-digit e-Wallet.`
  );
}

export function generatePromptPayPayload(
  target: string,
  options: PromptPayOptions = {}
): string {
  const { subTag, value } = formatTargetAccount(target);
  const hasAmount = options.amount !== undefined;

  if (hasAmount) {
    const amt = options.amount!;
    // ดัก NaN, Infinity และยอดติดลบหรือเป็น 0
    if (!Number.isFinite(amt) || amt <= 0) {
      throw new Error("PromptPay amount must be a finite number greater than 0.");
    }
    // เช็กทศนิยมเกิน 2 ตำแหน่ง (สตางค์มีแค่ 2 หลัก)
    if (Math.round(amt * 100) !== Number((amt * 100).toFixed(4))) {
      throw new Error("PromptPay amount cannot have more than 2 decimal places.");
    }
  }

  const merchantInfo = tlv("00", "A000000677010111") + tlv(subTag, value);

  const fields: string[] = [
    tlv("00", "01"),
    tlv("01", hasAmount ? "12" : "11"), // 11 = static, 12 = dynamic
    tlv("29", merchantInfo),
    tlv("58", "TH"),
    tlv("53", "764"), // THB (ISO 4217)
  ];

  if (hasAmount) {
    fields.push(tlv("54", options.amount!.toFixed(2)));
  }

  const rawPayload = fields.join("") + "6304";
  return rawPayload + crc16ccitt(rawPayload);
}
