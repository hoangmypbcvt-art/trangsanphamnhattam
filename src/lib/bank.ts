export const BANK_BIN = process.env.BANK_BIN ?? "970436";
export const BANK_ACCOUNT_NUMBER = process.env.BANK_ACCOUNT_NUMBER ?? "0123456789";
export const BANK_ACCOUNT_NAME = process.env.BANK_ACCOUNT_NAME ?? "CONG TY TNHH DUOC LIEU NHAT TAM";

export function vietQrImageUrl(amount: number, orderCode: string): string {
  const info = encodeURIComponent(`Thanh toan don hang ${orderCode}`);
  const accountName = encodeURIComponent(BANK_ACCOUNT_NAME);
  return `https://img.vietqr.io/image/${BANK_BIN}-${BANK_ACCOUNT_NUMBER}-compact2.png?amount=${amount}&addInfo=${info}&accountName=${accountName}`;
}
