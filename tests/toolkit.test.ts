import { describe, expect, it } from "vitest";
import {
  bahtText,
  crc16ccitt,
  generatePromptPayPayload,
  isValidThaiMobileNumber,
  isValidThaiNationalId,
} from "../src/index";

describe("PromptPay QR payload", () => {
  it("builds static QR for mobile numbers (with dashes and +66)", () => {
    const p1 = generatePromptPayPayload("081-234-5678");
    const p2 = generatePromptPayPayload("+66812345678");
    expect(p1).toBe(p2);
    expect(p1.startsWith("000201010211")).toBe(true);
    expect(p1).toContain("01130066812345678");
  });

  it("builds dynamic QR with formatted amount and valid CRC16", () => {
    const payload = generatePromptPayPayload("0899991234", { amount: 450.5 });
    expect(payload.startsWith("000201010212")).toBe(true);
    expect(payload).toContain("5406450.50");
    const body = payload.slice(0, -4);
    expect(crc16ccitt(body)).toBe(payload.slice(-4));
  });

  it("supports 13-digit Tax/National ID and 15-digit e-Wallet", () => {
    const idPayload = generatePromptPayPayload("1-1007-00123-45-5");
    expect(idPayload).toContain("02131100700123455");

    const walletPayload = generatePromptPayPayload("140000812345678", { amount: 99 });
    expect(walletPayload).toContain("0315140000812345678");
    expect(walletPayload).toContain("540599.00");
  });

  it("rejects NaN, Infinity, negative amounts, and >2 decimals", () => {
    expect(() => generatePromptPayPayload("0812345678", { amount: Number.NaN })).toThrow();
    expect(() => generatePromptPayPayload("0812345678", { amount: Number.POSITIVE_INFINITY })).toThrow();
    expect(() => generatePromptPayPayload("0812345678", { amount: 0 })).toThrow();
    expect(() => generatePromptPayPayload("0812345678", { amount: -100 })).toThrow();
    expect(() => generatePromptPayPayload("0812345678", { amount: 12.345 })).toThrow();
    expect(() => generatePromptPayPayload("12345")).toThrow();
  });
});

describe("bahtText", () => {
  it("handles zero, single digits, and special Yi-Sib / Ed rules", () => {
    expect(bahtText(0)).toBe("ศูนย์บาทถ้วน");
    expect(bahtText(1)).toBe("หนึ่งบาทถ้วน");
    expect(bahtText(11)).toBe("สิบเอ็ดบาทถ้วน");
    expect(bahtText(21)).toBe("ยี่สิบเอ็ดบาทถ้วน");
    expect(bahtText(101)).toBe("หนึ่งร้อยเอ็ดบาทถ้วน");
  });

  it("handles satang rounding and satang-only amounts", () => {
    expect(bahtText(0.25)).toBe("ยี่สิบห้าสตางค์");
    expect(bahtText(0.01)).toBe("หนึ่งสตางค์");
    expect(bahtText(199.99)).toBe("หนึ่งร้อยเก้าสิบเก้าบาทเก้าสิบเก้าสตางค์");
    expect(bahtText(10.999)).toBe("สิบเอ็ดบาทถ้วน");
  });

  it("handles multi-million scales (ล้านซ้อนล้าน) and negative numbers", () => {
    expect(bahtText(1_000_000)).toBe("หนึ่งล้านบาทถ้วน");
    expect(bahtText(1_000_001)).toBe("หนึ่งล้านเอ็ดบาทถ้วน");
    expect(bahtText(21_000_000)).toBe("ยี่สิบเอ็ดล้านบาทถ้วน");
    expect(bahtText(1_000_000_000_000)).toBe("หนึ่งล้านล้านบาทถ้วน");
    expect(bahtText(-520.5)).toBe("ลบห้าร้อยยี่สิบบาทห้าสิบสตางค์");
  });

  it("throws on non-finite numbers", () => {
    expect(() => bahtText(Number.NaN)).toThrow();
    expect(() => bahtText(Number.NEGATIVE_INFINITY)).toThrow();
  });
});

describe("Thai ID & Mobile validators", () => {
  it("validates 13-digit Thai National ID checksum", () => {
    expect(isValidThaiNationalId("1100700123455")).toBe(true);
    expect(isValidThaiNationalId("3-1006-00987-65-9")).toBe(true);
    expect(isValidThaiNationalId("1100700123450")).toBe(false);
    expect(isValidThaiNationalId("123456789012")).toBe(false);
  });

  it("validates Thai mobile prefixes (06, 08, 09, +66)", () => {
    expect(isValidThaiMobileNumber("061-555-8899")).toBe(true);
    expect(isValidThaiMobileNumber("0923456789")).toBe(true);
    expect(isValidThaiMobileNumber("+66891234567")).toBe(true);
    expect(isValidThaiMobileNumber("021234567")).toBe(false); // เบอร์บ้าน กทม.
    expect(isValidThaiMobileNumber("0712345678")).toBe(false);
  });
});
