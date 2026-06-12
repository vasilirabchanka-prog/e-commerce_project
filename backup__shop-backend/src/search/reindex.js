import "dotenv/config";
import { prisma, connectDb, disconnectDb } from "../db/prisma.js";
import {
  initOpenSearch,
  bulkIndexProducts,
} from "./opensearch.js";

export async function reindexAll() {
  await connectDb();
  const osOk = await initOpenSearch();
  if (!osOk) {
    throw new Error(
      "OpenSearch is not reachable. Start OpenSearch and check OPENSEARCH_URL in .env"
    );
  }

  const products = await prisma.product.findMany({
    include: { category: true, offers: { include: { seller: true } } },
  });

  await bulkIndexProducts(
    products.map((product) => ({ product, category: product.category }))
  );

  console.log(`Reindexed ${products.length} product(s) into OpenSearch.`);
  return products.length;
}

const isMain = process.argv[1]?.endsWith("reindex.js");
if (isMain) {
  reindexAll()
    .then(() => disconnectDb())
    .catch((err) => {
      console.error("Reindex failed:", err);
      process.exit(1);
    });
}
