# siam-toolkit

Zero-dependency TypeScript toolkit for modern Thai web development and EMVCo PromptPay QR payload generation.

[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](https://opensource.org/licenses/MIT)
[![TypeScript](https://img.shields.io/badge/TypeScript-Strict-3178C6.svg)](https://www.typescriptlang.org/)
[![Zero Dependencies](https://img.shields.io/badge/Dependencies-0-success.svg)](#why-siam-toolkit)

## Why siam-toolkit?

Many Thai e-commerce, fintech, and government-facing web applications rely on fragmented or unmaintained legacy packages for essential tasks such as PromptPay QR generation, Thai Baht text conversion, and national ID checksum validation.

**siam-toolkit** provides a unified, lightweight, security-conscious alternative built from the ground up with strict TypeScript, zero runtime dependencies, and dual ESM/CommonJS support for modern JavaScript runtimes (Node.js, Bun, Deno, Edge Workers, and browsers).

## Features

- **PromptPay QR Generator:** Generates EMVCo-compliant PromptPay QR payloads with built-in CRC-16/CCITT checksum calculation (supports Thai mobile numbers, 13-digit National/Tax IDs, and 15-digit e-Wallet IDs).
- **Thai Baht Text (BahtText):** Converts numeric amounts into standard Thai accounting words (supports satang decimals, negative values, and multi-million scales).
- **Thai Data Validators:** Validates 13-digit Thai National ID checksums and Thai mobile phone numbers (`06x`, `08x`, `09x`, and `+66` formats).
- **Zero Runtime Dependencies:** Tiny bundle footprint with no third-party supply-chain risk.
- **Universal Module Support:** Ships with native ES Modules (`.js`), CommonJS (`.cjs`), and full TypeScript declarations (`.d.ts`).

## Installation

```bash
npm install siam-toolkit
```

Or using your preferred package manager:

```bash
pnpm add siam-toolkit
yarn add siam-toolkit
bun add siam-toolkit
```

## Quick Start

### 1. Generate PromptPay QR Payload

Generate an EMVCo payload string ready to be rendered by any QR code component or library:

```typescript
import { generatePromptPayPayload } from "siam-toolkit";

// Static QR (payer enters amount)
const staticQr = generatePromptPayPayload("081-234-5678");

// Dynamic QR with fixed amount (150.00 THB)
const dynamicQr = generatePromptPayPayload("081-234-5678", { amount: 150 });

// Using a 13-digit Thai National ID or Tax ID
const merchantQr = generatePromptPayPayload("1100012345678", { amount: 999.5 });
```

### 2. Convert Numbers to Thai Baht Text

```typescript
import { bahtText } from "siam-toolkit";

bahtText(0);       // "ศูนย์บาทถ้วน"
bahtText(100);     // "หนึ่งร้อยบาทถ้วน"
bahtText(121.5);   // "หนึ่งร้อยยี่สิบเอ็ดบาทห้าสิบสตางค์"
```

### 3. Validate Thai National ID & Mobile Numbers

```typescript
import { isValidThaiNationalId, isValidThaiMobileNumber } from "siam-toolkit";

isValidThaiNationalId("1234567890121");    // true (valid 13-digit checksum)
isValidThaiMobileNumber("081-234-5678");   // true
isValidThaiMobileNumber("+66891234567");   // true
```

## API Reference

| Function | Parameters | Return Type | Description |
|---|---|---|---|
| `generatePromptPayPayload` | `target: string, options?: { amount?: number }` | `string` | Generates an EMVCo PromptPay QR string with CRC16 checksum. |
| `bahtText` | `amount: number` | `string` | Converts a finite number into standard Thai Baht text. |
| `isValidThaiNationalId` | `id: string` | `boolean` | Verifies 13-digit Thai National ID format and MOD-11 check digit. |
| `isValidThaiMobileNumber` | `phone: string` | `boolean` | Checks valid Thai mobile number prefixes (`06`, `08`, `09`, `+66`). |

## Development & Testing

Clone the repository and run the test suite locally:

```bash
git clone https://github.com/chxngth369-lang/siam-toolkit.git
cd siam-toolkit
npm install
npm test
npm run build
```

## Contributing

Contributions, bug reports, and feature requests are welcome! Please open an issue on [GitHub Issues](https://github.com/chxngth369-lang/siam-toolkit/issues) to discuss proposed changes before submitting a pull request.

## License

Released under the [MIT License](./LICENSE).
