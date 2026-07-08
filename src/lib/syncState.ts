import type { SyncResult } from "@/lib/syncProducts";

const globalForSync = globalThis as unknown as {
  __lastSync?: SyncResult | null;
};

export function getLastSync(): SyncResult | null {
  return globalForSync.__lastSync ?? null;
}

export function setLastSync(result: SyncResult) {
  globalForSync.__lastSync = result;
}
