import { describe, expect, it } from "vitest";
import {
  bahtText,
  generatePromptPayPayload,
  isValidThaiMobileNumber,
  isValidThaiNationalId,
} from "../src";

describe("siam-toolkit test suite", () => {
  it("converts numbers to accurate Thai Baht text", () => {
    expect(bahtText(0)).toBe("ศูนย์บาทถ้วน");
    expect(bahtText(100)).toBe("หนึ่งร้อยบาทถ้วน");
    expect(bahtText(121.5)).toBe("หนึ่งร้อยยี่สิบเอ็ดบาทห้าสิบสตางค์");
  });

  it("generates valid EMVCo PromptPay QR payload", () => {
    const payload = generatePromptPayPayload("081-234-5678", { amount: 150 });
    expect(payload.startsWith("00020101021229370016A00000067701011101130066812345678")).toBe(true);
    expect(payload).toContain("5406150.00");
    expect(payload).toMatch(/6304[0-9A-F]{4}$/);
    expect(payload).toHaveLength(84);
  });

  it("validates 13-digit Thai National ID checksum properly", () => {
    expect(isValidThaiNationalId("1234567890121")).toBe(true);
    expect(isValidThaiNationalId("1112034563562")).toBe(false);
    expect(isValidThaiNationalId("12345")).toBe(false);
  });

  it("validates Thai mobile phone numbers", () => {
    expect(isValidThaiMobileNumber("081-234-5678")).toBe(true);
    expect(isValidThaiMobileNumber("+66891234567")).toBe(true);
    expect(isValidThaiMobileNumber("021234567")).toBe(false);
  });
});
