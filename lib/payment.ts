export const BANK_INFO = {
  bankName: process.env.BANK_NAME ?? "กสิกรไทย",
  accountNumber: process.env.BANK_ACCOUNT_NUMBER ?? "123-4-56789-0",
  accountName: process.env.BANK_ACCOUNT_NAME ?? "KKC",
};

export const PROMPTPAY_ID = process.env.PROMPTPAY_ID ?? "";

function tlv(id: string, value: string): string {
  return id + value.length.toString().padStart(2, "0") + value;
}

/** EMVCo payload for a PromptPay QR (mobile number or national ID/tax id). */
export function promptPayPayload(): string {
  const id = PROMPTPAY_ID.replace(/[- ]/g, "");
  // 13 digits = national ID / tax ID → subtag 02; otherwise mobile → subtag 01 with 0066 prefix.
  const isId = /^\d{13}$/.test(id);
  const value = isId ? id : id.startsWith("0") ? `0066${id.slice(1)}` : id;
  const merchant =
    tlv("00", "01") +
    tlv("01", "12") +
    tlv(
      "29",
      tlv("00", "A000000677010111") + tlv(isId ? "02" : "01", value),
    ) +
    tlv("52", "0000") +
    tlv("53", "764") +
    tlv("58", "TH") +
    "6304";
  return merchant + crc16ccitt(merchant);
}

function crc16ccitt(data: string): string {
  let crc = 0xffff;
  for (let i = 0; i < data.length; i++) {
    crc ^= data.charCodeAt(i) << 8;
    for (let j = 0; j < 8; j++) {
      crc = crc & 0x8000 ? ((crc << 1) ^ 0x1021) & 0xffff : (crc << 1) & 0xffff;
    }
  }
  return crc.toString(16).toUpperCase().padStart(4, "0");
}
