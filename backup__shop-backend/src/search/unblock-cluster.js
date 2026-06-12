import "dotenv/config";
import {
  getOpenSearchClient,
  pingOpenSearch,
  unblockCluster,
  logClusterBlocks,
  ensureProductIndex,
} from "./opensearch.js";

async function main() {
  await pingOpenSearch();
  console.log("OpenSearch is up:", process.env.OPENSEARCH_URL || "http://localhost:9200");
  await logClusterBlocks();
  await unblockCluster();
  console.log("Cluster blocks cleared (transient).");
  await ensureProductIndex();
  console.log("Index 'products' is ready.");
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
