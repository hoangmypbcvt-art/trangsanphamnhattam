export async function register() {
  if (process.env.NEXT_RUNTIME !== "nodejs") return;

  // Trên Vercel (serverless), tiến trình không chạy liên tục nên setInterval
  // vô nghĩa — lịch đồng bộ được thay bằng Vercel Cron gọi /api/cron/sync.
  if (process.env.VERCEL) return;

  const { syncProducts } = await import("@/lib/syncProducts");
  const { setLastSync } = await import("@/lib/syncState");

  const intervalHours = Number(process.env.SYNC_INTERVAL_HOURS) || 6;
  const intervalMs = intervalHours * 60 * 60 * 1000;

  async function runSync() {
    try {
      const result = await syncProducts();
      setLastSync(result);
      console.log(
        `[sync] ${result.finishedAt} — tổng ${result.total}, mới ${result.created}, cập nhật ${result.updated}`
      );
    } catch (err) {
      console.error("[sync] Đồng bộ nền thất bại:", err);
    }
  }

  console.log(`[sync] Đồng bộ tự động mỗi ${intervalHours} giờ`);
  runSync();
  setInterval(runSync, intervalMs);
}
