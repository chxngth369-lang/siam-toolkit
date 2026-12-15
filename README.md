# siam-toolkit

[![npm version](https://img.shields.io/npm/v/siam-toolkit.svg)](https://www.npmjs.com/package/siam-toolkit)
[![CI](https://github.com/chxngth369-lang/siam-toolkit/actions/workflows/ci.yml/badge.svg)](https://github.com/chxngth369-lang/siam-toolkit/actions)

Small, zero-dependency TypeScript utilities for Thai web apps: PromptPay EMVCo QR payloads, `bahtText` accounting strings, and Thai ID / mobile validators.

Live demo: **https://chxngth369-lang.github.io/siam-toolkit/**

## Install

```bash
npm install siam-toolkit
```

Works in Node.js, Bun, Deno, and browsers (ships both ESM and CommonJS with `.d.ts` types).

## Usage

### 1. PromptPay QR Payload

Generates EMVCo-compliant PromptPay strings with CRC-16/CCITT checksums. Pass the string to any QR renderer (`qrcode`, `qrcode.react`, etc.).

```ts
import { generatePromptPayPayload } from "siam-toolkit";

// Dynamic QR (with amount in THB)
const qr = generatePromptPayPayload("089-999-1234", { amount: 450.5 });

// Static QR using a 13-digit National / Tax ID
const staticQr = generatePromptPayPayload("1-1007-00123-45-5");
```

### 2. Thai Baht Text (`bahtText`)

Converts numbers into standard Thai accounting text (`ยี่สิบ`, `เอ็ด`, satang rounding, and multi-million `ล้าน` scales).

```ts
import { bahtText } from "siam-toolkit";

bahtText(1000021.5); // "หนึ่งล้านยี่สิบเอ็ดบาทห้าสิบสตางค์"
bahtText(199);       // "หนึ่งร้อยเก้าสิบเก้าบาทถ้วน"
```

### 3. Validators

```ts
import { isValidThaiNationalId, isValidThaiMobileNumber } from "siam-toolkit";

isValidThaiNationalId("1-1007-00123-45-5"); // true (MOD-11 check)
isValidThaiMobileNumber("+66812345678");    // true
```

## Development

```bash
npm install
npm test
npm run build
```

## License

MIT
