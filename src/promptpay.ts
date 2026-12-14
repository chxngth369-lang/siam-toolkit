export interface PromptPayOptions {
  amount?: number;
}

function formatTlv(tag: string, value: string): string {
  const length = value.length.toString().padStart(2, "0");
  return `${tag}${length}${value}`;
}

function crc16Ccitt(payload: string): string {
  let crc = 0xffff;
  for (let i = 0; i < payload.length; i++) {
    crc ^= payload.charCodeAt(i) << 8;
    for (let j = 0; j < 8; j++) {
      crc = (crc & 0x8000) !== 0 ? ((crc << 1) ^ 0x1021) & 0xffff : (crc << 1) & 0xffff;
    }
  }
  return crc.toString(16).toUpperCase().padStart(4, "0");
}

export function generatePromptPayPayload(target: string, options: PromptPayOptions = {}): string {
  const cleaned = target.replace(/[^0-9]/g, "");
  let targetSubTag = "";

  if (cleaned.length === 10 && cleaned.startsWith("0")) {
    targetSubTag = formatTlv("01", `0066${cleaned.slice(1)}`);
  } else if (cleaned.length === 13) {
    targetSubTag = formatTlv("02", cleaned);
  } else if (cleaned.length === 15) {
    targetSubTag = formatTlv("03", cleaned);
  } else {
    throw new Error("Invalid PromptPay target: must be 10-digit mobile, 13-digit ID, or 15-digit e-Wallet.");
  }

  const hasAmount = typeof options.amount === "number" && options.amount > 0;
  const merchantInfo = formatTlv("00", "A000000677010111") + targetSubTag;

  const segments = [
    formatTlv("00", "01"),
    formatTlv("01", hasAmount ? "12" : "11"),
    formatTlv("29", merchantInfo),
    formatTlv("58", "TH"),
    formatTlv("53", "764"),
  ];

  if (hasAmount && options.amount !== undefined) {
    segments.push(formatTlv("54", options.amount.toFixed(2)));
  }

  const rawPayload = segments.join("") + "6304";
  return rawPayload + crc16Ccitt(rawPayload);
}
