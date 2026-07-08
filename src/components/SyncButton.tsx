"use client";

import { useEffect, useState } from "react";

type SyncResult = { total: number; created: number; updated: number; finishedAt: string };

function formatTime(iso: string) {
  return new Date(iso).toLocaleString("vi-VN");
}

export default function SyncButton({ onSynced }: { onSynced?: () => void }) {
  const [syncing, setSyncing] = useState(false);
  const [lastSync, setLastSync] = useState<SyncResult | null>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    fetch("/api/sync")
      .then((r) => r.json())
      .then((data) => setLastSync(data))
      .catch(() => {});
  }, []);

  async function handleSync() {
    setSyncing(true);
    setError("");
    const res = await fetch("/api/sync", { method: "POST" });
    setSyncing(false);
    if (res.ok) {
      const result = await res.json();
      setLastSync(result);
      onSynced?.();
    } else {
      const data = await res.json();
      setError(data.error ?? "Đồng bộ thất bại");
    }
  }

  return (
    <div className="flex items-center gap-3">
      <button
        onClick={handleSync}
        disabled={syncing}
        className="text-sm font-medium px-4 py-2 rounded-md border border-neutral-300 hover:bg-neutral-50 disabled:opacity-60"
      >
        {syncing ? "Đang đồng bộ..." : "⟳ Đồng bộ từ trang chính"}
      </button>
      <div className="text-xs text-neutral-400">
        {error && <span className="text-red-600">{error}</span>}
        {!error && lastSync && (
          <span>
            Lần cuối: {formatTime(lastSync.finishedAt)} · mới {lastSync.created}, cập nhật{" "}
            {lastSync.updated}
          </span>
        )}
        {!error && !lastSync && <span>Chưa đồng bộ lần nào</span>}
      </div>
    </div>
  );
}
