import { prisma } from "../src/lib/prisma";
import { syncProducts } from "../src/lib/syncProducts";

async function main() {
  console.log("Đang lấy danh sách sản phẩm từ nhattamvietnam.com ...");
  const result = await syncProducts();
  console.log(`Tìm thấy ${result.total} sản phẩm.`);
  console.log(`Hoàn tất: tạo mới ${result.created}, cập nhật ${result.updated}.`);
}

main()
  .catch((err) => {
    console.error(err);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
